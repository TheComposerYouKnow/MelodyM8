/* The Quiet Swans - goings-on in the street: nothing parked at the lights, solid parked cars, the Campbell Street taxi rank, fences you can climb, people who don't vanish, and what you do to somebody who is already on the ground. */
const inView=(x,y,r=10)=>{const d=hyp(x-S.x,y-S.y);return d<r||d<70&&seen(x,y);};
/* ---------- no standing: ten metres back from every stop line, and clear through the crossing ---------- */
const noStand=(x,y,back=13)=>{for(const q of SIGSITE){if(Math.abs(q.x-x)>90||Math.abs(q.y-y)>90)continue;for(const A of q.ap){const dx=x-A.cx,dy=y-A.cy,l=dx*A.s+dy*A.c,t=Math.abs(dx*A.c-dy*A.s);if(l>-back&&l<(q.R[A.w]||22)*2+back&&t<Math.max(A.half+3,A.w/2+3))return 1;}}return 0;};
for(const c of parked.slice())if(noStand(c.x,c.y)&&(groundAt(c.x,c.y)===T.ROAD||groundAt(c.x,c.y)===T.LINE||[-2.4,2.4].some(k=>roadAt(c.x+Math.cos(c.a)*k,c.y-Math.sin(c.a)*k))))takeEnt(c);
/* ---------- a parked car is as solid at the nose as it is at the doors ---------- */
{const f0=freeP;freeP=(x,y)=>{if(!f0(x,y))return false;if(!G.car&&!G.cine)for(const c of around(x,y,15)){if(!c.car||!CARK[c.k]||CARK[c.k].board)continue;if(inCar(c,x,y,.24)&&!inCar(c,S.x,S.y,.2))return false;}return true;};}
/* ---------- nobody disappears while you are looking at them ---------- */
{const s0=stepPeds;stepPeds=function(dt){for(const m of crowd){if(m.linger&&!m.dead){if(m.down>0||m.fear>0||m.fight){m.linger=0;continue;}if(!inView(m.x,m.y)){m.out=1;m.linger=m.outN=0;}else if(!m.path&&!(m.wait>1))m.wait=3;continue;}
  if(!m.out||m.dead)continue;const d=hyp(m.x-S.x,m.y-S.y),R=roomAt(m.x,m.y),ins=inMap(m.x,m.y)&&occ[idx(m.x,m.y)];if(d>75||!inView(m.x,m.y)||ins&&!R){m.outN=0;continue;}
  m.out=0;m.outN=(m.outN||0)+1;m.path=null;m.end='';const f=m.r&&m.r.f,home=f&&f.dr&&hyp(f.dr.wx-m.x,f.dr.wy-m.y)<4;
  if(m.outN<3&&home){m.path=[inFrom(f.dr,.3),inFrom(f.dr,-1.9)];m.end='in';homeDoor(f).hold=.8;}
  else if(m.outN<3&&R){for(const q of[[1.2,2.6],[-1.2,2.6],[0,3.2],[1.8,1.6],[-1.8,1.6]]){const p=R.at3(...q);if(free(...p)&&roomAt(...p)===R){m.path=[p];m.end='in';break;}}if(!m.path)m.linger=1;}
  else{m.linger=1;m.wait=3;}}s0(dt);};}
/* ---------- the arrest is always played out ---------- */
{const b0=busted;busted=function(){if(!G.quick&&!(G.cine&&/ko|bust|free/.test(G.cine.k))){
   if(G.cine){if(cop)cop.near=0;return;}
   if(G.swim){if(cop){cop.near=0;if(!(G.wetSay>now)){G.wetSay=now+9;speak({x:cop.x,y:cop.y,sp:OFFSP},pick(['Out of the water, please.','I can wait. You\u2019ll get cold.','I\u2019m not coming in there.']),2.4);}}return;}}
  b0();};
 const a0=act;act=function(){if(G.cine&&G.cine.k==='bust'&&(G.cine.st||0)<2)return;a0();};
 const h0=hud;hud=function(){h0();if(G.cine&&G.cine.k==='bust'&&(G.cine.st||0)<2)$('bA').textContent='Hands up';};}
