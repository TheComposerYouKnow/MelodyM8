/* The Quiet Swans - school grounds and the cemetery: what stands where, what is solid, and the ground under it. schools3d.js draws it.
   Swan Hill College's front is laid out from photos taken from across Stradbroke Avenue; the others from the schools' own photos, and the map. */
const SQT=new Map(),SCF=[]; // things to draw, by the building they are drawn with
{const own=(x,y)=>{let b=null,bd=1e9;for(const f of BLD){if(Math.abs(f.x-x)>60||Math.abs(f.y-y)>60)continue;const d=hyp(f.x-x,f.y-y);if(d<bd){bd=d;b=f;}}return b;};
 const it=(t,x,y,a=0,o={})=>{const f=own(x,y);if(!f)return;(SQT.get(f.n)||SQT.set(f.n,[]).get(f.n)).push({t,x,y,a,...o});};
 const at=(x,y,a,u,v)=>[x+Math.cos(a)*u-Math.sin(a)*v,y+Math.sin(a)*u+Math.cos(a)*v];
 const rect=(x,y,a,hu,hv,v=1)=>{for(let i=-hu;i<=hu+.01;i+=Math.max(.2,Math.min(.45,hu)))for(let j=-hv;j<=hv+.01;j+=Math.max(.2,Math.min(.45,hv)))setS(...at(x,y,a,i,j),v);};
 const line=(p,q,v)=>{const l=hyp(q[0]-p[0],q[1]-p[1]);for(let s=0;s<=l;s+=.3)setS(p[0]+(q[0]-p[0])*s/l,p[1]+(q[1]-p[1])*s/l,v);};
 const lay=(poly,t,on)=>{const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);for(let y=Math.floor(Math.min(...ys));y<=Math.max(...ys);y++)for(let x=Math.floor(Math.min(...xs));x<=Math.max(...xs);x++)if(inMap(x,y)&&within(poly,x+.5,y+.5)&&!occ[idx(x,y)]&&(!on||on.includes(ground[idx(x,y)])))ground[idx(x,y)]=t;};
 const box=(x,y,a,hu,hv)=>[[-hu,-hv],[hu,-hv],[hu,hv],[-hu,hv]].map(q=>at(x,y,a,...q)),LOTS=[T.LOT,T.PARK,T.BUSH,T.DIRT,T.YARD,T.PAVE,T.SAND,T.OVAL,T.PADDOCK];
 const lawn=(p)=>lay(p,T.PARK,LOTS),pav=p=>lay(p,T.PATH,LOTS),tar=p=>lay(p,T.YARD,LOTS);
 // kinds of thing: what it is, how much ground it covers
 const E={picnic:(x,y,a,o)=>{rect(x,y,a,.95,.75);it('picnic',x,y,a,o);},bench:(x,y,a,o)=>{rect(x,y,a,.9,.2);it('bench',x,y,a,o);},planter:(x,y,a,o)=>{rect(x,y,a,o.w/2||1.2,.45);it('planter',x,y,a,o);},
  tree:(k,x,y,s=1,ang)=>{if(!inMap(x,y)||isS(x,y))return;setS(x,y,1);const t={k,x,y,s,a:ang??((x*13.7+y*7.1)%6.28)};trees.push(t);const g=gk(x,y);(treeGrid.get(g)||treeGrid.set(g,[]).get(g)).push(t);},
  fence:(pts,o={})=>{const v=(o.h||1.05)<1.25?4:5;for(let i=0;i+1<pts.length;i++){const p=pts[i],q=pts[i+1];line(p,q,v);const n=Math.max(1,Math.ceil(hyp(q[0]-p[0],q[1]-p[1])/24));for(let k=0;k<n;k++){const L=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],a=L(k/n),b=L((k+1)/n);it('fence',(a[0]+b[0])/2,(a[1]+b[1])/2,0,{p:a,q:b,h:o.h||1.05,k:o.k||'wire',c:o.c||'#cfc6a6'});}}},
  sail:(P,c,o={})=>{const x=P.reduce((s,p)=>s+p[0],0)/P.length,y=P.reduce((s,p)=>s+p[1],0)/P.length;if(!o.bare)for(const p of P)setS(p[0],p[1],1);it('sail',x,y,0,{P,c,pole:o.pole||'#3a3d42',bare:o.bare,pad:o.pad});},
  sign:(x,y,a,o)=>{for(const s of[-1,1])setS(...at(x,y,a,s*o.w*.36,0),1);it('sign',x,y,a,o);},
  walk:(p,q,w,o={})=>{const l=hyp(q[0]-p[0],q[1]-p[1]),a=Math.atan2(q[1]-p[1],q[0]-p[0]),n=Math.max(1,Math.round(l/3.4));for(let i=0;i<=n;i++)for(const s of o.one?[1]:[-1,1])setS(...at(p[0],p[1],a,i*l/n,s*(w/2-.12)),1);it('walk',(p[0]+q[0])/2,(p[1]+q[1])/2,a,{l,w,n,...o});},
  play:(x,y,a,o={})=>{clearFor(x,y,6.5);lay(box(x,y,a,6.2,4.6),T.DIRT,LOTS);for(const q of[[-3,-1],[-3,1],[-1,-1],[-1,1],[1.4,-1],[1.4,1],[3.2,-1],[3.2,1],[5,0]])setS(...at(x,y,a,...q),1);rect(...at(x,y,a,-4.6,0),a,.3,.4);it('play',x,y,a,o);},
  swing:(x,y,a,o={})=>{lay(box(x,y,a,3.6,2.6),T.DIRT,LOTS);for(const u of[-2.8,2.8])for(const v of[-1,1])setS(...at(x,y,a,u,v),1);it('swing',x,y,a,o);},
  court:(x,y,a,o={})=>{const w=o.w||26,d=o.d||14;if(!o.in)clearFor(x,y,Math.max(w,d)/2+1);tar(box(x,y,a,w/2+1,d/2+1));for(const s of[-1,1])setS(...at(x,y,a,s*(w/2+.3),0),1);it('court',x,y,a,{w,d,...o});},
  pole:(x,y,a,o={})=>{setS(x,y,1);it('pole',x,y,a,o);},cyp:(x,y,o={})=>{rect(x,y,0,.5,.5);it('cyp',x,y,0,o);},gaz:(x,y,a,o={})=>{clearFor(x,y,4.5);for(let i=0;i<8;i++){const q=i*Math.PI/4+.39;if(i!==1)for(let k=-1;k<=1;k++)setS(x+Math.sin(q+k*.2)*2.5,y+Math.cos(q+k*.2)*2.5,i===2?0:4);}it('gaz',x,y,a,o);},
  hedge:(p,q,o={})=>{line(p,q,1);it('hedge',(p[0]+q[0])/2,(p[1]+q[1])/2,Math.atan2(q[1]-p[1],q[0]-p[0]),{l:hyp(q[0]-p[0],q[1]-p[1]),h:o.h||1.3,k:o.k});},
  bed:(x,y,a,o)=>{rect(x,y,a,o.w/2,o.d/2);it('bed',x,y,a,o);},raw:(t,x,y,a,hu,hv,o={})=>{if(hu)rect(x,y,a,hu,hv,o.v||1);it(t,x,y,a,o);}};
 SCF.push(E,at,rect,line,lay,box,it);
 const edge=(y,x0,dir)=>{for(let x=x0;Math.abs(x-x0)<40;x+=dir*.5){const g=groundAt(x,y);if(g!==T.ROAD&&g!==T.LINE&&g!==T.PATH)return x;}return x0;},say=[];

 /* ---------- Swan Hill College, Stradbroke Avenue ---------- */
 {for(const[x,y,r]of[[74,572,17],[70,592,13],[92,592,9],[57,570,8],[56,584,7],[57,600,9],[57,614,7],[99,597,9]])clearFor(x,y,r);
  const K=y=>edge(y,46,1)+.9,run=(y0,y1)=>{const P=[];for(let y=y0;y<y1;y+=3)P.push([K(y),y]);P.push([K(y1),y1]);return P;};
  lawn([[K(561),561],[99,561.5],[100,586],[92,588],[K(584.5)+4,583.5],[K(582)+.6,582]]);tar([[K(583),583.4],[70,585.5],[92,588.6],[100,587],[106,590.5],[106,611],[93.5,609],[90,599],[78,598.5],[77,606],[K(606),606],[K(588),588.6]]);
  E.fence(run(526,583.2));E.fence(run(589.6,634));
  // the gate stands open across the drive
  E.raw('gate',K(589.6)+.2,589.6,0,1.9,.05,{v:4,w:3.8,h:1.05});
  E.sign(K(576)+1.5,576,Math.PI/2,{w:4.4,k:'col',out:-1});
  E.tree('street',72,568,2.1,1);E.tree('street',79.5,572,1.8,2.2);E.tree('street',84,569.5,1.45,4);E.tree('gum',K(600)+1.6,613.5,1.15,.7);E.tree('jaca',K(545)+1.6,546,1.05);E.tree('street',K(536)+1.8,536,1.1);
  E.picnic(67,575,.1,{c:'#d8cda6'});E.picnic(88,583,-.2,{c:'#d8cda6'});E.picnic(73.5,581,.3,{c:'#d8cda6'});
  E.raw('gymset',91,572.5,.04,0,0,{w:9,d:6.4});for(const q of[[-4.5,-3.2,4.5,-3.2],[-4.5,3.2,-1,3.2],[1.6,3.2,4.5,3.2],[-4.5,-3.2,-4.5,3.2],[4.5,-3.2,4.5,3.2]])line(at(91,572.5,.04,q[0],q[1]),at(91,572.5,.04,q[2],q[3]),4);for(const q of[[-2.6,-1.4],[-1,-1.4],[1.4,-1.2],[2.8,-1.2],[0,1],[-2.8,1.2]])setS(...at(91,572.5,.04,...q),1);
  // the covered walk along the fence, on dark red posts
  E.walk([59.3,589.2],[55.6,610.2],3.5,{c:'#7a2f26',r:'#aeb3b2',h:2.55,flat:1});
  [['#e0b63a',0],['#3f7fb0',1],['#4f9a5c',0],['#b8433a',1],['#e07b3a',0]].forEach(([c,b],i)=>E.planter(66.4+i*2.75,591.3+i*.32,.115,{w:2.4,c,b}));
  E.sail([[63.5,592.8],[75.5,590],[73,598.6]],'#c8402f',{pole:'#17181a',h:[4.7,5.6,4.4]});E.sail([[75.5,590],[86,595.6],[74.6,599.6]],'#3a4048',{pole:'#17181a'});
  E.sail([[89,590],[98.5,588.8],[99.4,597.4],[91,598]],'#a4583f',{pole:'#d9cba4'});E.sail([[99,589],[106,592],[105,600],[99,598.6]],'#c98a92',{pole:'#d9cba4'});E.sail([[95,600.5],[103.4,601.5],[102.6,609.4],[95,608.4]],'#e6dcc2',{pole:'#d9cba4'});
  E.raw('container',72.5,601.8,.1,3.1,1.25);E.raw('seats',97,594,.1,1.4,1.4);E.bench(86,590.4,.12,{});
  E.raw('chev',K(585)-2.6,588.9,0,.12,.12);for(const s of[-1,1])for(const q of[-1,1]){const x=q<0?edge(585.5+s*2.1,46,1)-3.2:edge(585.5+s*2.1,49,-1)+3.2;E.raw('bollard',x,585.5+s*2.1,0,.15,.15);}
  {const h=y=>3.02+(561.6-y)*.1;it('rooft',80,552,0,{L:[['ac',70,551,h(551)],['whirl',66,554.5,h(554.5)],['whirl',75.4,556,h(556)],['ac',79,549,h(549)],['whirl',84,554,h(554)],['ac',87.6,551.5,h(551.5)],['flue',92.5,555,h(555)],['chim',117.6,618,8.7]]});}
  // a grass verge along here, not a footpath
  for(let y=522;y<583;y++)for(let x=46;x<76;x++)if(inMap(x,y)&&ground[idx(x,y)]===T.PATH)ground[idx(x,y)]=T.PARK;
  it('ramp',80,561.6,0,{});rect(76,563.3,.027,8.5,.05,4);
  E.court(214,470,.12,{w:24,d:13,c:'#3f7f6a',c2:'#a5533f'});}

 /* ---------- Swan Hill North Primary, Chapman Street ---------- */
 {for(const[x,y,r]of[[-433,310,14],[-455,312,13],[-410,315,13],[-395,300,8]])clearFor(x,y,r);
  lawn([[-470,297.8],[-398,305],[-396,329],[-400,331],[-470,322]]);pav([[-436,300],[-430.4,300],[-430.4,333],[-436,333]]);pav([[-466,303.5],[-404,309.6],[-404,311.6],[-466,305.5]]);pav([[-425,302],[-420,302.4],[-407,313.5],[-409,315]]);
  E.cyp(-442.4,304.2,{h:7});E.cyp(-438.6,304.6,{h:6.4});E.pole(-440.4,309.4,0,{h:9,arm:1,f:3});E.tree('gum',-420.6,312.6,1.7,2);E.tree('gum',-404,322,1.35,1);E.tree('street',-462,316,1.1);E.tree('street',-398,312,1.15);
  E.gaz(-409,317.6,0,{r:'#a8483c'});E.sail([[-414.4,322.6],[-405.6,322],[-407,328.4]],'#e0a62c',{pole:'#5a6168'});E.sail([[-405.6,322],[-396.8,316],[-396.6,325.4],[-402,329]],'#2b4f9c',{pole:'#5a6168'});E.picnic(-424.6,306.6,.1,{c:'#c98a3a'});E.bench(-445.6,303.2,.06,{});
  E.play(-452,316.6,.05,{c:['#d8482f','#2f6fb0','#e0b63a']});E.sign(-426.4,328,0,{w:3.8,k:'nth',out:1});E.bed(-438.6,300.8,.05,{w:3.6,d:1,f:['#c8402f','#e0b63a']});E.bed(-427.6,301.4,.05,{w:3.6,d:1,f:['#d88aa8','#f1ede4']});
  const Y=x=>{for(let y=345;y>318;y-=.5){const g=groundAt(x,y);if(g!==T.ROAD&&g!==T.LINE&&g!==T.PATH&&y<340)return y-.8;}return 328;},P=(a,b)=>{const L=[];for(let x=a;x<b;x+=4)L.push([x,Y(x)]);L.push([b,Y(b)]);return L;};
  E.fence(P(-470,-437.4),{h:1.2,k:'pool',c:'#3f5a48'});E.fence(P(-429.6,-396),{h:1.2,k:'pool',c:'#3f5a48'});E.court(-425,226,.05,{w:24,d:13,c:'#3d6f9a',c2:'#3f7f6a'});}

 /* ---------- Swan Hill Primary, Gray Street ---------- */
 {for(const[x,y,r]of[[-607,1764,12],[-585,1764,10],[-630,1758,9],[-585,1775,10]])clearFor(x,y,r);
  pav([[-609.4,1776],[-604.6,1776.2],[-604.6,1752],[-609.4,1752]]);pav([[-632,1771],[-596,1773],[-596,1775.4],[-624,1774]]);
  E.raw('board',-601.8,1756.4,.06,1.6,.12,{});E.bed(-601.6,1758,.06,{w:4.4,d:1.4,f:['#7a5aa8','#e0b63a']});E.bench(-612.4,1768,.06,{c:'#4a4038'});E.bench(-601.8,1768.6,.06,{c:'#4a4038'});
  for(const[x,y,s]of[[-616,1764,1.35],[-597.4,1764.6,1.3],[-588,1758,1.1],[-627,1758.4,1.15]])E.tree('street',x,y,s);for(const x of[-609.6,-604.2])E.raw('pot',x,1775,0,.3,.3);
  E.play(-583,1776,1.5,{c:['#2f4fae','#e0b63a','#c8402f']});E.sail([[-589,1769],[-577,1768.4],[-576.6,1783],[-588.4,1783.6]],'#2b4f9c',{pole:'#5a6168'});E.court(-705,1800,0,{w:26,d:14,c:'#3f7f6a',c2:'#2f4f8a'});E.swing(-690,1822,.1,{});
  const Y=x=>{for(let y=1775;y>1735;y-=.5){const g=groundAt(x,y);if(g===T.PATH||g===T.ROAD){return y+1.1;}}return 1752;};const f0=[];for(let x=-660;x<=-611;x+=5)f0.push([x,1752.6+(x+611)*.075]);f0.push([-610.4,1752.6]);E.fence(f0,{h:1.2,k:'pool',c:'#24416b'});E.fence([[-603.4,1753],[-590,1754.2],[-566,1756.4]],{h:1.2,k:'pool',c:'#24416b'});}

 /* ---------- the Specialist School, Yana Street, from its published plan ---------- */
 {const o=[-513.5,2039],a=.066,Q=(u,v)=>at(o[0],o[1],a,u,v);for(const q of[[16,10,20],[-16,9,16],[-26,-10,10],[8,-2,6]])clearFor(...Q(q[0],q[1]),q[2]);
  tar([Q(-1,1),Q(33.5,.2),Q(33.5,21),Q(-1,21)]);tar([Q(-46,-1),Q(-13.4,-1),Q(-13.4,23),Q(-46,23)]);pav([Q(-13.4,-12),Q(-8,-12),Q(-8,21),Q(-13.4,21)]);lawn([Q(-44,-17),Q(-22,-16),Q(-14,-11.6),Q(-13.6,-1.4),Q(-44,-1.4)]);pav([Q(-46,-4.4),Q(-13,-4.4),Q(-13,-1.4),Q(-46,-1.4)]);
  // the roofed sports court
  const c=Q(16.4,10.2);E.court(c[0],c[1],a,{w:27,d:14.6,c:'#3f7f8a',c2:'#b05a3c',in:1});it('shed',c[0],c[1],a,{});for(let i=0;i<6;i++)for(const v of[-9.4,9.4])setS(...at(c[0],c[1],a,-15.4+i*6.16,v),1);
  // the drop-off roof with the name standing on it
  const d=Q(-11.8,14);it('drop',d[0],d[1],a,{});for(const[u,v]of[[-3.2,-4],[-3.2,0],[-3.2,4],[2.6,-4],[2.6,0],[2.6,4]])setS(...at(d[0],d[1],a,u,v),1);
  E.sail([Q(3,-3.4),Q(13,-6.6),Q(14.4,-1.4)],'#e9e0c6',{pole:'#e9ebe8',pad:'#e8c62c'});const s=Q(9.4,-3);E.raw('arc',s[0],s[1],a,0,0);for(let i=-3;i<=3;i++)setS(s[0]+Math.sin(a+Math.PI+i*.32)*1.7,s[1]+Math.cos(a+Math.PI+i*.32)*1.7,1);
  E.sign(...Q(-41,-7),Math.PI/2+a,{w:4.6,k:'spc',out:-1});E.tree('gum',...Q(-30,-9),1.2,1);E.tree('gum',...Q(-20,-8),1,2.6);E.tree('gum',...Q(-37,-12),1.3,4);
  E.play(...Q(0,-38),a,{c:['#e07b3a','#2f6fb0','#e8c62c']});E.sail([Q(-8,-44),Q(3,-44),Q(3,-34),Q(-8,-34)],'#2f5f9c',{pole:'#5a6168'});E.sail([Q(28,-31),Q(37,-30),Q(36.4,-21),Q(27.6,-22)],'#2b5fa8',{pole:'#5a6168'});E.swing(...Q(14,-36),a,{});for(const q of[[-12,-34,1.3],[9,-43,1.4],[22,-36,1.35],[44,-26,1.1]])E.tree('gum',...Q(q[0],q[1]),q[2]);
  E.bed(...Q(-16.6,-3),a,{w:4,d:1,f:['#8f9a6c','#c8a24c']});for(const v of[2,6,10,14,18])it('bay',...Q(-30,v),a,{});
  E.fence([Q(-45,-20),Q(-45,-5)],{h:1.5,k:'pool',c:'#26282c'});}

 /* ---------- St Mary's Primary, Murlong Street ---------- */
 {for(const[x,y,r]of[[-478,-50,12],[-490,-30,10],[-520,-52,9],[-478,-70,9],[-500,10,8]])clearFor(x,y,r);
  lawn([[-486,-82],[-462,-82],[-464,-54.5],[-486,-60]]);lawn([[-488,-42],[-465,-44],[-468,4],[-493,4]]);lay([[-545,-47],[-516,-55],[-505,-50],[-494,-44],[-503,-37.8],[-540,-33.6]],T.PAVE,LOTS);
  E.raw('dais',-522,-43.6,.06,4.6,1.5,{});E.walk([-539,-41.5],[-541,-20],3.4,{c:'#5a6168',r:'#59636b',h:2.8,arch:1});E.walk([-512,-36.8],[-503,-49.4],3,{c:'#e9ebe8',r:'#c3c9ca',h:2.8});
  for(let i=0;i<4;i++)E.raw('screen',-506+i*1.5,-40.6-i*.9,-.55,.6,.05,{i});for(const[x,y,s]of[[-478,-74,1.3],[-470,-62,1.2],[-476,-36,1.4],[-480,-18,1.25],[-472,-8,1.1],[-530,-42,1.05]])E.tree('street',x,y,s);
  E.bed(-483.6,-44.6,.35,{w:5,d:1.4,f:['#c8402f','#f1ede4'],b:1});E.bed(-483,-63.6,.35,{w:4,d:1.4,f:['#c8402f','#f1ede4'],b:1});E.sign(-467.6,-50.4,Math.PI/2+.09,{w:4,k:'smy',out:1});
  E.play(-507,24,.05,{c:['#6ab04c','#2f6fb0','#e0b63a']});E.sail([[-514,18],[-500,18],[-500,30],[-514,30]],'#2b4f9c',{pole:'#5a6168'});E.court(-478,-100,1.5,{w:24,d:13,c:'#3d6f9a',c2:'#a5533f'});E.raw('sandpit',-486,20,0,0,0,{});
  const X=y=>edge(y,-455,-1)-.9,P=(a,b)=>{const L=[];for(let y=a;y<b;y+=4)L.push([X(y),y]);L.push([X(b),b]);return L;};E.fence(P(-96,-51),{h:1.5,k:'pool',c:'#26282c'});E.fence(P(-41.5,24),{h:1.5,k:'pool',c:'#26282c'});}

 /* ---------- St Mary MacKillop, McCrae Street ---------- */
 {const b=occupied.find(q=>q.n==='St Mary MacKillop College');for(const[r,f]of[[0,-6],[8,-5],[-8,-5]])clearFor(...b.at3(r,f),6);const a=Math.atan2(-b.ry,-b.rx),bd=(r,f,o)=>E.bed(...b.at3(r,f),a,o);
  pav([b.at3(-2.6,0),b.at3(2.6,0),b.at3(2.6,-14),b.at3(-2.6,-14)]);it('porch',...b.at3(0,-1.6),a,{});for(const r of[-4.2,4.2])setS(...b.at3(r,-3),1);for(let r=-10.5;r<=-5.4;r+=.4)setS(...b.at3(r,-1),1);
  bd(-7,-4.4,{w:6,d:1.7,f:['#6a62c8','#8f88dc'],s:1});bd(7,-4.4,{w:6,d:1.7,f:['#6a62c8','#8f88dc'],s:1});E.sign(...b.at3(-11.4,-8.4),a+Math.PI,{w:4.4,k:'mck',out:1});E.tree('street',...b.at3(12,-8),1.2);E.bench(...b.at3(4.6,-7),a,{});
  E.court(455,1348,1.33,{w:22,d:12,c:'#8a3a4c',c2:'#2f4058'});}

 /* ---------- OneSchool Global, Cedar Court ---------- */
 {const b=occupied.find(q=>q.n==='OneSchool Global');if(b){for(const[r,f]of[[0,-6],[8,-5],[-8,-5]])clearFor(...b.at3(r,f),6);const a=Math.atan2(-b.ry,-b.rx);tar([b.at3(-14,-5),b.at3(14,-5),b.at3(14,-13),b.at3(-14,-13)]);pav([b.at3(-3,0),b.at3(3,0),b.at3(3,-5),b.at3(-3,-5)]);it('portico',...b.at3(0,-1.8),a,{});for(const r of[-2.5,2.5])setS(...b.at3(r,-3.3),1);
   E.hedge(b.at3(3.4,-3.4),b.at3(9.6,-3.4));E.hedge(b.at3(-3.4,-3.4),b.at3(-9.6,-3.4));E.sign(...b.at3(10,-15),a+Math.PI,{w:4,k:'osg',out:1});E.court(-366,1566,.02,{w:22,d:12,c:'#2f6fb0',c2:'#2f4f8a'});}}

 /* ---------- the Christian school, Aerodrome Road ---------- */
 {const b=occupied.find(q=>q.n==='Swan Hill Christian School');if(b){clearFor(...b.at3(0,-6),8);lawn([b.at3(-16,-2),b.at3(16,-2),b.at3(16,-20),b.at3(-16,-20)]);E.sign(-366.6,4676.4,.02,{w:4.2,k:'chr',out:-1});E.sign(...b.at3(-7,-9),Math.atan2(-b.ry,-b.rx)+Math.PI,{w:3.6,k:'chr',out:1});
   E.play(-318,4816,.1,{c:['#4f9a5c','#c8402f','#e0b63a']});E.sail([[-325,4811],[-311,4811],[-311,4822],[-325,4822]],'#4f8a5c',{pole:'#5a6168'});E.raw('tank',-365,4822,0,1.6,1.6);for(const[k,x,y,s]of[['gum',-352,4806,1.4],['gum',-330,4804,1.3],['street',-356,4817,1.2],['gum',-376,4812,1.3],['gum',-384,4770,1.5],['gum',-362,4740,1.4]])E.tree(k,x,y,s);E.picnic(-333,4811,.2,{});}}
}
/* ---------- Swan Hill Memorial Park ----------
   Laid out from the trust's own photos: white walls with cut-out blocks, tall white gateposts, a sealed avenue under trees, granite and concrete in rows, and clipped lawns with flowers.
   There are no names on anything, on purpose. */
