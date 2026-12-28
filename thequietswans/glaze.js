/* The Quiet Swans - the glazier. Smash a shop's door, day or night, and inside a day there's a ute out the front, a broom going, and a man called Les with a new pane. */
const GZL={x:0,y:0,a:0,v:0,ph:0,t:0,on:0,b:null,q:null,n:'Les Payne',who:'Glazier',hero:0,sp:Object.assign(look({job:'tradie',fem:false,kid:false,old:true}),{pat:0,top:'#2f6f73',top2:'#e8d02a',leg:'#40506b',shorts:1,shoe:'#8a5a34',hat:'#cdbf9f',cap:'sun',beard:'#c9c4ba',bs:'short',seed:.62,sc:1.02}),said:0},GZU={c:null};
const gzAt=(r,f)=>GZL.b.at3(r,f);
/* somewhere out the front to leave the ute, along the kerb, not in the traffic */
function gzPark(b){const al=Math.atan2(-b.ny,b.nx),ok=(x,y,a)=>{const s=Math.sin(a),k=Math.cos(a);for(let l=-2.6;l<=2.6;l+=.5)for(let w=-1;w<=1;w+=.5){const X=x+s*l+k*w,Y=y+k*l-s*w;if(!inMap(X,Y)||solid[idx(X,Y)]||occ[idx(X,Y)]||[T.LINE,T.RAIL,T.WATER].includes(groundAt(X,Y)))return 0;}return 1;};for(const rd of[0,1])for(const r of[3.4,-3.4,4.6,-4.6,2.4,-2.4,6.5,-6.5])for(let f=2.6;f<14;f+=.4){const p=b.at3(r,-f),t=groundAt(...p);if(t===T.ROAD&&(!rd||groundAt(...b.at3(r,-f+1.5))===T.ROAD))continue;if(ok(...p,al)&&!parked.some(c=>hyp(c.x-p[0],c.y-p[1])<4.4))return[...p,al];}return null;}
function gzOn(b,q){const Z=GZL;Object.assign(Z,{on:1,b,q,t:0,v:0,said:now+3,fit:0,hit:0});const p=gzPark(b);if(p){const c={car:1,k:'ute',c:'#f2f1ec',x:p[0],y:p[1],a:p[2],v:0,name:'Glazier\u2019s ute',use:'drive',fuel:.6,pl:4471};parked.push(add(c));carCells(c,2);GZU.c=c;const s=(b.loc(p[0],p[1])[0]>0?-1:1);Z.u=[p[0]+Math.sin(b.a9??Math.atan2(-b.nx,-b.ny))*1.25,p[1]+Math.cos(Math.atan2(-b.nx,-b.ny))*1.25];}else{GZU.c=null;Z.u=b.at3(1.9,-.6);}[Z.x,Z.y]=gzU()<.05?Z.u:b.at3(.2,-.95);Z.a=Math.atan2(-b.nx,-b.ny);}
function gzOff(){GZL.on=0;const c=GZU.c;GZU.c=null;if(c&&parked.includes(c)&&G.car!==c)takeEnt(c);if(talking===GZL){talking=null;show(null);}}
/* how far through the hour he is, nought to one */
const gzU=()=>clamp((gNow()-GZL.q.fx)/60,0,1.5);
let gzT=0;
function gzStep(dt){const Z=GZL;if(!Z.on){if((gzT-=dt)>0)return;gzT=.5;if(!S.brk||G.golf)return;for(const k in S.brk){const q=S.brk[k];if(q.s<3)continue;if(!q.fx)gPlan(q);const u=(gNow()-q.fx)/60;if(u<0||u>.96)continue;const b=occupied.find(b=>bkey(b)===k);if(!b||b.wreck||hyp(b.dx-S.x,b.dy-S.y)>75||G.inB===b)continue;gzOn(b,q);break;}return;}
 const b=Z.b,u=gzU(),D=hyp(S.x-Z.x,S.y-Z.y),far=hyp(S.x-b.dx,S.y-b.dy)>95;if(far||u>=1.02&&!inView(Z.x,Z.y,9)&&!(GZU.c&&inView(GZU.c.x,GZU.c.y,9))||S.brk[bkey(b)]!==Z.q&&!(Z.hit||(Z.hit=0))&&(Z.hit=2,speak(Z,'I hadn\u2019t even got the *putty* dry!',3),false))return gzOff();
 if(G.cine)return;Z.t+=dt;const T9=Z.t,dr=Math.atan2(-b.nx,-b.ny),chat=talking===Z;let P=null,x={},go=null,face=dr;const near3=D<4.5&&!G.car,pr=(p,...r)=>prop(p,...r);
 // the new pane leans on the ute until it's wanted
 const U=Z.u,lean=()=>{const a=dr+Math.PI;pr('pane9',U[0]+Math.sin(dr)*-.62,1.02,U[1]+Math.cos(dr)*-.62,a,-.16,0,1);};
 if(chat){face=Math.atan2(S.x-Z.x,S.y-Z.y);if(u<.36)lean();}
 else if(u<.10){go=gzAt(.35,-.62);lean();}
 else if(u<.29){go=gzAt(-.1+Math.sin(T9*.35)*.75,-1.25);lean();}
 else if(u<.35){go=U;face=dr+Math.PI;lean();}
 else if(u<.45){go=gzAt(0,-.72);Z.car=1;}
 else if(u<.72)go=gzAt(Math.sin(T9*.5)*.8,-.62);
 else if(u<.92)go=gzAt(Math.sin(T9*.33)*.7,-.66);
 else{go=U;face=dr+Math.PI;}
 const there=!go||stride(Z,go[0],go[1],Z.car&&u<.45?1:1.35,dt);if(there||hyp(go[0]-Z.x,go[1]-Z.y)<.25)Z.a=turnTo(Z.a,face,dt*6);const at=there||go&&hyp(go[0]-Z.x,go[1]-Z.y)<.45,o={x:Z.x,y:Z.y,a:Z.a};
 if(!chat){if(u<.10&&at){const s=Math.max(0,Math.sin(T9*7)),h=fwd(o,.40+.06*s,-.16),g=fwd(o,.46,.10);pr('hammer',h[0],1.42+.10*(1-s),h[1],Z.a,.9+s*.5);x={hr:[h[0],1.42+.10*(1-s),h[1],1],hl:[g[0],1.38,g[1],1]};P=PZ({1:.06});Z.nk=(Z.nk||0)-dt;if(s>.97&&Z.nk<0){Z.nk=.5;const v=.16*clamp(1-D/26,0,1);noise(0,.04,v,1400,2);tone1(520,0,.04,v*.4,'square');}}
  else if(u>=.10&&u<.29){const w=Math.sin(T9*3.2)*.2;x=broom(o,w);P=PZ({1:.12+w*.2,3:w*.25});if((Z.sw=(Z.sw||0)-dt)<0){Z.sw=.95;const v=.07*clamp(1-D/22,0,1);noise(0,.28,v,2600,.6);const p=fwd(o,.5+w);for(let i=0;i<3;i++)chip('glass',p[0],p[1],.08,(Math.random()-.5)*1.2,(Math.random()-.5)*1.2,.6,1.2);}}
  else if(u>=.35&&u<.45){const c=fwd(o,.40,0),A=fwd(o,.38,.44),B=fwd(o,.38,-.44),hh=1.03+(at?.10*Math.sin(clamp((u-.41)/.04,0,1)*1.57):0);pr('pane9',c[0],hh,c[1],Z.a);x={hl:[A[0],hh-.05,A[1],1],hr:[B[0],hh+.1,B[1],1]};P=PZ({1:-.06});}
  else if(u>=.45&&u<.72&&at){if(!Z.fit){Z.fit=1;const v=.2*clamp(1-D/26,0,1);noise(0,.1,v,300,1.5);if(near3)speak(Z,pick(['*There* she goes.','In like a glove.','Perfect. Don\u2019t *breathe* on it.']),2.2);}const h=1.2+Math.sin(T9*.8)*.55,g=fwd(o,.42,-.10),l=fwd(o,.30,.02);pr('sil9',g[0],h,g[1],Z.a,h>1.4?-.35:h<.9?.35:0);x={hr:[l[0]-Math.cos(Z.a)*.10,h-.05,l[1]+Math.sin(Z.a)*.10,1]};P=mixP(PZ({1:.05}),POSE.crouch,clamp((1-h)*1.3,0,.55));}
  else if(u>=.72&&u<.92&&at){const s=T9*4.6,g=fwd(o,.45,-.12+Math.cos(s)*.20),h=1.42+Math.sin(s)*.16;pr('rag9',g[0],h,g[1],Z.a,1.4);x={hr:[g[0],h,g[1],1]};P=PZ({1:.05});if((Z.sq=(Z.sq||0)-dt)<0){Z.sq=1.35;const v=.05*clamp(1-D/14,0,1);tone1(1500+Math.random()*300,0,.10,v,'sine',1900);}}
  else if(u>=.96&&at){P=CROSSED;x=fold(Z);Z.a=turnTo(Z.a,near3?Math.atan2(S.x-Z.x,S.y-Z.y):dr,dt*4);}}
 if(u>=.45)Z.car=0;if(near3&&!panel&&!chat&&!(Z.said>now)&&!(Z.say>0)){Z.said=now+13+Math.random()*8;speak(Z,fresh(u<.45?['Mind your feet, mate. Glass.','Third one this *week*.','Whoever did this has got a good arm.','I should send him a Christmas card.','Don\u2019t mind me. I\u2019m on the clock.']:['Good as new. Better. It\u2019s *clean*.','Hands off till the putty\u2019s dry.','That\u2019s safety glass, that. We\u2019ll see.','See you tomorrow, probably.']),2.4);}
 G.extras.push({x:Z.x,y:Z.y,a:Z.a,v:there?0:Z.v||1.2,ph:Z.ph,sp:Z.sp,t:now,h:0,...(P?{P}:{}),...x,say:(chat||Z.say>0)&&Math.sin(now*9)>0});}
