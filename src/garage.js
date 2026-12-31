import * as THREE from 'three';
// names are parodies of real models; no logos or real designs
export const CARS=[
 {id:'r1',name:'횬다이 N 비전',price:0,body:0xd6001c,trim:0x16171d,cyl:6,engine:'V6 터보',acc:1,top:1,grip:1,brk:1},
 {id:'volt',name:'포르쉐리 911 GT',price:8000,body:0xf5d000,trim:0x111111,cyl:8,engine:'V8',acc:1.06,top:1.015,grip:1.03,brk:1.04,fin:1},
 {id:'aqua',name:'아우딘 R9',price:18000,body:0x00b8d9,trim:0x06143a,cyl:8,engine:'V8',acc:1.11,top:1.03,grip:1.07,brk:1.08,fin:1,glow:0x00e5ff},
 {id:'amg',name:'벤쯔 AMK 원',price:25000,body:0xc8ced6,trim:0x00a19a,cyl:6,engine:'V6 터보',acc:1.14,top:1.04,grip:1.08,brk:1.09,fin:1},
 {id:'phantom',name:'맥라랜 P2',price:32000,body:0x101116,trim:0xff2bd6,cyl:10,engine:'V10',acc:1.16,top:1.05,grip:1.1,brk:1.1,fin:1,glow:0xff2bd6,wing2:1},
 {id:'lambo',name:'람브로미니 아벤타돌',price:40000,body:0x7ed321,trim:0x0b0b0b,cyl:12,engine:'V12',acc:1.19,top:1.06,grip:1.11,brk:1.12,fin:1,glow:0x39ff14,wing2:1},
 {id:'inferno',name:'페라디 SF-99',price:50000,body:0xe10600,trim:0xffd000,cyl:10,engine:'V10',acc:1.23,top:1.07,grip:1.13,brk:1.14,wing2:1,glow:0xff6a00},
 {id:'koenig',name:'코닉세크 제스코',price:62000,body:0xf4f4f4,trim:0xff4400,cyl:8,engine:'V8',acc:1.26,top:1.09,grip:1.14,brk:1.16,fin:1,wing2:1},
 {id:'legend',name:'부가치 시론 골드',price:80000,body:0xd9a520,trim:0x0b0b0b,cyl:12,engine:'V12',acc:1.3,top:1.1,grip:1.18,brk:1.2,fin:1,glow:0xffd35a,wing2:1,gold:1},
 {id:'jesko',name:'파가니니 존다 R',price:100000,body:0x2b1a5e,trim:0x00e5ff,cyl:12,engine:'V12',acc:1.33,top:1.12,grip:1.21,brk:1.23,fin:1,glow:0x8a5cff,wing2:1}];
export const COSTS=[2000,3500,5500,8000,11000];
export const PARTS=[['eng','엔진','가속·최고속'],['aero','에어로','접지·최고속'],['tyre','타이어','접지력'],['brk','브레이크','제동력'],['ers','ERS 배터리','부스트 시간']];
export const PAINTS=[0xd6001c,0xff4400,0xf5d000,0x22b14c,0x00b8d9,0x0a3fbf,0x6a1bd1,0xff2bd6,0xf4f4f4,0x101116,0x7d8794,0xd9a520];
export const PRIZE=[6000,4500,3500,2800,2200,1800,1500,1200,1000,800,700,600];
let save={money:10000,owned:['r1'],car:'r1'};
try{Object.assign(save,JSON.parse(localStorage.getItem('speedf1garage')||'{}'));}catch(e){}
const store=()=>{try{localStorage.setItem('speedf1garage',JSON.stringify(save));}catch(e){}};
export const garage={
 get money(){return save.money;},get car(){return CARS.find(c=>c.id===save.car)||CARS[0];},
 owns:id=>save.owned.includes(id),
 earn(n){save.money+=n;store();},
 // buys if needed, then equips; false when it cannot be afforded
 // tuning is stored per car
 tune(id){save.tune??={};return save.tune[id]??={eng:0,aero:0,tyre:0,brk:0,ers:0};},
 upgrade(id,k){const t=this.tune(id),cost=COSTS[t[k]];if(!this.owns(id)||cost===undefined||save.money<cost)return false;save.money-=cost;t[k]++;store();return true;},
 paint(id,k,v){if(!this.owns(id))return false;this.tune(id)[k]=v;store();return true;},
 // the car as it drives: factory numbers plus upgrades and paint
 build(c){const t=this.tune(c.id);return {...c,body:t.body??c.body,trim:t.trim??c.trim,glow:t.glow===undefined?c.glow:t.glow,
  acc:c.acc+t.eng*.025,top:c.top+t.eng*.005+t.aero*.006,grip:c.grip+t.aero*.014+t.tyre*.022,brk:c.brk+t.brk*.035,ers:1+t.ers*.16};},
 take(c){if(!this.owns(c.id)){if(save.money<c.price)return false;save.money-=c.price;save.owned.push(c.id);}save.car=c.id;store();return true;}};
