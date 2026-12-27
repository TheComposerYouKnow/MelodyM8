/* The Quiet Swans - the chase. Five stars, more than one police car, officers who get out and run, and a fair chance of getting away: they only know what they can see. */
const PC=[],BLOCKS=[],HELI={on:0,x:0,y:0,h:60,a:0,rot:0,out:0};G.last=null;G.lostT=0;G.seenT=0;G.starT=0;
const stars=()=>G.heat<.95?0:clamp(Math.floor(G.heat+.05),1,5),
 NCAR=[0,1,2,3,5,6],maxFoot=()=>gunfight()?Math.min(6,stars()+1):stars()>1?2:1,ncar=s=>NCAR[s]+(gunfight()&&s>=2?s>3?2:1:0),NBIKE=[0,0,0,1,2,2],TOPV=[0,24.5,26.5,28.5,30.5,33],LOSE=[0,10,15,21,28,36],
 onFoot=()=>PC.filter(c=>c.off).length;
/* nothing but open air between two points: walls and buildings hide you, fences and cars don't */
const sightTo=(ax,ay,bx,by)=>{const d=hyp(bx-ax,by-ay),n=Math.ceil(d/1.6)||1;for(let i=1;i<n;i++){const x=ax+(bx-ax)*i/n,y=ay+(by-ay)*i/n;if(inMap(x,y)&&occ[idx(x,y)])return 0;}return 1;};
/* how far off they can pick you out: further in a moving car, not so far at night with the lights off */
const seeRange=()=>{const c=G.car,dark=DARKN()&&!(c&&c.lon);return(c?Math.abs(c.v)>6?105:75:G.sp>5?66:52)*(dark?.62:1);};
const copSees=c=>{if(G.inB)return 0;const o=c.off||c,d=hyp(o.x-S.x,o.y-S.y);return d<seeRange()&&(d<5||sightTo(o.x,o.y,S.x,S.y));};
/* ---------- arriving ---------- */
function freshCop(x,y,a){return{x,y,a,v:0,k:'sedan',c:'#f2f3f5',cop:1,hp:1e9,s:0,re:0,lat:0,pl:Math.random()*99|0,arm:190,seen:0,wail:Math.random()*.6};}
spawnCop=function(){if(!G.last)G.last=[S.x,S.y];const n=PC.filter(c=>!c.block).length;if(n>=ncar(Math.max(1,stars())))return;let b=null;const{X,Y,ok}=NET;for(let k=0;k<500;k++){const i=Math.random()*X.length|0,d=hyp(X[i]-S.x,Y[i]-S.y);if(!ok[i]||d<100||d>270||PC.some(c=>hyp(c.x-X[i],c.y-Y[i])<25)||d<170&&seen(X[i],Y[i])&&sightTo(X[i],Y[i],S.x,S.y))continue;const q=Math.abs(d-150);if(!b||q<b[1])b=[i,q];if(k>120&&b)break;}
 if(!b)return;const i=b[0],p=netPath(i,NET.near(...G.last));if(!p||p.length<2)return;const a=Math.atan2(X[p[1]]-X[i],Y[p[1]]-Y[i]),o=laneT(NET.W[i]);const c=freshCop(X[i]+Math.cos(a)*o,Y[i]-Math.sin(a)*o,a);if(PC.filter(q=>q.k==='moto').length<NBIKE[stars()])Object.assign(c,{k:'moto',c:'#f4f5f6',lon:1});c.v=12;PC.push(c);if(!cop)cop=c;};
{const h0=heat;heat=function(n,why){const was=stars();h0(n,why);if(n>0&&G.heat>=.95&&(!G.last||!was))G.last=[S.x,S.y];const s=stars();if(s>was)G.starT=now+2.2;
  if(s>was&&was>0&&!G.cine)toast(['','','Two cars now. They mean it.','Three stars. They\u2019ve sent a motorbike, and it fits where cars don\u2019t.','Four stars. That sound is a helicopter. Look up. And watch the road for stop sticks.','Five stars. Every siren in the district, and the helicopter isn\u2019t going anywhere.'][s]);};}
