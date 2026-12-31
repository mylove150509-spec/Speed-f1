import * as THREE from 'three';
import {LEN,at,TRACK_NAMES} from './track.js';
import {WEATHER_NAMES} from './world.js';
import {audio} from './audio.js';
const $=id=>document.getElementById(id);
const V=(p,y)=>p.clone().setY(y);
const ease=t=>t*t*(3-2*t);
// each shot: seconds, fov, camera(t), target(t), caption; drive() moves cars for action shots
function shots(kind,me,cars,cfg){
 const near=(s,d,y)=>V(at(s,d).p,y),car=(c,fx,sx,y)=>{const f=new THREE.Vector3(Math.sin(c.h),0,Math.cos(c.h)),r=new THREE.Vector3(f.z,0,-f.x);return c.root.position.clone().addScaledVector(f,fx).addScaledVector(r,sx).setY(y);};
 const set=(c,s,d)=>{const q=at(s,d);c.root.position.set(q.p.x,0,q.p.z);c.root.rotation.y=q.h;c.h=q.h;for(const w of c.wheels)w.spin.rotation.x+=1.3;};
 const fly={dur:3.8,fov:55,pos:t=>near(LEN-330+t*170,-9+t*6,24-t*17),look:t=>near(LEN-190+t*200,0,2),big:TRACK_NAMES[cfg.track],small:`${(LEN/1000).toFixed(2)} KM · ${cfg.track===6||cfg.track===7?'실내':WEATHER_NAMES[cfg.weather]}`};
 const blast={dur:3.2,fov:58,flash:1,pos:t=>near(LEN+70,6.5,.8),look:t=>near(LEN+40+t*30,0,.8),big:'FULL THROTTLE',small:'340 KM/H',
  drive(t){const head=LEN-90+t*3.2*88;cars.forEach((c,i)=>set(c,head-i*9-(i%3)*2,((i%3)-1)*3.3));const d=Math.abs(head-20-(LEN+70));audio.update(.55+t*.45,1,80,0,0);audio.passing(d*.6,head<LEN+70?80:-80,.9);}};
 const chase={dur:3,fov:72,flash:1,pos:()=>car(me,-4.6,1.4,.75),look:()=>car(me,6,0,.7),big:'ONE CHANCE',small:'추월하라',
  drive(t){const s=LEN*.3+t*3*80;set(me,s,Math.sin(t*5)*2.5);set(cars[1],s+16-t*14,-3);set(cars[2],s+9-t*6,3.6);audio.update(.4+((t*3)%1)*.6,1,70+t*20,0,0);audio.passing(14-t*9,12,.85);}};
 const crowd={dur:2.6,fov:42,pos:t=>near(LEN-150+t*60,4,3.2),look:t=>near(LEN-120+t*60,-30,5),big:'GRAND PRIX',small:'만원 관중'};
 const wheel={dur:2.2,fov:30,flash:1,pos:t=>car(me,3.6-t,2.3,.45),look:t=>car(me,1.6,0,.45),big:'ENGINE ON',small:'',drive(t){audio.update(.15+Math.abs(Math.sin(t*9))*.7,t*9%3<1.6,0,0,0);}};
 const rivals={dur:2.8,fov:40,pos:t=>near(LEN-4-t*70,0,2.4-t*.8),look:t=>near(LEN-40-t*70,0,.6),big:'RIVALS 11',small:cars.slice(1,5).map(c=>c.name).join(' · ')};
 const title={dur:4.4,fov:45,flash:1,title:1,pos:t=>{const a=me.h+2.2+t*1.7;return me.root.position.clone().add(new THREE.Vector3(Math.sin(a)*(9-t*2),.7+t*1.6,Math.cos(a)*(9-t*2)));},look:()=>V(me.root.position,.9),big:'',small:''};
 const win=()=>V(at(30,0).p,0),face=t=>{const q=at(30,0),a=q.h+Math.PI+Math.sin(t*2.6-1.3)*.5,d=9.5-t*2.2;return win().add(new THREE.Vector3(Math.sin(a)*d,2.2+t*.5,Math.cos(a)*d));};
 if(kind==='podium')return [{dur:6.5,fov:46,pos:face,look:()=>win().setY(1.15),big:cfg.winner,small:'PODIUM'}];
 // low orbit around the car with the exhaust spitting flames
 const hero={dur:3.4,fov:38,flash:1,pos:t=>{const a=me.h+.5+t*2.6;return me.root.position.clone().add(new THREE.Vector3(Math.sin(a)*6.2,.45+t*1.1,Math.cos(a)*6.2));},look:()=>V(me.root.position,.55),big:'YOUR MACHINE',small:cfg.carName??'',
  drive(t){me.flame.visible=(t*7|0)%3===0;me.flame.scale.set(1,1,.8+Math.random());me.brakeM.emissiveIntensity=1.5+Math.sin(t*14);audio.update(.3+((t*4)%1)*.6,1,0,0,0);}};
 return kind==='open'?[fly,blast,chase,hero,crowd,rivals,wheel,title]:[{...fly,dur:2.8},{...wheel,dur:2.4,big:'YOU'}];}
let cur=null;
export const intro={
 get active(){return !!cur;},
 play(kind,camera,me,cars,cfg,done){const home=cars.map(c=>({p:c.root.position.clone(),r:c.root.rotation.y,h:c.h}));cur={list:shots(kind,me,cars,cfg),i:0,t:0,done,home,cars};$('cine').hidden=false;this.caption();},
 restore(){cur.cars.forEach((c,i)=>{c.flame.visible=false;c.brakeM.emissiveIntensity=0;const k=cur.home[i];c.root.position.copy(k.p);c.root.rotation.y=k.r;c.h=k.h;});audio.update(0,0,0,0,0);audio.passing(99,0,0);},
 caption(){const s=cur.list[cur.i],c=$('cap');$('shotn').textContent=cur.list.length>2?String(cur.i+1).padStart(2,'0')+' / '+String(cur.list.length).padStart(2,'0'):'';$('lines').hidden=!s.drive;{const w=$('swipe');w.classList.remove('go');w.offsetWidth;if(cur.i)w.classList.add('go');}$('capBig').textContent=s.big;$('capSmall').textContent=s.small;c.hidden=!s.big;$('slam').hidden=!s.title;c.style.animation='none';c.offsetWidth;c.style.animation='';},
 skip(){if(!cur)return;this.restore();const d=cur.done;cur=null;$('cine').hidden=true;d();},
 update(dt,camera){if(!cur)return;let s=cur.list[cur.i];cur.t+=dt;
  if(cur.t>=s.dur){this.restore();cur.t=0;if(++cur.i>=cur.list.length){cur.i--;return this.skip();}s=cur.list[cur.i];this.caption();}
  const k=cur.t/s.dur,e=ease(k)*.6+k*.4;s.drive?.(k);camera.position.copy(s.pos(e));
  const shake=s.drive?.045:s.title?Math.max(0,.3-cur.t)*.8:0;camera.position.x+=(Math.random()-.5)*shake;camera.position.y+=(Math.random()-.5)*shake;
  camera.lookAt(s.look(e));camera.fov=camera.aspect<1?s.fov*1.3:s.fov;camera.updateProjectionMatrix();
  const f=$('fade'),white=s.flash&&cur.t<.22;f.style.background=white?'#fff':'#000';f.style.opacity=white?1-cur.t/.22:Math.max(0,s.flash?0:1-cur.t/.35,1-(s.dur-cur.t)/.2);}
};
