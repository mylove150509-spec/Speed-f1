import * as THREE from 'three';
import {at,LEN,WALL,minDist} from './track.js';
// drifting clouds and giant screens that show the live running order
export function makeTv(scene){
 const clouds=new THREE.Group();scene.add(clouds);
 const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');
 let s=11;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<46;i++){const x=40+rnd()*176,y=52+rnd()*34,r=14+rnd()*30,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.34)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,256,128);}
 const ct=new THREE.CanvasTexture(c);ct.colorSpace=THREE.SRGBColorSpace;const cm=new THREE.SpriteMaterial({map:ct,transparent:true,depthWrite:false,fog:false,opacity:.9});
 for(let i=0;i<22;i++){const sp=new THREE.Sprite(cm),a=i/22*6.283+rnd(),R=2300+rnd()*900,w=500+rnd()*600;sp.position.set(Math.cos(a)*R,420+rnd()*520,Math.sin(a)*R);sp.scale.set(w,w*.42,1);clouds.add(sp);}
 const sc=document.createElement('canvas');sc.width=512;sc.height=288;const d=sc.getContext('2d'),tx=new THREE.CanvasTexture(sc);tx.colorSpace=THREE.SRGBColorSpace;
 const face=new THREE.MeshBasicMaterial({map:tx,color:new THREE.Color(1.15,1.15,1.15)}),frame=new THREE.MeshStandardMaterial({color:0x14161c,metalness:.7,roughness:.4});
 const screens=[.08,.42,.74].map(()=>{const m=new THREE.Group();const add=(w,h,dp,x,y,z,mat)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,dp),mat);o.position.set(x,y,z);m.add(o);};
  add(17,9.8,.6,0,13,0,frame);const p=new THREE.Mesh(new THREE.PlaneGeometry(16,9),face);p.position.set(0,13,.32);m.add(p);add(.5,9,.5,-6,4.5,0,frame);add(.5,9,.5,6,4.5,0,frame);scene.add(m);return m;});
 let t=0;
 return {
  place(indoor,overcast){clouds.visible=!indoor&&!overcast;
   screens.forEach((m,i)=>{const f=[.08,.42,.74][i];let ok=false;
    for(const side of [1,-1]){const q=at(LEN*f,side*(WALL+14));if(minDist(q.p.x,q.p.z)<WALL+9)continue;m.position.copy(q.p);const back=at(LEN*f-60,0).p;m.rotation.y=Math.atan2(back.x-q.p.x,back.z-q.p.z);ok=true;break;}m.visible=ok;});},
  update(dt,order,lap,laps){clouds.rotation.y+=dt*.004;if((t-=dt)>0)return;t=.7;
   d.fillStyle='#070a12';d.fillRect(0,0,512,288);d.fillStyle='#e10600';d.fillRect(0,0,512,54);d.fillStyle='#fff';d.font='italic 900 34px Arial';d.textAlign='left';d.fillText('SPEED F1  LIVE',16,39);d.textAlign='right';d.fillText('LAP '+Math.min(Math.max(lap,1),laps)+'/'+laps,496,39);
   order.slice(0,6).forEach((c,i)=>{const y=92+i*37;d.textAlign='left';d.fillStyle=c.player?'#ffe100':'#fff';d.font='900 30px Arial';d.fillText(String(i+1),18,y);d.fillStyle='#'+c.color.toString(16).padStart(6,'0');d.fillRect(62,y-25,12,28);d.fillStyle=c.player?'#ffe100':'#fff';d.fillText(c.player?'나':c.name,90,y);});tx.needsUpdate=true;}
 };
}