/* ---------- taxis on the Campbell Street rank ---------- */
const TRANK=[];
{const L=segs.filter(g=>g.w===22),W0=P2(690,1196);let best=null;for(const g of L)for(let i=0;i+1<g.p.length;i++){const a=g.p[i],b=g.p[i+1],l=hyp(b[0]-a[0],b[1]-a[1]);for(let t=0;t<l;t+=2){const x=a[0]+(b[0]-a[0])*t/l,y=a[1]+(b[1]-a[1])*t/l,d=hyp(x-W0[0],y-W0[1]);if(d>70||best&&d>=best.d)continue;let ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l;if(uy>0){ux=-ux;uy=-uy;}
   // facing north, so the kerb on the left is the west side
   const spots=[];for(let k=0;k<3;k++){const cx=x-ux*k*6.1,cy=y-uy*k*6.1,lx=uy,ly=-ux;let o=0;for(let r=5;r<14;r+=.2)if(!roadAt(cx+lx*r,cy+ly*r)){o=r-1.25;break;}if(!o)break;const q={x:cx+lx*o,y:cy+ly*o,a:Math.atan2(ux,uy)};if(noStand(q.x,q.y,20)||[2.4,0,-2.4].some(z=>!roadAt(q.x+ux*z,q.y+uy*z)))break;spots.push({...q,lx,ly});}
   if(spots.length===3)best={d,spots};}}
 if(best){TRANK.push(...best.spots);for(const c of parked.slice())if(TRANK.some(q=>hyp(c.x-q.x,c.y-q.y)<6))takeEnt(c);const f=TRANK[0],px=f.x+Math.sin(f.a)*2.9+f.lx*1.75,py=f.y+Math.cos(f.a)*2.9+f.ly*1.75;TRANK.pole=[px,py];setS(px,py,1);}
 let rk=0,last='';const s0=stepDrive;stepDrive=function(dt){s0(dt);if((rk-=dt)>0||!TRANK.length)return;rk=1.2;const f=TRANK[1],d=hyp(f.x-S.x,f.y-S.y);if(d>200||G.cine)return;const h=hr(),day=((S.day%7)+7)%7,key=S.day+':'+(h|0),n=h<5?1:h<7?2:h<19?3:2;
  if(traffic.filter(c=>c.auto==='rank'&&TRANK.some(q=>hyp(c.x-q.x,c.y-q.y)<3)).length>=n)return;
  for(let i=0;i<n;i++){const q=TRANK[i];if([...traffic,...loose,...parked].some(c=>hyp(c.x-q.x,c.y-q.y)<4.6)||hyp(q.x-S.x,q.y-S.y)<5||cop&&hyp(cop.x-q.x,cop.y-q.y)<5)continue;if(last&&d<90&&inView(q.x,q.y,20))continue;const c=newTaxi(q.x,q.y,q.a);c.auto='rank';traffic.push(c);}last=key;};
 const st=start;start=function(s){last='';rk=0;st(s);};}
/* ---------- over the fence ---------- */
/* something thin, solid and in a line, with room to land behind it */
const thinAt=(x,y)=>{if(!inMap(x,y)||occ[idx(x,y)])return 0;const v=solid[idx(x,y)];return v===1||v===4||v===5?v:0;};
let FN=[0,0,9,null];
/* a seat, a post or a planter on its own isn't a fence: count how far it goes */
function lone9(x,y){const x0=Math.floor(x),y0=Math.floor(y),Q=[[x0,y0]],D=new Set([x0*8192+y0]);while(Q.length){const[a,b]=Q.pop();for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const X=a+i,Y=b+j,k=X*8192+Y;if(D.has(k)||thinAt(X+.5,Y+.5)!==1)continue;D.add(k);if(D.size>8)return 0;Q.push([X,Y]);}}return 1;}
function anyFence(){if(FN[0]===S.x&&FN[1]===S.y&&FN[2]===G.a)return FN[3];FN=[S.x,S.y,G.a,null];if(roomAt(S.x,S.y)||G.swim||G.jz||inFoy(S.x,S.y,-1,FOY.D+.4))return null;
 for(const da of[0,.4,-.4,.8,-.8]){const a=G.a+da,s=Math.sin(a),c=Math.cos(a);for(let r=.4;r<1.7;r+=.1){const x=S.x+s*r,y=S.y+c*r,v=thinAt(x,y);if(!v)continue;if(v===1&&lone9(x,y))break;
   let bt=null,bn=0;for(let k=0;k<12;k++){const t=k*Math.PI/12,ts=Math.sin(t),tc=Math.cos(t);let n=0;for(const z of[-2.4,-1.8,-1.2,-.6,.6,1.2,1.8,2.4])if(v>1?[0,.3,-.3].some(j=>thinAt(x+ts*z+tc*j,y+tc*z-ts*j)===v):thinAt(x+ts*z,y+tc*z))n++;const inc=Math.abs(ts*s+tc*c);if(n-inc>bn){bn=n-inc;bt=[tc,-ts];}}
   if(!bt||bn<(v>1?2.5:4.5))break;let[nx,ny]=bt;if(nx*s+ny*c>0){nx=-nx;ny=-ny;}if(-(nx*s+ny*c)<.45)break;
   // how thick is it, and what is behind it
   let th=0;while(th<1.7&&thinAt(x-nx*th,y-ny*th))th+=.1;if(th>1.5)break;const fx=x-nx*th/2,fy=y-ny*th/2;let to=null;for(let q=.9+th/2;q<2.9&&!to;q+=.2){const p=[fx-nx*q,fy-ny*q];if(free(...p)&&!roomAt(...p)&&!wet(groundAt(...p)))to=p;}
   if(!to||around(fx,fy,1.3).some(e=>e.car)||SOLIDS.some(e=>hyp(e.x-fx,e.y-fy)<1))break;return FN[3]={x:fx,y:fy,nx,ny,to,top:v===4?.92:v===5?1.6:1.15};}}return null;}
