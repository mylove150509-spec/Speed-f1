import * as THREE from 'three';
// a shower that can arrive in the middle of a dry race: light, road and sky change without rebuilding the circuit
export function makeStorm(scene,renderer,{thunder}){
 let at_=1e9,on=false,k=0,base=null,flash=0,next=6;const grey=new THREE.Color(0x6f7a86),bg=new THREE.Color();
 const el=document.getElementById('flash');
 function grab(world){const road=[],sky=[],lights=[];scene.traverse(o=>{if(o.userData.road)road.push(o.material);if(o.userData.sky)sky.push(o);if(o.isDirectionalLight||o.isHemisphereLight)lights.push([o,o.intensity]);});
  return {world,road:road.map(m=>[m,m.roughness,m.metalness,m.envMapIntensity]),sky,lights,exp:renderer.toneMappingExposure,fog:[scene.fog.color.clone(),scene.fog.near,scene.fog.far],bg:scene.background};}
 function apply(){const b=base,mix=(a,c)=>a+(c-a)*k;
  for(const [m,r,me,e] of b.road){m.roughness=mix(r,.28);m.metalness=mix(me,.25);m.envMapIntensity=mix(e,1.1);}
  for(const [l,i] of b.lights)l.intensity=i*mix(1,.45);
  renderer.toneMappingExposure=b.exp*mix(1,1.08);scene.fog.color.copy(b.fog[0]).lerp(grey,k);scene.fog.near=mix(b.fog[1],90);scene.fog.far=mix(b.fog[2],1000);
  const hide=k>.45;for(const s of b.sky)s.visible=!hide;scene.background=hide?bg.copy(grey).multiplyScalar(1.25-k*.25):b.bg;}
 return {
  get on(){return on;},get level(){return k;},
  // call after the circuit is (re)built or a race restarts
  reset(world,chance){if(base&&base.world===world&&k>0){k=0;apply();world.wet=base.wasWet;}base=null;on=false;k=0;flash=0;el.style.opacity=0;at_=chance?35+Math.random()*80:1e9;},
  start(){at_=0;},
  // returns true on the frame the rain begins
  update(dt,time,world){let began=false;
   if(!on&&time>=at_&&!world.wet&&!world.indoor){base=grab(world);base.wasWet=world.wet;on=true;world.wet=true;began=true;next=4;}
   if(on){if(k<1){k=Math.min(1,k+dt/6);apply();}
    if((next-=dt)<0){next=7+Math.random()*9;flash=.5;thunder();}
    if(flash>0){flash-=dt;el.style.opacity=flash>.38||(flash>.18&&flash<.26)?.55:0;}else el.style.opacity=0;}
   return began;}
 };
}
