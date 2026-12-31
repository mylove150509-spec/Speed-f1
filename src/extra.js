// rocket start (tap boost as the lights go out) and name tags over nearby rivals
import * as THREE from 'three';
export function makeExtra({pop,cheer}){
 let t=9,held=false,done=true;
 function tag(c){const cv=document.createElement('canvas');cv.width=256;cv.height=64;const g=cv.getContext('2d');g.fillStyle='#05060ccc';g.fillRect(0,6,256,52);g.fillStyle='#ff1524';g.fillRect(0,6,c.rival?256:10,52);g.fillStyle='#fff';g.font='italic 900 36px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText((c.rival?'⚔ ':'')+c.name,133,34,230);
  const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false}));s.position.y=2.2;s.scale.set(3.6,.9,1);c.root.add(s);return s;}
 return {
  reset(){t=9;done=true;},
  go(pressed){t=0;held=pressed;done=false;},
  start(dt,me,pressed){if(done)return;t+=dt;if(!pressed)held=false;else if(!held){done=true;me.v+=t<.2?16:11;me.ers=1;pop('🚀 로켓 스타트! '+t.toFixed(2)+'초');cheer();return;}if(t>.55)done=true;},
  tags(cars,me,on){for(const c of cars){if(c===me){if(c.tag)c.tag.visible=false;continue;}const d=Math.hypot(c.x-me.x,c.z-me.z),far=c.rival?220:60,show=on&&!c.out&&d>13&&d<far;if(!show){if(c.tag)c.tag.visible=false;continue;}
    if(c.tag?.parent!==c.root)c.tag=tag(c);c.tag.visible=true;c.tag.material.opacity=Math.min(1,(far-d)/20);}}};}
