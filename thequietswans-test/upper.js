/* The Quiet Swans - up the Town Hall stairs, and sitting down on any seat you can find. The upstairs is laid out from photos: you climb towards a blank wall with two little signs, turn left or right into a foyer with glass rails and blue curtains, and go through to the dress circle. */
const HUP={U:3.6,f0:3.15,f1:7.4,w:1.95,rows:[12.55,11.65,10.75,9.85],rh:[3.2,3.33,3.47,3.6]},hupSeat=k=>k<10?-9.08+(k+.5)*.52:k<21?-2.86+(k-9.5)*.52:3.88+(k-20.5)*.52;
const HUPT=[{r:-5.4,f:2.6},{r:5.4,f:2.6}],HUPC=(()=>{const L=[];for(const t of HUPT)for(let i=0;i<4;i++){const a=i*TAU/4+.4;L.push({r:t.r+Math.sin(a)*1.08,f:t.f+Math.cos(a)*1.08,rot:Math.PI-a});}for(const r of[-1.6,-.8,0,.8,1.6])L.push({r,f:3.45,rot:Math.PI});for(const f of[3.7,4.5,5.3])L.push({r:8.75,f,rot:Math.PI/2});return L;})();
/* ---------- which floor you are on: 0 the ground, 1 the stairs, 2 upstairs ---------- */
const hupOn=(r,f)=>Math.abs(r)<HUP.w&&f>HUP.f0&&f<HUP.f1,hupLoc=(x,y)=>Math.abs(x-HALL.x)<26&&Math.abs(y-HALL.y)<26&&roomAt(x,y)===HALL?HALL.loc(x,y):null;
const hupH=(r,f)=>hupOn(r,f)?Math.max(.06,(f-HUP.f0)/(HUP.f1-HUP.f0)*HUP.U):f<9.4?HUP.U:HUP.U-.4*clamp((f-9.4)/3.2,0,1),hupHero=()=>{const q=HALL.loc(S.x,S.y);return hupH(...q);};
function hupFree(r,f){const a=Math.abs(r),d=Math.abs(a-3.4);
 if(f>8.55&&f<9.45)return d<.28;if(f>=9.45)return f<13.2&&d<.24||f>=13.08&&f<13.66&&a<8.95;
 if(f<.62||a>8.95)return false;if(a<2.32&&f>3.85&&f<HUP.f1)return a<1.62&&f>7.2;if(r<-7.95&&f>4.4&&f<6.8)return false;
 for(const t of HUPT)if(hyp(r-t.r,f-t.f)<.85)return false;for(const c of HUPC)if(Math.abs(r-c.r)<.36&&Math.abs(f-c.f)<.36)return false;return true;}
{const h0=STEPS.h;STEPS.h=(x,y)=>{if(S&&S.hu&&(x===S.x&&y===S.y||(G.cine||stars()>0)&&hyp(x-S.x,y-S.y)<3.4&&!(x===LORN.x&&y===LORN.y))){const q=hupLoc(x,y);if(q)return hupH(...q);}return h0(x,y);};
 /* the hero can use the stairs. For anybody else they are still a solid block */
 const hero=(x,y)=>{if(G.car||G.trn||!S)return;const q=hupLoc(x,y);if(!q){return S.hu?false:undefined;}const[r,f]=q,c=HALL.loc(S.x,S.y),on=hupOn(r,f),was=S.hu;
  if(was===2)return on?Math.abs(r)<1.62&&c[1]>7.1:hupFree(r,f);if(was===1){if(on)return Math.abs(r)<1.66||Math.abs(r)<Math.abs(c[0]);if(f>=HUP.f1)return hupFree(r,f);return Math.abs(r)<1.62&&f>2.5?true:undefined;}
  if(on&&Math.abs(r)<1.62&&f<HUP.f0+.7&&c[1]<HUP.f0+.5)return true;if(Math.abs(r)<1.62&&f>2.5&&f<=HUP.f0&&c[1]<=HUP.f0+.1)return true;return undefined;};
 const f0=freeFoot;freeFoot=function(x,y,r){const v=hero(x,y);return v===undefined?f0(x,y,r):v;};
 const p0=freeP;freeP=(x,y)=>{if(!G.cine){const v=hero(x,y);if(v!==undefined)return v;}return p0(x,y);};
 const u0=unstick;unstick=function(dt){if(S.hu){LOOSE.to=null;LOOSE.n=0;return;}u0(dt);};
 const n0=nearest;nearest=function(){if(G.sit&&G.sit.ch){const e=S.hu?null:n0();return e&&(e.topics||e.ped)?e:{x:S.x,y:S.y,name:'Stand up',life:()=>standUp()};}if(S.hu===1)return null;if(S.hu===2)return hupNear();return n0();};
 /* through the floor is not a fair fight */
 const y0=prey;prey=function(r){return S.hu?null:y0(r);};
 const s0=start;/* a save made while sitting puts you back on your feet beside the seat */
 start=function(st){G.sit=null;G.camH=null;if(st&&st.ch0){[st.x,st.y]=st.ch0;st.ch0=0;}s0(st);if(!S.hu||!hupLoc(S.x,S.y))S.hu=0;};
 const r0=G.roofAt;G.roofAt=(x,y)=>{if(G.inB!==HALL||!S.hu)return r0(x,y);const[r,f]=HALL.loc(x,y);if(f>9)return 8.1;if(S.hu===1&&hupHero()<2.1&&!(Math.abs(r)<1.8&&f>4.3))return 3.15;return 6.45;};}
