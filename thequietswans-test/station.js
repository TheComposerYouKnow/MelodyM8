/* The Quiet Swans - Swan Hill Station's car park, canopy and waiting room, and the studio at 99.1 Smart FM. Laid out from photos.
   s runs along Curlewis Street from the top of the car park, v runs away from the street. */
const LOTU=[.198,.980],LOTV=[.980,-.198],LOT0=[850.6,1304-OY],lotAt=(s,v)=>[LOT0[0]+LOTU[0]*s+LOTV[0]*v,LOT0[1]+LOTU[1]*s+LOTV[1]*v],lotSV=(x,y)=>{const a=x-LOT0[0],b=y-LOT0[1];return[a*LOTU[0]+b*LOTU[1],a*LOTV[0]+b*LOTV[1]];};
const LOTB=[],LOTP={boll:[],lamp:[33.2,15.2],tree:[21.5,15.3],post:[],sign:[8.2,1.7],psign:[34.4,1.5],bus:[29.5,28.6],seat:[[24,30.6],[34,30.4]]};
// the long roof beside the station, open underneath
const CANOPY=[[[885.4,1269.3],[890.6,1269.0],[893.2,1293.0],[888.4,1293.5]],[[898.2,1276.6],[902.8,1276.2],[904.6,1289.4],[899.6,1290.0]]];
{const r=rng(1890),L=[T.LOT,T.PARK,T.BUSH,T.DIRT,T.YARD,T.PAVE],fill=(s0,s1,v0,v1,t,on)=>{for(let s=s0;s<=s1;s+=.4)for(let v=v0;v<=v1;v+=.4){const p=lotAt(s,v);if(inMap(...p)&&!occ[idx(...p)]&&(!on||on.includes(groundAt(...p))))ground[idx(...p)]=t;}},a1=Math.atan2(LOTV[0],LOTV[1]);
 for(let s=1;s<=44;s+=2.6)for(const v of[2.6,7,11,15.4,19,23,27,30]){const p=lotAt(s,v);clearFor(p[0],p[1],2.6);}
 // the lane by the street, the way in at the bottom, and the wide part below the station
 fill(-1.5,45,2.8,13.6,T.ROAD,L);fill(-1.5,3.6,11,17.6,T.ROAD,L);fill(35.2,45,-7,3,T.ROAD,[...L,T.PATH]);fill(3,45,16.6,28,T.ROAD,L);fill(33.8,45,13,17,T.ROAD,L);fill(17,45,28,32.4,T.PATH,L);
 // grass along the street, and the island with the path through it to the crossing
 fill(3.6,34.4,.9,2.7,T.PARK);fill(4.4,33.4,-3.4,-1.5,T.PARK,[T.PATH]);fill(4.2,33.6,13.7,16.7,T.PARK);fill(12.4,14.9,13.2,17.2,T.PATH);
 for(const c of CANOPY){const xs=c.map(q=>q[0]),ys=c.map(q=>q[1]);for(let y=Math.min(...ys);y<Math.max(...ys);y+=.5)for(let x=Math.min(...xs);x<Math.max(...xs);x+=.5)if(within(c,x,y)&&!occ[idx(x,y)]){ground[idx(x,y)]=T.PATH;setS(x,y,0);}}
 // nose in to the island, and nose out along the far side
 for(const s of[4.6,7.3,10.2])LOTB.push([...lotAt(s,11.1),a1,s>5?1:0]);for(let k=0;k<7;k++)LOTB.push([...lotAt(16.7+k*2.55,11.1),a1,0]);for(let k=0;k<8;k++)LOTB.push([...lotAt(24.3+k*2.55,25.2),a1+Math.PI,0]);
 for(const q of LOTB){BAYS.push([q[0]*10,q[1]*10,q[2]*1000]);const h=lotSV(q[0],q[1]);if(h[1]<14)LOTP.boll.push([h[0],14.1]);if(q[3]||r()>.66)continue;const k=['sedan','hatch','ute','wagon','sedan','estate','ute','cute'][r()*8|0],c={car:1,x:q[0]+(r()-.5)*.25,y:q[1]+(r()-.5)*.25,a:q[2]+(r()<.15?Math.PI:0),k,c:r()<.55?pick(['#e6e8e8','#c9cdd0','#aeb4b8']):CARC[r()*CARC.length|0],v:0,name:NAMEC[k],use:'drive'};parked.push(add(c));carCells(c,2);}
 LOTP.boll.push([32.9,13.9],[33.3,16.3]);for(const q of[...LOTP.boll,LOTP.lamp,LOTP.tree,LOTP.bus])setS(...lotAt(...q),1);
 for(const c of CANOPY)for(const[i,j]of[[0,3],[1,2]])for(let k=0;k<5;k++){const u=.06+k*.22,x=c[i][0]+(c[j][0]-c[i][0])*u,y=c[i][1]+(c[j][1]-c[i][1])*u,m=[(c[0][0]+c[2][0])/2,(c[0][1]+c[2][1])/2],d=hyp(m[0]-x,m[1]-y),q=[x+(m[0]-x)/d*.35,y+(m[1]-y)/d*.35];if(occ[idx(...q)])continue;LOTP.post.push(q);setS(...q,1);}
 for(const q of LOTP.seat)for(const e of[-.7,0,.7])setS(...lotAt(q[0]+e,q[1]),1);
 // a crate was sitting where the cars come out
 for(const e of ents.filter(e=>e.k==='crate')){const[s,v]=lotSV(e.x,e.y);if(s>-14&&s<46&&v>-9&&v<33){const g=grid.get(gk(e.x,e.y));if(g&&g.includes(e))g.splice(g.indexOf(e),1);setS(e.x,e.y,0);[e.x,e.y]=[901.4,1288.2];const k=gk(e.x,e.y);(grid.get(k)||grid.set(k,[]).get(k)).push(e);}}}
