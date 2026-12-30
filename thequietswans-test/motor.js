/* The Quiet Swans - horns and engines. Every sound is made here from scratch: a car has two reedy horns a third apart, a truck has a rack of air trumpets,
   a motorbike thumps and barks, a diesel clatters, and a bicycle has no engine at all. */
/* ---------- horns ---------- */
/* a steel diaphragm slapped by an electromagnet: a buzz rich in the high notes, pushed through a small flared trumpet */
let HSH=null;const hornShape=()=>{if(HSH)return HSH;const n=1024,a=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;a[i]=Math.tanh(x*3.2+.35)-Math.tanh(.35);}return HSH=a;};
function blare(F,o={}){if(!AC)return;const X=o.ctx||AC,out=o.out||master,s=X.currentTime+(o.t||0),d=o.d||.42,at=o.at||.012,rl=o.rl||.05,g=X.createGain(),sh=X.createWaveShaper(),hp=X.createBiquadFilter(),b1=X.createBiquadFilter(),b2=X.createBiquadFilter(),lp=X.createBiquadFilter();
 sh.curve=hornShape();hp.type='highpass';hp.frequency.value=o.hp||190;b1.type='peaking';b1.frequency.value=o.f1||1250;b1.Q.value=1.6;b1.gain.value=o.g1??9;b2.type='peaking';b2.frequency.value=o.f2||2700;b2.Q.value=2;b2.gain.value=o.g2??8;lp.type='lowpass';lp.frequency.value=o.lp||5200;
 g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(o.v||.1,s+at);g.gain.setValueAtTime(o.v||.1,s+Math.max(at,d-rl));g.gain.linearRampToValueAtTime(0,s+d+rl);sh.connect(hp);hp.connect(b1);b1.connect(b2);b2.connect(lp);lp.connect(g);g.connect(out);
 F.forEach((f,i)=>{for(const c of o.det||[-3,4]){const q=X.createOscillator(),a=X.createGain();q.type='sawtooth';q.frequency.setValueAtTime(f*(o.bend||.965),s);q.frequency.exponentialRampToValueAtTime(f,s+(o.bt||.035));if(o.fall)q.frequency.setValueAtTime(f,s+d-rl),q.frequency.exponentialRampToValueAtTime(f*o.fall,s+d+rl);q.detune.value=c+i*2;a.gain.value=(o.mix||.5)/F.length;q.connect(a);a.connect(sh);q.start(s);q.stop(s+d+rl+.05);}});}
/* the notes are the usual sort of pair: a low one near F and a high one near A, a little different on every car */
const HORNK={hatch:[1.1,.3],sedan:[1,.42],estate:[1,.42],cute:[.97,.42],wagon:[.9,.5],ute:[.93,.48],tray:[.86,.55],van:[.95,.42]};
function hornOf(c,o={}){if(!AC)return;const d=c&&c!==G.car?hyp(c.x-S.x,c.y-S.y):0,v=clamp(1-d/110,0,1)**1.4;if(v<=.01)return;const k=c?c.k:'sedan',K=CARK[k]||CARK.sedan,h=c?((c.pl??(c.pl=Math.random()*9973|0))*13%100)/100:.5;
 if(K.board)return;if(K.leg){for(const t of[0,.13]){tone1(2350,t,.55,.06*v,'triangle');tone1(3890,t,.3,.02*v,'sine');}return;}
 if(K.truck){// a rack of trumpets on the roof, and the hiss of the valve letting go
  const b=k==='semi'?138:155,r=h>.5?[1,1.26,1.5]:[1,1.19,1.5,1.78];blare(r.map(q=>b*q),{v:.17*v,d:c===G.car?1.05:.8,at:.07,rl:.13,bend:.9,bt:.12,fall:.93,hp:90,f1:560,g1:8,f2:1500,g2:7,lp:2800,mix:.95,det:[-6,0,7],...o});noise(0,.12,.07*v,2600,.8);noise((c===G.car?1.1:.86),.3,.09*v,3400,.7);return;}
 if(K.two){blare([468*(.96+h*.1)],{v:.15*v,d:.26,f1:1900,g1:12,f2:3300,g2:8,hp:420,...o});return;}
 const[p,l]=HORNK[k]||HORNK.sedan,b=(344+h*26)*p;blare([b,b*(h>.7?1.19:1.26)],{v:.2*v,d:l,...o});}
