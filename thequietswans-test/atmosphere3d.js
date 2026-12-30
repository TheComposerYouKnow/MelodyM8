/* The Quiet Swans | experimental outdoor lighting.
   Original procedural effects. Uses the game's own noise, map, props and Three.js.
   No new images, models or network requests. */
import * as THREE from 'three';

export function atmosphereSwitch(onChange){
  const key='quiet-swans-test-atmosphere';
  let enabled=true;
  try{enabled=localStorage.getItem(key)!=='classic';}catch{}
  const buttons=document.querySelectorAll('[data-atmosphere]');
  function sync(){
    for(const b of buttons)b.setAttribute('aria-pressed',String((b.dataset.atmosphere==='enhanced')===enabled));
  }
  for(const b of buttons)b.onclick=()=>{
    const next=b.dataset.atmosphere==='enhanced';
    if(next===enabled)return;
    enabled=next;
    try{localStorage.setItem(key,enabled?'enhanced':'classic');}catch{}
    sync();
    onChange(enabled);
  };
  sync();
  return enabled;
}

// Shared cloud projection for the view, the light probe and both reflective surfaces.
// tN's red and green channels already contain four scales of smooth noise.
export const airGLSL=`
uniform float uAir,uDetail,uDrift,uCover,uRain,uWind,uAirTime,uDark,uBeam;
uniform vec3 uLightDir,uHalo,uSkyTop,uSkyEdge,uLightTint;
float cloudShape(vec2 p){
  vec4 base=texture2D(tN,p);
  vec4 detail=texture2D(tN,p.yx*2.13+vec2(.32,.68));
  return base.r*.72+detail.r*.19+detail.g*.09;
}
vec3 airColour(vec3 ray, bool fullSky){
  float up=clamp(ray.y,0.,1.);
  float sunward=clamp(dot(ray,uLightDir),0.,1.);
  float warmth=1.-smoothstep(.08,.61,uLightDir.y);
  float horizon=exp(-up*6.);
  float bearing=clamp(.5+.5*dot(ray.xz,uLightDir.xz),0.,1.);
  vec3 c=mix(uSkyEdge,uSkyTop,pow(up,.56));
  c=mix(c,uHalo,horizon*(.18+.66*pow(bearing,3.)));
  float radiance=uBeam*(1.-.78*uCover);
  c+=uHalo*pow(sunward,6.)*(.14+.46*warmth)*radiance;
  c+=uLightTint*radiance*(pow(sunward,48.)*.58+pow(sunward,400.)*1.24);
  if(fullSky){
    float sun=smoothstep(.99982,.99997,sunward);
    float moon=smoothstep(.99970,.99987,sunward);
    c+=mix(12.*uLightTint*sun,vec3(1.45,1.62,1.95)*moon,uDark)*uBeam;
    if(uDark>.01){
      vec2 grid=ray.xz/(up+.42)*163.;
      vec2 id=floor(grid);
      vec3 star=texture2D(tN,(mod(id,256.)+.5)/256.,-6.).bga;
      vec2 delta=fract(grid)-.24-.52*star.yz;
      float point=1.-smoothstep(.03,.28,length(delta));
      c+=vec3(.68,.79,1.)*point*step(.990,star.x)*smoothstep(.05,.33,up)*uDark*(1.-uCover);
    }
  }
  vec2 p=ray.xz/(up+.155)*vec2(.117,.163)+vec2(uDrift,uDrift*.32);
  float k=cloudShape(p);
  float m=smoothstep(.505-.31*uCover,.685-.24*uCover,k);
  float rim=0., veil=0.;
  if(fullSky && uDetail>.5){
    float towards=cloudShape(p+uLightDir.xz*.019);
    rim=clamp((k-towards)*5.,-.48,.6);
    vec2 high=p*vec2(.55,2.85)+vec2(-uDrift*1.35,.72);
    veil=smoothstep(.48,.8,texture2D(tN,high).r)*.35;
  }
  float edge=1.-smoothstep(.16,.90,m);
  vec3 shade=mix(uSkyTop,uSkyEdge,.57)*(.68-.29*uCover);
  vec3 lit=mix(uLightTint,uHalo,.30+.40*warmth)*(1.18-.69*uCover);
  vec3 cloud=mix(shade,lit,clamp(.48+rim-.29*m+.20*edge,0.,1.)*radiance);
  cloud+=uHalo*radiance*pow(sunward,9.)*(.22+1.54*edge);
  float mask=mix(veil,m,1.-veil)*smoothstep(.005,.145,up);
  return mix(c,cloud,mask*(.94+.06*uCover));
}
// Each nearby rain cell produces one short, expanding pair of rings.
vec2 rainSlope(vec2 pos,float dist){
  if(uRain<.02 || uDetail<.5 || dist>32.)return vec2(0.);
  vec2 g=pos*1.46;
  vec3 seed=texture2D(tN,(mod(floor(g),256.)+.5)/256.,-6.).bga;
  float age=fract(uAirTime*1.54+seed.x);
  vec2 d=fract(g)-.31-.38*seed.yz;
  float r=length(d), s=r-age*.314;
  float ring=sin(s*112.)*exp(-1100.*s*s)*(1.-age)*smoothstep(.0,.10,age);
  return d/max(r,.001)*ring*uRain*(1.-smoothstep(12.,32.,dist));
}`;