/* ---------- in front of the RSL and Vinnies: brick paving, a garden bed with the flagpole, and four bins on the kerb ---------- */
const BINS4=[];{const V=occupied.find(b=>b.n==='Vinnies'),R=occupied.find(b=>b.n==='Swan Hill RSL'),P=(e,d,o)=>[e.a[0]+e.ux*(e.L-d)+e.nx*o,e.a[1]+e.uy*(e.L-d)+e.ny*o];
 for(const b of[V,R])if(b)for(let d=0;d<=b.e.L;d+=.4)for(let o=.3;o<2.5;o+=.4){const i=idx(...P(b.e,d,o));if(ground[i]===T.PATH)ground[i]=T.PAVE;}
 if(R)for(let d=-1;d<=5;d+=.4)for(let o=.3;o<4;o+=.4){const i=idx(...P(R.e,d,o));if(ground[i]===T.ROAD&&!occ[i])ground[i]=T.PATH;}
 if(V)for(let i=0;i<4;i++){const p=P(V.e,.95+i*.8,2.6);BINS4.push(p);setS(...P(V.e,.95+i*.8,2.95),1);}if(R)for(let d=.1;d<=2.4;d+=.45)setS(...P(R.e,d,2.75),1);}
/* ---------- the platform, and the sliding door onto it ----------
   It runs from the north fence, along the back of the station, to the end of the long roof. EDGE is the side the train stops at. */
const STN_=BY.station,railX=y=>{const p=RL.p;for(let i=0;i+1<p.length;i++)if(y>=p[i][1]&&y<p[i+1][1])return p[i][0]+(p[i+1][0]-p[i][0])*(y-p[i][1])/(p[i+1][1]-p[i][1]);return 900;},EDGE=y=>railX(y)-1.85,PLY=[1210,1290.5],
 // the side away from the train: the fence, then the station wall, then the shed and the roof
 PLX=y=>y<1244?886.7+(y-1210)*.1324:y<1269?896.1:y<1276?895.6:898.4+(y-1276)*.11,
 PLAT=STN_&&(()=>{const o=STN_.at3(3.25,14.4);return{r:3.25,in:STN_.at3(3.25,STN_.D-1),door:STN_.at3(3.25,STN_.D-.16),wall:o,out:STN_.at3(3.25,16.1),edge:STN_.at3(3.25,14.75)};})();