const hupLow=(x,y)=>{const q=hupLoc(x,y);if(!q)return 0;const h=hupHero();if(S.hu===1&&h<2.1)return 0;const[r,f]=q;if(Math.abs(r)<1.85&&f>4.3&&f<HUP.f1)return hupH(r,f)+.3;return(f>9?3.5:HUP.U+.25);},hupCam=(X,Y)=>{const q=hupLoc(X,Y);if(!q)return 1;const h=HALL.loc(S.x,S.y)[1];return S.hu===2&&(h>9)!==(q[1]>9.3-(h>9?0:.6))&&Math.abs(Math.abs(q[0])-3.4)>.45?1:0;};
/* once a frame: did that last step change floors? */
function stepUp(dt){if(!S.hu&&G.inB!==HALL)return;const q=G.inB===HALL&&!G.car?hupLoc(S.x,S.y):null;if(!q){S.hu=0;return;}const[r,f]=q;if(hupOn(r,f)&&Math.abs(r)<.34&&!G.cine){/* the rail up the middle: go one side of it or the other */const e=HALL.at3((r<0?-1:1)*Math.min(.34,Math.abs(r)+dt*2.6),f);S.x=e[0];S.y=e[1];}if(hupOn(r,f)){if(S.hu!==1&&!G.cine)S.hu=1;}else if(S.hu===1)S.hu=f>5?2:0;}
{const u0=update;update=function(dt){u0(dt);stepUp(dt);};}
/* ---------- seats ---------- */
/* how high the top of each kind is, and which way it faces: 1 has its back behind it, -1 is the other way about, 0 has no back, so you face whatever it is standing at */
const SEATK={chair:[.48,1],rchair:[.52,1],uchair:[.50,1],bchair:[.48,1],gchair:[.51,1],mchair:[.51,1],tub:[.78,1],seat:[.51,1],pew:[.49,1],stool:[.80,0],bstool:[.62,0],stoolH:[.72,0],sofa:[.54,-1],couch9:[.57,-1],slatb:[.47,-1],bench2:[.49,2],gbench:[.48,2],sbench:[.49,2],booth:[.49,3]};
const seatP=(q,s,o={})=>({top:s,...o,...q});
/* every spot on one seat that you could take, as {x,y,a,h}: a long one lets you sit where you are standing */
function seatsOf(b,q){const K=SEATK[q.t];if(!K)return[];const t=q.rot||(q.turn||0)*Math.PI/2,cs=Math.cos(t),sn=Math.sin(t),P=(r,z)=>b.at3(q.r+r*cs-z*sn,q.f+r*sn+z*cs),dir=(dr,dz)=>{const a=P(0,0),c=P(dr,dz);return Math.atan2(c[0]-a[0],c[1]-a[1]);},fl=STEPS.h(...P(0,0))||.06,L=[],me=b.loc(S.x,S.y),dx=me[0]-q.r,dy=me[1]-q.f,lr=dx*cs+dy*sn,lz=-dx*sn+dy*cs,put=(r,z,a)=>{const p=P(r,z);L.push({x:p[0],y:p[1],a,h:fl+K[0]});};
 if(K[1]===3){for(const s of[-1,1])put(clamp(lr,-.62,.62),s*.70,dir(0,-s));return L;}
 if(K[1]===0){let to=null,d=1.5;for(const o of b.furn)if(!o.soft&&!o.air&&o.H>.5&&o.H<1.4){const e=Math.max(0,Math.abs(o.r-q.r)-o.hr)+Math.max(0,Math.abs(o.f-q.f)-o.hf);if(e<d){d=e;to=[clamp(q.r,o.r-o.hr,o.r+o.hr),clamp(q.f,o.f-o.hf,o.f+o.hf)];if(hyp(to[0]-q.r,to[1]-q.f)<.05)to=[o.r,o.f];}}const c=P(0,0),e=to&&b.at3(...to);put(0,0,e?Math.atan2(e[0]-c[0],e[1]-c[1]):dir(0,1));return L;}
 if(K[1]===2){/* a bench: along its long side, looking into the room */const lx=q.hr>=q.hf,c=[b.w*0,b.D/2],s=lx?Math.sign((c[1]-q.f)*cs-(c[0]-q.r)*sn)||1:Math.sign((c[0]-q.r)*cs+(c[1]-q.f)*sn)||1;if(lx)put(clamp(lr,-q.hr+.3,q.hr-.3),0,dir(0,s));else put(0,clamp(lz,-q.hf+.3,q.hf-.3),dir(s,0));return L;}
 if(q.side){put(-q.side*.05,clamp(lz,-q.hf+.3,q.hf-.3),dir(-q.side,0));return L;}
 const wide=q.hr>.6;put(wide?clamp(lr,-q.hr+.35,q.hr-.35):0,K[1]<0?-.08:q.t==='pew'?.03:0,dir(0,K[1]));return L;}
