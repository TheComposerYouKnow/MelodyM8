/* The Quiet Swans - people. Bodies, faces and joints are built from the MakeHuman base mesh and its shape library, which its makers gave to the public domain (CC0).
   The clothes were cut from that body and draped with a small cloth simulation, and the hair was grown strand by strand, for this game. Every person is a blend of several bodies and faces. */
import * as THREE from 'three';
import{GB,C,shade}from'./build3d.js';import{Pool}from'./actors.js';
const M4=THREE.Matrix4,V=THREE.Vector3,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v);},cc=new Map(),col=h=>{let c=cc.get(h);if(!c)cc.set(h,c=C(h));return c;},W=C('#ffffff');
/* ---------- the file of shapes ---------- */
const[BIN,HAIRT]=await Promise.all([fetch('people.json').then(r=>r.json()).then(o=>{const t=atob(o.z),u=new Uint8Array(t.length);for(let i=0;i<u.length;i++)u[i]=t.charCodeAt(i);return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();}),new THREE.TextureLoader().loadAsync('hair.png')]);
const HL=new DataView(BIN).getUint32(0,true),HD=JSON.parse(new TextDecoder().decode(new Uint8Array(BIN,4,HL))),OFF=4+HL,at=(T,o,n)=>new T(BIN,OFF+o,n);
HAIRT.generateMipmaps=true;HAIRT.minFilter=THREE.LinearMipmapLinearFilter;HAIRT.anisotropy=4;HAIRT.flipY=false;
const NV=HD.nv,ROWS=HD.arch.length+HD.exp.length,AI=Object.fromEntries(HD.arch.map((k,i)=>[k,i])),MW=1024,MH=Math.ceil(NV*ROWS/MW);
const SHAPES=(()=>{const n=NV*ROWS,p=at(Int16Array,HD.tp,n*3),q=at(Int8Array,HD.tn,n*3),a=new Float32Array(MW*MH*4),s=HD.sc;for(let i=0;i<n;i++){a[i*4]=p[i*3]*s;a[i*4+1]=p[i*3+1]*s;a[i*4+2]=p[i*3+2]*s;a[i*4+3]=(q[i*3]+128)+(q[i*3+1]+128)*256+(q[i*3+2]+128)*65536;}const t=new THREE.DataTexture(a,MW,MH,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;})();
/* geometry for each piece at four levels of detail; all four share the same points */
const PG={};for(const k in HD.parts){const h=HD.parts[k],n=h.n,hair=!!h.uv,b=(T,o,s,nm)=>new THREE.BufferAttribute(at(T,o,n*s),s,nm);const A={aN:b(Int8Array,h.nr,4,false),aI:b(Uint8Array,h.bi,4,false),aW:b(Uint8Array,h.bw,4,true),aV:b(Uint16Array,h.ids,3,false),aB:b(Uint8Array,h.ba,4,true)};if(hair){const s=at(Int16Array,h.p,n*4),p=new Float32Array(n*3);for(let i=0;i<n;i++)for(let j=0;j<3;j++)p[i*3+j]=s[i*4+j]*HD.hs;A.position=new THREE.BufferAttribute(p,3);A.aUv=b(Uint16Array,h.uv,2,true);A.aM=b(Uint8Array,h.m1,4,true);}else A.position=b(Float32Array,h.p,3);if(k==='body'){A.aM=b(Uint8Array,h.m1,4,true);A.aM2=b(Uint8Array,h.m2,4,true);}if(h.r)A.aR=b(Float32Array,h.r,3);PG[k]={A,lods:h.lods.map(([o,c])=>new THREE.BufferAttribute(at(Uint16Array,o,c),1)),kind:k==='body'?0:hair?2:h.r?1:3};}
/* a bare chest. The shirt was cut from the body, and still knows where each point of it lay on the skin */
{const S=PG.tee,R=S.A.aR.array,n=R.length/3,ix=S.lods[0].array,N=new Float32Array(n*3),K=new Map(),id=[];for(let i=0;i<n;i++){const k=[0,1,2].map(j=>Math.round(R[i*3+j]*1e5)).join();if(!K.has(k))K.set(k,i);id.push(K.get(k));}
 for(let t=0;t<ix.length;t+=3){const[a,b,c]=[ix[t],ix[t+1],ix[t+2]],u=[0,1,2].map(j=>R[b*3+j]-R[a*3+j]),v=[0,1,2].map(j=>R[c*3+j]-R[a*3+j]),q=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const p of[a,b,c])for(let j=0;j<3;j++)N[id[p]*3+j]+=q[j];}
 const P=new Float32Array(n*3),A=new Int8Array(n*4),o=S.A.aN.array;for(let i=0;i<n;i++){const k=id[i]*3,l=Math.hypot(N[k],N[k+1],N[k+2])||1;for(let j=0;j<3;j++){P[i*3+j]=R[i*3+j]-N[k+j]/l*.0062;A[i*4+j]=Math.round(N[k+j]/l*127);}A[i*4+3]=o[i*4+3];}
 PG.chest={A:{...S.A,position:new THREE.BufferAttribute(P,3),aN:new THREE.BufferAttribute(A,4,false)},lods:S.lods,kind:1};}
