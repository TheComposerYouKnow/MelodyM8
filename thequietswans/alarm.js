/* The Quiet Swans - shops that look after themselves. Some have an alarm, some have cameras, some have both and plenty have neither.
   And a building you broke into is not a hiding place: the police come in through the same hole you did. */
/* chances of [an alarm, a camera] by the sort of shop. Which ones have them never changes, so it is worth remembering */
const SECK={station:[1,1],bank:[1,1],jewel:[1,1],fuel:[1,1],super:[1,1],hardware:[1,1],variety:[1,1],phone:[1,1],chemist:[1,1],club:[1,1],games:[1,.7],optic:[.8,.5],cars:[.8,.6],rural:[.7,.5],night:[.6,1],pub:[.6,1],clothes:[.55,.45],cinema:[.6,.6],auto:[.5,.4],office:[.5,.4],fast:[.45,.9],resto:[.35,.4],shop:[.4,.4],gift:[.3,.35],grocer:[.3,.5],cafe:[.25,.3],butcher:[.25,.2],bakery:[.15,.3],books:[.15,.2],florist:[.05,.2],opshop:[0,.25]};
const securOf=b=>{if(b.sec)return b.sec;if(NOGLASS(b)||b.wreck||b.shut)return b.sec={al:0,cam:0};let h=2166136261;for(const c of bkey(b))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;const u=(h%1009)/1009,v=((h>>>11)%997)/997,p=SECK[b.kind]||[.4,.35];return b.sec={al:u<p[0]?1:0,cam:v<p[1]?1:0};};
const camOff=b=>!!(S.cams&&S.cams[bkey(b)]&&S.day-S.cams[bkey(b)]<4),camOn=b=>securOf(b).cam&&!camOff(b);
/* where they are bolted: the alarm and one camera over the street, the other camera in the back corner */
const ALARMP=b=>[...b.at3(1.62,-.13),2.52],CAMP=b=>[...b.at3(-1.62,-.34),2.62],CAMI=b=>[...b.at3(b.w/2-.5,b.D-.55),2.5];
/* ---------- the glass is down: who knows about it? ---------- */
const HEARD=['Was that GLASS?','Oi! What are you doing to that shop?','I\u2019m ringing them! I\u2019m ringing them *right now*!','He\u2019s put the door in! He\u2019s put the whole DOOR in!','That\u2019s Friday\u2019s window. They only just *fixed* that.'];
function shopBroken(b){const q=securOf(b);b.kn=0;b.unk=0;b.tape=0;
 const w=crowd.find(m=>!m.dead&&!isKid(m)&&!(m.down>0)&&hyp(m.x-S.x,m.y-S.y)<24&&sightTo(m.x,m.y,...b.at3(0,-1.6)));
 if(w){speak(w,fresh(HEARD));w.a=w.to=Math.atan2(S.x-w.x,S.y-w.y);w.held=Math.max(w.held||0,2.5);}
 if(q.al){b.siren=48;b.kn=1;toast(`The glass comes down and the alarm goes up. The door to ${b.n} is open. So are everybody\u2019s curtains.`);heat(.95,'An alarm has gone off, and smashed glass was seen.');return;}
 if(w){b.kn=1;toast(`The glass comes down. No alarm, but you\u2019ve been seen. The door to ${b.n} is open.`);heat(.95,'Someone has rung the police about smashed glass.');return;}
 if(camOn(b)){b.tape=9+Math.random()*7;toast(`The glass comes down. No alarm. There\u2019s a small red light over the door, though, and it\u2019s looking at you.`);return;}
 toast(`The glass comes down. You wait. No alarm. Nobody. The door to ${b.n} is open.`);}
