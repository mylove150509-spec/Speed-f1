import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
// +z is forward. Loft a body through cross sections [z, halfWidth, yBottom, yTop]
function smooth(sec,n=4){const out=[],cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
 for(let i=0;i<sec.length-1;i++){const p=[sec[Math.max(0,i-1)],sec[i],sec[i+1],sec[Math.min(sec.length-1,i+2)]];for(let k=0;k<n;k++){const t=k/n;out.push([0,1,2,3].map(j=>j?cr(p[0][j],p[1][j],p[2][j],p[3][j],t):p[1][0]+(p[2][0]-p[1][0])*t));}}
 out.push(sec[sec.length-1]);return out;}
function loft(raw,seg=28){const sec=smooth(raw),pos=[],idx=[];
 for(const [z,w,y0,y1] of sec)for(let k=0;k<seg;k++){const a=k/seg*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
  pos.push(Math.sign(c)*Math.abs(c)**0.6*w,(y0+y1)/2+Math.sign(s)*Math.abs(s)**0.6*(y1-y0)/2,z);}
 for(let i=0;i<sec.length-1;i++)for(let k=0;k<seg;k++){const a=i*seg+k,b=i*seg+(k+1)%seg,c=a+seg,d=b+seg;idx.push(a,b,c,b,d,c);}
 for(const [i,f] of [[0,1],[sec.length-1,0]]){const c=pos.length/3,[z,,y0,y1]=sec[i];pos.push(0,(y0+y1)/2,z);
  for(let k=0;k<seg;k++){const a=i*seg+k,b=i*seg+(k+1)%seg;f?idx.push(c,b,a):idx.push(c,a,b);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);
 const n=g.toNonIndexed();n.computeVertexNormals();g.computeVertexNormals();
 g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));return g;}
const box=(w,h,d,x,y,z,rx=0,ry=0,rz=0,r=0)=>{const g=r?new RoundedBoxGeometry(w,h,d,2,r):new THREE.BoxGeometry(w,h,d);g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);return g;};
const rod=(a,b,r=.022)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A);const g=new THREE.CylinderGeometry(r,r,d.length(),6);
 g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));g.translate(...A.add(B).multiplyScalar(.5).toArray());return g;};
// one wing element from the centreline to the tip: swept back and curled up towards the end
const wingEl=(s,span,chord,y,z,rx,sweep,rise,x0=0)=>{const g=new THREE.BoxGeometry(span,.022,chord,14,1,3);g.rotateX(rx);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const u=(p.getX(i)+span/2)/span,x=x0+u*span;p.setXYZ(i,s*x,p.getY(i)+y+rise*u**3,p.getZ(i)*(1-.3*u)+z-sweep*u*u);}
 if(s<0){const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t;}}g.computeVertexNormals();return g;};
const merge=a=>mergeGeometries(a.map(g=>g.index?g.toNonIndexed():g));

