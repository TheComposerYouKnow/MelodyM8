/* The Quiet Swans - three bad manners: E is off while you're fighting, passengers can be punched, and smoking indoors is between you and whoever runs the place. All of them invented. */
/* ====================================================================== E in a fight */
G.fgE=0;
/* somebody is swinging at you, holding you or shooting at you, or you've just hit somebody */
function inFight(){if(!S||G.car||G.cine)return 0;if(G.trn)return TRMAD().some(m=>m.cw>now)?1:0;if(G.grab||G.fgE>now)return 1;
 const near9=(m,r)=>hyp(m.x-S.x,m.y-S.y)<r;for(const m of crowd)if(m.fight&&!m.dead&&!(m.down>0)&&near9(m,14)&&(!G.inB||roomAt(m.x,m.y)===G.inB))return 1;for(const m of crew)if(m.fight&&!m.dead&&!(m.down>0)&&near9(m,14)&&(G.inB===m.home||near9(m,5)))return 1;
 for(const n of NPCS)if(n.brawl&&near9(n,6))return 1;if(PC.some(c=>c.off&&!c.off.ped&&!c.off.home&&(gunfight()&&near9(c.off,30)||(c.off.rage>now||G.resist>now)&&near9(c.off,14))))return 1;return 0;}
/* what's left is getting away: a car, a fence, a way out, your own two feet */
const FLEE9=/^(Fence|Police car|Officer|Through to|Out to|In to|Stand up|E to climb|Climb|Get out)/,fleeOK=e=>!!e&&!e.topics&&!e.ped&&(!!e.car||!!e.tr||e.use==='cardown'||FLEE9.test(e.name||'')),isCop9=m=>!!m&&(!!m.cop||m===WICKS);
{const n0=nearest,cop9=()=>stars()>0||G.resist>now;nearest=function(){const e=n0();if(!e)return e;if(!inFight()){if(cop9()&&(isCop9(e)||e.name==='Constable Wicks'))return null;return e;}if(fleeOK(e))return e;if(G.trn)return null;
  let b=null,bd=1e9;const t=(q,R,bonus=0)=>{if(!fleeOK(q))return;const d=hyp(q.x-S.x,q.y-S.y);if(d>R||d-bonus>=bd)return;bd=d-bonus;b=q;};if(!G.inB)for(const q of around(S.x,S.y,14))if(q.car&&q.use&&live(q))t(q,3.6);if(!G.inB)for(const c of traffic)if(Math.abs(c.v)<8.5&&!(c.auto==='ram'||c.scene))t({x:c.x,y:c.y,car:1,tr:c,name:c.name},4.6);lifeNear(t);return b;};
 const a0=act;act=function(){if(mode==='play'&&!panel&&!G.cine&&!G.car&&!G.onc&&!fishing&&!G.swim&&inFight()&&!nearest()){if(!(G.fgM>now)){G.fgM=now+7;toast(G.trn?'Nobody wants to talk to you just now.':'Not in the middle of a fight. Swing, run, or get in a car.');}return;}a0();};
 const p0=pedTalk;pedTalk=function(m){if(isCop9(m)&&cop9()||m.fight)return;p0(m);};
 const l0=landPunch;landPunch=function(m,k){l0(m,k);G.fgE=Math.max(G.fgE,now+3);};const h0=hitCop;hitCop=function(c,k){h0(c,k);G.fgE=Math.max(G.fgE,now+4);};}