export const mirrorGLSL=`
uniform vec4 uLamps[5];
// The reflected lamps are narrow across the street and broken up along the
// line of sight. Only the game's five active street lights can contribute.
vec3 lampGlints(vec3 world,vec3 ray,float grain){
  if(uDark<.02 || uDetail<.5)return vec3(0.);
  float shine=0.;
  for(int i=0;i<5;i++){
    vec3 toLamp=uLamps[i].xyz-world;
    float r2=max(dot(toLamp,toLamp),.1);
    vec3 L=toLamp*inversesqrt(r2);
    float crosswise=ray.x*L.z-ray.z*L.x;
    float falloff=480.*crosswise*crosswise+47.*(1.-clamp(dot(ray,L),0.,1.));
    float power=uLamps[i].w*(1.-smoothstep(210.,1200.,r2));
    shine+=power/(1.+falloff*falloff);
  }
  return vec3(1.,.54,.18)*shine*(.32+grain);
}
uniform sampler2D uMirror;
uniform mat4 uMirrorVP;
uniform float uMirrorOn;
vec3 mirrorColour(vec3 colour,vec3 world,vec2 slope,float strength){
  if(uMirrorOn<.5)return colour;
  vec4 clip=uMirrorVP*vec4(world,1.);
  vec2 uv=.5+.5*clip.xy/max(clip.w,.001);
  uv+=slope*vec2(.26,.57);
  vec2 border=min(uv,1.-uv);
  float fade=smoothstep(.0,.058,min(border.x,border.y))*step(.01,clip.w);
  vec4 ink=texture2D(uMirror,uv);
  // Premultiplied coverage at the edge of the reflected skyline.
  return colour+(ink.rgb-colour*ink.a)*(strength*fade);
}`;

