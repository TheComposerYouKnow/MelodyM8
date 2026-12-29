/* The Quiet Swans - climbing on cars, and breaking things made of glass. */
/* ---------- the top of a car, as something to stand on ---------- */
/* any car you've driven is yours to wreck */
const yours=c=>!!(c&&(c.mydr||c.mine)&&!c.cop&&!c.drv),OWNCAR=['Is that his *own* car?','I think he\u2019s having a row with it.','It\u2019s his car. Leave him.','What did it *do*?'],ownSee=c=>{const m=crowd.find(m=>!m.dead&&!isKid(m)&&!m.fight&&!(m.fear>0)&&!(m.down>0)&&hyp(m.x-c.x,m.y-c.y)<13);if(m&&!(m.say>0)&&Math.random()<.4)speak(m,fresh(OWNCAR));};
const ONTOP=c=>{const K=CARK[c.k];return K&&!K.two&&!K.truck&&!c.lay&&!(c.wat&&c.wat.gone);};
const inCarXZ=(c,x,y)=>{const dx=x-c.x,dy=y-c.y,s=Math.sin(c.a),k=Math.cos(c.a);return[dx*k-dy*s,dx*s+dy*k];},outCarXZ=(c,u,z)=>{const s=Math.sin(c.a),k=Math.cos(c.a);return[c.x+u*k+z*s,c.y-u*s+z*k];};
/* how high the metal is at a spot on the car: bonnet, windscreen, roof, back window, boot, or the bed of a ute */
function carTop(c,u,z){const q=CARK[c.k],[a,b,d,e]=q.cab,lift=(c.hy||0)+(c.sk||0),tail=q.bed?q.bed[1]:q.R;if(Math.abs(u)>q.w+.1||z>q.F+.06||z<tail-.06)return null;let h;
 if(z<=a[0]&&z>=e[0]){h=z>=b[0]?L2(b[1],a[1],(z-b[0])/(a[0]-b[0])):z<=d[0]?L2(d[1],e[1],(z-d[0])/(e[0]-d[0])):L2(d[1],b[1],(z-d[0])/(b[0]-d[0]));if(Math.abs(u)>q.w*.86)h=q.at(q.belt,z);else h+=.03;}
 else if(q.bed&&z<q.bed[0])h=.96;else if(q.tub&&!q.cover&&z<q.tub[0]&&z>q.tub[1]&&Math.abs(u)<q.w*.8)h=.74;else h=q.at(q.top,clamp(z,q.R,q.F))+.02;return h+lift-(c.d&&c.d.t||0)*.07;}