/* ====================================================================== fists on the 7.38 */
/* everybody aboard who isn't in Carriage D. Nobody is badly hurt, and nobody who matters stays cross */
const TRMAD=()=>[...TRP,ART,TREV,...(VAL.st>0?[VAL]:[])],TRL={ow:['*Ow!* What was that for?','Did you just... you *hit* me!','I was only sitting here!','That\u2019s my *good* ear!','I\u2019ve got a ticket! I\u2019ve got a *ticket*!'],back:['Two can play, sunshine!','I did karate. For a *term*.','Right. That\u2019s *it*.','My mum taught me that one.'],see:['Oi! Leave them alone!','Is that person *hitting* people?','Somebody get the conductor!','I\u2019m moving to the quiet carriage.','We\u2019ve still got an *hour* of this!'],
 zzz:['*Snrk* ...KANGAROO FLAT! Is it Kangaroo Flat?','Wha... who... are we *there*?'],out:['...','Night, Mum.'],dor:['You *cheeky* thing! Take that!','I raised four boys! *Sit down!*','My late husband tried that. *Once.*'],art:['My *coffee*! I waited since *Bendigo* for that!','I\u2019ve been hit by better. In 1961.'],trev:['Not the *face*! The face is the business!','Right, you\u2019re off the loyalty card!'],val:['No.','I have thrown bigger off at Pyramid.','Thirty-one years on this line. *No.*'],sore:['Are you finished? ...Good. What?','You\u2019ve got a nerve. Go on.','Hands where I can *see* them. All right, what?']};
function trMark(){let b=null,bd=1e9;for(const m of TRMAD()){if(m.ko9>now)continue;const d=hyp(m.x-S.x,m.y-S.y);if(d>(m===TREV?1.85:1.6))continue;const q=Math.abs(((Math.atan2(m.x-S.x,m.y-S.y)-G.a+Math.PI*3)%TAU)-Math.PI);if(q>1.25&&d>.75)continue;const s=d+q*.5;if(s<bd){bd=s;b=m;}}return b;}
const trShove=(m,n)=>{const a=Math.atan2(S.x-m.x,S.y-m.y);for(let i=0;i<n;i++){const x=S.x+Math.sin(a)*.09,y=S.y+Math.cos(a)*.09;if(free(x,y)){S.x=x;S.y=y;}}};
/* they stop what they're doing for a while, and then they go back to it */
const trUpset=(m,s)=>{if(m.do0===undefined){m.do0=m.do||'';if(m.seat)m.do='';}m.cw=now+s;};
function trPunch(){if(G.pcd>0||G.cine||panel)return;audio();const m=trMark();G.pcd=.55;G.sideP=-(G.sideP||1);if(m)G.a=Math.atan2(m.x-S.x,m.y-S.y);G.gest={k:'punch',t:0,s:G.sideP,T:null,hit:1};noise(.03,.1,.07,900,.6);if(!m)return;
 setTimeout(()=>{const T=G.trn;if(!T||!S.trn||G.cine)return;const Q=S.trn;
  if(m===VAL){m.v=0;m.a=Math.atan2(S.x-m.x,S.y-m.y);m.ct=now+1;noise(0,.05,.3,420,1.4);speak(m,fresh(TRL.val),2.2);trShove(m,10);G.shake=Math.max(G.shake,.2);Q.pn=Math.max(3,(Q.pn||0)+1);}
  else{noise(0,.08,.4,190,1.1);noise(.005,.05,.18,1500,.8);G.shake=Math.max(G.shake,.14);m.fl9=now+.55;m.hn=(m.hn||0)+1;const slept=m.do==='zzz';Q.pn=(Q.pn||0)+1;trUpset(m,5.5);m.sr=1;
   if(m===ART){speak(m,fresh(TRL.art),2.2);const c=fwd(m,.3,-.08);for(let i=0;i<9;i++)chip('drop',c[0],c[1],1.05,(Math.random()-.5)*2,(Math.random()-.5)*2,1+Math.random()*1.5,.8,'#6b4326',.6);}
   else if(m===TREV)speak(m,fresh(TRL.trev),2.2);else if(slept)speak(m,fresh(TRL.zzz),2.2);
   else if(m.id==='dor'||m.hn===2&&!m.sp.old){m.sw=now+.35;speak(m,fresh(m.id==='dor'?TRL.dor:TRL.back),2.2);}
   else if(m.hn>=4){m.hn=0;m.ko9=now+40;m.cw=now+2;noise(.1,.2,.3,110,1);speak(m,fresh(TRL.out),1.8);}
   else speak(m,fresh(TRL.ow),2.2);}
  const L=TRP.filter(o=>o!==m&&o.do!=='zzz'&&!(o.cw>now)&&!(o.ko9>now)&&hyp(o.x-S.x,o.y-S.y)<5);if(L.length&&Math.random()<.7){const o=pick(L);later(1,()=>{if(G.trn)speak(o,fresh(TRL.see),2.2);});}for(const o of L)if(hyp(o.x-m.x,o.y-m.y)<1.5)trUpset(o,2.5);
  if(Q.pn===2)trSay('Would whoever is punching people please go back to their seat.');if(Q.pn>=4&&!Q.cops){Q.cops='fight';trSay('Swan Hill police will be meeting this train. Everyone else, thank you for your patience.');}save();},150);}