/* ---------- bones ---------- */
const B={hip:0,tor:1,neck:2,head:3,aL:4,fL:5,hL:6,aR:7,fR:8,hR:9,tL:10,sL:11,oL:12,tR:13,sR:14,oR:15},NB=16,JT=[HD.rest[0],HD.rest[1]];
/* from the resting body to each joint's own frame: arms are modelled held out, and hang straight down in the joint's frame */
const REST=JT.map(J=>J.map((j,i)=>{const m=new M4().makeTranslation(-j[0],-j[1],-j[2]),t={4:5,5:6,6:6,7:8,8:9,9:9}[i];if(t===undefined)return m;const a=J[i===6?5:i===9?8:i],d=new V(J[t][0]-a[0],J[t][1]-a[1],J[t][2]-a[2]).normalize(),q=new THREE.Quaternion().setFromUnitVectors(d,new V(0,-1,0));return new M4().makeRotationFromQuaternion(q).multiply(m);}));
const J=JT.map(T=>T.map(a=>a.slice()));
/* ---------- shaders ---------- */
const NS=16,VPARS=`
attribute vec4 aN;attribute vec4 aI;attribute vec4 aW;attribute vec3 aV;attribute vec4 aB;attribute float aRow;
uniform highp sampler2D tB;uniform highp sampler2D tP;uniform highp sampler2D tM;
mat4 bn(float i){ivec2 q=ivec2(int(i+.5)*3,int(aRow+.5));vec4 a=texelFetch(tB,q,0),b=texelFetch(tB,q+ivec2(1,0),0),c=texelFetch(tB,q+ivec2(2,0),0);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
vec4 pr(int i){return texelFetch(tP,ivec2(i,int(aRow+.5)),0);}
vec4 sh4(float r,float v){int i=int(r+.5)*${NV}+int(v+.5);return texelFetch(tM,ivec2(i%${MW},i/${MW}),0);}
vec3 un(float w){float z=floor(w/65536.),y=floor((w-z*65536.)/256.),x=w-z*65536.-y*256.;return (vec3(x,y,z)-128.)/127.;}
`;
const VBODY=`
vec3 P0=position,N0=aN.xyz/127.;vec4 mo=pr(7),bo=pr(8);
#if KIND==0
 float hd=smoothstep(1.325,1.405,P0.y)*step(abs(P0.x),.16);vec4 a,b;vec3 dp=vec3(0.),dn=vec3(0.);
 if(hd>.001){a=sh4(mo.x,aV.x);b=sh4(mo.y,aV.x);dp+=hd*mix(a.xyz,b.xyz,mo.z);dn+=hd*mix(un(a.w),un(b.w),mo.z);}
 if(hd<.999){a=sh4(mo.w,aV.x);b=sh4(bo.x,aV.x);dp+=(1.-hd)*mix(a.xyz,b.xyz,bo.y);dn+=(1.-hd)*mix(un(a.w),un(b.w),bo.y);}
 N0=dn;P0+=dp;
 #if FACE==1
 if(hd>.5){vec4 e=pr(9);vec2 g=pr(10).xy;float bl=e.x;for(int i=0;i<4;i++)if(e[i]>.004){a=sh4(${AI.mean+1}.+float(i),aV.x);P0+=a.xyz*e[i];N0+=un(a.w)*e[i];}if(g.x>.004){a=sh4(${AI.mean+5}.,aV.x);P0+=a.xyz*g.x;N0+=un(a.w)*g.x;}if(g.y>.004){a=sh4(${AI.mean+6}.,aV.x);P0+=a.xyz*g.y;N0+=un(a.w)*g.y;}}
 #endif
 if(abs(position.x)>.3){float f=position.x>0.?pr(10).z:pr(10).w;if(f>.01){a=sh4(${AI.mean+7}.,aV.x);P0+=a.xyz*f;N0+=un(a.w)*f;}}
#elif KIND==1
 vec3 dp=vec3(0.),dn=vec3(0.);for(int i=0;i<3;i++)if(aB[i]>.01){vec4 a=sh4(mo.w,aV[i]),b=sh4(bo.x,aV[i]);dp+=aB[i]*mix(a.xyz,b.xyz,bo.y);dn+=aB[i]*(mix(un(a.w),un(b.w),bo.y)-un(sh4(${AI.mean}.,aV[i]).w));}P0+=dp;N0+=dn*.9;
 #if PARTN==4
 if((int(bo.z+.5)&64)==0){float k=smoothstep(.78,.87,aR.y);P0=mix(P0,aR+dp+N0*.003,k*.85);}
 #endif
#elif KIND==2
 vec3 dp=vec3(0.);vec4 e=pr(9);vec2 g=pr(10).xy;for(int i=0;i<3;i++)if(aB[i]>.01){dp+=aB[i]*mix(sh4(mo.x,aV[i]).xyz,sh4(mo.y,aV[i]).xyz,mo.z);
 #if FACE==1
 if(e.y>.004)dp+=aB[i]*sh4(${AI.mean+2}.,aV[i]).xyz*e.y;if(e.z>.004)dp+=aB[i]*sh4(${AI.mean+3}.,aV[i]).xyz*e.z;if(e.w>.004)dp+=aB[i]*sh4(${AI.mean+4}.,aV[i]).xyz*e.w;if(g.x>.004)dp+=aB[i]*sh4(${AI.mean+5}.,aV[i]).xyz*g.x;
 #endif
 }P0+=dp;
#endif
vec4 wn=aW/(aW.x+aW.y+aW.z+aW.w);mat4 bm=bn(aI.x)*wn.x+bn(aI.y)*wn.y;if(wn.z>.0)bm+=bn(aI.z)*wn.z;if(wn.w>.0)bm+=bn(aI.w)*wn.w;
`;
const FPARS=`
varying vec3 vBP;varying vec3 vR;flat varying float vSl;flat varying int vRw;varying vec4 vM;varying vec4 vM2;varying vec2 vU;varying vec3 vN0;
uniform highp sampler2D tP;uniform sampler2D tH;
vec4 pq(int i){return texelFetch(tP,ivec2(i,vRw),0);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float gBump=0.,gRough=.85;
`;
/* what each kind of surface looks like. All of it is worked out from where the point sits on the resting body */
const FCOL=`
{int pt=int(pq(2).a+.5);vec4 sk=pq(0);sk.rgb*=.93;vec4 hrc=pq(1);float age=sk.a;vec3 c=vec3(1.);float near1=1.-smoothstep(3.5,9.,length(vViewPosition));
#if KIND==0
 float sl=floor(vSl+.5);
 if(sl==1.){ // eyes
  float sd=sign(vBP.x);vec3 ce=sd>0.?vec3(EYEL):vec3(EYER);vec3 d=normalize(vBP-ce+vec3(0.,0.,1e-6));vec4 gz=pq(11);d.x-=gz.x*d.z;d.y-=gz.y*d.z;d=normalize(d);float r=acos(clamp(d.z,-1.,1.))/.5,an=atan(d.y,d.x);vec4 ir=pq(5);
  vec3 wh=mix(vec3(.80,.77,.73),vec3(.74,.45,.38),clamp(smoothstep(1.2,2.4,r)*(.35+ir.a*1.2)+ir.a*.35*smoothstep(.45,.6,vn(vec3(an*9.,r*4.,sd*7.))),0.,1.));
  vec3 iris=ir.rgb*(.55+.9*vn(vec3(an*13.,r*1.4,sd*3.+age))*(.5+.5*r))*mix(1.35,.35,smoothstep(.72,1.,r));c=mix(iris,wh,smoothstep(.92,1.04,r));c=mix(vec3(.012),c,smoothstep(.36,.44,r));c*=mix(.42,1.,smoothstep(.75,.0,d.y));gRough=.08;
  vec2 hl=vec2(d.x+.16,d.y-.2);c+=smoothstep(.11,.05,length(hl))*.55;}
 else if(sl==2.){float f=fract(vBP.x*760.+vBP.y*90.);if(f>.62||pq(12).a<.5&&f>.4)discard;c=vec3(.02,.016,.014);}
 else if(sl==3.){c=mix(vec3(.72,.67,.56),vec3(.5,.4,.24),pq(6).a>.95?.8:.1*age);c*=.55;gRough=.25;}
 else{
  // skin hidden beneath clothes
  int hf=int(pq(8).z+.5);float ax=abs(vBP.x);if((hf&8)==8&&ax>.2&&vBP.y<1.25&&length(vec2(ax-.18,vBP.y-1.3))<.385)discard;if(vBP.y<.79&&ax<.22&&((hf&1)==1||(hf&128)==128&&vBP.y>.56||(hf&256)==256&&vBP.y>.5))discard;if(vBP.y<(( hf&4)==4?.15:.075)&&ax<.22&&(hf&2)==2)discard;
  c=sk.rgb;float lum=dot(c,vec3(.33));float n1=vn(vBP*38.),n2=vn(vBP*150.),n3=vn(vBP*11.);
  c*=.93+.1*n3+.06*n1;c=mix(c,c*vec3(1.08,.9,.86),(.25+.5*n1)*.6);
  float red=vM.y*(.55+.5*n1);vec4 ex=pq(12);red*=1.+ex.g*1.1;c=mix(c,c*vec3(1.1,.66,.58),clamp(red*.75,0.,.95));
  float lp=smoothstep(.25,.75,vM.x);vec3 lc=mix(c*vec3(.96,.60,.56),ex.r>.5?vec3(.42,.06,.08):c*vec3(.95,.55,.52),ex.r*.75);lc=mix(lc,c*vec3(.95,.74,.69),(1.-ex.a)*.6);c=mix(c,lc*(.88+.2*vn(vec3(vBP.x*420.,vBP.y*60.,1.))),lp);
  // freckles, spots and lines come with years
  float fr=smoothstep(.72,.86,vn(vBP*vec3(210.)))*vM2.a;c=mix(c,c*vec3(.72,.55,.42),fr*(ex.b*.5+age*.12)*smoothstep(.12,.3,lum));
  float hv=smoothstep(.76,.84,vn(vBP*vec3(95.)+9.))*step(.6,age);c=mix(c,c*vec3(.82,.7,.6),hv*.45);
  // hair just under the skin
  float dots=.55+.45*step(.42,vn(vBP*vec3(620.,480.,620.)));{vec2 cr=vec2(vBP.x-.012,vBP.z+.055);float an=atan(cr.x,cr.y),sr=vn(vec3(an*34.,length(cr)*26.,vBP.y*22.))*.6+vn(vec3(an*90.,length(cr)*40.,vBP.y*30.))*.4;hrc.rgb*=vec3(1.09,1.,.82)*mix(1.,.62+.62*sr,step(.5,hrc.a));}c=mix(c,mix(hrc.rgb*.84,c,.16),smoothstep(.15,.9,vM.w+(n2-.5)*.35)*hrc.a*(.85+.15*n2));vec3 bc=mix(pq(13).rgb,vec3(lum*.55),.35);c=mix(c,bc,vM.z*pq(6).a*(.35+.4*dots));
  c*=1.-vM2.x*(.22+.3*age+.1*ex.g);c=mix(c,c*vec3(1.2,1.0,.95)+.04,vM2.y*.55);c=mix(c,vec3(.10,.025,.02),vM2.z*.92);
  // forehead lines, crow's feet and the creases beside the mouth
  float wv=vBP.y+.0022*sin(vBP.x*70.+n3*5.);float fl=pow(.5+.5*sin(wv*760.),7.)*smoothstep(1.533,1.541,vBP.y)*smoothstep(1.577,1.563,vBP.y)*smoothstep(.052,.03,ax)*step(.06,vBP.z);
  vec2 q=vec2(ax-.047,vBP.y-1.505);float cr=pow(.5+.5*sin(atan(q.y,q.x)*17.),6.)*smoothstep(.003,.008,length(q))*smoothstep(.022,.010,length(q))*step(0.,q.x)*step(.03,vBP.z);
  float ln=clamp(fl+cr,0.,1.)*vM2.a*smoothstep(.22,.75,age);c*=1.-.24*ln;
  gBump=near1*(n2*.00016+vn(vBP*420.)*.00012)*vM2.a-ln*.0009+near1*vn(vBP*260.)*.00012;
  float dirt=pq(8).w;if(dirt>.0){float g=smoothstep(.42,.75,vn(vBP*22.)*.6+vn(vBP*70.)*.4);c=mix(c,c*vec3(.62,.5,.4),g*dirt*.75);c=mix(c,vec3(.03,.025,.02),vM2.y*dirt*.6);}
  gRough=mix(.56,.40,vM2.a*smoothstep(.03,.0,ax)*.7+ex.g*.15);gRough=mix(gRough,.36,lp);}
#elif KIND==1
 vec3 r=vR;float ax=abs(r.x);bool top=vSl<1.5,leg=vSl>1.5&&vSl<3.5;vec4 tp=pq(2),lg=pq(3);int hf=int(pq(8).z+.5);c=vSl<.5?tp.rgb:vSl<1.5?tp.rgb:lg.rgb;vec3 c2=pq(6).rgb;float seam=0.;
 float weave=sin(r.x*2400.+r.z*2400.)*sin(r.y*2400.);float n1=vn(r*26.),n2=vn(r*90.);
 #if PART==0
  if((hf&16)==16&&r.y<.93)discard; // the top of a dress stops at the waist
  if((hf&32)==32&&ax>.158&&r.y>.9)discard;if((hf&512)==512&&(r.z<.02||ax>.075+.03*smoothstep(1.,1.3,r.y)||r.y<.8))discard;
  float arm=smoothstep(.17,.2,ax);
  if(pt==1)c=mix(c,c2,step(.5,fract((r.y+arm*r.x)*17.)));else if(pt==2){float a=step(.55,fract((r.y+arm*ax)*19.)),b=step(.55,fract((r.x+r.z*1.0)*19.));c=mix(c,c2,.42*a+.42*b);c*=1.-.12*step(.93,fract(r.y*38.));}else if(pt==3)c=mix(c,c2,step(.84,fract(atan(r.x,r.z)*9.))*.6*(1.-arm));else if(pt==4){vec2 q=fract(vec2(r.x+r.z*.8,r.y)*24.+vec2(step(.5,fract(r.y*12.))*.5,0.))-.5;c=mix(c,c2,1.-smoothstep(.2,.26,length(q)));}else if(pt==5)c=mix(c,c2,step(1.13,r.y));else if(pt==6)c=mix(c,c2,step(.04,ax)*step(abs(r.y-1.16-ax*.9),.03));
  else if(pt==8){vec2 q=vec2(r.x,r.y-1.13);float d=length(q*vec2(1.,1.15));float s=step(0.,r.z)*smoothstep(.062,.058,d)*(.55+.45*step(.35,vn(vec3(q*70.,3.))));c=mix(c,c2,s*.85);} // a faded print on the chest
  float nk=length(vec2(r.x,r.z-.006));seam+=(1.-smoothstep(.0,.0016,abs(nk-.0905)))*step(1.2,r.y)*step(ax,.12);if(PARTN==0){c*=1.-.10*step(nk,.0905)*step(1.2,r.y);}
  seam+=1.-smoothstep(.0,.0013,abs(r.y-(PARTN==0?.815:.80)));
  if(PARTN==1&&r.z>0.&&ax<.03){seam+=(1.-smoothstep(0.,.0014,abs(ax-.0165)))*.8;vec2 q=vec2(r.x,mod(r.y-.80+.04,.082)-.041);float bt=smoothstep(.0062,.0052,length(q));c=mix(c,mix(c2,vec3(.8),.4),bt);gBump+=bt*.0008;if(ax<.0015)c*=.75;}
  if(PARTN<2&&r.z>.05&&hf<64){vec2 q=abs(vec2(r.x-.078,r.y-1.165))-vec2(.03,.034);float bx=max(q.x,q.y);if(PARTN==1){seam+=1.-smoothstep(.0,.0015,abs(bx));c*=1.-.03*step(bx,0.);}}
  c*=mix(1.,.72,smoothstep(.05,.0,abs(ax-.165))*smoothstep(1.22,1.13,r.y)*smoothstep(1.0,1.1,r.y));
  gRough=.92;
 #elif PART==1
  if((hf&64)==64&&r.y>.835)discard; // tucked out of sight beneath a loose shirt
  if(PARTN==4&&(hf&64)==0){if(r.y>.905)discard;seam+=1.-smoothstep(0.,.0015,abs(r.y-.872));c*=1.+.05*sin((r.x+r.z)*900.)*step(.872,r.y);}
  float dn=pq(4).a;c*=.90+.16*n1;if(dn>.5){c=mix(c,c*1.55+.03,smoothstep(.5,.9,n1)*.25+.3*smoothstep(.11,.0,abs(r.y-.62))*step(0.,r.z)*smoothstep(.07,.0,abs(ax-.1)));c*=.94+.12*step(.5,fract((r.x+r.z+r.y*1.4)*420.));}
  seam+=(1.-smoothstep(0.,.0016,abs(r.z+.006)))*step(.1,ax)*.8;seam+=(1.-smoothstep(0.,.0014,abs(r.y-(PARTN==4?.53:.068))));if(r.y>.72&&r.z>0.){float pk=length(vec2(ax-.165,r.y-.90))-.062;seam+=(1.-smoothstep(0.,.0015,abs(pk)))*.9+(1.-smoothstep(0.,.0015,abs(pk-.006)))*.6;seam+=(1.-smoothstep(0.,.0014,abs(ax-.0)))*step(.79,r.y);}
  if(r.y>.72&&r.z<0.){vec2 q=abs(vec2(ax-.075,r.y-.835))-vec2(.038,.042);seam+=(1.-smoothstep(0.,.0015,abs(max(q.x,q.y))));}
  c*=mix(1.,.6,smoothstep(.05,.0,ax)*smoothstep(.83,.76,r.y)*smoothstep(.55,.74,r.y));gRough=.93;
 #elif PART==2
  c=(hf&16)==16?tp.rgb:lg.rgb;if((hf&16)==16){if(pt==1)c=mix(c,c2,step(.5,fract(r.y*17.)));else if(pt==2)c=mix(c,c2,.42*step(.55,fract(r.y*19.))+.42*step(.55,fract((r.x+r.z)*19.)));else if(pt==4){vec2 q=fract(vec2(r.x+r.z*.8,r.y)*24.+vec2(step(.5,fract(r.y*12.))*.5,0.))-.5;c=mix(c,c2,1.-smoothstep(.2,.26,length(q)));}else if(pt==3)c=mix(c,c2,step(.84,fract(atan(r.x,r.z)*9.))*.6);}
  else if(r.y>.835&&(hf&64)==64)discard;seam+=1.-smoothstep(0.,.0014,abs(r.y-.455));if((hf&16)==16)c*=1.-.35*smoothstep(.012,.0,abs(r.y-.935));gRough=.9;
 #elif PART==3
  c=pq(14).rgb;gRough=.86;c*=.86+.22*n1;if(r.z>0.&&PARTN!=6){if(ax<.02+.03*smoothstep(1.0,1.3,r.y))discard;seam+=1.-smoothstep(0.,.0016,abs(ax-(.036+.03*smoothstep(1.0,1.3,r.y))));} // hangs open
  if(PARTN==6&&r.z>0.&&ax<.03+.05*smoothstep(.95,.6,r.y))discard;
  if(r.z>.0){vec2 q=abs(vec2(ax-.105,r.y-(PARTN==6?.80:1.12)))-vec2(.042,PARTN==6?.05:.036);float bx=max(q.x,q.y);seam+=1.-smoothstep(0.,.0018,abs(bx));gBump+=.0008*step(bx,0.);}
 #elif PART==5
  if(ax>.215&&r.y<1.2||r.y<.80)discard;{c=sk.rgb;float m1=vn(vBP*38.),m3=vn(vBP*11.);c*=.93+.1*m3+.06*m1;c=mix(c,c*vec3(1.08,.9,.86),(.25+.5*m1)*.6);
   vec2 np=vec2(ax-.098,r.y-1.172);float nd=length(np*vec2(1.,1.1))*step(0.,r.z)+step(r.z,0.);c=mix(c,c*vec3(.72,.46,.42),smoothstep(.0145,.0115,nd)*.85);gBump+=smoothstep(.006,.002,nd)*.0012;
   vec2 nv=vec2(r.x,r.y-.955);float nl=length(nv*vec2(1.25,.8))*step(0.,r.z)+step(r.z,0.);c*=1.-.62*smoothstep(.0085,.0035,nl);
   float ch=smoothstep(.10,.02,length(vec2(ax*.8,(r.y-1.19)*1.1)))+smoothstep(.016,.004,ax)*step(r.y,1.16)*.7;c=mix(c,pq(1).rgb*.8,step(0.,r.z)*clamp(ch,0.,1.)*step(.60,vn(vec3(r.x*520.,r.y*190.,3.)))*.5);
   c*=1.-.16*smoothstep(.010,.0,ax)*step(0.,r.z)*smoothstep(.98,1.05,r.y)*smoothstep(1.2,1.1,r.y);c*=1.-.13*exp(-pow((r.y-1.142+ax*ax*2.)/.012,2.))*step(0.,r.z)*step(.02,ax)*step(ax,.15);c*=1.-.14*smoothstep(.013,.0,ax)*step(r.z,0.);
   float rb=sin((r.y+ax*.25)*190.);c*=1.+.022*rb*smoothstep(.05,.09,ax)*step(1.0,r.y)*step(r.y,1.12);gRough=.56;}
 #elif PART==4
  c=pq(15).rgb;
  #if PARTN==8
  float bnd=step(abs(r.y-.93),.02)+step(abs(r.y-1.05),.02)+step(abs(ax-.09),.016)*step(1.05,r.y);c=mix(c,vec3(.82,.84,.82),clamp(bnd,0.,1.));gRough=mix(.8,.3,clamp(bnd,0.,1.));
  #endif
 #endif
 #if PART!=5
 c*=1.-.22*clamp(seam,0.,1.);gBump-=seam*.0007;gBump+=near1*weave*.00005+near1*(vn(r*vec3(60.,24.,60.))-.5)*.0011;
 c*=.955+.06*n1+.02*weave*near1;
 #endif
 float dirt=pq(8).w;if(dirt>.0){float g=smoothstep(.30,.80,vn(r*9.+3.)*.55+vn(r*37.)*.3+vn(r*120.)*.15);c=mix(c,c*vec3(.70,.61,.52),g*dirt*.8);float st=smoothstep(.70,.80,vn(r*vec3(17.,12.,17.)+17.)*.85+.15*n2);c=mix(c,c*vec3(.62,.50,.40),st*dirt*.7);if(PART==1||PART==3)c=mix(c,vec3(.19,.14,.09),dirt*.55*smoothstep(.34,.05,r.y)*(.5+.5*n2));float wear=smoothstep(.55,.95,vn(r*24.+40.)*.6+n2*.4);c=mix(c,c*1.22+.012,wear*dirt*.5);}
 if(!gl_FrontFacing)c*=.42;
#elif KIND==2
 if(PARTN==0&&vBP.y>1.558&&(int(pq(8).z+.5)&1024)==1024)discard;vec4 tx=texture2D(tH,vU);float df=length(vViewPosition);if(tx.a<mix(.42,.16,smoothstep(2.,14.,df)))discard;
 vec3 hc=PARTN==1?pq(13).rgb:PARTN==2?mix(hrc.rgb,pq(0).rgb*.35,.45):hrc.rgb;float n1=vn(vBP*30.);c=hc*vec3(1.09,1.,.82)*(.46+.75*tx.r)*(.62+.62*vM.x)*(.72+.42*vU.y);
 if(PARTN<2){float gy=pq(13).a;c=mix(c,vec3(dot(c,vec3(.4)))*1.7+.05,gy*step(.5,h31(vec3(floor(vU.x*60.),floor(vBP.x*300.),floor(vBP.z*300.))))); } gRough=.66+.2*(1.-tx.r);c=mix(c,vec3(dot(c,vec3(.4,.4,.2))),.12);
#else
 c=pq(4).rgb;float n1=vn(vBP*60.);if(vSl>5.5){vec3 so=pq(4).rgb;float lm=dot(so,vec3(.33));c=PARTN==1?vec3(.05,.045,.04):mix(vec3(.75,.73,.68),vec3(.12,.1,.09),step(lm,.45)*.8);c*=.86+.14*step(.5,fract(vBP.z*90.));gRough=.8;}
 else{gRough=PARTN==1?.62:.55;c*=.86+.2*n1;float ax=abs(abs(vBP.x)-.1);if(vBP.y>.045&&vBP.z>.02&&vBP.z<.11&&ax<.018){float l=step(.55,fract(vBP.z*68.+ax*14.));c=mix(c,dot(c,vec3(.33))>.45?c*.55:c*2.2+.12,l*.8);gBump+=l*.0008;}gBump-=.0006*(1.-smoothstep(0.,.002,abs(vBP.z-.112)));}
 float dirt=max(pq(8).w,.12);c=mix(c,vec3(.17,.13,.09),dirt*.8*smoothstep(.09,.01,vBP.y)*(.4+.6*vn(vBP*45.)));
#endif
 diffuseColor.rgb=max(c,vec3(0.));}
`;
const NBUMP=`
#include <normal_fragment_begin>
{vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);float hx=dFdx(gBump),hy=dFdy(gBump);vec3 r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);if(abs(dt)>1e-12){vec3 g=sign(dt)*(hx*r1+hy*r2);vec3 nq=abs(dt)*normal-g;float nl=dot(nq,nq);if(nl>1e-24&&nl<1e24){vec3 nw=mix(normal,nq*inversesqrt(nl),.85);normal=nw*inversesqrt(max(dot(nw,nw),1e-8));}}}
`;
/* light that soaks into skin and comes back out warm, and the soft edge that cloth has */
const GLOW=`
#if KIND==0||KIND==1&&PART==5
 if(KIND==1||vSl<.5){float f=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.2);outgoingLight+=diffuseColor.rgb*vec3(.55,.16,.09)*f*.42*(.25+dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,vec3(.33)));outgoingLight=mix(outgoingLight,outgoingLight*vec3(1.05,.985,.96),.6);}
#elif KIND==1
 {float f=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);outgoingLight+=diffuseColor.rgb*f*.10*(reflectedLight.indirectDiffuse+reflectedLight.directDiffuse*.4);}
#endif
#if KIND==2
 {vec3 hu=diffuseColor.rgb/max(1e-4,dot(diffuseColor.rgb,vec3(.33)));outgoingLight=mix(outgoingLight,hu*dot(outgoingLight,vec3(.33)),.8);}
#endif
#include <opaque_fragment>
`;
const f3=a=>a.map(v=>v.toFixed(5)).join(',');
function rig(m,u,def,depth){m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);const D=Object.entries(def).map(([k,v])=>`#define ${k} ${v}\n`).join('');let v=s.vertexShader;const ex=(def.KIND===0?'attribute vec4 aM;attribute vec4 aM2;':def.KIND===2?'attribute vec4 aM;attribute vec2 aUv;':def.KIND===1?'attribute vec3 aR;':'');
    v=v.replace('#include <common>','#include <common>\n'+D+VPARS+ex+(depth?(def.KIND===2?'varying vec2 vU;':'varying vec3 vR;varying float vRf;'):'varying vec3 vBP;varying vec3 vR;flat varying float vSl;flat varying int vRw;varying vec4 vM;varying vec4 vM2;varying vec2 vU;varying vec3 vN0;'));
    if(depth)v=v.replace('#include <begin_vertex>',VBODY+'vec3 transformed=(bm*vec4(P0,1.)).xyz;'+(def.KIND===2?'vU=aUv;':def.KIND===1?'vR=aR;vRf=pr(8).z;':'vR=position;vRf=pr(8).z;'));
    else v=v.replace('#include <beginnormal_vertex>',VBODY+'vec3 objectNormal=normalize(mat3(bm)*normalize(N0+vec3(0.,1e-7,0.))+vec3(0.,1e-7,0.));').replace('#include <begin_vertex>',`vec3 transformed=(bm*vec4(P0,1.)).xyz;vBP=position;vSl=${def.KIND===0?'aN.w':def.KIND===1?(def.PART===1||def.PART===2?'2.':'0.'):'aN.w'};vRw=int(aRow+.5);vN0=N0;vU=vec2(0.);vM=vec4(0.);vM2=vec4(0.);vR=position;`+(def.KIND===0?'vM=aM;vM2=aM2;':def.KIND===2?'vM=aM;vU=aUv;':def.KIND===1?'vR=aR;':''));
    s.vertexShader=v;let f=s.fragmentShader;
    if(depth){if(def.KIND===2)f=f.replace('#include <common>','#include <common>\nvarying vec2 vU;uniform sampler2D tH;').replace('#include <clipping_planes_fragment>','if(texture2D(tH,vU).a<.3)discard;');else if(def.KIND===1)f=f.replace('#include <common>','#include <common>\nvarying vec3 vR;varying float vRf;').replace('#include <clipping_planes_fragment>',def.PART===0?'{int hf=int(vRf+.5);if((hf&16)==16&&vR.y<.93||(hf&32)==32&&abs(vR.x)>.158&&vR.y>.9)discard;}':'');else f=f.replace('#include <common>','#include <common>\nvarying vec3 vR;varying float vRf;');}
    else f=f.replace('#include <common>','#include <common>\n'+D+`#define EYEL ${f3(HD.eye[0])}\n#define EYER ${f3(HD.eye[1])}\n`+FPARS).replace('#include <color_fragment>',FCOL).replace('#include <roughnessmap_fragment>','float roughnessFactor=gRough;').replace('#include <normal_fragment_begin>',NBUMP).replace('#include <opaque_fragment>',GLOW);
    s.fragmentShader=f;};const key='hum'+JSON.stringify(def)+(depth?1:0);m.customProgramCacheKey=()=>key;return m;}