function geos(){
 const paint=[loft([[2.75,.09,.2,.3],[2.2,.16,.2,.42],[1.4,.27,.18,.58],[.75,.36,.14,.68],[.45,.4,.12,.66]]),
   loft([[.55,.44,.12,.5],[-.6,.46,.12,.55],[-1.6,.3,.16,.5],[-2.15,.14,.24,.42]]),
   loft([[-.35,.2,.5,.98],[-.55,.25,.5,1.08],[-1.2,.15,.45,.82],[-2.0,.05,.4,.55]])];
 const accent=[];
 for(const s of [1,-1]){const pod=loft([[.5,.2,.2,.6],[.2,.29,.12,.62],[-.7,.27,.12,.52],[-1.5,.12,.14,.38]]);pod.translate(s*.55,0,0);paint.push(pod);
  accent.push(box(.14,.1,.1,s*.64,.78,.5));}
 const mouths=[];for(const s of [1,-1]){const m=new THREE.CircleGeometry(.15,20);m.scale(1,.9,1);m.translate(s*.55,.4,.515);mouths.push(m);}
 {const m=new THREE.CircleGeometry(.1,20);m.scale(1.2,1,1);m.translate(0,.82,-.345);mouths.push(m);}
 accent.push(box(.07,.02,1.5,0,.695,1.45,.145));
 const carbon=[...mouths,box(1.55,.06,2.7,0,.11,-.45),box(1.06,.05,.3,0,.5,-2.35,-.1),box(1.2,.22,.35,0,.2,-2.18,.35),
   box(.5,.1,.75,0,.66,.08),rod([0,.66,.55],[0,.99,.42],.045),box(.2,.2,.2,0,1.09,-.55)];
 for(const s of [1,-1]){carbon.push(box(.3,.2,.06,s*.55,.42,.52),
   rod([s*.3,.45,1.75],[s*.8,.36,1.8]),rod([s*.25,.25,2.05],[s*.8,.28,1.8]),rod([s*.3,.3,1.35],[s*.8,.3,1.8]),
   rod([s*.25,.45,-1.55],[s*.75,.38,-1.6]),rod([s*.25,.22,-1.25],[s*.75,.25,-1.6]),rod([s*.2,.3,-1.95],[s*.75,.3,-1.6]));}
 // floor edges, bargeboards, diffuser, mirrors, camera pod, antenna, exhaust
 for(const s of [1,-1]){
   carbon.push(box(.06,.035,1.9,s*.8,.15,-.25),box(.025,.07,1.7,s*.84,.17,-.3),
     box(.02,.3,.5,s*.62,.33,.78,0,s*.25),box(.02,.22,.4,s*.72,.29,.7,0,s*.32),box(.015,.1,.28,s*.8,.24,.55,0,s*.4),
     box(.36,.24,.03,s*.56,.44,.53),rod([s*.34,.68,.35],[s*.6,.78,.42],.014),box(.02,.17,.45,s*.27,.19,-2.38),box(.02,.17,.45,s*.5,.2,-2.36));
   paint.push(box(.24,.1,.1,s*.66,.81,.43,0,0,0,.03),box(.07,.035,1.1,s*.8,.2,.0));
   for(const z of [-.55,-.85,-1.15])carbon.push(box(.22,.012,.07,s*.5,.555-(-.55-z)*.07,z,0,s*.2));}
 accent.push(box(.5,.035,.12,0,1.21,-.55),box(.014,.3,.014,0,.88,1.3),box(.012,.42,.55,0,.86,-1.45,.0));
 carbon.push(box(.3,.19,.05,0,.93,-.36,0,0,0,.02),box(.06,.14,.06,0,1.16,-.55),rod([0,.3,-2.2],[0,.34,-2.6],.075),box(1.0,.035,.2,0,.55,-2.45,-.2),box(.9,.1,.1,0,.17,-2.55));
 for(const x of [-.42,-.21,0,.21,.42])carbon.push(box(.018,.2,.42,x,.17,-2.42,.3));
 for(const s of [1,-1]){carbon.push(box(.035,.5,.14,s*.13,.66,-2.28,-.28));for(let i=0;i<3;i++)accent.push(box(.05,.022,.2,s*.555,1.05-i*.06,-2.42,-.25));accent.push(box(.045,.035,.56,s*.552,.66,-2.3));}
 const halo=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.4,.7,-.45],[.42,.95,0],[.25,1.0,.35],[0,1.0,.45],[-.25,1.0,.35],[-.42,.95,0],[-.4,.7,-.45]].map(p=>new THREE.Vector3(...p))),32,.045,8);
 carbon.push(halo);
 const helmet=new THREE.SphereGeometry(.19,20,16);helmet.translate(0,.82,-.1);
 const visor=new THREE.SphereGeometry(.195,20,8,Math.PI*.15,Math.PI*.7,Math.PI*.36,Math.PI*.17);visor.translate(0,.82,-.1);
 const front=s=>({a:merge([wingEl(s,.94,.2,.27,2.44,-.38,.2,.11,.04),wingEl(s,.8,.13,.34,2.31,-.55,.17,.1,.16),box(.038,.2,.46,s*1.0,.24,2.4,0,-s*.08,0)]),
   k:merge([wingEl(s,.98,.34,.13,2.66,-.06,.22,.02),wingEl(s,.96,.2,.2,2.54,-.24,.2,.07,.02),box(.08,.015,.5,s*1.02,.14,2.42,0,-s*.08),box(.025,.09,.24,s*.56,.2,2.45),box(.03,.22,.3,s*.14,.24,2.56)])});
 const wings={fl:front(1),fr:front(-1),rw:{a:merge([box(.012,.1,.4,.577,1.02,-2.3),box(.012,.1,.4,-.577,1.02,-2.3),box(.05,.2,.5,.55,1.02,-2.3),box(.05,.2,.5,-.55,1.02,-2.3),box(1.02,.05,.012,0,.55,-2.556)]),k:merge([box(.04,.46,.55,.55,.9,-2.3),box(.04,.46,.55,-.55,.9,-2.3),box(1.06,.04,.28,0,.95,-2.2,-.12),box(.07,.55,.2,0,.68,-2.2,-.25)])}};
 const pm_=merge(paint),p_=pm_.attributes.position,uv=new Float32Array(p_.count*2);for(let i=0;i<p_.count;i++){uv[i*2]=(p_.getX(i)+1.1)/2.2;uv[i*2+1]=(p_.getZ(i)+2.6)/5.4;}pm_.setAttribute('uv',new THREE.BufferAttribute(uv,2));
 return {wings,flap:box(1.06,.05,.36,0,0,-.18,0).rotateX(-.28),paint:pm_,accent:merge(accent),carbon:merge(carbon),helmet,visor,light:merge([box(.14,.09,.04,0,.42,-2.52),box(.03,.26,.02,.55,.82,-2.585),box(.03,.26,.02,-.55,.82,-2.585),box(.5,.022,.02,0,.17,-2.61)])};}