const carsBy=(x,y,r=5)=>around(x,y,r).filter(e=>e.car).concat(traffic.filter(c=>Math.abs(c.x-x)<r&&Math.abs(c.y-y)<r),loose,PC.filter(c=>Math.abs(c.x-x)<r&&Math.abs(c.y-y)<r)).filter((c,i,L)=>ONTOP(c)&&L.indexOf(c)===i);
function topAtXY(x,y){let b=null;for(const c of carsBy(x,y)){const[u,z]=inCarXZ(c,x,y),h=carTop(c,u,z);if(h!==null&&(!b||h>b.h))b={c,u,z,h};}return b;}
G.onc=null;G.oncT=0;
/* in the air, or on a roof, cars stop being walls. Everything else still is one */
const airFree=(x,y,r=.3)=>{for(const[a,b]of[[-r,-r],[r,-r],[-r,r],[r,r]]){const X=x+a,Y=y+b;if(!inMap(X,Y)||wet(groundAt(X,Y))||roomAt(X,Y)||shutNear(X,Y))return false;const q=solid[idx(X,Y)];if(q&&q!==2&&!(q===4&&G.jz>.5))return false;}return true;};
{const f0=freeP;freeP=(x,y)=>{if(!G.car&&!G.cine&&!G.swim&&!G.inB&&(G.onc||G.jz>.3)){const t=topAtXY(x,y);if(t)return(t.c===G.onc||G.jz>=t.h-.36)&&airFree(x,y);if(G.onc||topAtXY(S.x,S.y)||carsBy(x,y,3.4).length&&G.jz>.3)return airFree(x,y);}return f0(x,y);};}
const ONME=['Get *off* my car!','What are you DOING?','Mate! Mate! That\u2019s my *roof*!','Is there a man on my car? There\u2019s a MAN on my CAR!','I\u2019ve only just washed it!'],ONPARK=['Oi! Get down off that!','That\u2019s somebody\u2019s *car*!','He\u2019ll go through the roof, that one.','You\u2019ll dent it!','Seven out of ten. Point your toes.'],OWNER=['Get *off* my car!','I can SEE you, you know!','My car! What did it ever do to you?','That\u2019s coming out of somebody\u2019s pocket, and it isn\u2019t mine!'];
/* a car alarm, for the ones that have one */
function setAlarm(c,t=9){if(yours(c)||CARK[c.k].bed||c.alm>0)return;c.alm=t;c.almB=0;}
const topDent=(c,k,z)=>{c.d=c.d||{f:0,b:0,l:0,r:0};const q=CARK[c.k],w=z>q.cab[0][0]?2:z<q.cab[3][0]?4:1;c.d.t=Math.min(.98,(c.d.t||0)+k);c.d.tz=(c.d.tz||0)|w;c.hp=Math.max(12,(c.hp??100)-k*5);};
/* somebody who lives there comes to the door about it */
function ownerOut(c,lines){if(yours(c)||c.told||c.drv||c.cop||G.quick)return 0;let b=null,bd=18;const f0=c.home;for(const f of f0?[f0]:homes){if(Math.abs(f.x-c.x)>34||Math.abs(f.y-c.y)>34)continue;const d=doorOf(f),q=hyp(d.wx-c.x,d.wy-c.y);if(q<bd){bd=q;b=f;}}if(!b||!b.res)return 0;const p=b.res.find(p=>!p.kid&&!goneFolk(p)&&!crowd.includes(p.m)&&!crew.includes(p.m)&&INDOOR[blkOf(p,hr()).a]);if(!p)return 0;c.told=1;c.home=b;const m=openTo(b,p,lines,1);m.r=p;return 1;}
function landOn(t,v){const c=t.c;G.onc=c;G.oncT=0;G.oncP=[c.x,c.y,c.a];G.jv=0;G.jz=t.h;G.bal=0;const k=clamp((v-2)/14,.05,.3);topDent(c,k,t.z);c.hv=(c.hv||0)-2.4-k*4;c.pt=(c.pt||0)+clamp(t.z,-1.6,1.6)*.9;c.rt=(c.rt||0)-t.u*1.3;noise(0,.14,.42,150,1.1);noise(.01,.1,.2,620,2);tone1(88,0,.2,.2,'triangle',52);G.shake=Math.max(G.shake,.14);for(let i=0;i<4;i++)chip('dust',S.x+(Math.random()-.5)*.6,S.y+(Math.random()-.5)*.6,t.h+.05,(Math.random()-.5),(Math.random()-.5),.4,.5,'#b8ad98',.4);
 S.cartops=(S.cartops||0)+1;c.lands=(c.lands||0)+1;if(!S.flags.cartop){S.flags.cartop=1;toast('You\u2019re on a car. Space to jump again, E to climb down.');}
 if(yours(c)){ownSee(c);return;}
 if(c.cop){heat(.6,'You\u2019re standing on a police car.');return;}
 if(c.drv&&traffic.includes(c)){if(!(c.sayT>now)){c.sayT=now+5;speak(c,fresh(ONME));}c.bolt=.55+Math.random()*.7;if(!(c.hk>now)){c.hk=now+2;hornOf(c);}heat(.2,'A driver is ringing the police about a man on a car.');return;}
 if(c.lands===2||Math.random()<.4)setAlarm(c);if(c.lands>1&&Math.random()<.7)ownerOut(c,OWNER);const m=crowd.find(m=>!m.dead&&!isKid(m)&&!m.fight&&!(m.fear>0)&&!(m.down>0)&&hyp(m.x-c.x,m.y-c.y)<13);if(m){if(!(m.say>0))speak(m,fresh(ONPARK));m.held=2;m.a=m.to=Math.atan2(c.x-m.x,c.y-m.y);if(c.lands===3)heat(.25,'Someone has rung the police about a man on a car.');}}
