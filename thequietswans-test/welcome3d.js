/* The Quiet Swans - the Welcome to Swan Hill sign by the southern highway: a brown shield with a cream scrolled edge, on two posts, with bottlebrush in front. Drawn from scratch. */
import*as THREE from'three';import{GB,C}from'./build3d.js';
export function initWelcome(scene){if(typeof WELC==='undefined')return()=>{};const GLOW=.45,root=new THREE.Group();scene.add(root);root.position.set(WELC.x,0,WELC.y);root.rotation.y=WELC.a;
 /* half the outline, from the middle of the top down to the point, and then the same again backwards. k draws it in */
 const pts=(k,scroll)=>{const R=[[0,1.23],[.34,1.21],[.50,1.10],[.68,1.10],[.80,1.14]];if(scroll)R.push([.90,1.20],[.99,1.19],[1.04,1.11],[1.10,1.02],[1.20,.96],[1.27,.90],[1.26,.80],[1.17,.78]);else R.push([.93,1.10],[1.06,.97],[1.15,.84]);
   R.push([1.10,.52],[1.12,.22]);if(scroll)R.push([1.20,.12],[1.29,.05],[1.27,-.05],[1.19,-.07]);else R.push([1.17,.0]);R.push([1.20,-.30],[1.10,-.66],[.88,-.96],[.55,-1.14],[.24,-1.21]);if(scroll)R.push([.17,-1.30],[.08,-1.33],[0,-1.33]);else R.push([0,-1.23]);
   const L=R.map(([x,y])=>[x*k,y*k]);return L.concat(L.slice(1,-1).reverse().map(([x,y])=>[-x,y]));},
  shape=p=>{const s=new THREE.Shape(),n=p.length,m=i=>[(p[i%n][0]+p[(i+1)%n][0])/2,(p[i%n][1]+p[(i+1)%n][1])/2];s.moveTo(...m(0));for(let i=1;i<=n;i++)s.quadraticCurveTo(p[i%n][0],p[i%n][1],...m(i));return s;},
  slab=(p,d,z,c,r=.75)=>{const o=new THREE.Mesh(new THREE.ExtrudeGeometry(shape(p),{depth:d,bevelEnabled:false,curveSegments:5}),new THREE.MeshStandardMaterial({color:C(c),roughness:r,emissive:C(c),emissiveIntensity:GLOW}));o.position.set(0,3.55,z);o.castShadow=o.receiveShadow=true;root.add(o);return o;};
 slab(pts(1,1),.07,-.035,'#b9a483');slab(pts(.90,0),.10,-.05,'#57382f');
 const cv=document.createElement('canvas');cv.width=1024;cv.height=1024;const map=new THREE.CanvasTexture(cv);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;
 const draw=()=>{const g=cv.getContext('2d');g.clearRect(0,0,1024,1024);g.fillStyle='#efe4c8';g.textAlign='center';g.textBaseline='alphabetic';const put=(t,y,s,w,f)=>{g.save();g.font=f(s);const q=g.measureText(t).width;g.translate(512,y);g.scale(w/q,1);g.fillText(t,0,0);g.strokeStyle='#efe4c8';g.lineWidth=s*.05;g.lineJoin='round';g.strokeText(t,0,0);g.restore();},F=s=>`700 ${s}px "Roboto Slab","Rockwell","Georgia",serif`;
  put('Welcome',385,196,640,F);put('TO',494,96,112,F);put('SWAN HILL',712,250,880,F);
  g.strokeStyle='#efe4c8';g.lineWidth=5;g.beginPath();for(const s of[-1,1]){g.moveTo(512+s*320,798);g.lineTo(512+s*150,798);}g.stroke();g.lineWidth=9;g.beginPath();for(const s of[-1,1])g.ellipse(512+s*38,798,40,19,0,0,7);g.stroke();for(const s of[-1,1]){g.beginPath();g.moveTo(512+s*92,798);g.lineTo(512+s*120,784);g.lineTo(512+s*148,798);g.lineTo(512+s*120,812);g.fill();}map.needsUpdate=true;};draw();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(draw);
 const face=new THREE.Mesh(new THREE.PlaneGeometry(2.3,2.3),new THREE.MeshStandardMaterial({map,emissiveMap:map,emissive:C('#ffffff'),emissiveIntensity:.4,transparent:true,roughness:.7,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));face.position.set(0,3.55,.056);root.add(face);
 /* two posts, the garden bed and what grows in it */
 const g=new GB();for(const s of[-1,1])g.box(s*.70,1.55,-.10,.13,3.1,.10,C('#3b2923'));
 g.box(-1.9,.13,1.55,.34,.30,.30,C('#b8b0a2'));
 const m=new THREE.Mesh(g.geo(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}));m.castShadow=m.receiveShadow=true;root.add(m);
 const bed=new THREE.Mesh(new THREE.CircleGeometry(1,28),new THREE.MeshStandardMaterial({color:C('#6b4b39'),roughness:1,polygonOffset:true,polygonOffsetFactor:-1}));bed.rotation.x=-Math.PI/2;bed.scale.set(4.1,1.8,1);bed.position.set(-.2,.02,1.0);bed.receiveShadow=true;root.add(bed);
 return cam=>{root.visible=!G.trn&&Math.abs(cam.position.x-WELC.x)<420&&Math.abs(cam.position.z-WELC.y)<420;};}
