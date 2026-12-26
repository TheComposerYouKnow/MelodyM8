/* The Quiet Swans - doors. Every front door and shop door is a real one: it swings when somebody uses it and shuts behind them. */
const HDOOR=new Map(),SDOOR=new Map(),SLIDES=new Set(['super','hardware','ward','chemist','variety','bank','cinema']);
const inFrom=(d,n)=>[d.wx+d.e.nx*n,d.wy+d.e.ny*n];
/* the working state of one front door */
function homeDoor(f){let h=HDOOR.get(f);if(!h){const d=doorOf(f);HDOOR.set(f,h={f,d,ph:0,hold:0});}return h;}
const doorSnd=(x,y,k)=>{const q=hyp(x-S.x,y-S.y);if(q>16||!AC)return;const v=1-q/16;if(k==='open'){noise(0,.05,.22*v,1500,3);noise(.05,.3,.05*v,420,6);}else if(k==='shut'){noise(0,.09,.42*v,150,1.4);noise(.02,.04,.2*v,1300,3);}else if(k==='slide')noise(0,.45,.05*v,900,1.2);else if(k==='ding'){tone1(1568,0,.5,.035*v,'sine');tone1(2093,.11,.6,.025*v,'sine');}};
/* ---------- answering a knock ---------- */
const GIVEUP=['No? Nothing? Righto, then.','Well. If you think of it, you know where I live.','Lovely chat.','You\u2019re letting the flies in, love. Bye.','Suit yourself. My tea\u2019s going cold.','I\u2019ll be inside, then.','Okay. Good talk.','Are you selling something, or just standing there? Never mind.'],LEFTME=['Oh. Off you go, then.','Hey! *You* knocked!','Strange fella.','Must\u2019ve been the wind. In a hat.','And they say nobody visits any more.'],GOING=['Right, I\u2019d better get on. See you.','Well, I\u2019ll let you go. Mind the step.','Lovely to meet you. Watch the gate, it sticks.','I\u2019ve left the tap running. Bye now!'],MADGO=['Go *home*.','And don\u2019t come back!','Unbelievable.'];
function openTo(f,p,lines,mad){const d=doorOf(f),q=inFrom(d,-1.7),m=bodyFor(p,...q);m.blk=blkOf(p,hr());p.did=m.blk;m.a=Math.atan2(d.e.nx,d.e.ny);m.door={f,st:'come',t:0,n:-1.7,lines,mad};m.held=9;m.bt=9;crowd.push(m);persona(m);m.mad=mad?now+9:0;homeDoor(f).hold=1.2;return m;}
function stepDoorFolk(m,dt){const o=m.door,d=doorOf(o.f),h=homeDoor(o.f),out=Math.atan2(d.e.nx,d.e.ny),far=hyp(S.x-d.wx,S.y-d.wy),here=talking===m&&panel==='talk';o.t+=dt;m.held=9;m.bt=9;m.path=null;m.act='';m.wait=0;
  if(m.dead||m.down>0||m.fall>0){m.door=null;m.held=0;return;}h.hold=.35;
  // don't stand in each other's way: whoever knocked gives a little ground
  const q=[S.x-d.wx,S.y-d.wy],fr=q[0]*d.e.nx+q[1]*d.e.ny,sd=Math.abs(q[0]*d.e.ux+q[1]*d.e.uy);if(!G.car&&o.st!=='go'&&o.n>-.9&&fr<1.35&&fr>-.2&&sd<.7){const v=dt*1.6,x=S.x+d.e.nx*v,y=S.y+d.e.ny*v;if(free(x,y)){S.x=x;S.y=y;}}
  const go=(line,t)=>{if(line)speak(m,line,2.4);o.st='bye';o.t=0;o.b=t;};
  if(o.st==='come'){const w=o.t<.5?0:1;m.sp1=w?1.25:0;o.n=Math.min(.12,o.n+w*1.25*dt);m.a=out;if(o.n>=.12){o.st='wait';o.t=0;m.sp1=0;speak(m,fresh(o.lines));if(o.mad)m.mad=now+9;}}
  else if(o.st==='wait'){m.sp1=0;m.a=turnTo(m.a,Math.atan2(S.x-m.x,S.y-m.y),dt*6);if(here){o.spoke=1;o.t=0;}else if(trouble())go(0,.05);else if(o.spoke){if(o.t>1.6)go(pick(GOING),1.7);}else if(far>5.5&&o.t>1.2)go(pick(LEFTME),1.5);else if(o.t>(o.mad?4.5:7.5))go(pick(o.mad?MADGO:GIVEUP),1.8);}
  else if(o.st==='bye'){m.sp1=0;if(here){o.st='wait';o.t=0;o.spoke=1;return;}if(o.t>o.b){o.st='go';o.t=0;}}
  else{m.a=turnTo(m.a,out+Math.PI,dt*7);if(o.t>.35){m.sp1=1.25;o.n-=1.25*dt;if(o.n<-.75)h.hold=0;if(o.n<-2.1){m.door=null;m.held=0;m.out=1;m.sp1=0;}}else m.sp1=0;}
  m.anim+=dt;[m.x,m.y]=inFrom(d,o.n);}
