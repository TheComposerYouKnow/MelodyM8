/* The Quiet Swans - engines, from recordings of real ones. Short loops of a car idling, pulling and revving, a V8, a diesel and a motorbike, each played at the speed the engine is turning and faded into the next.
   Recordings: car, diesel and motorbike loops are CC0 (ReadeOnly, fastson and lmbubec on Freesound). The V8 is by lonemonk on Freesound, CC BY. All cut to loops and levelled. */
const ENG={ok:0,n:0,A:{},B:{},r:8,gear:0,g:0,car:null,flare:0,src:null,want:0};
const ENGF={idle:8,mid:14.2,high:20,v8:6.63,diesel:6.5,bike:9.45};
/* how each one is geared: idle and top rate (whole four-stroke turns a second), the speed each gear runs out at, and the loops it uses */
const ENGK={car:{lo:7.6,hi:33,g:[8.5,15,22.5,31,60],L:['idle','mid','high'],v:.46},v8:{lo:6,hi:29,g:[12,21,31,60],L:['v8'],v:.75},dsl:{lo:6.4,hi:21,g:[7,13,20,28,60],L:['diesel'],v:.5},truck:{lo:5.2,hi:14.5,g:[4,7.5,11.5,16,21.5,60],L:['diesel'],v:.8},bike:{lo:9,hi:36,g:[8,15,23,31,60],L:['bike'],v:.62}};
const engOf=c=>{const K=CARK[c.k];return!K||K.leg||K.board?null:K.truck?'truck':c.k==='moto'?'bike':c.nice?'v8':c.k==='tray'||c.k==='wagon'||c.k==='van'?'dsl':'car';};
function engLoad(){if(ENG.want||!AC)return;ENG.want=1;Promise.all(Object.keys(ENGF).map(k=>fetch(`eng_${k}.wav`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).then(b=>AC.decodeAudioData(b)).then(b=>{ENG.A[k]=engVoice(b);ENG.B[k]=engVoice(b);}))).then(()=>{ENG.ok=1;}).catch(()=>{ENG.want=2;});}
function engVoice(b){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=2400;f.Q.value=.4;g.gain.value=0;s.connect(f);f.connect(g);g.connect(master);s.start(0,Math.random()*b.duration);return{s,f,g};}
/* r: how fast it is turning. vol: how loud here. th: foot down */
function engMix(V,K,r,vol,th){const t=AC.currentTime,on={};if(K&&vol>.002){const L=K.L,w=L.map(k=>{if(L.length<2)return 1;return Math.max(0,1-Math.abs(Math.log(clamp(r,ENGF[L[0]],ENGF[L[L.length-1]])/ENGF[k]))/.6);}),W=Math.hypot(...w)||1,u=clamp((r-K.lo)/(K.hi-K.lo),0,1);L.forEach((k,i)=>{on[k]=1;const q=V[k];q.s.playbackRate.setTargetAtTime(clamp(r/ENGF[k],.4,4),t,.035);q.f.frequency.setTargetAtTime(900+u*2600+th*(1500+u*2200),t,.07);q.g.gain.setTargetAtTime(w[i]/W*K.v*vol*(.62+.3*u+.26*th),t,.06);});}
 for(const k in V)if(!on[k])V[k].g.gain.setTargetAtTime(0,t,.07);}
function stepEngine(dt){if(!AC)return;engLoad();if(!ENG.ok)return;const live=mode==='play'&&!panel,c=live?G.car:null,k=c&&engOf(c),K=k&&ENGK[k],dead=c&&(c.wat&&c.wat.dead||c.fuel===0||(c.hp??100)<=0),t=AC.currentTime;eng.g.gain.cancelScheduledValues(t);eng.g.gain.setTargetAtTime(0,t,.04);
 if(c!==ENG.car){ENG.car=c;ENG.gear=0;ENG.g=0;ENG.r=K?K.lo*.6:8;ENG.flare=c?.75:0;}
 if(K&&!dead){const v=Math.abs(c.v),th=keys.w||keys.ArrowUp||G.joy&&G.joy.y<-.2||c.v<-.3&&(keys.s||keys.ArrowDown)?1:0,gs=K.g;ENG.g=Math.max(0,ENG.g-dt);ENG.flare=Math.max(0,ENG.flare-dt);
  // up a gear when this one runs out, down when it bogs
  if(v>gs[ENG.gear]&&ENG.gear<gs.length-1){ENG.gear++;ENG.g=.22;}else if(ENG.gear&&v<gs[ENG.gear-1]*.72){ENG.gear--;ENG.g=.12;}
  const lo=K.lo,top=gs[ENG.gear]===60?gs[ENG.gear-1]*1.36:gs[ENG.gear];let r=lo+(K.hi*.94-lo)*Math.min(1.06,v/top);if(th&&v<4)r=Math.max(r,lo+(K.hi-lo)*.3);if(c.hb&&th)r=K.hi;if(c.hy>.25&&th)r=K.hi*1.02;if(ENG.flare>.25)r=Math.max(r,lo+(K.hi-lo)*.42);if(!v&&!th&&ENG.flare<=0)r=lo*(1+.012*Math.sin(now*5.1)+.01*Math.sin(now*2.3));
  ENG.r+=(r-ENG.r)*(1-Math.exp(-dt*(r<ENG.r?5.5:th?8:5)));engMix(ENG.A,K,ENG.r,1,ENG.g>.06?.15:th);}else engMix(ENG.A,null);
 // whatever is going past: the closest thing with an engine running
 let b=null,bd=c?26:60;if(live&&!G.inB)for(const L of[PC,traffic])for(const o of L){if(o.off||o.empty||o===c||!(o.drv||o.cop))continue;const kk=engOf(o);if(!kk)continue;const d=hyp(o.x-S.x,o.y-S.y)*(kk==='car'?1.25:.8);if(d<bd){bd=d;b=o;}}
 if(b){const kk=engOf(b),Q=ENGK[kk],d=hyp(b.x-S.x,b.y-S.y)||1,v=Math.abs(b.v||0),app=(Math.sin(b.a)*(S.x-b.x)+Math.cos(b.a)*(S.y-b.y))/d*v,rr=Q.lo+(Q.hi-Q.lo)*(v<.5?0:.14+.5*((v%8.5)/8.5));ENG.pr=(ENG.pr||rr)+(rr-(ENG.pr||rr))*Math.min(1,dt*4);engMix(ENG.B,Q,ENG.pr*(1+app/305*1.6),clamp(1-bd/(c?26:60),0,1)**1.7*(c?.35:.6),v>3?.45:0);}else engMix(ENG.B,null);}
{const a0=ambience;ambience=function(dt){a0(dt);stepEngine(dt);};const m0=motRun;motRun=function(q,t,c,vol,th){m0(q,t,c,ENG.ok&&q===MOT?vol*(CARK[c.k]&&CARK[c.k].truck?.1:0):vol,th);};}