/* off again: by choice, by walking off the edge, or because the driver has had enough */
function leaveRoof(thrown){const c=G.onc;if(!c)return;const v=c.v||0;G.onc=null;if(Math.abs(v)>4.5||thrown){const s=Math.sin(c.a),k=Math.cos(c.a),q=inCarXZ(c,S.x,S.y),sd=q[0]>=0?1:-1;G.jz=0;G.jv=0;let to=null;for(const w of[1.9,2.4,3,1.5])for(const sg0 of[sd,-sd]){const p=outCarXZ(c,sg0*w,q[1]-.6);if(!to&&free(...p))to=p;}if(!to)to=near(S.x,S.y,0,null,0);[S.x,S.y]=to;const u=Math.min(9,Math.abs(v)*.7);tumble(s,k,u);hurtMe(Math.min(26,2+Math.abs(v)*1.1),s,k);c.scare=Math.max(c.scare||0,3);return;}}
function climbDown(){const c=G.onc;if(!c)return;const[u,z]=inCarXZ(c,S.x,S.y);if(Math.abs(c.v||0)>3)return leaveRoof(1);let to=null;for(const[a,b]of[[Math.sign(u||1)*1.75,z],[-Math.sign(u||1)*1.75,z],[u,CARK[c.k].F+.9],[u,(CARK[c.k].bed?CARK[c.k].bed[1]:CARK[c.k].R)-.9],[1.9,0],[-1.9,0]]){const p=outCarXZ(c,a,b);if(!to&&free(...p)&&!topAtXY(...p))to=p;}if(!to)return toast('There\u2019s nowhere to step down to.');const x0=S.x,y0=S.y,h0=G.jz,a=Math.atan2(to[0]-x0,to[1]-y0),end=()=>{[S.x,S.y]=to;hud();};G.onc=null;G.jz=0;G.jv=0;if(G.quick)return end();scene('cardown',.75,(K,T)=>{const w=sg(T,.05,.5),d=sg(T,.12,.58);if(T>.55&&!K.s){K.s=1;noise(0,.1,.16,160,1);}return{x:L2(x0,to[0],w),y:L2(y0,to[1],w),h:h0*(1-d*d),a,v:0,P:mixP(POSE.stand,POSE.crouch,band(T,0,.2,.5,.75))};},end);}
{const j0=jump;jump=function(){if(G.onc&&mode==='play'&&!panel&&!G.cine){const c=G.onc,v=c.v||0;G.onc=null;G.jv=5.4;c.hv=(c.hv||0)-1.6;noise(0,.08,.12,300,1);if(Math.abs(v)>5){G.jv=0;G.onc=c;return leaveRoof();}return;}j0();};
 const s0=stepJump;stepJump=function(dt){if(G.cine||G.car||G.swim||G.inB){if(G.onc){G.onc=null;G.jz=G.jv=0;}if(G.jz>0&&!G.cine)s0(dt);return;}
  const c=G.onc;if(c){const P=G.oncP;if(!P||c.wat||!ONTOP(c)||hyp(c.x-P[0],c.y-P[1])>6){G.onc=null;return;}
   // go where the car goes
   const s=Math.sin(P[2]),k=Math.cos(P[2]),dx=S.x-P[0],dy=S.y-P[1],u=dx*k-dy*s,z=dx*s+dy*k,da=arc(P[2],c.a,1)-P[2];[S.x,S.y]=outCarXZ(c,u,z);G.a+=da;if(!(G.lookT>0))G.cam+=da;G.oncP=[c.x,c.y,c.a];const h=carTop(c,u,z);
   if(h===null){G.onc=null;if(Math.abs(c.v||0)>4.5)return leaveRoof.call(null,(G.onc=c,1));G.jv=0;return;}
   G.jz+=clamp(h-G.jz,-7*dt,5*dt);G.oncT+=dt;const v=Math.abs(c.v||0);if(v>.6&&G.sp>0)G.sp*=.96;
   // hanging on gets harder the faster it goes
   G.bal=Math.max(0,(G.bal||0)+dt*(v>6.5?(v-5)*.055+Math.abs(da)/Math.max(dt,.001)*.35:-.5));if(G.bal>1){G.bal=0;speak({x:S.x,y:S.y,sp:HERO,hero:1},pick(['Whoa, whoa, WHOA!','That was a mista...','Slow *down*!']),1.6);return leaveRoof(1);}return;}
  const jz0=G.jz;if(jz0>0){const up=G.jv;G.jv-=0;const t=topAtXY(S.x,S.y);if(t&&up<=0&&jz0<=t.h+.04+Math.abs(up)*dt&&jz0>=t.h-.4)return landOn(t,Math.abs(up));}
  s0(dt);
  // come down beside a car, not in it
  if(G.jz<=0&&!freeFoot(S.x,S.y)){const t=carsBy(S.x,S.y,3.6).map(c=>({c,q:inCarXZ(c,S.x,S.y)})).find(({c,q})=>Math.abs(q[0])<CARK[c.k].w+.32&&Math.abs(q[1])<3);if(t){const sd=t.q[0]>=0?1:-1,p=outCarXZ(t.c,t.q[0]+sd*dt*3.4,t.q[1]);if(airFree(...p,.2)){S.x=p[0];S.y=p[1];}}}};
 const n0=nearest;nearest=function(){if(G.onc)return Math.abs(G.onc.v||0)>3?null:{name:'E to climb down',x:G.onc.x,y:G.onc.y,use:'cardown'};return n0();};
 const a0=act;act=function(){if(G.onc&&mode==='play'&&!panel&&!G.cine)return climbDown();a0();};
 const g0=getIn;getIn=function(c){G.onc=null;G.jz=0;c.alm=0;g0(c);};
 const s1=start;start=function(st){G.onc=null;G.gq=null;s1(st);};
 const b0=busted;busted=function(){G.onc=null;G.jz=0;b0();};const k0=knockout;knockout=function(){G.onc=null;k0();};}