/* which shader each piece uses */
const DEF={body:{KIND:0},tee:{KIND:1,PART:0,PARTN:0},shirt:{KIND:1,PART:0,PARTN:1},chest:{KIND:1,PART:5,PARTN:9},jacket:{KIND:1,PART:3,PARTN:5},tail:{KIND:1,PART:3,PARTN:6},pants:{KIND:1,PART:1,PARTN:3},shorts:{KIND:1,PART:1,PARTN:4},skirt:{KIND:1,PART:2,PARTN:3},vest:{KIND:1,PART:4,PARTN:7},hivis:{KIND:1,PART:4,PARTN:8},shoe:{KIND:3,PARTN:0},boot:{KIND:3,PARTN:1}};
const defOf=(k,l)=>({...(DEF[k]||{KIND:2,PARTN:k[0]==='b'?k[1]==='r'?2:1:0}),FACE:l<2?1:0});
/* ---------- things people wear and carry ---------- */
function bits(){const P={},w=W,g8=shade('#ffffff',-.18),mk=(k,f)=>{const g=new GB();f(g);P[k]=g.geo();};
  /* the original, the way he looked the night the town first went 3D: turned wood, salt-shaker shoulders and a helmet for hair. One stiff piece to a bone */
  {const eg=(g,c,R,n=18)=>g.loft(R,n,c),sk=[[-.044,.020,.026,0,.012],[-.030,.045,.056,0,.010],[-.004,.064,.080,0,.006],[.030,.076,.094,0,.002],[.070,.082,.101],[.110,.080,.098,0,-.003],[.145,.064,.080,0,-.006],[.168,.036,.046,0,-.008],[.178,.004,.005,0,-.008]];
  mk('k_hea',g=>{eg(g,w,sk,22);for(const q of[-1,1])g.ball(q*.083,.052,-.006,.010,.024,.016,g8,8);g.loft([[.024,.0125,.004,0,.110],[.034,.011,.013,0,.104],[.074,.005,.004,0,.099]],8,shade('#ffffff',-.06));});
  mk('k_eye',g=>{for(const q of[-1,1]){g.ball(q*.034,.064,.0885,.0155,.0105,.008,w,10);g.ball(q*.034,.064,.0945,.0066,.0086,.0045,C('#17130f'),8);}});
  mk('k_shu',g=>{for(const q of[-1,1])g.box(q*.034,.062,.0945,.028,.003,.006,C('#17130f'));});
  mk('k_brw',g=>{for(const q of[-1,1])g.box(q*.035,.087,.0935,.034,.0065,.008,w);});
  const hel=(g,lo,up,z)=>{const N=22,rows=[];for(let j=0;j<=7;j++)rows.push(j/7);const at=(t,u)=>{const a=t*Math.PI*2,fr=Math.max(0,Math.cos(a)),y0=lo+(.108-lo)*ss(.30,.52,Math.cos(a)),y=y0+(.186+up-y0)*u,c=Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,(y-.075)/(.112+up)),2.4)));return[Math.sin(a)*(.0885*c+.0005),y,Math.cos(a)*(.108*c+.0005)-.004+fr*z*u*(1-u)*4];};for(let j=0;j<7;j++)for(let i=0;i<N;i++){const a=at(i/N,j/7),b=at((i+1)/N,j/7),c=at((i+1)/N,(j+1)/7),d=at(i/N,(j+1)/7);g.quad(a,b,c,d,w);}};
  mk('k_hs',g=>hel(g,.038,0,0));mk('k_hl',g=>hel(g,-.085,.004,0));mk('k_ht',g=>hel(g,.040,.040,.020));mk('k_hm',g=>{hel(g,.038,0,0);g.box(0,-.045,-.094,.125,.17,.030,w);});
  mk('k_brd',g=>g.loft([[-.066,.030,.036,0,.036],[-.056,.050,.056,0,.036],[-.02,.070,.074,0,.026],[.012,.078,.082,0,.016]],14,w));
  mk('k_tsh',g=>g.box(0,.012,.0965,.052,.013,.014,w));
  mk('k_nec',g=>eg(g,w,[[-.055,.054,.056],[.0,.049,.051,0,.002],[.09,.047,.050,0,.006]],16));
  mk('k_tor',g=>eg(g,w,[[-.075,.128,.094],[-.01,.124,.091],[.12,.126,.094],[.25,.142,.102],[.34,.152,.102],[.395,.140,.092],[.435,.096,.074],[.462,.058,.058]],24));
  mk('k_ves',g=>eg(g,w,[[-.06,.136,.102],[.0,.133,.100],[.12,.135,.103],[.25,.150,.111],[.34,.158,.110],[.395,.146,.100],[.43,.104,.084]],24));
  mk('k_pel',g=>{eg(g,w,[[-.115,.060,.062],[-.095,.110,.088],[-.04,.146,.104],[.02,.142,.102],[.055,.132,.098]],22);g.ball(0,-.055,.030,.060,.060,.062,w,12);});
  mk('k_thi',g=>eg(g,w,[[-.392,.050,.052],[-.36,.056,.058],[-.2,.066,.070],[-.03,.079,.085],[.035,.070,.076],[.06,.040,.044]],16));
  mk('k_sht',g=>eg(g,w,[[-.262,.083,.088],[-.24,.083,.088],[-.03,.087,.093],[.035,.077,.083],[.06,.044,.048]],16));
  mk('k_shi',g=>eg(g,w,[[-.365,.040,.043],[-.2,.047,.051],[-.02,.053,.056],[.03,.044,.047],[.05,.018,.02]],16));
  mk('k_sho',g=>{g.box(0,-.040,-.015,.088,.075,.135,w);g.box(0,-.0525,.105,.088,.050,.125,w);g.box(0,-.078,.045,.094,.014,.262,shade('#ffffff',-.45));});
  mk('k_arm',g=>eg(g,w,[[-.272,.046,.046],[-.262,.047,.047],[-.1,.050,.051],[.02,.053,.054],[.045,.047,.048],[.058,.026,.027],[.060,.004,.004]],16));
  mk('k_for',g=>eg(g,w,[[-.236,.027,.028],[-.1,.036,.037],[-.005,.043,.043],[.02,.036,.036],[.034,.014,.014]],14));
  mk('k_han',g=>{eg(g,w,[[-.128,.006,.009],[-.115,.012,.018],[-.05,.021,.029],[.0,.027,.028],[.012,.020,.020]],12);});
  mk('k_hat',g=>{const d=shade('#ffffff',-.12);g.loft([[.052,.168,.170],[.058,.170,.172],[.063,.150,.152],[.066,.098,.112]],30,[d,w,w,w]);g.loft([[.050,.097,.110],[.10,.093,.105],[.150,.082,.094],[.164,.066,.078],[.168,.030,.036],[.168,.003,.003]],26,w);g.loft([[.066,.0985,.1125],[.084,.0970,.1105]],26,shade('#ffffff',-.38),null,0);});
  mk('k_pak',g=>{g.box(0,.215,-.165,.245,.36,.125,w);g.ball(0,.393,-.165,.120,.050,.060,w,14);g.box(0,.125,-.240,.180,.150,.035,g8);g.box(0,.192,-.243,.188,.012,.042,shade('#ffffff',-.3));for(const q of[-1,1]){let p=[q*.085,.40,-.105];for(const e of[[q*.082,.442,-.035],[q*.082,.436,.040],[q*.086,.385,.082],[q*.090,.30,.090],[q*.092,.17,.086],[q*.108,.09,.062],[q*.128,.05,-.02],[q*.115,.045,-.11]]){g.bar(p,e,.0135,g8,6);p=e;}}});}
  mk('hat',g=>{const R=[],N=30;for(let i=0;i<2;i++)R.push([.062+i*.006,.150+i*.002,.170+i*.002]);g.loft([...R,[.074,.105,.123],[.088,.101,.12],[.092,.099,.118]],N,[w,w,g8,shade('#ffffff',-.5),shade('#ffffff',-.5)]);g.loft([[.092,.098,.117],[.13,.091,.112],[.155,.074,.1],[.166,.048,.08],[.160,.02,.06],[.152,.006,.04]],N,[w,w,w,w,g8,g8]);});
  mk('cap',g=>{g.loft([[.040,.097,.119,0,.001],[.075,.0965,.118,0,.001],[.115,.08,.099,0,-.003],[.146,.045,.056,0,-.008],[.156,.008,.01,0,-.008]],24,w);for(let i=0;i<10;i++){const a=-1+i*.2,b=a+.2,q=x=>.105+Math.sqrt(Math.max(0,1-x*x))*.082;g.quad([a*.08,.048,.075],[b*.08,.048,.075],[b*.075,.04-Math.abs(b)*.006,q(b)],[a*.075,.04-Math.abs(a)*.006,q(a)],g8);g.quad([a*.075,.036-Math.abs(a)*.006,q(a)],[b*.075,.036-Math.abs(b)*.006,q(b)],[b*.08,.044,.075],[a*.08,.044,.075],shade('#ffffff',-.45));}g.ball(0,.157,-.008,.008,.005,.008,g8,6);});
  mk('beanie',g=>{g.loft([[.03,.094,.113,0,-.006],[.034,.1,.119,0,-.006],[.07,.1,.119,0,-.006],[.074,.095,.113,0,-.006],[.12,.082,.098,0,-.008],[.155,.048,.058,0,-.01],[.168,.01,.012,0,-.01]],26,[g8,w,w,g8,w,w,w]);g.ball(0,.18,-.01,.024,.022,.024,g8,10);});
  mk('pith',g=>{const s=shade('#ffffff',-.18);g.loft([[.03,.165,.20,0,-.012],[.036,.168,.203,0,-.012],[.062,.118,.142],[.078,.104,.124],[.12,.098,.117],[.155,.076,.094],[.176,.04,.05],[.182,.012,.014],[.196,.012,.014],[.2,.004,.004]],28,[w,w,w,s,w,w,w,w,w,w]);for(let i=0;i<6;i++){const a=i*Math.PI/6;g.bar([Math.cos(a)*.1,.115,Math.sin(a)*.118],[-Math.cos(a)*.1,.115,-Math.sin(a)*.118],.002,s,3);}g.loft([[.066,.114,.136],[.086,.107,.128]],26,C('#8a7a52'),null,0);});
  mk('sun',g=>{g.loft([[.045,.205,.215],[.052,.206,.216],[.066,.12,.135],[.072,.1,.12],[.15,.086,.104],[.17,.055,.07],[.173,.01,.01]],30,[w,w,w,shade('#ffffff',-.4),w,w,w]);});
  mk('hard',g=>{g.loft([[.045,.118,.145,0,.008],[.05,.12,.147,0,.008],[.056,.101,.12],[.1,.093,.112],[.145,.06,.074],[.16,.01,.012]],26,w);g.box(0,.152,-.004,.026,.022,.13,w);});
  mk('turban',g=>{const K=11;g.loft([[.028,.092,.112],[.05,.106,.124],[.09,.110,.127],[.125,.088,.103],[.15,.055,.066],[.162,.02,.024]],26,w);for(let i=0;i<K;i++){const u=i/(K-1),y=.036+u*.112,e=Math.sqrt(Math.max(0,1-Math.pow((y-.055)/.112,2))),a=.108*e,b=.125*e,m=new M4().makeRotationZ((i%2?-1:1)*(.17-.07*u)).setPosition((i%2?1:-1)*.003,0,.004);g.loft([[y-.013,a*.96,b*.96],[y-.005,a+.005,b+.005],[y+.006,a+.004,b+.004],[y+.014,a*.95,b*.95]],26,[g8,w,w,g8],m);}});
  mk('glasses',g=>{const d=C('#1c1c20');for(const s of[-1,1]){let p=null;for(let i=0;i<=14;i++){const a=i/14*6.283,q=[s*.0325+Math.cos(a)*.0205,.0125+Math.sin(a)*.0165,.1065-Math.abs(s*.0325+Math.cos(a)*.0205)*.06];if(p)g.bar(p,q,.0014,d,4);p=q;}g.bar([s*.053,.015,.103],[s*.08,.012,.0],.0016,d,4);}g.bar([-.012,.015,.1075],[.012,.015,.1075],.0015,d,4);});
  mk('shades',g=>{const d=C('#121216');for(const s of[-1,1]){g.ball(s*.0325,.012,.1005,.0215,.0155,.006,d,12);g.bar([s*.053,.015,.1],[s*.08,.012,.0],.0022,d,4);}g.bar([-.013,.016,.105],[.013,.016,.105],.002,d,4);});
  mk('pack',g=>{g.box(0,.24,-.15,.25,.34,.12,w);g.ball(0,.4,-.15,.125,.06,.06,w,12);g.ball(0,.09,-.15,.125,.04,.058,w,12);g.box(0,.16,-.222,.19,.15,.045,g8);g.box(0,.225,-.247,.17,.012,.006,C('#c9b48c'));for(const s of[-1,1])g.bar([s*.135,.2,-.15],[s*.135,.32,-.15],.02,g8,6);for(const s of[-1,1]){let p=[s*.088,.43,-.085];for(const q of[[s*.09,.474,-.03],[s*.09,.462,.03],[s*.09,.412,.086],[s*.091,.35,.118],[s*.093,.285,.156],[s*.094,.235,.172],[s*.096,.17,.163],[s*.1,.1,.146],[s*.135,.055,.108],[s*.168,.05,.02],[s*.12,.06,-.09]]){g.bar(p,q,.0135,g8,6);p=q;}}});
  mk('bag',g=>{g.box(.2,-.12,.02,.07,.2,.24,w);g.box(.2,-.01,.02,.075,.03,.25,g8);let p=[.2,.015,.09];for(const q of[[.165,.085,.122],[.1,.185,.165],[.03,.285,.158],[-.04,.375,.12],[-.08,.445,.055],[-.088,.476,-.015],[-.07,.43,-.09],[.0,.325,-.115],[.08,.205,-.105],[.15,.085,-.083],[.2,.015,-.045]]){g.bar(p,q,.007,g8,5);p=q;}});
  mk('vest',g=>{g.loft([[-.055,.153,.114],[.02,.15,.111],[.11,.147,.108],[.2,.155,.112,0,.004],[.28,.166,.117,0,.008],[.345,.174,.116,0,.006],[.395,.166,.102],[.43,.12,.082,0,-.004]],24,w);});
  mk('hivis',g=>{g.loft([[-.055,.155,.116],[.1,.149,.11],[.2,.157,.114,0,.004],[.28,.168,.119,0,.008],[.345,.176,.118,0,.006],[.395,.168,.104],[.435,.12,.082,0,-.004]],24,w);const s=C('#dfe6ea');for(const[y,a,b]of[[.04,.1535,.1145],[.16,.1545,.1145]])g.loft([[y,a+.001,b+.001],[y+.035,a+.002,b+.002]],24,s,null,0);for(const q of[-1,1])g.bar([q*.085,.18,.118],[q*.085,.42,.075],.014,s,4);});
  /* the back of a coat collar, round the nape and lying on the shoulders */
  mk('collr',g=>{const n=18,A=2.15,R=[[.345,.150,.112,-.030],[.395,.118,.098,-.026],[.445,.088,.082,-.018],[.480,.082,.078,-.014],[.476,.092,.088,-.016],[.430,.112,.104,-.024],[.385,.146,.122,-.032]],P9=(i,k)=>{const[h,a,b,z]=R[i],t=-A+k/n*2*A,e=Math.abs(t)/A,y=h-.05*e*e*(i>1&&i<5?1:.2);return[Math.sin(t)*a,y,z-Math.cos(t)*b];};for(let i=0;i+1<R.length;i++)for(let k=0;k<n;k++){const q=[P9(i,k),P9(i,k+1),P9(i+1,k+1),P9(i+1,k)];g.quad(...q,shade(w,i>3?-.06:0));g.quad(q[3],q[2],q[1],q[0],shade(w,-.12));}});
  mk('apron',g=>{const R=[[.33,.075,.128],[.22,.1,.128],[.05,.125,.12],[-.1,.14,.128],[-.36,.15,.15]];for(let i=0;i+1<R.length;i++){const[a,b,c]=R[i],[d,e,f]=R[i+1];for(const[u,v]of[[-1,-.5],[-.5,0],[0,.5],[.5,1]]){const z=(x,q)=>q-x*x*.035;g.quad([u*e,d,z(u,f)],[v*e,d,z(v,f)],[v*b,a,z(v,c)],[u*b,a,z(u,c)],w);}}g.box(0,-.04,.137,.16,.1,.006,g8);for(const s of[-1,1])g.bar([s*.075,.33,.125],[s*.05,.47,.02],.006,g8,4);});
  mk('tie',g=>{g.loft([[.445,.013,.008,0,.086],[.42,.016,.01,0,.1],[.4,.01,.007,0,.108],[.33,.016,.006,0,.124],[.2,.023,.006,0,.124],[.12,.026,.006,0,.12],[.09,.002,.002,0,.118]],8,w);});
  mk('can',g=>{g.box(0,-.2,.0,.19,.2,.13,C('#3f7d62'));g.box(0,-.07,0,.02,.1,.1,C('#2c5a46'));g.box(0,-.17,.17,.03,.03,.24,C('#3f7d62'));g.box(0,-.16,.29,.08,.07,.03,C('#9fb8ac'));});
  mk('umb',g=>{g.bar([-.2,-.28,.16],[-.06,.62,.05],.012,C('#4a4d50'),5);const N=12;for(let i=0;i<N;i++){const a=i/N*6.283,b=(i+1)/N*6.283,f=(t,r,h)=>[Math.cos(t)*r-.05,h,Math.sin(t)*r+.05],c=shade('#ffffff',i%2?-.12:0);g.quad(f(a,.62,.42),f(b,.62,.42),f(b,.34,.56),f(a,.34,.56),c);g.quad(f(a,.34,.56),f(b,.34,.56),f(b,.01,.63),f(a,.01,.63),c);}});
  // a bottle in a brown paper bag. The mouth of the bottle is at the origin and the rest hangs below it
  mk('jag',g=>{const G1=C('#3f7a4a'),G3=C('#2f5a36');g.loft([[-.125,.026,.026],[-.085,.0135,.0135],[-.02,.0125,.0125],[-.018,.0155,.0155],[-.004,.0155,.0155],[0,.0125,.0125]],14,G3);const N=11;for(let i=0;i<N;i++){const a=i/N*6.2832,b=(i+1)/N*6.2832,m=(a+b)/2,l=.165+.06*Math.abs(Math.sin(i*2.7+1)),p=(t,r,y)=>[Math.sin(t)*r,y,Math.cos(t)*r];g.quad(p(a,.026,-.125),p(b,.026,-.125),p(b,.036,-.158),p(a,.036,-.158),G1);g.tri(p(a,.036,-.158),p(b,.036,-.158),p(m,.036,-l-.02),G1);}});
  mk('bottle',g=>{const G1=C('#2f5a36'),pb=C('#8d6a45'),pd=C('#826140');g.loft([[-.30,.036,.036],[-.17,.036,.036],[-.125,.026,.026],[-.085,.0135,.0135],[-.02,.0125,.0125],[-.018,.0155,.0155],[-.004,.0155,.0155],[0,.0125,.0125],[-.004,.009,.009]],14,[G1,G1,G1,G1,G1,C('#c9b27a'),C('#c9b27a'),G1,C('#0b120c')]);const N=16,R=[[-.306,.034],[-.30,.043],[-.24,.045],[-.17,.043],[-.12,.035],[-.082,.022],[-.066,.029]];const P=(i,j)=>{const a=i/N*6.2832,[y,q]=R[j],k=q*(1+.1*Math.sin(i*5.1+j*2.3)+.05*Math.sin(i*9.7-j*4));return[Math.cos(a)*k,y+(j===6?.008*Math.sin(i*7.3):0),Math.sin(a)*k];};for(let j=0;j<6;j++)for(let i=0;i<N;i++)g.quad(P(i,j),P((i+1)%N,j),P((i+1)%N,j+1),P(i,j+1),(i*7+j*3)%5<2?pd:pb);});
  mk('cig',g=>{g.loft([[-.024,.0042,.0042],[0,.0042,.0042]],8,C('#c98f52'));g.loft([[-.074,.0042,.0042],[-.024,.0042,.0042]],8,C('#f4f1ea'));g.loft([[-.082,.0036,.0036],[-.074,.0043,.0043]],8,C('#ff6a26'));});
  mk('mug',g=>{const c=C('#e8e2d2'),b=C('#2f6f73');g.loft([[-.055,.033,.033],[-.05,.037,.037],[-.02,.039,.039],[.0,.039,.039],[.042,.039,.039],[.042,.034,.034],[.03,.033,.033]],16,[c,c,b,b,c,c,C('#7a4a2a')]);g.loft([[.028,.001,.001],[.03,.034,.034]],16,C('#8a5630'));let p=null;for(let i=0;i<=8;i++){const a=-1.3+i*2.6/8,q=[0,-.006+Math.sin(a)*.028,.036+Math.cos(a)*.024];if(p)g.bar(p,q,.006,c,5);p=q;}});
  // a rolled blanket on a rope, slung across the back
  mk('swag',g=>{const m=new M4().makeRotationZ(Math.PI/2-.24).setPosition(0,.2,-.185),b=w,d=shade('#ffffff',-.28),R=[];for(let i=0;i<=14;i++){const y=-.27+i*.54/14,e=Math.min(1,(.27-Math.abs(y))/.03+.75);R.push([y,(.088+.006*Math.sin(i*2.1))*e,(.08+.006*Math.cos(i*1.7))*e]);}g.loft(R,18,R.map((q,i)=>i%5===2?d:b),m);for(const s of[-1,1]){const e=[];for(let i=0;i<9;i++){const a=i*.9,q=.012+i*.0075;e.push([Math.cos(a)*q,s*.272,Math.sin(a)*q]);}for(let i=0;i<8;i++){const u=new V(...e[i]).applyMatrix4(m),v=new V(...e[i+1]).applyMatrix4(m);g.bar([u.x,u.y,u.z],[v.x,v.y,v.z],.0045,d,4);}}const rp=C('#b89a63');for(const y of[-.15,.15]){let p=null;for(let i=0;i<=16;i++){const a=i/16*6.2832,q=new V(Math.cos(a)*.097,y,Math.sin(a)*.09).applyMatrix4(m),z=[q.x,q.y,q.z];if(p)g.bar(p,z,.007,rp,5);p=z;}}let p=[.17,.13,-.13];for(const q of[[.185,.10,-.02],[.165,.12,.09],[.12,.20,.165],[.05,.29,.162],[-.02,.375,.125],[-.075,.445,.06],[-.092,.482,-.012],[-.09,.44,-.085],[-.13,.30,-.15]]){g.bar(p,q,.0085,rp,6);p=q;}
    g.loft([[-.075,.032,.032],[-.01,.034,.034],[0,.028,.028]],12,C('#8d9094'),new M4().makeTranslation(.15,.02,-.2));g.bar([.15,.02,-.2],[.15,.09,-.19],.004,rp,4);});
  // a felt hat that has been slept on
  mk('dented',g=>{const N=30,P=(R,i)=>{const a=i/N*6.2832,c=Math.cos(a),q=Math.sin(a);return[q*R[1],R[0]+(R[3]||0)*(Math.sin(a*2+.6)*.6+Math.sin(a*3+2)*.4),c*R[2]];},L=[[.050,.168,.184,.018],[.056,.17,.186,.018],[.070,.104,.122,.003],[.078,.1,.119,.002],[.092,.099,.117,0],[.13,.09,.111,.004],[.16,.074,.099,.007],[.168,.05,.078,.006],[.150,.028,.055,.004],[.143,.004,.02,0]],K=[w,w,g8,shade('#ffffff',-.6),w,w,w,g8,shade('#ffffff',-.35),shade('#ffffff',-.4)];for(let j=0;j+1<L.length;j++)for(let i=0;i<N;i++)g.quad(P(L[j],i),P(L[j],i+1),P(L[j+1],i+1),P(L[j+1],i),(i*13+j*7)%11===0?shade('#ffffff',-.22):K[j]);});
  mk('phone',g=>{g.box(0,-.09,.045,.012,.13,.065,C('#17181b'));g.box(-.007,-.09,.045,.002,.118,.056,C('#9fd0e8'));});
  return P;}

