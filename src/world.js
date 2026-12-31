import {buildGfx} from './gfx.js';
import * as THREE from 'three';
import {Sky} from 'three/examples/jsm/objects/Sky.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {buildDetails} from './details.js';
import {people,place} from './people.js';
import {PIT2,N,HW,WALL,pts,nor,tan,curv,DS,LEN,wrap,at,minDist} from './track.js';

let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function tex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;return t;}
const speckle=(base,cols,n)=>(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){g.fillStyle=cols[(rnd()*cols.length)|0];g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*2);}};

function normalMap(n,amp){const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),img=g.createImageData(n,n),h=new Float32Array(n*n);
 for(let i=0;i<h.length;i++)h[i]=rnd();const at_=(x,y)=>h[((y+n)%n)*n+(x+n)%n];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=(at_(x-1,y)-at_(x+1,y))*amp,dy=(at_(x,y-1)-at_(x,y+1))*amp,l=Math.hypot(dx,dy,1),i=(y*n+x)*4;img.data.set([(dx/l*.5+.5)*255,(dy/l*.5+.5)*255,(1/l*.5+.5)*255,255],i);}
 g.putImageData(img,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;}
const vn=(x,y)=>{const h=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s);},i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);
 return (h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v;};
const fbm=(x,y)=>{let s=0,a=.5;for(let k=0;k<5;k++){s+=a*vn(x,y);x*=2.03;y*=2.03;a*=.5;}return s;};
// ring of ridged mountains with rock and snow vertex colours
function mountains(snowy){const A=720,R=44,pos=[],col=[],idx=[],c=new THREE.Color(),forest=new THREE.Color(0x2c5236),deep=new THREE.Color(0x1b3a2a),rock=new THREE.Color(0x6d6a6c),dark=new THREE.Color(0x44444e),snow=new THREE.Color(0xf4f8ff),haze=new THREE.Color(0x8fb4d8),cl=THREE.MathUtils.clamp;
 const height=(x,z,v)=>{const env=Math.sin(Math.PI*Math.min(1,v*1.15))**1.3,ridge=1-Math.abs(fbm(x/330,z/330)*2-1),fine=1-Math.abs(fbm(x/110,z/110)*2-1);return Math.max(0,env*(ridge**2.3*410+fine*fine*45+fbm(x/45,z/45)*22-50))-4;};
 const at_=(a,v)=>{const rad=1500+v*900,x=Math.cos(a)*rad,z=Math.sin(a)*rad;return [x,height(x,z,v),z];};
 for(let j=0;j<=R;j++)for(let i=0;i<=A;i++){const a=(i%A)/A*Math.PI*2,v=j/R,[x,y,z]=at_(a,v);pos.push(x,y,z+330);
  const slope=Math.max(Math.abs(at_(a+.006,v)[1]-y)/11,Math.abs(at_(a,v+.016)[1]-y)/14.4),n=fbm(x/45,z/45),m=fbm(x/17,z/17);
  c.copy(deep).lerp(forest,cl(m*2-.5,0,1)).lerp(rock,cl((y+n*130-125)/70,0,1)).lerp(dark,cl((slope-1)*.9,0,1));
  if(snowy)c.lerp(snow,cl((y+n*110+m*40-345)/45,0,1)*cl(1.5-slope*.55,.15,1));c.multiplyScalar(.84+m*.32).lerp(haze,cl(.5-y/800,.14,.5));col.push(c.r,c.g,c.b);}
 for(let j=0;j<R;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i,b=a+A+1;idx.push(a,a+1,b,a+1,b+1,b);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
 return new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}));}

// painted gradient sky: cheap vertex colours, a sun or moon glow; scaled up to survive tone mapping
function skyDome(weather,sun,exp){const S=[['#8cc4ff','#2a74e6','#0a3f9a','#fff1c4'],['#ffb05c','#b8588a','#232766','#ffdf9a'],['#27356b','#0d1536','#02030a','#c4d4ff'],['#8a95a2','#66717f','#3d4652','#aab4c0']][weather].map(h=>new THREE.Color(h));
 const g=new THREE.SphereGeometry(4200,64,32),p=g.attributes.position,a=[],c=new THREE.Color(),v=new THREE.Vector3(),k=weather===0?1.35:Math.min(1.8,.95/exp),dir=sun.clone();if(weather===2)dir.set(.35,.45,.82).normalize();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();const h=Math.max(0,v.y);if(h<.11)c.copy(S[0]).lerp(S[1],h/.11);else c.copy(S[1]).lerp(S[2],Math.min(1,(h-.11)/.45));
  if(weather!==3){const d=Math.max(0,v.dot(dir));c.lerp(S[3],Math.min(1,d**(weather===2?900:700)+d**12*(weather===1?.55:.12)));}a.push(c.r*k,c.g*k,c.b*k);}
 g.setAttribute('color',new THREE.Float32BufferAttribute(a,3));
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}));m.renderOrder=-3;m.frustumCulled=false;m.userData.sky=true;return m;}

// strip following the track between lateral offsets a..b
function ribbon(a,b,y,vScale,filter,colorFn){const pos=[],uv=[],col=[],idx=[];let v=0;
 for(let i=0;i<N;i++){const j=(i+1)%N;if(filter&&!filter(i))continue;
  const q=[[i,a,0,i],[i,b,1,i],[j,a,0,i+1],[j,b,1,i+1]];
  for(const [k,d,u,s] of q){const p=pts[k],n=nor[k];pos.push(p.x+n.x*d,y,p.z+n.z*d);uv.push(u,s*DS/vScale);if(colorFn){const c=colorFn(i);col.push(c.r,c.g,c.b);}}
  idx.push(v,v+1,v+2,v+1,v+3,v+2);v+=4;}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 if(colorFn)g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g;}