GZL.hi=()=>gzU()<.45?pick(['Morning. Watch the *glass*. There\u2019s a lot of it.','Smashed door. Again. I\u2019ve named my boat after this town.']):pick(['There. You\u2019d never know.','All done, bar the fingerprints.']);
GZL.topics=[{q:'What happened here?',a:'Some fella put the door in. Big beard, old hat, coat in *this* weather. ...That\u2019s a nice hat you\u2019ve got.'},{q:'Is there much work about?',a:()=>(S.shopwin||0)>3?`There is *now*. That\u2019s ${S.shopwin} doors. I\u2019ve put my daughter through dentistry.`:'There didn\u2019t use to be. Lately, though? I\u2019ve bought a second ute.'},{q:'It was me. Here\u2019s $40.',if:()=>S.money>=40&&GZL.q&&!GZL.q.pd,a:'...Well. In thirty years, nobody\u2019s ever said that. I\u2019ll take it off their bill, and I never saw you.',do:()=>{S.money-=40;GZL.q.pd=1;sfx('coin');hud();if(typeof good==='function')good(6);}},{q:'I\u2019ll leave you to it.',a:'Ta. And if you see him, tell him double glazing costs *extra*.'}];
GZL.life=()=>talk(GZL);
{const s0=stepDrive;stepDrive=function(dt){s0(dt);gzStep(dt);};
 const l0=lifeNear;lifeNear=function(t){l0(t);const Z=GZL;if(!Z.on||G.car||G.inB||G.cine||hyp(Z.x-S.x,Z.y-S.y)>3)return;t({x:Z.x,y:Z.y,name:'Les the glazier',life:GZL.life},3,.5);};
 const st0=start;start=function(st){GZL.on=0;GZU.c=null;gzT=0;st0(st);};}
