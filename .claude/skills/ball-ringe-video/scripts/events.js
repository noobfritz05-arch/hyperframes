// node events.js <workdir>: run the steered simulation, write events.json, print a sanity line
const fs=require('fs'),W=process.argv[2];
globalThis.BALL_PARAMS=JSON.parse(fs.readFileSync(W+'/params.json'));
const S=require('./sim.js');const r=S.simulate();
fs.writeFileSync(W+'/events.json',JSON.stringify(r.events.filter(e=>e.type!=='esc').map(e=>({type:e.type,t:+e.t.toFixed(4)}))));
const bad=r.events.filter(e=>e.type==='hit'&&Math.abs(S.wrap(e.ang-S.gapAngle(e.ring,e.t)))<S.P.gapHalf+0.03).length;
const late=r.events.filter(e=>e.type==='rideStart').map((e,i)=>+(e.t-S.P.phases[e.phase][0]).toFixed(2));
const esc=r.events.filter(e=>e.type==='esc').length;
console.log(`sim: rings=${esc}/${S.P.N} bounces=${r.events.filter(e=>e.type==='hit').length} gapBounces=${bad} dropDelay=${JSON.stringify(late)}`+(esc<S.P.N||bad?'  !! check':''));