/* going home means going in, and setting out means coming out */
{const a0=assign;assign=function(m,b){const p=m.r,f=p&&p.f,dr=f&&f.dr,home=dr&&hyp(m.x-dr.x,m.y-dr.y)<.06;a0(m,b);if(!f||!m.path)return;const d=doorOf(f);if(INDOOR[b.a]&&m.end==='in')m.path.push(inFrom(d,-1.9));if(home&&!INDOOR[b.a]&&hyp(m.x-S.x,m.y-S.y)<75){[m.x,m.y]=inFrom(d,-1.7);m.path.unshift(inFrom(d,.35));m.wait=.5;m.a=Math.atan2(d.e.nx,d.e.ny);homeDoor(f).hold=1.1;}};
 const h0=hideKid;hideKid=function(m){h0(m);const e=m.path&&m.path[m.path.length-1];if(e)for(const f of homeGrid.get((e[0]/40|0)+','+(e[1]/40|0))||[])if(f.dr&&hyp(f.dr.wx-e[0],f.dr.wy-e[1])<.05){m.path.push(inFrom(f.dr,-1.9));return;}};}
/* once a frame, every door near you */
function stepDoors(dt){for(const m of crowd)if(m.door)stepDoorFolk(m,dt);
  for(const m of crowd){const f=m.r&&m.r.f;if(!f||m.door||m.dead||!f.dr&&!m.path)continue;if(Math.abs(f.x-m.x)>26||Math.abs(f.y-m.y)>26||hyp(m.x-S.x,m.y-S.y)>70)continue;const d=doorOf(f),x=m.x-d.wx,y=m.y-d.wy,fr=x*d.e.nx+y*d.e.ny,sd=Math.abs(x*d.e.ux+y*d.e.uy);if(sd<.75&&(fr<.15&&fr>-1.0||fr>=.15&&fr<1.5&&m.end==='in'&&m.path&&m.path.length<4))homeDoor(f).hold=.12;}
  for(const[f,h]of HDOOR){h.hold-=dt;const w=h.hold>0?1:0,p=h.ph;h.ph=clamp(h.ph+(w?dt/.42:-dt/.55),0,1);if(w&&p===0)doorSnd(h.d.wx,h.d.wy,'open');if(!w&&p>0&&h.ph===0)doorSnd(h.d.wx,h.d.wy,'shut');if(h.ph===0&&h.hold<-3)HDOOR.delete(f);}
  const P=[...crew,...crowd];for(const b of occupied){const far=Math.abs(b.dx-S.x)>62||Math.abs(b.dy-S.y)>62;let h=SDOOR.get(b);if(far){if(h)SDOOR.delete(b);continue;}if(!h)SDOOR.set(b,h={b,ph:0,sd:1,hold:0,slide:SLIDES.has(b.kind)});h.hold-=dt;const near4=(x,y,o)=>{const q=b.loc(x,y);if(Math.abs(q[0])<(o?1.9:1.5)&&q[1]>(o?-2.3:-1.6)&&q[1]<(o?1.9:1.5)){if(h.ph===0)h.sd=q[1]<0?1:-1;h.hold=.25;return 1;}return 0;};
    let by=0;if(!G.car&&Math.abs(b.dx-S.x)<4&&Math.abs(b.dy-S.y)<4){const q=b.loc(S.x,S.y);if(!isShut(b)||q[1]>-.05&&pastDoor(b))by=near4(S.x,S.y,1);}for(const m of P)if(Math.abs(m.x-b.dx)<3&&Math.abs(m.y-b.dy)<3&&!m.dead&&(m.path||m.sp1>.1))near4(m.x,m.y,0);
    const w=h.hold>0?1:0,p=h.ph;h.ph=clamp(h.ph+(w?dt/(h.slide?.5:.38):-dt/(h.slide?.7:.8)),0,1);if(w&&p===0)doorSnd(b.dx,b.dy,h.slide?'slide':by&&['shop','gift','books','florist','bakery','cafe','jewel','opshop','butcher','grocer'].includes(b.kind)?'ding':'open');if(!w&&p>0&&h.ph===0&&!h.slide)doorSnd(b.dx,b.dy,'shut');}}
{const s0=stepDrive;stepDrive=function(dt){s0(dt);stepDoors(dt);};}
/* nothing stands in a doorway */
for(const q of ents)if(q.k==='bin'||q.k==='lamp'||q.k==='bench')for(const b of occupied){const l=b.loc(q.x,q.y);if(Math.abs(l[0])>1.5||l[1]>.2||l[1]<-3.4)continue;for(const s of[2.6,-2.6,3.6,-3.6,4.6]){const p=b.at3(s,Math.min(l[1],-1));if(free(p[0],p[1])&&!roomAt(p[0],p[1])){const g=grid.get(gk(q.x,q.y)),i=g?g.indexOf(q):-1;if(i>=0)g.splice(i,1);setS(q.x,q.y,0);q.x=p[0];q.y=p[1];const k=gk(q.x,q.y);(grid.get(k)||grid.set(k,[]).get(k)).push(q);setS(q.x,q.y,1);break;}}}