/* ---------- glass in cars: a windscreen crazes and holds, side windows go all at once ---------- */
/* c.gl holds how far gone each pane is: w windscreen, b back, l and r the sides. 1 cracked, 2 crazed, 3 out */
function paneBy(reach=1.3){let best=null,bs=1e9;const h=G.onc?G.jz:0;for(const c of carsBy(S.x,S.y,5.5)){if(c===G.car||Math.abs(c.v||0)>1.6&&c!==G.onc||c.cop||c.taxi&&c.drv)continue;const q=CARK[c.k],[u,z]=inCarXZ(c,S.x,S.y),[a,b,d,e]=q.cab,L=[['w',clamp(u,-q.w*.62,q.w*.62),(a[0]+b[0])/2,(a[1]+b[1])/2]];if(!q.panel)L.push(['b',clamp(u,-q.w*.6,q.w*.6),(d[0]+e[0])/2,(d[1]+e[1])/2]);for(const s of[-1,1])if(!G.onc&&u*s>q.w*.8){const z0=q.win[q.win.length-1][1],z1=q.win[0][0];L.push([s>0?'l':'r',s*q.w*.86,clamp(z,z0+.12,z1-.12),(q.cab[1][1]+q.door)/2]);}
  for(const[k,pu,pz,ph]of L){if((c.gl&&c.gl[k]||0)>=3)continue;const p=outCarXZ(c,pu,pz),ds=hyp(p[0]-S.x,p[1]-S.y);if(ds>reach)continue;const f=ds<.35?0:Math.abs(arc(G.a,Math.atan2(p[0]-S.x,p[1]-S.y),1)-G.a);if(f>1.25)continue;const v=ds+f*.55+(k==='w'?-.12:0);if(v<bs){bs=v;best={c,k,x:p[0],y:p[1],h:ph+(c.hy||0),f};}}}return best;}