const mesh=(g,m,rec=true)=>{const x=new THREE.Mesh(g,m);x.receiveShadow=rec;return x;};
const std=o=>new THREE.MeshStandardMaterial({side:THREE.DoubleSide,...o});

export const WEATHER_NAMES=['맑음','노을','야간','비'];
const W=[ // sun elevation(polar), sun colour, sun power, hemi power, rayleigh, exposure, env, fog colour/near/far
 {polar:50,sc:0xffe4bd,sp:5,hp:1.1,ray:.7,exp:.42,env:.4,fog:[0x8fadcc,600,3200]},
 {polar:83,sc:0xff9d55,sp:6,hp:1.6,ray:2.6,exp:.68,env:.6,fog:[0xc98a6a,450,2800]},
 {polar:50,sc:0xc9d8ff,sp:2.8,hp:1.25,ray:.7,exp:.9,env:.9,fog:[0x060a16,250,1600],bg:0x060a16},
 {polar:50,sc:0xc4ccd6,sp:1.6,hp:1.5,ray:.7,exp:.55,env:.55,fog:[0x6f7a86,90,900],bg:0x6f7a86}];
// split big instanced sets (crowd, trees) into map cells so what is behind the camera is not drawn
function chunk(root,cell=600){const list=[];root.traverse(o=>{if(o.isInstancedMesh&&o.count>=200&&(o.geometry.index?.count??o.geometry.attributes.position.count)/3*o.count>15000)list.push(o);});
 const m=new THREE.Matrix4(),col=new THREE.Color();
 for(const o of list){const cells=new Map();for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);const e=m.elements;if(!e[0]&&!e[1]&&!e[2])continue;const k=Math.floor(e[12]/cell)+','+Math.floor(e[14]/cell);(cells.get(k)??cells.set(k,[]).get(k)).push(i);}
  for(const ids of cells.values()){const crowd=!!o.userData.crowd;if(crowd){let r=ids.length;for(let i=ids.length-1;i>0;i--){r=(r*9301+49297)%233280;const j=r%(i+1);[ids[i],ids[j]]=[ids[j],ids[i]];}}const n=new THREE.InstancedMesh(o.geometry,o.material,ids.length);if(crowd)n.userData.crowd=ids.length;ids.forEach((id,j)=>{o.getMatrixAt(id,m);n.setMatrixAt(j,m);if(o.instanceColor){o.getColorAt(id,col);n.setColorAt(j,col);}});
   n.position.copy(o.position);n.quaternion.copy(o.quaternion);n.scale.copy(o.scale);n.castShadow=o.castShadow;n.receiveShadow=o.receiveShadow;n.customDepthMaterial=o.customDepthMaterial;n.computeBoundingSphere();o.parent.add(n);}
  o.parent.remove(o);o.dispose();}}
