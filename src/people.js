import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const uTime={value:0};
let seed=99;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const SKIN=[0xf1c9a5,0xd9a67e,0xb07b52,0x8d5a3b,0xffdbc4],SHIRT=[0xe63946,0x1d70d6,0xffc300,0xf4f4f4,0x2a9d60,0xff7b00,0x9b4dca,0x222831,0x00b4d8],PANTS=[0x1f2430,0x33415c,0x5b4636,0x6b7280];
const pick=a=>a[(rnd()*a.length)|0];
const box=(w,h,d,x,y,z,rz=0)=>{const g=new THREE.BoxGeometry(w,h,d);g.rotateZ(rz);g.translate(x,y,z);return g;};
const ball=(r,x,y,z)=>{const g=new THREE.SphereGeometry(r,6,4).toNonIndexed();g.translate(x,y,z);return g;};
// person facing +z, feet at y=0, about 1.75 m
const parts=()=>({
 shirt:mergeGeometries([box(.42,.6,.24,0,1.15,0),box(.11,.55,.13,.29,1.15,0,.12),box(.11,.55,.13,-.29,1.15,0,-.12)]),
 pants:mergeGeometries([box(.16,.85,.18,.11,.43,0),box(.16,.85,.18,-.11,.43,0)]),
 skin:mergeGeometries([ball(.155,0,1.64,0),box(.09,.1,.09,.33,.84,0).toNonIndexed(),box(.09,.1,.09,-.33,.84,0).toNonIndexed()]),
 cheer:mergeGeometries([box(.42,.6,.24,0,1.15,0),box(.11,.55,.13,.31,1.6,0,-.45),box(.11,.55,.13,-.31,1.6,0,.45)])});
function bounce(m,amp){m.onBeforeCompile=s=>{s.uniforms.uTime=uTime;s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>',
 `#include <begin_vertex>\n transformed.y+=max(0.,sin(uTime*5.+instanceMatrix[3][0]*1.9+instanceMatrix[3][2]*2.3))*${amp.toFixed(2)};`);};m.customProgramCacheKey=()=>'b'+amp;return m;}
// spots: {m: Matrix4, shirt?, pants?, cheer?}
export function people(parent,spots,{amp=0,shadow=false}={}){const P=parts(),c=new THREE.Color(),out=[];
 const make=(geo,list,color)=>{if(!list.length)return;const mat=new THREE.MeshLambertMaterial({color:0xffffff});if(amp)bounce(mat,amp);
  const im=new THREE.InstancedMesh(geo,mat,list.length);list.forEach((s,i)=>{im.setMatrixAt(i,s.m);im.setColorAt(i,c.setHex(color(s)));});im.castShadow=shadow;im.computeBoundingSphere();parent.add(im);out.push(im);};
 for(const s of spots){s.shirt??=pick(SHIRT);s.pants??=pick(PANTS);s.skin=pick(SKIN);}
 make(P.shirt,spots.filter(s=>!s.cheer),s=>s.shirt);make(P.cheer,spots.filter(s=>s.cheer),s=>s.shirt);make(P.pants,spots,s=>s.pants);make(P.skin,spots,s=>s.skin);return out;}
export const place=(x,y,z,ry,s=1)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),ry),new THREE.Vector3(s,s,s));

function flagTex(kind){const c=document.createElement('canvas');c.width=96;c.height=64;const g=c.getContext('2d');
 if(kind==='chk'){for(let x=0;x<6;x++)for(let y=0;y<4;y++){g.fillStyle=(x+y)%2?'#111':'#fff';g.fillRect(x*16,y*16,16,16);}}
 else{g.fillStyle=kind;g.fillRect(0,0,96,64);g.fillStyle='rgba(255,255,255,.85)';g.fillRect(0,26,96,12);}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
// cloth that ripples; the pole edge stays still
export function flagMaterial(kind){const m=new THREE.MeshLambertMaterial({map:flagTex(kind),side:THREE.DoubleSide});
 m.onBeforeCompile=s=>{s.uniforms.uTime=uTime;s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>',
  '#include <begin_vertex>\n transformed.z+=sin(position.x*4.-uTime*11.+modelMatrix[3][0])*.16*position.x;');};m.customProgramCacheKey=()=>'flag';return m;}
export function flagGeo(w,h){const g=new THREE.PlaneGeometry(w,h,14,6);g.translate(w/2,0,0);return g;}
// a marshal holding a big flag
export function waver(parent,x,y,z,ry,kind,scale=1){const root=new THREE.Group();root.position.set(x,y,z);root.rotation.y=ry;root.scale.setScalar(scale);parent.add(root);
 people(root,[{m:new THREE.Matrix4(),shirt:0xff6a00,pants:0x1f2430}],{shadow:true});
 const arm=new THREE.Group();arm.position.set(.3,1.35,.1);root.add(arm);
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,1.9,6),new THREE.MeshLambertMaterial({color:0xcccccc}));pole.position.y=.8;arm.add(pole);
 const flag=new THREE.Mesh(flagGeo(1.5,.95),flagMaterial(kind));flag.position.y=1.3;arm.add(flag);
 return {arm,phase:rnd()*6};}
