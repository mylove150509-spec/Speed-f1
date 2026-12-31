// cheap touches that sell the speed: camera inertia, glowing brake discs, rubbered racing line, gear shift kick
import * as THREE from 'three';
import {N,DS,at,curv,wrap} from './track.js';
export function makeRealism(scene){
 let line=null,accel=0,lastV=0,gear=0,heat=0,roll=0,discs=[],car=null;
 const lineM=new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.26,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,side:THREE.DoubleSide});
 const glow=document.createElement('canvas');glow.width=glow.height=64;{const g=glow.getContext('2d'),r=g.createRadialGradient(32,32,4,32,32,31);r.addColorStop(0,'#fff0');r.addColorStop(.45,'#ff7a18');r.addColorStop(.7,'#ff2a00aa');r.addColorStop(1,'#f000');g.fillStyle=r;g.fillRect(0,0,64,64);}
 const discM=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(glow),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),discG=new THREE.CircleGeometry(.3,20).rotateY(Math.PI/2);
 return {
  get lag(){return Math.max(-.8,Math.min(.8,accel*.028));},get roll(){return roll;},
  // rebuild the dark line the cars have laid down, hugging the inside of each corner
  track(){if(line){scene.remove(line);line.geometry.dispose();}
   const off=[];for(let i=0;i<N;i+=2){let s=0;for(let k=-40;k<=40;k+=8)s+=curv[wrap(i+k)];off.push(Math.max(-4.5,Math.min(4.5,s/11*260)));}
   const M=off.length,pos=new Float32Array(M*6),idx=[];for(let j=0;j<M;j++){const s=j*2*DS,a=at(s,off[j]-1.5).p,b=at(s,off[j]+1.5).p;pos.set([a.x,.025,a.z,b.x,.025,b.z],j*6);const u=j*2,v=((j+1)%M)*2;idx.push(u,u+1,v,u+1,v+1,v);}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(idx);line=new THREE.Mesh(g,lineM);scene.add(line);},
  // returns true on the frame of an upshift
  update(dt,me,racing){if(car!==me.wheels){for(const d of discs)d.removeFromParent();car=me.wheels;discs=car.map((w,i)=>{const d=new THREE.Mesh(discG,discM);d.position.x=(i%2?-1:1)*.24;w.piv.add(d);return d;});}
   const a=dt>0?(me.v-lastV)/dt:0;lastV=me.v;accel+=(Math.max(-30,Math.min(30,a))-accel)*Math.min(1,dt*5);
   heat=Math.max(0,Math.min(1,heat+(racing&&me.brk>0&&me.v>25?dt*3:-dt*.9)));discM.opacity=heat;
   roll+=((me.v>10?-me.steer*Math.min(me.v/90,1)*.028:0)-roll)*Math.min(1,dt*6);
   const g=me.v<1?0:Math.min(8,1+Math.floor(me.v/12)),up=racing&&g>gear&&gear>0;gear=g;return up;}};}
