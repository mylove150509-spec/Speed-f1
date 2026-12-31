// light ribbons off the rear wing while boosting
import * as THREE from 'three';
const N=18;
export function makeTrail(scene){
 const make=side=>{const g=new THREE.BufferGeometry(),pos=new Float32Array(N*6),col=new Float32Array(N*6),idx=[];for(let i=0;i<N-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}
  g.setIndex(idx);g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.frustumCulled=false;m.visible=false;scene.add(m);return {m,g,pos,col,side,pts:[]};};
 const lines=[make(-.8),make(.8)];let acc=0,heat=0;
 return {
  reset(){heat=0;for(const l of lines){l.pts.length=0;l.m.visible=false;}},
  update(dt,c,on,nitro){heat=Math.max(0,Math.min(1,heat+(on?dt*6:-dt*3)));if((acc+=dt)<1/60)return;acc=0;
   const fx=Math.sin(c.h),fz=Math.cos(c.h),r=nitro?[0,.75,1]:[1,.55,.05];
   for(const l of lines){l.m.visible=heat>0;if(!heat){l.pts.length=0;continue;}l.pts.unshift([c.x+fz*l.side-fx*2.4,c.z-fx*l.side-fz*2.4]);if(l.pts.length>N)l.pts.pop();
    for(let i=0;i<N;i++){const p=l.pts[Math.min(i,l.pts.length-1)],k=(1-i/(N-1))*heat*.8;l.pos.set([p[0],.78,p[1],p[0],.62,p[1]],i*6);for(let j=0;j<2;j++)l.col.set([r[0]*k,r[1]*k,r[2]*k],i*6+j*3);}
    l.g.attributes.position.needsUpdate=l.g.attributes.color.needsUpdate=true;}}};}