/* what it does to them, laid over whatever they were drawn doing */
const TRHD=[-1.9,-1.7,.1];
function trReact(){for(const m of TRMAD()){if(m.do0!==undefined&&!(m.cw>now)&&!(m.ko9>now)){if(m.seat)m.do=m.do0==='zzz'?'zzz':m.do0;m.do0=undefined;}
  const fl=(m.fl9||0)-now,ct=(m.ct||0)-now,cw=m.cw>now,ko=m.ko9>now;if(!(fl>0||ct>0||cw||ko))continue;const e=G.extras.find(e=>e.sp===m.sp&&hyp(e.x-m.x,e.y-m.y)<.3);if(!e)continue;const base=(m.seat?POSE.seat:POSE.stand).slice();
  if(ct>0){const u=band(1-ct,0,.12,.7,1),h=fwd({x:m.x,y:m.y,a:Math.atan2(S.x-m.x,S.y-m.y)},.5,-.08);e.P=mixP(base,PZ({1:.06}),u);e.hr=[h[0],1.34,h[1],u];continue;}
  delete e.hl;delete e.hr;
  if(ko&&!cw){base[1]=.12;base[2]=.75;base[3]=.25;base[9]=base[12]=-.25;base[10]=base[13]=-.2;e.P=base;e.shut=1;continue;}
  const sw=(m.sw||0)-now;// one back, for luck: hand out, round, and home
  if(m.sw&&sw<=0&&sw>-.5){const u=band(-sw,0,.16,.24,.5),a=Math.atan2(S.x-m.x,S.y-m.y),d=Math.min(.78,hyp(S.x-m.x,S.y-m.y)*.72),k=L2(.7,-.1,u),x=m.x+Math.sin(a+k)*d*L2(.45,1,u),y=m.y+Math.cos(a+k)*d*L2(.45,1,u),h=L2(1.0,1.42,u);base[1]=-.02+.18*u;base[3]=clamp(arc(0,a-m.a,1),-.8,.8);e.P=base;e.hr=[x,h,y,1];if(m.id==='dor')prop('bk9',x,h+.05,y,a,-.4,0,1);
   if(-sw>.17&&!m.swh){m.swh=1;noise(0,.06,.4,300,1.2);G.shake=Math.max(G.shake,.26);trShove(m,7);}continue;}if(m.sw&&sw<=-.5){m.sw=0;m.swh=0;}
  const F=fl>0?1-sg(.55-fl,.12,.5):0,W=cw?1-sg(.8-(m.cw-now),0,.7):0,Q=base.slice();Q[1]+=.34;Q[2]+=.42;Q.splice(9,3,...TRHD);Q.splice(12,3,...TRHD);Q[1]+=Math.sin(now*21)*.015;let P=mixP(base,Q,W*(1-F));if(F){const B=base.slice();B[1]-=.26;B[2]-=.4;B[3]=.5;P=mixP(P,B,F);}e.P=P;e.shut=fl>.2||W>.5&&Math.sin(now*3)>.2;e.say=e.say||m.say>0;}}