const CEM={y:2484,a:.134,G:[],B:[],T:[]};
{const[E,at,rect,line,lay,box]=SCF,C=CEM,Kx=y=>{for(let x=70;x<200;x+=.5){const g=groundAt(x,y);if(x>88&&g===T.PARK)return x;}return 130;};C.x=Kx(C.y)+.8;const L=(u,v)=>at(C.x,C.y,C.a,u,v),inv=(x,y)=>{const dx=x-C.x,dy=y-C.y,c=Math.cos(C.a),s=Math.sin(C.a);return[dx*c+dy*s,-dx*s+dy*c];};C.L=L;C.inv=inv;
 const Sy=x=>{for(let y=2720;y>2640;y-=.5)if(groundAt(x,y)===T.PARK&&groundAt(x,y-4)===T.PARK)return y;return 2668;};
 const W=[];for(let y=2448;y<=2664;y+=24)W.push([Kx(y)+.8,y]);const SB=[];for(let x=108;x<=340;x+=58)SB.push([x,Sy(x)-1]);C.P=[...W,...SB,[344,2560],[322,2524],[246,2450]];
 const inP=(x,y,m)=>polyDist(C.P,x,y)<-m;for(let i=trees.length;i--;){const t=trees[i];if(within(C.P,t.x,t.y)){const[u,v]=inv(t.x,t.y);if(t.k==='bush'||Math.abs(v)<5||u<78){setS(t.x,t.y,0);const g=treeGrid.get(gk(t.x,t.y));if(g&&g.includes(t))g.splice(g.indexOf(t),1);trees.splice(i,1);}}}for(let i=parked.length;i--;)if(polyDist(C.P,parked[i].x,parked[i].y)<-2)takeEnt(parked[i]);
 lay(C.P,T.PARK,[T.LOT,T.PARK,T.DIRT,T.BUSH]);for(const p of[[L(1,-37),L(77,-31),L(77,-3.6),L(1,-3.6)],[L(1,3.6),L(77,3.6),L(77,66),L(-1,66)]]){lay(p,T.LOT,[T.PARK]);for(let x=100;x<215;x++)for(let y=2442;y<2562;y++)if(ground[idx(x,y)]===T.LOT&&within(p,x+.5,y+.5)&&Math.sin(x*.21+y*.13)+Math.sin(x*.09-y*.23+2)+Math.sin(y*.31+x*.05)>1.25)ground[idx(x,y)]=T.DIRT;}
 // roads: the avenue in, one across, and one along the back
 const road=(u0,v0,u1,v1,w)=>{const l=hyp(u1-u0,v1-v0);for(let s=0;s<=l;s+=.4)for(let q=-w/2;q<=w/2;q+=.4){const p=L(u0+(u1-u0)*s/l-(v1-v0)/l*q,v0+(v1-v0)*s/l+(u1-u0)/l*q);if(within(C.P,...p)||u0<=0&&s<4)ground[idx(...p)]=T.ROAD;}};road(-3,0,176,0,5.4);road(81,-28,81,158,4.4);road(140,0,140,158,3.6);road(81,158,140,158,3.6);
 const near9=trees.filter(t=>t.x>90&&t.x<350&&t.y>2436&&t.y<2710),old=(u,v)=>{const p=L(u,v);return near9.some(t=>hyp(t.x-p[0],t.y-p[1])<2.2);},R9=rng(1860);
 // the old part: rows of plots, heads to the west
 for(let u=6;u<76;u+=4.7)for(let v=-34;v<64;v+=1.72){if(Math.abs(v)<5.4||Math.abs(v-32)<1.6||R9()<.17)continue;const p=L(u,v),q=L(u+2.4,v);if(!inP(...p,2.4)||!inP(...q,2.4)||old(u+1,v))continue;C.G.push({x:p[0],y:p[1],u,v,s:R9(),k:R9(),f:R9()});for(let i=.1;i<=2.1;i+=.4)setS(...L(u+i,v),1);}
 // the lawns: low beams with a plaque for each, and flowers
 for(const[u0,u1,v0,v1]of[[86,136,6,150],[145,205,6,150],[86,180,-26,-6],[8,77,72,160]])for(let u=u0;u<u1;u+=5.4){let st=null;for(let v=v0;v<=v1+1.5;v+=1.5){const p=L(u,v),ok=v<=v1&&inP(...p,4)&&!old(u,v)&&((v-v0)%30)<25.6;if(ok&&st===null)st=v;if(!ok&&st!==null){if(v-st>5){const a=L(u,st-.5),b=L(u,v-1);C.B.push({a,b,u,v0:st-.5,v1:v-1,n:Math.floor((v-1-st+.5)/1.5)+1,s:R9()});line(a,b,1);}st=null;}}}
 // trees down the avenue, and gums round the edge
 for(let u=9;u<168;u+=7.2)for(const s of[-1,1]){const p=L(u,s*4.3);if(inP(...p,2)&&Math.abs(u-81)>4&&Math.abs(u-140)>4)E.tree('street',...p,.82+R9()*.3);}let run9=0;for(let i=0;i<C.P.length;i++){const a=C.P[i],b=C.P[(i+1)%C.P.length],l=hyp(b[0]-a[0],b[1]-a[1]);for(let s=16-run9%16,e=run9+=l;s<l;s+=16){const x=a[0]+(b[0]-a[0])*s/l,y=a[1]+(b[1]-a[1])*s/l,c=[230,2580],d=hyp(c[0]-x,c[1]-y),p=[x+(c[0]-x)/d*3.2,y+(c[1]-y)/d*3.2],[u,v]=inv(...p);if(Math.abs(v)>8||u>20)if(!isS(...p))E.tree(R9()<.7?'gum':'street',...p,1.1+R9()*.6);}}for(const[u,v]of[[110,60],[165,40],[120,110],[172,96],[60,110],[30,120],[100,-16]]){const p=L(u+2.6,v);if(!isS(...p)&&inP(...p,3))E.tree('street',...p,1.5);}
 // walls, gateposts, sign, fence, the niche wall, the office, seats and taps
 const gx=(v)=>{let u=0;for(let i=0;i<12;i++){const p=L(u,v);u+=(Kx(p[1])+.8-p[0])/Math.cos(C.a);}return u;};C.wall=[];for(const s of[-1,1]){const a=L(gx(s*3.7),s*3.7),b=L(gx(s*12.4),s*12.4);C.wall.push({a,b,s});line(a,b,1);rect(...a,C.a,.45,.45);}
 {const p=C.wall[1].a,q=C.wall[1].b,m=[p[0]+(q[0]-p[0])*.62,p[1]+(q[1]-p[1])*.62];C.sign={x:m[0]+1.1,y:m[1],a:Math.atan2(q[1]-p[1],q[0]-p[0])};for(const k of[-2.45,2.45])setS(...at(C.sign.x,C.sign.y,C.sign.a,k,0),1);}
 C.fence=[];{const P=C.P,add=(a,b)=>{C.fence.push([a,b]);line(a,b,4);};for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],h=[C.wall[0].b,C.wall[1].b];const A=inv(...a)[1],B=inv(...b)[1];if(a[0]<136&&b[0]<142&&i<W.length-1){if(B<=-12.4||A>=12.4)add(a,b);else if(A<-12.4)add(a,h[0]);else if(B>12.4&&A<=12.4)add(h[1],b);}else add(a,b);}}
 C.niche=[[88,-5.6,0]].map(()=>{const p=L(92,-31.5);return{x:p[0],y:p[1],a:C.a};});for(const n of C.niche)rect(n.x,n.y,n.a,4.2,.5);{const p=L(68,-39.5);C.office={x:p[0],y:p[1],a:C.a};if(inP(...p,4))rect(...p,C.a,4,2.7);else C.office=null;}
 C.seat=[[84.6,9],[84.6,36],[84.6,70],[136.4,20],[92,-27.4]].map(([u,v],i)=>{const p=L(u,v),a=i===4?C.a+Math.PI:C.a+Math.PI/2*(u>100?1:-1);rect(...p,a,.9,.2);return{x:p[0],y:p[1],a};});C.tap=[[77.6,5.6],[78,40],[5,-5]].map(([u,v])=>{const p=L(u,v);setS(...p,1);return p;});}
