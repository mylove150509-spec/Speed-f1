import * as THREE from 'three';
import {at,nearest,LEN,WALL,DS} from './track.js';
const HZ=20;
const lerpA=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
// records car positions and plays them back with broadcast style cameras
export function makeRecorder(){
 let data=[],acc=0,t=0,shot=-1,shotT=0,camAt=new THREE.Vector3();
 return {
  reset(){data=[];acc=0;},
  record(dt,cars){if((acc+=dt)<1/HZ)return;acc-=1/HZ;if(data.length<HZ*900){const f=new Float32Array(cars.length*3);cars.forEach((c,i)=>f.set([c.x,c.z,c.h],i*3));data.push(f);}},
  get length(){return data.length/HZ;},
  start(){t=0;shot=-1;shotT=0;},
  // returns false once the recording is over
  update(dt,cars,camera,me){t+=dt;const k=t*HZ,i=Math.floor(k),a=data[i],b=data[i+1];if(!b)return false;const f=k-i;
   cars.forEach((c,n)=>{const j=n*3,x=a[j]+(b[j]-a[j])*f,z=a[j+1]+(b[j+1]-a[j+1])*f,v=Math.hypot(b[j]-a[j],b[j+1]-a[j+1])*HZ;c.root.position.set(x,0,z);c.root.rotation.y=lerpA(a[j+2],b[j+2],f);for(const w of c.wheels)w.spin.rotation.x+=v*dt/.36;});
   const p=me.root.position,h=me.root.rotation.y,fw=new THREE.Vector3(Math.sin(h),0,Math.cos(h)),rt=new THREE.Vector3(fw.z,0,-fw.x);
   if((shotT-=dt)<=0||(shot===0&&camAt.distanceTo(p)>130)){shot=(shot+1)%5;shotT=shot===0?6:4;const idx=nearest(p.x,p.z,-1);let cs=(idx*DS+70)%LEN;if(cs<35||cs>LEN-35)cs=45;const q=at(cs,(shot%2?1:-1)*(WALL-2.5));camAt.copy(q.p).setY(shot===0?3.5:2);}
   let fov=45;
   if(shot===0){camera.position.copy(camAt);fov=Math.max(12,Math.min(55,900/Math.max(10,camAt.distanceTo(p))));}
   else if(shot===1){camera.position.copy(p).addScaledVector(fw,7).addScaledVector(rt,2.5).setY(1.1);}
   else if(shot===2){camera.position.copy(p).addScaledVector(fw,-14).setY(24);fov=55;}
   else if(shot===3){camera.position.copy(p).addScaledVector(rt,6).setY(.7);fov=50;}
   else{camera.position.copy(p).addScaledVector(fw,-.65).setY(1.55);fov=80;}
   camera.up.set(0,1,0);camera.lookAt(shot===4?p.clone().addScaledVector(fw,12).setY(.6):p.clone().setY(.6));camera.fov=camera.aspect<1?Math.min(90,fov*1.35):fov;camera.updateProjectionMatrix();return true;}
 };
}
// best lap of a time attack run, replayed as a see-through car
export function makeGhost(scene,makeCar){
 let car=null,best=null,lap=[],acc=0,key='';
 const show=v=>{if(car)car.root.visible=v;};
 return {
  load(k){key='speedf1ghost'+k;best=null;try{best=JSON.parse(localStorage.getItem(key));}catch(e){}lap=[];acc=0;show(false);},
  get time(){return best?.time||0;},
  off(){show(false);},
  newLap(){lap=[];acc=0;},
  finishLap(time){if(best&&time>=best.time)return false;best={time,p:lap.slice()};try{localStorage.setItem(key,JSON.stringify(best));}catch(e){}return true;},
  update(dt,me,lapTime,running){if(running&&(acc+=dt)>=1/HZ){acc-=1/HZ;if(lap.length<HZ*600*3)lap.push(Math.round(me.x*10)/10,Math.round(me.z*10)/10,Math.round(me.h*1000)/1000);}
   if(!best||!running)return show(false);const k=lapTime*HZ,i=Math.floor(k)*3;if(i+5>=best.p.length)return show(false);
   if(!car){car=makeCar(0x66ccff,0xffffff,0);car.root.traverse(o=>{for(const m of [].concat(o.material??[])){m.transparent=true;m.opacity=.32;m.depthWrite=false;}o.castShadow=false;});scene.add(car.root);}
   const f=k-Math.floor(k),p=best.p;show(true);car.root.position.set(p[i]+(p[i+3]-p[i])*f,0,p[i+1]+(p[i+4]-p[i+1])*f);car.root.rotation.y=lerpA(p[i+2],p[i+5],f);}
 };
}