const taken=(x,y)=>crew.concat(crowd,NPCS,G.extras||[]).some(m=>m!==S&&!m.hid&&!m.dead&&hyp(m.x-x,m.y-y)<.42);
function sitHere(s){if(G.sit||G.cine||G.car||panel||fishing)return;audio();G.gest=null;S.gun='';gunHud();G.sp=0;G.crouch=0;const fl=STEPS.h(S.x,S.y)||.06,z=POSE.seat,b=POSE.bench,bh=s.h-.49;
 G.sit={ch:1,t:0,x:S.x,y:S.y,x0:S.x,y0:S.y,x1:s.x,y1:s.y,a0:G.a,a:s.a,h0:fl,h1:bh,h:fl,dz:0,P:POSE.stand,P1:[...z.slice(0,9),...b.slice(9)],q:0};G.camH=fl;S.ch0=[S.x,S.y];noise(.18,.08,.09,260,1.2);if(!S.flags.chr){S.flags.chr=1;toast('E to stand up again, or just walk off.');}}
function stepSit(dt){const s=G.sit;s.t+=dt;if(keys.w||keys.a||keys.s||keys.d||keys.ArrowUp||keys.ArrowDown||keys.ArrowLeft||keys.ArrowRight||G.joy&&hyp(G.joy.x,G.joy.y)>.3||G.jz>0||G.car||G.cine||S.gun||G.crouch)return standUp();
 const u=sg(s.t,0,.42);S.x=s.x=L2(s.x0,s.x1,u);S.y=s.y=L2(s.y0,s.y1,u);G.a=arc(s.a0,s.a,u);G.sp=0;s.P=mixP(POSE.stand,s.P1,u);s.h=L2(s.h0,s.h1,u);s.dz=L2(0,s.h1-(STEPS.h(S.x,S.y)||.06)-.33,u);const T=Math.sin(now*.9)*.012;if(u===1){s.P=s.P1.slice();s.P[1]+=T;}G.camH=L2(s.h0,s.h1-.12,u);S.nerve=Math.min(100,S.nerve+dt*1.6);G.idle=0;}
{const h0=hatWalk;hatWalk=function(dt){if(G.sit&&G.sit.ch)return stepSit(dt);h0(dt);};
 const s0=standUp;standUp=function(){const s=G.sit;if(s&&s.ch){G.sit=null;G.camH=null;S.ch0=0;if(hyp(S.x-s.x,S.y-s.y)<.6){S.x=s.x0;S.y=s.y0;}noise(0,.06,.06,300,1);return;}s0();};
 const d0=sitDown;sitDown=function(){if(G.sit&&G.sit.ch)return standUp();if(G.inB&&mode==='play'&&!panel&&!G.cine&&!G.car&&!stars()){const e=S.hu===2?hupNear():seatBy(1.5);if(e)return e.life();}d0();};
 const l0=lifeNear;lifeNear=function(t){l0(t);if(G.inB&&!G.trn&&!G.car&&!S.hu&&!G.carry){const e=seatBy(1.2);if(e)t(e,1.3,-.55);}};}