const inCem=(x,y)=>x>95&&x<346&&y>2440&&y<2705&&within(CEM.P,x,y);
/* a few minutes' quiet, hat in hand */
function standQuiet(){if(G.cine)return;scene('still',7,(K,T)=>{const w=sg(T,.2,1)*(1-sg(T,6,6.8));return meBody(K,mixP(POSE.stand,[.845,.04,.42,0,.04,-.04,.05,.05,.05,-.42,-1.12,.2,-.42,-1.12,.2],w),{hatOff:w});},()=>{S.nerve=Math.min(100,S.nerve+20);toast(pick(['You stand a while. The gums move. That\u2019s enough.','You stand a while, and nobody minds.','A magpie walks past. You put your hat back on.']));});}
{const l0=lifeNear;lifeNear=function(t){l0(t);if(G.car||!inCem(S.x,S.y))return;let b=null,bd=2.7;for(const g of CEM.G){const d=hyp(g.x-S.x,g.y-S.y);if(d<bd){bd=d;b=1;}}if(!b)for(const q of CEM.B){if(Math.abs(q.a[0]-S.x)>70)continue;const[u,v]=CEM.inv(S.x,S.y);if(v>q.v0-.5&&v<q.v1+.5&&Math.abs(u-q.u)<2.2){b=1;break;}}if(!b)for(const n of CEM.niche)if(hyp(n.x-S.x,n.y-S.y)<5)b=1;if(b)t({x:S.x+Math.sin(G.a)*.3,y:S.y+Math.cos(G.a)*.3,name:'Stand a while',R:2,life:standQuiet},2,.2);};
 // nobody throws a punch, climbs a headstone or races through here
 const p0=punch;punch=function(){if(mode==='play'&&!panel&&!G.car&&!G.cine&&inCem(S.x,S.y)){if(!(G.cemT>now)){G.cemT=now+4;toast('Not in here.');}return;}p0();};
 const a0=anyFence;anyFence=function(){const f=a0();return f&&inCem(f.x,f.y)&&polyDist(CEM.P,f.x,f.y)<-1?null:f;};}