const TINKLE=(x,y,h,n=20,big=1)=>{const nx=Math.sin(G.a),ny=Math.cos(G.a);for(let i=0;i<n;i++)chip('glass',x+(Math.random()-.5)*.7,y+(Math.random()-.5)*.7,h+(Math.random()-.5)*.35,-nx*.8+(Math.random()-.5)*3.6,-ny*.8+(Math.random()-.5)*3.6,Math.random()*2.6,4+Math.random()*6);const g=Math.max(0,1-hyp(x-S.x,y-S.y)/40);noise(0,.06,.5*g*big,3600,1.1);noise(.02,.35,.24*g*big,5600,1.2);for(let i=0;i<9*big;i++)tone1(2300+Math.random()*3800,.02+i*.04+Math.random()*.04,.13,.032*g,'triangle');};
const CRACKS=(g=1)=>{noise(0,.05,.36*g,2600,1.8);noise(.01,.08,.2*g,900,2);tone1(1500,0,.06,.05*g,'triangle');};
function breakPane(c,k,n,x,y,h){const g=c.gl=c.gl||{},was=g[k]||0,side=k!=='w';g[k]=Math.min(3,was+n);if(side&&g[k]===2)g[k]=n>1?3:2;if(g[k]===3&&was<3)TINKLE(x,y,h,k==='w'?34:24);else{CRACKS();for(let i=0;i<6;i++)chip('glass',x,y,h,(Math.random()-.5)*2,(Math.random()-.5)*2,Math.random()*1.6,2+Math.random()*2);}return g[k]-was;}
const SMASHED=['Oi! That\u2019s a *windscreen*!','Somebody ring somebody!','What did that car do to *you*?','That\u2019s two hundred bucks, that is!','There\u2019s glass everywhere!'],MYGLASS=['My WINDSCREEN!','Are you *mad*?','I\u2019m going! I\u2019m going!','That\u2019s a hire car!'];
function hitGlass(t){if(G.pcd>0)return;audio();if(G.sit)standUp();if(crowd.some(m=>isKid(m)&&!m.dead&&hyp(m.x-S.x,m.y-S.y)<3)){G.pcd=.8;if(!(G.kidSay>now-3)){G.kidSay=now;toast(pick(NOKID));}return;}const bot=botOut(),up=!!G.onc;G.sip=null;G.idle=0;G.pcd=.66;G.sp=0;G.a=Math.atan2(t.x-S.x,t.y-S.y);G.sideP=-(G.sideP||1);G.gest=bot&&!up?{k:'bswing',t:0,T:null,hit:1}:up?{k:'kick',t:0,T:null,hit:1}:{k:'punch',t:.05,s:G.sideP,hit:1};noise(.05,.12,.09,700,.6);
 G.gq={t:up?.26:bot?.26:.13,fn(){const c=t.c;if(!ONTOP(c))return;const d=breakPane(c,t.k,bot?2:t.k==='w'?1:1+(Math.random()<.35?1:0),t.x,t.y,t.h),st=c.gl[t.k];c.rt=(c.rt||0)+(t.k==='l'?-1:t.k==='r'?1:0)*.9;c.pt=(c.pt||0)+(t.k==='w'?-.8:t.k==='b'?.8:0);G.shake=Math.max(G.shake,.18);
  if(bot&&!up&&Math.random()<.45&&has('grog')){breakIt(t.x,t.y,t.h,Math.sin(G.a)*-.4,Math.cos(G.a)*-.4);}else if(!bot&&!up){S.nerve=Math.max(6,S.nerve-(st>=3?4:2));G.hitT=.25;if(gore)bleed(t.x,t.y,t.h,0,0,3);if(!S.flags.knuck){S.flags.knuck=1;toast('Ow. A bottle is better for that.');}}
  if(st>=3){S.windows=(S.windows||0)+1;}if(yours(c)){ownSee(c);return;}setAlarm(c,11);
  if(c.drv&&traffic.includes(c)){speak(c,fresh(MYGLASS));c.bolt=.35;heat(.45,'A driver is ringing the police about a smashed window.');}
  else{const own=ownerOut(c,['My CAR! What are you doing to my *car*?','Right. I\u2019m ringing the police.','That\u2019s not yours to break!']),m=crowd.find(m=>!m.dead&&!isKid(m)&&!m.fight&&!(m.fear>0)&&!(m.down>0)&&hyp(m.x-S.x,m.y-S.y)<16);if(m&&!(m.say>0)){speak(m,fresh(SMASHED));m.a=m.to=Math.atan2(S.x-m.x,S.y-m.y);m.held=2;}if(m||own)heat(st>=3?.4:.22,'Someone has rung the police about smashed glass.');}}};}