/* ---------- driving ---------- */
function planCop(c,x,y){const a=NET.near(c.x+Math.sin(c.a)*6,c.y+Math.cos(c.a)*6),b=NET.near(x,y);if(a===b){c.line=null;return;}const p=netPath(a,b);if(!p||p.length<2){c.line=null;c.fail=(c.fail||0)+1;return;}c.fail=0;c.line=driveLine(p.slice(0,46),null,c);c.s=0;c.li=0;c.lat=0;}
/* along the line, slowing for bends and steering round whatever is in the road */
function runLine(c,dt,top,others){const l=c.line,q0=onLine(l,c.s,c),n1=onLine(l,c.s+4+c.v*.3,{li:c.li}),n2=onLine(l,c.s+10+c.v*.95,{li:c.li}),h1=Math.atan2(n1[0]-q0[0],n1[1]-q0[1]),h2=Math.atan2(n2[0]-n1[0],n2[1]-n1[1]),bend=c.s>l.L-12?0:Math.abs(arc(h1,h2,1)-h1);let vt=top*(bend>1?.3:bend>.55?.42:bend>.25?.68:1);
 const s=Math.sin(h1),k=Math.cos(h1);let want=0,bd=99;for(const o of others){if(o===c)continue;const a=o.x-q0[0],b=o.y-q0[1];if(Math.abs(a)>34||Math.abs(b)>34)continue;const f=a*s+b*k,z=a*k-b*s;if(f<1||f>10+c.v*.8||Math.abs(z)>2.6||f>bd)continue;bd=f;want=z>0?z-3.3:z+3.3;if(Math.abs(want)>4.2)want=Math.sign(want)*4.2;if(o.cop&&!o.block&&f<8)vt=Math.min(vt,Math.max(3,Math.abs(o.v||0)));}
 c.lat+=clamp(want-c.lat,-6*dt,6*dt);c.v+=clamp(vt-c.v,-22*dt,10.5*dt);c.s+=c.v*dt;const q=onLine(l,c.s,c);let X=q[0]+k*c.lat,Y=q[1]-s*c.lat;if(Math.abs(c.lat)>.2&&carSolid(c,X,Y,h1,1)){c.lat*=1-Math.min(1,dt*5);X=q[0]+k*c.lat;Y=q[1]-s*c.lat;}
 if(c.ox||c.oy){const d=Math.exp(-dt*2);c.ox*=d;c.oy*=d;X+=c.ox;Y+=c.oy;if(hyp(c.ox,c.oy)<.03)c.ox=c.oy=0;}const vx=X-c.x,vy=Y-c.y;c.x=X;c.y=Y;const df=arc(c.a,c.v>2&&hyp(vx,vy)>.01?Math.atan2(vx,vy):h1,1)-c.a;c.a=turnTo(c.a,c.a+df,dt*(2+c.v*.3));c.steer=clamp(df*2,-.5,.5);c.braking=vt<c.v-1;c.roll=(c.roll||0)+c.v*dt/.33;return c.s>=l.L-.5;}