function wheelGeo(w){const r=.36,prof=[[.22,-w/2],[r-.06,-w/2],[r-.015,-w/2+.03],[r,-w/2+.08],[r,w/2-.08],[r-.015,w/2-.03],[r-.06,w/2],[.22,w/2]].map(p=>new THREE.Vector2(...p));
 const tire=new THREE.LatheGeometry(prof,32);tire.rotateZ(Math.PI/2);
 const rim=[],ring=[];const d=new THREE.CylinderGeometry(.225,.225,w*.86,24);d.rotateZ(Math.PI/2);rim.push(d);
 for(const s of [1,-1]){const t=new THREE.TorusGeometry(.288,.016,6,48);t.rotateY(Math.PI/2);t.translate(s*(w/2+.004),0,0);ring.push(t);
  const hub=new THREE.CylinderGeometry(.07,.07,.06,8);hub.rotateZ(Math.PI/2);hub.translate(s*w*.45,0,0);ring.push(hub);
  for(let k=0;k<5;k++)rim.push(box(.02,.045,.4,s*(w*.43+.012),0,0,k*Math.PI/5));}
 return {tire,rim:merge(rim),ring:merge(ring)};}

function livery(color,accent,number){const c=document.createElement('canvas');c.width=256;c.height=1024;const g=c.getContext('2d'),hex=n=>'#'+n.toString(16).padStart(6,'0');
 const Y=z=>1024-(z+2.6)/5.4*1024,X=x=>(x+1.1)/2.2*256;g.fillStyle=hex(color);g.fillRect(0,0,256,1024);g.fillStyle=hex(accent);
 g.fillRect(X(-.07),0,X(.07)-X(-.07),1024);
 for(const s of [1,-1]){g.fillRect(X(s*.74)-5,Y(.45),10,Y(-1.35)-Y(.45));g.fillRect(X(s*.22)-2,0,4,1024);}
 // paint job: shaded flanks, speed slashes (four patterns, so the grid is not all alike) and a big number on the engine cover
 {const v=g.createLinearGradient(0,0,256,0);v.addColorStop(0,'rgba(0,0,0,.45)');v.addColorStop(.3,'rgba(0,0,0,0)');v.addColorStop(.5,'rgba(255,255,255,.16)');v.addColorStop(.7,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=v;g.fillRect(0,0,256,1024);
  const band=(x0,z0,x1,z1,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(X(x0),Y(z0));g.lineTo(X(x1),Y(z1));g.stroke();},kind=(+number||0)%4;
  for(const s of [1,-1]){
   if(kind===0)for(let i=0;i<3;i++)band(s*.95,-.1-i*.34,s*.2,-.8-i*.34,13-i*3,i?hex(accent):'#fff');
   else if(kind===1){band(s*.6,1.9,s*.6,-1.7,20,hex(accent));band(s*.47,1.9,s*.47,-1.7,4,'#fff');}
   else if(kind===2){for(let r=0;r<5;r++)for(let q=0;q<4;q++)if((r+q)%2){g.fillStyle=r<3?'#fff':hex(accent);g.fillRect(X(s*(.45+q*.13))-7,Y(-.75-r*.17),15,32);}}
   else{g.fillStyle=hex(accent);g.beginPath();g.moveTo(X(s*.95),Y(.6));g.lineTo(X(s*.3),Y(-.4));g.lineTo(X(s*.95),Y(-1.4));g.fill();band(s*.95,.75,s*.28,-.4,4,'#fff');}}
  g.save();g.translate(X(0),Y(-1.05));g.scale(-1,1);g.fillStyle='#fff';g.strokeStyle='rgba(0,0,0,.7)';g.lineWidth=6;g.font='italic 900 62px Arial';g.textAlign='center';g.textBaseline='middle';g.strokeText(number??'',0,0);g.fillText(number??'',0,0);g.restore();}
 g.fillStyle='#fff';g.font='italic 900 30px Arial';g.textAlign='center';for(const s of [1,-1]){g.save();g.translate(X(s*.58),Y(-.45));g.rotate(-s*Math.PI/2);g.scale(-1,1);g.fillText('SPEED F1',0,10);g.restore();}
 const word=(t,x,z,size,col,turn)=>{g.save();g.translate(X(x),Y(z));g.rotate(turn);g.scale(-1,1);g.fillStyle=col;g.font=`italic 900 ${size}px Arial`;g.textBaseline='middle';g.fillText(t,0,0);g.restore();};
 for(const s of [1,-1]){word('VOLTA',s*.72,-.5,26,'#ffe100',-s*Math.PI/2);word('KRONOS',s*.3,-1.05,17,'#fff',-s*Math.PI/2);
  g.fillStyle='rgba(0,0,0,.55)';g.beginPath();g.moveTo(X(s*.85),Y(-.1));g.lineTo(X(s*.3),Y(-1.6));g.lineTo(X(s*.85),Y(-1.6));g.fill();
  g.fillStyle='#fff';g.fillRect(X(s*.14)-1,Y(2.7),2,Y(.6)-Y(2.7));}
 word('HALCYON',0,1.55,20,'#fff',-Math.PI/2);
 g.fillStyle='#0c0d10';g.fillRect(0,Y(-1.75),256,Y(-2.6)-Y(-1.75));
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
let SW;
function sidewall(){if(SW)return SW;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.translate(128,128);g.fillStyle='#fff';g.font='italic 900 19px Arial';g.textAlign='center';
 for(const a of [0,Math.PI]){g.save();g.rotate(a);const t='SPEED F1';[...t].forEach((ch,i)=>{g.save();g.rotate((i-(t.length-1)/2)*.13);g.fillText(ch,0,-99);g.restore();});g.restore();}
 g.strokeStyle='#c9ced8';g.lineWidth=9;g.lineCap='round';for(let i=0;i<10;i++){const a=i*Math.PI/5;g.beginPath();g.moveTo(Math.cos(a)*16,Math.sin(a)*16);g.lineTo(Math.cos(a+.22)*62,Math.sin(a+.22)*62);g.stroke();}g.lineWidth=5;g.beginPath();g.arc(0,0,68,0,7);g.stroke();g.fillStyle='#e10618';g.beginPath();g.arc(0,0,15,0,7);g.fill();
 SW=new THREE.CanvasTexture(c);SW.colorSpace=THREE.SRGBColorSpace;return SW;}
let G,WF,WR,DEC;
// invented sponsor lettering on the wings
function decals(){const mk=(t,col)=>{const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');g.fillStyle=col;g.font='italic 900 70px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(t,256,50,490);
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;return new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6});};
 return {flap:mk('SPEED F1','#ffffff'),side:mk('KRONOS','#ffffff'),nose:mk('VOLTA','#ffe100'),f:new THREE.PlaneGeometry(.9,.17),s:new THREE.PlaneGeometry(.48,.09),n:new THREE.PlaneGeometry(.34,.064)};}
