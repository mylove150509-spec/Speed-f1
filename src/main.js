import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {makeExtra} from './extra.js';
import {makeSurvival} from './survival.js';
import {makePads} from './pads.js';
import {makePhoto} from './photo.js';
import {brag} from './brag.js';
import {makeCoach} from './coach.js';
import {makeRealism} from './realism.js';
import {makeTrail} from './trail.js';
import {awards} from './awards.js';
import {makeLevel} from './level.js';
import {makeDaily} from './daily.js';
import {makeDuel} from './duel.js';
import {readDare,dareLink,sendDare} from './dare.js';
const daily=makeDaily(),level=makeLevel(()=>`📅 오늘의 도전 ${daily.done}/3 ▶`);let dare=null;
import {makeMission} from './mission.js';
import {makeFun} from './fun.js';
import {pad,makePad} from './pad.js';
import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {PIT2,N,HW,WALL,LEN,DS,pts,curv,vmax,latG,VTOP,at,nearest,wrap,setTrack,TRACK_NAMES} from './track.js';
import {buildWorld,WEATHER_NAMES} from './world.js';
import {makeCar} from './car.js';
import {audio} from './audio.js';
import {intro} from './intro.js';
import {makeRecorder,makeGhost} from './replay.js';
import {makeCrew} from './pit.js';
import {makeSafety,SC_SPEED} from './safety.js';
import {makeItems,ITEMS} from './items.js';
import {makeCockpit} from './cockpit.js';
import {WHEELS,wheelSvg} from './wheels.js';
import {makeTv} from './tv.js';
import {makeStorm} from './storm.js';
import {makeDrama} from './drama.js';
import {makeShowroom} from './showroom.js';
import {makeFeel} from './feel.js';
import {makeDamage} from './damage.js';
import {garage,CARS,PRIZE,decorate,COSTS,PARTS,PAINTS} from './garage.js';
import {champ,podium,ROUNDS} from './champ.js';