/* straight at something, off the plan */
function steerAt(c,dt,x,y,vt,keep){const d=hyp(x-c.x,y-c.y),df=arc(c.a,Math.atan2(x-c.x,y-c.y),1)-c.a;c.a=turnTo(c.a,c.a+df,dt*(1+Math.min(Math.abs(c.v),16)*.17));c.steer=clamp(df,-.5,.5);if(Math.abs(df)>.8)vt=Math.min(vt,7);if(d<keep)vt=0;c.v+=clamp(vt-c.v,-24*dt,10.5*dt);const nx=c.x+Math.sin(c.a)*c.v*dt,ny=c.y+Math.cos(c.a)*c.v*dt,h=carSolid(c,nx,ny,c.a,1);if(!h){c.x=nx;c.y=ny;c.jam=0;}else{c.v*=-.3;c.jam=(c.jam||0)+dt;}c.line=null;c.roll=(c.roll||0)+c.v*dt/.33;return d;}
/* the first place on the road ahead of a moving car, following the street it is on */
function aheadOf(o,D){const{X,Y,R}=NET;let i=NET.near(o.x+Math.sin(o.a)*5,o.y+Math.cos(o.a)*5),l=0;const w=Math.sign(o.v||1),fx=Math.sin(o.a)*w,fy=Math.cos(o.a)*w,dr=[1,-1].find(q=>R[i+q]===R[i]&&(X[i+q]-X[i])*fx+(Y[i+q]-Y[i])*fy>0);if(!dr)return null;while(l<D){const j=i+dr;if(R[j]!==R[i])break;l+=hyp(X[j]-X[i],Y[j]-Y[i]);i=j;}return{i,l,dr,x:X[i],y:Y[i]};}
/* ---------- on foot ---------- */
const footFree=(x,y)=>free(x,y)&&!roomAt(x,y)&&!wet(groundAt(x,y));
function getOff(c,raid){const sd=(S.x-c.x)*Math.cos(c.a)-(S.y-c.y)*Math.sin(c.a)<0?1:-1;const p=gunfight()&&!raid?besideCar(c,c.x*2-S.x,c.y*2-S.y):besideCar(c,S.x,S.y);c.off={x:p[0],y:p[1],a:Math.atan2(S.x-p[0],S.y-p[1]),v:0,ph:0,h:0,t:0,re:0,home:0,raid};if(raid){c.off.x=c.x;c.off.y=c.y;const q=besideCar(c,raid.dx,raid.dy);c.off.x=q[0];c.off.y=q[1];}if(c.k==='moto')c.off.sp=BIKESP;c.empty=1;c.v=0;noise(0,.12,.3,180,1.4);if(!raid&&!(G.footSay>now)){G.footSay=now+9;speak({x:p[0],y:p[1],sp:OFFSP},pick(['Oi! Stay there!','Police! Stop running!','Don\u2019t make me run. I *hate* running.','I just had these boots polished!','Stop! I have a bad knee!']),2.4);}}
/* a rider knocked off lies there a moment, and gets up on foot */
const BIKESP={...OFFSP,hat:'#f4f5f6',cap:'hard',vest:'#d6e03a',seed:.61};
function bikeDown(c,dx,dy,v){if(c.off||c.empty)return;const m=mkPed(BIKESP,c.x+dx*.9,c.y+dy*.9);if(!grid1(m.x,m.y,.2)){m.x=c.x;m.y=c.y;}Object.assign(m,{a:Math.atan2(-dx,-dy),kx:dx*v*.45,ky:dy*v*.45,kh:Math.min(3.5,v*.25),hz:.3,down:3,dn0:3,hp:100,held:0,cop:1,cross:0});crowd.push(m);speak(m,pick(['My knee! My good knee!','That was a *brand new bike*!','Officer down! It\u2019s me! I\u2019m the officer!']));c.off={x:m.x,y:m.y,a:m.a,v:0,ph:0,h:0,t:0,re:0,home:0,sp:BIKESP,ped:m};c.empty=1;c.v=0;c.sx=c.sy=c.sw=0;c.hit=0;c.lay=1;c.line=null;}
/* clear to walk, which a parked car isn't */
const walkLine=(ax,ay,bx,by)=>{if(!clearLine(ax,ay,bx,by))return 0;if(roomAt(ax,ay))return 1;const d=hyp(bx-ax,by-ay);for(let r=.5;r<d-1.3;r+=.5)if(!footFree(ax+(bx-ax)*r/d,ay+(by-ay)*r/d))return 0;return 1;};
function stepOff(c,dt){const o=c.off;if(o.ped){const m=o.ped,i=crowd.indexOf(m);if(m.dead||i<0&&m.down>0){o.ped=null;c.hp=0;return;}if(m.down>0)return;if(i>=0)crowd.splice(i,1);o.x=m.x;o.y=m.y;o.a=m.a;o.ped=null;}
 if(o.raid)return stepRaid(c,dt);o.t+=dt;const d=hyp(S.x-o.x,S.y-o.y),dc=hyp(c.x-o.x,c.y-o.y);
 if(!o.home&&(G.car&&Math.abs(G.car.v)>3||d>(o.far?135:58)||G.inB&&o.t>4&&d<30&&(o.wt=(o.wt||0)+dt)>7||!stars()))o.home=1;
 if(o.home&&!G.car&&!G.inB&&d<20&&stars()&&copSees(c)){o.home=0;o.wt=0;}
 if(o.home&&(dc<2.2||!inView(o.x,o.y,14))){c.off=null;c.empty=0;c.lay=0;c.re=0;noise(0,.12,.25,180,1.4);return;}
 if(o.j){o.j.t+=dt;const u=clamp(o.j.t/.75,0,1);o.x=L2(o.j.a[0],o.j.b[0],u);o.y=L2(o.j.a[1],o.j.b[1],u);o.h=Math.sin(u*Math.PI)*1.35;o.v=2;if(u>=1){o.j=null;o.h=0;noise(0,.1,.16,160,1);}return;}
 if(offFight(c,o,d,dt))return;const seesMe=!G.inB&&d<seeRange()&&sightTo(o.x,o.y,S.x,S.y);if(seesMe)o.lk=[S.x,S.y];const T=o.home?[c.x,c.y]:o.lk||G.last||[S.x,S.y],dt2=hyp(T[0]-o.x,T[1]-o.y),
  // quick off the mark, then puffed: you can outrun one of these
  sp=o.home?3.2:Math.max(5.1,7.1-o.t*.17);if(!o.puff&&o.t>14&&!o.home&&d<30){o.puff=1;speak({x:o.x,y:o.y,sp:o.sp||OFFSP},pick(['*puff* You\u2019re only... *puff*... making it worse!','I am going to... need a minute.','Radio! Somebody! He\u2019s *fast*!']),2.4);}
 if(!o.home&&d<1.25){o.v=0;return;}if(!o.home&&dt2<1.2){o.v=0;o.a+=dt*Math.sin(o.t*1.3)*1.6;/* nobody here: have a look round the corner, over the gate, behind the shed */if((o.lookT=(o.lookT||0)+dt)>1.5){o.lookT=0;const R=6+Math.min(16,G.lostT);for(let k=0;k<14;k++){const a=Math.random()*TAU,r=4+Math.random()*R,x=G.last[0]+Math.sin(a)*r,y=G.last[1]+Math.cos(a)*r;if(footFree(x,y)){o.lk=[x,y];o.path=null;o.re=0;break;}}}return;}
 let g=T;if(!walkLine(o.x,o.y,...T)){o.re-=dt;if(o.re<0||!o.path){o.re=1.3;const f=T;const p=route(o.x,o.y,f[0],f[1]);o.path=p&&p.length>1?p:null;o.pi=1;}if(o.path){while(o.pi<o.path.length-1&&hyp(o.path[o.pi][0]-o.x,o.path[o.pi][1]-o.y)<.7)o.pi++;g=o.path[o.pi];}}else o.path=null;
 // a fence between you is no use: over she goes
 if(!o.home&&d<13&&!clearLine(o.x,o.y,S.x,S.y)&&seesMe){const a=Math.atan2(S.x-o.x,S.y-o.y),s=Math.sin(a),k=Math.cos(a);for(let r=.4;r<1.1;r+=.15)if(thinAt(o.x+s*r,o.y+k*r)){for(let q=r+.6;q<r+2.4;q+=.2)if(footFree(o.x+s*q,o.y+k*q)&&hyp(o.x+s*q-S.x,o.y+k*q-S.y)>.75){o.j={t:0,a:[o.x,o.y],b:[o.x+s*q,o.y+k*q]};o.a=a;return;}break;}else g=[S.x,S.y];}
 const a=Math.atan2(g[0]-o.x,g[1]-o.y),v=sp*dt,x=o.x+Math.sin(a)*v,y=o.y+Math.cos(a)*v,x0=o.x,y0=o.y;if(footFree(x,o.y))o.x=x;if(footFree(o.x,y))o.y=y;const mv=hyp(o.x-x0,o.y-y0)/dt;if(mv<.6){o.jam=(o.jam||0)+dt;if(o.jam>1.2){o.path=null;o.re=0;o.jam=0;const e=near(o.x,o.y,0,null,0);if(e&&hyp(e[0]-o.x,e[1]-o.y)<2)[o.x,o.y]=e;}}else o.jam=0;
 o.v+=(mv-o.v)*Math.min(1,dt*9);o.ph+=o.v*dt*(o.v>4?1.75:3.05);o.a=turnTo(o.a,a,dt*10);}