/* the nearest free seat in the room you are in */
function seatBy(R){const b=G.inB;if(!b||!b.furn)return null;let m=null,d=R;const[r,f]=b.loc(S.x,S.y);for(const q of b.furn){if(!SEATK[q.t]||Math.abs(q.r-r)>q.hr+2||Math.abs(q.f-f)>q.hf+2)continue;for(const s of seatsOf(b,q)){const e=hyp(s.x-S.x,s.y-S.y);if(e<d&&!taken(s.x,s.y)){d=e;m=s;}}}return m?{x:m.x,y:m.y,name:'Sit down',R:R+.1,life:()=>sitHere(m)}:null;}
/* upstairs */
function hupNear(){const[r,f]=HALL.loc(S.x,S.y),L=[],fw=Math.atan2(-HALL.nx,-HALL.ny);if(f>9)for(let i=0;i<4;i++)for(let k=0;k<31;k++){const q=hupSeat(k);if(Math.abs(q-r)<1.3&&Math.abs(HUP.rows[i]-f)<1.2)L.push([q,HUP.rows[i]+.02,fw,HUP.rh[i]+.50]);}else for(const c of HUPC)if(hyp(c.r-r,c.f-f)<1.4){const a=HALL.at3(c.r,c.f),e=HALL.at3(c.r-Math.sin(c.rot),c.f+Math.cos(c.rot));L.push([c.r,c.f,Math.atan2(e[0]-a[0],e[1]-a[1]),HUP.U+.52]);}
 let m=null,bd=1.35;for(const q of L){const p=HALL.at3(q[0],q[1]),d=hyp(p[0]-S.x,p[1]-S.y),s=d+Math.abs(arc(G.a,Math.atan2(p[0]-S.x,p[1]-S.y),1)-G.a)*.2;if(d<1.3&&s<bd+.3){if(!m||s<m.s)m={s,x:p[0],y:p[1],a:q[2],h:q[3]};}}
 return m?{x:m.x,y:m.y,name:'Sit down',R:1.4,life:()=>sitHere(m)}:null;}
/* half the chairs in town had their backs to the table. Turn those round before anything is drawn */
let CHFLIP=0;for(const b of occupied)if(b.furn)for(const q of b.furn)if(['chair','uchair','bchair','tub'].includes(q.t)&&!q.rot){let to=null,d=1.35;for(const o of b.furn)if(!o.soft&&!o.air&&o.H>.55&&o.H<1.2){const e=hyp(Math.max(0,Math.abs(o.r-q.r)-o.hr),Math.max(0,Math.abs(o.f-q.f)-o.hf));if(e<d){d=e;to=[clamp(q.r,o.r-o.hr,o.r+o.hr)-q.r,clamp(q.f,o.f-o.hf,o.f+o.hf)-q.f];}}if(!to||hyp(...to)<.05)continue;const t=(q.turn||0)*Math.PI/2,fc=[-Math.sin(t),Math.cos(t)];if((fc[0]*to[0]+fc[1]*to[1])/hyp(...to)<-.5){q.turn=((q.turn||0)+2)%4;CHFLIP++;}}
/* the covered walk beside ALDI is footpath, with nothing growing in it */
{const b=occupied.find(b=>b.n==='ALDI');if(b)for(let r=-7;r<7.4;r+=.5)for(let o=.5;o<5.4;o+=.5){const p=b.at3(r,-o);if(inMap(...p)&&!occ[idx(...p)]&&![T.ROAD,T.LINE,T.LOT].includes(groundAt(...p))){ground[idx(...p)]=T.PATH;setS(...p,0);}}}