/* a shot at the hoop in the College gym */
const GYM=occupied.find(b=>b.kind==='gym'),HOOP=GYM?[-1,1].map(s=>{const p=GYM.at3(s*(GYM.w/2-.45-1.33),GYM.D/2-.175);return{x:p[0],y:p[1]};}):[];
function shootHoop(){if(G.cine)return;const h=HOOP.reduce((a,b)=>hyp(a.x-S.x,a.y-S.y)<hyp(b.x-S.x,b.y-S.y)?a:b),d=hyp(h.x-S.x,h.y-S.y),hit=Math.random()<Math.max(.2,Math.min(.8,.86-d*.055)),off=(Math.random()<.5?-1:1)*(.22+Math.random()*.1),A=Math.atan2(h.x-S.x,h.y-S.y),ca=Math.cos(A),sa=Math.sin(A),hold=1.25,fly=.55+d*.055;let said=0;
 scene('hoop',hold+fly+1.7,(K,T)=>{K.a=A;const dn=sg(T,.35,.8)*(1-sg(T,.85,1.15)),up=sg(T,.85,1.2)*(1-sg(T,hold+.7,hold+1.4)),car=[.845,.03,-.1,0,-.05,.05,.12,.1,.05,-.75,-1.5,.12,-.75,-1.5,.12],P=mixP(mixP(car,[.76,.14,-.2,0,-.62,-.6,1.05,1.05,.08,-1.25,-1.75,.1,-1.25,-1.75,.1],dn),[.875,-.03,-.3,0,-.02,.02,.04,.04,.03,-2.65,-.3,.08,-2.65,-.3,.08],up),fl=.06;let b;const hand=[S.x+sa*(.4-.05*up),fl+1.12+dn*.22+up*.98,S.y+ca*(.4-.05*up)];
  if(T<hold)b=hand;else{const u=(T-hold)/fly,tx=h.x+(hit?0:ca*off),ty=h.y-(hit?0:sa*off),X0=S.x+sa*.35,Y0=S.y+ca*.35,h0=fl+2.1,h1=3.17,pk2=.9+d*.13;if(u<1)b=[X0+(tx-X0)*u,h0+(h1-h0)*u+4*pk2*u*(1-u),Y0+(ty-Y0)*u];else{const t=T-hold-fly;if(!said){said=1;if(hit){noise(0,.16,.16,2600,.7);noise(.05,.12,.08,1500,1);}else{tone1(196,0,.3,.16,'triangle',150);noise(0,.06,.12,900,2);}}
    if(hit){const f=t<.72?3.17-4.9*t*t-.6*t*0:0;const e=t<.75?Math.max(fl+.12,f):fl+.12+Math.abs(Math.sin((t-.75)*4.4))*.55*Math.exp(-(t-.75)*1.6);b=[h.x-sa*Math.max(0,t-.75)*.8,e,h.y-ca*Math.max(0,t-.75)*.8];if(t>.75&&!K.bn){K.bn=1;tone1(110,0,.12,.14,'sine',70);}}
    else{const vx=-sa*1.5+ca*Math.sign(off)*1.3,vy=-ca*1.5-sa*Math.sign(off)*1.3,q=3.17+1.6*t-4.9*t*t,t1=.94;b=[h.x+ca*off+vx*t,t<t1?Math.max(fl+.12,q):fl+.12+Math.abs(Math.sin((t-t1)*4.2))*.5*Math.exp(-(t-t1)*1.5),h.y-sa*off+vy*t];if(t>t1&&!K.bn){K.bn=1;tone1(110,0,.12,.14,'sine',70);}}}}
  G.props.push(['bball',b[0],b[1],b[2],A,T<hold?0:(T-hold)*-7,0,1,null]);return meBody(K,P);},()=>{if(hit){S.hoops=(S.hoops||0)+1;S.nerve=Math.min(100,S.nerve+3);toast(S.hoops%5?pick(['Nothing but net.','In. You look around. Nobody saw.','In, off the board. That counts.']):`That\u2019s ${S.hoops} now. The coat isn\u2019t even off.`);}else toast(pick(['Off the ring.','Close. The ring laughed.','That one was the hat\u2019s fault.']));});}
{const l0=lifeNear;lifeNear=function(t){l0(t);if(!GYM||G.inB!==GYM||G.car)return;for(const h of HOOP){const d=hyp(h.x-S.x,h.y-S.y);if(d>1&&d<8.5){t({x:S.x+Math.sin(G.a)*.3,y:S.y+Math.cos(G.a)*.3,name:'Shoot a hoop',R:2,life:shootHoop},2,.3);break;}}};}