/* people lean on it, or give two short ones */
function toot(c,n=1){if(n>1)for(let i=0;i<n;i++)hornOf(c,{t:i*.24,d:.13});else hornOf(c);}
/* ---------- engines and wheels ---------- */
/* a motorbike fires unevenly and barks through an open pipe. Two pulses a turn, a long gap, and a filter that opens with the throttle */
let MOT=null;
function motInit(X=AC,out=master){const N=()=>X.createGain(),osc=(t,f)=>{const o=X.createOscillator();o.type=t;o.frequency.value=f;o.start();return o;},fil=(t,f,q=1)=>{const b=X.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;return b;},nz=()=>{const s=X.createBufferSource();s.buffer=nb;s.loop=true;s.start();return s;},shape=k=>{const w=X.createWaveShaper(),a=new Float32Array(512);for(let i=0;i<512;i++)a[i]=Math.tanh((i/255.5-1)*k);w.curve=a;return w;};
 // the uneven beat of a V twin, as one turn of the engine: bang, bang, gap
 const n=64,re=new Float32Array(n),im=new Float32Array(n);for(let h=1;h<n;h++){const a=2*Math.PI*h,q=Math.exp(-h*.045);re[h]=(Math.cos(0)+.82*Math.cos(a*.375))*q;im[h]=(.82*Math.sin(a*.375))*q;}const beat=X.createPeriodicWave(re,im),
  M={o:X.createOscillator(),top:osc('sawtooth',90),sh:shape(2.6),lp:fil('lowpass',700,2.2),bp:fil('peaking',420,1.4),g:N(),tg:N()};M.o.setPeriodicWave(beat);M.o.frequency.value=14;M.o.start();M.tg.gain.value=.12;M.bp.gain.value=7;M.g.gain.value=0;M.o.connect(M.sh);M.top.connect(M.tg);M.tg.connect(M.sh);M.sh.connect(M.lp);M.lp.connect(M.bp);M.bp.connect(M.g);M.g.connect(out);
 // a diesel: a low drone, the clatter of the injectors on every bang, and the turbo
 const D={o:osc('sawtooth',34),o2:osc('square',17),lp:fil('lowpass',240,1),g:N(),kn:nz(),kb:fil('bandpass',1700,1.2),kg:N(),ka:osc('square',34),kd:N(),t:osc('sine',1500),tg:N()};D.g.gain.value=0;D.kg.gain.value=0;D.kd.gain.value=0;D.tg.gain.value=0;D.o.connect(D.lp);D.o2.connect(D.lp);D.lp.connect(D.g);D.g.connect(out);D.kn.connect(D.kb);D.kb.connect(D.kg);D.ka.connect(D.kd);D.kd.connect(D.kg.gain);D.kg.connect(out);D.t.connect(D.tg);D.tg.connect(out);
 // tyres on the road, for the ones with nothing louder
 const W={n:nz(),b:fil('bandpass',900,.8),g:N()};W.g.gain.value=0;W.n.connect(W.b);W.b.connect(W.g);W.g.connect(out);
 // rotor blades: air slapped eleven times a second, and the whine on top
 const H={n:nz(),lp:fil('lowpass',210,1.2),g:N(),am:osc('sawtooth',11.5),ag:N(),o:osc('sawtooth',46),og:N(),w:osc('triangle',870),wg:N()};H.g.gain.value=0;H.ag.gain.value=0;H.og.gain.value=0;H.wg.gain.value=0;H.n.connect(H.lp);H.lp.connect(H.g);H.am.connect(H.ag);H.ag.connect(H.g.gain);H.g.connect(out);const hl=fil('lowpass',160,1);H.o.connect(hl);hl.connect(H.og);H.og.connect(out);H.w.connect(H.wg);H.wg.connect(out);
 return{M,D,W,H,X};}
