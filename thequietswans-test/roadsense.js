/* The Quiet Swans - people walk around a car with somebody in it, the same as a parked one. And when a race is on, everybody else gets off the road. */
const RSB=c=>{const K=CARK[c.k];return[(K.w||.8)+(K.two?.05:.34),K.F+.28,K.R-.28];};
/* cars that are standing still, or as good as. The parked ones have been solid all along */
function stoodCars(){const L=[];for(const c of[G.car,...traffic,...loose])if(c&&CARK[c.k]&&!CARK[c.k].leg&&!CARK[c.k].board&&Math.abs(c.v||0)<2.2&&!(c.wat&&c.wat.gone)&&!c.lay&&!(c.hy>.4)&&!L.includes(c)&&Math.abs(c.x-S.x)<46&&Math.abs(c.y-S.y)<46)L.push(c);return L;}
/* if the next step would put somebody in a car, they go along the side of it to whichever end is closer */
function roundCars(m,L,dt){for(const c of L){if(Math.abs(m.x-c.x)>8||Math.abs(m.y-c.y)>8)continue;const[W,F,R]=RSB(c),[u,z]=inCarXZ(c,m.x,m.y);
  if(m.path&&m.path.length>1){const q=m.path[0],[a,b]=inCarXZ(c,q[0],q[1]);if(Math.abs(a)<W&&b<F&&b>R)m.path.shift();}
  if(Math.abs(u)>=W||z>=F||z<=R)continue;
  let g=m.rs9&&m.rs9.c===c&&now-m.rs9.t<1.5?m.rs9:null;if(!g||m.path){let a,b;if(m.path&&m.path[0])[a,b]=inCarXZ(c,...m.path[0]);else{const h=m.to??m.a??0;[a,b]=inCarXZ(c,m.x+Math.sin(h)*6,m.y+Math.cos(h)*6);}
   const old=g,fx=old&&old.fz>now;g=m.rs9={c,fz:fx?old.fz:0,z:fx?old.z:z+b>F+R?1:-1,u:fx?old.u:Math.abs(a)<W?(u>0?1:-1):a>0?1:-1};}g.t=now;const v=Math.max(1.3,m.sp1||0)*dt;let U=u,Z=z;
  if(W-Math.abs(u)<=Math.min(F-z,z-R)){U=(u>0?1:-1)*W;Z=z+g.z*v;}else{Z=F-z<z-R?F:R;U=u+g.u*v;}
  let p=outCarXZ(c,U,Z);if(!free(...p)){/* something in the way: try the other end for a while */if(!(g.fz>now)){g.z*=-1;g.fz=now+5;}else if(g.fz<now+4.5){g.u*=-1;g.fz=now+5;}p=outCarXZ(c,Math.abs(u)>.05?(u>0?1:-1)*W:W,z);if(!free(...p))p=outCarXZ(c,(u>0?-1:1)*W,z);if(!free(...p))continue;}
  const dx=p[0]-m.x,dy=p[1]-m.y,l=hyp(dx,dy),k=Math.min(1,dt*3.4/(l||1));m.x+=dx*k;m.y+=dy*k;if((m.sp1||0)>.2&&!m.path)m.a=turnTo(m.a,c.a+(g.z>0?0:Math.PI),dt*5);}}
{const s0=stepPeds;stepPeds=function(dt){s0(dt);if(G.trn)return;const L=stoodCars();if(!L.length)return;for(const m of crowd)if(!m.dead&&!(m.down>0)&&!m.leave9&&!(m.kh>0))roundCars(m,L,dt);for(const n of NPCS)if(n.x!==undefined&&talking!==n&&Math.abs(n.x-S.x)<46&&Math.abs(n.y-S.y)<46)roundCars(n,L,dt);};}
/* ---------- clearing the strip ---------- */
const clrOff=()=>{for(const o of traffic)if(o.auto==='clr'){o.auto=null;o.v=Math.max(0,o.v||0);if(o.clr0){o.clr0=0;sendOff(o);}}};
/* true if somebody is still in one of the two lanes */
function clrStrip(D,g,dt){const R=D.R,gs=alongL(R.c,g.x,g.y)[0],back=Math.min(gs-8.5,D.s0-17),kb=R.w/2-1.05;let bad=0;
 for(let i=traffic.length;i--;){const o=traffic[i];if(o===D.c||o===g||o.scene||!o.drv&&o.auto!=='clr'||o.auto&&!['clr','go'].includes(o.auto))continue;const q=alongL(R.c,o.x,o.y),on=q[0]>-34&&q[0]<R.L&&q[2]<R.w/2+1.5;
  if(!on){if(o.auto==='clr'){o.auto=null;if(o.clr0){o.clr0=0;sendOff(o);}}continue;}
  const dir=Math.cos(o.a-q[3])>0?1:-1,h=q[3]+(dir<0?Math.PI:0),behind=dir>0&&q[0]<gs+3.5;
  if(behind&&q[0]<back-1&&Math.abs(o.v)<.5&&o.auto!=='clr'){o.v=0;}
  if(o.auto!=='clr'){if(behind&&q[0]<back-14)continue;o.clr0=o.auto==='go'?1:0;o.auto='clr';o.ct=0;}
  o.ct+=dt;springs(o,dt);let vt=0,lt=q[1];
  if(dir<0){/* coming the other way: over to the kerb, and stop */lt=-kb;vt=Math.abs(q[1]-lt)>.25?Math.max(2.2,Math.min(9,Math.abs(q[1]-lt)*3.4)):0;}
  else if(behind){/* behind, or beside you: back up and give you room */vt=q[0]>back?-3.4:0;}
  else{/* in front: get going */lt=R.oP;vt=22;}
  o.v+=clamp(vt-o.v,-9*dt,7*dt);const s=Math.sin(h),k=Math.cos(h),sl=clamp(lt-q[1],-1,1)*Math.min(1,Math.abs(o.v)*.22)*2.2*dt,lx=Math.cos(q[3]),ly=-Math.sin(q[3]),nx=o.x+s*o.v*dt+lx*sl,ny=o.y+k*o.v*dt+ly*sl,hit=carSolid(o,nx,ny,h);
  if(!hit||o.ct>5&&hit[2]===2){o.x=nx;o.y=ny;}else{o.v*=.4;}o.a=turnTo(o.a,h+(dir>0?1:-1)*clamp((lt-q[1])*.12,-.2,.2)*(Math.abs(o.v)>1?1:0),dt*2);o.roll=(o.roll||0)+o.v*dt/.33;
  const n=alongL(R.c,o.x,o.y),inL=Math.abs(n[1]-R.oP)<1.95||Math.abs(n[1]-R.oR)<1.95,blk=inL&&(dir<0||!behind||n[0]>D.s0-15);
  if(blk&&n[0]<D.s0+D.D+20){if(o.ct>7&&(!inView(o.x,o.y,30)||hyp(o.x-S.x,o.y-S.y)>130)||o.ct>18){traffic.splice(i,1);continue;}bad=1;}}
 return bad;}
{const s0=stepDuel;stepDuel=function(dt){const D=G.duel,g=duelCar();if(D&&D.R&&g&&D.st==='set'){D.blk=clrStrip(D,g,dt);if(D.blk&&!(D.cnt>0)){D.t=Math.max(0,D.t-dt);D.rdy=0;}}else if(D&&D.R&&g&&D.st==='go')clrStrip(D,g,dt);s0(dt);
  if(G.duel===D&&D&&D.st==='set'&&D.blk&&!(D.cnt>0))jobText('Hang on. Somebody\u2019s moving their car');if(!G.duel||G.duel.st==='done')clrOff();};
 const d0=duelOff;duelOff=function(k){clrOff();d0(k);};}