/* bullets and head-on crashes do it too */
function paneShot(c,x,y,h){if(!ONTOP(c)||h<CARK[c.k].door-.02)return;const q=CARK[c.k],[u,z]=inCarXZ(c,x,y),k=z>q.cab[1][0]-.05?'w':z<q.cab[2][0]?'b':u>0?'l':'r';if(k==='b'&&q.panel)return;const g=c.gl=c.gl||{},w=g[k]||0;g[k]=k==='w'?Math.min(3,w+1):3;if(g[k]===3&&w<3)TINKLE(x,y,h,16,.7);}
{const s0=smash;smash=function(c,x,y,nx,ny,v,soft){s0(c,x,y,nx,ny,v,soft);if(!ONTOP(c)||v<(soft?13:9.5))return;const[,z]=inCarXZ(c,x,y),k=z>.9?'w':z<-1?'b':0;if(!k||k==='b'&&CARK[c.k].panel)return;const g=c.gl=c.gl||{};g[k]=k==='w'?Math.min(3,(g.w||0)+(v>16?2:1)):v>13?3:Math.max(1,g.b||0);};}
/* ---------- the glass door of a shop that is shut ---------- */
const bkey=b=>b.n+'|'+(b.dx|0),brk=b=>S.brk&&S.brk[bkey(b)],TOUGH=['bank','jewel','fuel'],NOGLASS=b=>/Police/.test(b.n)||['church','class','gym','scafe','ward','clinic','rsl','motel','library'].includes(b.kind)||['hospital','college','hall','gallery'].includes(b.id);
/* when the glazier can get there: nine or one o'clock, and never more than a day away. Until then it's open, and then it's plywood */
const gNow=()=>S.day*1440+S.t,gPlan=q=>{const T=q.d===S.day?gNow():q.d*1440+1380,D=Math.floor(T/1440),j=(q.d*37+(q.n*10|0))%40;q.bt=T;q.fx=[D*1440+540+j,D*1440+780+j,(D+1)*1440+540+j].find(v=>v>T+60);const m=T%1440;q.bd=Math.min(q.fx-30,m<420?D*1440+420:m<1080?T+120:(D+1)*1440+420);},gOld=q=>q.s>=3&&q.fx&&gNow()>=q.fx+27;
/* 0 whole, 1 and 2 cracked, 3 gone, 4 boarded up */
const glassOf=b=>{const q=brk(b);if(!q)return 0;if(q.s>=3){if(!q.fx)gPlan(q);const n=gNow();return n>=q.fx+27?0:n>=q.bd?4:3;}return S.day-q.d>1?0:q.s;},smashedIn=b=>glassOf(b)===3;
function shopGlass(){for(const b of occupied){if(Math.abs(b.dx-S.x)>4||Math.abs(b.dy-S.y)>4||b.wreck||b.kind==='share')continue;/* from either side, open or shut */const[r,f]=b.loc(S.x,S.y),inn=G.inB===b;if((inn||!isShut(b))&&(NOGLASS(b)||TOUGH.includes(b.kind)))continue;if(Math.abs(r)>1.75||(inn?f<0||f>1.9:f>.1||f<-1.75))continue;if(Math.abs(arc(G.a,inn?Math.atan2(b.nx,b.ny):Math.atan2(-b.nx,-b.ny),1)-G.a)>1.1)continue;return b;}return null;}
const RATTLE=['It rattles. That\u2019s all it does.','The door doesn\u2019t mind. Your hand does.','It booms like a drum. Still a door.'];
function hitShop(b){if(G.pcd>0)return;const st=glassOf(b),inn=G.inB===b;audio();G.a=inn?Math.atan2(b.nx,b.ny):Math.atan2(-b.nx,-b.ny);if(st===3)return false;G.pcd=.72;G.sp=0;G.sip=null;const bot=botOut();G.sideP=-(G.sideP||1);G.gest=bot?{k:'bswing',t:0,T:null,hit:1}:{k:'punch',t:.05,s:G.sideP,hit:1};noise(.05,.12,.09,700,.6);
 G.gq={t:bot?.26:.13,fn(){const p=b.at3(.35*(G.sideP||1),-.05),boom=()=>{noise(0,.2,.4,120,1.4);noise(.01,.06,.16,1500,2);tone1(150,0,.3,.12,'sine',110);G.shake=Math.max(G.shake,.12);};
  if(st===4){boom();toast('Plywood. Somebody got here before you. It was you.');return;}
  if(NOGLASS(b)||TOUGH.includes(b.kind)){boom();if(!(G.tghT>now)){G.tghT=now+4;toast(TOUGH.includes(b.kind)?'Security glass. It laughs at you.':/Police/.test(b.n)?'That\u2019s the police station. Even you know better.':'Not this one. You think better of it.');}if(/Police/.test(b.n))heat(.4,'Knocking on the police station window.');return;}
  S.brk=S.brk||{};const q=S.brk[bkey(b)]&&S.brk[bkey(b)].d===S.day&&!gOld(S.brk[bkey(b)])?S.brk[bkey(b)]:S.brk[bkey(b)]={d:S.day,s:0,n:0};q.n=(q.n||0)+(bot?1.6:1);if(!bot){S.nerve=Math.max(6,S.nerve-2);if(gore&&q.n>2)bleed(p[0],p[1],1.3,0,0,2);}
  if(q.n<1.5){boom();toast(pick(RATTLE));return;}if(q.n<2.6){q.s=1;CRACKS();boom();return;}if(q.n<4.2&&!(bot&&Math.random()<.4)){q.s=2;CRACKS(1.2);boom();return;}
  q.s=3;TINKLE(p[0],p[1],1.5,46);G.shake=Math.max(G.shake,.3);if(bot&&has('grog')&&Math.random()<.5)breakIt(p[0],p[1],1.3,0,0);S.shopwin=(S.shopwin||0)+1;if(isShut(b))shopBroken(b);else openBroken(b);save();}};return true;}