/* ---------- stop sticks and a car across the road ---------- */
function layBlock(){const c=G.car,A=c&&aheadOf(c,130);if(!A||A.l<75||BLOCKS.length)return 0;const{X,Y,W}=NET,i=A.i,j=i-A.dr,a=Math.atan2(X[i]-X[j],Y[i]-Y[j]),s=Math.sin(a),k=Math.cos(a),w=W[i];if(w>34||SIGSITE.some(q=>hyp(q.x-X[i],q.y-Y[i])<45)||hyp(X[i]-S.x,Y[i]-S.y)<70)return 0;
 // sticks on your side, the car across the other, and just enough room by the kerb if you are quick
 const o=laneT(w),sx=X[i]+k*(o*.7),sy=Y[i]-s*(o*.7),px=X[i]-k*(o*.9+.8),py=Y[i]+s*(o*.9+.8);if(carSolid(null,px,py,a+Math.PI/2,1))return 0;const p=freshCop(px,py,a+Math.PI/2);p.block=1;p.v=0;p.empty=1;PC.push(p);const f=besideCar(p,sx,sy);BLOCKS.push({x:sx,y:sy,a,hw:Math.min(w/2-1.2,3.1),t:0,car:p,man:{x:f[0],y:f[1],a:a+Math.PI,v:0,ph:0}});return 1;}
function stepBlocks(dt){for(let n=BLOCKS.length;n--;){const b=BLOCKS[n],c=G.car,d=hyp(b.x-S.x,b.y-S.y);b.t+=dt;b.man.a=turnTo(b.man.a,Math.atan2(S.x-b.man.x,S.y-b.man.y),dt*5);if(d<120&&!G.cine)G.extras.push({...b.man,sp:OFFSP,t:now,hr:d<45?[b.man.x+Math.sin(b.man.a)*.5,1.45,b.man.y+Math.cos(b.man.a)*.5,1]:null});
  if(c&&!c.taxi&&!c.flat&&!(CARK[c.k].leg||CARK[c.k].board)&&d<6){const s=Math.sin(b.a),k=Math.cos(b.a);for(const z of[1.3,-1.3]){const x=c.x+Math.sin(c.a)*z-b.x,y=c.y+Math.cos(c.a)*z-b.y;if(Math.abs(x*s+y*k)<.45&&Math.abs(x*k-y*s)<b.hw&&Math.abs(c.v)>1&&!(c.hy>.3)){c.flat=1;noise(0,.9,.35,2600,.7);noise(0,.1,.4,300,1);G.shake=Math.max(G.shake,.35);c.hv=(c.hv||0)+2;toast('Your tyres are gone. You can limp, or get out and run.');break;}}}
  if(d>190||b.t>28||!stars()){const c=b.car;c.block=0;c.empty=0;c.re=0;c.v=0;BLOCKS.splice(n,1);if(PC.filter(q=>!q.block).length>NCAR[Math.max(1,stars())]){PC.splice(PC.indexOf(c),1);planCop(c,...G.last||[S.x,S.y]);if(c.line)COPHOME.push(c);}}}}
