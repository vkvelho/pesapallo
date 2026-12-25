const pp = require('puppeteer-core');
(async () => {
  const br = await pp.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'], headless: 'new' });
  const out = {};

  // 1) Coach mode UI, lineup editor, ulkovuoro, sisavuoro viuhka, screenshots, timer auto-play, stats, queue spacing
  {
    const pg = await br.newPage();
    const errs = [];
    pg.on('pageerror', e => errs.push(e.message));
    await pg.setViewport({ width: 390, height: 844 });
    await pg.goto('http://localhost:8787/');

    // Check start screen & lineup reorder
    const luCheck = await pg.evaluate(() => {
      const before = T[0].pl[0].n;
      presetLineup(1);
      const after = T[0].pl[0].n;
      moveLineup(1, -1);
      const moved = T[0].pl[0].n;
      presetLineup(0);
      return {
        mode: MODE,
        btn1: $('ovb').textContent,
        btn2: $('ovb2').textContent,
        btn2Vis: $('ovb2').style.display !== 'none',
        reordered: before !== after || after !== moved,
      };
    });
    out.startScreen = luCheck;

    // Clarity: first-time hint cards per half
    const hint0 = await pg.evaluate(() => { localStorage.removeItem('pp_hint_ulko'); localStorage.removeItem('pp_hint_sisa'); return 1; });
    await pg.click('#ovb');
    await pg.evaluate(() => { snapAll(); });
    await new Promise(r => setTimeout(r, 500));
    const hintU = await pg.evaluate(() => { const h = $('chint'), c = $('coach'); const t0 = G.call.timer; for (let i = 0; i < 60; i++) step(1/60); return { shown: h.style.display === 'block', cls: h.className, above: h.getBoundingClientRect().bottom <= c.getBoundingClientRect().top + 1, paused: G.call.timer === t0 }; });
    await pg.click('#chint button');
    const hintD = await pg.evaluate(() => ({ hidden: $('chint').style.display === 'none', ls: localStorage.getItem('pp_hint_ulko') }));
    out.hints = { hintU, hintD };
    await pg.evaluate(() => { snapAll(); updCoachUI(true); draw(); });

    // Check ulkovuoro UI & preset shifting
    const ulko = await pg.evaluate(() => {
      const yNorm = F[7].hy;
      pickFPre('syva');
      const ySyva = F[7].hy;
      pickFPre('ahdas');
      const yAhdas = F[7].hy;
      pickFPre('poltto3');
      const xP3 = F[4].hx;
      pickTPri('varma');
      updCoachUI(true);
      draw();
      return {
        coachOpen: $('coach').className.startsWith('open'),
        yNorm, ySyva, yAhdas, xP3,
        shifted: ySyva < yNorm && yAhdas > yNorm,
        tpri: G.call.tpri,
      };
    });
    await pg.screenshot({ path: '/workspace/pesapallo/coach_ulko.png' });
    out.ulkovuoro = ulko;

    // Switch to sisavuoro and check viuhka SVG + waiting queue spacing
    const sisa = await pg.evaluate(() => {
      G.half = 1;
      startHalf();
      snapAll();
      updCoachUI(true);
      draw();
      const wedges = document.querySelectorAll('#vfan .vw').length;
      // check waiting queue min spacing
      let minDist = 999;
      for (let i = 0; i < 8; i++) {
        for (let j = i + 1; j < 8; j++) {
          const a = qslot(i), b = qslot(j);
          minDist = Math.min(minDist, Math.hypot(a.x - b.x, a.y - b.y));
        }
      }
      // test joker in coach batting
      const beforeBat = G.batter.n;
      const jkOk = useJoker(0);
      const afterBat = G.batter.n;
      updCoachUI(true);
      draw();
      return { wedges, minQueueDist: +minDist.toFixed(2), jkOk, jkChanged: beforeBat !== afterBat };
    });
    await pg.screenshot({ path: '/workspace/pesapallo/coach_viuhka.png' });
    out.sisavuoro = sisa;
    await new Promise(r => setTimeout(r, 400));
    out.hints.sisaShown = await pg.evaluate(() => $('chint').style.display === 'block' && $('chint').className === 'sisa');
    await pg.evaluate(() => dismissHint());
    out.clarity = await pg.evaluate(() => {
      const o = {};
      o.sisaHead = ($('coach').querySelector('.cphase') || {}).innerText;
      o.sisaLabels = [...$('coach').querySelectorAll('.clab')].map(e => e.textContent);
      pickRun('karkky');
      o.sisaExpl = $('cinfo').innerText;
      G.half = 0; startHalf(); snapAll(); updCoachUI(true);
      o.ulkoHead = ($('coach').querySelector('.cphase') || {}).innerText;
      o.ulkoLabels = [...$('coach').querySelectorAll('.clab')].map(e => e.textContent);
      o.ulkoInfo = $('cinfo').innerText;
      o.ulkoHintAgain = $('chint').style.display === 'block';
      pickFPre('ahdas');
      o.ulkoExpl = $('cinfo').innerText;
      o.ballEmoji = /⚾|🏏/.test($('coach').innerHTML);
      o.panelText = $('coach').innerText.replace(/\n/g, ' | ');
      return o;
    });

    // 2) Measurable outcome differences between calls (napy vs kova, koppi vs pomppu)
    const callStats = await pg.evaluate(() => {
      const sample = (batId, fpreId, N) => {
        let sumY = 0, sumX = 0, sumVh = 0, cnt = 0;
        for (let i = 0; i < N; i++) {
          snapAll();
          R = [];
          G.palot = 0; G.lyonnit = 0; G.vaarat = 0; if (!G.batter) nextBatter(); if (!G.batter) { G.queue = T[batT()].pl.slice(); nextBatter(); }
          G.call.bat = batId;
          G.call.fpre = fpreId;
          G.call.decided = true;
          applyFPre(fpreId, true);
          doPitch(10);
          G.swung = false;
          const aim = aiAim();
          doSwing(0.8, aim);
          const lt = (2 * ball.vh) / 40 + 0.3;
          const lx = clamp(ball.x + ball.vx * lt, XL, XR);
          const ly = clamp(ball.y + ball.vy * lt, YT, YB);
          sumX += lx; sumY += ly; sumVh += ball.vh; cnt++;
        }
        return { avgX: +(sumX / cnt).toFixed(1), avgY: +(sumY / cnt).toFixed(1), avgVh: +(sumVh / cnt).toFixed(1) };
      };
      return {
        napy: sample('napy', 'norm', 60),
        kova: sample('kova', 'norm', 60),
        pomppu: sample('pomppu', 'norm', 60),
        koppi: sample('koppi', 'norm', 60),
      };
    });
    out.callOutcomes = callStats;

    // 3) Soft timer auto-play: full match with zero clicks finishes without stalling
    const timerMatch = await pg.evaluate(() => {
      G.pi = 0; G.half = 0; G.stage = 'n'; G.over = false;
      T.forEach(t => { t.next = 0; t.runs = []; });
      G.stats = {}; G.moments = [];
      startHalf();
      let steps = 0;
      for (let k = 0; k < 3000 && !G.over; k++) {
        for (let i = 0; i < 60; i++) step(1 / 60);
        steps++;
        if ($('ov').style.display === 'flex' && !G.over) $('ovb').click();
      }
      const statCount = Object.keys(G.stats || {}).length;
      return { over: G.over, steps, score: [tot(0), tot(1)], statCount, moments: (G.moments || []).length };
    });
    out.timerMatch = timerMatch;

    // 4) Kotiutuskilpailu pair picker test
    const kTest = await pg.evaluate(() => {
      G.stage = 'k'; G.pi = KPI; G.half = 1; G.over = false;
      startHalf();
      snapAll();
      updCoachUI(true);
      const pickedBefore = G.call.kPick;
      const b0 = G.batter.n;
      cycleKPair('b');
      const b1 = G.batter.n;
      confirmKPair();
      const pickedAfter = G.call.kPick;
      return { pickedBefore, pickedAfter, cycled: b0 !== b1 };
    });
    out.kotiutusPicker = kTest;
    out.coachErrs = errs;
    await pg.close();
  }

  // 5) Harjoitus mode still works (?practice and secondary button)
  {
    const pg = await br.newPage();
    const errs = [];
    pg.on('pageerror', e => errs.push(e.message));
    await pg.setViewport({ width: 390, height: 844 });
    await pg.goto('http://localhost:8787/');
    await pg.click('#ovb2');
    const prac = await pg.evaluate(() => {
      snapAll();
      const m = MODE, hf = hF(), cf = cF(), coachCls = $('coach').className;
      doPitch(10);
      return { m, hf, cf, coachCls, pitched: phase === 'pitch' };
    });
    out.harjoitus = { ...prac, errs };
    await pg.close();
  }

  console.log(JSON.stringify(out, null, 2));
  await br.close();
})();
