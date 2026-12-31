import * as THREE from 'three';
import {at,LEN} from './track.js';
export const SC_SPEED=38;
// a yellow road-going coupe with a light bar, so it never looks like a race car
function sportsCar(){const root=new THREE.Group(),m=(c,r=.3,me=.5)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:me});
 const add=(g,mat,x,y,z)=>{const o=new THREE.Mesh(g,mat);o.position.set(x,y,z);o.castShadow=true;root.add(o);return o;},box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),paint=m(0xffd000);
 add(box(2,.5,4.5),paint,0,.62,0);add(box(1.7,.55,2),m(0x101820,.08,.9),0,1.12,-.35);add(box(1.6,.1,1.5),paint,0,1.42,-.45);add(box(1.9,.08,.4),m(0x14161b),0,1.1,-2.15);
 for(const x of [-.65,.65]){add(box(.45,.14,.06),new THREE.MeshBasicMaterial({color:0xff2200}),x,.7,-2.27);add(box(.4,.14,.06),new THREE.MeshBasicMaterial({color:0xffffee}),x,.68,2.27);}
 const tyre=new THREE.CylinderGeometry(.4,.4,.32,18).rotateZ(Math.PI/2),wheels=[];for(const x of [-.98,.98])for(const z of [1.45,-1.45])wheels.push({spin:add(tyre,m(0x0c0c0c,.9,0),x,.4,z)});
 const lamps=[-.45,.45].map((x,i)=>{const l=new THREE.MeshStandardMaterial({color:0x221100,emissive:i?0xff2200:0xffaa00,emissiveIntensity:0});add(box(.6,.2,.3),l,x,1.57,-.45);return l;});
 return {root,wheels,lamps};}
// safety car: drives ahead of the leader while everyone holds a capped speed
export function makeSafety(scene){
 let car=null,lamps=[],left=0,s=0,used=false,t=0;
 return {
  get on(){return left>0;},get pos(){return car?[car.root.visible,Math.round(car.root.position.x),Math.round(car.root.position.z)]:null},get left(){return left;},
  reset(){left=0;used=false;if(car)car.root.visible=false;},
  deploy(leadProg){if(used)return false;used=true;left=16;s=leadProg+45;
   if(!car){car=sportsCar();lamps=car.lamps;scene.add(car.root);}
   car.root.visible=true;return true;},
  // returns true on the frame the race goes green again
  update(dt){if(left<=0)return false;left-=dt;t+=dt;s+=(left<5?SC_SPEED+25:SC_SPEED)*dt;
   const q=at(Math.max(0,s)%LEN,0);car.root.position.set(q.p.x,0,q.p.z);car.root.rotation.y=q.h;for(const w of car.wheels)w.spin.rotation.x+=SC_SPEED*dt/.36;
   lamps.forEach((m,i)=>m.emissiveIntensity=((t*4|0)+i)%2?9:0);
   if(left<=0){car.root.visible=false;return true;}return false;}};
}
