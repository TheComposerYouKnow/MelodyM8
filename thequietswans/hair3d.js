/* The Quiet Swans - barber chairs, mirrors with bulbs round them, a basin and a shelf of bottles. What the two salons look like inside is made up. */
import{C,shade}from'./build3d.js';
export function hairT({M,b,f,B,bar,ball,cyl,pt,rn,pk,w,d,H,c}){
 const glow=/^Glow/.test(b.n),CH=glow?'#e6b8b0':'#7a1f24',ST='#c3c8cb',DK='#1d1e22',BO=['#d9a24c','#4f8f7a','#c46a8a','#e9e4da','#33476b','#8fae58'];
 return{
  /* a proper chair: a round foot, a pump, a footrest, arms. It faces along f.turn */
  hchair(){cyl(0,.02,0,.30,.30,.05,ST,'metal',20);cyl(0,.07,0,.06,.05,.34,ST,'metal',12);B(0,.44,0,.52,.09,.50,'gloss',CH);B(0,.51,0,.48,.07,.46,'gloss',shade(c(CH),.06));B(0,.84,-.25,.48,.62,.09,'gloss',CH);B(0,.86,-.20,.42,.54,.04,'gloss',shade(c(CH),.06));B(0,1.22,-.25,.24,.12,.08,'gloss',DK);for(const s of[-1,1]){B(s*.29,.70,-.02,.07,.05,.42,'gloss',DK);bar([s*.29,.48,.14],[s*.29,.68,.14],.018,ST,'metal');bar([s*.29,.48,-.18],[s*.29,.68,-.18],.018,ST,'metal');bar([s*.17,.40,.20],[s*.17,.16,.46],.016,ST,'metal');}B(0,.15,.50,.42,.035,.16,'metal',ST);bar([.30,.24,-.05],[.46,.34,-.05],.014,ST,'metal');},
  /* the bench along the wall, with a mirror over it. z points into the room */
  bmirr(){const D9=.10,w=d;B(0,.86,-D9+.10,w,.06,.34,'gloss',glow?'#f1ede4':'#3a2a22');B(0,.43,-D9+.02,w-.04,.80,.16,'wood',glow?'#efe6da':'#5a3a2a');B(0,1.62,-D9-.04,w*.62,1.18,.05,'wood',glow?'#e0c08a':'#2b2422');B(0,1.62,-D9-.008,w*.56,1.08,.03,'gloss','#8fa6b0');for(const s of[-1,1])for(let i=0;i<4;i++)ball(s*w*.335,1.16+i*.31,-D9+.02,.038,.038,.038,'#fff1cf','glowW',10);
   for(let i=0;i<5;i++){const x=(i-2)*w*.11+(rn(i)-.5)*.05;if(Math.abs(x)<.1)continue;cyl(x,.89,-D9+.02,.028,.026,.12+rn(i+4)*.08,pk(BO,i),'gloss',10);cyl(x,1.02+rn(i+4)*.08,-D9+.02,.011,.011,.04,'#1d1e22','prop',8);}cyl(w*.36,.89,-D9+.04,.045,.045,.15,'#5f9ec0','glassy',12);for(let i=0;i<3;i++)bar([w*.36+(i-1)*.018,.92,-D9+.04],[w*.36+(i-1)*.03,1.12,-D9+.04],.006,i%2?'#e9e4da':'#2b2a2c','prop');B(-w*.36,.93,-D9+.05,.17,.08,.10,'prop',DK);},
  /* the basin at the back */
  bbasin(){B(0,.40,0,w,.80,d,'gloss','#f0eee9');B(0,.84,.02,w-.06,.08,d-.04,'gloss','#ffffff');cyl(0,.80,.06,.20,.24,.10,'#dfe3e4','gloss',18);bar([0,.88,-.22],[0,1.10,-.22],.016,ST,'metal');bar([0,1.10,-.22],[0,1.06,-.02],.016,ST,'metal');B(0,1.55,-.30,w,.03,.18,'wood','#8b6b4c');for(let i=0;i<5;i++)B((i-2)*.14,1.62,-.30,.10,.10,.14,'prop',pk(['#efe9dc','#d9cfc0','#c9a6a0'],i));},
  /* hoods to sit under while the colour takes */
  bhood(){cyl(0,.02,0,.24,.24,.04,ST,'metal',16);bar([0,.04,-.05],[0,1.45,-.05],.022,ST,'metal');ball(0,1.52,.14,.20,.17,.20,'#e9e4da','gloss',18);B(0,1.40,.16,.30,.03,.28,'prop','#4a4a4e');}
 };}
