
const pp=require('puppeteer-core');(async()=>{const br=await pp.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
const pg=await br.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));await pg.setViewport({width:390,height:844});await pg.goto('http://localhost:8787/?auto');
const out=await pg.evaluate(()=>{const o={};const W=s=>{for(let t=0;t<s;t+=1/60)step(1/60)};
 const base=()=>{snapAll();G.sr=null;G.srPend=false;R=[];G.palot=0;G.haav=0;G.haavL=[];G.koppi=false;G.lyonnit=0;G.vaarat=0;G.early=null;G.endPalo=0;G.skipRest=false;if(!G.batter)nextBatter()};
 const V=(out)=>{phase='pre';G.feint=null;doPitch();ball.vaara=true;ball.low=false;ball.out=!!out;ball.h=0;ball.vh=-1;pitchLanded()};
 // A: joker tyhjään kenttään, 3 väärää -> kakkoselle ykkösen kautta
 base();G.stage='n';G.batter=T[batT()].jk[0];const lg=[];
 for(let i=0;i<3;i++){V();lg.push([G.vaarat,$('msg').textContent,R.map(r=>[r.st,r.from,r.to])]);for(let k=0;k<600;k++){step(1/60);if(phase==='pre'||phase==='return'&&k>60)break;}}
 o.A_log=lg;o.A_final=R.map(r=>[r.st,r.base]);o.A_msg=$('msg').textContent;
 // B: etenijä, ulos pudonnut väärä -> heti vapaataival (1. väärä)
 base();let r=mkR(T[batT()].pl[4],1);R.push(r);V(true);o.B_adv=r.st==='run'&&r.to===2&&r.free;o.B_msg=$('msg').textContent;
 // B2: tavallinen 1. väärä etenijän kanssa -> ei etene
 base();r=mkR(T[batT()].pl[4],1);R.push(r);V(false);o.B2_noadv=r.st==='safe';
 // C: 2. jakson aloittaja
 G.stage='n';G.pi=0;G.half=0;o.C_j1_first=batT();G.pi=VP;o.C_j2_first=batT();G.half=1;o.C_j2_second=batT();G.half=0;G.pi=0;
 // D: voittojuoksu tasoittavalla vuorolla jakson viimeisessä vuoroparissa
 const dj=()=>{G.stage='n';G.pi=VP-1;G.half=1;G.early=null;G.endPalo=0;T[0].runs=[];T[1].runs=[];};
 dj();T[batT()].runs[0]=1;T[1-batT()].runs[0]=1;T[1-batT()].runs[VP-1]=2;T[batT()].runs[VP-1]=1;
 // tasoittava: batT takana 1-2 ennen, tekee 2 juoksua
 score();o.D_after1=G.early;score();o.D_after2=G.early;
 // E: ei viimeinen vuoropari -> ei pääty
 dj();G.pi=0;T[1-batT()].runs[0]=3;score();score();score();score();o.E_early=G.early;
 // F: jakso päättyy kun tappiolla olevalla ei enää sisävuoroa (half 0 viimeisessä vuoroparissa, ulkovuorossa johtava)
 G.stage='n';G.pi=VP-1;G.half=0;G.skipRest=false;T[0].runs=[];T[1].runs=[];T[1-batT()].runs[0]=3;o.F_decided=jaksoDecided();
 T[batT()].runs[0]=3;o.F_tied=jaksoDecided();G.pi=0;T[batT()].runs[0]=0;o.F_notlast=jaksoDecided();
 // G: kotiutus 3 väärää -> 2 juoksua; 2 väärää -> etenijä kotiin
 G.stage='k';G.pi=KPI;G.half=0;G.pairs=0;T[0].runs[KPI]=0;T[1].runs[KPI]=0;startPair();base2:{};G.vaarat=0;
 V();o.G_v1=T[batT()].runs[KPI];W(3);phase='pre';V();o.G_v2_running=R.some(x=>x.st==='run'&&x.free);W(6);o.G_v2_runs=T[batT()].runs[KPI];
 return o});
console.log(JSON.stringify(out),errs);
const pg2=await br.newPage();await pg2.setViewport({width:390,height:844});await pg2.goto('http://localhost:8787/');await pg2.screenshot({path:'/workspace/pesapallo/start.png'});
await br.close()})();
