(function(root){
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function wrap(a){a=(a+Math.PI)%(2*Math.PI);if(a<0)a+=2*Math.PI;return a-Math.PI}
// params come from params.json (analyze.py): {beat,ph,phases,dur,N}
const X=root.BALL_PARAMS||{};
const P={q:1.022,K:4.0,BRF:0.075,gapHalf:0.9,delta:0.045,omega:1.1,FPS:30,SUB:24,seed:11,...X,
  N:X.N||1000,DUR:X.dur,phases:X.phases,BEAT:X.beat,PH:X.ph};
function gapAngle(u,t){return u*P.delta+P.omega*t;}
function simulate(){
  const {q,K,BRF,gapHalf,N,FPS,DUR,SUB,phases}=P;
  const rnd=mulberry(P.seed);
  const NF=Math.round(DUR*FPS),DT=1/FPS/SUB;
  const totalDur=phases.reduce((s,p)=>s+p[1]-p[0],0);
  // ring budget per phase (integers summing to N)
  let acc=0;const budget=phases.map((p,i)=>{const b=i===phases.length-1?N-acc:Math.round(N*(p[1]-p[0])/totalDur);acc+=b;return b;});
  let x=0,y=0,a0=-0.9;let vx=Math.cos(a0)*K,vy=Math.sin(a0)*K;
  let mode='bounce',u=0,c=0,t=0,ride=null,free=false;
  const frames=[],events=[];
  const R=i=>Math.pow(q,i);
  function nextOpen(t){for(let i=0;i<phases.length;i++){if(t<phases[i][1]-0.05)return i;}return -1;}
  function chord(phi,theta,rr,sp){// from point at angle phi on circle of eff. radius rr, direction rotated theta from inward normal
    const nx=-Math.cos(phi),ny=-Math.sin(phi);const ca=Math.cos(theta),sa=Math.sin(theta);
    const dx=nx*ca-ny*sa,dy=nx*sa+ny*ca;const L=2*rr*Math.cos(theta);
    const px=Math.cos(phi)*rr+dx*L,py=Math.sin(phi)*rr+dy*L;
    return {dx,dy,tau:L/sp,phi2:Math.atan2(py,px)};
  }
  function plan(phi,t,natTheta){
    const r=R(c),b=BRF*r,rr=r-b,sp=K*r;
    const pi=nextOpen(t);const S=pi>=0?phases[pi][0]:1e9;const inOpen=pi>=0&&t>=S;
    const inGap=(ph,tt,m)=>Math.abs(wrap(ph-gapAngle(c,tt)))<gapHalf-m;
    const near=(ph,tt,m)=>Math.abs(wrap(ph-gapAngle(c,tt)))<gapHalf+m;
    const cands=[];for(let d=-72;d<=72;d+=2)cands.push(d*Math.PI/180);
    let best=null,bc=1e9;
    for(const th of cands){
      const ch=chord(phi,th,rr,sp);const ta=t+ch.tau;
      let cost=Math.abs(th-natTheta)*1.0;
      const hitGap=near(ch.phi2,ta,0.12);
      if(inOpen||ta>=S-0.03){
        if(inGap(ch.phi2,ta,0.15)&&ta<=S+0.12){cost=Math.abs(ta-S)*20;} else if(ta>=S-0.03){cost+=50+ (hitGap?0:0);}
        if(hitGap&&!inGap(ch.phi2,ta,0.15))cost+=200;
      } else {
        if(hitGap)cost+=500;
        // lookahead: can we reach the gap at S from there?
        if(S-ta<1.2){let ok=false;
          for(const th2 of cands){const c2=chord(ch.phi2,th2,rr,sp);const tb=ta+c2.tau;
            if(tb>=S-0.03&&tb<=S+0.1&&inGap(c2.phi2,tb,0.15)){ok=true;break;}
            if(tb<S-0.03&&!near(c2.phi2,tb,0.12)&&S-tb<0.6){ok=true;break;}}
          if(!ok)cost+=30;}
      }
      if(cost<bc){bc=cost;best={th,ch};}
    }
    return best.ch;
  }
  for(let f=0;f<NF;f++){const fe=[];
    for(let s=0;s<SUB;s++){t+=DT;
      if(free){x+=vx*DT;y+=vy*DT;continue;}
      if(mode==='ride'){
        const ph=P.phases[ride.pi];const T0=ride.t0,T1=ph[1];
        const xn=Math.min(1,(t-T0)/(T1-T0));
        // ring progress: smooth accelerate (0.55+0.9x) integrated
        const prog=(0.55*xn+0.45*xn*xn);
        const nu=ride.c0+ride.budget*prog;
        while(Math.floor(nu)>c){const e={type:'esc',ring:c,t};events.push(e);fe.push(e);c++;}
        u=nu;
        const off=t>T1-0.22?(gapHalf+0.14)*Math.pow(Math.min(1,(t-(T1-0.22))/0.22),2):0;
        const ang=gapAngle(u,t)+off;const r=R(u)*(1-BRF);
        const nx=Math.cos(ang)*r,ny=Math.sin(ang)*r;vx=(nx-x)/DT;vy=(ny-y)/DT;x=nx;y=ny;
        if(xn>=1){u=c;if(c>=N){free=true;const a=Math.atan2(y,x);const sp=K*R(c)*1.2;vx=Math.cos(a)*sp;vy=Math.sin(a)*sp;const e={type:'free',t};events.push(e);fe.push(e);}
          else{mode='bounce';const phi=Math.atan2(y,x);const ch=plan(phi,t,0);const sp=K*R(c);vx=ch.dx*sp;vy=ch.dy*sp;
            const e={type:'rideEnd',ring:c,t,ang:phi};events.push(e);fe.push(e);}}
        continue;
      }
      x+=vx*DT;y+=vy*DT;
      const r=R(c),b=BRF*r,d=Math.hypot(x,y);
      if(d+b>r){
        const phi=Math.atan2(y,x);
        const pi=nextOpen(t);
        const g=Math.abs(wrap(phi-gapAngle(c,t)));
        if(pi>=0&&t>=P.phases[pi][0]-0.05&&g<gapHalf-0.05){
          mode='ride';ride={pi,t0:t,c0:c,budget:budget[pi]};
          const e={type:'rideStart',ring:c,t,phase:pi};events.push(e);fe.push(e);continue;
        }
        const nx=x/d,ny=y/d;x=nx*(r-b);y=ny*(r-b);
        // natural specular angle relative to inward normal
        const vn=vx*nx+vy*ny;let rvx=vx-2*vn*nx,rvy=vy-2*vn*ny;
        const nat=Math.atan2(-nx*rvy+ny*rvx, -nx*rvx-ny*rvy);
        const natJ=Math.max(-1.2,Math.min(1.2,nat+(rnd()-0.5)*0.3));
        const ch=plan(phi,t,natJ);const sp=K*r;vx=ch.dx*sp;vy=ch.dy*sp;
        const e={type:'hit',ring:c,t,ang:phi,x,y};events.push(e);fe.push(e);
      }
    }
    frames.push({x,y,u:free?N:u,c,mode:free?'free':mode,t:(f+1)/FPS,ev:fe});
  }
  return {frames,events,budget};
}
root.BallSim={simulate,gapAngle,mulberry,wrap,P};
})(typeof window!=='undefined'?window:globalThis);
if(typeof module!=='undefined')module.exports=globalThis.BallSim;