/* v speed, th throttle. Used by whatever is making the noise: yours, or a police bike going past */
function motRun(q,t,c,vol,th){const v=Math.abs(c.v||0),A=(p,x,k=.05)=>p.setTargetAtTime(x,t,k),K=c&&CARK[c.k];
 if(K&&K.truck){const gr=5.2,i=Math.floor(v/gr),r=v<.4?0:Math.max(.12,(v%gr)/gr)*.75+Math.min(.25,i*.05),f=27+r*44;A(q.D.o.frequency,f);A(q.D.o2.frequency,f/2);A(q.D.lp.frequency,190+r*330+th*120,.08);A(q.D.g.gain,(.12+th*.05)*vol,.09);A(q.D.ka.frequency,f);A(q.D.kd.gain,(.021-r*.007)*vol);A(q.D.kg.gain,(.021-r*.007)*vol);A(q.D.t.frequency,1150+r*1500);A(q.D.tg.gain,(.001+r*.006*th)*vol,.2);}else{A(q.D.g.gain,0,.1);A(q.D.kg.gain,0,.05);A(q.D.kd.gain,0,.05);A(q.D.tg.gain,0,.05);}
 if(K&&c.k==='moto'){const G2=[0,8,15,23,31,99],i=Math.max(0,G2.findIndex(x=>v<x)-1),r=v<.5?th*.25:clamp((v-G2[i])/(G2[i+1]===99?14:G2[i+1]-G2[i]),0,1)*.62+(i?.3:.12)+th*.08,f=11.5+r*46+(c.hb&&th?22:0);A(q.M.o.frequency,f,.045);A(q.M.top.frequency,f*6,.045);A(q.M.lp.frequency,520+r*1500+th*700,.06);A(q.M.bp.frequency,230+r*420,.06);A(q.M.tg.gain,.05+r*.15);A(q.M.g.gain,(.17-r*.02+th*.03)*vol,.06);}else A(q.M.g.gain,0,.07);}
let tickT=0;
function stepMotor(dt){if(!AC)return;if(!MOT)MOT=motInit();const t=AC.currentTime,on=mode==='play'&&!panel,c=on?G.car:null,dead=c&&(c.wat&&c.wat.dead||c.fuel===0||(c.hp??100)<=0),th=c&&(keys.w||keys.ArrowUp||G.joy&&G.joy.y<-.2)?1:0;let src=c&&!dead&&(CARK[c.k].truck||c.k==='moto')?c:null,vol=1,tt=th;
 // nobody near you on foot or in a car hears your engine: they hear the nearest bike or truck instead
 if(!src&&on){let bd=70;for(const L of[PC,traffic])for(const o of L){if(o.off||o.empty||!(o.k==='moto'||CARK[o.k].truck)||!(o.drv||o.cop))continue;const d=hyp(o.x-S.x,o.y-S.y);if(d<bd){bd=d;src=o;}}if(src){vol=(1-bd/70)**1.6*.75;tt=src.v>3?.7:.1;}}
 motRun(MOT,t,src||{v:0,k:'x'},vol,tt);
 // a push-bike: tyres, and the freewheel clicking when he stops pedalling
 const K=c&&CARK[c.k],v=c?Math.abs(c.v):0,leg=K&&K.leg,air=c&&c.hy>.05;MOT.W.b.frequency.setTargetAtTime(leg?700+v*45:420+v*20,t,.1);MOT.W.g.gain.setTargetAtTime(leg&&!air?Math.min(.034,v*.0036):0,t,.08);
 if(leg&&!th&&v>1.2&&!air){tickT-=dt*v*2.6;if(tickT<0){tickT=1;noise(0,.012,.075,4600,5);}}
 // the helicopter, if there is one
 const h=HELI,hd=h.on?hyp(h.x-S.x,h.y-S.y,0):1e9,hv=h.on&&on?clamp(1-Math.hypot(hd,h.h||0)/330,0,1)**1.8*(G.inB?.45:1):0,H=MOT.H;H.g.gain.setTargetAtTime(hv*.85,t,.2);H.ag.gain.setTargetAtTime(hv*.85,t,.2);H.og.gain.setTargetAtTime(hv*.16,t,.2);H.wg.gain.setTargetAtTime(hv*.005,t,.2);H.lp.frequency.setTargetAtTime(170+hv*150,t,.2);}
{const a0=ambience;ambience=function(dt){a0(dt);stepMotor(dt);};}