/* ====================================================================== a smoke indoors */
/* they ask. You say yes, or you say no and find out what's in the ceiling */
const SMQ={fuel:'It\u2019s a *PETROL STATION*! Outside! *Far* outside!',ward:'There\u2019s *oxygen* in here. Take it outside, please. *Now.*',clinic:'This is a medical clinic. Take it outside. Then make an *appointment*.',library:'*Psst.* Not in here. These are all made of *paper*.',church:'He sees that, you know. Take it outside, please.',chemist:'I sell the *patches*. Aisle two. Take that outside.',florist:'The *lilies*! Outside, please, before they wilt!',books:'It\u2019s a shop full of *kindling*, mate. Outside.',clothes:'That smell never comes out of polyester. Can you take it outside?',opshop:'It took me a *week* to get the last smell out. Outside, love.',gallery:'It isn\u2019t *that* sort of gallery. Outside, please.',cinema:'There\u2019s one screen that\u2019s meant to be hazy, and it isn\u2019t mine. Outside.',night:'Not inside, mate. Beer garden, or the footpath. It\u2019s been the law for *years*.',pub:'Not in here, mate. You know better. Out the front.',fed:'Not in here, mate. Out the back, in the beer garden.',rsl:'Not inside, thanks. There\u2019s a spot out the front with a bucket.',club:'Outside, please. The carpet has been through enough.',bakery:'Not over the *buns*! Outside!',fast:'Mate, I\u2019ll get the sack. Can you take it outside?',furn:'That\u2019s a lounge suite. It\u2019s basically a *candle*. Outside.',hair:'There\u2019s *hairspray* in the air. Do you want eyebrows? Outside.',tobacco:'I sell them, darl. I don\u2019t *smell* them. Outside.',motel:'It\u2019s two hundred and fifty dollars if you do that in a room. Outside, please.',hall:'This is the *Town Hall*. Those curtains are older than I am. Outside, please.'},
 SMQ0=['Oi! You can\u2019t smoke in here. Take it outside, please.','Excuse me? Not in here. Can you take that outside?','Is that a *cigarette*? Outside, thanks.','You\u2019ll have to take that out to the footpath.'],SMQ2=['*You* again. Outside.','I remember you. I remember the *sprinklers*. Out.'],
 SMY=['Ta. I appreciate it.','Thank you. You\u2019d be surprised how many don\u2019t.','Good on you. Mind the door.'],SMX=['Ta. There\u2019s a bin by the door.','Thank you. That\u2019s all I wanted.'],SMN=['Suit yourself. There\u2019s an *alarm*, you know.','Right. Well. Don\u2019t say I didn\u2019t warn you.','I asked nicely. The ceiling won\u2019t.'],SMI=['I\u2019ll take that as a *no*, then.','Don\u2019t ignore me. The alarm won\u2019t ignore *you*.'],SMW=['The door\u2019s *that* way.','Outside, you said. I heard you say it.'],SMC=['*Cough cough.* Do you MIND?','Is something on *fire*?','I\u2019m eating here!','There are *people* in here!'],SMA=['Oh, for... it\u2019s the *alarm*!','My EARS!','Is it a drill? Is it a *drill*?'],SMS=['I\u2019m *soaked*!','My hair! My *HAIR*!','It\u2019s in my *shoes*!','Thank you very much!','I only came in for a *look*!'];