/* a car on its rims */
{const d0=driveStep;driveStep=function(dt,f,s){const c=G.car;if(c&&c.flat&&c.v>1){c.flat+=dt;s=clamp(s+Math.sin(now*3.1+(c.pl||0))*.25,-1,1);if(c.v>13)c.v-=c.v*dt*1.1;if(Math.random()<dt*c.v*1.6)for(const z of[1,-1])chip('spark',c.x+Math.sin(c.a)*1.3*(Math.random()<.5?1:-1)+Math.cos(c.a)*.75*z,c.y+Math.cos(c.a)*1.3-Math.sin(c.a)*.75*z,.08,-Math.sin(c.a)*3+(Math.random()-.5)*3,-Math.cos(c.a)*3+(Math.random()-.5)*3,1+Math.random()*2,.3);c.rimT=(c.rimT||0)-dt;if(c.rimT<0){c.rimT=.13;noise(0,.08,.07,900+Math.random()*700,2);}}d0(dt,f,s);};}
/* you drove into a police car. Them driving into you doesn't count */
function copRam(o){const c=G.car;if(!c||Math.abs(c.v)<6||G.ramT>now)return;const f=((o.x-c.x)*Math.sin(c.a)+(o.y-c.y)*Math.cos(c.a))*Math.sign(c.v);if(f<.8)return;G.ramT=now+3;blame('ram');heat(.55,stars()?'':'You\u2019ve hit a police car.');}
CRIME.ram=4;CHARGE.ram=f=>[`Ramming a police car. Sergeant Haddon had only just finished paying off the last one. The fine is $${f}.`,`\u201CThat was a *new* bumper.\u201D Sergeant Haddon takes $${f} towards another one.`];PARTING.ram=['Leave a gap. A big one.','It had that new car smell. *Had*.'];
/* it keeps out in front of you, where you can see it and it can see you, and never whips round when you turn your head */
const LOUD=['This is the police. You in the brown coat. Stop.','There is nowhere to go. It is a very flat town.','Put your hands up. Not like that. Like you *mean* it.','We can see you. We can see your *house*. You haven\u2019t got one.'];
function stepHeli(dt,any){const h=HELI,L=G.last||[S.x,S.y],on=any||h.see,cx=on?S.x:L[0],cy=on?S.y:L[1],w=G.car&&Math.abs(G.car.v)>5?G.car.a:G.cam;/* with a gun pointed at it, it circles instead of keeping to where you look */if(S.gun&&S.gun!=='knife'&&!G.car&&h.oa!==undefined)h.oa+=dt*.09*(Math.sin(now*.07)>0?1:-1);else h.oa=turnTo(h.oa??w,w+(Math.sin(now*.13)>0?1:-1)*.36+Math.sin(now*.4)*.05,dt*.5);const R=(on?58:26)+Math.sin(now*.21)*9,tx=h.out?h.x+Math.sin(h.oa)*90:cx+Math.sin(h.oa)*R,ty=h.out?h.y+Math.cos(h.oa)*90:cy+Math.cos(h.oa)*R,d=hyp(tx-h.x,ty-h.y)||1,v=Math.min(44,d*.8);h.v=v;h.x+=(tx-h.x)/d*v*dt;h.y+=(ty-h.y)/d*v*dt;
 // nose towards you when it hangs there, nose forward when it has somewhere to be
 const fa=v>14?Math.atan2(tx-h.x,ty-h.y):Math.atan2(cx-h.x,cy-h.y)+.5;h.a=turnTo(h.a,fa,dt*1.3);h.h+=((h.out?80:18.5+Math.sin(now*.31)*1.5)-h.h)*Math.min(1,dt*.55);const D=hyp(h.x-S.x,h.y-S.y);h.see=!h.out&&!G.inB&&D<82&&!roomAt(S.x,S.y)&&!heliBlind(dt);if(h.see)h.seen=1;
 if(h.see&&(h.sT=(h.sT??6)-dt)<0){h.sT=22+Math.random()*16;toast(`From the sky, very loud: \u201C${fresh(LOUD)}\u201D`);}
 if(h.out&&D>330)h.on=0;return h.see;}
