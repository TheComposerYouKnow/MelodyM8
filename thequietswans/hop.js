/* The Quiet Swans - jump on a bike, the way you can jump on a car: come down on the seat and go. And the brown sign on the way in from the south, with somewhere to stand and look at it. */
const HOPK=c=>c&&(c.k==='bike'||c.k==='moto')&&!(c.wat&&c.wat.gone)&&!c.cooked&&!(c.drv&&c.drv.kid),bikesBy=(x,y,r)=>[...new Set(around(x,y,r+2).filter(e=>e.car).concat(loose,traffic))].filter(c=>HOPK(c)&&hyp(c.x-x,c.y-y)<r&&Math.abs(c.v||0)<11);
/* how far you are from the length of the bike, not from its middle */
const bikeGap=(c,x,y)=>{const[u,z]=inCarXZ(c,x,y);return hyp(u,z-clamp(z,-.7,.7));},hopFor=(x,y,r)=>{let b=null,bd=r;for(const c of bikesBy(x,y,r+1.2)){const d=bikeGap(c,x,y);if(d<bd){bd=d;b=c;}}return b;};
const HOPOFF=['Oi! I was *using* that!','Where did YOU come from?','You *landed* on me!','That\u2019s my BIKE!'];
function hopTo(c){const x0=S.x,y0=S.y,h0=G.jz,a0=G.a,lay0=c.lay||0,v0=Math.abs(c.v||0);G.jz=G.jv=0;G.sp=0;G.gest=null;S.gun='';gunHud();
 if(c.drv){const s=Math.sin(c.a),k=Math.cos(c.a),sd=(x0-c.x)*k-(y0-c.y)*s>=0?1:-1,m=unseat(c,-k*sd,s*sd,3.4);if(m){m.robbed=c;m.flee=Math.random()<.4;speak(m,fresh(HOPOFF),2.2);}c.hot=1;S.stolen=(S.stolen||0)+1;heat(c.k==='moto'?1:.5,'The rider is ringing the police.');G.shake=Math.max(G.shake,.16);noise(0,.12,.25,500,1);}
 else{const i=traffic.indexOf(c);if(i>=0){traffic.splice(i,1);layDown(c,0);}c.v=0;}
 const on=()=>{c.lay=0;hopOn(c);if(v0>1&&G.car===c)c.v=v0*.75;S.bhop=(S.bhop||0)+1;};if(G.quick)return on();
 let th=0;scene('bikehop',.46,(K,T)=>{const u=sg(T,0,.24),d=band(T,.2,.27,.29,.44);c.lay=lay0*(1-u);const R=riderPose({...c,ln:0,v:0,drv:0},HERO);if(!th&&T>.22){th=1;noise(0,.09,.3,150,1);noise(.02,.08,.14,900,1);G.shake=Math.max(G.shake,.12);}const P=mixP(PZ({0:POSE.stand[0]-.06,4:-.75,5:-.75,6:1.0,7:1.0,8:.22}),R.P,u);P[1]+=.18*d;return{...R,x:L2(x0,R.x,u),y:L2(y0,R.y,u),h:L2(h0,R.h,u)+Math.sin(u*Math.PI)*.12-.07*d,a:arc(a0,c.a,u),P,v:0};},on);}
{const hopOK=()=>!G.car&&!G.cine&&!G.swim&&!G.inB&&!G.trn&&!G.carry&&!G.golf&&!panel&&mode==='play';
 const f0=freeP;freeP=(x,y)=>f0(x,y)||hopOK()&&G.jz>.25&&!!hopFor(x,y,1.8)&&airFree(x,y);
 const s0=stepJump;stepJump=function(dt){if(G.jz>.25&&hopOK()&&!G.onc){const c=hopFor(S.x,S.y,1.5);if(c){const d=bikeGap(c,S.x,S.y),dx=c.x-S.x,dy=c.y-S.y,q=hyp(dx,dy)||1,ahead=(Math.sin(G.a)*dx+Math.cos(G.a)*dy)/q;
    if(d<.55&&(G.jv<=1||G.jz>.6)&&(ahead>-.2||d<.35))return hopTo(c);if(ahead>.3){const v=Math.min(q,2.6*dt),x=S.x+dx/q*v,y=S.y+dy/q*v;if(freeP(x,y)){S.x=x;S.y=y;}}}}s0(dt);};}
/* ---------- the brown sign ---------- */
const WELC={x:845.5,y:2751,a:.10};
{const c=Math.cos(WELC.a),s=Math.sin(WELC.a);
 for(let i=trees.length;i--;)if(hyp(trees[i].x-WELC.x,trees[i].y-WELC.y-1)<4.5){const q=trees[i],g=treeGrid.get(gk(q.x,q.y));setS(q.x,q.y,0);trees.splice(i,1);if(g&&g.includes(q))g.splice(g.indexOf(q),1);}// what's planted in front of it
 for(const[u,f,z]of[[-2.9,1.3,1.75],[-1.15,1.5,1.5],[.6,1.4,1.65],[2.6,.9,2.1]]){const q={k:'bush',x:WELC.x+u*c+f*s,y:WELC.y-u*s+f*c,s:z,a:u*2.1},k=gk(q.x,q.y);trees.push(q);(treeGrid.get(k)||treeGrid.set(k,[]).get(k)).push(q);}
 for(const u of[-.7,.7]){const x=WELC.x+u*c,y=WELC.y-u*s;if(inMap(x,y)&&!solid[idx(x,y)])solid[idx(x,y)]=1;}}
SIGHTS.push(['The Welcome to Swan Hill sign',WELC.x,WELC.y+OY,9,'Brown, with cream scrolls. It has been saying welcome all night, to nobody, in case.']);
