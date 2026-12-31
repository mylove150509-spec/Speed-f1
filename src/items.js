import * as THREE from 'three';
import {at,LEN,HW,curv,wrap,DS} from './track.js';
export const ITEMS={nitro:['🔥','니트로'],missile:['🚀','미사일'],oil:['🛢️','오일'],shield:['🛡️','방패'],bolt:['⚡','번개']};
let ac=null;
function beep(f,d=.12,type='square',slide=1){try{ac??=new (window.AudioContext||window.webkitAudioContext)();ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*slide,t+d);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d);}catch(e){}}
// kart style layer on top of the race: item boxes, boost pads, weapons and overtake combos
export function makeItems(scene,{say,burst}){
 const root=new THREE.Group();root.visible=false;scene.add(root);
 let boxes=[],pads=[],oils=[],shots=[],on=false,t=0,rank=12,combo=0,comboT=0,rankT=0;
 const boxG=new THREE.BoxGeometry(1.3,1.3,1.3),oilG=new THREE.CircleGeometry(1.7,20).rotateX(-Math.PI/2);
 const oilM=new THREE.MeshStandardMaterial({color:0x08060c,roughness:.05,metalness:.9,polygonOffset:true,polygonOffsetFactor:-4});
 const c2=document.createElement('canvas');c2.width=c2.height=64;{const g=c2.getContext('2d');g.fillStyle='#ffb300';g.fillRect(0,0,64,64);g.fillStyle='#fff';g.font='900 48px Arial';g.textAlign='center';g.fillText('?',32,49);}
 const tx=new THREE.CanvasTexture(c2);tx.colorSpace=THREE.SRGBColorSpace;const boxM=new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:.92});
 const c3=document.createElement('canvas');c3.width=64;c3.height=128;{const g=c3.getContext('2d');g.fillStyle='rgba(0,200,255,.55)';g.fillRect(0,0,64,128);g.strokeStyle='#fff';g.lineWidth=10;for(let y=28;y<128;y+=36){g.beginPath();g.moveTo(8,y+18);g.lineTo(32,y-6);g.lineTo(56,y+18);g.stroke();}}
 const px=new THREE.CanvasTexture(c3);const padM=new THREE.MeshBasicMaterial({map:px,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-5,side:THREE.DoubleSide});
 const padG=new THREE.PlaneGeometry(4,8).rotateX(Math.PI/2);
 function build(){root.clear();boxes=[];pads=[];oils=[];shots=[];
  for(const f of [.13,.36,.6,.82])for(const d of [-4.5,0,4.5]){const q=at(LEN*f,d),m=new THREE.Mesh(boxG,boxM);m.position.set(q.p.x,1.1,q.p.z);root.add(m);boxes.push({m,x:q.p.x,z:q.p.z,off:0});}
  for(const [f,d] of [[.05,2.5],[.25,-3],[.48,3],[.71,-2.5],[.93,0]]){const q=at(LEN*f,d),m=new THREE.Mesh(padG,padM);m.position.set(q.p.x,.04,q.p.z);m.rotation.y=q.h;root.add(m);pads.push({x:q.p.x,z:q.p.z});}}
 function hit(c,who){if(c.shield>0){c.shield=0;if(c.player){say('🛡️ 막음!');beep(900,.2);}return;}if(c.spin>0||c.safe>0)return;c.spin=1.4;c.safe=3.5;c.nitro=0;burst(c);
  if(c.player){say('💥 맞았다!');beep(160,.5,'sawtooth',.3);}else if(who?.player){say('🎯 명중! '+c.name+'  +200');api.bonus+=200;beep(500,.3,'square',2);}}
 function use(c,cars,order){const it=c.item;if(!it)return;c.item=null;const me=c.player;
  if(it==='nitro'){c.nitro=3;if(me){say('🔥 니트로!');beep(200,.6,'sawtooth',5);}}
  else if(it==='shield'){c.shield=8;if(me){say('🛡️ 방패');beep(600,.3,'sine',2);}}
  else if(it==='oil'){const x=c.x-Math.sin(c.h)*5,z=c.z-Math.cos(c.h)*5,m=new THREE.Mesh(oilG,oilM);m.position.set(x,.03,z);root.add(m);oils.push({m,x,z,life:25,owner:c});if(me){say('🛢️ 오일 투하');beep(240,.2);}}
  else if(it==='missile'){const k=order.indexOf(c),target=order.slice(0,k).reverse().find(o=>!o.finished&&!o.out);const m=new THREE.Group();const b=new THREE.Mesh(new THREE.ConeGeometry(.35,1.8,8).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:0xff2a00}));m.add(b);m.position.set(c.x,.9,c.z);root.add(m);shots.push({m,target,owner:c,life:5,h:c.h});if(me){say(target?'🚀 발사 → '+target.name:'🚀 발사');beep(900,.5,'sawtooth',.25);}}
  else{for(const o of cars)if(o!==c&&!o.out){if(o.shield>0){o.shield=0;continue;}o.slow=3;burst(o);}say(me?'⚡ 번개! 전원 감속':'⚡ '+c.name+'의 번개!');beep(80,.7,'sawtooth',8);}}
 const api={bonus:0,get on(){return on;},get combo(){return comboT>0?combo:0;},
  reset(active,cars){on=active;root.visible=on;t=0;api.bonus=0;combo=0;comboT=0;rank=12;rankT=0;for(const c of cars){c.item=null;c.nitro=c.spin=c.slow=c.shield=c.safe=c.padT=0;c.hold=0;}if(on)build();else root.clear();},
  use(c,cars,order){if(on)use(c,cars,order);},
  update(dt,cars,order,racing){if(!on)return;t+=dt;
   for(const b of boxes){b.off-=dt;b.m.visible=b.off<=0;b.m.rotation.y=t*2;b.m.rotation.x=t;b.m.position.y=1.1+Math.sin(t*3+b.x)*.15;}
   for(const c of cars){if(c.out)continue;for(const k of ['nitro','spin','slow','shield','safe','padT'])if(c[k]>0)c[k]-=dt;
    for(const b of boxes)if(b.off<=0&&Math.hypot(c.x-b.x,c.z-b.z)<2.6){b.off=.8;if(!c.item){const k=order.indexOf(c),pool=k<3?['oil','oil','shield','nitro']:k<8?['missile','nitro','oil','shield','nitro']:['missile','missile','nitro','nitro','bolt'];c.item=pool[Math.random()*pool.length|0];c.hold=1+Math.random()*3;if(c.player){beep(700,.1);setTimeout(()=>beep(1100,.15),90);}}}
    for(const p of pads)if(c.padT<=0&&Math.hypot(c.x-p.x,c.z-p.z)<4){c.padT=1.5;c.nitro=Math.max(c.nitro,1.2);c.v+=8;if(c.player){say('💨 부스트!');beep(300,.3,'sawtooth',3);}}
    for(const o of oils)if(o.life>0&&Math.hypot(c.x-o.x,c.z-o.z)<2.2&&!(c===o.owner&&o.life>23)){o.life=0;hit(c,o.owner);}
    if(c.item&&!c.player&&racing&&(c.hold-=dt)<=0)use(c,cars,order);}
   for(const o of oils){o.life-=dt;if(o.life<=0)root.remove(o.m);}oils=oils.filter(o=>o.life>0);
   for(const s of shots){s.life-=dt;const p=s.m.position,g=s.target;if(g){s.h=Math.atan2(g.x-p.x,g.z-p.z);if(Math.hypot(g.x-p.x,g.z-p.z)<3.5){hit(g,s.owner);s.life=0;}}const v=Math.max(125,s.owner.v+40);p.x+=Math.sin(s.h)*v*dt;p.z+=Math.cos(s.h)*v*dt;s.m.rotation.y=s.h;burst(s.m.position,true);if(s.life<=0)root.remove(s.m);}shots=shots.filter(s=>s.life>0);
   // overtake combos
   comboT-=dt;if(racing&&(rankT+=dt)>.4){rankT=0;const me=cars[0],r=order.indexOf(me)+1;if(r<rank&&me.prog>60){combo=comboT>0?combo+(rank-r):rank-r;comboT=6;const pts=50*combo;api.bonus+=pts;say((combo>1?'🔥 '+combo+' COMBO!':'추월!')+'  +'+pts);beep(440+combo*90,.18,'square',1.5);}rank=r;}}};
 return api;
}