/* ---------- the whole chase, once a frame ---------- */
function clearPolice(){PC.length=0;BLOCKS.length=0;HELI.on=0;G.last=null;G.lostT=0;G.hide=0;G.callT=0;cop=null;}
const COPHOME=[];
stepCop=function(dt){G.grab=null;stepKnow(dt);for(let n=PC.length;n--;)if(!(PC[n].hp>0))PC.splice(n,1);
 // the ones who have given up drive back to the station
 for(let n=COPHOME.length;n--;){const c=COPHOME[n],d=hyp(c.x-S.x,c.y-S.y);if(c.off){c.off.home=1;stepOff(c,dt);if(c.off&&!G.cine)!c.off.ped&&G.extras.push({...c.off,sp:c.off.sp||OFFSP,t:now});if(d>90)COPHOME.splice(n,1);continue;}if(!c.line||runLine(c,dt,13,traffic)||d>200||d>40&&!inView(c.x,c.y))COPHOME.splice(n,1);springs(c,dt);}
 const el=$('heat'),st=stars();
 if(!st){if(PC.length||BLOCKS.length){if(G.cine&&/bust|ko/.test(G.cine.k)){for(const c of PC)c.v=0;cop=null;el.hidden=true;return;}clearPolice();}cop=null;if(HELI.on)stepHeli(dt,0);if(G.heat>0)G.heat=Math.max(0,G.heat-dt*.03);el.hidden=true;return;}
 if(!G.last)G.last=[S.x,S.y];
 // until the first car finds you, people keep ringing in where you've got to
 G.callT=PC.some(c=>c.seen)?99:(G.callT||0)+dt;if(G.callT<17&&!G.inB){G.last=[S.x,S.y];G.lostT=0;}
 // more of them turn up, one at a time
 G.moreT=(G.moreT??0)-dt;if(PC.filter(c=>!c.block).length<ncar(st)&&G.moreT<0){G.moreT=(gunfight()?1.6:2.6)+Math.random()*2;spawnCop();}
 let any=0,near1=null,nd=1e9;for(const c of PC){const d=hyp(c.x-S.x,c.y-S.y),sees=copSees(c);if(sees){any=1;c.seen=1;}if(d<nd&&!c.block){nd=d;near1=c;}c.d0=d;c.sees=sees;}cop=near1||PC[0]||null;
 // the helicopter: only a roof hides you from it
 if(st>=4&&!HELI.on&&!(G.noHeli>now)){HELI.on=1;HELI.hp=240;HELI.fall=null;HELI.seen=0;HELI.wr=null;G.cvT=0;const a=G.cam+(Math.random()-.5)*.9;HELI.x=S.x+Math.sin(a)*300;HELI.y=S.y+Math.cos(a)*300;HELI.h=48;HELI.out=0;HELI.oa=G.cam;HELI.sT=6;}
 if(HELI.on&&stepHeli(dt,any))any=1;
 const R=raidOf();if(R&&raidKnown(R,dt)){any=1;G.callT=99;for(const c of PC)c.seen=1;}
 const cam=!any&&st>=2?seenByCam():null;if(cam&&!(G.camT>now)){G.camT=now+14;G.last=[S.x,S.y];G.lostT=0;G.hide=Math.max(0,G.hide-LOSE[st]*.35);toast(`The camera outside ${cam.n} has seen you. They know which street you\u2019re in.`);}
 if(any){G.last=[S.x,S.y];G.lostT=0;G.hide=Math.max(0,G.hide-dt*22);G.seenT+=dt;const c=G.car;
  // running from them for long enough makes it worse, up to a point
  G.runT=(G.runT||0)+(c&&Math.abs(c.v)>9||G.sp>5?dt:0);if(G.runT>45){G.runT=0;if(st<2)heatTo(st+1);}}
 else{const here=HELI.on&&HELI.seen||PC.some(c=>c.seen||hyp(c.x-G.last[0],c.y-G.last[1])<45),far=hyp(S.x-G.last[0],S.y-G.last[1]);G.lostT+=dt;
  // swapping cars out of sight throws them off
  if(G.car!==G.wasCar&&G.car&&G.lostT>1&&here&&!(G.swapT>now)){G.swapT=now+20;G.hide+=LOSE[st]*.45;toast('They\u2019re looking for the other car.');}
  if(R){}else if(here||G.lostT>25)G.hide+=dt*(G.inB?1.5:far>140?1.7:far>70?1.25:1);}
 G.wasCar=G.car;const need=LOSE[st];el.hidden=false;const gb=G.grabL&&now-G.grabL.at<.12?G.grabL:null;el.classList.toggle('lost',!any&&G.lostT>1);$('heatS').innerHTML=[1,2,3,4,5].map(i=>`<i class="${i<=st?'on':''}">\u2605</i>`).join('');$('heatB').style.width=(gb?clamp(gb.t/HOLDT*100,0,100):clamp(100-G.hide/need*100,0,100))+'%';const ht=G.gu?'You\u2019ve given up. Stand still':gb?'They\u2019ve got you! '+(G.touch?'Punch':'F')+' to break free':G.resist>now?'Refusing arrest. They will shoot':R&&any?'They know you\u2019re in there':any?HELI.see&&!PC.some(c=>c.sees)?'The helicopter can see you. Get under something':'The police can see you':HELI.on&&G.cvr&&!G.inB?'The helicopter has lost you. Stay under cover':PC.some(c=>c.seen)?'They\u2019ve lost sight of you':'Police are on their way';if($('heatT').textContent!==ht)$('heatT').textContent=ht;
 if(G.hide>=need){for(const c of PC){c.block=0;c.empty=c.off?1:0;const u=POLICE?POLICE.at3(0,-9):[c.x+200,c.y];planCop(c,...u);if(c.line||c.off)COPHOME.push(c);}G.heat=0;PC.length=0;BLOCKS.length=0;HELI.out=1;HELI.see=0;cop=null;G.hide=0;G.callT=0;G.last=null;if(G.car)G.car.hot=0;el.hidden=true;S.lost=(S.lost||0)+1;S.best5=Math.max(S.best5||0,st);G.runT=0;toast(st>1?`You outran them, with ${st} stars. They\u2019ve gone home for a cup of tea.`:'You\u2019ve lost them. For now.');return;}
 stepBlocks(dt);if(st>=4&&G.car&&any&&Math.abs(G.car.v)>11){G.blkT=(G.blkT??6)-dt;if(G.blkT<0)G.blkT=layBlock()?20+Math.random()*8:1.5;}
 const drag=traffic.concat(loose,PC),busy=G.cine;let n=0;
 for(const c of PC){n++;springs(c,dt);if(c.k==='moto'){const w=arc(c.la??c.a,c.a,1)-(c.la??c.a);c.la=c.a;c.ln=(c.ln||0)+(clamp(-w/Math.max(dt,.001)*(c.v||0)*.07,-.55,.55)-(c.ln||0))*Math.min(1,dt*5);if(c.off&&!c.off.ped&&!c.lay)c.ln=0;}if(c.sx||c.sy||c.sw){slide(c,dt);c.line=null;}if(c.hit>0){c.hit-=dt;c.v*=1-Math.min(1,dt*4);c.line=null;continue;}
  c.wail-=dt;if(c.wail<0&&!c.block){c.wail=.62;if(AC&&c.d0<150&&(c===cop||c.d0<60)){const v=.05*clamp(1-c.d0/150,0,1);const k=1+(c.pl%5)*.03;tone1(720*k,0,.32,v,'triangle',1050*k);tone1(1050*k,.31,.3,v,'triangle',720*k);}}
  if(c.block){c.v=0;continue;}
  if(c.off){c.v=0;stepOff(c,dt);const o=c.off;if(o&&!o.ped&&!busy)G.extras.push({...o,sp:o.sp||OFFSP,t:now});if(o&&!o.ped&&!busy&&!G.car&&(!G.inB||o.raid===G.inB&&o.st>2)&&!G.swim&&!o.home&&!o.j&&!(G.jz>.3&&!G.onc)&&!gunfight()&&hyp(o.x-S.x,o.y-S.y)<1.35&&!(o.fl>0)&&(o.near>.3||G.gu||G.sp<1.3||copHit(c,o,dt))){o.near=(o.near||0)+dt;if(o.near>.22)grabbed(c,o);if(o.near>(G.gu?.85:HOLDT)){G.grab=null;cop=c;c.foot=[o.x,o.y];c.off=null;const h=G.heat;busted();if(G.cine||!G.heat||G.heat!==h)return;c.foot=null;c.off=o;c.empty=1;o.near=0;}}else if(o)o.near=0;continue;}
  if(R&&any&&!busy){const dd=hyp(c.x-R.dx,c.y-R.dy);if(!c.line&&dd<130&&Math.abs(c.v)<3)c.rw=(c.rw||0)+dt;else if(c.line)c.rw=0;/* as close as the road goes: from there they walk */if(dd<17||dd<36&&(!c.line||c.s>c.line.L-7||c.jam>.8)||dd<130&&(c.line?c.s>c.line.L-7:c.rw>1.2)){c.v*=1-Math.min(1,dt*4);c.near=0;c.line=null;c.re=.6;c.rw=9;if(Math.abs(c.v)<2.5&&PC.filter(q=>q.off).length<(st>=4?4:st>=2?3:2))getOff(c,R);continue;}}
  // caught in the car, or beside it
  const d=c.d0;if(!busy&&!gunfight()&&(!G.car&&d<3.4&&G.sp<1.3||G.car&&!G.car.taxi&&d<5.6&&Math.abs(G.car.v)<2.2)&&c.sees){c.near=(c.near||0)+dt;if(c.near>(G.car?2.6:G.gu?1:2.8)){cop=c;busted();if(G.cine||!cop)return;}}else c.near=0;
  if(busy&&/bust|ko/.test(G.cine.k)){c.v=0;continue;}
  // the road doesn't go any nearer than this. Get out and walk
  if(!G.car&&!G.inB&&!R&&!G.swim&&!busy&&d<105){if(d<(c.bdm??1e9)-2){c.bdm=d;c.stk=0;}else c.stk=(c.stk||0)+dt*(any?1:.5);if(c.stk>(d<62?2.6:6)&&(any||G.lostT<6)&&onFoot()<Math.max(2,maxFoot())){c.v*=1-Math.min(1,dt*4);c.line=null;c.re=.6;if(Math.abs(c.v)<2.6){c.stk=0;getOff(c);if(c.off)c.off.far=1;}continue;}}else if(c.stk||c.bdm){c.stk=0;c.bdm=1e9;}
  // you've got away from them round here: one gets out to look
  if(!any&&!G.car&&!G.swim&&!busy&&G.lostT>1.5&&G.lostT<LOSE[st]+12&&hyp(c.x-G.last[0],c.y-G.last[1])<72&&onFoot()<Math.min(2,st+1)&&!G.inB){c.lk9=(c.lk9||0)+dt;if(c.lk9>1.6){c.v*=1-Math.min(1,dt*4);c.line=null;c.re=.6;if(Math.abs(c.v)<2.6){c.lk9=0;getOff(c);if(c.off)c.off.far=1;}continue;}}
  // nothing in the way but grass
  if(any&&c.sees&&!busy&&d<90&&d>(G.car?17:15)&&c.k!=='moto'&&!(c.jam>1.2)&&!(c.grT>now)){if((c.opT=(c.opT||0)-dt)<0){c.opT=.35;c.op=openDrive(c,S.x,S.y)&&(!c.line||c.line.L-c.s>d*1.12||G.car&&!onHard(S.x,S.y)||offRoad()>19);}if(c.op){steerAt(c,dt,S.x,S.y,G.car?clamp(Math.abs(G.car.v)+7,9,TOPV[st]*.8):clamp(d*.55,6,17),12);c.re=0;if(c.jam>1){c.grT=now+5;c.op=0;}continue;}}else c.op=0;
  // where this one is heading
  let T=G.last;if(any&&G.car&&n%3===2&&st>=3&&d>28){const A=aheadOf(G.car,70+c.pl*.4);if(A&&A.l>30)T=[A.x,A.y];}
  if(hyp(c.x-G.last[0],c.y-G.last[1])<75)c.got=1;if(!any&&G.lostT>2&&(c.got||PC.some(q=>q.seen))){if(!c.srch||hyp(c.x-c.srch[0],c.y-c.srch[1])<13||(c.srT-=dt)<0){const R=30+Math.min(110,G.lostT*7);const i=NET.near(G.last[0]+(Math.random()-.5)*2*R,G.last[1]+(Math.random()-.5)*2*R);c.srch=[NET.X[i],NET.Y[i]];c.srT=9;c.re=0;}T=c.srch;}else c.srch=null;
  if(gunfight()&&!G.car&&!busy&&c.sees&&d<27){c.v*=1-Math.min(1,dt*3.6);c.line=null;c.re=.6;if(Math.abs(c.v)<2.6&&!G.swim&&onFoot()<maxFoot())getOff(c);continue;}
  const near3=d<(G.car?17:15)&&c.sees&&!(c.jam>1.4);
  if(near3){if(!G.car&&d<14.5&&Math.abs(c.v)<4.5&&onFoot()<maxFoot()&&!busy&&!G.swim){getOff(c);continue;}
   const g=G.car,fast=g&&Math.abs(g.v)>5,push=st>=3&&fast&&n%2===1&&c.k!=='moto',sd=n%2?1:-1,x=S.x+(push||!g?0:Math.cos(g.a)*sd*2.7),y=S.y-(push||!g?0:Math.sin(g.a)*sd*2.7);if(!g&&d<13)c.v+=(0-c.v)*Math.min(1,dt*3.4);
   // going slowly, or on your rims: one of them gets in front and stops you
   const f=g?(c.x-S.x)*Math.sin(g.a)+(c.y-S.y)*Math.cos(g.a):0;if(g&&fast&&n%3===1&&(g.v<18||g.flat)&&g.v>0){steerAt(c,dt,S.x+Math.sin(g.a)*(f>3.5?11:7)+(f>3.5?0:Math.cos(g.a)*2.9),S.y+Math.cos(g.a)*(f>3.5?11:7)-(f>3.5?0:Math.sin(g.a)*2.9),f>4.6?g.v*.6:g.v+6,.5);}
   else steerAt(c,dt,x,y,g?clamp(Math.abs(g.v)+(push?5:3),4,TOPV[st]):4.2,push?.5:g&&!fast?3.6:2.9);c.re=0;}
  else{c.re-=dt;if(c.jam>0)c.jam=Math.max(0,c.jam-dt*.4);if(c.re<0||!c.line){c.re=1.5+Math.random()*.6;if(hyp(T[0]-c.x,T[1]-c.y)>10)planCop(c,...T);if(c.fail>3&&!inView(c.x,c.y)){c.hp=0;continue;}}
   const top=any||!PC.some(q=>q.seen)?TOPV[st]*(d>220?1.15:1):15;if(c.line){if(runLine(c,dt,top,drag))c.re=0;}else c.v*=1-Math.min(1,dt*3);
   // sat on the wrong side of a park from you: get out and look
   if(!G.car&&c.sees&&d<30&&(c.sit=(c.sit||0)+(Math.abs(c.v)<2.5?dt:-dt*.5))>1.2&&onFoot()<maxFoot()&&!G.swim){c.sit=0;getOff(c);}}
  // they don't drive through each other
  for(const o of PC)if(o!==c&&!o.block){const x=c.x-o.x,y=c.y-o.y,q=hyp(x,y);if(q<3.4&&q>.01){const m=(3.4-q)*.5*Math.min(1,dt*8);if(c.line){c.ox=(c.ox||0)+x/q*m;c.oy=(c.oy||0)+y/q*m;}else{c.x+=x/q*m;c.y+=y/q*m;}}}}};