export const wetSurface=`
float film=0.,roadPool=0.;
if(uAir>.5){
  c1*=mix(.77,1.,smoothstep(.05,1.,ao));
  if(uWet>.01 && onR>0.){
    vec4 pits=texture2D(tN,vW.xz*.024);
    float hollow=pits.r*.52+jn.r*.29+pits.g*.13+jn.g*.06;
    hollow+=.065*(1.-smoothstep(.5,.75,rc));
    film=onR*uWet;
    roadPool=film*smoothstep(.655-.158*uWet,.70-.158*uWet,hollow);
    r1=mix(r1,.31,film);
    r1=mix(r1,.104+.055*uRain,roadPool);
    b1*=1.-.91*roadPool;
    c1*=1.-.16*film-.13*roadPool;
  }
}`;
export const wetNormal=`
if(film>.001){
  vec2 waves=rainSlope(vW.xz,dist)*.13*roadPool;
  normal=normalize(normal+mat3(viewMatrix)*vec3(waves.x,0.,waves.y));
}`;
export const wetLight=`
if(film>.001){
  vec3 V=normalize(cameraPosition-vW);
  vec3 N=normalize(normal*mat3(viewMatrix));
  vec3 ray=reflect(-V,N);
  float graze=pow(clamp(1.-dot(V,N),0.,1.),4.);
  vec3 env=airColour(ray,false);
  env=mirrorColour(env,vW,N.xz,.94);
  float sheen=(.055+.28*graze)*film+(.12+.38*graze)*roadPool;
  // Keep the standard material's direct specular lighting from lamps and headlights.
  outgoingLight+=(.16*film+.56*roadPool)*lampGlints(vW,ray,jn.b);
  outgoingLight+=sheen*(env*mix(.4,1.,ao)-.43*outgoingLight);
}`;

export const riverGLSL=`
#include <packing>
uniform sampler2D uShade;
uniform mat4 uShadeVP;
uniform float uShadeOn;
float riverShade(vec3 w){
  if(uShadeOn<.5)return 1.;
  vec3 uv=(uShadeVP*vec4(w,1.)).xyz;
  vec2 border=min(uv.xy,1.-uv.xy);
  float fade=smoothstep(.003,.085,min(border.x,border.y));
  if(fade<=.0)return 1.;
  vec2 px=vec2(1.)/vec2(textureSize(uShade,0));
  float cover=0.;
  for(int i=0;i<4;i++){
    vec2 offset=vec2(float(i%2),float(i/2))-.5;
    float z=unpackRGBAToDepth(texture2D(uShade,uv.xy+offset*px));
    cover+=step(z+.00053,uv.z);
  }
  return 1.-fade*cover*.25;
}
vec4 riverColour(vec3 w,vec3 V,float dist){
  vec2 p=w.xz;
  float t=uAirTime;
  vec2 current=p*vec2(.029,.014)+vec2(.005,-.008)*t;
  vec2 swell=texture2D(tN,current).ga-.5;
  vec2 chop=texture2D(tN,p.yx*vec2(.098,.18)+vec2(.015,.021)*t+swell*.009).ag-.5;
  vec2 fine=texture2D(tN,p*vec2(.32,.51)-vec2(.036,.049)*t).ga-.5;
  float closeUp=1.-smoothstep(14.,85.,dist);
  vec2 slope=(swell*.094+chop*.091+fine*.068*closeUp)*(.75+uWind)*(1.-.70*smoothstep(25.,180.,dist));
  slope+=rainSlope(p,dist)*.18;
  vec3 N=normalize(vec3(slope.x,1.,slope.y));
  vec3 ray=reflect(-V,N);
  ray.y=abs(ray.y);
  float fresnel=pow(clamp(1.-dot(N,V),0.,1.),4.);
  vec3 sk=airColour(ray,false);
  sk=mirrorColour(sk,w,slope,1.);
  float shade=riverShade(w);
  float s=clamp(dot(ray,uSunD),0.,1.);
  float glitter=pow(s,680.)*3.9+pow(s,92.)*.21;
  vec3 silt=mix(vec3(.044,.074,.06),vec3(.136,.125,.057),texture2D(tN,current*.54).r);
  vec3 body=silt*(.24*uSkyEdge+.40*uSkyTop+.19*uSunC*shade+vec3(.044));
  float reflection=clamp(.145+.84*fresnel+.072*(1.-abs(V.y)),0.,.985);
  vec3 col=mix(body,sk,reflection)+glitter*uSunC*shade*(1.-.93*uCover);
  col+=lampGlints(w,ray,.45+chop.x)*.45;
  float fog=1.-exp(-uF*uF*dist*dist);
  return vec4(mix(col,uFc,fog),mix(.81,1.,fresnel));
}`;

