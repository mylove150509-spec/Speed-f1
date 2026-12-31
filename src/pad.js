// gamepad driving and console-style menu navigation (the menu part also works with the keyboard)
export const pad={a:0,g:0,b:0,e:0,on:false};
export function makePad({root,driving,act}){
 let prev=[],hold=0,blocked=false;
 // the screen that currently takes input, and its buttons in reading order
 const screen=()=>['boot','survey','pause','end','garage','menu'].map(i=>root.getElementById(i)).find(e=>e&&!e.hidden);
 const list=s=>[...s.querySelectorAll('button')].filter(b=>!b.disabled&&b.offsetParent!==null&&!b.classList.contains('side-ar'));
 function move(d){const s=screen();if(!s||s.id==='boot')return;const l=list(s);if(!l.length)return;const i=l.indexOf(root.activeElement);l[i<0?0:(i+d+l.length)%l.length].focus({focusVisible:true});}
 function ok(){const s=screen();if(!s){act.skip();return;}if(s.id==='boot'){s.click();return;}const l=list(s);if(l.includes(root.activeElement))root.activeElement.click();else l[0]?.focus({focusVisible:true});}
 function back(){const s=screen();if(s?.id==='garage')root.getElementById('gBack').click();else if(s?.id==='pause')root.getElementById('resume').click();}
 addEventListener('keydown',e=>{if(driving()||!screen())return;const d={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[e.code];if(d){e.preventDefault();move(d);}});
 return {move,ok,back,update(dt){
  // some embedded viewers forbid gamepads and throw: then simply play without one
  let p=null;if(!blocked)try{p=[...(navigator.getGamepads?.()??[])].find(x=>x&&x.connected);}catch(e){blocked=true;}pad.on=!!p;if(!p){pad.a=pad.g=pad.b=pad.e=0;prev=[];return;}
  const v=i=>p.buttons[i]?.value??0,down=i=>!!p.buttons[i]?.pressed,hit=i=>down(i)&&!prev[i],ax=p.axes[0]??0,ay=p.axes[1]??0;
  if(driving()){const s=Math.abs(ax)<.12?0:(Math.abs(ax)-.12)/.88*Math.sign(ax);pad.a=-s+(down(14)?1:0)-(down(15)?1:0);pad.g=v(7)>.15||down(0)?1:0;pad.b=v(6)>.15||down(1)?1:0;pad.e=down(2)||down(5)?1:0;
   if(hit(3))act.cam();if(hit(9))act.pause();if(hit(4))act.item();}
  else{pad.a=pad.g=pad.b=pad.e=0;const d=down(12)||down(14)||ay<-.6||ax<-.6?-1:down(13)||down(15)||ay>.6||ax>.6?1:0;
   if(!d)hold=0;else if((hold-=dt)<=0){hold=.24;move(d);}
   if(hit(0))ok();if(hit(1))back();if(hit(9)){if(screen()?.id==='pause')act.pause();else ok();}}
  prev=p.buttons.map(b=>b.pressed);}};}
