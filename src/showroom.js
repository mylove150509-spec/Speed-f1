// menu and car-select backdrop: wet night stadium / neon turntable, drawn from its own scene
import * as THREE from 'three';
import {makeCar} from './car.js';
import {decorate} from './garage.js';
import {people,place} from './people.js';

const rnd=(a,b)=>a+Math.random()*(b-a);
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
const glowTex=()=>canvasTex(64,64,g=>{const r=g.createRadialGradient(32,32,1,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.25,'#ffffffaa');r.addColorStop(1,'#ffffff00');g.fillStyle=r;g.fillRect(0,0,64,64);});
const lit=(r,g,b,o={})=>new THREE.MeshBasicMaterial({color:new THREE.Color(r,g,b),...o});

export function makeShowroom(renderer){
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,1,.1,400),glow=glowTex();
 scene.background=new THREE.Color(0x05060f);scene.fog=new THREE.Fog(0x05060f,30,120);
 // studio environment so the paint has something to reflect
 {const e=new THREE.Scene();e.background=new THREE.Color(0x0b0d18);const p=(col,w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m);};
  p(new THREE.Color(3,3,3.6),9,1.6,0,8,0);p(new THREE.Color(3,.1,.2),2,7,-9,2,2);p(new THREE.Color(.15,.5,3.5),2,7,9,2,-2);p(new THREE.Color(1.3,1.3,1.5),10,.5,0,3,10);
  const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(e,.02).texture;pm.dispose();}
 scene.add(new THREE.HemisphereLight(0x9fb4ff,0x100508,.8));
 const key=new THREE.DirectionalLight(0xffffff,1.6);key.position.set(4,8,6);scene.add(key);
 for(const [c,x,z] of [[0xff1830,-6,3],[0x2860ff,6,-3]]){const l=new THREE.PointLight(c,34,20,1.8);l.position.set(x,1.6,z);scene.add(l);}
 // glossy floor, see-through enough to show the mirrored copies underneath
 const floor=new THREE.Mesh(new THREE.CircleGeometry(90,64),new THREE.MeshStandardMaterial({color:0x07080f,roughness:.16,metalness:.6,transparent:true,opacity:.8,depthWrite:false}));floor.rotation.x=-Math.PI/2;floor.renderOrder=2;scene.add(floor);
 const sprite=(col,size,x,y,z,parent,op=1)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,color:col,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));s.position.set(x,y,z);s.scale.setScalar(size);parent.add(s);return s;};
 const box=(w,h,d,m,x,y,z,parent)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);parent.add(o);return o;};
 const std=(c,r=.6,m=.3)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});

 // ---- stadium (main menu) ----
 const arena=new THREE.Group();scene.add(arena);
 const fill=new THREE.SpotLight(0xdfe8ff,110,26,.55,.9,1.6);fill.position.set(7,6,8);arena.add(fill,fill.target);
 const back=new THREE.Group();back.rotation.y=.5;arena.add(back); // turned to face the menu camera
 { // grandstands with a crowd of lights
  const pos=[],col=[],c=new THREE.Color();for(let row=0;row<14;row++)for(let i=0;i<190;i++){const a=Math.PI*(.62+i/190*1.76)+rnd(-.004,.004),r=34+row*1.15;pos.push(Math.sin(a)*r,1.6+row*.72+rnd(-.1,.1),Math.cos(a)*r);c.setHSL(Math.random(),.6,rnd(.18,.55));if(Math.random()<.015)c.setRGB(5,5,6);col.push(c.r,c.g,c.b);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));back.add(new THREE.Points(g,new THREE.PointsMaterial({size:.42,vertexColors:true})));
  for(let k=0;k<22;k++){const a=Math.PI*(.62+k/21*1.76);const roof=box(3.6,.35,3,std(0x161a26),Math.sin(a)*49,12.6,Math.cos(a)*49,back);roof.rotation.y=a;const strip=box(3.4,.12,.12,lit(5,5.5,7),Math.sin(a)*47.4,12.4,Math.cos(a)*47.4,back);strip.rotation.y=a;
   const wall=box(3.6,1.3,.4,std(k%2?0x8d0712:0x10131d),Math.sin(a)*33,.65,Math.cos(a)*33,back);wall.rotation.y=a;}
  for(const a of [.72,.92,1.12,1.32]){const x=Math.sin(Math.PI*a)*44,z=Math.cos(Math.PI*a)*44;box(.4,20,.4,std(0x222633),x,10,z,back);box(3.2,1.4,.3,lit(9,10,13),x,20,z,back).lookAt(0,4,0);sprite(0x8fb0ff,11,x,20,z,back,.7);}
  // pit building
  const pit=new THREE.Group();pit.userData.pit=true;pit.position.set(-17,0,-12);pit.rotation.y=.95;back.add(pit);box(20,5.4,3,std(0x10121b,.4,.5),0,2.7,0,pit);
  for(let i=0;i<6;i++){box(2.7,2.3,.1,lit(1.5,1.6,2),-8+i*3.2,1.2,1.55,pit);box(.7,1.7,.4,std(i%2?0x8d0712:0x15171d),-8+i*3.2+rnd(-.6,.6),.85,2.2,pit);box(2.9,.18,.2,lit(6,.3,.4),-8+i*3.2,2.6,1.6,pit);}
  // tower
  const tw=new THREE.Group();tw.position.set(-2,0,-30);tw.scale.y=.6;back.add(tw);box(2.4,20,2.4,std(0x141824,.3,.7),0,10,0,tw);for(let i=0;i<9;i++)box(2.5,.14,2.5,lit(1,2,6),0,2+i*2,0,tw);
  const sign=canvasTex(256,128,(g,w,h)=>{g.fillStyle='#b3000f';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='italic 900 56px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('SPEED F1',w/2,h/2);});
  box(5,2.5,.3,new THREE.MeshBasicMaterial({map:sign}),0,21,0,tw);}
 { const crew=[];for(let i=0;i<13;i++)crew.push({m:place(-7.6+i*1.6+rnd(-.4,.4),0,3.4+rnd(-.3,.8),rnd(-.6,.6),1.12),shirt:i%3?0x14161d:0xb3000f,pants:0x101218});people(back.children.find(o=>o.userData.pit),crew);
  for(let row=0;row<7;row++){const r=35+row*2.3;const step=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.55,96,1,true,Math.PI*.62,Math.PI*1.76),new THREE.MeshBasicMaterial({color:row%2?0x0d0f1a:0x141828,side:THREE.BackSide}));step.position.y=1.2+row*1.44;back.add(step);} }
 // start gantry
 const gantry=new THREE.Group();gantry.position.set(.5,-.4,-17);gantry.rotation.y=.12;gantry.scale.set(1,.8,1);back.add(gantry);const lamps=[];
 {for(const x of [-7,7])box(.45,6.4,.45,std(0x1b1f2b,.4,.8),x,3.2,0,gantry);
  const t=canvasTex(1024,96,(g,w,h)=>{g.fillStyle='#0b0c12';g.fillRect(0,0,w,h);g.fillStyle='#e10600';g.font='italic 900 56px Arial';g.textBaseline='middle';g.fillText('SPEED F1',40,h/2);g.fillStyle='#fff';g.fillText('DRIVE THE LIMIT',430,h/2);g.fillStyle='#e10600';g.fillRect(0,h-7,w,7);});
  box(14.4,1.35,.5,new THREE.MeshBasicMaterial({map:t}),0,7,0,gantry);box(8,1.5,.4,std(0x0a0b10),0,5.55,0,gantry);
  for(let i=0;i<5;i++)for(let j=0;j<2;j++){const m=new THREE.Mesh(new THREE.CircleGeometry(.27,20),lit(.12,0,0));m.position.set(-3+i*1.5,5.9-j*.68,.22);gantry.add(m);lamps.push({m,i,s:sprite(0xff1020,1.7,m.position.x,m.position.y,.35,gantry,0)});}}
 // neon lines racing away along the floor
 for(const [x,c] of [[-4.2,[7,.2,.4]],[4.2,[7,.2,.4]],[-9,[.3,1.2,7]],[9,[.3,1.2,7]]])box(.07,.03,44,lit(...c),x,.02,-6,back);
 // light smeared down the wet floor
 const streakT=canvasTex(32,256,(g,w,h)=>{for(let y=0;y<h;y++){const u=y/h,a=Math.sin(Math.PI*u)**.8*(.55+.45*Math.random());const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#fff0');gr.addColorStop(.5,`rgba(255,255,255,${a})`);gr.addColorStop(1,'#fff0');g.fillStyle=gr;g.fillRect(0,y,w,1);}});
 for(const [x,z,c,w,l,o] of [[-15,-9,0xff1a30,1.3,13,.5],[-11,-13,0xdfe6ff,.8,11,.35],[-7,-16,0x3a78ff,1.1,12,.5],[-2,-18,0xffffff,.7,12,.3],[4,-12,0xff1a30,1.6,12,.55],[9,-10,0xff1a30,.9,11,.45],[13,-15,0x3a78ff,1.4,14,.45],[17,-6,0xdfe6ff,.8,10,.3],[-9,2,0xff1a30,.8,7,.3],[9,3,0x3a78ff,.9,7,.35]]){
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,l),new THREE.MeshBasicMaterial({map:streakT,color:c,transparent:true,opacity:o,depthWrite:false,blending:THREE.AdditiveBlending}));m.rotation.x=-Math.PI/2;m.position.set(x,.015,z+l/2);m.renderOrder=3;back.add(m);}
 // drizzle
 const RN=420,rpos=new Float32Array(RN*6),drops=[...Array(RN)].map(()=>[rnd(-18,18),rnd(0,14),rnd(-16,8),rnd(13,19)]);const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.BufferAttribute(rpos,3));
 const rain=new THREE.LineSegments(rg,new THREE.LineBasicMaterial({color:0x8fa6e8,transparent:true,opacity:.28,depthWrite:false}));rain.frustumCulled=false;arena.add(rain);
 // fireworks
 const FW=5,PN=90,fpos=new Float32Array(FW*PN*3),fcol=new Float32Array(FW*PN*3),bursts=[...Array(FW)].map((_,i)=>({t:i*.7,v:[]}));
 const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(fpos,3));fg.setAttribute('color',new THREE.BufferAttribute(fcol,3));
 const fire=new THREE.Points(fg,new THREE.PointsMaterial({size:.55,map:glow,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));fire.frustumCulled=false;back.add(fire);
 const puffs=[...Array(56)].map((_,i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,color:0xaab4d8,transparent:true,opacity:0,depthWrite:false}));s.userData={k:i/56,side:i%2?1:-1,j:rnd(-.3,.3)};arena.add(s);return s;});

 // ---- garage (car select) ----
 const hall=new THREE.Group();hall.visible=false;scene.add(hall);const hb=new THREE.Group();hall.add(hb);
 {for(let k=0;k<13;k++){const a=Math.PI*(.38+k/12*1.24),x=Math.sin(a)*15,z=Math.cos(a)*15;const w=box(5.4,7,.4,std(0x0d0f18,.35,.6),x,3.5,z,hb);w.rotation.y=a;
   const v=box(.09,6,.09,k%3===0?lit(7,.25,.45):lit(.35,1.3,7),Math.sin(a+.12)*14.6,3.2,Math.cos(a+.12)*14.6,hb);v.rotation.y=a;const top=box(4.2,.16,.16,lit(5,6,8),Math.sin(a)*14.5,6.6,Math.cos(a)*14.5,hb);top.rotation.y=a;}
  const logo=canvasTex(1024,256,(g,w,h)=>{g.font='italic 900 170px Arial';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText('SPEED',w/2-120,h/2);g.fillStyle='#ff1524';g.fillText('F1',w/2+300,h/2);});
  const lg=new THREE.Mesh(new THREE.PlaneGeometry(9,2.25),new THREE.MeshBasicMaterial({map:logo,transparent:true}));lg.position.set(0,2.7,-13.8);hb.add(lg);}
 // garage bays: lit doorways and tool chests
 for(let k=0;k<7;k++){const a=Math.PI*(.5+k/6),g=new THREE.Group();g.position.set(Math.sin(a)*14.3,0,Math.cos(a)*14.3);g.rotation.y=a+Math.PI;hb.add(g);
  box(3.1,.06,.06,lit(1.4,2.2,6),0,3.3,0,g);for(const x of [-1.55,1.55])box(.06,3.3,.06,lit(1.4,2.2,6),x,1.65,0,g);box(2.9,3.1,.05,std(0x171b2b,.3,.7),0,1.6,-.1,g);
  if(k%2){box(1.5,1,.6,std(0x8d0712,.35,.6),0,.5,.5,g);for(let i=0;i<3;i++)box(1.3,.03,.02,lit(1.6,1.7,2),0,.28+i*.26,.81,g);}else for(let i=0;i<3;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.36,.15,10,24),std(0x0c0d10,.8,.1));t.rotation.x=Math.PI/2;t.position.set(.8,.16+i*.31,.55);g.add(t);}}
 const ringMat=[];for(const [r,c,w] of [[3.6,[3.2,.03,.1],.035],[4.3,[.08,.45,3.2],.025],[6.2,[3.2,.03,.1],.015]]){const m=new THREE.Mesh(new THREE.TorusGeometry(r,w,8,120),lit(...c));m.rotation.x=Math.PI/2;m.position.y=.04;m.renderOrder=3;hall.add(m);ringMat.push(m);}
 const disc=new THREE.Mesh(new THREE.CircleGeometry(3.55,72),new THREE.MeshStandardMaterial({color:0x12141d,roughness:.25,metalness:.7,transparent:true,opacity:.55,depthWrite:false}));disc.rotation.x=-Math.PI/2;disc.position.y=.012;disc.renderOrder=2;hall.add(disc);

 // ---- the car ----
 const turn=new THREE.Group(),mirror=new THREE.Group();mirror.scale.y=-1;scene.add(turn,mirror);const spot=new THREE.SpotLight(0xffffff,140,24,.5,.8,1.6);spot.position.set(1,9,4);hall.add(spot,spot.target);let car=null,sig='',spin=0,drag=0,time=0,view='menu';
 function build(c){const m=makeCar(c.body,c.trim,1);decorate(m,c);return m;}
 // every build makes fresh textures and materials, so free them or browsing the list keeps eating video memory
 function drop(g){g.traverse(o=>{o.geometry?.dispose();for(const m of [].concat(o.material??[])){m.map?.dispose();m.dispose();}});g.clear();}
 function setCar(c){const s=[c.id,c.body,c.trim,c.glow].join();if(s===sig)return;sig=s;drop(turn);mirror.clear();car=build(c);turn.add(car.root);mirror.add(car.root.clone());spin=0;}
 function update(dt,mode,w,h){time+=dt;view=mode;const garage=mode==='garage';arena.visible=!garage;hall.visible=garage;
  const aspect=w/h,port=aspect<1;camera.aspect=aspect;
  if(garage){spin+=dt*.28;turn.rotation.y=spin+drag+.7;const d=port?17.5:w<760?13.5:10.8;camera.fov=36;camera.position.set(0,port?3.6:2.5,d);camera.lookAt(0,.55,0);
   camera.setViewOffset(w,h,port?0:-w*.03,port?h*.19:h*.02,w,h);hb.rotation.y=Math.sin(time*.1)*.05;}
  else{turn.rotation.y=0;const a=.4+Math.sin(time*.22)*.12,d=port?13:7;camera.fov=36;camera.position.set(Math.sin(a)*d,port?2.3:1.2+Math.sin(time*.3)*.08,Math.cos(a)*d);camera.lookAt(0,.72,0);
   camera.setViewOffset(w,h,port?0:-w*.23,port?h*.25:-h*.04,w,h);}
  mirror.rotation.y=turn.rotation.y;camera.updateProjectionMatrix();
  if(car)for(const wh of car.wheels){if(wh.front&&!garage)wh.piv.rotation.y=-.28;else wh.piv.rotation.y=0;}
  if(garage)return;
  const n=Math.floor(time%5/.6);for(const l of lamps){const on=l.i<n;l.m.material.color.setRGB(on?11:.12,on?.2:0,on?.2:0);l.s.material.opacity=on?.55:0;}
  for(const p of puffs){const u=(p.userData.k+time*.35)%1;p.position.set(p.userData.side*(.85+u*1.8)+p.userData.j,.2+u*1.1+p.userData.j*.3,-1.5-u*4.5);p.scale.setScalar(.5+u*3);p.material.opacity=.2*Math.sin(Math.PI*u);}
  drops.forEach((d,i)=>{d[1]-=d[3]*dt;if(d[1]<0)d[1]+=14;const q=i*6;rpos[q]=d[0];rpos[q+1]=d[1];rpos[q+2]=d[2];rpos[q+3]=d[0]+.05;rpos[q+4]=d[1]+.45;rpos[q+5]=d[2];});rg.attributes.position.needsUpdate=true;
  bursts.forEach((b,i)=>{b.t-=dt;if(b.t<=0){b.t=rnd(1.8,3.2);const o=[rnd(-14,18),rnd(7.5,11.5),rnd(-32,-25)],c=new THREE.Color().setHSL(Math.random(),.9,.6);b.age=0;b.o=o;
     b.v=[...Array(PN)].map(()=>{const u=rnd(-1,1),t=rnd(0,6.28),s=Math.sqrt(1-u*u),sp=rnd(3.5,6);return [s*Math.cos(t)*sp,u*sp,s*Math.sin(t)*sp];});b.c=c;}
   if(!b.o)return;b.age+=dt;const f=Math.max(0,1-b.age/1.8),k=(1-Math.exp(-b.age*2.2))/1.3;
   b.v.forEach((v,j)=>{const q=(i*PN+j)*3;fpos[q]=b.o[0]+v[0]*k;fpos[q+1]=b.o[1]+v[1]*k-b.age*b.age*.7;fpos[q+2]=b.o[2]+v[2]*k;fcol[q]=b.c.r*f*3;fcol[q+1]=b.c.g*f*3;fcol[q+2]=b.c.b*f*3;});});
  fg.attributes.position.needsUpdate=true;fg.attributes.color.needsUpdate=true;}
 // small side-on pictures for the car list, drawn once with a throwaway renderer
 function thumbs(list){const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(192,108,false);r.toneMapping=THREE.ACESFilmicToneMapping;
  const s=new THREE.Scene(),cam=new THREE.PerspectiveCamera(22,16/9,.1,50);s.add(new THREE.HemisphereLight(0xffffff,0x202030,2.6));const d=new THREE.DirectionalLight(0xffffff,2.4);d.position.set(3,6,4);s.add(d);cam.position.set(7.6,3,6);cam.lookAt(0,.4,0);
  const out=list.map(c=>{const m=build({...c,glow:0});s.add(m.root);r.render(s,cam);const url=r.domElement.toDataURL();s.remove(m.root);return url;});r.dispose();r.forceContextLoss();return out;}
 return {scene,camera,setCar,update,thumbs,drag(v){drag+=v;}};
}