export const HAIRS=['crop','short','part','quiff','long','bob','bun','pony','curly','bald','mop','wild'];
/* ---------- who somebody is: which bodies and faces they are made from, worked out once from their description ---------- */
const EYES=['#4a2f1c','#3a2415','#5f86a6','#5c7a4a','#7a5a30','#6f8794'],GREY=new Set(['#8f8a86','#d8d3c8','#b9b3a9','#e6e2d8','#c9c4bd']),DENIM=new Set(['#33476b','#40506b','#8a94a0','#3f4c60']);
const rnd=(s,k)=>{const v=Math.sin(s*971.3+k*37.77)*43758.5453;return v-Math.floor(v);},TR=new WeakMap();
function traits(s){let q=TR.get(s);const key=s.skin+s.hair+(s.fem??'')+(s.seed||0)+(s.w||1)+(s.sc||1)+(s.dress||0)+(s.arch||'')+(s.age??'')+(s.mid??'');if(q&&q.key===key)return q;const d=s.seed===undefined?rnd(s.skin.charCodeAt(2)+s.top.charCodeAt(3)*3+(s.leg||'#').charCodeAt(1)*7,1):s.seed,r=k=>rnd(d,k),fem=s.fem??(s.long||s.dress)?1:0,kid=s.kid??((s.sc||1)<.86),c=new THREE.Color(s.skin),lum=.3*c.r+.5*c.g+.2*c.b,old=s.old??(GREY.has(s.hair)&&!kid),mid=s.mid??(!old&&!kid&&r(1)<.42),w=(s.w||1),G=fem?'f':'m';
    const T=lum>.36?'c':lum>.17?'b':'a';let H,BO;
    if(s.arch&&!fem){H=[s.arch,s.arch];BO=[s.arch,s.arch];}
    else if(kid){H=fem?(T==='c'?['k1','k3']:['k3','k1']):(T==='c'?['k0','k2']:['k2','k0']);BO=H;}
    else{const P={mc:old?['m4','m5','m3','m4']:mid?['m3','m2','m1','m5']:['m0','m1','m2','m0'],mb:old?['m10','m9','m8']:mid?['m9','m8','m10','m3']:['m9','m7','m6','m7'],ma:old?['m8','m10','m6']:['m6','m8','m9','m6'],fc:old?['f4','f5','f3','f4']:mid?['f2','f3','f1','f5']:['f0','f1','f2','f0'],fb:old?['f10','f9','f8']:mid?['f9','f10','f8','f2']:['f9','f7','f6','f7'],fa:old?['f8','f10','f6']:['f6','f8','f9','f6']}[G+T];const i=r(2)*P.length|0,j=(i+1+(r(3)*(P.length-1)|0))%P.length;H=[P[i],P[j]];const hv=fem?['f3','f5','f8','f2']:['m3','m5','m1','m8'],lt=fem?['f0','f4','f7','f1']:['m0','m4','m6','m7'],av=fem?['f1','f2','f9','f6']:['m1','m2','m9','m10'],u=w>1.12?hv:w<.98&&!old?lt:r(4)<.5?av:r(4)<.75?hv:lt;BO=[u[r(5)*4|0],(r(6)<.5?av:u)[r(7)*4|0]];}
    const age=kid?0:s.age??(old?.72+.28*r(8):mid?.3+.3*r(8):.02+.12*r(8)),h=s.hair.toLowerCase();
    q={key,fem,kid,old,age,ha:AI[H[0]],hb:AI[H[1]],hm:s.arch&&!fem?0:kid?.2+.5*r(9):.2+.6*r(9),ba:AI[BO[0]],bb:AI[BO[1]],bm:r(10),eye:col(s.eye||(T==='c'?EYES[(r(11)*6)|0]:EYES[(r(11)*2)|0])),stub:fem||kid?0:s.stub??(r(12)<.45?.15+.65*r(13):.06),frk:T==='c'&&r(14)<.25?1:0,lip:fem&&!kid&&r(15)<.5?.5+.5*r(16):0,flush:s.flush||(T==='c'?.25*r(17):0),
      str:.88+.24*r(18),arm:.6+.6*r(19),slo:(old?.1:.0)+.09*r(20)-.02,hipy:fem?1.35:.8,toe:.05+.17*r(21),tilt:(r(22)-.5)*.09,side:r(23)<.5?1:-1,cad:.8+.5*r(24),smi:.1+.4*r(25),grey:old?.5:mid&&r(26)<.4?.3:0,denim:DENIM.has(s.leg)?1:0};TR.set(s,q);return q;}
