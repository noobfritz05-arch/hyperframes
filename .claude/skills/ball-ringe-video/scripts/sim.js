(function(root){
// Natural physics: the ball really bounces through the ring openings. A light planner only picks the
// bounce angle (within ±72° of the natural reflection, preferring it): in "open" phases it aims at the
// opening, otherwise it avoids it. Ring count N = escapes before the end (auto), so the counter ends at 0.
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function wrap(a){a=(a+Math.PI)%(2*Math.PI);if(a<0)a+=2*Math.PI;return a-Math.PI}
const X=root.BALL_PARAMS||{};
const P={q:1.022,K:4.2,BRF:0.075,gapHalf:0.9,delta:0.045,omega:1.1,FPS:30,SUB:24,seed:11,...X,
  DUR:X.dur,phases:X.phases,BEAT:X.beat,PH:X.ph};
function gapAngle(u,t){return u*P.delta+P.omega*t;}
function run(N){
  const {q,K,BRF,gapHalf,FPS,DUR,SUB,phases}=P;
  const rnd=mulberry(P.seed);
  const NF=Math.round(DUR*FPS),DT=1/FPS/SUB;
  let x=0,y=0,a0=-0.9,vx=Math.cos(a0)*K,vy=Math.sin(a0)*K,c=0,t=0,free=false;
  const frames=[],events=[];const R=i=>Math.pow(q,i);
  const phaseAt=t=>{for(let i=0;i<phases.length;i++){if(t<phases[i][1])return i;}return -1;};
  function chord(phi,th,rr,sp){const nx=-Math.cos(phi),ny=-Math.sin(phi),ca=Math.cos(th),sa=Math.sin(th);
    const dx=nx*ca-ny*sa,dy=nx*sa+ny*ca,L=2*rr*Math.cos(th);
    return {dx,dy,tau:L/sp,phi2:Math.atan2(Math.sin(phi)*rr+dy*L,Math.cos(phi)*rr+dx*L)};}
  function plan(phi,t,nat){
    const r=R(c),rr=r*(1-BRF),sp=K*r;const pi=phaseAt(t);const S=pi>=0?phases[pi][0]:1e9,E=pi>=0?phases[pi][1]:1e9;
    const dg=(ph,tt)=>Math.abs(wrap(ph-gapAngle(c,tt)));
    let best=null,bc=1e9;
    for(let d=-72;d<=72;d+=2){const th=d*Math.PI/180,ch=chord(phi,th,rr,sp),ta=t+ch.tau;
      let cost=Math.abs(th-nat);const g=dg(ch.phi2,ta);
      if(ta>=S-0.03&&ta<E){ if(g<gapHalf-0.12)cost-=3+(ta<S+0.15&&t<S?6-Math.abs(ta-S)*20:0); }
      else if(g<gapHalf+0.12)cost+=50;
      if(cost<bc){bc=cost;best=ch;}}
    return best;
  }
  for(let f=0;f<NF;f++){const fe=[];
    for(let s=0;s<SUB;s++){t+=DT;x+=vx*DT;y+=vy*DT;
      if(free)continue;
      const r=R(c),b=BRF*r,d=Math.hypot(x,y);
      if(d+b>r){const phi=Math.atan2(y,x);
        if(Math.abs(wrap(phi-gapAngle(c,t)))<gapHalf-b/r*0.8){
          const e={type:'esc',ring:c,t,ang:phi};events.push(e);fe.push(e);c++;
          if(c>=N){free=true;}else{const sp=Math.hypot(vx,vy),ns=K*R(c);vx*=ns/sp;vy*=ns/sp;}
        } else {
          const nx=x/d,ny=y/d;x=nx*(r-b);y=ny*(r-b);
          const vn=vx*nx+vy*ny,rvx=vx-2*vn*nx,rvy=vy-2*vn*ny;
          const nat=Math.max(-1.2,Math.min(1.2,Math.atan2(-nx*rvy+ny*rvx,-nx*rvx-ny*rvy)+(rnd()-0.5)*0.3));
          const ch=plan(phi,t,nat),sp=K*r;vx=ch.dx*sp;vy=ch.dy*sp;
          const e={type:'hit',ring:c,t,ang:phi};events.push(e);fe.push(e);
        }
      }
    }
    frames.push({x,y,u:c,c,t:(f+1)/FPS,ev:fe});
  }
  return {frames,events};
}
function simulate(){
  // pass 1: unlimited rings → N = escapes before (end - 0.25 s); pass 2 is identical until then
  if(!P.N){const r=run(1e9);P.N=Math.max(1,r.events.filter(e=>e.type==='esc'&&e.t<P.DUR-0.25).length);}
  return run(P.N);
}
root.BallSim={simulate,gapAngle,mulberry,wrap,P};
})(typeof window!=='undefined'?window:globalThis);
if(typeof module!=='undefined')module.exports=globalThis.BallSim;