const $=id=>document.getElementById(id);
const LAPS=3;
const renderer=new THREE.WebGLRenderer({antialias:matchMedia('(pointer:coarse)').matches,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;
document.body.prepend(renderer.domElement);
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(65,1,0.3,12000);
const DIFF=[['쉬움',0.91],['보통',0.985],['어려움',1.025]];
const cfg={track:0,weather:0,diff:1};try{Object.assign(cfg,JSON.parse(localStorage.getItem('apexcfg')||'{}'));}catch(e){}
cfg.champ=cfg.ta=cfg.surv=cfg.duel=0;cfg.cam??=2;cfg.steer??=1;if(!cfg.wheelv){cfg.steer=1;cfg.wheelv=1;}cfg.ta??=0;cfg.sa??=1;cfg.ag??=0;if(cfg.wheelv!==2){cfg.steer=0;cfg.wheelv=2;}cfg.dmg??=0;const DMG=[['현실',1],['약하게',.45],['끔',0]];cfg.tyre??=1;cfg.radio??=1;const TYRE=[['소프트',1.045,1.6],['미디엄',1,1],['하드',.97,.55]];const RT=11,RW=4;const single={track:cfg.tsel??RT,weather:cfg.wsel??RW};
const rnd_=(n,not)=>{let v;do v=Math.random()*n|0;while(n>1&&v===not);return v;};
// picks the circuit and weather for the next race; random choices change only when a new race is rolled
function applyMode(roll){let t=single.track,w=single.weather;if(cfg.champ){const r=ROUNDS[Math.min(champ.round,ROUNDS.length-1)];t=r[0];if(w!==RW)w=r[1];}
 cfg.track=t<RT?t:roll?rnd_(RT,cfg.track):cfg.track;cfg.weather=w<RW?w:roll?rnd_(RW,cfg.weather):cfg.weather;}
applyMode(true);
setTrack(cfg.track);let world=buildWorld(scene,renderer,cfg.weather,cfg.track);
const tv=makeTv(scene);const storm=makeStorm(scene,renderer,{thunder:()=>audio.thunder()});tv.place(world.indoor,world.wet||cfg.weather===2);
function rebuild(){storm.reset(world,false);world.dispose();setTrack(cfg.track);world=buildWorld(scene,renderer,cfg.weather,cfg.track);world.dl.castShadow=!!quality;real.track();thin();initMap();tv.place(world.indoor,world.wet||cfg.weather===2);reset();}
const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4});
const composer=new EffectComposer(renderer,rt);const renderPass=new RenderPass(scene,camera);composer.addPass(renderPass);
function glowTex(n,inner,ring){const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),gr=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);gr.addColorStop(0,ring?'rgba(0,0,0,0)':inner);if(ring){gr.addColorStop(.75,'rgba(0,0,0,0)');gr.addColorStop(.9,inner);}else gr.addColorStop(.25,'rgba(255,220,170,.25)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,n,n);return new THREE.CanvasTexture(c);}
const bloom=new UnrealBloomPass(new THREE.Vector2(512,512),0.14,0.3,9);composer.addPass(bloom);composer.addPass(new OutputPass());
const fx=new ShaderPass({uniforms:{tDiffuse:{value:null},speed:{value:0}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D tDiffuse;uniform float speed;varying vec2 v;void main(){vec2 d=v-vec2(.5,.52);float r=dot(d,d);
 vec2 s=d*speed*smoothstep(.05,.45,r)*.035;vec3 c=vec3(0.);for(int i=0;i<8;i++)c+=texture2D(tDiffuse,v-s*float(i)/7.).rgb;c/=8.;
 vec2 px=vec2(dFdx(v.x),dFdy(v.y));c+=(c*4.-texture2D(tDiffuse,v+vec2(px.x,0.)).rgb-texture2D(tDiffuse,v-vec2(px.x,0.)).rgb-texture2D(tDiffuse,v+vec2(0.,px.y)).rgb-texture2D(tDiffuse,v-vec2(0.,px.y)).rgb)*.13*(1.-min(1.,speed*3.));c=max(c,0.);
 float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.14);c=(c-.5)*1.05+.5;float lu=dot(c,vec3(.299,.587,.114));c*=mix(vec3(.95,.99,1.07),vec3(1.05,1.01,.95),smoothstep(.15,.85,lu));c*=1.-r*.55;gl_FragColor=vec4(c,1.);}`});
composer.addPass(fx);
const PHONE=matchMedia('(pointer:coarse)').matches;if(!cfg.perfv){if(PHONE||cfg.mobile)cfg.q=0;cfg.perfv=1;}let quality=cfg.q??(PHONE?0:2),resScale=1;const QNAME=['가벼움','최고','울트라'];
function draw(){if(quality)composer.render();else renderer.render(renderPass.scene,renderPass.camera);}
function resize(){const w=innerWidth,h=innerHeight,pr=Math.min(devicePixelRatio,[1.25,1.6,2][quality])*resScale;renderer.setPixelRatio(pr);renderer.setSize(w,h);composer.setPixelRatio(pr);composer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}
function setQuality(q){quality=q;{const n=q===2?4096:2048;if(world.dl.shadow.mapSize.x!==n){world.dl.shadow.mapSize.set(n,n);world.dl.shadow.map?.dispose();world.dl.shadow.map=null;}}bloom.enabled=!!q;renderer.shadowMap.enabled=!!q;world.dl.castShadow=!!q;scene.traverse(o=>{if(o.material)o.material.needsUpdate=true;});resScale=1;resize();$('qual').textContent='그래픽: '+QNAME[q];thin();document.body.classList.toggle('lite',!q);}
function thin(){scene.traverse(o=>{if(o.userData.crowd)o.count=quality===2?o.userData.crowd:o.userData.crowd>>(quality?1:2);});
 scene.traverse(o=>{if(o.isPointLight)o.visible=quality>0;const mt=o.material;if(mt&&mt.clearcoat!==undefined){mt.userData.cc??=mt.clearcoat;const v=quality?mt.userData.cc:0;if(mt.clearcoat!==v){mt.clearcoat=v;mt.needsUpdate=true;}}});}
addEventListener('resize',resize);setQuality(quality);

// teams are invented
const TEAMS=[['YOU',0xd6001c,0xffffff,1],['KAI',0x0a3fbf,0xffd000,4],['MORA',0xff6a00,0x111111,11],['VEGA',0x00a19a,0xd8fff8,16],['ROSSI K.',0x111317,0xc9a227,22],['HAN',0xf2f4f8,0xd6001c,27],
 ['LUCA',0x0b6b3a,0xdfff4f,31],['NOVAK',0x6a1bd1,0x00e5ff,44],['IBARRA',0xe8c200,0x1a1a1a,55],['SORA',0xff4fa0,0x101040,63],['DUNN',0x7d8794,0x00ff99,77],['PETIT',0x0090ff,0xffffff,81]];
const cars=TEAMS.map(([name,c,a,n],i)=>{const m=makeCar(c,a,n);scene.add(m.root);return {...m,name,color:c,i,player:i===0};});
const me=cars[0];
// fewer draw calls: weld each rival's fixed body panels that share a material
for(const c of cars.slice(1)){const sets=new Map();for(const o of [...c.body.children])if(o.isMesh&&!o.material.transparent){const k=o.material.uuid+!!o.userData.dent;(sets.get(k)??sets.set(k,[]).get(k)).push(o);}
 for(const list of sets.values()){if(list.length<2)continue;const g=mergeGeometries(list.map(o=>{o.updateMatrix();return (o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix);}));if(!g)continue;
  const n=new THREE.Mesh(g,list[0].material);n.userData.dent=list[0].userData.dent;n.castShadow=n.receiveShadow=true;c.body.add(n);for(const o of list)c.body.remove(o);}}
const damage=makeDamage(scene,cars,{crash(c,p){if(c.player&&state==='race')stat.hit++;if(c.player)buzz(Math.min(200,p*8));const near=Math.hypot(c.x-me.x,c.z-me.z);if(near<60)audio.crash(Math.min(1,p/25)*(1-near/70));for(let i=0;i<4;i++)sparks(c);
 if(p>20)caution();
 if(c.player&&state==='race')drama.crash(p);
 if(c.player){shake=Math.min(1.6,shake+p/18);try{navigator.vibrate?.(Math.min(200,p*8));}catch(e){}toast(c.dmg.wl?'⚠ 바퀴 이탈! 파란 피트존(2곳)으로':'⚠ 파손! 파란 피트존(2곳)에서 수리');}}});
let pitT=0;
const rec=makeRecorder(),ghost=makeGhost(scene,makeCar);let ghostLap=0;
const PIT=s=>(s>LEN-200&&s<LEN-30)||(s>PIT2-100&&s<PIT2+70);
const crew=makeCrew(scene),sft=makeSafety(scene);
let pitReq=false,pitPhase='',pitK=0,pitBox=0;const BOXES=()=>[LEN-100,PIT2],PITD=HW+4;
let itemsOn=false,saved_=null,popT=0;
function pop(m){const e=$('pop');e.textContent=m;e.classList.remove('go');void e.offsetWidth;e.classList.add('go');popT=1.4;}
const items=makeItems(scene,{say:pop,burst:(c,trail)=>{if(trail){smoke.emit(c.x,c.y,c.z,rr(),rr(),rr(),.5);return;}for(let i=0;i<8;i++)sparks(c);for(let i=0;i<12;i++)smoke.emit(c.x+rr()*2,.6,c.z+rr()*2,rr()*6,2+Math.random()*3,rr()*6,1);if(c===me)shake=1.8;}});
function useItem(){if(state==='race'&&items.on)items.use(me,cars,order);}
function setItems(v){if(v&&!saved_){saved_={champ:cfg.champ,ta:cfg.ta};cfg.champ=cfg.ta=cfg.surv=0;}else if(!v&&saved_){Object.assign(cfg,saved_);saved_=null;}itemsOn=v;}
function pitReset(){pitReq=false;pitPhase='';pitK=0;crew.hide();me.body.position.y=0;$('pitb').classList.remove('on');}
function pitToggle(){if(state!=='race'||me.finished||pitPhase==='stop'||pitPhase==='out')return;pitReq=!pitReq;if(!pitReq){pitPhase='';crew.hide();me.body.position.y=0;}$('pitb').classList.toggle('on',pitReq);toast(pitReq?'🔧 피트인 예약 · 자동 진입':'피트인 취소');if(pitReq)radio('박스, 박스. 이번에 들어와');}
// drives the player's car through the pit lane; returns false while the driver is still in charge
function pitDrive(c,dt){const s=c.idx*DS;
 if(!pitPhase){const box=BOXES().find(b=>{const g=((b-s)%LEN+LEN)%LEN;return g>140&&g<360;});if(box===undefined)return false;pitBox=box;pitPhase='in';const q=at(pitBox,PITD);crew.place(q.p,q.h);}
 let lane,target;const rel=((s-pitBox+LEN*1.5)%LEN)-LEN/2;
 if(pitPhase==='in'){const gap=-rel;lane=gap>105?HW+1:PITD;target=Math.min(Math.sqrt(2*16*Math.max(0,gap)),gap>110?38:22);if(gap<1.5){pitPhase='stop';pitK=0;c.v=0;}}
 if(pitPhase==='stop'){c.v=0;c.thr=0;c.brk=1;c.steer=0;c.boost=false;pitK+=dt/2.8;toast('🔧 타이어 교체·수리 '+Math.min(100,pitK*100|0)+'%');
  if(pitK>=1){damage.repair(c);c.wear=0;c.rainTyre=storm.on;pitPhase='out';radio('좋아, 새 타이어야. 밀어붙여');toast('✅ GO GO GO!');}return true;}
 if(pitPhase==='out'){lane=rel<40?PITD:3;target=rel<70?24:60;if(rel>120){pitReset();return false;}}
 c.steer=THREE.MathUtils.clamp(pursuit(c,lane)*3.2,-1,1);c.thr=c.v<target?1:0;c.brk=c.v>target+1?1:0;c.boost=false;return true;}
function caution(){if(!itemsOn&&!sft.on&&!cfg.duel&&!cfg.ta&&!cfg.surv&&state==='race'&&time>20&&order[0]&&sft.deploy(order[0].prog)){toast('🟡 SAFETY CAR');radio('세이프티카 나왔어. 속도 줄여');}}
const cockpit=makeCockpit();const feel=makeFeel($('visor'),cockpit);let jolt={pitch:0,shake:0};me.body.add(cockpit.group);cockpit.color(TEAMS[0][1],TEAMS[0][2]);
// in first person only the cockpit and the detachable wings of the own car are drawn
let fp=false,mirrorN=0;
function firstPerson(v){fp=v;const keep=Object.values(me.parts);for(const o of me.body.children)if(o!==cockpit.group&&!keep.includes(o))o.visible=!v;cockpit.group.visible=v;document.body.classList.toggle('cockpit',v);}
let spec=garage.build(garage.car);
function equip(c){spec=c;const vis=me.root.visible,pos=me.root.position.clone(),ry=me.root.rotation.y,nm=makeCar(c.body,c.trim,1);decorate(nm,c);scene.remove(me.root);
 me.root.traverse(o=>{if(o.material?.map&&o.geometry?.type!=='CircleGeometry'&&!cockpit.group.getObjectById(o.id))o.material.dispose();});
 Object.assign(me,nm,{color:c.body});me.body.add(cockpit.group);cockpit.color(c.body,c.trim);cockpit.setCar(c.id);thin();$('steerWheel').innerHTML=wheelSvg(c.id,'t');$('gWheel').innerHTML='<svg viewBox="-8 -14 216 168">'+wheelSvg(c.id,'g')+'</svg><span>🎮 '+WHEELS[c.id].name+' 핸들</span>';me.root.position.copy(pos);me.root.rotation.y=ry;me.root.visible=vis;scene.add(me.root);me.dmg&&damage.repair(me);audio.setEngine(c.cyl);}
let state='menu',time=0,camMode=2,assist=cfg.as!==0,countT=0,order=[],finishCount=0,shake=0;
let stage=null,endT=0;
let view=0;
const show=makeShowroom(renderer);
// menu and car select draw the showroom instead of the track
function frameShow(dt){const on=state==='menu'&&!intro.active;renderPass.scene=on?show.scene:scene;renderPass.camera=on?show.camera:camera;
 if(!on)return 0;show.update(dt,view?'garage':'menu',innerWidth,innerHeight);return 1;}
const drama=makeDrama(scene,{pop:m=>pop(m),cheer:()=>audio.cheer(),flashEl:$('hit')});
const buzz=p=>{try{if(cfg.mobile)navigator.vibrate?.(p);}catch(e){}};const fun=makeFun({buzz,pop:m=>pop(m),cheer:()=>audio.cheer(),sound:n=>audio.beep(700+Math.min(n,8)*90,.07)});
const mission=makeMission({buzz,pop:m=>pop(m),sound:()=>audio.beep(1500,.12)});const real=makeRealism(scene),trail=makeTrail(scene),surv=makeSurvival(),pads=makePads(scene,{onPlayer:()=>{pop('⚡ 부스트!');buzz(60);audio.whoosh();}});const extra=makeExtra({pop:m=>pop(m),cheer:()=>audio.cheer()});
const boostKey=()=>!!(key.Space||touch.e||pad.e);
// after dark the player's car gets its own soft key and a red glow behind, so it never sinks into the road
const carKey=new THREE.PointLight(0xd5e2ff,0,14,1.6),carTail=new THREE.PointLight(0xff1830,0,7,1.8);scene.add(carKey,carTail);
function carLights(){const on=world.night||world.indoor||world.wet,h=me.h;carKey.intensity=on&&!fp?38:0;carTail.intensity=on?(me.brk>0?34:12):0;
 carKey.position.set(me.x-Math.sin(h)*4+Math.cos(h)*2.5,4,me.z-Math.cos(h)*4-Math.sin(h)*2.5);carTail.position.set(me.x-Math.sin(h)*3.2,.7,me.z-Math.cos(h)*3.2);}
const flame=pool(160,.55,new THREE.Color(5,1.5,.25),true);
function reset(){stat.top=stat.pass=stat.hit=0;extra.reset();fun.reset();mission.reset();drama.reset();if(fp)firstPerson(false);feel.reset();damage.reset();pitT=0;endT=0;stage?.dispose();stage=null;cars.forEach(c=>c.root.visible=true);skPos.fill(0);skG.attributes.position.needsUpdate=true;cars.forEach(c=>c.skid=null);quiet();said={};lastPos=12;posT=0;radioWait=0;sec=0;secStart=0;secBest=[0,0,0];secNow=['','',''];time=0;countT=0;finishCount=0;
 const grid=[1,2,3,4,5,6,7,8,9,10,11,0]; // player starts last
 grid.forEach((ci,k)=>{const c=cars[ci];let s=LEN-14-k*8,d=(k%2?-1:1)*3.2;if(cfg.duel&&ci<2){s=LEN-14;d=(ci===0)===duel.host?3.2:-3.2;}const q=at(s,d);
  Object.assign(c,{x:q.p.x,z:q.p.z,h:q.h,v:0,idx:q.i,d,prog:s-LEN,lap:0,finished:0,steer:0,thr:0,brk:0,lane:d,drs:false,ers:1,boost:false,best:0,lapStart:0,last:0,skill:DIFF[cfg.diff][1]-0.009*ci,off:false,slip:0});place(c,0);});
 world.lamps.forEach(l=>l.emissiveIntensity=0);camPos.set(0,0,0);
 pitReset();sft.reset();cars.forEach(c=>{c.wear=0;c.out=cfg.duel?!(c.player||c.i===1):!!cfg.ta&&!c.player;c.remote=!!cfg.duel&&c.i===1;c.root.visible=!c.out;if(c.out){c.x=20000+c.i*60;c.z=20000;c.d=999;c.prog=-1e6;place(c,0);}});
 items.reset(itemsOn,cars);surv.reset();trail.reset();real.track();{const r=!cfg.ta&&!cfg.surv&&!cfg.duel?1+(Math.random()*6|0):0;cars.forEach((c,i)=>{c.rival=i===r&&r>0;if(c.tag){c.root.remove(c.tag);c.tag.material.map.dispose();c.tag.material.dispose();c.tag=null;}});}pads.reset(!itemsOn&&!cfg.ta&&!cfg.duel,cars);$('slot').hidden=!itemsOn;storm.reset(world,!cfg.duel&&!cfg.ta&&!cfg.champ&&single.weather===RW&&cfg.weather<2&&!world.indoor&&Math.random()<.45);tv.place(world.indoor,world.wet||cfg.weather===2);cars.forEach(c=>c.rainTyre=false);rec.reset();ghost.load(cfg.track+(world.wet?'w':''));ghostLap=0;ranking();}
function place(c,dt){c.root.position.set(c.x,0,c.z);c.root.rotation.y=c.h+(c.spin>0?(1.4-c.spin)/1.4*Math.PI*4:0);
 for(const w of c.wheels){w.spin.rotation.x+=c.v*dt/.36;if(w.front)w.piv.rotation.y=c.steer*0.32;}
 c.heat=Math.max(0,Math.min(1,(c.heat||0)+(c.brk>0&&c.v>25?dt*2.2:-dt*1.4)));c.brakeM.emissiveIntensity=c.heat*3.2;
 const gr_=Math.floor((c.v||0)/12);if(gr_!==c.gr){if(gr_>c.gr&&c.thr)c.pop=.11;c.gr=gr_;}if(c.pop>0)c.pop-=dt;
 c.flame.visible=dt>0&&(c.boost||c.nitro>0||c.pop>0);if(c.flame.visible)c.flame.scale.set(1,1,(c.nitro>0?2:c.boost?1.4:.8)*(.75+Math.random()*.5));
 c.body.rotation.x=(c.brk>0&&c.v>20?.012:c.thr&&c.v<45?-.008:0);c.body.rotation.z=c.steer*Math.min(c.v/90,1)*0.018;c.flap.rotation.x+=((c.drs?.27:0)-c.flap.rotation.x)*Math.min(1,dt*14);
 c.lightM.emissiveIntensity=c.brk>0?6:(world.wet||storm.on)&&Math.sin(time*13)>0?5:.4;c.glow.visible=c.brk>0||c.lightM.emissiveIntensity>1;}

let stallT=0;const stat={top:0,pass:0,hit:0};const key={};const touch={l:0,r:0,g:0,b:0};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;key[e.code]=1;if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();
 if(e.repeat)return;if(e.code==='KeyC')cycleCam();if(e.code==='KeyR')respawn();if(e.code==='KeyF')pitToggle();if(e.code==='KeyE')useItem();if(e.code==='Escape'||e.code==='KeyP')pause();});
addEventListener('keyup',e=>key[e.code]=0);addEventListener('blur',()=>{steerSet(0);for(const k in key)key[k]=0;for(const k in touch)touch[k]=0;});
for(const [id,k] of [['tl','l'],['tr','r'],['tg','g'],['tb','b']]){const el=$(id),slide=k==='l'||k==='r';const on=v=>e=>{e.preventDefault();touch[k]=v;el.classList.toggle('on',!!v);};
 el.addEventListener('pointerdown',on(1));for(const ev of ['pointerup','pointercancel','pointerleave','lostpointercapture'])if(!(slide&&ev==='pointerleave'))el.addEventListener(ev,on(0));}
const steerPad=$('steer');let steerId=null,steerX=0,steerY=0,steerSide=0;
const STEER_PX=70; // finger travel for full lock
{const pair=[['tl','l'],['tr','r']].map(([id,k])=>({el:$(id),k}));const hold=e=>{const x=e.clientX,a=pair[0].el.getBoundingClientRect(),b=pair[1].el.getBoundingClientRect();if(!a.width)return;const right=x>(a.right+b.left)/2;pair.forEach((q,i)=>{const on=(i===1)===right;touch[q.k]=on?1:0;q.el.classList.toggle('on',on);});};
 for(const q of pair){q.el.addEventListener('pointermove',e=>{if(touch.l||touch.r)hold(e);});for(const ev of ['pointerup','pointercancel','lostpointercapture'])q.el.addEventListener(ev,()=>pair.forEach(p=>{touch[p.k]=0;p.el.classList.remove('on');}));}}
function steerSet(v){touch.a=v;$('steerWheel').style.transform=`rotate(${-v*100}deg)`;}
// drag sideways anywhere in the lower left, or turn the wheel by any edge (up/down counts on its sides)
steerPad.addEventListener('pointerdown',e=>{e.preventDefault();steerId=e.pointerId;steerX=e.clientX;steerY=e.clientY;
 const r=$('steerWheel').getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
 steerSide=Math.abs(dx)<r.width*.7&&Math.abs(dy)<r.height*.7?THREE.MathUtils.clamp(dx/(r.width/2),-1,1):0;
 try{steerPad.setPointerCapture(e.pointerId);}catch(err){}});
steerPad.addEventListener('pointermove',e=>{if(e.pointerId!==steerId)return;let right=(e.clientX-steerX)+steerSide*(e.clientY-steerY);
 if(Math.abs(right)>STEER_PX){const over=right-Math.sign(right)*STEER_PX;steerX+=over;right-=over;} // so reversing responds at once
 const d=-right/STEER_PX;steerSet(Math.sign(d)*Math.abs(d)**1.25);});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])steerPad.addEventListener(ev,()=>{steerId=null;steerSet(0);});
const saLabel=()=>$('sab').textContent='조향 보조: '+(cfg.sa?'켬':'끔');
const agLabel=()=>$('agb').textContent='자동 가속: '+(cfg.ag?'켬':'끔');
// full screen where the browser allows it (not on iPhone Safari), landscape or portrait as held
function fullscreen(){try{const d=document;d.fullscreenElement?d.exitFullscreen():d.documentElement.requestFullscreen?.().catch(()=>{});}catch(e){}}
if(!document.documentElement.requestFullscreen){$('fsb').hidden=$('fsp').hidden=true;}
const steerMode=()=>{saLabel();agLabel();$('touch').classList.toggle('wheelmode',!!cfg.steer);$('steerb').textContent='터치 조향: '+(cfg.steer?'핸들':'화살표');};
const boostBtn=$('te');boostBtn.addEventListener('pointerdown',e=>{e.preventDefault();touch.e=1;});for(const ev of ['pointerup','pointercancel','pointerleave'])boostBtn.addEventListener(ev,()=>touch.e=0);
function cycleCam(){camMode=(camMode+1)%3;cfg.cam=camMode;store();toast(['추격 시점','T캠','1인칭 콕핏'][camMode]);}
function respawn(){if(state!=='race'||pitPhase==='stop')return;if(pitPhase){pitReq=false;pitPhase='';crew.hide();$('pitb').classList.remove('on');}const q=at(me.idx*DS,0);me.x=q.p.x;me.z=q.p.z;me.h=q.h;me.v=15;}
function pause(){if(cfg.duel&&(state==='race'||state==='count')){if(confirm('1대1에서 나갈까?'))toMenu();return;}if(state==='race'||state==='count'){pause.prev=state;state='pause';try{speechSynthesis.cancel();}catch(e){}$('pause').hidden=false;audio.mute(true);}else if(state==='pause'){state=pause.prev;$('pause').hidden=true;audio.mute(false);}}

const angDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
function pursuit(c,lane){const look=8+c.v*0.28;const q=at(c.idx*DS+look,lane);return angDiff(Math.atan2(q.p.x-c.x,q.p.z-c.z),c.h);}
function control(c,dt){
 if(c.player&&!c.finished&&pitReq&&pitDrive(c,dt))return;
 const s=c.idx*DS,ahead=wrap(c.idx+Math.round((c.v*(world.wet?0.3:0.12))/DS)),wf=world.wet?0.9:1;
 if(c.player&&!window.__auto&&!c.finished){
  const steerIn=((key.ArrowLeft||key.KeyA||touch.l)?1:0)-((key.ArrowRight||key.KeyD||touch.r)?1:0)||touch.a||pad.a||0; // +h turns left
  let turn=steerIn;
  if(cfg.sa&&c.v>8){const want=THREE.MathUtils.clamp(pursuit(c,THREE.MathUtils.clamp(c.d*.5,-3.5,3.5))*3.2,-1,1),k=Math.abs(steerIn)<.06?1:.25;turn+=(want-turn)*k;} // steering help
  c.steer+=THREE.MathUtils.clamp(turn-c.steer,-dt*(turn?4.5:7),dt*(turn?4.5:7));
  c.brk=(key.ArrowDown||key.KeyS||touch.b||pad.b)?1:0;c.thr=(key.ArrowUp||key.KeyW||touch.g||pad.g||(cfg.ag&&state==='race'&&!c.brk))?1:0;
  c.boost=!!(key.Space||touch.e||pad.e)&&c.ers>0&&c.thr>0;
  if(assist&&c.v>vmax[ahead]*(cfg.sa?.96:1.04)*wf&&c.v>20){c.brk=1;c.thr=0;c.boost=false;}
 }else{
  // AI: avoid the car ahead, follow the speed profile
  let lane=(c.lane)*0.6;
  for(const o of cars){if(o===c)continue;let g=(o.idx-c.idx+N)%N*DS;const see=o.v<12&&c.v>20?90:16;if(!o.out&&g<see&&Math.abs(o.d-c.d)<(see>16?3.4:2.6)){lane=THREE.MathUtils.clamp(o.d+(c.d>=o.d?3.4:-3.4),-5.5,5.5);}}
  c.aim=(c.aim??c.lane)+(lane-(c.aim??c.lane))*Math.min(1,dt*2);
  c.steer=THREE.MathUtils.clamp(pursuit(c,c.aim)*3.2,-1,1);
  const gap=c.prog-me.prog;const band=c.player?1:THREE.MathUtils.clamp(1-gap/4000,0.97,1.025);
  const target=vmax[ahead]*wf*(c.player?0.97:c.skill*band);
  c.thr=c.v<target?1:0;c.brk=c.v>target+1.5?1:0;c.boost=false;}
}
function step(c,dt){
 control(c,dt);
 const inPit=PIT(c.idx*DS)&&c.d>HW+1.2;const off=Math.abs(c.d)>HW+1.4&&!inPit;c.off=off;
 const D=c.dmg,wing=(D.fl+D.fr)/2;
 c.tow=cars.some(o=>{if(o===c)return false;const g=(o.idx-c.idx+N)%N*DS;return g>4&&g<30&&Math.abs(o.d-c.d)<1.8;});
 if(c.player&&!pitPhase&&inPit&&c.v<23&&(wing+D.rear+D.engine+D.wl>0||c.wear>.3||(storm.on&&!c.rainTyre))){pitT+=dt;c.v=Math.min(c.v,6);toast('🔧 수리 중 '+Math.min(100,pitT/2.5*100|0)+'%');if(pitT>2.5){pitT=0;damage.repair(c);c.wear=0;c.rainTyre=storm.on;toast(storm.on?'✅ 레인 타이어 장착':'✅ 수리·타이어 교체 완료');}}else if(c.player)pitT=0;
 if(sft.on){c.boost=false;c.drs=false;}
 c.drs=!sft.on&&c.thr>0&&!c.brk&&Math.abs(curv[c.idx])<0.0015&&Math.abs(curv[wrap(c.idx+60)])<0.002&&c.v>55;
 let a=0;
 if(c.thr){a=Math.min(17,1150/Math.max(c.v,12));if(c.boost){a+=5;c.ers=Math.max(0,c.ers-dt*0.22/(c.player?spec.ers:1));}}
 const top=VTOP*(c.player?spec.top:c.skill)+(c.drs?5:0)+(c.boost?9:0)+(c.nitro>0?22:0);
 if(a>0)a*=(1-D.engine*.4)*(c.player?spec.acc:1);
 a-=c.v*c.v*0.0012*(c.drs?0.7:1)*(c.tow?0.72:1);if(c.v>top)a=Math.min(a,-3);if(D.wl&&c.v>26)a=Math.min(a,-14);
 if(c.brk)a-=(c.player?spec.brk:1)*Math.min(48,24+c.v*c.v*0.003)*(world.wet?0.82:1);
 if(!c.thr&&!c.brk)a-=3;
 if(c.nitro>0){if(!c.brk)a+=16;}else if(c.slow>0&&c.v>45)a=Math.min(a,-18);
 if(c.spin>0)a=Math.min(a,-c.v*.9);
 if(sft.on&&c.v>SC_SPEED)a=Math.min(a,-20);
 if(off)a-=c.v*0.28;
 c.v=Math.max(0,c.v+a*dt);
 if(!c.boost)c.ers=Math.min(1,c.ers+dt*(c.brk?0.18:0.025));
 const grip=latG(c.v)*(off?0.55:1)*(world.wet?0.85:1)*(1-wing*.22)*(1-D.rear*(c.v>40?.22:.08))*(D.wl?.6:1)*(storm.on&&c.player?(c.rainTyre?1.13:.9):1)*(c.player?spec.grip*TYRE[cfg.tyre][1]*(1-Math.max(0,c.wear-.3)*.2):1);
 const rate=Math.min(c.v/7.5,grip/Math.max(c.v,1))*1.08;
 c.slip=Math.abs(c.steer)*Math.min(1,c.v*rate/grip)*(c.v>30?1:0);
 if(c.player)c.wear=Math.min(1,c.wear+c.v*dt/(LEN*7)*TYRE[cfg.tyre][2]*(1+c.slip*1.2+(c.brk?.6:0)));
 c.h+=(c.steer+(D.wl?((D.wl-1)%2?-1:1)*.12*Math.min(1,c.v/20):0))*rate*dt;
 c.x+=Math.sin(c.h)*c.v*dt;c.z+=Math.cos(c.h)*c.v*dt;
 const old=c.idx;c.idx=nearest(c.x,c.z,c.idx);
 let di=c.idx-old;if(di>N/2)di-=N;if(di<-N/2)di+=N;c.prog+=di*DS;
 const q=at(c.idx*DS);const dx=c.x-pts[c.idx].x,dz=c.z-pts[c.idx].z;c.d=dx*q.n.x+dz*q.n.z;
 const lim=WALL-1.1;
 if(Math.abs(c.d)>lim){const push=c.d-Math.sign(c.d)*lim;c.x-=q.n.x*push;c.z-=q.n.z*push;c.d=Math.sign(c.d)*lim;
  let rel=angDiff(c.h,q.h);if(Math.abs(rel)>Math.PI/2)rel=angDiff(rel,Math.PI);
  const hit=Math.abs(Math.sin(angDiff(c.h,q.h)));
  {const side=Math.sign(c.d),lx=((-q.n.x*-side)*Math.cos(c.h)-(-q.n.z*-side)*Math.sin(c.h))>0?.8:-.8;damage.impact(c,c.v*hit,lx,Math.cos(angDiff(c.h,q.h))>0?1.8:-1.8,itemsOn?0:DMG[cfg.dmg][1]);}c.h-=rel*Math.min(1,dt*9);c.v*=1-Math.min(0.5,hit*dt*6);
  if(c.player&&c.v>12){shake=Math.min(1,shake+hit);sparks(c);}}
 const lap=Math.floor(c.prog/LEN)+1;
 if(c.prog>0&&lap>c.lap){if(c.lap>0){c.last=time-c.lapStart;c.best=c.best?Math.min(c.best,c.last):c.last;if(c.player)toast('LAP '+fmt(c.last)+(c.last===c.best?'  🟣 BEST':''));}
  if(cfg.ta&&c.player){if(c.lap>0&&ghost.finishLap(c.last)){garage.earn(500);toast('🏆 신기록 '+fmt(c.last)+'  +500 CR');}ghost.newLap();}
  c.lapStart=time;if(c.player&&c.lap===0){secStart=time;sec=0;}c.lap=lap;
  if(lap>LAPS&&!c.finished&&!cfg.surv){c.finished=cfg.duel?(performance.now()-duelT0)/1000:time;c.place=cfg.duel?(cars[1].finished&&cars[1].finished<c.finished?2:1):++finishCount;if(c.player){if(cfg.duel)duel.finish(c.finished,c.best);finish();}}}
}
function collide(){for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){const a=cars[i],b=cars[j];
 // two circles per car (nose and tail)
 for(const oa of [1.35,-1.35])for(const ob of [1.35,-1.35]){const dx=b.x+Math.sin(b.h)*ob-a.x-Math.sin(a.h)*oa,dz=b.z+Math.cos(b.h)*ob-a.z-Math.cos(a.h)*oa,d=Math.hypot(dx,dz);
  if(d<2.0&&d>0.01){const p=(2.0-d)/2,nx=dx/d,nz=dz/d;a.x-=nx*p;a.z-=nz*p;b.x+=nx*p;b.z+=nz*p;
   const along=nx*Math.sin(a.h)+nz*Math.cos(a.h);const rel=a.v-b.v;
   const bvx=Math.sin(b.h)*b.v-Math.sin(a.h)*a.v,bvz=Math.cos(b.h)*b.v-Math.cos(a.h)*a.v,closing=-(bvx*nx+bvz*nz);
   if(closing>6&&time>6){const s=itemsOn?0:DMG[cfg.dmg][1];damage.impact(a,closing*1.1,oa>0?(nx*Math.cos(a.h)-nz*Math.sin(a.h)>0?.8:-.8):0,oa>0?1.8:-1.8,s);damage.impact(b,closing*1.1,ob>0?(-nx*Math.cos(b.h)+nz*Math.sin(b.h)>0?.8:-.8):0,ob>0?1.8:-1.8,s);}
   if(Math.abs(along)>0.7&&rel*along>0){a.v-=rel*0.3;b.v+=rel*0.3;}
   if((a.player||b.player)&&Math.abs(rel)>3)shake=Math.min(1,shake+0.15);}}}}
function knockout(dt){const c=surv.update(dt,order,{warn:l=>{if(l.player){toast('⚠️ 5초 뒤 탈락! 앞차를 잡아!');buzz([100,60,100]);audio.beep(300,.4);}else toast('⏱ 5초 뒤 '+l.name+' 탈락');}});
 if(!c)return;const left=order.filter(o=>!o.out).length-1;
 if(c.player){me.place=left+1;me.finished=0;finish();return;}
 for(let i=0;i<5;i++)sparks(c);c.out=true;c.root.visible=false;c.x=20000+c.i*60;c.z=20000;c.d=999;c.v=0;c.prog=-1e6+surv.gone;place(c,0);pop('❌ '+c.name+' 탈락 · '+left+'대 남음');audio.beep(520,.15);
 if(left===1){me.place=1;me.finished=time;finish();}}
function ranking(){order=[...cars].sort((a,b)=>a.finished&&b.finished?a.place-b.place:a.finished?-1:b.finished?1:b.prog-a.prog);}

// particles: smoke/dust and sparks
function pool(n,size,color,additive){const pos=new Float32Array(n*3).fill(-999),vel=[],life=new Float32Array(n);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'#fff');gr.addColorStop(1,'transparent');x.fillStyle=gr;x.fillRect(0,0,64,64);
 if(!additive){x.clearRect(0,0,64,64);for(let i=0;i<26;i++){const a=Math.random()*6.283,r=Math.random()*18,px=32+Math.cos(a)*r,py=32+Math.sin(a)*r,q=6+Math.random()*10,g_=x.createRadialGradient(px,py,0,px,py,q);g_.addColorStop(0,'rgba(255,255,255,.42)');g_.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g_;x.fillRect(px-q,py-q,q*2,q*2);}}
 const m=new THREE.PointsMaterial({size,color,map:new THREE.CanvasTexture(c),transparent:true,opacity:additive?1:.35,depthWrite:false,blending:additive?THREE.AdditiveBlending:THREE.NormalBlending});
 const col=new Float32Array(n*3).fill(1);g.setAttribute('color',new THREE.BufferAttribute(col,3));const p=new THREE.Points(g,m);p.frustumCulled=false;scene.add(p);let h=0;
 return {points:p,emit(x,y,z,vx,vy,vz,l,c){if(c){col.set([c.r,c.g,c.b],h*3);g.attributes.color.needsUpdate=true;}pos.set([x,y,z],h*3);vel[h]=[vx,vy,vz];life[h]=l;h=(h+1)%n;},
  update(dt,grav){for(let i=0;i<n;i++){if(life[i]<=0)continue;life[i]-=dt;if(life[i]<=0){pos[i*3+1]=-999;continue;}const v=vel[i];v[1]-=grav*dt;pos[i*3]+=v[0]*dt;pos[i*3+1]=Math.max(.05,pos[i*3+1]+v[1]*dt);pos[i*3+2]+=v[2]*dt;}g.attributes.position.needsUpdate=true;}};}
const smoke=pool(400,1.7,0xd8d8d8,false),dust=pool(300,2,0xc2a878,false),spk=pool(420,0.085,new THREE.Color(6,3,.6),true);
const rr=()=>Math.random()-.5;
const SK=1500,skPos=new Float32Array(SK*18),skG=new THREE.BufferGeometry();skG.setAttribute('position',new THREE.BufferAttribute(skPos,3));
const skid=new THREE.Mesh(skG,new THREE.MeshBasicMaterial({color:0x050505,transparent:true,opacity:.45,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3}));skid.frustumCulled=false;scene.add(skid);let skH=0;
function skids(){for(const c of cars){const on=!c.off&&c.v>20&&((c.brk&&c.v>40)||c.slip>.85);const fx0=Math.sin(c.h),fz0=Math.cos(c.h);
 const now_=[.8,-.8].map(s=>[c.x-fx0*1.6+fz0*s,c.z-fz0*1.6-fx0*s]);
 if(on&&c.skid)now_.forEach((b,k)=>{const a=c.skid[k];if(Math.hypot(b[0]-a[0],b[1]-a[1])>4)return;const wx=fz0*.18,wz=-fx0*.18;
  skPos.set([a[0]+wx,.016,a[1]+wz,a[0]-wx,.016,a[1]-wz,b[0]+wx,.016,b[1]+wz,a[0]-wx,.016,a[1]-wz,b[0]-wx,.016,b[1]-wz,b[0]+wx,.016,b[1]+wz],skH*18);skH=(skH+1)%SK;skG.attributes.position.needsUpdate=true;});
 c.skid=on?now_:null;}}
let skT=0;
const RN=1800,rainPos=new Float32Array(RN*6),rainG=new THREE.BufferGeometry();rainG.setAttribute('position',new THREE.BufferAttribute(rainPos,3));
const rain=new THREE.LineSegments(rainG,new THREE.LineBasicMaterial({color:0xcfe0f5,transparent:true,opacity:.35}));rain.frustumCulled=false;scene.add(rain);
const drops=Array.from({length:RN},()=>[rr()*60,Math.random()*22,rr()*60]);
function rainUpdate(dt){rain.visible=world.wet;if(!world.wet)return;const cp=camera.position,lean=Math.min(me.v/95,1)*1.6,fx0=Math.sin(me.h),fz0=Math.cos(me.h);
 drops.forEach((d,i)=>{d[1]-=28*dt;if(d[1]<0)d[1]+=22;const x=cp.x+d[0],z=cp.z+d[2],y=d[1];rainPos.set([x,y,z,x+fx0*lean,y+.9,z+fz0*lean],i*6);});rainG.attributes.position.needsUpdate=true;}
function sparks(c){for(let i=0;i<4;i++)spk.emit(c.x+rr(),.2,c.z+rr(),Math.sin(c.h)*c.v*.5+rr()*8,Math.random()*4,Math.cos(c.h)*c.v*.5+rr()*8,.5);}
function emit(){for(const c of cars){if(c.v>76&&!c.off&&!c.out&&Math.random()<(world.wet?.03:.09)&&c.root.position.distanceToSquared(camera.position)<3600){const h=c.h,n=c.player?9:5;for(let i=0;i<n;i++)spk.emit(c.x-Math.sin(h)*2.3+rr()*.9,.07,c.z-Math.cos(h)*2.3+rr()*.9,Math.sin(h)*c.v*.78+rr()*7,.4+Math.random()*2.6,Math.cos(h)*c.v*.78+rr()*7,.42);}
  if(c.dmg.engine>.35&&Math.random()<c.dmg.engine*.4)smoke.emit(c.x-Math.sin(c.h)*1.8,.7,c.z-Math.cos(c.h)*1.8,rr()*1.5,2+Math.random(),rr()*1.5,1.1);if(c.dmg.engine>.6&&Math.random()<(c.dmg.engine-.55)*1.6)flame.emit(c.x-Math.sin(c.h)*1.5+rr()*.5,.65,c.z-Math.cos(c.h)*1.5+rr()*.5,Math.sin(c.h)*c.v*.85+rr(),1.5+Math.random()*2,Math.cos(c.h)*c.v*.85+rr(),.28);if(c.dmg.wl&&c.v>6&&Math.random()<.5)sparks(c);if(c.v<8)continue;const fx_=Math.sin(c.h),fz=Math.cos(c.h);
 for(const s of [.8,-.8]){const x=c.x-fx_*1.9+fz*s,z=c.z-fz*1.9-fx_*s;
  if(world.wet&&!c.off&&c.v>25&&Math.random()<c.v/520)smoke.emit(x,.3,z,rr()*3,1.2+Math.random(),rr()*3,.55);
  if(c.off)dust.emit(x,.3,z,rr()*3,1+Math.random()*2,rr()*3,1);
  else if((c.brk&&c.v>45&&Math.random()<.25)||(c.slip>.85&&Math.random()<.2))smoke.emit(x,.25,z,rr()*2,.8,rr()*2,.7);}
 if(c.player&&c.v>78&&Math.random()<.12)for(let i=0;i<5;i++)spk.emit(c.x-fx_*2.3,.08,c.z-fz*2.3,fx_*c.v*.6+rr()*6,Math.random()*2.5,fz*c.v*.6+rr()*6,.35);}}

const fire=pool(900,2.2,new THREE.Color(1,1,1),true);fire.points.material.vertexColors=true;let boomT=0,doneT=0;
function boom(dt){fire.update(dt,9);if(state!=='done'&&state!=='podium'&&state!=='result'){doneT=0;return;}if(state==='podium'){const q=at(30,0);for(let i=0;i<3;i++)fire.emit(q.p.x+rr()*8,7+rr(),q.p.z+rr()*8,rr()*2,-2,rr()*2,3,new THREE.Color().setHSL(Math.random(),1,.5).multiplyScalar(1.6));}doneT+=dt;if(doneT>14||(boomT-=dt)>0)return;boomT=.35;
 const c=new THREE.Color().setHSL(Math.random(),1,.55).multiplyScalar(5),x=me.x+Math.sin(me.h)*90+rr()*90,z=me.z+Math.cos(me.h)*90+rr()*90,y=25+Math.random()*25;
 for(let i=0;i<110;i++){const a=Math.random()*6.283,u=Math.random()*2-1,k=Math.sqrt(1-u*u),v=12+Math.random()*4;fire.emit(x,y,z,Math.cos(a)*k*v,u*v,Math.sin(a)*k*v,1.6,c);}}
const camPos=new THREE.Vector3(),camLook=new THREE.Vector3();
function cam(dt){const c=me,f=new THREE.Vector3(Math.sin(c.h),0,Math.cos(c.h)),p=c.root.position;let want,look;
 if(state==='menu'){const now=performance.now()*.001,shot=view?0:Math.floor(now/6)%3,k=view?0:(now%6)/6;const A=[[2.35,.5,7.4,1.5],[.55,-.35,6,.75],[4.1,.5,8.5,3]][shot];
  const a=view?now*.35:c.h+A[0]+A[1]*(k-.5),dist=view?7.2:A[2],portrait=camera.aspect<1;want=p.clone().add(new THREE.Vector3(Math.sin(a)*dist*(portrait?(view?1.35:1.8):1),view?2:A[3],Math.cos(a)*dist*(portrait?(view?1.35:1.8):1)));
  look=p.clone().setY(portrait?(view?-.5:-2.6):(view?-.1:.4));camPos.copy(want);camLook.copy(look);camera.fov=45;}
 else if(pitPhase==='stop'){const a=c.h+1.25+pitK*.7;camPos.set(p.x+Math.sin(a)*8,3.2,p.z+Math.cos(a)*8);camLook.copy(p).setY(.6);camera.fov=camera.aspect<1?70:48;}
 else if(camMode===0){want=p.clone().addScaledVector(f,(camera.aspect<1?-8.6:-5.9)-real.lag).setY(camera.aspect<1?2.9:2.05);look=p.clone().addScaledVector(f,8).setY(.7);
  if(!camPos.lengthSq()){camPos.copy(want);camLook.copy(look);}
  // smooth the offset relative to the car so the camera never lags at speed
  const off=camPos.clone().sub(c.prevPos??p),lo=camLook.clone().sub(c.prevPos??p),k=1-Math.exp(-dt*9);
  off.lerp(want.sub(p),k);lo.lerp(look.sub(p),k);camPos.copy(p).add(off);camLook.copy(p).add(lo);camera.fov=62+c.v*0.2+(c.boost?6:0)+(c.nitro>0?14:0);}
 else{const tcam=camMode===1;camPos.copy(p).addScaledVector(f,tcam?-.65:.02).setY(tcam?1.55:1.27);camLook.copy(p).addScaledVector(f,12).setY(tcam?.55:.75);camera.fov=tcam?72+c.v*0.14:66+c.v*0.11+(c.nitro>0?8:0);}
 c.prevPos=p.clone();
 {const v=camMode===2&&state!=='menu'&&state!=='podium'&&pitPhase!=='stop';if(v!==fp||v)firstPerson(v);const near=v?.12:.3;if(camera.near!==near)camera.near=near;if(v)cockpit.steer(c.steer*.72,camera.aspect);}
 camera.position.copy(camPos);const sh=shake*0.25+(c.v>60?(c.v-60)*0.0004:0)+(c.off&&c.v>10?0.06:0);camera.position.x+=rr()*sh;camera.position.y+=rr()*sh;shake*=Math.exp(-dt*6);
 if(state==='menu'&&camera.aspect>=1.2)camera.setViewOffset(innerWidth,innerHeight,view?innerWidth*.16:-innerWidth*.2,0,innerWidth,innerHeight);else if(camera.aspect<1&&camMode===0&&(state==='count'||state==='race'||state==='done'))camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*.2,innerWidth,innerHeight);else camera.clearViewOffset();
 camera.lookAt(camLook);if(!fp&&state!=='menu'&&camMode===0)camera.rotateZ(real.roll);if(fp){const k=Math.min(1,c.v/60);camera.rotateZ(c.steer*.022*k);camera.rotateX((c.brk&&c.v>10?-.014:c.thr?.004:0)+jolt.pitch);camera.position.y+=rr()*jolt.shake;camera.position.x+=rr()*jolt.shake;}camera.updateProjectionMatrix();

 world.dl.position.copy(p).addScaledVector(world.sun,120);world.dl.target.position.copy(p);}

const fmt=t=>t?`${Math.floor(t/60)}:${(t%60).toFixed(3).padStart(6,'0')}`:'-:--.---';
let radioT=0,radioWait=0,said={},lastPos=12,posT=0,sec=0,secStart=0,secBest=[0,0,0],secNow=['','',''];
function radio(m){$('radiotxt').textContent='📻 '+m;radioT=4;radioWait=7;if(!cfg.radio)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(m);u.lang='ko-KR';u.rate=1.15;u.pitch=.85;speechSynthesis.speak(u);}catch(e){}}
function quiet(){radioT=0;$('radiotxt').textContent='';try{speechSynthesis.cancel();}catch(e){}}
function once(k,m){if(!said[k]){said[k]=1;radio(m);}}
function engineer(dt){radioWait-=dt;if(state!=='race')return;
 if(time>1)once('go','좋아, 출발. 첫 코너 조심해');
 const p=order.indexOf(me)+1;
 if((posT+=dt)>1.5){posT=0;if(!cfg.ta&&time>8&&radioWait<=0){if(p<lastPos)radio(p===1?'선두야! 그대로 지켜':'추월 성공. 지금 P'+p);else if(p>lastPos)radio('자리 뺏겼어. 지금 P'+p);}lastPos=p;}
 if(me.wear>.65)once('wear','타이어 많이 닳았어. 피트 들어와');
 if(me.dmg.engine+me.dmg.rear+me.dmg.fl+me.dmg.fr+me.dmg.wl>.4)once('dmg','차에 손상 있어. 피트에서 고치자');
 if(me.lap===LAPS)once('last','마지막 랩이야. 전부 쏟아부어');}
function sectors(){if(me.lap<1||me.finished)return;const s3=Math.min(2,Math.floor(((me.prog%LEN)+LEN)%LEN/(LEN/3)));
 if(s3===(sec+1)%3){const t=time-secStart,b=secBest[sec];secNow[sec]=`<i class="${!b||t<b?'pb':t<b+.3?'ok':'slow'}">S${sec+1} ${t.toFixed(2)}</i>`;if(!b||t<b)secBest[sec]=t;secStart=time;sec=s3;}}
function gapText(){if(cfg.ta||me.lap<1)return '';const k=order.indexOf(me),o=order[k?k-1:1];if(!o)return '';const g=Math.abs(o.prog-me.prog)/Math.max(me.v,30);return g<.1?'접전!':(k?'앞차 -':'뒤차 +')+g.toFixed(1)+'초';}
let toastT=0;function toast(s){$('toast').textContent=s;toastT=2.5;}
const mm=$('map'),mg=mm.getContext('2d');
let x1,z0,sc;
function initMap(){const xs=pts.map(p=>p.x),zs=pts.map(p=>p.z),x0=Math.min(...xs),z1=Math.max(...zs);x1=Math.max(...xs);z0=Math.min(...zs);sc=280/Math.max(x1-x0,z1-z0);mm.width=20+(x1-x0)*sc;mm.height=20+(z1-z0)*sc;}
const mp=(x,z)=>[10+(x1-x)*sc,10+(z-z0)*sc];initMap();
function drawMap(){mg.clearRect(0,0,mm.width,mm.height);mg.beginPath();pts.forEach((p,i)=>mg[i?'lineTo':'moveTo'](...mp(p.x,p.z)));mg.closePath();mg.lineWidth=9;mg.strokeStyle='#fff';mg.stroke();for(const b of BOXES()){const q=at(b);mg.fillStyle='#2f7bff';const [mx,my]=mp(q.p.x,q.p.z);mg.fillRect(mx-9,my-9,18,18);mg.fillStyle='#fff';mg.font='900 14px Arial';mg.textAlign='center';mg.fillText('P',mx,my+5);}
 for(let i=cars.length-1;i>=0;i--){const c=cars[i];mg.beginPath();mg.arc(...mp(c.x,c.z),i?6:10,0,7);mg.fillStyle='#'+c.color.toString(16).padStart(6,'0');mg.fill();if(!i){mg.lineWidth=3;mg.strokeStyle='#ff0';mg.stroke();}}}
let boosting=false;
// spotter: light up the side a rival is on, speed streaks and a whoosh while boosting
function sides(){let l=0,r=0;const s=Math.sin(me.h),k=Math.cos(me.h);
 for(const o of cars){if(o===me||!o.root.visible)continue;const dx=o.x-me.x,dz=o.z-me.z,fwd=dx*s+dz*k,left=dx*k-dz*s;if(Math.abs(fwd)<5.5&&Math.abs(left)<6.5&&Math.abs(left)>1){const a=1-Math.max(0,Math.abs(left)-2.5)/5;if(left>0)l=Math.max(l,a);else r=Math.max(r,a);}}
 $('sideL').style.opacity=l;$('sideR').style.opacity=r;
 const b=state==='race'&&(me.boost||me.nitro>0);if(b!==boosting){boosting=b;$('streak').classList.toggle('on',b);if(b)audio.whoosh();}}
let ersWas=-1;const htmlWas={};function html_(id,v){if(htmlWas[id]!==v){htmlWas[id]=v;$(id).innerHTML=v;}}
function hud(){{const D=me.dmg,f=(n,v)=>v<=0?'':`<i style="color:${v<=0?'#3ddc6a':v<1?'#ffd000':'#ff3b30'}">${n} ${Math.round((1-v)*100)}%</i>`;$('dmg').hidden=false;$('tower').hidden=!!cfg.ta;html_('dmg',f('앞날개',(D.fl+D.fr)/2)+f('뒷날개',D.rear)+f('엔진',D.engine)+(me.wear>.15?f('타이어',me.wear):'')+(D.wl?'<i style="color:#ff3b30">바퀴 이탈</i>':'')+(me.tow?'<i style="color:#4cc9ff">슬립스트림</i>':''));}const kmh=Math.round(me.v*3.6);$('spd').textContent=kmh;
 const gear=me.v<1?'N':String(Math.min(8,1+Math.floor(me.v/12)));$('gear').textContent=gear;{const e=$('steerWheel').querySelector('.wg');if(e&&e.textContent!==gear)e.textContent=gear;}
 const rpm=me.v<1?.1:me.v>=84?Math.min(1,.55+(me.v-84)/30):.35+(me.v%12)/12*.65;
 [...$('leds').children].forEach((e,i)=>e.classList.toggle('on',i<Math.round(rpm*15)));
 sides();$('ers').style.width=me.ers*100+'%';{const v=Math.round(me.ers*50)*2;if(v!==ersWas){ersWas=v;$('te').style.setProperty('--ers',v+'%');}}$('drs').classList.toggle('on',me.drs);if(fp)cockpit.draw({gear,kmh,rpm,ers:me.ers,drs:me.drs,pos:cfg.ta?1:order.indexOf(me)+1,lap:Math.min(Math.max(me.lap,1),LAPS)+'/'+LAPS,time:fmt(me.lap?time-me.lapStart:0),best:me.best?fmt(me.best):'-:--',tyre:Math.round((1-me.wear)*100)});{const it=ITEMS[me.item];$('slot').innerHTML=it?`<b>${it[0]}</b>${it[1]}`:'<b>·</b>아이템';$('slot').classList.toggle('full',!!it);}
 html_('pos',cfg.ta?'⏱':`<small>P</small>${order.indexOf(me)+1}<em>/${cars.filter(c=>!c.out).length}</em>`);$('gap').textContent=gapText();html_('sectors',secNow.join(''));$('lap').textContent=`LAP ${Math.min(Math.max(me.lap,1),LAPS)}/${LAPS}`;if(cfg.surv)$('lap').textContent=`생존 ${order.filter(c=>!c.out).length} · ⏱${Math.ceil(surv.left)}`;
 $('time').textContent=fmt(me.lap?time-me.lapStart:0);$('best').textContent='BEST '+fmt(me.best);
 html_('tower','<header>SPEED F1 · LIVE</header>'+(cfg.duel?order.filter(c=>!c.out):order).map((c,i)=>(innerWidth<620||innerHeight<500)&&i&&Math.abs(i-order.indexOf(me))>2?'':`<div class="${c.player?'me':''}"><b>${i+1}</b><i style="background:#${c.color.toString(16).padStart(6,'0')}"></i><span>${c.player?'나':c.name}</span><em>${c.out?'OUT':i?'+'+((order[0].prog-c.prog)/Math.max(30,c.v)).toFixed(1):'LEAD'}</em></div>`).join(''));
 drawMap();return rpm;}
let result=null;
function finish(){state='done';ranking();{const f=$('flagfx');f.classList.remove('go');void f.offsetWidth;f.classList.add('go');}audio.cheer();feel.reset();pitReset();sft.reset();secNow=['','',''];ranking();let saved=0;try{const k='f1best'+cfg.track+(world.wet?'w':'');saved=+localStorage.getItem(k)||0;if(me.best&&(!saved||me.best<saved))localStorage.setItem(k,saved=me.best);}catch(e){}
 const gaps=cfg.surv?order.map((c,i)=>c.out||(c.player&&i)?'탈락':i?'생존':me.place===1?'WINNER':'생존'):order.map(c=>c===order[0]?'WINNER':c.finished?'+'+(c.finished-order[0].finished).toFixed(2):'+'+(time-order[0].finished+Math.max(0,LAPS*LEN-c.prog)/Math.max(40,c.v)).toFixed(2));
 const top2=cfg.duel?order.filter(c=>!c.out):null;
 result={gaps,order:top2??[...order],place:me.place,time:me.finished,best:me.best,saved};
 if(cfg.champ)champ.award(result.order);result.stats={top:Math.round(stat.top*3.6),pass:stat.pass,hit:stat.hit};result.bonus=(items.on?items.bonus:0)+(cfg.ta?0:fun.bonus+mission.bonus);
 {const r=cars.find(c=>c.rival);result.rival=r?.name;result.beat=!!r&&order.indexOf(me)<order.indexOf(r);if(result.beat)result.bonus+=1500;}
 result.fresh=awards.check({ta:cfg.ta,surv:cfg.surv,item:items.on,place:me.place,pass:stat.pass,top:Math.round(stat.top*3.6),hit:stat.hit,beat:result.beat,missions:mission.done});result.fresh.forEach(a=>result.bonus+=a.pay);
 result.prize=cfg.duel?(me.place===1?3000:1500)+result.bonus:cfg.ta?result.bonus:Math.round(PRIZE[me.place-1]*[.7,1,1.4][cfg.diff])+result.bonus;result.xp=level.gain({ta:cfg.ta,place:me.place,pass:stat.pass,hit:stat.hit,missions:mission.done});result.day=daily.gain({ta:cfg.ta,place:me.place,pass:stat.pass,hit:stat.hit,missions:mission.done});
 level.refresh();result.dare=dare&&cfg.track===dare.track&&result.best>0?{time:dare.time,won:result.best<dare.time}:null;garage.earn(result.prize+result.xp.pay+result.day.pay+(result.dare?.won&&!dare.paid?3000:0));if(result.dare?.won)dare.paid=true;
 toast(cfg.ta?'🏁 FINISH':'🏁 FINISH  P'+me.place);$('hud').hidden=true;endT=3.5;}
function ceremony(){ghost.off();toast('');$('radiotxt').textContent='';if(cfg.ta||cfg.duel){showResult();return;}state='podium';skPos.fill(0);skG.attributes.position.needsUpdate=true;cars.forEach(c=>c.root.visible=false);stage=podium(scene,result.order.slice(0,3));
 const w=result.order[0];cfg.winner=(w.player?'나':w.name)+' 우승!';intro.play('podium',camera,me,cars,cfg,showResult);}
function showResult(){state='result';if(cfg.duel)result.gaps=result.order.map(c=>c.player?(result.place===1?'WINNER':'+'+(result.time-cars[1].finished).toFixed(2)):result.place===1?(c.finished?'+'+(c.finished-result.time).toFixed(2):'달리는 중'):'WINNER');const R=result,row=(n,c,v)=>`<div class="${c.player?'me':''}"><b>${n}</b><span>${c.player?'나':c.name}</span><em>${v}</em></div>`;
 let html=`<h2>${cfg.ta?'⏱ 타임어택':cfg.surv?(R.place===1?'👑 최후의 1인':'💀 '+R.place+'위 탈락'):R.place===1?'🏆 우승':'P'+R.place+' 피니시'}</h2><p>${cfg.surv?'':'총 '+fmt(R.time)+' · '}베스트 랩 ${fmt(R.best)} · 역대 ${fmt(R.saved)}<br><strong>상금 +${R.prize.toLocaleString()} CR</strong>${R.bonus?' (보너스 '+R.bonus.toLocaleString()+')':''}</p>`;
 if(!cfg.ta&&R.stats){const S=R.stats,pts=(13-R.place)*5+Math.min(S.pass,10)*3+(S.hit?Math.max(0,10-S.hit*3):15),g=pts>=85?'S':pts>=65?'A':pts>=45?'B':'C';html+=`<div class="report"><b class="g${g}">${g}</b><span>최고속<em>${S.top}</em></span><span>추월<em>${S.pass}</em></span><span>충돌<em>${S.hit}</em></span></div>`;}
 {const next=CARS.filter(c=>!garage.owns(c.id)).sort((a,b)=>a.price-b.price)[0];if(next&&!cfg.ta){const k=Math.min(1,garage.money/next.price);html+=`<div class="nextcar${k>=1?' ready':''}"><i style="width:${k*100|0}%"></i><span>${k>=1?'🔓 '+next.name+' 살 수 있어! (MY CAR)':'다음 차 '+next.name+'까지 '+(next.price-garage.money).toLocaleString()+' CR'}</span></div>`;}}
 if(cfg.duel){const[a,b]=duel.score;if(a+b)html+=`<p class="dayres">⚔ 친구 전적 &nbsp;나 ${a} : ${b} 친구</p>`;}
 if(R.dare)html+=`<p class="dayres">${R.dare.won?'🎉 친구 기록 격파!':'😤 친구 기록 '+fmt(R.dare.time)+' 못 깼어. 다시!'}</p>`;html+=R.day.html+R.xp.html;
 $('dare').hidden=!(R.best>0);
 if(R.rival)html+=`<p class="rivalr">⚔ 라이벌 ${R.rival} ${R.beat?'격파! +1,500':'에게 졌어'}</p>`;if(R.fresh?.length)html+=`<div class="awards">${R.fresh.map(a=>`<span class="award">${a.name} +${a.pay.toLocaleString()}</span>`).join('')}</div>`;
 if(!cfg.ta)html+=`<div class="tbl cls">${R.order.map((c,i)=>row(i+1,c,R.gaps[i])).join('')}</div>`;
 if(cfg.champ){const t=champ.table(cars);html+=`<h3>${champ.over?'최종 순위 — 챔피언 '+(t[0].c.player?'나! 👑':t[0].c.name):'챔피언십 '+champ.round+'/'+ROUNDS.length}</h3><div class="tbl">${t.map((x,i)=>row(i+1,x.c,x.p+'pt')).join('')}</div>`;}
 $('result').innerHTML=html;$('end').dataset.place=cfg.ta?0:R.place;$('rep').hidden=cfg.duel||rec.length<5;$('dare').hidden=!!cfg.duel||$('dare').hidden;$('again').hidden=!!cfg.duel&&!duel.active;$('again').textContent=cfg.champ?(champ.over?'새 시즌 시작':'다음 라운드'):'다시 레이스';if(cfg.duel)againLabel();$('end').hidden=false;}
function startReplay(){if(rec.length<5)return;feel.reset();pitReset();sft.reset();state='replay';stage?.dispose();stage=null;ghost.off();cars.forEach(c=>c.root.visible=!c.out);firstPerson(false);camera.near=.3;$('end').hidden=true;$('rbar').hidden=false;camera.clearViewOffset();rec.start();}
function stopReplay(){state='result';$('rbar').hidden=true;$('end').hidden=false;camPos.set(0,0,0);}
$('rep').onclick=startReplay;$('rstop').onclick=stopReplay;
function tick(dt){
 if(state==='race')extra.start(dt,me,boostKey());
 fun.update(dt,me,cars,state==='race'&&!cfg.ta&&!me.finished);const passed=fun.passes;stat.pass+=passed;if(state==='race'&&!me.finished)stat.top=Math.max(stat.top,me.v);mission.update(dt,me,passed,state==='race'&&!cfg.ta&&!me.finished&&!sft.on&&!pitPhase);
 if(state==='count'&&countT>=0){countT+=dt;const n=Math.min(5,Math.floor(countT/0.8));world.lamps.forEach((l,i)=>l.emissiveIntensity=i<n?8:0);
  if(n&&countT-dt<(n)*0.8&&countT>=n*0.8)audio.beep(620,.14);
  [...$('lights').children].forEach((e,i)=>e.classList.toggle('on',i<n));
  if(countT>5){state='race';if(cfg.duel)duelT0=performance.now();world.lamps.forEach(l=>l.emissiveIntensity=0);$('lights').hidden=true;toast('GO!');{const r=cars.find(c=>c.rival);if(r)radio('오늘의 라이벌은 '+r.name+'. 꼭 이겨!');}audio.beep(1240,.5);extra.go(boostKey());}}
 else if(state==='race'||state==='done'){time+=dt;for(const c of cars)if(!c.out&&!c.remote)step(c,dt);if(cfg.duel){const o=cars[1];duel.update(dt,me,o);o.idx=nearest(o.x,o.z,o.idx);o.d=(o.x-pts[o.idx].x)*Math.cos(o.h)-(o.z-pts[o.idx].z)*Math.sin(o.h);o.lap=Math.floor(o.prog/LEN)+1;place(o,dt);}collide();items.update(dt,cars,order,state==='race');pads.update(dt,cars);if(cfg.surv&&state==='race')knockout(dt);rec.record(dt,cars);if(cfg.ta){ghost.update(dt,me,time-me.lapStart,state==='race'&&me.lap>0);}ranking();if(state==='race'){if(storm.update(1/120,time,world)){pop('🌧️ 비 온다!');radio('비가 오기 시작했어. 피트에서 레인 타이어로 바꿔');tv.place(world.indoor,true);}sectors();if(!itemsOn)engineer(1/120);stallT=me.v<2&&!me.thr&&!me.brk&&!pitPhase&&!me.finished?stallT+dt:0;$('tg').classList.toggle('hint',stallT>3);if(stallT>3&&stallT<3+dt*1.5)toast(cfg.mobile?'👉 GAS를 꾹 눌러!':'👉 ↑ 키를 눌러 가속!');if(sft.update(dt)){toast('🟢 GREEN FLAG');radio('그린 플래그! 다시 달려');}}
  if(pitPhase){const k=pitPhase==='stop'?pitK:pitPhase==='in'?-1:2;if(k<=1)crew.pose(k,time);else if(Math.abs(me.idx*DS-pitBox)>60)crew.hide();else crew.pose(-1,time);me.body.position.y=pitPhase==='stop'?Math.min(.14,pitK*.9,(1-pitK)*.9):0;}emit();if((skT+=dt)>.05){skT=0;skids();}}
 if(state!=='replay')for(const c of cars)place(c,state==='race'||state==='done'?dt:0);
 tv.update(dt,order,me.lap,LAPS);if((lodT-=dt)<=0){lodT=.25;lod();}damage.update(dt);
 smoke.update(dt,-.5);dust.update(dt,.5);spk.update(dt,14);flame.update(dt,-3);}
let resN=0,resT=0;let last=performance.now(),acc=0,hudT=0,frames=0,fpsT=0,auto=true;
addEventListener('pointerdown',e=>{if(e.target.closest?.('button')&&!e.target.closest('#touch'))audio.click(e.target.closest('.tile,.go'));},true);
let lodT=0;
function lod(){for(const c of cars){if(c.player)continue;const far=c.root.position.distanceToSquared(camera.position)>(quality===2?110:quality?42:30)**2;const sh=c.root.position.distanceToSquared(camera.position)<(quality===2?110:quality?28:0)**2;if(sh!==c.sh){c.sh=sh;c.root.traverse(o=>{if(o.isMesh&&o.material.depthWrite!==false)o.castShadow=sh;});}if(far===c.far)continue;c.far=far;
  for(const w of c.wheels){w.spin.children.forEach((o,i)=>{if(i>0)o.visible=!far;});w.piv.children.forEach(o=>{if(o.isMesh)o.visible=!far;});}}}
let photoWas=null;const photo=makePhoto({camera,renderer,draw:()=>draw(),fx,target:()=>me,others:()=>cars.filter(c=>c!==me).map(c=>c.root),
 enter(from){photoWas={q:quality,fov:camera.fov,x:me.x,z:me.z,h:me.h,p:me.root.position.clone(),ry:me.root.rotation.y,vis:me.root.visible};if(from==='end'){me.dmg&&damage.repair(me);const q=at(80,0);me.x=q.p.x;me.z=q.p.z;me.h=q.h;me.root.position.set(q.p.x,0,q.p.z);me.root.rotation.y=q.h;world.dl.position.copy(me.root.position).addScaledVector(world.sun,120);world.dl.target.position.copy(me.root.position);}$('pause').hidden=true;$('end').hidden=true;firstPerson(false);me.root.visible=true;for(const c of cars)if(c.tag)c.tag.visible=false;setQuality(2);},
 leave(from){const w=photoWas;me.x=w.x;me.z=w.z;me.h=w.h;me.root.position.copy(w.p);me.root.rotation.y=w.ry;me.root.visible=w.vis;setQuality(photoWas.q);camera.fov=photoWas.fov;camera.updateProjectionMatrix();$(from).hidden=false;}});
$('photo1').onclick=()=>photo.open('pause');$('photo2').onclick=()=>photo.open('end');
const coach=makeCoach();
$('brag').onclick=()=>{const R=result;if(!R)return;const w={p:me.root.position.clone(),ry:me.root.rotation.y,vis:me.root.visible,fov:camera.fov,cp:camera.position.clone(),cq:camera.quaternion.clone()},q=at(80,0);me.dmg&&damage.repair(me);firstPerson(false);me.root.visible=true;me.root.position.set(q.p.x,0,q.p.z);me.root.rotation.y=q.h;for(const c of cars)if(c.tag)c.tag.visible=false;
 const a=q.h+.65,dist=camera.aspect<1?11.5:7.8;camera.clearViewOffset();camera.fov=38;camera.position.set(q.p.x+Math.sin(a)*dist,camera.aspect<1?2.3:1.6,q.p.z+Math.cos(a)*dist);camera.lookAt(q.p.x,.5,q.p.z);camera.updateProjectionMatrix();world.dl.position.copy(me.root.position).addScaledVector(world.sun,120);world.dl.target.position.copy(me.root.position);
 $('shotimg').src=brag({renderer,draw,info:{title:cfg.duel?(R.place===1?'1대1 승리 🏆':'1대1 패배'):cfg.ta?'타임어택':R.place===1?'우승 🏆':'P'+R.place+' / 12',track:TRACK_NAMES[cfg.track]+' 서킷',rows:[['총 시간',fmt(R.time)],['베스트 랩',fmt(R.best)],['최고속',(R.stats?.top??'-')+' km/h']]}});me.root.position.copy(w.p);me.root.rotation.y=w.ry;me.root.visible=w.vis;camera.fov=w.fov;camera.position.copy(w.cp);camera.quaternion.copy(w.cq);camera.updateProjectionMatrix();$('shotclose').textContent='닫기';$('shotnote').textContent='';$('shot').hidden=false;};
$('dare').onclick=async()=>{const R=result;if(!R||!(R.best>0))return;const note=await sendDare(`SPEED F1 ${TRACK_NAMES[cfg.track]} 서킷 베스트 랩 ${fmt(R.best)}. 깰 수 있어?`,dareLink(cfg.track,cfg.weather,R.best));if(note)$('dare').textContent=note;};
const dayShow=()=>{$('awlist').innerHTML=daily.html();$('awards').hidden=false;};
let duelT0=0;
const duel=makeDuel({
 myCar(){const c=garage.build(garage.car);return {body:c.body,trim:c.trim,id:c.id};},
 setup(){const t=single.track<RT?single.track:Math.random()*RT|0,w=single.weather<RW?single.weather:Math.random()*RW|0;return {track:t,weather:w};},
 begin(s,f){setItems(false);audio.init();audio.stopMusic();if(photo.active)photo.close();$('shot').hidden=$('awards').hidden=true;if(state!=='menu')toMenu0(true);cfg.champ=cfg.ta=cfg.surv=0;cfg.duel=1;cfg.track=s.track<TRACK_NAMES.length?s.track:0;cfg.weather=s.weather;rebuild();
  const o=cars[1],look=CARS.find(c=>c.id===f.id)||CARS[0],nm=makeCar(f.body,f.trim,7);decorate(nm,{...look,body:f.body,trim:f.trim});scene.remove(o.root);Object.assign(o,nm,{color:f.body,name:'친구'});scene.add(o.root);
  reset();thin();$('menu').hidden=true;$('end').hidden=true;$('pause').hidden=true;grid();countT=-99;toast('친구 기다리는 중…');},
 go(){countT=0;toast('');$('emo').hidden=false;},
 asked(){againLabel();emoShow('친구: 한 판 더! 🔁');},
 emote(i){emoShow('친구 '+EMO[i]);},
 finished(time,best){const o=cars[1];o.finished=time;o.best=best;o.place=me.finished&&me.finished<time?2:1;
  if(result&&me.finished&&(state==='done'||state==='result')){if(time<me.finished&&result.place===1){result.place=me.place=2;}result.order=[...result.order].sort((a,b)=>(a.finished||1e9)-(b.finished||1e9));if(state==='result')showResult();}
  else if(!me.finished)toast('🏁 친구가 먼저 들어왔어! 끝까지 달려');},
 lost(){$('emo').hidden=true;if(state==='result'||state==='done'){$('again').hidden=true;toast('친구 연결이 끊겼어');return;}toMenu();alert('친구 연결이 끊겼어');}});
const toMenu0=keep=>toMenu(keep);
const EMO=['👍','😂','🔥','😝'];let emoT=0;
const emoShow=s=>{$('emob').textContent=s;$('emob').hidden=false;clearTimeout(emoT);emoT=setTimeout(()=>$('emob').hidden=true,1800);};
const againLabel=()=>{$('again').textContent=duel.want?'친구 기다리는 중…':duel.theirWant?'🔁 친구가 재대결 원해!':'🔁 재대결';};
$('emo').innerHTML=EMO.map((e,i)=>`<button data-i="${i}">${e}</button>`).join('');
$('emo').onpointerdown=e=>{const i=e.target.dataset.i;if(i===undefined)return;e.preventDefault();e.stopPropagation();if(duel.emote(+i))emoShow('나 '+EMO[i]);};
function frame(now){const dt=Math.min(0.1,(now-last)/1000);last=now;
 if(photo.active){photo.frame();requestAnimationFrame(frame);return;}
 if(state!=='pause'){acc+=dt*(cfg.duel?1:drama.scale(dt));drama.race(dt,me,order,LAPS,state==='race',items.on);drama.update(dt,{spots:world.flashSpots,night:world.night,indoor:world.indoor,target:order[0]||me,state});while(acc>=1/120){tick(1/120);acc-=1/120;}if(intro.active){camera.clearViewOffset();intro.update(dt,camera);}else if(state==='replay'){if(!rec.update(dt,cars,camera,me))stopReplay();world.dl.position.copy(me.root.position).addScaledVector(world.sun,120);world.dl.target.position.copy(me.root.position);}else{jolt=feel.update(dt,me,fp,world.wet,state==='race');cam(dt);}if(fp&&quality&&!intro.active&&state!=='replay'&&(mirrorN=(mirrorN+1)%3)===0)cockpit.mirrors(renderer,scene,me,[me.root]);if(intro.active)world.dl.position.copy(me.root.position).addScaledVector(world.sun,120),world.dl.target.position.copy(me.root.position);
  hudT-=dt;if(hudT<0&&state!=='menu'){hudT=PHONE?0.1:0.05;frame.rpm=hud();}
  if(radioT>0&&state!=='pause'){radioT-=dt;if(radioT<=0)$('radiotxt').textContent='';}
  if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').textContent='';}
  if(!intro.active){const live=state==='count'||state==='race'||state==='done';audio.update(live?(state==='count'?.12+((key.ArrowUp||key.KeyW||touch.g)?.55+Math.random()*.1:0):frame.rpm??.1):0,live?(state==='count'?!!(key.ArrowUp||key.KeyW||touch.g):me.thr):0,live?me.v:0,me.slip,me.off);
    let nd=99,no=null;if(live)for(const o of cars){if(o===me)continue;const d=Math.hypot(o.x-me.x,o.z-me.z);if(d<nd){nd=d;no=o;}}
    audio.ambient(live&&me.slip>.9&&me.v>35&&!me.off?.18:0,live&&feel.kerb,live?(me.prog<0||((me.idx*DS)>LEN-260||(me.idx*DS)<180)?1:.3):state==='podium'||state==='intro'?.8:0,live?me.v:0);
    audio.passing(nd,no?Math.abs(no.v-me.v)*(no.prog<me.prog?1:-1):0,no?.35+(no.v%12)/12*.65:0);audio.setIndoor(!!world.indoor);}}
 fx.uniforms.speed.value=state==='race'?Math.max(0,(me.v-40)/55):0;
 gp.update(dt);carLights();coach.update(dt,state==='race',(state==='race'||state==='count')&&document.body.classList.contains('mobile'));if(state!=='pause'&&real.update(dt,me,state==='race')){shake=Math.min(1,shake+.1);audio.shift();buzz(12);}if(state!=='pause')trail.update(dt,me,state==='race'&&(me.boost||me.nitro>0),me.nitro>0);extra.tags(cars,me,state==='race'||state==='count');rainUpdate(dt);world.details.update(now/1000,view?"garage":state);boom(dt);{const ex=renderer.toneMappingExposure;if(frameShow(dt))renderer.toneMappingExposure=1;draw();renderer.toneMappingExposure=ex;}
 if(state==='done'&&endT>0&&(endT-=dt)<=0)ceremony();
 if(state==='race'||state==='count'){resN++;resT+=dt;if(resT>1.5){const fps=resN/resT;resN=resT=0;const next=fps<45?Math.max(.6,resScale*.85):fps>57?Math.min(1,resScale*1.08):resScale;if(Math.abs(next-resScale)>.01){resScale=next;resize();}}}
 // drop to light graphics once if the device cannot keep up
 if(auto&&state==='race'){frames++;fpsT+=dt;if(fpsT>4){if(frames/fpsT<40&&quality){setQuality(quality-1);frames=0;fpsT=0;}else auto=false;}}
 requestAnimationFrame(frame);}
const gp=makePad({root:document,driving:()=>state==='race'||state==='count',act:{skip:()=>intro.active&&intro.skip(),cam:()=>cycleCam(),pause:()=>pause(),item:()=>useItem()}});
// boot title -> opening film -> menu
function toTitleMenu(){reset();state='menu';label();audio.stopMusic();camPos.set(0,0,0);$('menu').hidden=false;}
function opening(){cfg.carName=garage.car.name;audio.init();audio.mute(false);audio.music();$('boot').hidden=true;$('menu').hidden=true;reset();state='intro';intro.play('open',camera,me,cars,cfg,toTitleMenu);}
// first-run survey: picks phone or computer settings before the opening film
const SURVEY=[['dev','뭘로 할 거야?',[['📱','휴대폰','큰 버튼 · 자동 가속 · 부드러운 화면',1],['💻','컴퓨터','방향키 · 최고 그래픽',0]]],
 ['skill','레이싱 게임 해봤어?',[['🐣','처음이야','느긋한 상대 · 운전 도움 켬',0],['🏎','좀 해봤어','보통 상대 · 운전 도움 켬',1],['👑','고수','빠른 상대 · 도움 끔',2]]],
 ['steer','조작은 뭐가 좋아?',[['◀▶','화살표','누르면 꺾임',0],['🛞','핸들','잡고 돌리기',1]]],
 ['cam','어디서 볼래?',[['🎥','차 뒤에서','앞이 잘 보임',0],['🪖','운전석','실감 나는 1인칭',2]]]];
let ans={},qi=0;
function ask(){const list=SURVEY.filter(q=>q[0]!=='steer'||ans.dev===1),[,title,opts]=list[qi];$('sN').textContent=(qi+1)+' / '+(ans.dev===0?3:4);$('sQ').textContent=title;
 $('sA').innerHTML=opts.map(([i,n,d,v])=>`<button data-v="${v}"><i>${i}</i><b>${n}</b><small>${d}</small></button>`).join('');}
function survey(){ans={};qi=0;audio.init();$('boot').hidden=true;$('menu').hidden=true;$('survey').hidden=false;ask();}
$('sA').onclick=e=>{const b=e.target.closest('button');if(!b)return;const list=SURVEY.filter(q=>q[0]!=='steer'||ans.dev===1);ans[list[qi][0]]=+b.dataset.v;
 if(ans.dev===1&&qi===0){try{const d=document.documentElement;d.requestFullscreen?.().then(()=>screen.orientation?.lock?.('landscape').catch(()=>{})).catch(()=>{});}catch(e){}}
 if(++qi<SURVEY.filter(q=>q[0]!=='steer'||ans.dev===1).length){ask();return;}
 const phone=ans.dev===1;Object.assign(cfg,{survey:1,mobile:phone?1:0,ag:phone?1:0,diff:ans.skill,sa:ans.skill<2?1:0,as:ans.skill<2?1:0,steer:ans.steer??0,cam:ans.cam,q:phone?0:2});
 assist=!!cfg.as;$('assist').textContent='브레이크 보조: '+(assist?'켬':'끔');camMode=cfg.cam;setQuality(cfg.q);document.body.classList.toggle('mobile',phone);steerMode();store();label();$('survey').hidden=true;opening();};
document.body.classList.toggle('mobile',!!cfg.mobile);$('resurvey').onclick=survey;
$('boot').onclick=()=>cfg.survey?opening():survey();$('replay').onclick=opening;$('skip').onclick=()=>intro.skip();
addEventListener('keydown',e=>{if(e.repeat||!['Enter','Space','Escape'].includes(e.code))return;if(intro.active){e.preventDefault();intro.skip();}else if(!$('boot').hidden){e.preventDefault();$('boot').click();}});
let loading=false;
function start(roll=true){if(loading)return;loading=true;audio.init();audio.stopMusic();$('loading').hidden=false;requestAnimationFrame(()=>setTimeout(()=>{loading=false;$('loading').hidden=true;begin(roll);},30));}
function begin(roll){if(cfg.champ&&champ.over)champ.reset();sync(roll);reset();$('menu').hidden=true;$('end').hidden=true;$('pause').hidden=true;$('hud').hidden=true;state='intro';intro.play('race',camera,me,cars,cfg,grid);}
function grid(){camPos.set(0,0,0);me.prevPos=null;state='count';$('menu').hidden=true;$('end').hidden=true;$('pause').hidden=true;$('hud').hidden=false;$('lights').hidden=false;toast('');}
$('start').onclick=()=>play(0,0);$('lvbadge').onclick=dayShow;$('champb').onclick=()=>play(1,0);$('tab').onclick=()=>play(0,1);$('survb').onclick=()=>play(0,0,1);$('awb').onclick=()=>{$('awlist').innerHTML=`<h2>🏅 업적 ${awards.count}/${awards.total}</h2>`+awards.html();$('awards').hidden=false;};$('awclose').onclick=()=>$('awards').hidden=true;$('arcade').onclick=()=>{setItems(true);start();};$('again').onclick=()=>{if(cfg.duel){duel.again();againLabel();}else start();};$('restart').onclick=()=>{audio.mute(false);start(false);};$('setb').onclick=()=>{$('more').hidden=!$('more').hidden;$('setb').textContent=$('more').hidden?'⚙ 설정':'⚙ 설정 닫기';};
$('resume').onclick=pause;$('pbtn').onclick=pause;$('cbtn').onclick=cycleCam;$('rbtn').onclick=respawn;$('pitb').onclick=pitToggle;$('slot').addEventListener('pointerdown',e=>{e.preventDefault();useItem();});
// little circuit map on the menu
function preview(){const cv=$('tprev'),g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);
 if(single.track>=RT){g.fillStyle='#fff';g.font='italic 900 24px Arial';g.textAlign='center';g.fillText('RANDOM',cv.width/2,cv.height/2+2);g.fillStyle='#8a93ad';g.font='900 13px Arial';g.fillText('서킷 랜덤',cv.width/2,cv.height/2+24);return;}
 const xs=pts.map(p=>p.x),zs=pts.map(p=>p.z),x1=Math.max(...xs),x0=Math.min(...xs),z0=Math.min(...zs),z1=Math.max(...zs),k=Math.min((cv.width-16)/(x1-x0),(cv.height-16)/(z1-z0)),ox=(cv.width-(x1-x0)*k)/2,oz=(cv.height-(z1-z0)*k)/2;
 g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](ox+(x1-p.x)*k,oz+(p.z-z0)*k));g.closePath();g.lineWidth=6;g.strokeStyle='#e10600';g.stroke();g.lineWidth=2;g.strokeStyle='#fff';g.stroke();}
function label(){money();show.setCar(garage.build(garage.car));$('carName').textContent=garage.car.name;$('tyre').textContent='타이어: '+TYRE[cfg.tyre][0];$('radio').textContent='무전: '+(cfg.radio?'켬':'끔');$('dmgb').textContent='파손: '+DMG[cfg.dmg][0];$('champSub').textContent=champ.over?'새 시즌':'라운드 '+(champ.round+1)+'/'+ROUNDS.length;{const k='f1best'+(single.track<RT?single.track:cfg.track);let b=0;try{b=+localStorage.getItem(k)||0;}catch(e){}$('taSub').textContent=b?'기록 '+fmt(b):'고스트와 대결';}{const c=garage.build(garage.car);$('carBars').innerHTML=[['가속',c.acc],['최고속',1+(c.top-1)*3],['접지',1+(c.grip-1)*1.6],['제동',1+(c.brk-1)*1.5]].map(([n,v])=>`<div><span>${n}</span><i><u style="width:${Math.min(100,Math.round(30+(v-1)/.45*70))}%"></u></i></div>`).join('');}preview();$('wipe').hidden=!champ.round;$('wipe').textContent='시즌 초기화';$('track').textContent='서킷: '+(cfg.champ?TRACK_NAMES[cfg.track]:TRACK_NAMES[single.track]??'🎲 랜덤');$('weather').textContent='날씨: '+(WEATHER_NAMES[single.weather]??'🎲 랜덤');$('diff').textContent='난이도: '+DIFF[cfg.diff][0];}
function pick(k,n){if(k==='track'||k==='weather'){single[k]=(single[k]+1)%n;store();sync(false);reset();return;}cfg[k]=(cfg[k]+1)%n;store();label();reset();}
let gi=0;
const money=()=>{for(const e of document.querySelectorAll('.money'))e.textContent=garage.money.toLocaleString()+' CR';};
let thumbs=null;
function showList(){const own=CARS.filter(x=>garage.owns(x.id)).length;$('gCount').textContent='보유 차량 '+own+' / '+CARS.length;
 thumbs??=show.thumbs(CARS.map(x=>garage.build(x)));
 $('gThumbs').innerHTML=CARS.map((x,i)=>`<button data-i="${i}" class="${i===gi?'on':''}${garage.owns(x.id)?'':' lock'}" aria-label="${x.name}"><img src="${thumbs[i]}" alt=""></button>`).join('');
 const c=garage.build(CARS[gi]),has=garage.owns(c.id);$('gQuick').hidden=!has;$('gQuick').innerHTML='<b>🎨 색상</b>'+PAINTS.slice(0,7).map(v=>`<button class="sw${v===c.body?' on':''}" data-v="${v}" style="background:#${v.toString(16).padStart(6,'0')}"></button>`).join('');
 $('gRace').disabled=!has;}
function showCar(){const c=garage.build(CARS[gi]);equip(c);show.setCar(c);showList();$('gName').textContent=c.name;$('gName').textContent=c.name;$('gEng').textContent=c.engine+' 엔진';
 const bar=(n,v)=>`<div><span>${n}</span><i><u style="width:${Math.min(100,Math.round(30+(v-1)/.45*70))}%"></u></i></div>`;$('gStats').innerHTML=bar('⚡ SPEED',1+(c.top-1)*3)+bar('◎ HANDLING',1+(c.grip-1)*1.6)+bar('▲ ACCEL',c.acc)+bar('● BRAKING',1+(c.brk-1)*1.5);
 const own=garage.owns(c.id);shop(c,own);const b=$('gBuy'),cur=garage.car.id===c.id;b.textContent=cur?'사용 중':own?'이 차 타기':c.price.toLocaleString()+' CR 구매';b.disabled=cur||(!own&&garage.money<c.price);$('gDots').textContent=CARS.map((x,i)=>i===gi?'●':'○').join(' ');money();}
let tab=0;
function shop(c,own){document.querySelectorAll('#gTabs button').forEach((b,i)=>b.classList.toggle('on',i===tab));
 $('gStats').hidden=tab!==0;$('gTune').hidden=tab!==1;$('gPaint').hidden=tab!==2;$('gBuy').hidden=tab!==0&&own;
 const locked=own?'':'<p>먼저 이 차를 구매해야 함</p>',t=garage.tune(c.id);
 $('gTune').innerHTML=locked||PARTS.map(([k,n,d])=>{const L=t[k],cost=COSTS[L];return `<div><span>${n}<small>${d}</small></span><i>${'■'.repeat(L)}${'□'.repeat(5-L)}</i><button data-up="${k}" ${cost===undefined||garage.money<cost?'disabled':''}>${cost===undefined?'MAX':cost.toLocaleString()}</button></div>`;}).join('');
 const sw=(k,cur,list)=>list.map(v=>`<button class="sw${v===cur?' on':''}" data-k="${k}" data-v="${v}" style="background:${v?'#'+v.toString(16).padStart(6,'0'):'#222'}">${v?'':'✕'}</button>`).join('');
 $('gPaint').innerHTML=locked||`<b>차체</b><div class="sws">${sw('body',c.body,PAINTS)}</div><b>포인트</b><div class="sws">${sw('trim',c.trim,PAINTS)}</div><b>바닥 네온</b><div class="sws">${sw('glow',c.glow||0,[0,0x00e5ff,0xff2bd6,0x39ff14,0xff6a00,0x8a5cff,0xffd35a])}</div>`;}
const blip=()=>{audio.init();audio.setEngine(garage.build(CARS[gi]).cyl);audio.rev();};
$('gThumbs').addEventListener('click',e=>{if(e.target.dataset.i!==undefined)blip();});$('gPrev').addEventListener('click',blip);$('gNext').addEventListener('click',blip);
$('gL').onclick=()=>$('gPrev').click();$('gR').onclick=()=>$('gNext').click();$('gTabs').onclick=e=>{const i=e.target.dataset.tab;if(i!==undefined){tab=+i;showCar();}};
$('gTune').onclick=e=>{const k=e.target.dataset.up;if(k&&garage.upgrade(CARS[gi].id,k)){audio.init();showCar();}};
$('gPaint').onclick=e=>{const {k,v}=e.target.dataset;if(k&&garage.paint(CARS[gi].id,k,+v)){thumbs=null;showCar();}};
function openGarage(){tab=0;view=1;gi=CARS.indexOf(garage.car);$('menu').hidden=true;$('garage').hidden=false;cars.forEach(c=>c.root.visible=c===me);showCar();}
function closeGarage(){view=0;$('garage').hidden=true;$('menu').hidden=false;cars.forEach(c=>c.root.visible=true);equip(garage.build(garage.car));show.setCar(garage.build(garage.car));label();}
$('garageBtn').onclick=openGarage;$('gBack').onclick=closeGarage;
$('gThumbs').onclick=e=>{const b=e.target.closest('button');if(b){gi=+b.dataset.i;showCar();}};
$('gQuick').onclick=e=>{const v=e.target.dataset.v;if(v!==undefined&&garage.paint(CARS[gi].id,'body',+v)){thumbs=null;showCar();}};
$('gRace').onclick=()=>{if(!garage.owns(CARS[gi].id))return;garage.take(CARS[gi]);closeGarage();play(0,0);};
{let x=null;const c=renderer.domElement;c.addEventListener('pointerdown',e=>x=e.clientX);addEventListener('pointerup',()=>x=null);
 $('garage').addEventListener('pointerdown',e=>{if(e.target.id==='garage')x=e.clientX;});addEventListener('pointermove',e=>{if(x!==null&&view){show.drag((e.clientX-x)*.01);x=e.clientX;}});}
$('gPrev').onclick=()=>{gi=(gi+CARS.length-1)%CARS.length;showCar();};$('gNext').onclick=()=>{gi=(gi+1)%CARS.length;showCar();};
$('gBuy').onclick=()=>{if(garage.take(CARS[gi]))showCar();};
function store(){try{localStorage.setItem('apexcfg',JSON.stringify({...cfg,tsel:single.track,wsel:single.weather}));}catch(e){}}
function sync(roll){const t=cfg.track,w=cfg.weather;applyMode(roll);if(t!==cfg.track||w!==cfg.weather)rebuild();label();}
const play=(champOn,ta,sv=0)=>{setItems(false);cfg.champ=champOn;cfg.ta=ta;cfg.surv=sv;store();start();};
let wipeArm=0;$('wipe').onclick=()=>{if(performance.now()-wipeArm>3000){wipeArm=performance.now();$('wipe').textContent='한 번 더 누르면 삭제';return;}champ.reset();sync();};
$('track').onclick=()=>pick('track',RT+1);$('weather').onclick=()=>pick('weather',RW+1);$('diff').onclick=()=>pick('diff',3);$('dmgb').onclick=()=>pick('dmg',3);$('tyre').onclick=()=>pick('tyre',3);$('radio').onclick=()=>pick('radio',2);$('agb').onclick=()=>{cfg.ag=cfg.ag?0:1;store();agLabel();};$('fsb').onclick=$('fsp').onclick=fullscreen;$('sab').onclick=()=>{cfg.sa=cfg.sa?0:1;store();saLabel();};$('steerb').onclick=()=>{cfg.steer=cfg.steer?0:1;store();steerMode();};camMode=cfg.cam;steerMode();label();
const toMenu=keep=>{if(keep!==true)duel.leave();$('emo').hidden=true;setItems(false);cfg.champ=cfg.ta=cfg.surv=cfg.duel=0;store();quiet();$('rbar').hidden=true;intro.skip();state='menu';audio.mute(false);reset();sync();label();$('menu').hidden=false;$('end').hidden=true;$('pause').hidden=true;$('hud').hidden=true;$('lights').hidden=true;$('toast').textContent='';};
$('home1').onclick=$('home2').onclick=toMenu;
$('qual').onclick=()=>{auto=false;setQuality((quality+1)%3);cfg.q=quality;store();};
$('assist').onclick=()=>{assist=!assist;cfg.as=assist?1:0;store();$('assist').textContent='브레이크 보조: '+(assist?'켬':'끔');};
if(!matchMedia('(pointer:coarse)').matches)$('touch').classList.add('desk');
equip(garage.build(garage.car));reset();label();requestAnimationFrame(frame);
// opened from a friend's link: set their circuit and offer the run
{const d=readDare(location.search,TRACK_NAMES.length);if(d){dare=d;$('darebar').hidden=false;$('daretext').textContent=`📨 도전장 · ${TRACK_NAMES[d.track]} · ${fmt(d.time)} 깨기`;
 $('darego').onclick=()=>{single.track=d.track;single.weather=d.weather;cfg.track=-1;store();sync(false);reset();play(0,1);};$('darex').onclick=()=>{$('darebar').hidden=true;dare=null;};}}
window.__g={get res(){return resScale;},bench(n=6){const gl=renderer.getContext(),px=new Uint8Array(4),t=performance.now();for(let i=0;i<n;i++){draw();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);}return (performance.now()-t)/n;},renderer,composer,bloom,pads,surv,scene,drama,rec,ghost,replay:startReplay,audio,garage,equip,CARS,get spec(){return spec},cars,start,skip:()=>intro.skip(),opening,intro,get state(){return state},cfg,damage,pit(){const q=at(LEN-120,HW+4);return {x:q.p.x,z:q.p.z,h:q.h,i:q.i};},info(){renderer.info.autoReset=false;renderer.info.reset();composer.render();const i=[renderer.info.render.calls,renderer.info.render.triangles];renderer.info.autoReset=true;return i;},get radio(){return $('radiotxt').textContent},get sectors(){return secNow},tyre:TYRE,peek(a=2.4){camera.position.set(me.x+Math.sin(me.h+a)*5.2,2.6,me.z+Math.cos(me.h+a)*5.2);camera.lookAt(me.x,.4,me.z);camera.fov=45;camera.updateProjectionMatrix();},boxes:BOXES,get pitBox(){return pitBox},storm,lod,get world(){return world},tv,get cond(){return [cfg.track,cfg.weather,single.track,single.weather]},get fp(){return fp},feel,get steer(){return me.steer},pitToggle,caution,sc:sft,items,useItem,get pit_(){return [pitPhase,+pitK.toFixed(2)]},get order(){return order},get time(){return time},sim(sec){for(let i=0;i<sec*120;i++)tick(1/120);cam(0.1);hud();},cycleCam,setQuality,stopAuto(){auto=false;}};