/* where hats, glasses and bags sit on this head and back */
const mat=(x,y,z,a,b,c)=>new M4().compose(new V(x,y,z),new THREE.Quaternion(),new V(a,b,c)),HM=mat(0,.0585,-.006,.95,.93,1.1),HMK=mat(0,.066,-.004,1.04,1.12,1.16),GM=mat(0,.0468,.0265,.95,.95,.95),KGM=mat(0,.052,.0,1.06,1,1),TM=mat(0,0,0,1,1,1),PKM=mat(0,0,0,1,1,1),TIE=mat(0,-.03,.012,1,.98,1),APM=mat(0,-.035,.012,1.02,.98,1.02),PM=new M4();
/* ---------- drawing ---------- */
const PARTS=Object.keys(PG),CAP=max=>max<9?[max,max,max,max]:[14,44,80,max];
export class People{constructor(scene,max){this.scene=scene;this.max=max;this.bt=new Float32Array(NB*3*4*max);this.pt=new Float32Array(NS*4*max);const mk=(a,w)=>{const t=new THREE.DataTexture(a,w,max,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;};const u=this.u={tB:{value:mk(this.bt,NB*3)},tP:{value:mk(this.pt,NS)},tM:{value:SHAPES},tH:{value:HAIRT}};
    this.g={};this.ms=[];const id=new M4(),cap=CAP(max);
    for(const k of PARTS){const g=PG[k];for(let l=0;l<4;l++){if(max<9&&l)break;const def=defOf(k,l),ge=new THREE.BufferGeometry();for(const a in g.A)ge.setAttribute(a,g.A[a]);ge.setAttribute('normal',g.A.position);ge.setIndex(g.lods[l]);const n=cap[l],r=new THREE.InstancedBufferAttribute(new Float32Array(n),1);r.setUsage(THREE.DynamicDrawUsage);ge.setAttribute('aRow',r);
      const hair=def.KIND===2,mt=rig(new THREE.MeshStandardMaterial({roughness:.8,envMapIntensity:hair?.45:.8,side:def.KIND?THREE.DoubleSide:THREE.FrontSide}),u,def),m=new THREE.InstancedMesh(ge,mt,n);for(let i=0;i<n;i++)m.setMatrixAt(i,id);m.castShadow=l<3&&k!=='brow0'&&k!=='brow1'&&k!=='b_tash';m.receiveShadow=true;if(m.castShadow)m.customDepthMaterial=rig(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide}),u,def,1);m.frustumCulled=false;m.count=0;m.visible=false;scene.add(m);this.g[k+l]={m,r,n};this.ms.push(mt);if(m.customDepthMaterial)this.ms.push(m.customDepthMaterial);}}
    this.acc=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,envMapIntensity:.7,side:THREE.DoubleSide});this.p={};const P=BITS();for(const k in P)this.p[k]=new Pool(scene,P[k],this.acc,k.startsWith('k_')?Math.min(max*2,16):k==='phone'||k==='can'?20:k==='umb'?60:max,/^(k_(?!eye|brw|shu).*|hat|sun|pack|swag|dented)$/.test(k)?1:0);this.S=Array.from({length:NB+8},()=>new M4());}
  dispose(){for(const k in this.g){const m=this.g[k].m;m.geometry.deleteAttribute('aRow');m.dispose();}for(const m of this.ms)m.dispose();for(const k in this.p)this.p[k].m.dispose();this.u.tB.value.dispose();this.u.tP.value.dispose();this.acc.dispose();}
  begin(){this.n=0;for(const k in this.g)this.g[k].m.count=0;for(const k in this.p)this.p[k].reset();}
  end(){for(const k in this.g){const q=this.g[k];q.m.visible=q.m.count>0;if(q.m.count)q.r.needsUpdate=true;}for(const k in this.p)this.p[k].done();this.u.tB.value.needsUpdate=true;this.u.tP.value.needsUpdate=true;}
  put(k,l,row){for(;l<4;l++){const G=this.g[k+l];if(!G)return;if(G.m.count<G.n){G.r.array[G.m.count++]=row;return;}}}
  // o: {x,y,h,a, sp spec, v speed, t time, ph stride phase, act pose, near, d, fall 0..1, look}
  draw(o){if(this.n>=this.max)return;const s=o.sp,q0=traits(s),p=this.p,M=this.S,row=this.n++,k=(s.sc||1)*.985,v=o.v||0,run=cl((v-2.6)/2.4),am=Math.min(1,v/1.25),dr=s.drunk||0,ph=o.ph+(dr?Math.sin(o.t*1.7)*.28*am*dr:0),act=o.act||'',Q=o.P,t=o.t+(s.seed||0)*9,fem=q0.fem,Jn=J[fem],bg=s.big||0,bw=bg?1+(bg-1)*1.05:1,bh=bg?1+(bg-1)*.75:1,d=this.max<9?0:o.d??(o.near?1:30),lod=d<5.2?0:d<13?1:d<34?2:3,T=o.t*q0.cad+(s.seed||0)*50;
    const L=(par,j,x,y,z,rx=0,ry=0,rz=0)=>M[j].copy(par).multiply(E.makeRotationFromEuler(eu.set(rx,ry,rz)).setPosition(x,y,z));
    const root=M[NB].makeRotationY(o.a).setPosition(o.x,o.h,o.y);if(o.m9){const[r,u,f]=o.m9;root.makeBasis(new THREE.Vector3(...r),new THREE.Vector3(...u),new THREE.Vector3(...f));if(o.ya)root.multiply(E.makeRotationY(o.ya));root.setPosition(o.x,o.h,o.y);}else if(o.pt||o.rl)root.multiply(E.makeRotationFromEuler(eu.set(o.pt||0,0,o.rl||0,'XYZ')));if(o.fall){const q=Math.min(1,o.fall);root.multiply(E.makeRotationX(-1.5*q).setPosition(0,.13*q,0));}
    if(dr&&!Q&&!o.fall&&act!=='sit'&&act!=='drive')root.multiply(E.makeRotationFromEuler(eu.set(.05*dr+Math.sin(t*.83)*.045*dr,0,(Math.sin(t*.61)*.05+Math.sin(t*1.13+1)*.03)*dr*(1+am*.5))));root.scale(sv.set(k,k,k));
    const sit=act==='sit'||act==='drive',still=am<.08&&!act&&!Q,idl=(am<.08&&!Q&&!sit&&!o.fall&&act!=='stagger')?1-am*12:0;
    // standing about: weight goes onto one leg, then the other
    const sh=idl>0?Math.tanh(Math.sin(T*.36)*3.2+Math.sin(T*.13))*idl:0,breath=Math.sin(t*1.5),A=(.40+.36*run)*q0.str*(1-.25*q0.age*(1-run))*am;
    // one leg's part of the stride
    const leg=q=>{const u=q>0?ph:ph+Math.PI,S1=Math.sin(u),sw=Math.max(0,-Math.cos(u-.42)),ls=Math.exp(-((((u+1.0+Math.PI)%6.2832+6.2832)%6.2832-Math.PI)**2)*3.2);let th=S1*A-.04*am-.1*run*am,kn=.06+am*(1.02+.75*run)*Math.pow(sw,1.35)+am*.2*ls,fp=0;const uu=((u%6.2832)+6.2832)%6.2832;fp=am*(.75*Math.exp(-((uu-1.95)**2)*2.6)*(1+.4*run)-.33*Math.exp(-((uu-4.55)**2)*4)*(1-run));const rest=q*sh;if(idl>0){const rl=Math.max(0,-rest);th=-.03*idl-.20*rl;kn=.05+.36*rl;fp=.12*rl;}if(s.peg){kn*=.22;if(idl>0)th=0;fp*=.3;}return[th,kn,fp];};
    let LL=null,RR=null,hy;if(Q){hy=Q[0]+.04*ss(.55,.8,Q[0]);}else if(sit)hy=.5;else{LL=leg(1);RR=leg(-1);if(act==='stagger'){LL=[-.35,.45,0];RR=[.35,.4,.1];}if(act==='jump'){LL=[-1,1.25,.2];RR=[.15,.7,.4];}const hh=l=>.378*Math.cos(l[0])+.382*Math.cos(l[0]+l[1])+.06*Math.cos(l[2])+.025+.1*Math.max(0,Math.sin(l[2]));hy=Math.max(hh(LL),hh(RR))+.04-.006+run*am*.05*Math.abs(Math.cos(ph));}
    const Sn=Math.sin(ph),Cs=Math.cos(ph),shx=(sh*.034+Cs*-.017*am*(1+dr*1.6))*-1*-1,roll=sh*-.055+Cs*.045*am*q0.hipy*(1-run*.5);
    const lean=Q?Q[1]:sit?-.1:act==='water'?.1:act==='stagger'?-.22:q0.slo*.75+.03*am+.2*run*am+.05*dr,hip=L(root,0,Q||sit?0:-Cs*-.0+shx,hy,0,Q||sit?0:.03*am,-Sn*.10*am*q0.str,Q||sit?0:roll),
      tor=L(hip,1,0,.03,0,lean+(still?breath*.006:0),(Q?Q[3]:0)+Sn*.24*am*(1-.3*q0.age)+(act==='talk'?Math.sin(t*.9)*.07:0)+(idl?Math.sin(T*.21)*.05:0),-roll*1.25+(idl?sh*.02:0)+Math.sin(t*.61)*.03*dr),look=o.look||0,
      // eyes go first and the head follows
      gl=idl&&!act?Math.sign(Math.sin(T*.27))*Math.pow(Math.abs(Math.sin(T*.27)),.35)*Math.sin(T*.11+2)*.5:0;
    const hn=act==='talk'?Math.sin(t*2.7)*.045+Math.max(0,Math.sin(t*1.1))*.05:0,nk=L(tor,2,0,Jn[2][1]-Jn[1][1]+(still||act==='talk'?breath*.0022:0),Jn[2][2],-lean*.35+q0.slo*.5+(act==='phone'?.28:0)+.06*dr,look*.4+gl*.35,q0.tilt),hd=L(nk,3,0,Jn[3][1]-Jn[2][1],Jn[3][2]-Jn[2][2],(o.nod||0)+(Q?Q[2]:0)+hn+(act==='phone'?.2:0)-lean*.55-q0.slo*.35+(o.fall?.35:0)+(dr?Math.sin(t*1.3)*.07*dr+.05:0)+(idl?Math.sin(T*.17+1)*.04:0),look*.6+gl*.65-Sn*.13*am*(1-.3*q0.age),-q0.tilt*.5+Math.sin(t*.7)*.015+(dr?Math.sin(t*.9+2)*.09*dr:0));
    const pose=(s.idle||0);let gr=[.0,.0];
    for(const q of[1,-1]){const A1=q>0?4:7,F=q>0?10:13,u=(q>0?ph:ph+Math.PI)-.25,sg=Math.sin(u);let sx=-sg*(.36+.42*run)*am*q0.arm-.02,el=-(.17+.10*am+1.15*run*am+Math.max(0,sg)*(.32+.25*run)*am*q0.arm),rz=q*(.085+.035*run*am+.07*dr+(fem?-.02:.01)),ry=q*-.12,hx=-.04,hz2=0,g=.12+.5*run*am;
      if(Q){const j=q>0?9:12;sx=Q[j];el=Q[j+1];rz=q*Q[j+2];}else if(act==='drive'){sx=-1.05;el=-.6;rz=-q*.1;g=.85;}else if(act==='sit'){sx=-.55;el=-.75;rz=-q*.08;}else if(act==='fish'){sx=q<0?-.95:-.7;el=-.75;rz=q<0?.12:-.2;g=.9;}else if(act==='ring'&&q<0){sx=-2.3+Math.sin(o.t*38)*.25;el=-.5;g=.9;}else if(act==='wave'&&q<0){sx=-2.5;el=-.5+Math.sin(t*9)*.35;rz=.3;g=0;}else if(act==='phone'&&q<0){sx=-.62;el=-1.75;rz=.28;ry=.35;g=.75;}else if(act==='thumb'&&q<0){sx=-1.25;el=-.12;rz=-.5;g=.8;}else if(act==='stagger'){sx=-1.1+Math.sin(t*9+q)*.3;el=-.5;rz=q*.75;}else if(o.fall){sx=-.5+q*.3;el=-.6;rz=q*.9;}else if(act==='cheer'){sx=-2.75+Math.sin(t*8+q)*.2;el=-.25;rz=q*.2;g=.9;}
      else if(act==='aim'){const kk=(o.kick||0)*.12;sx=q<0?-1.52+(o.pit||0)*.9-kk:-1.4+(o.pit||0)*.8-kk;el=q<0?-.05:-.34;rz=q<0?.04:-.46;hx=0;ry=0;g=.95;}
      else if(act==='umb'&&q<0){sx=-.55;el=-1.55;rz=.1;g=.95;}
      else if(act==='water'){sx=q<0?-.72+Math.sin(t*.9)*.07:.05;el=q<0?-.3:-.25;ry=q<0?Math.sin(t*.6)*.22:0;g=q<0?.95:.1;}
      else if(act==='jump'){sx=q>0?-1.0:-.5;el=-.9;rz=q*.55;}
      else if(act==='drink'&&q<0){const u2=o.sip??1;sx=-.2-1.22*u2;el=-.5-1.75*u2;rz=-.1+.42*u2;ry=.1+.55*u2;g=.95;}
      else if(act==='talk'){const m=Math.sin(t*1.7*q0.cad+q*1.7),n=Math.sin(t*2.6+q),big=q===q0.side?1:.45,w1=ss(-.2,.9,m)*big;sx=-.12-w1*.5;el=-.45-w1*.95;ry=-q*(.15+.4*Math.max(0,n)*big);rz=q*(.09+.05*w1);hx=-.15-w1*.25;hz2=n*.2*big;g=.05;}
      else if(still){sx=.0+breath*.006-Math.abs(sh)*.02;el=-.2;if(pose===1){sx=-.42+q*.05;el=-1.62-q*.07;rz=q*.12;ry=-q*1.12;g=.35;}else if(pose===2){sx=.36;el=-1.42;rz=q*.5;ry=-q*.55;g=.3;}else if(pose===3){sx=.10;el=-.62;rz=q*.16;ry=-q*.5;g=.4;}
        // now and then a hand goes up to scratch, or to shade the eyes
        const fd=(T*.05+q0.cad)%1;if(q===q0.side&&fd<.09&&pose!==1&&!dr){const u3=Math.sin(fd/.09*Math.PI);sx=L1(sx,-1.15,u3);el=L1(el,-2.25,u3);rz=L1(rz,q*.25,u3);ry=L1(ry,-q*.5,u3);hx+=Math.sin(t*14)*.12*u3;}}
      if(s.hold&&q<0&&act!=='drink'&&!Q&&act!=='drive'&&act!=='aim')g=.95;if(s.peg&&!Q&&!act&&!o.fall){el=s.hold&&q<0&&!o.nohold?Math.max(el,-.3):-.03;rz=q*.05;ry=0;hx=0;if(still)sx=0;}
      const dk=act==='drink'&&q<0&&s.hold;if(dk){const u2=o.sip??1;DV.set(s.hold==='cig'?-.085:-.10,(s.hold==='cig'?-.115:.03)+.05*u2,s.hold==='cig'?.20:.235).applyMatrix4(hd);o.hr=[DV.x,DV.y,DV.z,ss(.05,.75,u2)];}const T4=q>0?o.hl:o.hr,sy=Jn[4][1]-Jn[1][1]+(still?breath*.0022:0);if(T4&&T4[3]>0){el=reach(M,tor,A1,q*Jn[4][0]*bw,sy,sx,ry,rz,el,T4);g=Math.max(g,o.flat?0:.7*T4[3]);}const shm=T4&&T4[3]>0?M[A1]:L(tor,A1,q*Jn[4][0]*bw,sy,Jn[4][2],sx,ry,rz),fo=L(shm,A1+1,0,-.262,0,el),ha=L(fo,A1+2,0,-.232,0,hx,0,hz2);if(o.grip!==undefined)g=o.grip;gr[q>0?0:1]=g;
      if(q<0&&o.lip){MV.set(.022,-.012,.124).applyMatrix4(hd);DV.set(.55,-.16,1).normalize().transformDirection(hd);PM.makeRotationFromQuaternion(DQ.setFromUnitVectors(DN,DV)).setPosition(MV).scale(sv.set(k*1.5,k*1.35,k*1.5));p.cig.put(PM,W);}
      if(q<0&&o.att)for(const a of o.att){/* something held in the fist and pointed at a spot: [what, x, h, y, how far open, size, colour]. The handles sit in the palm, whichever way the arm goes */const c=new V(-.014,-.088,.014).applyMatrix4(ha),z=new V(a[1],a[2],a[3]).sub(c).normalize(),y=new V(1,0,0).transformDirection(ha);y.addScaledVector(z,-y.dot(z)).normalize();const x=new V().crossVectors(y,z),m=new M4().makeBasis(x,y,z).setPosition(c.addScaledVector(z,.076*a[5])).multiply(new M4().makeRotationY(a[4])).scale(new V(a[5],a[5],a[5]));G.props.push(['@',a[0],m,a[6]]);}
      if(q<0){o.hand=(this.hd=this.hd||new M4()).copy(ha);if(act==='phone')p.phone.put(ha,W);else if(act==='water')p.can.put(ha,W);else if(act==='umb')p.umb.put(L(root,NB+5,0,1.36,0),col(s.uc||'#2f3b57'));if(s.hold&&p[s.hold]&&act!=='drive'&&act!=='aim'&&act!=='phone'&&act!=='umb'&&!o.nohold){if(dk&&(s.hold==='bottle'||s.hold==='cig')&&(o.sip??1)>.6){MV.set(0,-.008,.128).applyMatrix4(hd);DV.set(-.012,-.085,.012).applyMatrix4(ha).sub(MV).normalize();PM.makeRotationFromQuaternion(DQ.setFromUnitVectors(DN,DV)).setPosition(MV).scale(sv.set(k,k,k));}else PM.copy(ha).multiply(HOLD);p[s.hold].put(PM,W);}}
      const l=q>0?LL:RR,th=Q?Q[q>0?4:5]:act==='drive'?-1.6:sit?-1.42:l[0]+(o.fall?0:0),kn=Q?Q[q>0?6:7]:act==='drive'?.64:sit?1.4:l[1]+(o.fall?.5+q*.3:0),wide=(Q?Q[8]:sit?.1:.012+(idl?.035:0)+.05*dr),lg=L(hip,F,q*Jn[10][0]*bh,Jn[10][1]-Jn[0][1],0,th,q*(.04+q0.toe*(sit?.3:1)+.2*dr),q*wide-(Q||sit?0:roll)),kn2=L(lg,F+1,0,-.378,0,kn);L(kn2,F+2,0,-.382,0,sit?.05:Q?cl(-(th+kn)*.85,-.6,.7):cl(l[2]-(th+kn),-.75,.75),0,0);}
    // odd things he's wearing: a thong on one foot, a hubcap for a hat
    if(s.wr9)for(const[n,b,q,z,r]of s.wr9)G.props.push(['@',n,M[b].clone().multiply(new M4().makeRotationFromEuler(new THREE.Euler(...r)).setPosition(...q)).scale(new V(z,z,z))]);
    // bones to texture
    const b=this.bt,RS=REST[fem];let i=row*NB*12;for(let j=0;j<NB;j++){const e=(bg?E.copy(M[j]).scale(sv.set(j<2?bg:j<4?1+(bg-1)*.35:j<10?1+(bg-1)*.95:1+(bg-1)*.8,1,j<2?1+(bg-1)*(j?1.05:1.2):j<4?1+(bg-1)*.35:j<10?1+(bg-1)*.95:1+(bg-1)*.8)).multiply(RS[j]):E.multiplyMatrices(M[j],RS[j])).elements;b[i]=e[0];b[i+1]=e[4];b[i+2]=e[8];b[i+3]=e[12];b[i+4]=e[1];b[i+5]=e[5];b[i+6]=e[9];b[i+7]=e[13];b[i+8]=e[2];b[i+9]=e[6];b[i+10]=e[10];b[i+11]=e[14];i+=12;}
    // colours, and what the face is doing
    const legs=s.dress&&fem?'skirt':s.shorts?'shorts':'pants',long=s.slv===1||s.slv===3,coat=s.coat,boot=s.boot??(legs==='pants'&&(s.shoe==='#8a5a34'||s.shoe==='#6b4632')),P=this.pt,z=(row*NS)*4,set=(j,c,a=0)=>{const q=z+j*4;P[q]=c.r;P[q+1]=c.g;P[q+2]=c.b;P[q+3]=a;},s4=(j,a,b,c,e)=>{const q=z+j*4;P[q]=a;P[q+1]=b;P[q+2]=c;P[q+3]=e;};
    const hr=s.hs||(s.bald?'bald':s.long?'long':'short'),ha=s.hat?(s.cap===1?'cap':s.cap||(s.turban?'turban':'hat')):0,flags=(legs==='pants'?1:legs==='shorts'?128:256)+(s.chest?0:2)+(boot?4:0)+(long||coat?8:0)+(legs==='skirt'?16:0)+(legs==='skirt'||s.chest?0:64)+(coat?512:0)+(ha&&ha!=='turban'?1024:0);
    set(0,col(s.skin),q0.age);set(1,col(s.hair),hr==='bald'?.25:.8);set(2,col(s.top),s.pat||0);set(3,col(s.leg||'#33476b'),0);set(4,col(s.shoe||'#2e2a2c'),q0.denim);set(5,q0.eye,s.red||0);set(6,col(s.top2||'#f4f1ea'),s.beard?.35:q0.stub);s4(7,q0.ha,q0.hb,q0.hm,q0.ba);s4(8,q0.bb,q0.bm,flags,s.grime||0);
    const bc=(t*.29+(s.seed||0))%1,bl=o.shut?1:Math.max(bc<.03?1-Math.abs(bc-.015)/.015:0,(s.lids||0)+(dr?.12*Math.sin(t*.4):0),act==='drink'?.5:0),tk=act==='talk'||o.say,op=tk?cl(Math.sin(t*12.7)*.35+Math.sin(t*7.9+1)*.35+Math.sin(t*3.1)*.2):act==='drink'?.25:act==='stagger'||o.fall?.7:0,oh=tk?cl(Math.sin(t*5.3+2)*.8-.2):0,sm=(tk?.25+.35*Math.max(0,Math.sin(t*.7)):q0.smi*(.5+.5*Math.sin(T*.19)))*(s.sad?.2:1);
    s4(9,bl,o.mad?0:sm,tk?Math.max(0,Math.sin(t*1.3))*.6:(o.fall||act==='stagger')?.8:.12*Math.max(0,Math.sin(T*.4)),op);s4(10,o.mad?1:(s.frown||0),oh,gr[0],gr[1]);
    const sac=Math.floor(t*.9),gx=(rnd(sac,3)-.5)*.35*(tk?.4:1)+gl*.5+look*.25,gy=(rnd(sac,7)-.5)*.12-(act==='phone'?.35:0)-(dr?.05:0);s4(11,cl(gx,-.45,.45),cl(gy,-.35,.25),0,0);s4(12,q0.lip,q0.flush,q0.frk,fem?1:0);set(13,col(s.beard||s.hair),q0.grey);set(14,col(s.coat||'#4a4436'));set(15,col(s.vest||s.hivis||'#33476b'));
    // the pieces
    const on=(k,m,x,c)=>{p[k].put(PM.multiplyMatrices(m,x),c);};
    if(s.peg){const sk9=col(s.skin),top=s.chest?sk9:col(coat||s.top),lg9=col(s.leg||'#33476b'),sho=col(s.shoe||'#2e2a2c'),hc=col(s.hair),at=(k,j,c)=>p[k].put(M[j],c),bare=s.shorts?sk9:lg9;
      at('k_hea',3,sk9);at(bl>.8?'k_shu':'k_eye',3,W);at('k_brw',3,hc);at('k_nec',2,sk9);at('k_tor',1,top);at('k_pel',0,lg9);if((s.vest||s.hivis)&&!coat)at('k_ves',1,col(s.vest||s.hivis));
      const h9={bald:0,long:'k_hl',bob:'k_hl',pony:'k_hl',wild:'k_hl',bun:'k_hl',quiff:'k_ht',curly:'k_ht',mop:'k_ht',mullet:'k_hm'}[hr];if(h9!==0)at(h9||'k_hs',3,hc);if(s.beard)at(s.bs==='tash'?'k_tsh':'k_brd',3,col(s.beard));
      for(const j of[4,7]){at('k_arm',j,top);at('k_for',j+1,long||coat?top:sk9);at('k_han',j+2,sk9);}for(const j of[10,13]){at('k_thi',j,bare);if(s.shorts)at('k_sht',j,lg9);at('k_shi',j+1,bare);at('k_sho',j+2,sho);}
      if(ha)on(ha==='hat'?'k_hat':ha,hd,HM,col(s.hat));if(s.glass)on(s.glass===2?'shades':'glasses',hd,KGM,W);if(s.apron)on('apron',tor,APM,col(s.apron));if(s.pack)on('k_pak',tor,PKM,col(s.pack));if(s.swag)on('swag',tor,PKM,col(s.swag));if(s.bag)on('bag',tor,TM,col(s.bag));if(s.tie)on('tie',tor,TIE,col(s.tie));return;}
    const put=(k,l=lod)=>this.put(k,l,row);put('body');if(coat){put(long?'shirt':'tee',Math.max(lod,1));put('jacket');put('tail');}else put(s.chest?'chest':legs==='skirt'?'tee':long?'shirt':'tee');put(legs);if(!s.chest)put(boot?'boot':'shoe');if(s.vest&&!coat)put('vest');if(s.hivis)put('hivis');
    if(ha!=='turban'){const u=ha&&!['long','bob','pony','wild'].includes(hr)?hr==='bald'?'bald':'crop':hr;put('h_'+(PG['h_'+u]?u:'short'));if(hr==='mullet')put('h_pony');}if(d<16)put(fem?'brow0':'brow1',Math.min(lod,1));if(s.beard)put('b_'+(s.bs||'full'));
    if(ha)on(ha,hd,q0.kid?HMK:HM,col(s.hat));if(s.glass)on(s.glass===2?'shades':'glasses',hd,GM,W);if(s.apron)on('apron',tor,APM,col(s.apron));if(coat&&d<40)on('collr',tor,TM,col(s.coat));if(s.pack)on('pack',tor,PKM,col(s.pack));if(s.swag)on('swag',tor,PKM,col(s.swag));if(s.bag)on('bag',tor,TM,col(s.bag));if(s.tie)on('tie',tor,TIE,col(s.tie));}}