/* while they're open, with everybody watching */
function openBroken(b){const m=(crewOf.get(b)||[]).find(m=>!m.dead&&!(m.down>0)),p=b.at3(0,0);if(securOf(b).al&&!(b.siren>0)){b.siren=40;b.kn=1;}if(m){m.a=Math.atan2(S.x-m.x,S.y-m.y);speak(m,pick(['The DOOR! It was *OPEN*!','That\u2019s the *door*! What did the door do?','You could have just *pushed* it!','I\u2019m ringing the police. And the glazier.']),2.6);}toast(`The glass comes down. ${b.n} was open.`);heat(.95,'Someone has rung the police about smashed glass.');}
{const p0=punch;punch=function(){if(mode==='play'&&!panel&&!G.car&&!G.cine&&!G.swim&&!fishing&&!S.gun&&!(typeof inCem==='function'&&inCem(S.x,S.y))&&!(G.pcd>0)){const b=G.onc?null:shopGlass(),busy=!G.onc&&(prey(1.8)||fallen(1.5));if(!busy){const t=paneBy(G.onc?1.6:1.3);if(t&&!cabNear())return hitGlass(t);if(b&&glassOf(b)!==3){hitShop(b);return;}}}if(G.onc)return;p0();};
 // a shop with no glass in the door has no lock worth the name
 const s0=shutNear2;s0(b=>smashedIn(b));
 const l0=lifeNear;lifeNear=function(t){l0((e,...r)=>{if(e.name==='Closed'){const b=occupied.find(b=>b.dx===e.x&&b.dy===e.y);if(b){if(smashedIn(b))return;if(!NOGLASS(b)&&!TOUGH.includes(b.kind)&&glassOf(b)<3)return t({...e,name:'Closed \u00B7 F to try the glass'},...r);}}return t(e,...r);});};
 const h0=shopTopics;shopTopics=function(m){const L=h0(m),b=m.home;if(b&&glassOf(b)===4)L.unshift({q:'What happened to your door?',a:pick(['Some galah put the glass in. Didn\u2019t even take anything. Who *does* that?','The glazier\u2019s on his way. If you hear who did it, tell me first.','Vandals. The police said they\u2019re looking for a man in a hat. That\u2019s half the town.'])});return L;};}
