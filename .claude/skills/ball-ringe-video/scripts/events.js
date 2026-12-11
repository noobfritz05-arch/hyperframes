// node events.js <workdir>: run the simulation (auto-picks the seed with the tightest drop timing unless
// params.seed is set), write events.json + the chosen seed back into params.json, print a sanity line
const fs=require('fs'),W=process.argv[2];
const base=JSON.parse(fs.readFileSync(W+'/params.json'));
function load(seed){delete require.cache[require.resolve('./sim.js')];globalThis.BALL_PARAMS={...base,seed};return require('./sim.js');}
function score(seed){const S=load(seed),r=S.simulate();const rs=r.events.filter(e=>e.type==='rideStart');
  const delay=S.P.phases.map((p,k)=>{const e=rs.find(v=>v.phase===k);return e?+(e.t-p[0]).toFixed(3):9;});
  const esc=r.events.filter(e=>e.type==='esc').length;
  const gapHits=r.events.filter(e=>e.type==='hit'&&Math.abs(S.wrap(e.ang-S.gapCenter(e.ring,e.t)))<S.gapHalf(e.ring,e.t)-0.03).length;
  return {seed,S,r,delay,esc,gapHits,worst:Math.max(...delay.map(Math.abs))+(esc<S.P.N?9:0)+gapHits};}
let best=null;
for(const s of base.seed?[base.seed]:[1,2,3,4,5,6,7,8,9,10,11,12]){const x=score(s);if(!best||x.worst<best.worst)best=x;if(best.worst<0.012)break;}
const {S,r,delay,esc,gapHits}=best;
fs.writeFileSync(W+'/params.json',JSON.stringify({...base,seed:best.seed,N:S.P.N}));
fs.writeFileSync(W+'/events.json',JSON.stringify(r.events.map(e=>({type:e.type,t:+e.t.toFixed(4)}))));
console.log(`sim: seed=${best.seed} N=${S.P.N} rings=${esc} dropDelay=${JSON.stringify(delay)} gapHits=${gapHits} ${best.worst<0.08?'OK':'!! drops not on beat – change phases'}`);
