import * as THREE from 'three';
import {people} from './people.js';
// pit crew that rushes to the car, jacks it up and swaps the wheels
export function makeCrew(scene){
 const root=new THREE.Group();root.visible=false;scene.add(root);
 const men=[[1.9,1.6,-1.57],[-1.9,1.6,1.57],[1.9,-1.6,-1.57],[-1.9,-1.6,1.57],[0,3.4,3.14],[0,-3.4,0],[2.7,0,-1.57],[-2.7,0,1.57]].map(([x,z,ry],i)=>{const g=new THREE.Group();root.add(g);
  people(g,[{m:new THREE.Matrix4(),shirt:i===4?0xffd000:0xd6001c,pants:0x14161b}],{shadow:true});g.userData={x,z,ry};return g;});
 const tyre=new THREE.CylinderGeometry(.36,.36,.34,16).rotateZ(Math.PI/2),mat=new THREE.MeshStandardMaterial({color:0x111111,roughness:.9});
 const spare=men.slice(0,4).map(m=>{const t=new THREE.Mesh(tyre,mat);t.position.set(0,.75,.45);m.add(t);return t;});
 const mark=new THREE.Mesh(new THREE.PlaneGeometry(3.4,6.4).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffd000,transparent:true,opacity:.35,depthWrite:false}));mark.position.y=.02;root.add(mark);
 return {
  place(p,h){root.position.set(p.x,0,p.z);root.rotation.y=h;},
  hide(){root.visible=false;},
  // k: 0..1 progress of the stop, negative while waiting for the car
  pose(k,t){root.visible=true;mark.visible=k<0;const near=k<0?0:Math.min(1,k*5,(1-k)*5);
   men.forEach((m,i)=>{const u=m.userData,out=1+(1-near)*.55;m.position.set(u.x*out,i<4&&near>.8?-.28+Math.sin(t*22+i)*.05:0,u.z*(1+(1-near)*.2));m.rotation.set(i<4?near*.35:0,u.ry,0,'YXZ');});
   spare.forEach(s=>s.visible=k<.5);}};
}