/* ---------- every frame ---------- */
function stepBreaks(dt){const q=G.gq;if(q){if(G.car||G.cine){G.gq=null;}else if((q.t-=dt)<0){G.gq=null;q.fn();}}
 for(const c of traffic)if(c.bolt>0&&(c.bolt-=dt)<=0){c.bolt=0;c.scare=Math.max(c.scare||0,6);noise(0,.5,.2,1300,1.5);}
 for(const L of[parked,traffic,loose])for(const c of L)if(c.alm>0){c.alm-=dt;const d=hyp(c.x-S.x,c.y-S.y);c.lon2=c.alm>0&&(c.alm*2.2%1)<.5;if(d<75&&(c.almB=(c.almB||0)-dt)<0){c.almB=.46;const v=.075*(1-d/75);tone1(610,0,.2,v,'square');tone1(770,.0,.2,v*.7,'square');}if(c.alm<=0)c.lon2=0;}
 for(const b of occupied)if(b.siren>0){b.siren-=dt;const d=hyp(b.dx-S.x,b.dy-S.y);if(d<120&&(b.sirB=(b.sirB||0)-dt)<0){b.sirB=.62;const v=.1*(1-d/120);tone1(1180,0,.3,v,'square',880);tone1(880,.31,.3,v,'square',1180);}}}
{const s0=stepDrive;stepDrive=function(dt){s0(dt);stepBreaks(dt);};}
/* knees bent, arms out */
const SURFP=()=>{const w=Math.sin(now*3.1)*.12+(G.bal||0)*Math.sin(now*9)*.35;return[.70,.22,-.12,w*.6,-.95,-.55,1.25,1.05,.24,-.35+w,-.3,1.15+w,-.35-w,-.3,1.15-w];};
/* nobody parks in a clothes shop */
for(const c of parked.slice())if(!CARK[c.k].two&&[[0,0],[.7,1.6],[-.7,1.6],[.7,-1.6],[-.7,-1.6]].some(q=>roomAt(...outCarXZ(c,...q))))clearFor(c.x,c.y,.6);