const SOLIDS=ents.filter(e=>['bin','lamp','bench','bus','sign'].includes(e.k));
function overFence(f){if(G.cine)return;const to=f.to,a=Math.atan2(-f.nx,-f.ny),x0=S.x,y0=S.y,end=()=>{[S.x,S.y]=to;hud();},k0=f.top/1.9,H=f.top*.72;if(G.quick)return end();const t1=.4+.55*Math.max(.35,k0),t2=t1+.35,t3=t2+.36;
 scene('fence',t3+.32,(K,T0)=>{const u=sg(T0,.15,t1),v=sg(T0,t1,t2),w=clamp((T0-t2)/(t3-t2),0,1),h=w>0?H*(1-w*w):H*u,n=[f.x+f.nx*.34,f.y+f.ny*.34],k=[f.x-f.nx*.32,f.y-f.ny*.32];if(!K.n&&T0>.2){K.n=1;for(let i=0;i<(f.top>1.1?5:2);i++)noise(i*.15,.08,.13,(f.top>1.4?700:1500)+i*90,3);}if(w>=1&&!K.l){K.l=1;noise(0,.12,.2,160,1);if(f.top>1.4&&Math.random()<.4)speak({x:to[0],y:to[1],sp:HERO,hero:1},pick(['Still got it.','Oof. My knee.','Nobody saw that.','I used to be good at this.']),1.8);}
  const x=T0<t1?L2(x0,n[0],sg(T0,0,.3)):w>0?L2(k[0],to[0],w):L2(n[0],k[0],v),y=T0<t1?L2(y0,n[1],sg(T0,0,.3)):w>0?L2(k[1],to[1],w):L2(n[1],k[1],v),r=1-sg(T0,t2-.1,t2+.05),A=mixP(POSE.stand,POSE.climb,sg(T0,.05,.3));return{x,y,h,a,v:0,P:mixP(mixP(A,POSE.crouch,v*(1-w)),POSE.stand,w),hl:[f.x+Math.cos(a)*.26,f.top+.04,f.y-Math.sin(a)*.26,r],hr:[f.x-Math.cos(a)*.26,f.top+.04,f.y+Math.sin(a)*.26,r]};},end);}
