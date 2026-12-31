import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {N,HW,WALL,LEN,DS,pts,curv,at,minDist} from './track.js';
import {people,place,waver,flagGeo,flagMaterial,uTime} from './people.js';
let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const lam=c=>new THREE.MeshLambertMaterial({color:c});
const clear=(p,i,m)=>minDist(p.x,p.z,i)>m;
const TEAM=[0xd6001c,0x0a3fbf,0xff6a00,0x00a19a,0x111317,0xf2f4f8,0x0b6b3a,0x6a1bd1,0xe8c200,0xff4fa0,0x7d8794,0x0090ff];

export function buildDetails(scene,night){
 const wavers=[],cols=['#ffd400','#1257d6','#e10600','#0a9d4a'];
 // marshal posts around the lap
 const decks=[];for(let k=0;k<14;k++){const s=LEN*(k+.5)/14,side=k%2?1:-1,q=at(s,side*(WALL+2));if(!clear(q.p,q.i,WALL+1))continue;
  const d=new THREE.BoxGeometry(2.6,1.2,2.6);d.translate(q.p.x,.6,q.p.z);decks.push(d);
  wavers.push(waver(scene,q.p.x,1.2,q.p.z,q.h+Math.PI,cols[k%4],1.25));}
 if(decks.length)scene.add(new THREE.Mesh(mergeGeometries(decks),lam(0xf2f2f2)));
 // chequered flag at the line
 {const q=at(14,-(WALL+1.6));const d=new THREE.Mesh(new THREE.BoxGeometry(2.4,2.4,2.4),lam(0xc1121f));d.position.set(q.p.x,1.2,q.p.z);scene.add(d);
  wavers.push({...waver(scene,q.p.x,2.4,q.p.z,q.h+Math.PI,'chk',1.7),finish:true});}
 // pit crews, photographers, tyre sets
 const crew=[],tyres=[],cam=[];
 for(let k=0;k<12;k++){const base=LEN-190+k*26;for(let j=0;j<6;j++){const q=at(base+(j-2.5)*2.1,WALL+2+rnd()*2.4);crew.push({m:place(q.p.x,0,q.p.z,q.h-Math.PI/2+(rnd()-.5),1.05),shirt:TEAM[k],pants:TEAM[k]});}
  for(let j=0;j<4;j++){const q=at(base+8+j*.9,WALL+3.5);for(let n=0;n<3;n++)tyres.push([q.p.x,.18+n*.32,q.p.z]);}}
 // tyre walls on the outside of tight corners
 for(let i=0;i<N;i+=3){if(Math.abs(curv[i])<0.012)continue;const q=at(i*DS,(curv[i]>0?-1:1)*(WALL+.15));if(!clear(q.p,i,WALL-.5))continue;for(let n=0;n<3;n++)tyres.push([q.p.x,.18+n*.33,q.p.z]);
  if(i%24===0){const p=at(i*DS,(curv[i]>0?-1:1)*(WALL+2.5));crew.push({m:place(p.p.x,0,p.p.z,p.h+(curv[i]>0?-1:1)*Math.PI/2,1.1),shirt:0x333a44});cam.push([p.p.x,p.p.z,p.h+(curv[i]>0?-1:1)*Math.PI/2]);}}
 people(scene,crew,{shadow:true});
 const o=new THREE.Object3D();
 if(tyres.length){const t=new THREE.TorusGeometry(.33,.15,4,8);t.rotateX(Math.PI/2);const im=new THREE.InstancedMesh(t,lam(0xffffff),tyres.length),c=new THREE.Color();
  tyres.forEach((p,i)=>{o.position.set(...p);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.setHex(i%3===1?0xc81414:0x17181c));});im.computeBoundingSphere();scene.add(im);}
 if(cam.length){const g=cam.map(([x,z,h])=>{const b=new THREE.BoxGeometry(.22,.2,.6);b.translate(0,1.55,.38);b.rotateY(h);b.translate(x,0,z);return b;});scene.add(new THREE.Mesh(mergeGeometries(g),lam(0x111111)));}
 // flag poles with rippling flags
 const poles=[],fm=['#d6001c','#1257d6','#ffb000','#0a9d4a','#7b2cbf','#ff6a00'].map(flagMaterial),fg=flagGeo(3.2,2);
 for(let k=0;k<40;k++){const q=at(LEN-200+k*11,-(WALL+22));if(!clear(q.p,q.i,WALL+6))continue;const p=new THREE.CylinderGeometry(.09,.12,17,6);p.translate(q.p.x,8.5,q.p.z);poles.push(p);
  const f=new THREE.Mesh(fg,fm[k%6]);f.position.set(q.p.x,16,q.p.z);f.rotation.y=q.h;scene.add(f);}
 if(poles.length)scene.add(new THREE.Mesh(mergeGeometries(poles),lam(0xd8dde3)));
 // sponsor bridges over the track
 for(const [f,text,bg] of [[.27,'NOVA ENERGY','#0b2a6b'],[.63,'SPEED F1','#b3121d']]){const q=at(LEN*f);if(!clear(q.p,q.i,WALL+4))continue;const g=new THREE.Group();
  for(const x of [-WALL-2,WALL+2]){const l=new THREE.Mesh(new THREE.BoxGeometry(1.4,8,1.4),lam(0x8a9099));l.position.set(x,4,0);g.add(l);}
  const c=document.createElement('canvas');c.width=1024;c.height=96;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,1024,96);x.fillStyle='#fff';x.font='italic 900 66px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(text,512,50);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const side=new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:night?1.4:0}),dk=lam(0x20242c);
  const b=new THREE.Mesh(new THREE.BoxGeometry(WALL*2+5.4,2.8,1.6),[dk,dk,dk,dk,side,side]);b.position.y=8.4;g.add(b);
  const fans=[];for(let n=0;n<26;n++)fans.push({m:place(-15+n*1.2,9.8,0,n%2?Math.PI:0),cheer:n%3===0});people(g,fans,{amp:.15});
  g.position.copy(q.p);g.rotation.y=q.h;scene.add(g);}
 // grid walk: drivers and team staff, shown only before the start
 const grid=new THREE.Group();scene.add(grid);const walk=[];
 for(let k=0;k<10;k++){const s=LEN-14-k*8,d=(k%2?-1:1)*3.2,c=TEAM[(k+1)%12];
  for(const [ds,dd,col] of [[1.2,2,c],[-1.6,1.9,c],[.2,-2.1,0xffffff]]){const q=at(s+ds,d+(d>0?dd:-dd));walk.push({m:place(q.p.x,0,q.p.z,q.h+(d>0?-1:1)*Math.PI/2+(dd<0?Math.PI:0)),shirt:col,pants:col===0xffffff?0x1f2430:col});}}
 people(grid,walk,{shadow:true});
 return {update(t,state){uTime.value=t;grid.visible=state==='menu';
   for(const w of wavers){const fast=w.finish&&state==='done'?2.2:1;w.arm.rotation.z=Math.sin(t*3.2*fast+w.phase)*.75-.25;}}};
}