/* pulling a camera off its bracket, before or after */
function killCam(b,out){if(G.cine)return;const p=out?CAMP(b):CAMI(b);G.a=Math.atan2(p[0]-S.x,p[1]-S.y);gesture('knock',[p[0],1.9,p[1]]);setTimeout(()=>{(S.cams=S.cams||{})[bkey(b)]=S.day;b.tape=0;noise(0,.1,.3,1700,2);noise(.05,.12,.2,500,2);tone1(1900,.02,.08,.05,'square',700);for(let i=0;i<9;i++)chip('spark',p[0],p[1],p[2],(Math.random()-.5)*3,(Math.random()-.5)*3,Math.random()*2,.3+Math.random()*.3);chip('cap',p[0],p[1],p[2],0,0,0,8);toast(pick(['The camera comes off in your hand. It watches you the whole way down.','Pop. The little red light goes out.','That\u2019s one witness less.']));const w=out&&crowd.find(m=>!m.dead&&!isKid(m)&&hyp(m.x-S.x,m.y-S.y)<14);if(w){speak(w,pick(['Oi! That\u2019s the shop\u2019s camera!','Smile! ...Oh. Too late.','What did it film you *doing*?']));heat(.3,'Someone has rung the police about smashed glass.');}save();},380);}
/* near the ones over the street, if they are looking for you, a camera is as good as a constable */
const seenByCam=()=>{if(G.car&&Math.abs(G.car.v)>9)return null;if(G.inB)return smashedIn(G.inB)&&camOn(G.inB)?G.inB:null;for(const b of occupied){if(Math.abs(b.dx-S.x)>9||Math.abs(b.dy-S.y)>9||!camOn(b))continue;const[r,f]=b.loc(S.x,S.y);if(f<.3&&f>-7.5&&Math.abs(r)<5)return b;}return null;};
{const l0=lifeNear;lifeNear=function(t){l0(t);if(G.car||G.swim)return;if(G.inB&&smashedIn(G.inB)&&camOn(G.inB)){const p=CAMI(G.inB);t({x:p[0],y:p[1],name:'Security camera: pull it down',life:()=>killCam(G.inB,0)},2,.8);}
  else if(!G.inB&&!G.onc)for(const b of occupied)if(Math.abs(b.dx-S.x)<4&&Math.abs(b.dy-S.y)<4&&isShut(b)&&camOn(b)){const p=CAMP(b);t({x:p[0],y:p[1],name:'Security camera: pull it down',life:()=>killCam(b,1)},1.1,.35);}};
 // the tag on a shut door says what you'd be up against, if you look at the wall first
 const n0=nearest;nearest=function(){const e=n0();if(e&&/^Closed .* F to try/.test(e.name||'')){const b=occupied.find(b=>b.dx===e.x&&b.dy===e.y);if(b){const q=securOf(b),a=q.al?camOn(b)?'alarm and camera':'alarm':camOn(b)?'camera, no alarm':'no alarm';return{...e,name:`Closed (${a}) \u00B7 F to try the glass`};}}return e;};}
/* ---------- the police know, or they work it out ---------- */
const raidOf=()=>{const b=G.inB;return b&&!G.car&&smashedIn(b)?b:null;};
function raidKnown(b,dt){if(b.kn)return 1;b.unk=(b.unk||0)+dt;if(b.siren>0||camOn(b)&&b.unk>1.5||G.lostT<1.5&&G.seenT>0||b.unk>14||b.unk>2&&PC.some(c=>{const o=c.off||c;return hyp(o.x-b.dx,o.y-b.dy)<30;})){b.kn=1;toast(b.siren>0?'They\u2019re following the alarm.':camOn(b)?'The camera in the corner has a very good look at you. They know where you are.':'They\u2019ve found the smashed door. This is not a hiding place any more.');return 1;}return 0;}
const COMEOUT=['Police! Come out with your hands where I can see them!','We know you\u2019re in there. You left the door *everywhere*.','Police! There\u2019s one door, mate, and I\u2019m standing in it!','Out you come. Mind the glass.'],GOTIN=['Police! Don\u2019t move!','There you are.','Mind the display! MIND THE DISPLAY!','He\u2019s behind the counter!','Stand still! I\u2019ve got glass in my boots!'];
/* walking for an officer who is somewhere the street rules don't cover */
function copWalk(o,x,y,sp,dt){const d=hyp(x-o.x,y-o.y);if(d<.08){o.v=0;return 1;}const q=Math.min(d,sp*dt);o.x+=(x-o.x)/d*q;o.y+=(y-o.y)/d*q;o.a=turnTo(o.a,Math.atan2(x-o.x,y-o.y),dt*9);o.v=sp;o.ph=(o.ph||0)+q*(sp>4?1.75:3.05);return d-q<.1;}
function copRoute(o,x,y,sp,dt,k){if(o.rk!==k||(o.rre=(o.rre||0)-dt)<0){o.rk=k;o.rre=1.1;const p=route(o.x,o.y,x,y);o.rp=p&&p.length>1?p:null;o.ri=1;}if(!o.rp)return copWalk(o,x,y,sp,dt);while(o.ri<o.rp.length-1&&hyp(o.rp[o.ri][0]-o.x,o.rp[o.ri][1]-o.y)<.45)o.ri++;if(o.ri>=o.rp.length-1)return copWalk(o,x,y,sp,dt);copWalk(o,...o.rp[o.ri],sp,dt);return 0;}
function stepRaid(c,dt){const o=c.off,b=o.raid,here=G.inB===b,rm=!!roomAt(o.x,o.y);o.t+=dt;o.h=rm?.06:0;o.home=0;const sd=(c.pl%2?1:-1);
 if(!here||!stars()){// you got out, or it's over: back out through the door
  if(!rm&&b.loc(o.x,o.y)[1]<-1){o.raid=null;o.st=0;o.h=0;o.t=Math.min(o.t,3);o.lk=G.last;o.path=null;return;}const p=b.at3(0,-1.7),q=b.at3(0,1);if(rm&&b.loc(o.x,o.y)[1]>1.6)copRoute(o,...q,4.6,dt,'q');else copWalk(o,...p,4.4,dt);return;}
 const st=o.st||0,D=hyp(o.x-S.x,o.y-S.y);
 if(!st){const p=b.at3(sd*.75,-2.1);if(copRoute(o,...p,4.6,dt,'d')||hyp(p[0]-o.x,p[1]-o.y)<.5){o.st=1;o.w=PC.some(k=>k!==c&&k.off&&k.off.raid===b&&k.off.st>0)?1.4:2.6;if(!(b.shT>now)){b.shT=now+12;speak({x:o.x,y:o.y,sp:o.sp||OFFSP},fresh(COMEOUT),2.8);noise(0,.1,.2,300,1);}}return;}
 if(st===1){o.v=0;o.a=turnTo(o.a,Math.atan2(b.nx?-b.nx:0,-b.ny),dt*5);const inn=PC.filter(k=>k.off&&k.off.raid===b&&k.off.st>1).length;if((o.w-=dt)<0&&inn<(stars()>=4?2:1))o.st=2;return;}
 if(st===2){if(copWalk(o,...b.at3(0,1.15),2.6,dt)){o.st=3;speak({x:o.x,y:o.y,sp:o.sp||OFFSP},fresh(GOTIN),2.2);}else if(b.loc(o.x,o.y)[1]<-.4)copWalk(o,...b.at3(0,b.loc(o.x,o.y)[1]),1.6,dt);return;}
 if(D<1.0){o.v=0;o.a=turnTo(o.a,Math.atan2(S.x-o.x,S.y-o.y),dt*9);return;}
 const sp=3.9+Math.min(1,o.t*.02);if(clearLine(o.x,o.y,S.x,S.y))copWalk(o,S.x,S.y,sp,dt);else copRoute(o,S.x,S.y,sp,dt,'s');}
