// atmosphere layered over a circuit: clouds, neon barriers, wet reflections, light portals, searchlights, road paint
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {N,DS,HW,WALL,pts,curv,at,wrap,minDist} from './track.js';
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
const add_=(map,color,opacity,o={})=>new THREE.MeshBasicMaterial({map,color,opacity,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,...o});
// flat quad on the road, len along the direction of travel
const quad=(w,len,s,d,y)=>{const q=at(s,d),g=new THREE.PlaneGeometry(w,len);g.rotateX(-Math.PI/2);g.rotateY(q.h);g.translate(q.p.x,y,q.p.z);return g;};

export function buildGfx(scene,ribbon,{night,wet,indoor,neon,weather,track,rnd,stands}){
 const LEN=N*DS,moving=[];
 const put=(geos,mat,order)=>{if(!geos.length)return;const m=new THREE.Mesh(mergeGeometries(geos),mat);if(order)m.renderOrder=order;scene.add(m);return m;};
 // painted grid slots behind the start line
 {const slot=[];for(let k=0;k<12;k++){const s=LEN-14-k*8,d=(k%2?-1:1)*3.2;slot.push(quad(2.6,.16,s+3,d,.02),quad(.14,1.3,s+2.4,d-1.25,.02),quad(.14,1.3,s+2.4,d+1.25,.02));}
  put(slot,new THREE.MeshStandardMaterial({color:0xf2f2f2,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2}));}
 // black tyre marks where everyone stands on the brakes
 {const mark=tex(64,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#000');gr.addColorStop(.5,'#000b');gr.addColorStop(1,'#0000');g.fillStyle=gr;for(const x of [8,44])g.fillRect(x,0,12,h);});
  const list=[];let last=-999;for(let i=0;i<N;i++){if(Math.abs(curv[i])<=.012)continue;if(i-last>90)for(let k=0;k<5;k++)list.push(quad(1.9,14+rnd()*22,i*DS-12-rnd()*40,(rnd()-.5)*7,.016+k*.0006));last=i;}
  put(list,new THREE.MeshBasicMaterial({map:mark,transparent:true,opacity:.42,depthWrite:false}),1);}
 // tyre walls round the outside of the corners, painted in red and white blocks
 {const spots=[];for(let i=0;i<N;i+=3){if(Math.abs(curv[i])<=.011)continue;const q=at(i*DS,(curv[i]<0?1:-1)*(WALL-.35));if(minDist(q.p.x,q.p.z,i)>WALL-.6)spots.push([q.p,((i/12)|0)%2]);}
  if(spots.length){const ring=new THREE.TorusGeometry(.34,.16,7,12);ring.rotateX(Math.PI/2);const stack=mergeGeometries([0,1,2].map(k=>ring.clone().translate(0,.17+k*.31,0)));
   const im=new THREE.InstancedMesh(stack,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85}),spots.length),o=new THREE.Object3D(),red=new THREE.Color(0xb80f16),white=new THREE.Color(0xd8d8d8);
   spots.forEach(([p,c],i)=>{o.position.copy(p);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c?red:white);});im.receiveShadow=true;scene.add(im);}}
 // drifting clouds over the open-air tracks
 if(!indoor&&!night){const t=tex(1024,512,(g,w,h)=>{const n=weather===3?460:weather===0?70:120;for(let i=0;i<n;i++){const cx=rnd()*w,cy=h*(.45+rnd()*.5),r=18+rnd()*60;
     for(let k=0;k<7;k++){const x=cx+(rnd()-.5)*r*3,y=cy+(rnd()-.5)*r*.6,rr=r*(.4+rnd()*.7),gr=g.createRadialGradient(x,y,0,x,y,rr);gr.addColorStop(0,'rgba(255,255,255,.34)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(x-rr,y-rr,rr*2,rr*2);}}});
   t.wrapS=THREE.RepeatWrapping;const col=weather===1?new THREE.Color(1.5,.82,.62):weather===3?new THREE.Color(.42,.46,.53):new THREE.Color(1.15,1.2,1.3);
   const dome=new THREE.Mesh(new THREE.SphereGeometry(3800,48,16,0,Math.PI*2,Math.PI*.12,Math.PI*.38),new THREE.MeshBasicMaterial({map:t,color:col,transparent:true,depthWrite:false,fog:false,side:THREE.BackSide,opacity:weather===3?1:weather===0?.8:.75}));
   dome.renderOrder=-1;scene.add(dome);moving.push(time=>dome.rotation.y=time*.004);}
 const dark=night||wet||indoor;
 // neon rails along the barrier tops: red on one side, blue on the other
 if(dark&&!neon)for(const [side,col] of [[1,[3.6,.03,.12]],[-1,[.05,.45,3.8]]]){const seg=[];for(let i=0;i<N;i+=4){const a=at(i*DS,side*(WALL+.5)),b=at((i+4)*DS,side*(WALL+.5));
    if(minDist(a.p.x,a.p.z,i)<WALL-.5||minDist(b.p.x,b.p.z,wrap(i+4))<WALL-.5)continue;const d=b.p.clone().sub(a.p),g=new THREE.BoxGeometry(.12,.2,d.length());g.rotateY(Math.atan2(d.x,d.z));g.translate((a.p.x+b.p.x)/2,1.27,(a.p.z+b.p.z)/2);seg.push(g);}
   put(seg,new THREE.MeshBasicMaterial({color:new THREE.Color(...col)}));}
 // lights smeared down the tarmac, stronger when it is wet
 if(dark){const t=tex(64,256,(g,w,h)=>{for(let y=0;y<h;y++){const a=Math.sin(Math.PI*y/h)**1.4*(.55+.45*rnd()),gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#fff0');gr.addColorStop(.5,`rgba(255,255,255,${a})`);gr.addColorStop(1,'#fff0');g.fillStyle=gr;g.fillRect(0,y,w,1);}});
   for(const [col,phase] of [[0xff2038,0],[0x2f74ff,13],[0xdfe8ff,27]]){const list=[];for(let i=phase;i<N;i+=28)for(let k=0;k<2;k++)list.push(quad(.7+rnd()*1.6,14+rnd()*16,(i+rnd()*24)*DS,(rnd()-.5)*(HW*2-2),.028));
    put(list,add_(t,col,wet?.6:.42),2);}}
 // overhead light portals: something to fly under
 if(dark){const frame=[],bar=[];for(const f of [.08,.22,.41,.57,.76,.91]){const s=LEN*f,q=at(s);if(minDist(q.p.x,q.p.z,q.i)<WALL+4)continue;
    const box=(list,w,h,d,x,y)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,0);g.rotateY(q.h);g.translate(q.p.x,0,q.p.z);list.push(g);};
    for(const x of [-HW-2.6,HW+2.6]){box(frame,.45,8.4,.45,x,4.2);box(bar,.1,7.6,.1,x-Math.sign(x)*.3,4.2);}box(frame,HW*2+5.6,.5,.6,0,8.6);box(bar,HW*2+4.6,.14,.2,0,8.25);}
   put(frame,new THREE.MeshStandardMaterial({color:0x151924,metalness:.7,roughness:.4}));put(bar,new THREE.MeshBasicMaterial({color:new THREE.Color(2.6,3.4,7)}));}
 // stands: a lit strip under each roof and a glowing fascia along the front row
 {const roof=[],front=[];for(const m of stands){const b=(list,w,h,d,y,z)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(0,y,z);g.applyMatrix4(m);list.push(g);};b(roof,48.6,.18,.18,12.7,5.9);b(front,45.6,.3,.08,1.38,5.84);}
  put(roof,new THREE.MeshBasicMaterial({color:dark?new THREE.Color(5,4.4,3.4):new THREE.Color(.9,.92,.95)}));put(front,new THREE.MeshBasicMaterial({color:dark?new THREE.Color(3.5,.05,.12):new THREE.Color(.75,.02,.03)}));}
 // fireworks bursting over the night circuits
 if(night){const FW=6,PN=80,pos=new Float32Array(FW*PN*3).fill(-999),col=new Float32Array(FW*PN*3),geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));
  const dot=tex(32,32,(g)=>{const gr=g.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'#fff');gr.addColorStop(1,'#fff0');g.fillStyle=gr;g.fillRect(0,0,32,32);});
  const pointsM=new THREE.PointsMaterial({size:9,map:dot,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});const pts_=new THREE.Points(geo,pointsM);pts_.frustumCulled=false;scene.add(pts_);
  const b=[...Array(FW)].map((_,i)=>({next:i*.8,born:0,o:null,v:null,c:new THREE.Color()}));let last=0;
  moving.push(time=>{const dt=Math.min(.1,Math.max(0,time-last));last=time;b.forEach((f,i)=>{f.next-=dt;if(f.next<=0){f.next=2+Math.random()*3;f.born=time;const q=at(Math.random()*LEN,(Math.random()<.5?1:-1)*(WALL+60+Math.random()*120));f.o=[q.p.x,42+Math.random()*48,q.p.z];f.c.setHSL(Math.random(),.9,.6);
       f.v=[...Array(PN)].map(()=>{const u=Math.random()*2-1,a=Math.random()*6.283,r=Math.sqrt(1-u*u),sp=30+Math.random()*16;return [r*Math.cos(a)*sp,u*sp,r*Math.sin(a)*sp];});}
     if(!f.o)return;const age=time-f.born,fade=Math.max(0,1-age/2),k=(1-Math.exp(-age*2))/1.4;f.v.forEach((v,j)=>{const n=(i*PN+j)*3;pos[n]=f.o[0]+v[0]*k;pos[n+1]=f.o[1]+v[1]*k-age*age*5;pos[n+2]=f.o[2]+v[2]*k;col[n]=f.c.r*fade*4;col[n+1]=f.c.g*fade*4;col[n+2]=f.c.b*fade*4;});});
   geo.attributes.position.needsUpdate=true;geo.attributes.color.needsUpdate=true;});}
 // searchlights sweeping the night sky
 if(night){const t=tex(8,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#fff0');gr.addColorStop(1,'#ffffff');g.fillStyle=gr;g.fillRect(0,0,w,h);});
  const geo=new THREE.CylinderGeometry(16,.8,420,16,1,true);geo.translate(0,210,0);
  [0,.17,.35,.52,.68,.84].forEach((f,i)=>{const q=at(LEN*f,(i%2?1:-1)*(WALL+40));const m=new THREE.Mesh(geo,add_(t,[0x6f9bff,0xff5a70,0xcfe0ff][i%3],.11,{side:THREE.DoubleSide,fog:false}));m.position.set(q.p.x,0,q.p.z);scene.add(m);
   moving.push(time=>{m.rotation.z=Math.sin(time*.35+i*1.7)*.55;m.rotation.x=Math.cos(time*.27+i*2.3)*.4;});});}
 return time=>{for(const f of moving)f(time);};
}
