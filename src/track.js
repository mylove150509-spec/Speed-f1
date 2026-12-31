import * as THREE from 'three';
export const N = 1600, HW = 7.5, WALL = 17;
const TRACKS=[
 [[-300,0],[0,0],[330,0],[455,35],[475,115],[415,172],[300,182],[228,240],[262,325],[385,362],[425,445],[335,505],[110,482],[-80,405],[-205,425],[-355,488],[-478,405],[-432,305],[-305,270],[-285,185],[-420,135],[-482,62],[-420,6]],
 // high speed: long straights and fast sweepers
 [[-300,0],[0,0],[420,0],[580,60],[620,190],[540,290],[320,320],[180,290],[40,330],[-60,440],[-240,500],[-460,470],[-580,340],[-600,160],[-500,30]],
 // technical: hairpins
 [[-300,0],[0,0],[250,0],[330,45],[300,115],[180,120],[60,135],[40,210],[120,250],[300,235],[390,290],[370,380],[260,400],[130,345],[20,360],[-20,450],[-140,470],[-210,390],[-160,300],[-200,210],[-320,220],[-400,330],[-500,300],[-490,170],[-420,120],[-470,50],[-400,5]],
 // oval speedway
 [[-300,0],[0,0],[300,0],[450,40],[530,160],[450,285],[300,325],[0,325],[-300,325],[-450,285],[-530,160],[-450,40]],
 // street circuit: right-angle corners
 [[-300,0],[0,0],[280,0],[345,25],[360,90],[360,200],[385,250],[470,265],[500,320],[500,420],[450,470],[330,475],[150,475],[100,440],[95,330],[60,300],[-120,300],[-160,340],[-165,440],[-220,475],[-400,475],[-460,430],[-465,300],[-465,100],[-430,20]],
 // desert: flowing S bends
 [[-300,0],[0,0],[280,0],[420,50],[440,150],[340,210],[350,300],[470,370],[450,470],[320,500],[200,420],[80,400],[-40,480],[-180,500],[-280,420],[-250,320],[-340,240],[-500,260],[-590,180],[-560,60],[-440,0]],
 // indoor dome: compact and twisty
 [[-200,0],[0,0],[190,0],[275,45],[280,130],[220,180],[110,170],[40,215],[60,290],[170,300],[235,350],[190,420],[60,430],[-90,400],[-130,320],[-90,240],[-140,180],[-250,200],[-320,150],[-320,50],[-270,8]],
 // indoor neon arena
 [[-200,0],[0,0],[200,0],[290,55],[300,160],[240,240],[260,330],[200,400],[90,390],[30,300],[-40,270],[-110,320],[-160,400],[-270,390],[-320,300],[-280,200],[-320,110],[-285,30]],
 // mega stadium
 [[-300,0],[0,0],[320,0],[440,45],[470,150],[420,240],[300,260],[220,330],[240,420],[180,480],[20,490],[-120,440],[-240,470],[-380,460],[-470,370],[-440,270],[-500,170],[-470,60],[-400,8]],
 // snow valley: long climb, tight return
 [[-300,0],[0,0],[300,0],[430,60],[420,180],[300,230],[310,330],[430,390],[380,500],[220,500],[120,400],[0,350],[-130,400],[-200,500],[-360,500],[-440,400],[-360,300],[-250,240],[-300,150],[-450,130],[-460,30]],
 // coast: one huge seaside straight
 [[-300,0],[0,0],[450,0],[600,50],[610,170],[500,240],[350,220],[220,290],[90,240],[-60,300],[-200,250],[-330,330],[-500,300],[-570,180],[-520,50]]];
export const TRACK_NAMES=['클래식','하이스피드','테크니컬','오벌 스타디움','시티 스트리트','데저트','실내 돔','네온 아레나','메가 스타디움','설원 밸리','해안 서킷'];
export let LEN, DS, PIT2;
export const pts=[], tan=[], nor=[], curv=[], vmax=[];
export const wrap=i=>((i%N)+N)%N;
export const latG = v=>Math.min(46,19+0.0042*v*v);
export const VTOP = 95;
export function setTrack(id){
for(const x of [pts,tan,nor,curv,vmax])x.length=0;
const curve=new THREE.CatmullRomCurve3(TRACKS[id].map(p=>new THREE.Vector3(p[0]*1.45,0,p[1]*1.45)),true,'centripetal');
LEN=curve.getLength();DS=LEN/N;
for(let i=0;i<N;i++){const u=i/N;const p=curve.getPointAt(u),t=curve.getTangentAt(u).normalize();pts.push(p);tan.push(t);nor.push(new THREE.Vector3(-t.z,0,t.x));}
for(let i=0;i<N;i++){const a=tan[wrap(i-3)],b=tan[wrap(i+3)];curv.push(Math.atan2(a.x*b.z-a.z*b.x,a.x*b.x+a.z*b.z)/(6*DS));}
for(let i=0;i<N;i++){const k=Math.abs(curv[i]);let v=VTOP;for(let n=0;n<6;n++){v=Math.min(VTOP,Math.sqrt(latG(v)*0.9/Math.max(k,1e-5)));}vmax.push(v);}
{let best=1e9;for(let i=(N*.4)|0;i<N*.66;i+=8){let sum=0;for(let k=-70;k<=50;k+=4)sum+=Math.abs(curv[wrap(i+k)]);if(sum<best){best=sum;PIT2=i*DS;}}}
for(let r=0;r<2;r++)for(let i=N-1;i>=0;i--){const nx=vmax[(i+1)%N];vmax[i]=Math.min(vmax[i],Math.sqrt(nx*nx+2*27*DS));}
}
setTrack(0);
export function at(s,d=0){const i=wrap(Math.floor(s/DS)),f=s/DS-Math.floor(s/DS),j=wrap(i+1);
 const p=pts[i].clone().lerp(pts[j],f),n=nor[i].clone().lerp(nor[j],f).normalize(),t=tan[i].clone().lerp(tan[j],f).normalize();
 p.addScaledVector(n,d);return {p,t,n,h:Math.atan2(t.x,t.z),i};}
// nearest index; hint keeps lookup local so cars cannot jump between sections
export function nearest(x,z,hint){let best=hint,bd=1e18;const r=hint<0?N/2:25;const h=hint<0?0:hint;
 for(let k=-r;k<=r;k++){const i=wrap(h+k),dx=x-pts[i].x,dz=z-pts[i].z,d=dx*dx+dz*dz;if(d<bd){bd=d;best=i;}}return best;}
export function minDist(x,z,skip){let m=1e18;for(let i=0;i<N;i+=3){if(skip!==undefined){const g=Math.abs(i-skip);if(Math.min(g,N-g)<45)continue;}const dx=x-pts[i].x,dz=z-pts[i].z;m=Math.min(m,dx*dx+dz*dz);}return Math.sqrt(m);}
