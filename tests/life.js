const pp=require('puppeteer-core');(async()=>{const br=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});const out={};
for (const q of ['', '?auto']) {const pg=await br.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));await pg.setViewport({width:390,height:844});await pg.goto('http://localhost:8787/'+q); if(!q) await pg.click('#ovb');
const o=await pg.evaluate(()=>{const o={};o.fx=AN.fx;o.named=T.every(t=>t.pl.concat(t.jk).every(p=>p.nn&&p.tp));o.temps=[...new Set(T.flatMap(t=>t.pl.concat(t.jk)).map(p=>p.tp))].sort();
 let bub=0,acts=new Set(),intros=0,pops=0,moved=0;const prev={};
 for(let k=0;k<60*240;k++){lifeFrame(1/60);draw();bub=Math.max(bub,AN.bubbles.length);AN.pops.length&&pops++;AN.intro&&intros++;T.forEach(t=>t.pl.concat(t.jk).forEach(p=>{if(p.an&&p.an.act)acts.add(p.an.act)}));}
 o.maxBubbles=bub;o.acts=[...acts].sort();o.introFrames=intros;o.popFrames=pops;return o});
out[q||'normal']={...o,errs};await pg.close();}
console.log(JSON.stringify(out));await br.close()})();
