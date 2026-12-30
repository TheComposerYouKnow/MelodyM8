/* The Quiet Swans - a pool draws many copies of one shape in a single call. */
import * as THREE from 'three';
class Pool{constructor(scene,geo,mat,max,shadow=1){this.m=new THREE.InstancedMesh(geo,mat,max);this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);this.m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(max*3).fill(1),3);this.m.frustumCulled=false;this.m.castShadow=!!shadow;this.m.receiveShadow=true;this.m.count=0;this.max=max;scene.add(this.m);}
  put(mx,c){if(this.m.count>=this.max)return;const i=this.m.count++;mx.toArray(this.m.instanceMatrix.array,i*16);if(c){const a=this.m.instanceColor.array;a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b;}}
  reset(){this.m.count=0;}done(){this.m.instanceMatrix.needsUpdate=true;this.m.instanceColor.needsUpdate=true;}}
export{Pool};