for(let y=PLY[0];y<PLY[1];y+=.4)for(let x=PLX(y)+(y<1244?.7:.2);x<EDGE(y);x+=.4){const i=idx(x,y);if(occ[i]||LOTP.post.some(p=>hyp(p[0]-x,p[1]-y)<.8))continue;ground[i]=T.PAVE;setS(x,y,0);}
/* paving the platform took bites out of the fence beside it, so put the fence back, corner to corner */
for(let y=PLY[0],l=null;y<1239.8;y+=.2){const x=PLX(y)+.02,k=Math.floor(x);if(occ[idx(x,y)]){l=null;continue;}setS(x,y,1);if(l!==null&&l!==k)setS(l+.5,y,1);l=k;}
const PSIGN=[1220,1234,1282].map(y=>[y>1270?EDGE(y)-2.6:PLX(y)+1.1,y]);for(const q of PSIGN)setS(...q,1);
const PBENCH=[[1216,.9],[1228,.9],[1239,.9],[1249.2,1.6],[1263.2,2.5]].map(([y,o])=>[PLX(y)+o,y]);for(const[x,y]of PBENCH)for(const e of[-.6,0,.6])setS(x,y+e,1);
/* the seats, on the platform and out the front: sit or sleep on them like any other bench */
const SEATS9=[...PBENCH.map(([x,y])=>({bench:1,x,y,a:Math.PI/2+.13,top:.54,fz:.95})),...LOTP.seat.map(s=>{const p=lotAt(...s);return{bench:1,x:p[0],y:p[1],a:Math.atan2(-LOTV[0],-LOTV[1]),top:.505,fz:.95};})];
{const l0=lifeNear;lifeNear=function(t){l0(t);if(G.car||G.inB||Math.abs(S.x-895)>90||Math.abs(S.y-1250)>90)return;for(const b of SEATS9)t({x:b.x,y:b.y,name:'Bench',R:2.1,life:()=>G.quick?rest():restMenu(b)},2.1,.5);};}
/* the staff at the ticket window look through it, not at the front door */
if(STN_)STN_.face=Math.atan2(-STN_.rx,-STN_.ry);
/* you walk through the door like you would any other: the glass slides, and there is the train */
G.slide=0;G.slideTo=0;function platform(out){if(G.cine||G.plat)return;const b=STN_,A=out?PLAT.in:PLAT.out,Z=out?PLAT.out:PLAT.in,a=out?Math.atan2(-b.nx,-b.ny):Math.atan2(b.nx,b.ny),me={x:S.x,y:S.y,a:G.a,ph:0,v:0},way=[A,Z],end=()=>{[S.x,S.y]=free(...Z)?Z:near(...Z,0,null,0);G.a=a;G.sp=0;G.plat=0;G.slideTo=0;noise(.1,.6,.05,600,.6);};
 G.plat=1;S.gun='';gunHud();G.slideTo=1;noise(0,.7,.07,700,.6);tone1(880,.05,.12,.03,'sine');if(G.quick)return end();
 scene('plat',7,(K,T,dt)=>{G.slideTo=1;if(T>.25&&way.length){if(stride(me,...way[0],1.75,dt))way.shift();}else me.v=0;if(!way.length)K.t=99;const w=clamp(((me.x-A[0])*(Z[0]-A[0])+(me.y-A[1])*(Z[1]-A[1]))/((Z[0]-A[0])**2+(Z[1]-A[1])**2),0,1),c=arc(G.cam,a+(out&&w>.8?-.95:0),1);G.cam=G.cam+(c-G.cam)*Math.min(1,dt*(out&&w>.8?2.2:4));G.inB=(out?w<.3:w>.7)?b:null;S.x=me.x;S.y=me.y;return{...me,h:0};},end);}