const SCH9=['class','gym','scafe'],sm9=()=>G.smq,smOwner=b=>{const ok=m=>!m.dead&&!isKid(m)&&!(m.down>0)&&!(m.fear>0)&&!(m.hands>0)&&!m.fight&&!m.ko&&!m.sto,by=(a,c)=>hyp(a.x-S.x,a.y-S.y)-hyp(c.x-S.x,c.y-S.y);return crew.filter(m=>m.home===b&&ok(m)&&(m.keep||m.boss||m.hr9)&&!m.pkp&&!m.fed).sort(by)[0]||NPCS.filter(n=>!n.hid&&!n.path&&!n.brawl&&roomAt(n.x,n.y)===b).sort(by)[0]||null;};
smokeOk=function(){if(!has('smokes')){toast('You\u2019ve got no smokes. The Lucky Cod in Campbell Street sells them, and so do the servos.');return 0;}const b=G.trn?TRN:G.inB,sch=b&&(SCH9.includes(b.kind)||b.id==='college');
 if(b?sch:calm()||typeof inYard==='function'&&inYard(S.x,S.y)){toast('Not here.');return 0;}if(!G.trn&&[...crowd,...crew].some(m=>isKid(m)&&!m.dead&&hyp(m.x-S.x,m.y-S.y)<7&&(!b||roomAt(m.x,m.y)===b))){toast('Not around the kids.');return 0;}return 1;};
/* the question. It's put to you by whoever runs the place, wherever they're standing */
function smAsk(q,m){const b=q.b,tr=!!G.trn,again=S.smB&&S.smB[bkey(b)]===S.day;if(m.ped&&!tr)persona(m);q.m=m;q.st='ask';q.t=0;const shut9=()=>later(1.7,()=>{if(panel==='talk'&&q.pn){talking=null;show(null);}q.pn=0;}),done=r=>()=>{q.r=r;q.t=0;shut9();};q.pn=1;
 const hi=tr?m===VAL?'There\u2019s a *sign*, love. There\u2019s a sign on every window. Put it out.':'You can\u2019t smoke on a *train*. Can you put that out, please?':again?fresh(SMQ2):SMQ[b.id==='hall'?'hall':b.kind]||(b===POLICE?'You are smoking. In a *police station*. Outside.':fresh(SMQ0));
 m.held=Math.max(m.held||0,6);talk({...m,ped:0,keep:0,n:m.n||m.name||'Behind the counter',who:m.who||(tr?'On the 7.38':b.n),hi:()=>hi,topics:[
  ...(tr?[]:[{q:'Fair enough. I\u2019ll take it outside.',if:()=>!q.r,a:()=>fresh(SMY),do:done('go')}]),{q:tr?'Sorry. I\u2019ll put it out.':'Sorry. I\u2019ll put it out.',if:()=>!q.r,a:()=>fresh(SMX),do:()=>{done('out')();if(G.smk)stubOut();}},{q:'No. I\u2019m finishing it.',if:()=>!q.r,a:()=>tr?'Then I\u2019m pressing the *button*.':fresh(SMN),do:done('no')}]});talking=m;}