/* ---------- somebody on the ground ---------- */
/* people fall on their backs, so the head lies behind the feet. The nearest bit of them to you, and which side of them you are on */
function lying(m){const bx=-Math.sin(m.a),by=-Math.cos(m.a),dx=S.x-m.x,dy=S.y-m.y,u=clamp(dx*bx+dy*by,.45,1.2),x=m.x+bx*u,y=m.y+by*u,sd=dx*by-dy*bx<0?-1:1;return{x,y,d:hyp(S.x-x,S.y-y),nx:by*sd,ny:-bx*sd,u};}
/* a place beside them to stand, on whichever side there is room */
function beside(m,r){const q=lying(m);for(const k of[1,-1])for(const v of[q.u,.8,.55,1.1]){const X=m.x-Math.sin(m.a)*v+q.nx*k*r,Y=m.y-Math.cos(m.a)*v+q.ny*k*r;if(free(X,Y))return[X,Y,Math.atan2(-q.nx*k,-q.ny*k),m.x-Math.sin(m.a)*v,m.y-Math.cos(m.a)*v];}return null;}
GEST.kick=.62;
const pKid=m=>!!(m.sp&&m.sp.kid)||isKid(m),
 fallen=(R=1.8)=>{let b=null,bd=R;for(const L of[crowd,crew,NPCS])for(const m of L){if(!(m.down>.6||m.dead)||m.hid||m.kh>.3||pKid(m))continue;const d=lying(m).d;if(d<bd){bd=d;b=m;}}return b;},
 KICKED=['Oof!','Not the ribs!','I\u2019m *down*! I\u2019m already down!','Stop it! Stop!','Agh! My good side!'],KICKSEEN=['He\u2019s on the ground, you animal!','Leave them alone!','That\u2019s enough! That\u2019s *enough*!','You don\u2019t kick someone when they\u2019re down!'],ENOUGH=['That\u2019s enough. Even you know that.','You step back. They\u2019re not getting up any faster.','No more. You feel a bit sick.'],
 LOOTSEEN=['He\u2019s going through their pockets!','Put that back!','I saw that! I *saw* that!','Thief!'],
 FOUND=[n=>`A wallet with $${n} in it, and a library card. You leave the card.`,n=>`$${n}, folded around a shopping list. Milk is on it twice.`,n=>`$${n} and half a packet of mints.`,n=>`$${n} in a coat pocket, and a raffle ticket for a meat tray.`,n=>`$${n} and a photo of a kelpie. You put the photo back.`,n=>`$${n}, mostly in coins.`],NOTHING=['Nothing but lint and a bus timetable.','You\u2019ve already been through these pockets.','Empty. You did that.'];
const lookers=m=>crowd.filter(o=>o!==m&&!o.dead&&!(o.down>0)&&!pKid(o)&&!o.door&&hyp(o.x-S.x,o.y-S.y)<26);
function sawIt(m,L,lines){witness(m,L);const o=L.filter(o=>hyp(o.x-S.x,o.y-S.y)<14)[0];if(o&&!(G.sawT>now)){G.sawT=now+5;speak(o,fresh(lines),2.6);}}
function kick(m){if(G.pcd>0)return;audio();if(G.sit)standUp();G.sip=null;G.idle=0;G.pcd=.72;if((m.kicks||0)>=5||m.dead){if(!(G.kidSay>now-3)){G.kidSay=now;toast(m.dead?'They\u2019re past feeling it. You leave them be.':pick(ENOUGH));}return;}const q=beside(m,.74);G.a=q?q[2]:Math.atan2(lying(m).x-S.x,lying(m).y-S.y);G.gest={k:'kick',t:0,T:m,hit:0,to:q};noise(.05,.12,.06,700,.6);}
function landKick(m){const dx=Math.sin(G.a),dy=Math.cos(G.a);if(lying(m).d>1.6||m.dead)return;noise(0,.1,.45,130,1.2);noise(.01,.05,.18,900,.8);G.shake=Math.max(G.shake,.2);m.kicks=(m.kicks||0)+1;m.down=Math.min(34,m.down+2.2);m.dn0=Math.max(m.dn0||0,m.down+.3);m.kx=dx*.35;m.ky=dy*.35;m.kh=.3;m.hz=Math.max(m.hz||0,.02);if(Math.random()<.5)bleed(m.x,m.y,.4,dx*.6,dy*.6,2);if(!m.ko)speak(m,fresh(KICKED),1.6);if(m.r)m.r.shy=[nowMin()+2880,'hit'];S.kicks=(S.kicks||0)+1;const L=lookers(m);sawIt(m,L,KICKSEEN);blame('fight');heat(L.length?.4:.12,L.length?'Someone has rung the police. You were kicking a person on the ground.':'');}
{const g0=gestPose;gestPose=function(){const g=G.gest;if(g.k!=='kick')return g0();const t=g.t,b=sg(t,0,.16)-sg(t,.16,.27),f=sg(t,.14,.27)-sg(t,.36,.6),P=POSE.stand.slice();P[0]=.835-.02*f;P[1]=.12*b-.2*f;P[3]=.12*f;P[4]=.08*f;P[6]=.12+.1*f;P[5]=.75*b-1.02*f;P[7]=.05+1.15*b+.12*f;P[9]=-.7*f+.3*b;P[11]=.35*f+.1;P[12]=.7*f;P[14]=.45*f+.1;return{P};};
 const s0=stepDrive;stepDrive=function(dt){s0(dt);const g=G.gest;if(g&&g.k==='kick'&&!g.hit){const m=g.T;if(g.to){const d=hyp(g.to[0]-S.x,g.to[1]-S.y),v=Math.min(d,dt*5.5);if(d>.02){const X=S.x+(g.to[0]-S.x)/d*v,Y=S.y+(g.to[1]-S.y)/d*v;if(freeP(X,Y)){S.x=X;S.y=Y;}}}if(g.t>.25){g.hit=1;landKick(m);}}};
 const p0=punch;punch=function(){if(mode==='play'&&!panel&&!G.car&&!G.cine&&!S.gun&&!crowd.some(m=>pKid(m)&&!m.dead&&hyp(m.x-S.x,m.y-S.y)<1.5)){const m=fallen(1.7);if(m&&!prey(1.5))return kick(m);}p0();};}
