import * as THREE from 'three';
export function makeDamage(scene,cars,hooks){
 const debris=[],shardG=new THREE.BoxGeometry(.22,.035,.12),carbon=new THREE.MeshStandardMaterial({color:0x17181c,metalness:.5,roughness:.45});
 const rr=()=>Math.random()-.5;
 function fling(obj,c,pw){scene.add(obj);debris.push({o:obj,v:new THREE.Vector3(Math.sin(c.h)*c.v*.55+rr()*pw,2+Math.random()*pw*.6,Math.cos(c.h)*c.v*.55+rr()*pw),w:new THREE.Vector3(rr()*14,rr()*14,rr()*14),age:0});
  while(debris.length>160)scene.remove(debris.shift().o);}
 function shards(c,x,z,n){for(let i=0;i<n;i++){const m=new THREE.Mesh(shardG,carbon);m.position.set(x+rr(),.35+Math.random()*.4,z+rr());m.scale.setScalar(.4+Math.random()*1.3);fling(m,c,9);}}
 function detach(c,part){c.root.updateMatrixWorld(true);const clone=part.clone();part.matrixWorld.decompose(clone.position,clone.quaternion,clone.scale);part.visible=false;clone.visible=true;fling(clone,c,8);}
 // push nearby vertices inwards; every car gets its own copy of a panel the first time it is hit
 const hash=(x,y,z)=>{const n=Math.sin(x*91.7+y*47.3+z*13.1)*43758.5453;return n-Math.floor(n)-.5;};
 function panels(c,fn){c.body.traverse(o=>{if(o.isMesh&&o.userData.dent)fn(o);});}
 function dent(c,lx,lz,depth){const cx=lx*.75,cz=Math.max(-2.3,Math.min(2.6,lz*1.25)),R=.55+depth*1.9,sx=Math.abs(lx)>.1?-Math.sign(lx):0,sz=lz>.6?-1:lz<-.6?1:0,va=new THREE.Vector3(),vb=new THREE.Vector3(),vc=new THREE.Vector3();
  panels(c,o=>{const src=o.userData.orig??o.geometry,pa=(o.geometry).attributes.position;let hit=null;
   for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i),d=Math.hypot(x-cx,(y-.45)*.6,z-cz);if(d>=R)continue;
    if(!hit){if(!o.userData.orig){o.userData.orig=o.geometry;o.geometry=o.geometry.clone();}hit=new Set();}
    const a=o.geometry.attributes.position,w=(1-d/R)**.7*depth,h=hash(x,y,z);
    a.setXYZ(i,x+sx*w*(.9+h)+h*w*.7,Math.max(.08,y-w*.45+hash(z,x,y)*w*.9),z+sz*w*(1+h)+hash(y,z,x)*w*.6);hit.add((i/3)|0);}
   if(!hit)return;const g=o.geometry,a=g.attributes.position,n=g.attributes.normal;
   if(!g.index)for(const t of hit){va.fromBufferAttribute(a,t*3);vb.fromBufferAttribute(a,t*3+1);vc.fromBufferAttribute(a,t*3+2);vc.sub(vb);va.sub(vb);vc.cross(va).normalize();for(let k=0;k<3;k++)n.setXYZ(t*3+k,vc.x,vc.y,vc.z);}else g.computeVertexNormals();
   a.needsUpdate=true;n.needsUpdate=true;g.computeBoundingSphere();});}
 function undent(c){panels(c,o=>{if(o.userData.orig){o.geometry.dispose();o.geometry=o.userData.orig;delete o.userData.orig;}});}
 return {
  dents(c){let n=0;panels(c,o=>{if(o.userData.orig)n++;});return n;},
  reset(){for(const d of debris)scene.remove(d.o);debris.length=0;for(const c of cars)this.repair(c);},
  repair(c){undent(c);c.dmg={fl:0,fr:0,rear:0,engine:0,wl:0};c.hitCd=0;for(const k of ['fl','fr','rw'])c.parts[k].visible=true;for(const w of c.wheels){w.piv.visible=true;}},
  // power: closing speed in m/s; lx, lz: contact point in car space (+x = left, +z = front)
  impact(c,power,lx,lz,scale){if(!scale||power<3.5||c.hitCd>0)return;
   dent(c,lx,lz,Math.min(.3,.045+(power-3.5)*.013)*scale);
   if(power<6){c.hitCd=.2;shards(c,c.x+Math.cos(c.h)*lx+Math.sin(c.h)*lz,c.z-Math.sin(c.h)*lx+Math.cos(c.h)*lz,2);return;}c.hitCd=.45;const d=c.dmg,add=(power-5)/22*scale,before={...d};
   const wx=c.x+Math.cos(c.h)*lx+Math.sin(c.h)*lz,wz=c.z-Math.sin(c.h)*lx+Math.cos(c.h)*lz;
   if(lz>.6){d[lx>0?'fl':'fr']+=add*1.5;if(power>20)d[lx>0?'fr':'fl']+=add;}else if(lz<-.6)d.rear+=add*1.3;else d.engine+=add*.6;
   if(power>18)d.engine+=add*.35;
   for(const [k,p] of [['fl','fl'],['fr','fr'],['rear','rw']])if(before[k]<1&&d[k]>=1){detach(c,c.parts[p]);shards(c,wx,wz,8);}
   // a very hard corner impact tears a wheel off
   if(power*scale>27&&!d.wl){const i=(lz>0?0:2)+(lx>0?0:1),w=c.wheels[i];d.wl=i+1;detach(c,w.piv);}
   for(const k of ['fl','fr','rear','engine'])d[k]=Math.min(1,d[k]);
   shards(c,wx,wz,Math.min(22,power/1.4|0));hooks.crash(c,power);},
  update(dt){for(const c of cars)c.hitCd-=dt;
   for(const d of debris){d.age+=dt;const p=d.o.position;d.v.y-=14*dt;p.addScaledVector(d.v,dt);d.o.rotation.x+=d.w.x*dt;d.o.rotation.y+=d.w.y*dt;d.o.rotation.z+=d.w.z*dt;
    if(p.y<.12){p.y=.12;d.v.y=Math.abs(d.v.y)>2?-d.v.y*.35:0;const f=Math.exp(-dt*3);d.v.x*=f;d.v.z*=f;d.w.multiplyScalar(f);}}}
 };
}