const smBeep=()=>{for(const a of[0,.16,.32])tone1(3120,a,.1,.045,'square');},smEars=[-2.1,-2.0,.25];
function smRoom(b){return[...crew.filter(m=>m.home===b&&!m.dead&&!(m.down>0)&&!m.fight),...crowd.filter(m=>!m.dead&&!(m.down>0)&&!m.fight&&roomAt(m.x,m.y)===b)];}
const smFree=q=>{for(const m of q.ears||[])if(m.fx&&m.fx.sm9)m.fx=null;q.ears=null;};
function smStep(dt){let q=G.smq;const b=G.trn?TRN:G.inB;if(q&&(q.b!==b||mode!=='play')){// out the door
  if(q.b!==b&&q.r==='go'&&G.smk&&!q.al&&q.m&&!G.trn)speak(q.m,'Ta!',1.2);smFree(q);G.smq=q=null;}
 if(!b||mode!=='play'||panel||G.cine)return;if(!q){if(!G.smk||G.smk.t<1.4)return;q=G.smq={b,t:0,st:'lit',al:0,sp:0};}q.t+=dt;
 if(q.st==='lit'){if(!G.smk){G.smq=null;return;}if(b.kind==='share'||inFight()||stars()>0)return;
  if(G.trn&&inD()){q.st='fine';const m=pick(HOON.filter(m=>m.do!=='out'));if(m)speak(m,'*Now* it\u2019s a party.',2);return;}
  const m=G.trn?VAL.st===3&&hyp(VAL.x-S.x,VAL.y-S.y)<9?VAL:TRP.filter(m=>m.do!=='zzz'&&!(m.cw>now)&&!(m.ko9>now)).sort((a,c)=>hyp(a.x-S.x,a.y-S.y)-hyp(c.x-S.x,c.y-S.y))[0]:smOwner(b);if(!m||G.trn&&hyp(m.x-S.x,m.y-S.y)>9)return;
  q.st='oi';q.t=0;q.m=m;m.a=m.to=Math.atan2(S.x-m.x,S.y-m.y);speak(m,pick(['Oi!','Excuse me!','Hey!','Um, *excuse* me?']),1.1);return;}
 if(q.st==='oi'){if(q.t<.9)return;if(q.m.dead||q.m.fight||q.m.fear>0||inFight()){G.smq=null;return;}return smAsk(q,q.m);}
 if(q.st!=='ask')return;
 if(!G.smk&&!q.al){if(q.t>3)G.smq=null;return;}
 if(!q.r){if(q.t>4){q.r='no';q.t=0;speak(q.m,fresh(SMI),2.2);}return;}
 if(q.r==='go'){if(q.t>9&&!q.w1){q.w1=1;speak(q.m,fresh(SMW),2);}if(q.t>18){q.r='no';q.t=0;speak(q.m,fresh(SMI),2);}return;}
 if(q.r!=='no'){return;}
 if(!q.g){q.g=1;good(-1.5);}
 const L=G.trn?TRP.filter(m=>m.do!=='zzz'&&hyp(m.x-S.x,m.y-S.y)<8):smRoom(b);
 if(q.t>3.4&&!q.co){q.co=1;cough();const m=pick(L);if(m)speak(m,fresh(SMC),2);}
 if(q.t>6.5&&!q.al){q.al=1;q.bp=0;const m=pick(L);if(m)speak(m,fresh(SMA),2);if(!S.flags.smal){S.flags.smal=1;toast('That\u2019s the smoke alarm.');}}
 if(q.al&&q.t<17){q.bp-=dt;if(q.bp<0){q.bp=.95;smBeep();}if(!G.trn){q.ears=L;for(const m of L)if(!m.fx||m.fx.sm9){const P=mixP(POSE.stand,PZ({1:.10,2:.22,9:smEars[0],10:smEars[1],11:smEars[2],12:smEars[0],13:smEars[1],14:smEars[2]}),sg(q.t,6.6,7.1));m.fx={P,sm9:1,shut:Math.sin(now*3+m.x)>.3};}}}
 if(q.t>10.5&&q.t<16){if(G.trn){if(!q.sp){q.sp=1;const m=L[0]||ART,h=fwd(m,.3);speak(m,'That\u2019s *it*. Have my water!',2);for(let i=0;i<16;i++)chip('wdrop',L2(h[0],S.x,.6)+(Math.random()-.5)*.3,L2(h[1],S.y,.6)+(Math.random()-.5)*.3,1.5+Math.random()*.4,(S.x-h[0])*1.2,(S.y-h[1])*1.2,.8+Math.random(),.8,null,1);noise(.1,.3,.25,1500,.8);S.trn.cops=S.trn.cops||'smoke';later(1.6,()=>{if(G.trn)trSay('Swan Hill police would like a word with whoever was smoking. They\u2019ll be on the platform.');});}}
  else{if(!q.sp){q.sp=1;noise(0,.5,.4,900,.6);noise(.2,5,.13,3800,.5);for(let i=0;i<Math.min(3,L.length);i++){const m=L[(i*7+3)%L.length];later(.7+i*1.3,()=>{if(!m.dead&&!m.fight)speak(m,fresh(SMS),2.1);});}(S.smB=S.smB||{})[bkey(b)]=S.day;S.sprk=(S.sprk||0)+1;}
   // it comes down round you, since that's the part of the room you can see
   const[r0,f0]=b.loc(S.x,S.y);for(let i=0;i<11;i++){const r=clamp(r0+(Math.random()-.5)*9,-b.w/2+.3,b.w/2-.3),f=clamp(f0+(Math.random()-.5)*9,.3,b.D-.3),p=b.at3(r,f);chip('wdrop',p[0],p[1],2.5,(Math.random()-.5)*.5,(Math.random()-.5)*.5,-3.5,.7,null,.7);}}
  if(q.t>11.3&&G.smk){const w=fwd({x:S.x,y:S.y,a:G.a},.17);for(let i=0;i<6;i++)chip('smoke',w[0],w[1],1.5,(Math.random()-.5)*.4,(Math.random()-.5)*.4,.5,1.2,'#dcdad4',.16);noise(0,.35,.16,5200,1);G.smk=null;G.gest=null;toast(G.trn?'And that\u2019s that put out.':'The sprinklers put it out. And you, and everybody else.');if(!G.trn)heat(b===POLICE?.7:.35,'Someone has rung the police about the smoking.');hud();}}
 if(q.t>17){smFree(q);G.smq=null;}}