export function buildWorld(root,renderer,weather,track){
 const indoor=track===6||track===7,neon=track===7;
 const cfg=indoor?{polar:18,sc:neon?0xb8c4ff:0xfff2e0,sp:neon?2.2:3,hp:neon?1.4:2,ray:.7,exp:neon?.8:.65,env:neon?.8:.6,fog:[neon?0x0b0620:0x39404c,350,1600],bg:neon?0x0b0620:0x39404c}:W[weather],night=!indoor&&weather===2,wet=!indoor&&weather===3,scene=new THREE.Group();root.add(scene);seed=7;
 const sun=new THREE.Vector3().setFromSphericalCoords(1,THREE.MathUtils.degToRad(cfg.polar),THREE.MathUtils.degToRad(-55));
 const sky=new Sky();sky.scale.setScalar(8000);const u=sky.material.uniforms;
  u.rayleigh.value=cfg.ray;u.mieCoefficient.value=0.0004;u.mieDirectionalG.value=0.7;if(u.showSunDisc)u.showSunDisc.value=0;u.sunPosition.value.copy(sun);
 // environment map for paint reflections
 const es=new THREE.Scene();es.add(sky);
 const gnd=new THREE.Mesh(new THREE.CircleGeometry(900,24),new THREE.MeshBasicMaterial({color:0x2c3326}));gnd.rotation.x=-Math.PI/2;gnd.position.y=-5;es.add(gnd);
 renderer.toneMappingExposure=cfg.exp;
 const pm=new THREE.PMREMGenerator(renderer);if(cfg.bg!==undefined)es.background=new THREE.Color(night||neon?0x56648c:indoor?0xb8c0cc:cfg.bg);
 if(cfg.bg!==undefined)es.remove(sky);const env=pm.fromScene(es,0,1,10000);pm.dispose();root.environment=env.texture;root.environmentIntensity=cfg.env;es.remove(sky);
 root.background=new THREE.Color(cfg.bg??cfg.fog[0]);
 if(!indoor)scene.add(skyDome(weather,sun,cfg.exp));
 root.fog=new THREE.Fog(...cfg.fog);
 const dl=new THREE.DirectionalLight(cfg.sc,cfg.sp);dl.castShadow=true;dl.shadow.mapSize.set(2048,2048);
 const s=dl.shadow.camera;s.left=-45;s.right=45;s.top=45;s.bottom=-45;s.near=1;s.far=300;dl.shadow.bias=-0.0004;dl.shadow.normalBias=0.03;
 scene.add(dl,dl.target,new THREE.HemisphereLight(0xbcd6ff,0x4a5a30,cfg.hp*1.3));

 const grass=tex(512,512,(g,n)=>{speckle('#3f6b27',['#47772c','#38601f','#54872f','#335a1d','#628f35'],26000)(g,n,n);g.fillStyle='rgba(210,255,140,.075)';g.fillRect(0,0,n/2,n);},210,210);
 const ground=mesh(new THREE.PlaneGeometry(5000,5000),std({map:indoor||track===9?null:grass,roughness:indoor?.6:1,color:indoor?(neon?0x141026:0x555b66):track===9?0xdfe8f2:track===5?new THREE.Color(9,2.1,6.5):track===4?new THREE.Color(.55,.55,.75):0xffffff}));ground.rotation.x=-Math.PI/2;ground.position.y=-0.06;scene.add(ground);
 const asp=tex(512,512,speckle('#3a3b3f',['#45464b','#2f3034','#505156','#333438'],26000));
 {const road=mesh(ribbon(-HW,HW,0,14),std({map:asp,normalMap:normalMap(256,1.6),normalScale:new THREE.Vector2(.28,.28),roughness:wet?0.28:0.92,metalness:wet?0.25:0,envMapIntensity:wet?1.1:0.3}));road.userData.road=true;scene.add(road);}
 // mown stripes between the kerb and the barrier
 if(!indoor&&(track<4||track===8||track===10)){const a_=new THREE.Color(0x5f9a37),b_=new THREE.Color(0x3d6e27),m=std({vertexColors:true,roughness:1,map:tex(128,128,speckle('#d8d8d8',['#ffffff','#b8b8b8','#c8c8c8'],2500),2,1)}),mow=i=>((i*DS/9)|0)%2?a_:b_;
  scene.add(mesh(ribbon(HW,WALL-.2,-0.035,9,i=>Math.abs(curv[i])<.004,mow),m),mesh(ribbon(-WALL+.2,-HW,-0.035,9,i=>Math.abs(curv[i])<.004,mow),m));}
 // rubbered-in racing line
 const rub=tex(128,8,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,'rgba(0,0,0,.45)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);});
 scene.add(mesh(ribbon(-3.2,3.2,0.006,10),std({map:rub,transparent:true,depthWrite:false,roughness:0.6})));
 const white=std({color:0xf2f2f2,roughness:0.6});
 scene.add(mesh(ribbon(HW-0.35,HW-0.1,0.012,4),white),mesh(ribbon(-HW+0.1,-HW+0.35,0.012,4),white));
 const red=new THREE.Color(0xc81414),wht=new THREE.Color(0xeeeeee);
 const isC=i=>{for(let k=-18;k<=18;k+=6)if(Math.abs(curv[wrap(i+k)])>0.008)return true;return false;};
 const km=std({vertexColors:true,roughness:0.55});const stripe=i=>((i*DS/3)|0)%2?red:wht;
 scene.add(mesh(ribbon(HW,HW+1.3,0.03,3,isC,stripe),km),mesh(ribbon(-HW-1.3,-HW,0.03,3,isC,stripe),km));
 const run=std({map:tex(256,256,speckle('#b39c6b',['#c4ad7b','#9d8657','#d0bb8a'],9000),3,1),roughness:1});
 scene.add(mesh(ribbon(HW+1.3,HW+7,-0.02,8,i=>curv[i]<-0.008||curv[wrap(i-30)]<-0.008),run),
           mesh(ribbon(-HW-7,-HW-1.3,-0.02,8,i=>curv[i]>0.008||curv[wrap(i-30)]>0.008),run));
 {const inPit=i=>(i*DS>LEN-200&&i*DS<LEN-30)||(i*DS>PIT2-100&&i*DS<PIT2+70);scene.add(mesh(ribbon(HW+1.6,WALL-1,.015,8,inPit),std({color:0x1b4fa8,roughness:.8})),mesh(ribbon(HW+1.4,HW+1.7,.025,4,inPit),std({color:0xffd000})));}
 // barriers with sponsor boards (all brands invented)
 const ads=['NOVA ENERGY','ORBITAL','KRONOS','BLUEWAVE','APEX OIL','VOLTA','규민 MOTORS','HALCYON'],bg=['#0b2a6b','#111','#b3121d','#006d77','#e8a600','#4b1b7a','#0a0a0a','#1c1c1c'];
 const adT=tex(2048,64,(g,w,h)=>{ads.forEach((a,i)=>{const x=i*256;g.fillStyle=bg[i];g.fillRect(x,0,256,h);g.fillStyle='#fff';g.font='italic 900 32px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(a,x+128,h/2,236);});});
 for(const side of [1,-1]){const pos=[],uv=[],idx=[],rail=[];let v=0;const off=side*(WALL+0.6);
  for(let i=0;i<N;i+=4){const j=(i+4)%N;const a=pts[i].clone().addScaledVector(nor[i],off),b=pts[j].clone().addScaledVector(nor[j],off);
   if(minDist(a.x,a.z,i)<WALL||minDist(b.x,b.z,j)<WALL)continue;
   const u0=(i*DS)/96,u1=((i+4)*DS)/96,U0=side>0?-u0:u0,U1=side>0?-u1:u1;
   pos.push(a.x,0,a.z,b.x,0,b.z,a.x,1.2,a.z,b.x,1.2,b.z);uv.push(U0,0,U1,0,U0,1,U1,1);idx.push(v,v+1,v+2,v+1,v+3,v+2);v+=4;
   if(i%12==0){const p=new THREE.BoxGeometry(0.12,3.4,0.12);p.translate(a.x,1.7,a.z);rail.push(p);}
   const d=b.clone().sub(a),L=d.length(),ang=Math.atan2(d.x,d.z);
   for(const y of [2.2,3.3]){const r=new THREE.BoxGeometry(0.04,0.04,L);r.rotateY(ang);r.translate((a.x+b.x)/2,y,(a.z+b.z)/2);rail.push(r);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  scene.add(mesh(g,std({map:adT,roughness:0.5})),mesh(mergeGeometries(rail),std({color:0x8a9099,metalness:0.8,roughness:0.35})));}
 // tiered grandstands filled with 3D spectators
 const fans=[],steps=[],roofs=[],backs=[],posts=[],done_=[],standM=[];
 const stand=(s,side)=>{const q=at(s,side*(WALL+12));if(minDist(q.p.x,q.p.z)<WALL+10||done_.some(p=>p.distanceTo(q.p)<40))return;done_.push(q.p);
  const g=new THREE.Object3D();g.position.copy(q.p);g.lookAt(q.p.clone().addScaledVector(q.n,-side));g.updateMatrix();standM.push(g.matrix);const ry=Math.atan2(-side*q.n.x,-side*q.n.z);
  const put=(list,w_,h,d,x,y,z)=>{const b_=new THREE.BoxGeometry(w_,h,d);b_.translate(x,y,z);b_.applyMatrix4(g.matrix);list.push(b_);};
  for(let r_=0;r_<7;r_++){const y=1.2+r_*1.05,z=5-r_*1.6;put(steps,46,y,1.6,0,y/2,z);
   for(let k=0;k<38;k++){if(rnd()<.1)continue;const p=new THREE.Vector3(-22+k*1.19+rnd()*.2,y,z).applyMatrix4(g.matrix);fans.push({m:place(p.x,p.y,p.z,ry+(rnd()-.5)*.5,.9+rnd()*.15),cheer:rnd()<.28});}}
  put(backs,47,11,.6,0,5.5,-6.6);put(roofs,49,.5,14,0,13,-1);for(const x of [-23,0,23])put(posts,.5,13,.5,x,6.5,-6.2);};
 for(const s of [LEN-150,LEN-95,LEN-40,20,75,130])stand(s,-1);
 for(const f of [.17,.34,.52,.71,.85]){stand(LEN*f,1);stand(LEN*f+50,1);stand(LEN*f,-1);}
 if(track===3||indoor||track===8)for(let s=0;s<LEN;s+=52){stand(s,-1);stand(s,1);}
 for(const [list,col] of [[steps,0x9aa0a8],[backs,0x59616e],[roofs,0xe8ecf2],[posts,0x777f8a]])if(list.length)scene.add(mesh(mergeGeometries(list),std({color:col,roughness:.6})));
 for(let i=fans.length-1;i>0;i--){const j=(rnd()*(i+1))|0;[fans[i],fans[j]]=[fans[j],fans[i]];}
 fans.length=Math.min(fans.length,11000);
 for(const im of people(scene,fans,{amp:.28}))im.userData.crowd=im.count;
 // pit building
 for(let k=0;k<12;k++){const q=at(LEN-190+k*26,WALL+11);const b=new THREE.Group();
  const body=new THREE.Mesh(new THREE.BoxGeometry(12,7,25.5),std({color:0xdfe3e8,roughness:0.5}));body.position.y=3.5;
  const glass=new THREE.Mesh(new THREE.BoxGeometry(12.1,2,25),std({color:0x14324f,metalness:0.9,roughness:0.08}));glass.position.y=5;
  const door=new THREE.Mesh(new THREE.BoxGeometry(12.2,2.8,7),std({color:[0xc1121f,0x1257d6,0xff7b00,0x00a676][k%4]}));door.position.y=1.4;
  b.add(body,glass,door);b.position.copy(q.p);b.rotation.y=q.h;scene.add(b);}
 // second pit box: canopies behind the barrier
 for(let k=-2;k<=2;k++){const q=at(PIT2+k*11,WALL+4);if(minDist(q.p.x,q.p.z,q.i)<WALL+2)continue;const b=new THREE.Group(),roof=new THREE.Mesh(new THREE.BoxGeometry(4,.3,9),std({color:k%2?0x1b4fa8:0xffd000,roughness:.6}));roof.position.y=3.4;b.add(roof);for(const [x,z] of [[-1.8,-4],[1.8,-4],[-1.8,4],[1.8,4]]){const p=new THREE.Mesh(new THREE.BoxGeometry(.15,3.4,.15),std({color:0x333a44}));p.position.set(x,1.7,z);b.add(p);}b.position.copy(q.p);b.rotation.y=q.h;scene.add(b);}
 // start line + gantry with lights
 const chk=tex(256,32,(g)=>{for(let x=0;x<16;x++)for(let y=0;y<2;y++){g.fillStyle=(x+y)%2?'#111':'#eee';g.fillRect(x*16,y*16,16,16);}});
 const q0=at(0);const line=new THREE.Mesh(new THREE.PlaneGeometry(HW*2,2),std({map:chk}));line.rotation.set(-Math.PI/2,0,q0.h);line.position.set(q0.p.x,0.02,q0.p.z);scene.add(line);
 const gan=new THREE.Group(),dark=std({color:0x1b1e24,metalness:0.6,roughness:0.4});
 for(const x of [-HW-2,HW+2]){const c=new THREE.Mesh(new THREE.BoxGeometry(.6,8,.6),dark);c.position.set(x,4,0);gan.add(c);}
 const beam=new THREE.Mesh(new THREE.BoxGeometry(HW*2+5,1.6,.8),dark);beam.position.y=7.6;gan.add(beam);
 const lamps=[];for(let i=0;i<5;i++){const m=new THREE.MeshStandardMaterial({color:0x220000,emissive:0xff0000,emissiveIntensity:0});const l=new THREE.Mesh(new THREE.SphereGeometry(.38,16,12),m);l.position.set((i-2)*1.3,6.5,-0.3);gan.add(l);const l2=l.clone();l2.position.y=5.7;gan.add(l2);lamps.push(m);}
 gan.add(new THREE.Mesh(new THREE.BoxGeometry(6.6,1.9,.3),dark).translateY(6.1));
 {const t=tex(1024,96,g=>{g.fillStyle='#0b0c12';g.fillRect(0,0,1024,96);g.fillStyle='#e10600';g.font='italic 900 54px Arial';g.textBaseline='middle';g.fillText('SPEED F1',60,48);g.fillStyle='#fff';g.fillText('DRIVE THE LIMIT',480,48);g.fillStyle='#e10600';g.fillRect(0,88,1024,8);});
  const sm=new THREE.MeshBasicMaterial({map:t}),sg=new THREE.PlaneGeometry(HW*2+4.6,1.5);for(const s of [1,-1]){const p=new THREE.Mesh(sg,sm);p.position.set(0,7.6,s*.42);p.rotation.y=s<0?Math.PI:0;gan.add(p);}}
 gan.position.copy(q0.p);gan.rotation.y=q0.h;scene.add(gan);
 // braking boards 150/100/50 before tight corners
 let last=-999;for(let i=0;i<N;i++){if(Math.abs(curv[i])>0.013&&i-last>90){last=i;const side=curv[i]>0?-1:1;for(const m of [150,100,50]){const q=at(i*DS-m,side*(HW+3));
    const b=new THREE.Mesh(new THREE.PlaneGeometry(1.8,1.2),std({map:tex(96,64,g=>{g.fillStyle='#fff';g.fillRect(0,0,96,64);g.fillStyle='#111';g.font='900 44px Arial';g.textAlign='center';g.fillText(m,48,48);})}));
    b.position.set(q.p.x,1.2,q.p.z);b.rotation.y=q.h+Math.PI;scene.add(b);}}else if(Math.abs(curv[i])>0.013)last=i;}
 // pennant flags along the barriers: something whipping past
 if(!indoor){const spots=[];for(let i=0;i<N;i+=14){const side=(i/14)%2?1:-1,q=at(i*DS,side*(WALL+1.4));if(minDist(q.p.x,q.p.z,i)>WALL+.8)spots.push(q);}
  const pole=new THREE.CylinderGeometry(.06,.08,5,5);pole.translate(0,2.5,0);const flag=new THREE.PlaneGeometry(.9,2.6,1,1);flag.translate(.5,3.6,0);
  const pi=new THREE.InstancedMesh(pole,std({color:0xc9ced8,metalness:.6,roughness:.4}),spots.length),fi=new THREE.InstancedMesh(flag,new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}),spots.length),o=new THREE.Object3D(),c=new THREE.Color(),cols=night?[0xff2b45,0x2f8bff,0xffd21f,0xffffff]:[0xd1101f,0x0b4fc4,0xf2b200,0xe9e9e9];
  spots.forEach((q,i)=>{o.position.copy(q.p);o.rotation.y=q.h+Math.PI/2;o.updateMatrix();pi.setMatrixAt(i,o.matrix);fi.setMatrixAt(i,o.matrix);fi.setColorAt(i,c.setHex(cols[i%4]).multiplyScalar(night?1.6:1));});scene.add(pi,fi);}
 // trees, instanced
 const trunk=new THREE.CylinderGeometry(.25,.35,2.4,6);trunk.translate(0,1.2,0);
 const crown=mergeGeometries([[2.6,3,2.8],[2.2,2.8,4.1],[1.7,2.5,5.4],[1.1,2.2,6.7]].map(([r,h,y])=>{const c=new THREE.ConeGeometry(r,h,7);c.translate(0,y,0);return c;}));
 const shade=(g,y0,y1)=>{const p=g.attributes.position,a=[];for(let i=0;i<p.count;i++){const k=.45+.85*THREE.MathUtils.clamp((p.getY(i)-y0)/(y1-y0),0,1);a.push(k,k,k*.92);}g.setAttribute('color',new THREE.Float32BufferAttribute(a,3));return g;};shade(crown,1.5,7.8);
 const spots=[];for(let n=0;n<6000&&spots.length<1400;n++){const x=-1200+rnd()*2400,z=-350+rnd()*1450,d=minDist(x,z);if(d>WALL+27&&d<260&&!(track===10&&z<-WALL-30))spots.push([x,z]);}
 const ti=new THREE.InstancedMesh(trunk,std({color:0x5b3d24}),spots.length),ci=new THREE.InstancedMesh(crown,std({color:0xffffff,roughness:0.9,flatShading:true,vertexColors:true}),spots.length);
 const o=new THREE.Object3D(),c=new THREE.Color();spots.forEach(([x,z],i)=>{o.position.set(x,0,z);o.scale.setScalar(.7+rnd()*1.1);o.rotation.y=rnd()*6;o.updateMatrix();ti.setMatrixAt(i,o.matrix);ci.setMatrixAt(i,o.matrix);ci.setColorAt(i,track===9?c.setHSL(.55,.3,.55+rnd()*.3):c.setHSL(.29+rnd()*.08,.55,.17+rnd()*.11));});
 if(!indoor&&track!==4&&track!==5){
  const ball=mergeGeometries([[2.3,0,4.2,0],[1.7,1.6,3.7,.5],[1.6,-1.5,3.9,-.4],[1.5,.2,5.9,-.3]].map(([r,x,y,z])=>{const b=new THREE.IcosahedronGeometry(r,0);b.translate(x,y,z);return b;}));shade(ball,2,7);const n_=Math.ceil(spots.length/3),bi=new THREE.InstancedMesh(ball,std({color:0xffffff,roughness:.95,flatShading:true,vertexColors:true}),n_),m4=new THREE.Matrix4(),zero=new THREE.Matrix4().makeScale(0,0,0);
  for(let i=0;i<n_;i++){ci.getMatrixAt(i*3,m4);bi.setMatrixAt(i,m4);ci.setMatrixAt(i*3,zero);bi.setColorAt(i,track===9?c.setHSL(.55,.25,.65+rnd()*.2):c.setHSL(rnd()<.08?.07+rnd()*.05:.21+rnd()*.12,.62,.22+rnd()*.13));}
  scene.add(ti,ci,bi);}
 // sponsor arches across the track
 [['KRONOS','#b3121d',.27],['HALCYON','#0b2a6b',.63]].forEach(([name,col,f])=>{const q=at(LEN*f);if(minDist(q.p.x,q.p.z,q.i)<WALL+4)return;const a=new THREE.Group(),dk=std({color:0x1b1e24,metalness:.6,roughness:.4});
  for(const x of [-HW-4,HW+4]){const p_=new THREE.Mesh(new THREE.BoxGeometry(.8,10,.8),dk);p_.position.set(x,5,0);a.add(p_);}
  const bt=tex(1024,96,(g,w,h)=>{g.fillStyle=col;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='italic 900 60px Arial';g.textAlign='center';g.textBaseline='middle';for(let k=0;k<2;k++)g.fillText(name,256+k*512,h/2+3);});
  const beam=new THREE.Mesh(new THREE.BoxGeometry(HW*2+9,2,.7),[dk,dk,dk,dk,std({map:bt,roughness:.6}),std({map:bt,roughness:.6})]);beam.position.y=9.6;a.add(beam);a.position.copy(q.p);a.rotation.y=q.h;scene.add(a);});
 if(track===5){ // cacti
  const cg=mergeGeometries([[.45,5,0,2.5],[.28,1.9,1,3.4],[.28,1.6,-1,2.8]].map(([r_,h,x,y])=>{const c_=new THREE.CylinderGeometry(r_,r_,h,7);c_.translate(x,y,0);return c_;}).concat([[1,0,.5,2.5],[1,0,-.5,2]].map(([,,x,y])=>{const c_=new THREE.BoxGeometry(1,.4,.4);c_.translate(x,y,0);return c_;})));
  const n_=spots.length>>2,cm=new THREE.InstancedMesh(cg,std({color:0x3f7a3a,roughness:1}),n_);for(let i=0;i<n_;i++){const [x,z]=spots[i*4];o.position.set(x,0,z);o.scale.setScalar(.6+rnd());o.rotation.y=rnd()*6;o.updateMatrix();cm.setMatrixAt(i,o.matrix);}scene.add(cm);}
 if(track===4){ // city blocks with lit windows
  const win=tex(64,128,(g,wd,h)=>{g.fillStyle='#1a2233';g.fillRect(0,0,wd,h);for(let y=4;y<h;y+=8)for(let x=4;x<wd;x+=10){g.fillStyle=rnd()<.55?['#ffd58a','#bfe3ff','#fff2c4'][(rnd()*3)|0]:'#2c3a52';g.fillRect(x,y,6,4);}});
  const bg_=new THREE.BoxGeometry(1,1,1);bg_.translate(0,.5,0);const bm=new THREE.InstancedMesh(bg_,new THREE.MeshStandardMaterial({map:win,emissive:0xffffff,emissiveMap:win,emissiveIntensity:night?2.2:.12,roughness:.35,metalness:.4}),420);let n_=0;
  for(let i=0;i<9000&&n_<420;i++){const x=-1100+rnd()*2200,z=-400+rnd()*1500,d=minDist(x,z);if(d<WALL+42||d>330)continue;const h=18+rnd()**2*120;o.position.set(x,0,z);o.rotation.y=0;o.scale.set(16+rnd()*18,h,16+rnd()*18);o.updateMatrix();bm.setMatrixAt(n_++,o.matrix);}bm.count=n_;scene.add(bm);}
  if(track===10){ // the sea, with sails
  let lo=1e9;for(const p of pts)lo=Math.min(lo,p.z);const sea=mesh(new THREE.PlaneGeometry(5000,1600),std({color:0x0b6fa8,roughness:.12,metalness:.55}));sea.rotation.x=-Math.PI/2;sea.position.set(0,-.02,lo-WALL-40-800);scene.add(sea);
  const sg=new THREE.ConeGeometry(4,14,3);sg.translate(0,8,0);const sm=new THREE.InstancedMesh(sg,std({color:0xffffff}),30);for(let i=0;i<30;i++){o.position.set(-900+rnd()*1800,0,lo-WALL-90-rnd()*500);o.scale.setScalar(.7+rnd());o.rotation.y=rnd()*6;o.updateMatrix();sm.setMatrixAt(i,o.matrix);}scene.add(sm);}
 if(!indoor&&track!==4&&track!==10){const mt=mountains(weather!==1&&track!==5);if(track===5)mt.material.color.setRGB(2.2,1.05,.7);scene.add(mt);}
 // grass tufts along the verge
 if(!indoor&&(track<4||track===8)){const blade=new THREE.ConeGeometry(.07,.34,3);blade.translate(0,.17,0);const tuft=mergeGeometries([[0,0,0],[.14,.05,.3],[-.12,.08,-.25],[.03,-.13,.2]].map(([x,z,t])=>{const b=blade.clone();b.rotateZ(t);b.translate(x,0,z);return b;}));
  const list=[];for(let i=0;i<N;i++)for(let k=0;k<6;k++){const side=rnd()<.5?1:-1,d=side*(HW+7.3+rnd()*(WALL-HW-7.5)),q=at((i+rnd())*DS,d);if(minDist(q.p.x,q.p.z,i)>WALL)list.push(q.p);}
  const im=new THREE.InstancedMesh(tuft,std({color:0xffffff,roughness:1}),list.length),o=new THREE.Object3D(),c=new THREE.Color();
  list.forEach((p,i)=>{o.position.copy(p);o.scale.setScalar(.6+rnd()*.9);o.rotation.y=rnd()*6;o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.setHSL(.24+rnd()*.07,.55,.2+rnd()*.13));});im.receiveShadow=true;im.userData.crowd=list.length;scene.add(im);}
 // landmarks: ferris wheel and hot-air balloons
 if(!indoor){let x=0,z=0;for(const p of pts){x=Math.max(x,p.x);z=Math.max(z,p.z);}const fw=new THREE.Group(),white=std({color:0xdfe6ee,metalness:.6,roughness:.3});
  fw.add(new THREE.Mesh(new THREE.TorusGeometry(48,1,8,72),white),new THREE.Mesh(new THREE.TorusGeometry(40,.5,6,72),white));
  for(let k=0;k<24;k++){const a=k/24*Math.PI*2,sp=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,96,5),white);sp.rotation.z=a;if(k<12)fw.add(sp);
   const cab=new THREE.Mesh(new THREE.SphereGeometry(2.6,10,8),new THREE.MeshStandardMaterial({color:new THREE.Color().setHSL(k/24,.8,.5),emissive:new THREE.Color().setHSL(k/24,.9,.5),emissiveIntensity:night?12:0}));cab.position.set(Math.cos(a)*48,Math.sin(a)*48,0);fw.add(cab);}
  fw.position.set(x*.3,52,z+75);fw.rotation.y=.35;scene.add(fw);
  if(!wet)[[-500,150,700,0xd6001c],[650,190,520,0x0a62d0],[250,230,-320,0xffb000]].forEach(([bx,by,bz,col])=>{const b=new THREE.Group(),bt=tex(256,128,(g,w,h)=>{g.fillStyle='#'+col.toString(16).padStart(6,'0');g.fillRect(0,0,w,h);g.fillStyle='#f6f2e8';for(let i=0;i<8;i++)g.fillRect(i*32,0,14,h);g.fillStyle='#151922';g.fillRect(0,62,w,9);});
   const prof=[[5,-27],[11,-21],[18,-12],[22,0],[21,9],[16,18],[9,23.5],[0,25.5]].map(p=>new THREE.Vector2(...p)),e=new THREE.Mesh(new THREE.LatheGeometry(prof,32),std({map:bt,roughness:.55,side:THREE.DoubleSide}));
   for(const sx of [-1,1])for(const sz of [-1,1]){const rope=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,9,4),std({color:0x222222}));rope.position.set(sx*3,-29.5,sz*3);b.add(rope);}
   const k=new THREE.Mesh(new THREE.BoxGeometry(6,5,6),std({color:0x6b4a2b}));k.position.y=-34;b.add(e,k);b.position.set(bx,by,bz);scene.add(b);});}
 if(indoor||track===8){ // bowl around the circuit
  let ax=1e9,bx=-1e9,az=1e9,bz=-1e9;for(const p of pts){ax=Math.min(ax,p.x);bx=Math.max(bx,p.x);az=Math.min(az,p.z);bz=Math.max(bz,p.z);}
  const cx=(ax+bx)/2,cz=(az+bz)/2;let R=0;for(const p of pts)R=Math.max(R,Math.hypot(p.x-cx,p.z-cz));R+=80;
  const crowd=tex(256,128,(g,wd,h)=>{g.fillStyle='#232936';g.fillRect(0,0,wd,h);for(let y=3;y<h;y+=8)for(let x=1;x<wd;x+=5){g.fillStyle=['#e33','#36c','#fc0','#eee','#2a8','#f70','#c3c','#444'][(rnd()*8)|0];g.fillRect(x,y,3,5);}},60,2);
  const ring=(r0,r1,y0,y1,m)=>{const g_=new THREE.CylinderGeometry(r1,r0,y1-y0,96,1,true);const me_=new THREE.Mesh(g_,m);me_.position.set(cx,(y0+y1)/2,cz);scene.add(me_);};
  const cm=new THREE.MeshLambertMaterial({map:crowd,side:THREE.DoubleSide}),wall=std({color:neon?0x191338:0x6b7381,roughness:.8});
  ring(R,R,0,6,wall);ring(R,R+28,6,24,cm);ring(R+28,R+28,24,30,wall);ring(R+28,R+55,30,48,cm);
  const glow=(c_,k)=>new THREE.MeshStandardMaterial({color:0,emissive:c_,emissiveIntensity:k,fog:false});
  if(indoor){const H=95,dome=new THREE.Mesh(new THREE.SphereGeometry(1,64,20,0,Math.PI*2,0,Math.PI/2),std({color:neon?0x0d0a22:0x454d5c,emissive:neon?0x120a2e:0x2a3245,roughness:1,side:THREE.BackSide,fog:false}));dome.scale.set(R+55,H-48,R+55);dome.position.set(cx,48,cz);scene.add(dome);
   const ribs=[];for(let k=0;k<20;k++){const a=k/20*Math.PI*2,c_=[];for(let j=0;j<=16;j++){const e=j/16*Math.PI/2;c_.push(new THREE.Vector3(cx+Math.cos(a)*Math.cos(e)*(R+53),48+Math.sin(e)*(H-49),cz+Math.sin(a)*Math.cos(e)*(R+53)));}ribs.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c_),32,.7,5));}
   scene.add(new THREE.Mesh(mergeGeometries(ribs),neon?glow(0x7a3cff,4):std({color:0xaab3c2,metalness:.7,roughness:.4})));
   const lamps_=[];for(let x=ax-20;x<=bx+20;x+=70)for(let z=az-20;z<=bz+20;z+=70){const k=Math.hypot(x-cx,z-cz)/(R+55);if(k>.95)continue;const b_=new THREE.BoxGeometry(10,.8,3);b_.translate(x,46+Math.sqrt(1-k*k)*(H-52),z);lamps_.push(b_);}
   scene.add(new THREE.Mesh(mergeGeometries(lamps_),glow(neon?0xff3df0:0xfff4dc,neon?9:14)));}
  if(neon)for(const [side,col] of [[1,0x00f0ff],[-1,0xff2bd6]]){const seg=[];for(let i=0;i<N;i+=4){const a=at(i*DS,side*(WALL+.45)),b=at((i+4)*DS,side*(WALL+.45));if(minDist(a.p.x,a.p.z,i)<WALL-.5)continue;const L=a.p.distanceTo(b.p),g_=new THREE.BoxGeometry(.12,.18,L);g_.rotateY(Math.atan2(b.p.x-a.p.x,b.p.z-a.p.z));g_.translate((a.p.x+b.p.x)/2,1.35,(a.p.z+b.p.z)/2);seg.push(g_);}scene.add(new THREE.Mesh(mergeGeometries(seg),glow(col,7)));}
  for(const [y,rr_] of [[6,R-.3],[30,R+27.6]]){const led=new THREE.Mesh(new THREE.TorusGeometry(rr_,.5,6,160),glow(neon?0x00f0ff:0x2a7bff,neon?6:2.5));led.rotation.x=Math.PI/2;led.position.set(cx,y,cz);scene.add(led);}
 }
 if(night){ // floodlight poles
  {const sp=[];for(let i=0;i<700;i++){const a=rnd()*Math.PI*2,h=.08+rnd()*.9,r=Math.sqrt(1-h*h)*4500;sp.push(Math.cos(a)*r,h*4500,Math.sin(a)*r);}const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));
   scene.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0x9fb0d0,size:1,sizeAttenuation:false,fog:false,transparent:true,opacity:.75})));}
  const pole=[],bulb=[];for(let i=0;i<N;i+=40){const side=(i/40)%2?1:-1,q=at(i*DS,side*(WALL+2.5));if(minDist(q.p.x,q.p.z,i)<WALL+2)continue;
   const p=new THREE.CylinderGeometry(.15,.2,14,6);p.translate(q.p.x,7,q.p.z);pole.push(p);const b=new THREE.BoxGeometry(2.2,.7,.5);b.rotateY(q.h+Math.PI/2);b.translate(q.p.x,14,q.p.z);bulb.push(b);}
  const glow=tex(128,128,(g)=>{const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(190,215,255,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);});
  const pools=[];for(let i=0;i<N;i+=40){const q=at(i*DS,((i/40)%2?1:-1)*3);const p=new THREE.PlaneGeometry(30,30);p.rotateX(-Math.PI/2);p.translate(q.p.x,.04,q.p.z);pools.push(p);}
  scene.add(new THREE.Mesh(mergeGeometries(pools),new THREE.MeshBasicMaterial({map:glow,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false})));
  scene.add(mesh(mergeGeometries(pole),std({color:0x333a44})),mesh(mergeGeometries(bulb),new THREE.MeshStandardMaterial({color:0x000000,emissive:0xeaf2ff,emissiveIntensity:30}),false));}
 const details=buildDetails(scene,night);
 const gfx=buildGfx(scene,ribbon,{night,wet,indoor,neon,weather,track,rnd,stands:standM});const du=details.update.bind(details);details.update=(t,st)=>{du(t,st);gfx(t);};
 chunk(scene);
 const dispose=()=>{root.remove(scene);env.dispose();scene.traverse(o=>{o.geometry?.dispose();for(const m of [].concat(o.material??[])){m.map?.dispose();m.dispose();}});};
 const flashSpots=fans.slice(0,1500).map(f=>new THREE.Vector3().setFromMatrixPosition(f.m));
 return {sun,dl,lamps,wet,night,indoor,dispose,details,flashSpots};
}
