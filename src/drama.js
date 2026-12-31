// broadcast drama: crash slow motion, race call-outs, camera flashes in the stands, TV helicopter, engine fire
import * as THREE from 'three';
export function makeDrama(scene,{pop,cheer,flashEl}){
 // camera flashes
 const N=90,pos=new Float32Array(N*3).fill(-999),life=new Float32Array(N),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const cv=document.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d'),gr=x.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'#fff');gr.addColorStop(1,'transparent');x.fillStyle=gr;x.fillRect(0,0,32,32);
 const flashes=new THREE.Points(g,new THREE.PointsMaterial({size:2.4,map:new THREE.CanvasTexture(cv),color:new THREE.Color(8,8,9),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));flashes.frustumCulled=false;scene.add(flashes);
 // helicopter
 const heli=new THREE.Group(),m=c=>new THREE.MeshStandardMaterial({color:c,metalness:.5,roughness:.35});
 const add=(geo,col,px,py,pz,parent=heli)=>{const o=new THREE.Mesh(geo,m(col));o.position.set(px,py,pz);parent.add(o);return o;};
 add(new THREE.SphereGeometry(1.5,16,12),0xd5101f,0,0,0).scale.set(1,.85,1.5);add(new THREE.SphereGeometry(1,12,10),0x14202e,0,.15,1.4);
 add(new THREE.BoxGeometry(.3,.35,4.2),0xe8ecf2,0,.2,-3.6);add(new THREE.BoxGeometry(.12,1.4,.6),0xd5101f,0,.8,-5.5);
 for(const s of [-1,1]){add(new THREE.BoxGeometry(.14,.14,3.4),0x222222,s*1,-1.6,.2);add(new THREE.BoxGeometry(.1,.8,.1),0x222222,s*.9,-1.2,.8);}
 const rotor=new THREE.Group();rotor.position.y=1.55;heli.add(rotor);add(new THREE.BoxGeometry(9,.05,.35),0x111111,0,0,0,rotor);add(new THREE.BoxGeometry(.35,.05,9),0x111111,0,0,0,rotor);
 const tail=new THREE.Group();tail.position.set(.25,.8,-5.6);heli.add(tail);add(new THREE.BoxGeometry(.04,1.7,.16),0x111111,0,0,0,tail);
 const beam=new THREE.Mesh(new THREE.ConeGeometry(6,28,24,1,true),new THREE.MeshBasicMaterial({color:0xbfd8ff,transparent:true,opacity:.05,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));beam.position.y=-15;heli.add(beam);
 heli.visible=false;scene.add(heli);
 let slow=0,cool=0,best=0,pos_=0,cand=0,hold=0,lastLap=false,t=0;
 return {heli,
  reset(){slow=0;cool=0;best=0;pos_=0;cand=0;hold=0;lastLap=false;flashEl.style.opacity=0;life.fill(0);pos.fill(-999);g.attributes.position.needsUpdate=true;},
  get slow(){return slow>0;},
  // time scale for the simulation; dt is real time
  scale(dt){cool-=dt;if(slow<=0)return 1;slow-=dt;const a=Math.max(0,(slow-.75)*1.3);flashEl.style.opacity=a;if(slow<=0)flashEl.style.opacity=0;return slow>.25?.3:.3+(1-slow/.25)*.7;},
  crash(power){if(power<13||cool>0)return;slow=1.15;cool=7;},
  race(dt,me,order,laps,racing,items){if(!racing)return;
   const p=order.indexOf(me)+1;
   if(!pos_){if(me.prog>60)pos_=cand=p;}else if(p!==cand){cand=p;hold=0;}else if(p!==pos_&&(hold+=dt)>.7){if(!items&&me.v>25){if(p<pos_){if(p===1){pop('👑 선두!');cheer();}}else pop('⬇ P'+p);}pos_=p;}
   for(const c of order)if(c.best&&(!best||c.best<best-.001)){const first=!best;best=c.best;if(!first&&!items){pop(c===me?'🟣 패스티스트 랩!':'🟣 '+c.name+' 최속랩');if(c===me)cheer();}}
   if(!lastLap&&laps>1&&me.lap===laps){lastLap=true;pop('🏁 LAST LAP');cheer();}},
  update(dt,{spots,night,indoor,target,state}){t+=dt;
   const live=state==='race'||state==='count'||state==='intro'||state==='podium';
   const rate=state==='podium'?60:state==='race'?(night?14:5):state==='count'||state==='intro'?18:0;
   for(let i=0;i<N;i++){if(life[i]>0){life[i]-=dt;if(life[i]<=0)pos[i*3+1]=-999;}else if(spots?.length&&Math.random()<rate*dt/N){const s=spots[Math.random()*spots.length|0];pos.set([s.x,s.y+1.3,s.z],i*3);life[i]=.07+Math.random()*.07;}}
   g.attributes.position.needsUpdate=true;
   heli.visible=live&&!indoor&&!!target;if(!heli.visible)return;
   const h=target.h+t*.12,want=new THREE.Vector3(target.x+Math.sin(h)*38,30+Math.sin(t*.7)*2,target.z+Math.cos(h)*38);
   if(heli.position.distanceToSquared(want)>250000)heli.position.copy(want);else heli.position.lerp(want,Math.min(1,dt*.9));
   heli.lookAt(target.x,heli.position.y-6,target.z);rotor.rotation.y+=dt*38;tail.rotation.x+=dt*50;beam.visible=!!night;}
 };
}
