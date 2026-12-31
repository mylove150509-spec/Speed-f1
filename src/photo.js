// photo mode: freeze the race, orbit your car at full graphics, save or share a picture
const SHOTS=[['앞',.55,6.8,1.35],['옆',1.57,7.2,.9],['뒤',2.75,6.6,1.6],['바닥',.95,5,.4],['하늘',.8,8,6]];
export function makePhoto({camera,renderer,draw,fx,target,enter,leave,others}){
 const $=id=>document.getElementById(id);let on=false,dirty=false,yaw=0,dist=5,high=1,blur=false,solo=false,hid=[],from=null,url='',drag=null;
 const aim=()=>{const c=target(),a=c.h+yaw,tall=camera.aspect<1?1.85:1;camera.clearViewOffset();camera.fov=38;camera.position.set(c.x+Math.sin(a)*dist*tall,high*tall,c.z+Math.cos(a)*dist*tall);camera.up.set(0,1,0);camera.lookAt(c.x,.55,c.z);camera.updateProjectionMatrix();};
 const render=()=>{aim();const v=fx.uniforms.speed.value;fx.uniforms.speed.value=blur?.6:0;draw();fx.uniforms.speed.value=v;};
 const pick=i=>{[,yaw,dist,high]=SHOTS[i];$('phzoom').value=dist;dirty=true;};
 const picture=()=>{render();const src=renderer.domElement,c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d');g.drawImage(src,0,0);
  const s=Math.max(c.width,c.height)/28,x=s*.8,y=c.height-s*.9;g.font=`italic 900 ${s}px Arial`;g.shadowColor='#000c';g.shadowBlur=s*.3;g.fillStyle='#fff';g.fillText('SPEED ',x,y);g.fillStyle='#ff1524';g.fillText('F1',x+g.measureText('SPEED ').width,y);return c.toDataURL('image/jpeg',.92);};
 const alone=v=>{solo=v;$('phsolo').classList.toggle('on',v);if(v){hid=others().filter(o=>o.visible);for(const o of hid)o.visible=false;}else{for(const o of hid)o.visible=true;hid=[];}dirty=true;};
 const close=()=>{if(!on)return;on=false;alone(false);document.body.classList.remove('photo');$('photo').hidden=true;$('shot').hidden=true;leave(from);};
 $('phbar').innerHTML=SHOTS.map((s,i)=>`<button data-i="${i}">${s[0]}</button>`).join('');
 $('phbar').onclick=e=>{const i=e.target.dataset.i;if(i!==undefined)pick(+i);};
 $('phblur').onclick=()=>{blur=!blur;$('phblur').classList.toggle('on',blur);dirty=true;};
 $('phsolo').onclick=()=>alone(!solo);
 $('phclose').onclick=close;
 $('phsnap').onclick=()=>{url=picture();$('shotimg').src=url;$('shotclose').textContent='다시 찍기';$('shotnote').textContent='';$('shot').hidden=false;};
 $('shotclose').onclick=()=>{$('shot').hidden=true;dirty=true;};
 $('shotsave').onclick=async()=>{const note=$('shotnote');try{const url=$('shotimg').src,blob=await(await fetch(url)).blob(),file=new File([blob],'speed_f1.jpg',{type:'image/jpeg'});
   if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:'SPEED F1'});return;}const a=document.createElement('a');a.href=url;a.download='speed_f1.jpg';document.body.append(a);a.click();a.remove();note.textContent='저장이 안 되면 사진을 길게 눌러 저장해';}
  catch(e){if(e.name!=='AbortError')note.textContent='여기선 버튼 저장이 막혀 있어. 사진을 길게 눌러 저장해';}};
 const pad=$('phpad');
 pad.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];try{pad.setPointerCapture(e.pointerId);}catch(x){}});
 pad.addEventListener('pointermove',e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.01;high=Math.max(.25,Math.min(8,high+(e.clientY-drag[1])*.02));drag=[e.clientX,e.clientY];dirty=true;});
 for(const ev of ['pointerup','pointercancel'])pad.addEventListener(ev,()=>drag=null);
 $('phzoom').oninput=e=>{dist=+e.target.value;dirty=true;};
 addEventListener('resize',()=>dirty=true);
 return {get active(){return on;},close,
  open(back){if(on)return;from=back;on=true;blur=false;$('phblur').classList.remove('on');$('shot').hidden=true;$('shotnote').textContent='';document.body.classList.add('photo');$('photo').hidden=false;enter(back);pick(0);},
  frame(){if(dirty){dirty=false;render();}}};}
