(function(root){
// Ring field with jagged, irregular openings. Between drops the ball's current ring is CLOSED (a "door")
// and the ball bounces naturally; the door opens exactly on the drop beat, the ball (lightly aimed) hits
// it and "drills" outward ring by ring (stays near its angle, rings stream past) until the drop ends,
// where the next closed door stops it. Ring count per drop ∝ drop length.
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function wrap(a){a=(a+Math.PI)%(2*Math.PI);if(a<0)a+=2*Math.PI;return a-Math.PI}
const X=root.BALL_PARAMS||{};
const P={q:1.012,K:4.2,BRF:0.05,omega:0.35,FPS:30,SUB:24,seed:11,rate:80,...X,DUR:X.dur,phases:X.phases};
const ph=P.phases,openDur=ph.reduce((s,p)=>s+p[1]-p[0],0);
if(!P.N)P.N=Math.max(100,Math.round(P.rate*openDur/100)*100);
let acc=0;const budget=ph.map((p,i)=>{const b=i===ph.length-1?P.N-acc:Math.round(P.N*(p[1]-p[0])/openDur);acc+=b;return b;});
const doorRing=[];acc=0;for(let i=0;i<ph.length;i++){doorRing.push(acc);acc+=budget[i];}
// per-ring jagged gap: smooth random walk centre + per-ring jitter; half-width varies. At every ring where
// a drop ends (doorRing) the whole wedge of openings jumps to another angle, so the ball lands on full rings
// and the openings are elsewhere until the next drop.
const nr=mulberry(9),CEN=[],HW=[];let walk=0,wv=0,jump=0;
for(let i=0;i<P.N+400;i++){if(i>0&&doorRing.includes(i))jump+=(nr()<0.5?-1:1)*(2.0+nr()*0.9);
  wv=wv*0.97+(nr()-0.5)*0.004;walk+=wv;CEN.push(walk+jump+(nr()-0.5)*0.07);HW.push(0.62+0.22*Math.sin(i*0.021+1)+(nr()-0.5)*0.16);}
function gapCenter(i,t){return CEN[Math.min(i,CEN.length-1)]+P.omega*t;}
function gapHalf(i,t){return HW[Math.min(i,HW.length-1)];}
function inGap(i,ang,t,m){return Math.abs(wrap(ang-gapCenter(i,t)))<gapHalf(i,t)-m;}
function simulate(){
  const {q,K,BRF,FPS,DUR,SUB,N}=P;const rnd=mulberry(P.seed);
  const NF=Math.round(DUR*FPS),DT=1/FPS/SUB,R=i=>Math.pow(q,i);
  let x=0,y=0,a0=gapCenter(0,0)+Math.PI+(rnd()-0.5)*0.8,vx=Math.cos(a0)*K,vy=Math.sin(a0)*K,c=0,t=0,u=0,mode='bounce',ride=null,free=false;
  const frames=[],events=[];
  function chord(phi,th,rr,sp){const nx=-Math.cos(phi),ny=-Math.sin(phi),ca=Math.cos(th),sa=Math.sin(th);
    const dx=nx*ca-ny*sa,dy=nx*sa+ny*ca,L=2*rr*Math.cos(th);
    return {dx,dy,tau:L/sp,phi2:Math.atan2(Math.sin(phi)*rr+dy*L,Math.cos(phi)*rr+dx*L)};}
  function plan(phi,t,nat){
    const r=R(c),rr=r*(1-BRF),sp=K*r,k=doorRing.indexOf(c),S=k>=0?ph[k][0]:-1;
    const cands=[];for(let d=-70;d<=70;d+=2)cands.push(d*Math.PI/180);
    let best=null,bc=1e9;
    for(const th of cands){const ch=chord(phi,th,rr,sp),ta=t+ch.tau;let cost=Math.abs(th-nat);
      if(S>=0&&ta>=S-0.005){cost+=inGap(c,ch.phi2,ta,0.1)?Math.abs(ta-S)*25:40;}
      else if(Math.abs(wrap(ch.phi2-gapCenter(c,ta)))<gapHalf(c,ta)+0.15)cost+=500;
      else if(S>=0&&S-ta<1.0){ // one-step lookahead so that the bounce after this one lands on the door at S
        let ok=false;for(const th2 of cands){const c2=chord(ch.phi2,th2,rr,sp),tb=ta+c2.tau;
          if(tb>=S-0.005&&tb<=S+0.04&&inGap(c,c2.phi2,tb,0.1)){ok=true;break;}}
        if(!ok)cost+=6;}
      if(cost<bc){bc=cost;best=ch;}}
    return best;
  }
  for(let f=0;f<NF;f++){const fe=[];
    for(let s=0;s<SUB;s++){t+=DT;
      if(free){x+=vx*DT;y+=vy*DT;continue;}
      if(mode==='ride'){
        const [T0,T1]=[ride.t0,ph[ride.k][1]];const xn=Math.min(1,(t-T0)/(T1-T0));
        const nu=ride.c0+ride.budget*(0.8*xn+0.2*xn*xn);
        while(Math.floor(nu+1e-9)>c){const e={type:'esc',ring:c,t};events.push(e);fe.push(e);c++;}
        u=nu;const ci=Math.min(c,N-1);
        const g=gapCenter(ci,t),h=HW[ci];
        ride.ang+=wrap(g-ride.ang)*0.004+P.omega*DT;          // drift slowly with the field
        const dd=wrap(ride.ang-g);if(c<ride.c0+ride.budget&&Math.abs(dd)>h-0.12)ride.ang=g+Math.sign(dd)*(h-0.12);
        const r=R(u)*(1-BRF);x=Math.cos(ride.ang)*r;y=Math.sin(ride.ang)*r;
        if(xn>=1){u=c;
          if(c>=N){free=true;vx=Math.cos(ride.ang)*K*R(c);vy=Math.sin(ride.ang)*K*R(c);const e={type:'free',t};events.push(e);fe.push(e);}
          else{mode='bounce';const phi=ride.ang,nat=(rnd()-0.5)*0.6;const ch=plan(phi,t,nat);vx=ch.dx*K*R(c);vy=ch.dy*K*R(c);
            const e={type:'hit',ring:c,t,ang:phi,door:true};events.push(e);fe.push(e);}}
        continue;
      }
      x+=vx*DT;y+=vy*DT;
      const r=R(c),b=BRF*r,d=Math.hypot(x,y);
      if(d+b>r){const phi=Math.atan2(y,x);
        if(inGap(c,phi,t,b/r*0.8)&&doorRing.indexOf(c)>=0){
          const k=doorRing.indexOf(c);
          mode='ride';ride={k,t0:t,c0:c,budget:doorRing[k]+budget[k]-c,ang:phi};
          const e={type:'rideStart',ring:c,t,phase:k};events.push(e);fe.push(e);continue;}
        const nx=x/d,ny=y/d;x=nx*(r-b);y=ny*(r-b);
        const vn=vx*nx+vy*ny,rvx=vx-2*vn*nx,rvy=vy-2*vn*ny;
        const nat=Math.max(-1.2,Math.min(1.2,Math.atan2(-nx*rvy+ny*rvx,-nx*rvx-ny*rvy)+(rnd()-0.5)*0.3));
        const ch=plan(phi,t,nat);vx=ch.dx*K*r;vy=ch.dy*K*r;
        const e={type:'hit',ring:c,t,ang:phi};events.push(e);fe.push(e);
      }
    }
    frames.push({x,y,u:free?N:u,c,mode:free?'free':mode,t:(f+1)/FPS,ev:fe});
  }
  return {frames,events};
}
root.BallSim={simulate,gapCenter,gapHalf,mulberry,wrap,P,budget,doorRing};
})(typeof window!=='undefined'?window:globalThis);
if(typeof module!=='undefined')module.exports=globalThis.BallSim;
