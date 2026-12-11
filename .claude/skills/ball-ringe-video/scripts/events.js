// node events.js <workdir>: run the simulation, write events.json, print a sanity line
const fs=require('fs'),W=process.argv[2];
globalThis.BALL_PARAMS=JSON.parse(fs.readFileSync(W+'/params.json'));
const S=require('./sim.js');const r=S.simulate();
fs.writeFileSync(W+'/events.json',JSON.stringify(r.events.filter(e=>e.type!=='esc'||true).map(e=>({type:e.type,t:+e.t.toFixed(4)}))));
const esc=r.events.filter(e=>e.type==='esc');
const first=S.P.phases.map(([s,e])=>{const x=esc.find(v=>v.t>=s-0.05&&v.t<e);return x?+(x.t-s).toFixed(2):null;});
const inOpen=esc.filter(v=>S.P.phases.some(([s,e])=>v.t>=s-0.05&&v.t<e+0.6)).length;
console.log(`sim: N=${S.P.N} escapesInDrops=${Math.round(100*inOpen/esc.length)}% firstEscapeDelay=${JSON.stringify(first)} bounces=${r.events.filter(e=>e.type==='hit').length}`);