// each car gets its own body kit so they can be told apart at a glance
function kit(m,c,add,mat){const dark=new THREE.MeshStandardMaterial({color:0x14161b,metalness:.6,roughness:.35}),chrome=new THREE.MeshStandardMaterial({color:0xdfe4ea,metalness:1,roughness:.15}),
  lit=new THREE.MeshStandardMaterial({color:0,emissive:c.glow||c.trim,emissiveIntensity:3}),B=(w,h,d)=>new THREE.BoxGeometry(w,h,d),R=m.parts.rw,L=m.parts.fl,Rr=m.parts.fr;
 const pair=f=>{f(1);f(-1);},pipe=(x,y)=>add(new THREE.CylinderGeometry(.055,.065,.4,12),chrome,x,y,-2.52).rotation.x=Math.PI/2;
 ({r1:()=>pair(s=>add(B(.03,.2,.4),mat,s*.8,.36,-1.0)),
  volt:()=>{add(B(1.04,.07,.3),mat,0,.66,-2.02).rotation.x=.35;pair(s=>add(new THREE.SphereGeometry(.09,14,10),chrome,s*.3,.56,1.7).scale.set(1,.6,1.5));},
  aqua:()=>pair(s=>{add(B(.05,.09,2.3),mat,s*.87,.2,-.3);for(let i=0;i<3;i++)add(B(.02,.2,.07),dark,s*.83,.42,-.1-i*.17).rotation.x=-.5;}),
  amg:()=>pair(s=>{add(B(.2,.03,.9),chrome,s*.56,.66,-.55);add(B(.03,.34,.5),mat,s*.93,.34,1.45);}),
  phantom:()=>pair(s=>{const f=add(B(.03,.36,.8),mat,s*.5,.74,-1.35);f.rotation.z=-s*.38;add(B(.035,.035,.8),lit,s*.57,.91,-1.35);}),
  lambo:()=>pair(s=>{for(let i=0;i<2;i++){const w=add(B(.34,.02,.2),mat,s*.78,.34+i*.14,2.34);w.rotation.z=s*.32;w.rotation.x=-.25;}const t=add(new THREE.ConeGeometry(.1,.55,3),mat,s*.62,.72,.05);t.rotation.x=-1.35;}),
  inferno:()=>{add(B(.26,.18,.5),mat,0,1.16,-.75);add(B(.2,.1,.02),dark,0,1.17,-.49);pair(s=>{const h=add(new THREE.ConeGeometry(.06,.5,10),mat,s*.22,.52,2.25);h.rotation.x=1.25;h.rotation.z=-s*.25;});},
  koenig:()=>{pair(s=>add(B(.05,.75,.62),mat,s*.62,.98,-2.33,R));add(B(1.3,.035,.24),dark,0,1.38,-2.45,R).rotation.x=-.25;},
  legend:()=>{pair(s=>{pipe(s*.14,.42);pipe(s*.3,.3);add(B(.03,.05,2.6),chrome,s*.84,.3,-.35);});},
  jesko:()=>{pair(s=>{add(B(.035,.035,1.5),lit,s*.83,.52,-.4);add(B(.03,.5,.03),lit,s*.59,.93,-2.56,R);const w=add(B(.5,.025,.22),mat,s*.84,.62,-1.9);w.rotation.z=s*.45;});add(B(1.0,.03,.03),lit,0,1.14,-2.55,R);}
 }[c.id]||(()=>{}))();}
export function decorate(m,c){
 const mat=new THREE.MeshStandardMaterial({color:c.trim,metalness:.6,roughness:.3});
 const add=(g,mt,x,y,z,p=m.body)=>{const o=new THREE.Mesh(g,mt);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o;};
 if(c.fin){const s=new THREE.Shape();s.moveTo(-.55,0);s.lineTo(-1.95,0);s.lineTo(-1.9,.55);s.lineTo(-.55,.1);const g=new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false});g.rotateY(-Math.PI/2);add(g,mat,.015,.58,0);}
 if(c.wing2){add(new THREE.BoxGeometry(1.06,.04,.2),mat,0,1.24,-2.42,m.parts.rw).rotation.x=-.4;for(const x of [-.55,.55])add(new THREE.BoxGeometry(.035,.2,.25),mat,x,1.17,-2.4,m.parts.rw);}
 if(c.glow){const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),gr=g.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'#fff');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(3.6,7),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),color:c.glow,transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending}));gl.rotation.x=-Math.PI/2;gl.position.y=.045;m.root.add(gl);
  for(const x of [-.79,.79])add(new THREE.BoxGeometry(.02,.025,2.4),new THREE.MeshStandardMaterial({color:0,emissive:c.glow,emissiveIntensity:5}),x,.11,-.4);}
 kit(m,c,add,mat);
 if(c.gold)m.body.traverse(o=>{if(o.material?.clearcoat){o.material.metalness=.95;o.material.roughness=.2;}});}
