import * as THREE from 'three';
import {at} from './track.js';
import {people,place,flagGeo,flagMaterial} from './people.js';
export const POINTS=[25,18,15,12,10,8,6,4,2,1,0,0];
export const ROUNDS=[[0,0],[1,1],[2,3],[3,0],[4,2],[5,0],[6,0],[7,0],[8,1]]; // [circuit, weather]
let season={round:0,pts:{}};
try{Object.assign(season,JSON.parse(localStorage.getItem('speedf1champ')||'{}'));}catch(e){}
const save=()=>{try{localStorage.setItem('speedf1champ',JSON.stringify(season));}catch(e){}};
export const champ={
 get round(){return season.round;},get over(){return season.round>=ROUNDS.length;},
 reset(){season={round:0,pts:{}};save();},
 award(order){order.forEach((c,i)=>season.pts[c.name]=(season.pts[c.name]||0)+POINTS[i]);season.round++;save();},
 table(cars){return cars.map(c=>({c,p:season.pts[c.name]||0})).sort((a,b)=>b.p-a.p);}};
// a rounded driver in team overalls: cap, arms that pump, the winner shakes champagne
function driver(color,rank,lam){const g=new THREE.Group(),suit=lam(color),white=lam(0xf2f4f8),dark=lam(0x15171d),skin=lam([0xf0c29a,0xc98d63,0x8d5a3b][rank]);
 const add=(geo,m,x,y,z,p=g)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o;};
 const cap=(r,l)=>new THREE.CapsuleGeometry(r,l,6,14);
 for(const s of [-1,1]){add(cap(.13,.56),suit,s*.16,.44,0);add(new THREE.BoxGeometry(.2,.12,.34),dark,s*.16,.06,.06);}
 add(cap(.29,.42),suit,0,1.16,0).scale.z=.72;add(new THREE.CylinderGeometry(.268,.268,.09,20),white,0,1.14,0).scale.z=.74;add(new THREE.BoxGeometry(.06,.5,.03),white,0,1.25,.215);
 add(new THREE.CylinderGeometry(.08,.09,.14,10),skin,0,1.69,0);add(new THREE.SphereGeometry(.19,20,16),skin,0,1.89,0);
 for(const s of [-1,1])add(new THREE.SphereGeometry(.022,8,6),dark,s*.065,1.9,.175);
 add(new THREE.SphereGeometry(.205,20,10,0,Math.PI*2,0,Math.PI*.42),suit,0,1.93,0);add(new THREE.BoxGeometry(.22,.025,.16),suit,0,1.99,.2);
 const arms=[-1,1].map(s=>{const a=new THREE.Group();a.position.set(s*.34,1.44,0);g.add(a);add(cap(.09,.5),suit,0,-.3,0,a);add(new THREE.SphereGeometry(.095,12,10),dark,0,-.68,0,a);return a;});
 const bottle=new THREE.Group();bottle.position.set(0,-.74,0);arms[0].add(bottle);add(new THREE.CylinderGeometry(.075,.075,.3,12),lam(0x1d5a35),0,-.08,0,bottle);add(new THREE.CylinderGeometry(.03,.05,.16,10),lam(0xffc62b),0,-.3,0,bottle);bottle.visible=rank===0;
 const body=g.children[4];body.onBeforeRender=()=>{const t=performance.now()/1000+rank*1.7,up=rank===0?1:.55;arms[0].rotation.z=-(2.5*up+Math.sin(t*(rank?3:9))*.22);arms[1].rotation.z=rank===0?2.6+Math.sin(t*5)*.25:.16+Math.sin(t*2)*.05;};
 return g;}
// podium with the top three, confetti is emitted by the caller
export function podium(scene,top){
 const g=new THREE.Group(),q=at(30,0);g.position.copy(q.p);g.rotation.y=q.h+Math.PI;scene.add(g);
 const lam=c=>new THREE.MeshStandardMaterial({color:c,roughness:.5});
 [[0,1.5,0xffc62b,'1'],[-2.3,1.05,0xcfd6de,'2'],[2.3,.75,0xc77b3b,'3']].forEach(([x,h,col,n],i)=>{
  const c=document.createElement('canvas');c.width=c.height=128;const k=c.getContext('2d');k.fillStyle='#14161c';k.fillRect(0,0,128,128);k.fillStyle='#'+col.toString(16);k.font='italic 900 92px Arial';k.textAlign='center';k.textBaseline='middle';k.fillText(n,64,68);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const side=lam(col),face=new THREE.MeshStandardMaterial({map:t});
  const b=new THREE.Mesh(new THREE.BoxGeometry(2.1,h,1.6),[side,side,side,side,face,side]);b.position.set(x,h/2,0);b.castShadow=b.receiveShadow=true;g.add(b);
  const d=top[i];const who=driver(d.color,i,lam);who.position.set(x,h,0);g.add(who);
  const cup=new THREE.Mesh(new THREE.CylinderGeometry(.22,.08,.42,14,1,true),new THREE.MeshStandardMaterial({color:col,metalness:1,roughness:.18,side:THREE.DoubleSide}));cup.position.set(x+.48,h+.25,.55);g.add(cup);
  const nc=document.createElement('canvas');nc.width=256;nc.height=64;const m=nc.getContext('2d');m.fillStyle='rgba(0,0,0,.75)';m.fillRect(0,0,256,64);m.fillStyle='#fff';m.font='900 38px Arial';m.textAlign='center';m.textBaseline='middle';m.fillText(d.player?'나':d.name,128,34);
  const nt=new THREE.CanvasTexture(nc);nt.colorSpace=THREE.SRGBColorSpace;const tag=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.35),new THREE.MeshBasicMaterial({map:nt,transparent:true}));tag.position.set(x,h+2.35,0);g.add(tag);});
 const wall=new THREE.Mesh(new THREE.BoxGeometry(9,4.6,.3),lam(0x14161c));wall.position.set(0,2.3,-1.4);g.add(wall);
 const fg=flagGeo(1.6,1),fm=['#e10600','#1257d6','#ffb000'].map(flagMaterial);
 [-5.2,5.2,-6.4].forEach((x,i)=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,5,6),lam(0xdddddd));p.position.set(x,2.5,-.5);g.add(p);const f=new THREE.Mesh(fg,fm[i]);f.position.set(x,4.4,-.5);g.add(f);});
 return {group:g,dispose(){scene.remove(g);g.traverse(o=>{o.geometry?.dispose();for(const m of [].concat(o.material??[])){m.map?.dispose();m.dispose();}});}};
}