/* ---------- the machines ---------- */
const vend=(n,p,k,L)=>()=>{if(S.money<p)return toast(`$${p}. You have $${S.money}. The machine doesn\u2019t do credit, or eye contact.`);const m=STN_.at3(-STN_.w/2+.3,n==='Drinks'?3.35:4.55);gesture('knock',[m[0],1.2,m[1]]);S.money-=p;sfx('coin');noise(.45,.12,.25,220,1.4);noise(.62,.08,.2,500,1);setTimeout(()=>{gesture('pick',[m[0],.35,m[1]]);S.nerve=Math.min(100,S.nerve+k);G.hand=n==='Drinks'?'bottle2':'parcel';hud();save();toast(fresh(L));},700);};
const VDR=vend('Drinks',3,14,['Cold, and only slightly dented.','A lemon squash. It fizzes right up your nose.','You press water and get orange. Fine. *Orange*.']),VSN=vend('Snacks',3,16,['The chips drop on the second shove.','A chocolate bar from about 2019. Still good.','It gives you two. You look around, and say nothing.']);
/* ---------- Smart FM ---------- */
const SMART=occupied.find(b=>b.n==='Smart FM');let onAir=0;
const smartNow=()=>{if(!RAD.ix)return null;const it=upTo(chan(1),RT());return it.kind==='song'?RAD.ix.song[it.k]:null;};
{const l0=lifeNear;lifeNear=function(t){l0(t);if(G.car||!STN_)return;const b=STN_;if(G.inB===b){t({x:PLAT.in[0],y:PLAT.in[1],name:'Out to the platform',life:()=>platform(1)},2,1);const a=b.at3(-b.w/2+1.15,3.35),c=b.at3(-b.w/2+1.15,4.55);t({x:a[0],y:a[1],name:'Drinks machine ($3)',life:VDR},1.5,.8);t({x:c[0],y:c[1],name:'Snack machine ($3)',life:VSN},1.5,.8);}
  else if(!G.inB&&hyp(S.x-PLAT.edge[0],S.y-PLAT.edge[1])<3)t({x:PLAT.edge[0],y:PLAT.edge[1],name:isShut(b)?'Waiting room (locked)':'Waiting room',life:()=>isShut(b)?toast('The platform door is locked till morning.'):platform(0)},2.6,1);};
 const s0=shopTopics;shopTopics=function(m){const b=m.home;if(b===STN_)return[{q:'When\u2019s the next train?',a:()=>`The ${nextTrain()}, to Melbourne. It goes from right out there. You\u2019d have to try to miss it.`},{q:'One ticket, please.',a:()=>S.end?'Where to? ...You don\u2019t look like you\u2019re in a hurry any more.':'You only just got *off*. Have a look around first. Have a pie.'},{q:'Who took the old photos?',a:'Before my time, and before the *frames*. That footbridge is gone. The hat in the second one is still in lost property.'},{q:'What\u2019s in lost property?',a:()=>pick(['One crutch. Which means somebody got off this train *cured*.','Nine umbrellas. It hasn\u2019t rained since the ninth.','A trombone. He knows. He says we can keep it.'])}];
  if(b===SMART)return[{q:'What\u2019s this one?',a:()=>{const o=smartNow();return o?`\u201C${o.t}\u201D, by ${o.by}. Good, isn\u2019t it? I pressed the button myself.`:'That\u2019s us talking. Well, me. It\u2019s recorded, or I\u2019d be in *trouble* right now.';}},{q:'Can you play me something?',a:()=>{const c=RAD.ix&&chan(1);if(!c||!c.deck)return'The computer\u2019s thinking about it.';if(!c.deck.length)c.deck=shuffled(c.all||Object.keys(RAD.ix.song).filter(k=>RAD.ix.song[k].st===c.k));const k=pick(c.deck);c.deck.splice(c.deck.indexOf(k),1);c.deck.push(k);return`I\u2019ll line up \u201C${RAD.ix.song[k].t}\u201D. Not next, but soon. Community radio has a *system*.`;}},
   {q:'Can I say hello to the town?',if:()=>S.airD!==S.day,a:'Two seconds. Lean in. Don\u2019t swear, don\u2019t *breathe* on it.',do:()=>{S.airD=S.day;S.nerve=Math.min(100,S.nerve+20);onAir=9;setTimeout(()=>{if(G.inB===SMART)speak({x:S.x,y:S.y,sp:HERO},pick(['...Hello, Swan Hill. It\u2019s me. From the *footpath*.','Hello. I like your river.','Is this on? ...Is this *on*?']),3.4);sfx('good');toast('You were on the radio. Somebody, somewhere, turned it up.');},1500);}},{q:'Who runs this place?',a:'Volunteers. All of us.'}];
  return s0(m);};
 // the station plays through the speakers while you\u2019re in there, and your own choice of station comes back when you leave
 const d0=stepDrive;stepDrive=function(dt){d0(dt);G.slide+=clamp((G.slideTo||0)-G.slide,-dt*1.9,dt*1.9);onAir=Math.max(0,onAir-dt);const inn=!!SMART&&G.inB===SMART&&!G.car;if(inn&&!G.studio&&AC&&RAD.ix){radBus();G.studio={i:RAD.i};tune(1,1);S.radio=G.studio.i;}else if(!inn&&G.studio){RAD.i=G.studio.i;S.radio=RAD.i;G.studio=null;}};}
