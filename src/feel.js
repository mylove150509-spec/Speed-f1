// first person feel: gear change kick, kerb rumble and rain drops on the visor
import {HW} from './track.js';
export function makeFeel(canvas,cockpit){
 const g=canvas.getContext('2d');let drops=[],gear=1,kick=0,buzz=0,on=false,w=0,h=0;
 const size=()=>{w=canvas.width=innerWidth;h=canvas.height=innerHeight;};size();addEventListener('resize',size);
 return {
  get kick(){return kick;},get kerb(){return buzz>0;},get drops(){return drops.length;},
  reset(){drops=[];gear=1;kick=0;buzz=0;g.clearRect(0,0,w,h);on=false;},
  // returns the camera jolt for this frame
  update(dt,car,fp,wet,racing){
   const ng=Math.min(8,1+Math.floor(car.v/12));if(ng!==gear){if(racing&&fp){kick=ng>gear?1:-.7;cockpit.shift(ng>gear);}gear=ng;}
   kick*=Math.exp(-dt*11);
   const kerb=racing&&car.v>12&&Math.abs(car.d)>HW-.7&&Math.abs(car.d)<HW+1.6;
   if(kerb){if(buzz<=0){buzz=.12;try{navigator.vibrate?.(18);}catch(e){}}}buzz-=dt;
   if(fp&&wet){on=true;
    for(let n=dt*(14+car.v*.5);n>0;n--)if(Math.random()<n&&drops.length<150)drops.push({x:Math.random()*w,y:Math.random()*h*.75,r:1.5+Math.random()**3*6,life:1.2+Math.random()});
    g.clearRect(0,0,w,h);const k=car.v/90;
    drops=drops.filter(d=>{d.life-=dt;const dx=(d.x-w/2)*k*1.6*dt,dy=(d.y-h*.62)*k*1.6*dt+(k<.2?14*dt:0);d.x+=dx;d.y+=dy;if(d.life<=0||d.x<0||d.x>w||d.y<0||d.y>h)return false;
     g.globalAlpha=Math.min(1,d.life)*.55;g.strokeStyle='#cfe4ff';g.lineCap='round';g.lineWidth=d.r;g.beginPath();g.moveTo(d.x-dx*3,d.y-dy*3);g.lineTo(d.x,d.y);g.stroke();
     g.fillStyle='#fff';g.beginPath();g.arc(d.x-d.r*.15,d.y-d.r*.15,d.r*.22,0,7);g.fill();return true;});g.globalAlpha=1;}
   else if(on){on=false;drops=[];g.clearRect(0,0,w,h);}
   return {pitch:kick*.012,shake:kerb?.016:0};}
 };
}