/* ---------- once a frame ---------- */
function stepAlarm(dt){for(const b of occupied){if(b.tape>0&&(b.tape-=dt)<=0){b.tape=0;if(camOn(b)&&glassOf(b)===3){b.kn=1;heat(.95,'Somebody has watched the smashed glass on the shop\u2019s camera.');}}}}
{const s0=stepDrive;stepDrive=function(dt){s0(dt);stepAlarm(dt);};}
/* ---------- where the guns are ----------
   Every wooden crate has a pistol in it while you haven't got a gun. X, or the satchel, points you at the nearest place to get one. */
const gunSpots=()=>{const n=NPCS.find(n=>n.id==='nif'),L=ents.filter(e=>e.k==='crate').map(e=>({x:e.x,y:e.y,t:'Crate with a gun in it'}));L.push({x:n.x,y:n.y,t:'Nifty, who sells guns',nif:1});return L;};
function gunLead(){const L=gunSpots().filter(q=>!q.nif||S.money>=30).map(q=>({...q,d:hyp(q.x-S.x,q.y-S.y)})).sort((a,b)=>a.d-b.d),q=L[0];if(!q)return;const[d0,w]=dirTo(q.x,q.y),d=q.d<140?`${Math.round(q.d*.112)*10} metres`:d0;pin(q.x,q.y,q.t);toast(q.d<14?`You haven\u2019t got a gun. There\u2019s one in ${q.nif?'Nifty\u2019s bag':'that crate'}, right here. ${G.touch?'Tap Use':'Press E'}.`:`You haven\u2019t got a gun. The nearest is ${d} ${w}, ${q.nif?'in Nifty\u2019s bag':'in a wooden crate'}. Follow the red dot on the little map.`);}
{const m0=map;map=function(re){m0(re);if(panel!=='map'||armed().length)return;const q=$('mc').getContext('2d'),k=mz;q.save();for(const{x,y,t}of gunSpots()){q.fillStyle='#d8482f';q.strokeStyle='#fff';q.lineWidth=2.5/k;q.beginPath();q.arc(x,y,8/k,0,7);q.fill();q.stroke();q.font=`800 ${15/k}px "Barlow Condensed",Arial,sans-serif`;q.textAlign='left';q.textBaseline='middle';q.lineWidth=4/k;q.strokeStyle='#f6ecd6';q.strokeText(t,x+12/k,y);q.fillStyle='#8f2f20';q.fillText(t,x+12/k,y);}q.restore();};
 const b0=bag;bag=function(){b0();const o=$('bFindG');o&&o.remove();if(armed().length)return;const e=document.createElement('button');e.id='bFindG';e.className='btn';e.style.cssText='margin:12px 0 0 10px;font-size:18px;padding:5px 18px';e.textContent='Where can I get a gun?';e.onclick=()=>{show(null);gunLead();V.focus();};const s=$('bStrip');(s||$('items')).after(e);};
 // the tag says so when you're standing at one
 const n1=nearest;nearest=function(){const e=n1();return e&&e.k==='crate'&&e.use==='loot'&&!armed().length?{...e,name:'Crate \u00B7 there\u2019s a gun in here'}:e;};
 const s0=start;start=function(st){s0(st);if(!S.flags.gunlog){S.flags.gunlog=1;log('Every old wooden crate has a pistol in it, until you\u2019ve got one. The closest to the station is on the platform, under the red roof. A man called Nifty sells bigger ones by the river. Press X, or look in your satchel, to be pointed at the nearest.');}};}