/* other drivers get out of the way of a siren */
{const s0=stepTraffic;stepTraffic=function(dt){s0(dt);if(PC.length)for(const o of traffic)if(!o.auto&&PC.some(c=>!c.block&&Math.abs(c.x-o.x)<30&&Math.abs(c.y-o.y)<30&&hyp(c.x-o.x,c.y-o.y)<26))o.v=Math.min(o.v,Math.max(0,o.v-16*dt));};
 const b0=busted;busted=function(){b0();if(!G.cine&&!cop&&!G.heat){PC.length=0;BLOCKS.length=0;HELI.on=0;}};const k0=knockout;knockout=function(){k0();if(!G.heat)clearPolice();};const t0=start;start=function(s){clearPolice();COPHOME.length=0;G.runT=0;t0(s);};
 // the little map: where they are, and roughly where they are looking
 const n0=mini;mini=function(){n0();if(!PC.length&&!HELI.on)return;const e=$('mini'),q=e.getContext('2d'),n=e.width,k=1.15,at=(x,y,cl)=>{const a=Math.atan2(x-S.x,y-S.y)-G.cam,d=Math.min(cl?n/2-10:1e4,hyp(x-S.x,y-S.y)*k);return[n/2-Math.sin(a)*d,n/2-Math.cos(a)*d];};q.setTransform(1,0,0,1,0,0);q.save();q.beginPath();q.arc(n/2,n/2,n/2-2,0,7);q.clip();
  if(G.lostT>1&&G.last){const p=at(...G.last);q.fillStyle='rgba(74,123,255,.2)';q.strokeStyle='rgba(74,123,255,.75)';q.lineWidth=2;q.beginPath();q.arc(p[0],p[1],(30+Math.min(110,G.lostT*7))*k,0,7);q.fill();q.stroke();}
  for(const c of PC){const p=c.gh&&c.off?at(c.off.x,c.off.y,1):at(c.x,c.y,1);q.fillStyle=(now*3+c.pl)%1<.5?'#3f6dff':'#ef3b3b';q.strokeStyle='#fff';q.lineWidth=3;q.beginPath();q.arc(p[0],p[1],7,0,7);q.fill();q.stroke();if(c.off){const r=at(c.off.x,c.off.y,1);q.beginPath();q.arc(r[0],r[1],4.5,0,7);q.fill();q.stroke();}}
  if(HELI.on){const p=at(HELI.x,HELI.y,1);q.strokeStyle='#fff';q.lineWidth=4;const r=now*14;for(const w of[r,r+Math.PI/2]){q.beginPath();q.moveTo(p[0]-Math.cos(w)*11,p[1]-Math.sin(w)*11);q.lineTo(p[0]+Math.cos(w)*11,p[1]+Math.sin(w)*11);q.stroke();}q.fillStyle='#3f6dff';q.beginPath();q.arc(p[0],p[1],5,0,7);q.fill();}q.restore();};}