let GLOW;
export function makeCar(color,accent,number){
 G??=geos();WF??=wheelGeo(.32);WR??=wheelGeo(.42);
 const P=c=>new THREE.MeshPhysicalMaterial({color:c,metalness:.35,roughness:.28,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:1.3,side:THREE.DoubleSide});
 const carbon=new THREE.MeshStandardMaterial({color:0x17181c,metalness:.5,roughness:.42});
 const rubber=new THREE.MeshStandardMaterial({color:0x111113,roughness:.88,side:THREE.DoubleSide});
 const rimM=new THREE.MeshStandardMaterial({color:0x2a2d33,metalness:.9,roughness:.25});
 const ringM=new THREE.MeshStandardMaterial({color:0xf5c400,emissive:0x3a2c00,roughness:.5});
 const lightM=new THREE.MeshStandardMaterial({color:0x300000,emissive:0xff1010,emissiveIntensity:.4});
 const root=new THREE.Group(),body=new THREE.Group();root.add(body);
 const add=(g,m,p=body)=>{const x=new THREE.Mesh(g,m);x.userData.dent=p!==undefined;x.castShadow=true;x.receiveShadow=true;p.add(x);return x;};
 const body_=P(0xffffff);body_.map=livery(color,accent,number);add(G.paint,body_).userData.dent=true;
 const parts={},ac=new THREE.Color(accent),accentM=P(ac.r+ac.g+ac.b<.15?color:accent);for(const k of ['fl','fr','rw']){const gr_=new THREE.Group();add(G.wings[k].a,accentM,gr_);add(G.wings[k].k,carbon,gr_);body.add(gr_);parts[k]=gr_;}const flap=add(G.flap,accentM,parts.rw);flap.position.set(0,1.14,-2.167);add(G.accent,P(accent));add(G.carbon,carbon);const helmet=add(G.helmet,P(accent)),visor=add(G.visor,rimM);helmet.userData.dent=visor.userData.dent=false;add(G.light,lightM);
 const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.font='italic 900 92px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(number,64,68);
 const nt=new THREE.CanvasTexture(c);nt.colorSpace=THREE.SRGBColorSpace;const dm=new THREE.MeshStandardMaterial({map:nt,transparent:true,polygonOffset:true,polygonOffsetFactor:-4});
 const dec=new THREE.Mesh(new THREE.PlaneGeometry(.34,.34),dm);dec.position.set(0,.66,1.05);dec.rotation.set(-Math.PI/2+.17,0,Math.PI);body.add(dec);
 const sc=document.createElement('canvas');sc.width=sc.height=128;const sg=sc.getContext('2d'),gr=sg.createRadialGradient(64,64,8,64,64,64);gr.addColorStop(0,'rgba(0,0,0,.75)');gr.addColorStop(.6,'rgba(0,0,0,.45)');gr.addColorStop(1,'rgba(0,0,0,0)');sg.fillStyle=gr;sg.fillRect(0,0,128,128);
 const blob=new THREE.Mesh(new THREE.PlaneGeometry(2.6,6.2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-5}));blob.rotation.x=-Math.PI/2;blob.position.y=.03;root.add(blob);
 const brakeM=new THREE.MeshStandardMaterial({color:0x1a1a1a,emissive:0xff5a00,emissiveIntensity:0,metalness:.6,roughness:.4});
 const discG=new THREE.TorusGeometry(.2,.035,8,28).rotateY(Math.PI/2);
 const flame=new THREE.Group();flame.position.set(0,.34,-2.62);flame.visible=false;body.add(flame);
 for(const [r,l,col] of [[.13,.9,new THREE.Color(5,1.4,.2)],[.07,.6,new THREE.Color(2,3,7)]]){const f=new THREE.Mesh(new THREE.ConeGeometry(r,l,10,1,true).rotateX(-Math.PI/2).translate(0,0,-l/2),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));flame.add(f);}
 const wheels=[];for(const [x,z,geo] of [[.83,1.8,WF],[-.83,1.8,WF],[.8,-1.6,WR],[-.8,-1.6,WR]]){const piv=new THREE.Group(),spin=new THREE.Group();piv.position.set(x,.36,z);piv.add(spin);
  add(geo.tire,rubber,spin);{const d=new THREE.Mesh(discG,brakeM);d.position.x=Math.sign(x)*((geo===WF?.32:.42)/2+.012);piv.add(d);}add(geo.rim,rimM,spin);add(geo.ring,ringM,spin);
  for(const sd of [Math.sign(x)]){const sw=new THREE.Mesh(new THREE.CircleGeometry(.34,40),new THREE.MeshStandardMaterial({map:sidewall(),transparent:true,depthWrite:false,roughness:.7}));sw.rotation.y=sd*Math.PI/2;sw.position.x=sd*((geo===WF?.32:.42)/2+.006);spin.add(sw);}root.add(piv);wheels.push({piv,spin,front:z>0});}
 // only the big shapes throw shadows
 for(const w of wheels)w.piv.traverse(o=>{if(o.isMesh&&o.material!==rubber)o.castShadow=false;});dec.castShadow=false;
 DEC??=decals();
 {const t=new THREE.Mesh(DEC.f,DEC.flap);t.position.set(0,.078,-.18);t.rotation.set(-Math.PI/2-.28,0,Math.PI,'XYZ');flap.add(t);
  for(const s of [1,-1]){const e=new THREE.Mesh(DEC.s,DEC.side);e.position.set(s*.578,.9,-2.3);e.rotation.y=s*Math.PI/2;parts.rw.add(e);const f=new THREE.Mesh(DEC.n,DEC.nose);f.position.set(s*1.022,.26,2.4);f.rotation.y=s*Math.PI/2+(s>0?-.08:.08);parts[s>0?'fl':'fr'].add(f);}}
 GLOW??=(()=>{const c_=document.createElement('canvas');c_.width=c_.height=64;const k=c_.getContext('2d'),g_=k.createRadialGradient(32,32,0,32,32,32);g_.addColorStop(0,'#fff');g_.addColorStop(.25,'#ff2030');g_.addColorStop(1,'#ff000000');k.fillStyle=g_;k.fillRect(0,0,64,64);return new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c_),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true});})();
 const glow=new THREE.Sprite(GLOW);glow.position.set(0,.45,-2.62);glow.scale.set(1.3,.8,1);glow.visible=false;body.add(glow);
 return {glow,flap,root,body,wheels,lightM,helmet,visor,parts,brakeM,flame};}