Object.assign(CRIME,{smoke:.5});CRX.push(['smoke',/about the smoking/]);
CHARGE.smoke=f=>[`Smoking inside, and refusing to stop. Sergeant Haddon has a form for it. It\u2019s a damp form. The fine is $${f}.`,`\u201CThe sprinklers, was it?\u201D Sergeant Haddon doesn\u2019t look up. \u201C$${f}. Mind the puddle.\u201D`];PARTING.smoke=['Outside. It\u2019s where the *sky* is.','Give them up. Then I won\u2019t have to buy umbrellas.'];
/* ====================================================================== joining it all up */
{const p0=punch;punch=function(){if(G.trn&&mode==='play'&&!panel&&!G.cine&&!inD())return trPunch();p0();};
 const s0=stepDrive;stepDrive=function(dt){s0(dt);if(G.trn){trReact();if(!panel&&!G.cine)G.prey=inD()?null:trMark();}smStep(dt);};
 const t0=talk;talk=function(m){if(G.trn&&m&&m!==VAL){if(m.cw>now||m.ko9>now){if(!(m.say>0))speak(m,m.ko9>now?'*Zzz...*':'Get *away* from me!',1.6);return;}if(m.sr&&!G.smq){m.sr=0;return speak(m,fresh(TRL.sore),2);}}t0(m);};
 // what's waiting on the platform is up to you
 const l0=trLand;trLand=function(q){const c=S.trn&&S.trn.cops;for(const m of TRMAD()){m.cw=m.ko9=m.sw=m.hn=m.sr=0;if(m.do0!==undefined){m.do=m.do0;m.do0=undefined;}}G.smq=null;l0(q);if(c)trCops(c,q?2.5:8.5);};
 const z0=start;start=function(st){G.smq=null;G.fgE=0;for(const m of [...TRP,ART,TREV,VAL]){m.cw=m.ko9=m.sw=m.hn=m.sr=m.ct=m.fl9=0;if(m.do0!==undefined){m.do=m.do0;m.do0=undefined;}}z0(st);};}
function trCops(k,s){later(s,()=>{if(G.cine||panel||G.trn)return trCops(k,1.5);heatTo(1.1,k==='smoke'?'Val rang ahead about the smoking.':'Val rang ahead about the punch-up on the train.');});}
{const C=HOON[2];C.topics.push({q:'Got a smoke?',if:()=>S.trn&&!S.trn.dsm,a:'Take the packet. I gave up. In *Perth*.',do:()=>{S.trn.dsm=1;give('smokes');hud();}});}
