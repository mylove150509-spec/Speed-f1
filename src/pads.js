// glowing boost strips on the straights: drive over one for a short surge (player and rivals alike)
import * as THREE from 'three';
import {at,LEN,DS,wrap,curv} from './track.js';
export function makePads(scene,{onPlayer}){
 const root=new THREE.Group();root.visible=false;scene.add(root);
 const cv=document.createElement('canvas');cv.width=64;cv.height=128;{const g=cv.getContext('2d');g.fillStyle='rgba(0,190,255,.6)';g.fillRect(0,0,64,128);g.strokeStyle='#fff';g.lineWidth=11;for(let y=30;y<150;y+=34){g.beginPath();g.moveTo(8,y);g.lineTo(32,y-22);g.lineTo(56,y);g.stroke();}}
 const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.wrapT=THREE.RepeatWrapping;
 const mat=new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-5});
 const geo=new THREE.PlaneGeometry(4.2,11).rotateX(Math.PI/2);
 let pads=[],t=0,on=false;
 const straight=s=>{for(let m=0;m<140;m+=10)if(Math.abs(curv[wrap(Math.floor((s+m)/DS))])>.004)return false;return true;};
 return {
  get count(){return pads.length;},get list(){return pads;},get on(){return on;},
  reset(active,cars){on=active;root.visible=on;root.clear();pads=[];for(const c of cars){c.padT=0;if(on)c.nitro=0;}if(!on)return;
   let last=-1e9;for(let s=120;s<LEN-200&&pads.length<6;s+=20){if(s-last<LEN/7||!straight(s))continue;last=s;const d=[-3.2,3,0][pads.length%3],q=at(s,d),m=new THREE.Mesh(geo,mat);m.position.set(q.p.x,.05,q.p.z);m.rotation.y=q.h;root.add(m);pads.push({x:q.p.x,z:q.p.z});}},
  update(dt,cars){if(!on)return;t+=dt;tx.offset.y=(t*1.6)%1;
   for(const c of cars){if(c.out)continue;if(c.nitro>0)c.nitro-=dt;if((c.padT-=dt)>0)continue;
    for(const p of pads){const dx=c.x-p.x,dz=c.z-p.z;if(dx*dx+dz*dz<22){c.nitro=1.1;c.padT=1.5;if(c.player)onPlayer();break;}}}}};}