Object.assign(CRIME,{rob:3});
CHARGE.rob=f=>[`Robbing somebody who was lying down. Sergeant Haddon counts the notes back into an envelope. The fine is $${f}.`,`\u201CThey were *unconscious*.\u201D Sergeant Haddon says it slowly. It costs you $${f}.`];PARTING.rob=['Other people\u2019s pockets are other people\u2019s.','You could try asking. People are kinder than you think.'];
function loot(m){if(G.cine||pKid(m))return;const done=m.lootD===S.day,L=lookers(m),story=NPCS.includes(m),n=done?0:Math.random()<.12?0:story?4+Math.random()*12|0:5+Math.random()*38|0,x0=S.x,y0=S.y,B=beside(m,.66),lz=lying(m),ok=!!B,ex=ok?B[0]:x0,ey=ok?B[1]:y0,a=ok?B[2]:Math.atan2(lz.x-x0,lz.y-y0),cx=ok?B[3]:lz.x,cy=ok?B[4]:lz.y;if(!m.dead){m.down=Math.max(m.down,3.6);m.dn0=Math.max(m.dn0||0,m.down+.3);}
 scene('loot',2.4,(K,T0)=>{const u=sg(T0,.05,.5)-sg(T0,1.95,2.35),j=Math.sin(T0*13)*.07*u,k=sg(T0,0,.4),x=ok?L2(x0,ex,k):x0,y=ok?L2(y0,ey,k):y0,c=Math.cos(a),s=Math.sin(a),hx=cx-s*.1,hy=cy-c*.1;for(const q of[.6,1,1.4])if(T0>q&&(K.r||0)<q){K.r=q;noise(0,.12,.09,2600,.8);}if(!K.s&&T0>.9&&L.length){K.s=1;sawIt(m,L,LOOTSEEN);}
  return{x,y,h:0,a,v:0,P:mixP(POSE.stand,POSE.crouch,u),hl:[hx+c*(.2+j),.3+Math.abs(j),hy-s*(.2+j),u],hr:[hx-c*(.18-j),.28,hy+s*(.18-j),u]};},()=>{m.lootD=S.day;m.looted=1;if(m.r)m.r.shy=[nowMin()+2880,'hit'];if(n){S.money+=n;S.looted=(S.looted||0)+n;sfx('coin');toast(pick(FOUND)(n));}else toast(done?NOTHING[1+(Math.random()*2|0)]:NOTHING[0]);if(L.length&&!m.dead||n&&L.length){blame('rob');heat(.6,'Someone saw you going through a person\u2019s pockets.');}hud();});}
{const n0=lifeNear;lifeNear=function(t){n0(t);const m=fallen(1.7),lz=m&&lying(m);if(m)t({x:lz.x,y:lz.y,name:`${m.lootD===S.day?'Empty pockets':'Go through '+((m.n||m.name||'').split(' ')[0]?(m.n||m.name).split(' ')[0]+'\u2019s':'their')+' pockets'}`,R:1.8,life:()=>loot(m)},1.8,2.4);
  if(!G.car&&!fenceNear()){const f=anyFence();if(f)t({x:f.x,y:f.y,name:'Fence \u00B7 E to climb over',R:1.9,life:()=>overFence(f)},1.9,-1.4);}};}