const L1=(a,b,u)=>a+(b-a)*u,DV=new V(),MV=new V(),DN=new V(0,-1,0),DQ=new THREE.Quaternion(),HOLD=mat(-.012,-.045,.012,1,1,1);
/* point an arm so that the hand lands on something in the world: bend the elbow by the distance, then swing the shoulder */
const IQ=new THREE.Quaternion(),IR=new THREE.Quaternion(),IM=new M4(),IV=new V(),IP=new V(),IS=new V(1,1,1),IE=new THREE.Euler();
function reach(M,tor,A,x,y,sx,ry,rz,el,T){const a=.262,b=.29;IV.set(T[0],T[1],T[2]).applyMatrix4(IM.copy(tor).invert());IV.x-=x;IV.y-=y;const l=Math.min(Math.max(IV.length(),.14),(a+b)*.995),e=Math.PI-Math.acos(Math.max(-1,Math.min(1,(a*a+b*b-l*l)/(2*a*b))));IP.set(0,-a-b*Math.cos(e),b*Math.sin(e)).normalize();IQ.setFromUnitVectors(IP,IV.normalize());IR.setFromEuler(IE.set(sx,ry,rz)).slerp(IQ,T[3]);M[A].copy(tor).multiply(IM.compose(IP.set(x,y,0),IR,IS));return el+(-e-el)*T[3];}
const E=new M4(),eu=new THREE.Euler(),sv=new V();let BC=null;function BITS(){return BC||(BC=bits());}
