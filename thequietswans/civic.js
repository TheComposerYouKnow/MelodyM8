/* The Quiet Swans - the Town Hall stage you can walk up onto, the station forecourt, and a few minutes in a cell. */
const HALL=BY.hall;
{const h0=STEPS.h,n=HALL;STEPS.h=(x,y)=>{const z=h0(x,y);if(z)return z;if(Math.abs(x-n.x)>26||Math.abs(y-n.y)>26)return 0;const[r,f]=n.loc(x,y),a=Math.abs(r);if(f<23.85||f>n.D||a>n.w/2)return 0;if(f>25.3||a<=5)return .96;if(a>=6.9)return 0;return .06+.9*(6.9-a)/1.9;};}
G.roofAt=(x,y)=>{if(G.inB!==HALL)return 3.2;const f=HALL.loc(x,y)[1];return f<8.8?3.15:f<14.3?2.8:f>25?4.6:5.2;};
/* the screen, the sign and the light box are solid, and nothing grows through them */
{const u=POLICE,set=(r0,r1,f0,f1)=>{for(let r=Math.min(r0,r1);r<=Math.max(r0,r1);r+=.35)for(let f=Math.min(f0,f1);f<=Math.max(f0,f1);f+=.35){const q=u.at3(r,f);if(inMap(...q)&&!roomAt(...q))setS(...q,1);}};
 set(8.3,-4,-5,-5);set(-8.2,-8.3,-5,-5);set(1.3,-3.6,-6.9,-6.9);set(1.7,2.5,-7,-7);
 for(let i=trees.length;i--;){const[r,f]=u.loc(trees[i].x,trees[i].y);if(Math.abs(r)<9.5&&f<1&&f>-9.5)trees.splice(i,1);}}
/* someone on the custody desk */
{const c0=crewFor;crewFor=function(b){const L=c0(b);if(b===POLICE&&!L.some(m=>m.pike)){const z=b.at3(1.05,8.6),m=mkPed({...OFFSP,skin:'#8d5f43',hair:'#1f1a1e',hat:0,cap:0,seed:.31},...z);m.n=m.name='Constable Pike';m.home=b;m.keep=1;m.cop=1;m.pike=1;m.a=Math.atan2(b.rx,b.ry);L.push(m);}return L;};}
/* ---------- a few minutes in cell 1, before they let you go ---------- */
const CELLSAY={gun:'You can sit there until your ears stop ringing. Mine too.',run:'Sit there. Think about them.',cop:'Don\u2019t talk to me. I\u2019m icing my jaw.',steal:'Comfy? It\u2019s nicer than their driveway.',fight:'Cool off. There\u2019s nobody in there to hit.',drive:'No steering wheel in there. I checked.',noise:'Shh. That\u2019s the whole sentence.',other:'Five minutes. Then the paperwork.'};
{const l0=letGo;letGo=function(){if(G.quick||G.cine)return l0();const u=POLICE,why=G.crime,line=$('toast').textContent,sit=u.at3(6.1,9.95),face=Math.atan2(-u.rx,-u.ry),h0=haddon(),wk=[u.at3(3.2,7.6),u.at3(3.98,9.62)],b={x:wk[0][0],y:wk[0][1],a:0,ph:0,v:0,sp:h0.sp};
  $('toast').className='';h0.off=1;S.x=sit[0];S.y=sit[1];G.inB=u;G.a=face;const cA=u.at3(2.35,11.35),cB=u.at3(5.4,10.0);G.fixCam=[cA[0],1.75,cA[1],cB[0],1.0,cB[1]];G.cam=face;G.jump=1;setTimeout(()=>fade(0),160);
  scene('cell',6.2,(K,T,dt)=>{K.X=[b];if(stride(b,...wk[1],1.5,dt))b.a=turnTo(b.a,Math.atan2(sit[0]-b.x,sit[1]-b.y),dt*6);if(!K.s&&T>1.9){K.s=1;b.say=1;speak({x:b.x,y:b.y,sp:b.sp},CELLSAY[why]||CELLSAY.other,2.8);}b.say=T>1.9&&T<4.4;if(T>5.5&&!K.f){K.f=1;fade(1);}K.dark=1;
    const n=sg(T,2.1,2.6)*(1-sg(T,4.3,5));const cf=fwd({x:sit[0],y:sit[1],a:face},.36),cy=.70+Math.sin(T*1.7)*.006,cx=Math.cos(face)*.06,cz=-Math.sin(face)*.06;const cg=fwd({x:sit[0],y:sit[1],a:face},.30);prop('cuffs',cg[0],cy+.03,cg[1],face,0,0,1.12);return{x:sit[0],y:sit[1],h:0,a:face,v:0,P:mixP(POSE.bench,POSE.cower,n*.12),hl:[cf[0]+cx,cy,cf[1]+cz,1],hr:[cf[0]-cx,cy,cf[1]-cz,1]};},
   ()=>{G.fixCam=null;G.jump=1;h0.off=0;G.crime=why;$('toast').textContent=line;S.x=u.at3(0,1)[0];S.y=u.at3(0,1)[1];setTimeout(l0,60);});
  if(!G.cine){G.fixCam=null;h0.off=0;l0();}};}

/* ---------- nothing gets to hold you ----------
   If a gate shuts on you, or somebody boxes you in, you are eased to the nearest clear spot. */
const LOOSE={t:0,to:null,n:0,c:0};
function clearSpot(r0){const u=roomAt(S.x,S.y);for(let r=r0;r<4;r+=.2)for(let k=0;k<24;k++){const a=G.a+(k&1?-1:1)*(k+1>>1)*TAU/24,x=S.x+Math.sin(a)*r,y=S.y+Math.cos(a)*r;if(inMap(x,y)&&roomAt(x,y)===u&&(u||!shutNear(x,y))&&free(x,y)&&!wet(groundAt(x,y))&&crowd.concat(crew,NPCS,DARRYL.on?[DARRYL]:[]).every(m=>m.hid||m.off||hyp(m.x-x,m.y-y)>.6))return[x,y];}return null;}
function unstick(dt){const L=LOOSE;if(mode!=='play'||G.cine||G.car||G.swim||panel||G.sit||G.jz>0||G.over){L.to=null;L.n=0;return;}
 if(L.to){const d=hyp(L.to[0]-S.x,L.to[1]-S.y),v=Math.min(d,dt*3.2);if(d>.02){S.x+=(L.to[0]-S.x)/d*v;S.y+=(L.to[1]-S.y)/d*v;}if(d-v<=.02)L.to=null;return;}
 if((L.t-=dt)>0)return;L.t=.15;let held=!freeFoot(S.x,S.y);if(!held){held=true;for(let k=0;k<16&&held;k++)if(freeP(S.x+Math.sin(k*TAU/16)*.09,S.y+Math.cos(k*TAU/16)*.09))held=false;}
 if(!held){L.n=0;return;}if(++L.n<3)return;L.n=0;const p=clearSpot(freeFoot(S.x,S.y)?.6:.2);if(p)L.to=p;else[S.x,S.y]=near(S.x,S.y,0,null,0);L.c++;}
{const u0=update;update=function(dt){u0(dt);unstick(dt);};}
