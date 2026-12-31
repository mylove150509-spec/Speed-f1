import * as THREE from 'three';
import {WHEELS,SPOKES,spokeEnd} from './wheels.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
// first person cockpit: modelled around an eye at (0, 1.27, 0.02) in car space
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw?.(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return {c,g,t};};
function weave(){const {t}=tex(64,64,g=>{g.fillStyle='#15161a';g.fillRect(0,0,64,64);for(let y=0;y<8;y++)for(let x=0;x<8;x++){g.fillStyle=(x+y)%4<2?'#24262c':'#0e0f12';g.fillRect(x*8,y*8,8,8);}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(14,14);return t;}
export function makeCockpit(){
 const group=new THREE.Group();group.visible=false;
 const std=(c,r=.5,m=.2,extra)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...extra});
 const carbon=new THREE.MeshPhysicalMaterial({map:weave(),metalness:.45,roughness:.38,clearcoat:.8,clearcoatRoughness:.15});
 const paint=new THREE.MeshPhysicalMaterial({color:0xd6001c,metalness:.35,roughness:.26,clearcoat:1,clearcoatRoughness:.05});
 const trim=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.35,metalness:.3});
 const suede=std(0x0b0b0d,.98,0),alu=std(0xb9bec6,.25,.95),glove=std(0xd6001c,.75,.05),gloveDark=std(0x15161a,.85,0),suit=std(0xc4101f,.85,0),white=std(0xf2f2f2,.6,0);
 const add=(geo,mat,p=group,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.receiveShadow=true;p.add(o);return o;};
 const tube=(pts,r,mat,p=group,seg=40)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a=>V(...a))),seg,r,12),mat,p);
 const capsule=(a,b,r,mat,p)=>{const A=V(...a),B=V(...b),d=B.clone().sub(A),o=add(new THREE.CapsuleGeometry(r,Math.max(.001,d.length()),4,10),mat,p);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o;};
 // long nose: cross sections [z, half width, top y]
 {const sec=[[.92,.33,.82],[1.3,.27,.76],[1.9,.19,.64],[2.5,.12,.48],[2.85,.06,.34]],n=14,pos=[],idx=[];
  for(const [z,w,y] of sec)for(let k=0;k<=n;k++){const a=Math.PI*k/n;pos.push(Math.cos(a)*w,y-.2+Math.sin(a)**.55*.2,z);}
  for(let i=0;i<sec.length-1;i++)for(let k=0;k<n;k++){const a=i*(n+1)+k,b=a+n+1;idx.push(a,b,a+1,a+1,b,b+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=paint.clone();m.side=THREE.DoubleSide;add(g,m).userData.dent=true;paint.userData.nose=m;
  tube(sec.map(([z,,y])=>[0,y+.004,z]),.022,trim);}
 // tub walls, cowl and dash panel
 for(const s of [1,-1]){tube([[s*.34,.86,-.35],[s*.39,.9,.15],[s*.37,.87,.62],[s*.31,.8,.95]],.07,paint);
  tube([[s*.3,.945,-.3],[s*.335,.972,.2],[s*.31,.945,.66],[s*.26,.87,.93]],.017,suede);
  add(new THREE.BoxGeometry(.05,.34,1.3),carbon,group,s*.34,.66,.25);
  // front suspension
  for(const [a,b] of [[[.27,.62,1.55],[.74,.46,1.8]],[[.22,.5,2.0],[.74,.42,1.82]],[[.3,.46,1.2],[.74,.34,1.78]]]){capsule([s*a[0],a[1],a[2]],[s*b[0],b[1],b[2]],.016,carbon);}}
 add(new RoundedBoxGeometry(.62,.1,.2,3,.04),carbon,group,0,.775,.92);
 add(new THREE.BoxGeometry(.66,.02,1.3),carbon,group,0,.5,.3);
 // halo hoop only: no centre pillar, so the road stays clear
 tube([[-.55,1.15,-.45],[-.53,1.41,.3],[-.3,1.51,.82],[0,1.52,.96],[.3,1.51,.82],[.53,1.41,.3],[.55,1.15,-.45]],.022,carbon,group,60);
 // wind deflector and mirrors with a live rear view
 const rt=new THREE.WebGLRenderTarget(320,112,{type:THREE.HalfFloatType});rt.texture.repeat.x=-1;rt.texture.offset.x=1;
 const mirrorM=new THREE.MeshBasicMaterial({map:rt.texture});
 for(const s of [1,-1]){const m=new THREE.Group();m.position.set(s*.6,1.02,.86);m.rotation.y=Math.PI+s*.52;group.add(m);
  add(new RoundedBoxGeometry(.25,.11,.07,3,.03),paint,m,0,0,-.04);add(new THREE.PlaneGeometry(.215,.078),mirrorM,m,0,0,-.0035).position.z=.0;
  capsule([s*.38,.9,.82],[s*.55,.98,.88],.012,carbon);}
 // ---- steering wheel ----
 const wheel=new THREE.Group(),rim=new THREE.Group();wheel.position.set(0,1.045,.66);wheel.rotation.x=.36;group.add(wheel);wheel.add(rim);
 // local frame: the face points to -z (towards the driver), so screen x is mirrored
 const face=new THREE.Group();face.rotation.y=Math.PI;rim.add(face);
 const paddles=[],pull=[0,0];
 for(const s of [1,-1]){
  paddles.push(add(new RoundedBoxGeometry(.075,.05,.012,2,.006),alu,rim,s*.13,.025,.03));} // paddles
 const sets={};let cur=null,style=WHEELS.r1;
 function makeSet(w){const g=new THREE.Group();face.add(g);
  const sh=new THREE.Shape(w.plate.map(p=>new THREE.Vector2(...p)));add(new THREE.ExtrudeGeometry(sh,{depth:.022,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:3}),carbon,g,0,0,-.028);
  const rimM=w.metal?std(w.color,.25,.95):std(w.color,.9,0),lineM=std(0,.5,0,{emissive:new THREE.Color(w.glow||w.accent),emissiveIntensity:w.glow?2.6:.5});
  for(const p of w.rim){const pts=p.map(([x,y])=>V(x,y,0));let curve=new THREE.CatmullRomCurve3(pts,false,'catmullrom',.4);if(w.sharp){curve=new THREE.CurvePath();for(let i=1;i<pts.length;i++)curve.add(new THREE.LineCurve3(pts[i-1],pts[i]));}
   add(new THREE.TubeGeometry(curve,96,.019,12),rimM,g);add(new THREE.TubeGeometry(curve,96,.0035,6),lineM,g,0,0,.019);
   for(const e of [pts[0],pts[pts.length-1]])add(new THREE.SphereGeometry(.019,10,8),rimM,g,e.x,e.y,0);}
  for(const sp of SPOKES[w.spoke]){const [x,y]=spokeEnd(sp,w);capsule([0,0,-.022],[x,y,-.008],.011,alu,g);}
  if(w.mark){const top=Math.max(...w.rim.flat().map(p=>p[1]));add(new THREE.BoxGeometry(.022,.044,.046),std(w.mark,.5,.3),g,0,top,0);}
  return g;}
 function setCar(id){if(!WHEELS[id])id='r1';style=WHEELS[id];if(cur)cur.visible=false;cur=sets[id]??=makeSet(style);cur.visible=true;}
 setCar('r1');
 // screen
 const screen=tex(512,300);add(new RoundedBoxGeometry(.182,.114,.01,2,.006),std(0x050506,.3,.6),face,0,.004,.002);
 add(new THREE.PlaneGeometry(.17,.1),new THREE.MeshBasicMaterial({map:screen.t,toneMapped:false}),face,0,.004,.0085);
 const leds=[...Array(15)].map((_,i)=>{const m=std(0x111114,.4,.1,{emissive:i<5?0x17ff5a:i<10?0xff1d1d:0x7a3bff,emissiveIntensity:0});add(new THREE.SphereGeometry(.0052,8,6),m,face,(i-7)*.0125,.073,.004);return m;});
 const label=(text,color)=>new THREE.MeshBasicMaterial({map:tex(64,64,g=>{g.fillStyle=color;g.beginPath();g.arc(32,32,31,0,7);g.fill();g.fillStyle=color==='#ffd000'||color==='#e8e8e8'?'#000':'#fff';g.font=`900 ${text.length>2?20:28}px Arial`;g.textAlign='center';g.textBaseline='middle';g.fillText(text,32,34);}).t,toneMapped:false});
 const button=(x,y,text,color)=>{add(new THREE.CylinderGeometry(.0135,.015,.012,20).rotateX(Math.PI/2),alu,face,x,y,.0);add(new THREE.CircleGeometry(.0112,24),label(text,color),face,x,y,.0062);};
 button(-.112,.052,'N','#18b34a');button(.112,.052,'DRS','#1466e0');button(-.116,.012,'BOX','#ffd000');button(.116,.012,'ERS','#d6001c');button(-.108,-.03,'RAD','#e8e8e8');button(.108,-.03,'PIT','#8a3ffc');
 for(const [x,y,c] of [[-.062,-.064,0x1466e0],[0,-.067,0xd6001c],[.062,-.064,0xffd000]]){add(new THREE.CylinderGeometry(.017,.019,.02,10).rotateX(Math.PI/2),std(c,.45,.4),face,x,y,.004);add(new THREE.BoxGeometry(.004,.016,.003),white,face,x,y+.007,.015);}
 // gloved hands turn with the wheel
 for(const s of [1,-1]){const h=new THREE.Group();h.position.set(s*.19,-.012,0);face.add(h);
  add(new THREE.SphereGeometry(.036,16,12),glove,h,s*.014,-.008,-.012).scale.set(.95,1.25,.85);
  for(let i=0;i<4;i++){const y=.028-i*.021;capsule([s*.026,y,.004],[s*.004,y,.029],.0098,i%2?glove:gloveDark,h);capsule([s*.004,y,.029],[-s*.022,y-.002,.022],.0092,gloveDark,h);}
  capsule([s*.008,.03,.012],[-s*.028,.048,.022],.0115,glove,h);
  capsule([s*.018,-.042,-.012],[s*.038,-.082,-.028],.027,white,h);}
 // forearms follow the hands
 const arms=[1,-1].map(s=>{const o=add(new THREE.CylinderGeometry(.033,.046,1,14),suit);return {o,s};});
 const hand=V(0,0,0),elbow=V(0,0,0),up=V(0,1,0);
 function steer(a,aspect=1){paddles.forEach((m,i)=>{pull[i]*=.84;m.position.z=.03-pull[i]*.022;});rim.rotation.z=-a;wheel.scale.setScalar(aspect<.8?.9:aspect>1.5?1.12:1);group.updateWorldMatrix(true,true);
  for(const {o,s} of arms){ // face is mirrored, so the car side s maps to face side -s
   hand.set(-s*.225,-.085,-.028);face.localToWorld(hand);group.worldToLocal(hand);elbow.set(s*.36+a*.05,.72,.2);
   const d=hand.clone().sub(elbow),len=d.length();o.position.copy(elbow).addScaledVector(d,.5);o.scale.set(1,len,1);o.quaternion.setFromUnitVectors(up,d.normalize());}}
 function draw(t){const g=screen.g,A=style.accent,L=style.layout;g.fillStyle='#04060a';g.fillRect(0,0,512,300);g.textAlign='center';
  const txt=(s,x,y,size,col='#fff')=>{g.fillStyle=col;g.font=`900 ${size}px Arial`;g.fillText(s,x,y);},tc=t.tyre>60?'#3ddc6a':t.tyre>35?'#ffd000':'#ff3b30';
  if(L==='dial'){ // analogue rev counter
   g.lineWidth=22;g.strokeStyle='#1b222c';g.beginPath();g.arc(256,176,128,Math.PI*.75,Math.PI*2.25);g.stroke();g.strokeStyle=t.rpm>.92?'#ff3b30':A;g.beginPath();g.arc(256,176,128,Math.PI*.75,Math.PI*(.75+1.5*t.rpm));g.stroke();
   const a=Math.PI*(.75+1.5*t.rpm);g.strokeStyle='#ff3b30';g.lineWidth=7;g.beginPath();g.moveTo(256+Math.cos(a)*62,176+Math.sin(a)*62);g.lineTo(256+Math.cos(a)*122,176+Math.sin(a)*122);g.stroke();
   txt(t.gear,256,208,92,A);txt(t.kmh,256,272,50);txt('P'+t.pos,62,60,54);txt(t.lap,450,60,40);txt(t.tyre+'%',60,280,34,tc);txt(t.time,256,32,28);txt('ERS '+Math.round(t.ers*100),452,280,28,A);}
  else if(L==='bar'){ // wide rev bar and huge speed
   for(let i=0;i<24;i++){g.fillStyle=i<t.rpm*24?(i>19?'#ff3b30':A):'#1b222c';g.fillRect(14+i*20.3,14+(23-i)*1.2,15,62-(23-i)*1.2);}
   txt(t.kmh,190,208,132);txt('KM/H',190,238,24,'#7d8aa0');g.fillStyle=A;g.fillRect(372,96,122,128);txt(t.gear,433,204,116,'#000');
   txt('P'+t.pos,50,130,44,A);txt(t.lap,52,180,32);txt(t.tyre+'%',52,228,32,tc);txt(t.time,130,284,34);txt(t.best,380,284,34,'#c78bff');g.fillStyle=A;g.fillRect(372,236,122*t.ers,12);}
  else{txt(t.gear,256,205,170,A);txt(t.kmh,86,86,62);txt('P'+t.pos,426,86,62);txt('KM/H',86,112,22,'#7d8aa0');txt('LAP '+t.lap,426,112,22,'#7d8aa0');txt(t.time,256,42,38);
   txt(t.tyre+'%',86,180,34,tc);txt('TYRE',86,205,20,'#7d8aa0');txt(t.best,426,175,34,'#c78bff');txt('BEST',426,205,20,'#7d8aa0');
   g.fillStyle=t.drs?'#20e060':'#1b222c';g.fillRect(30,225,110,36);txt('DRS',85,252,26,t.drs?'#000':'#56606e');
   g.fillStyle='#1b222c';g.fillRect(156,232,326,22);g.fillStyle=A;g.fillRect(156,232,326*t.ers,22);txt('ERS  '+Math.round(t.ers*100)+'%',319,282,18,'#7d8aa0');}
  screen.t.needsUpdate=true;
  const lit=Math.round(t.rpm*15),flash=t.rpm>.97&&performance.now()%120<60;leds.forEach((m,i)=>m.emissiveIntensity=!flash&&i<lit?3.5:0);}
 const mirrorCam=new THREE.PerspectiveCamera(26,320/112,1,420);
 return {group,steer,draw,setCar,shift(up){pull[up?0:1]=1;},
  color(body,tr){paint.color.setHex(body);paint.userData.nose.color.setHex(body);glove.color.setHex(body);suit.color.setHex(body).multiplyScalar(.8);trim.color.setHex(tr);},
  // render what is behind the car into the mirrors
  mirrors(renderer,scene,car,hide){const h=car.h,p=car.root.position;mirrorCam.position.set(p.x-Math.sin(h)*.6,1.25,p.z-Math.cos(h)*.6);mirrorCam.lookAt(p.x-Math.sin(h)*20,.7,p.z-Math.cos(h)*20);
   const vis=hide.map(o=>o.visible),sm=renderer.shadowMap.autoUpdate;hide.forEach(o=>o.visible=false);renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,mirrorCam);renderer.setRenderTarget(null);renderer.shadowMap.autoUpdate=sm;hide.forEach((o,i)=>o.visible=vis[i]);}};
}