// A small, independent reflection image. Only the bank and street silhouettes
// plus selected existing landmark meshes are drawn. No actors, shadows or post
// effects run here. Each cached image keeps the matrix that produced it.
export function makeReflections(GB,props,buildings,chunkSize,air){
  const view=new THREE.Scene(),group=new THREE.Group();
  view.add(group);
  const mat=new THREE.ShaderMaterial({
    side:THREE.DoubleSide,vertexColors:true,uniforms:air,
    vertexShader:`
      uniform vec3 uLightDir,uSkyEdge,uLightTint;
      uniform float uBeam;
      varying vec3 reflected;
      varying float distanceXZ;
      void main(){
        vec4 w=modelMatrix*vec4(position,1.);
        vec3 n=normalize(mat3(modelMatrix)*normal);
        n.y=-n.y;
        float diffuse=max(dot(n,uLightDir),0.);
        reflected=color*(uSkyEdge*.47+uLightTint*(.08+.83*uBeam*diffuse));
        distanceXZ=length(w.xz-cameraPosition.xz);
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:`
      varying vec3 reflected;
      varying float distanceXZ;
      void main(){
        float a=1.-smoothstep(86.,161.,distanceXZ);
        gl_FragColor=vec4(reflected*a,a);
      }`
  });
  const blocks=new Map();
  const foliage=new THREE.Color('#51693d'),bark=new THREE.Color('#615249');
  function block(x,y){
    const b=new GB();
    for(const f of buildings.get(x+','+y)||[]){
      const H=f.o.H||3,col=new THREE.Color(f.o.wc||'#95806b');
      for(let i=0;i<f.p.length;i++){
        const [a,c]=f.p[i],[d,e]=f.p[(i+1)%f.p.length];
        b.quad([a,0,c],[a,H,c],[d,H,e],[d,0,e],col);
      }
    }
    for(let j=y*chunkSize/BU;j<(y+1)*chunkSize/BU;j++)
      for(let i=x*chunkSize/BU;i<(x+1)*chunkSize/BU;i++){
        for(const t of treeGrid.get(i+','+j)||[]){
          if(t.k==='bush'||t.fk)continue;
          const h=(t.k==='gum'?10.6:t.k==='palm'?8.7:5.3)*t.s;
          const r=(t.k==='gum'?5:2.6)*t.s;
          b.quad([t.x-.18,0,t.y],[t.x+.18,0,t.y],[t.x+.18,h,t.y],[t.x-.18,h,t.y],bark);
          b.quad([t.x,0,t.y-.18],[t.x,0,t.y+.18],[t.x,h,t.y+.18],[t.x,h,t.y-.18],bark);
          b.loft([[h-r*.72,.15,.15,t.x,t.y],[h,r,r,t.x,t.y],[h+r*.92,.4,.4,t.x+r*.19,t.y]],6,foliage,null,0);
        }
      }
    if(!b.i.length)return null;
    const mesh=new THREE.Mesh(b.geo(),mat);
    group.add(mesh);
    return mesh;
  }
  const landmarks=new Map();
  for(const e of ents)if(['bridge','river','rotunda','pyap','steamer','tower','brick','ptower'].includes(e.k)&&props[e.k]){
    const mesh=new THREE.Mesh(props[e.k],mat);
    mesh.position.set(e.x,e.k==='steamer'||e.k==='pyap'?-.38:0,e.y);
    mesh.rotation.y=e.k==='steamer'?0:e.fa||0;
    group.add(mesh);
    landmarks.set(e,mesh);
  }
  const surface=height=>({height,rt:null,last:-10,position:new THREE.Vector3(),direction:new THREE.Vector3(),
    u:{uMirror:{value:null},uMirrorVP:{value:new THREE.Matrix4()},uMirrorOn:{value:0}}});
  const river=surface(-.42),street=surface(0);
  const clear=new THREE.Color(),look=new THREE.Vector3();
  let previousX=Infinity,previousY=Infinity,broken=false;
  function release(){
    for(const m of blocks.values())if(m){group.remove(m);m.geometry.dispose();}
    blocks.clear();
    previousX=previousY=Infinity;
    for(const f of [river,street]){
      if(f.rt)f.rt.dispose();
      f.rt=null;
      f.u.uMirror.value=null;
      f.u.uMirrorOn.value=0;
    }
  }
  function prepare(x,y){
    if(Math.hypot(previousX-x,previousY-y)<22)return;
    previousX=x;previousY=y;
    const needed=new Set();
    const span=chunkSize,R=161+span*.72+22;
    for(let j=Math.floor((y-R)/span);j<=Math.floor((y+R)/span);j++)
      for(let i=Math.floor((x-R)/span);i<=Math.floor((x+R)/span);i++){
        if(Math.hypot((i+.5)*span-x,(j+.5)*span-y)>R)continue;
        const k=i+','+j;
        needed.add(k);
        if(!blocks.has(k))blocks.set(k,block(i,j));
      }
    for(const [k,m] of blocks)if(!needed.has(k)){
      if(m){group.remove(m);m.geometry.dispose();}
      blocks.delete(k);
    }
  }
  function update(renderer,cam,level,time,waterNear,wet){
    if(broken||!level||(!waterNear&&!wet)||cam.position.y<.02){
      if(river.rt||street.rt)release();
      return;
    }
    cam.updateMatrixWorld();
    cam.getWorldDirection(look);
    const width=level===2?448:288;
    const aspect=cam.aspect;
    const w=Math.round(width*Math.min(1,aspect)),h=Math.round(width/Math.max(1,aspect));
    let next=null;
    for(const f of [river,street]){
      const active=f===river?waterNear:wet;
      if(!active){
        f.u.uMirrorOn.value=0;
        if(f.rt && time-f.last>5){
          f.rt.dispose();f.rt=null;f.u.uMirror.value=null;
        }
        continue;
      }
      const moved=cam.position.distanceToSquared(f.position);
      const dot=f.direction.dot(look);
      const stale=!f.rt||f.rt.width!==w||f.rt.height!==h||moved>5||dot<.95;
      if(stale)f.u.uMirrorOn.value=0;
      const interval=(moved<.0004 && dot>.99999) ? .3 : level===2 ? .038 : .068;
      if((stale||time-f.last>=interval)&&(!next||f.last<next.last))next=f;
    }
    if(!next)return;
    const f=next,old=renderer.getRenderTarget(),alpha=renderer.getClearAlpha();
    renderer.getClearColor(clear);
    try{
      prepare(cam.position.x,cam.position.z);
      for(const [e,m] of landmarks)m.visible=live(e);
      if(!f.rt)f.rt=new THREE.WebGLRenderTarget(w,h);
      else if(f.rt.width!==w||f.rt.height!==h)f.rt.setSize(w,h);
      group.scale.y=-1;group.position.y=f.height*2;
      renderer.setRenderTarget(f.rt);
      renderer.setClearColor(0,0);
      renderer.render(view,cam);
      f.u.uMirrorVP.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
      f.u.uMirror.value=f.rt.texture;
      f.u.uMirrorOn.value=1;
      f.position.copy(cam.position);f.direction.copy(look);f.last=time;
    }catch(e){
      broken=true;release();
      console.warn('Reflections unavailable. Using the sky only.',e);
    }finally{
      renderer.setRenderTarget(old);
      renderer.setClearColor(clear,alpha);
    }
  }
  return {river:river.u,street:street.u,update,release};
}

// Keep the centre of the shadow map locked to light-space pixels, even on
// diagonal streets. The camera still follows the same point ahead of the player.
const right=new THREE.Vector3(),up=new THREE.Vector3();
export function anchorShadow(target,sunDir,x,z,texel){
  right.set(sunDir.z,0,-sunDir.x).normalize();
  up.crossVectors(sunDir,right);
  target.set(x,0,z);
  for(const axis of [right,up]){
    const v=axis.dot(target);
    target.addScaledVector(axis,Math.round(v/texel)*texel-v);
  }
}
