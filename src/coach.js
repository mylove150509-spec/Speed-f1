// first race only: little tags that point at the touch buttons
export function makeCoach(){
 const box=document.createElement('div');box.id='coach';box.hidden=true;document.body.append(box);let left=0,done=false;
 try{done=!!localStorage.getItem('speedf1coach');}catch(e){}
 const show=()=>{box.innerHTML='';for(const [id,t] of [['tg','누르면 출발!'],['tb','브레이크'],['tr','좌우 조종'],['te','부스트']]){const r=document.getElementById(id)?.getBoundingClientRect();if(!r?.width)continue;const s=document.createElement('span');s.textContent=t;s.style.left=Math.min(innerWidth-52,Math.max(52,r.left+r.width/2))+'px';s.style.top=r.top-8+'px';box.append(s);}box.hidden=!box.children.length;for(const s of box.children){const h=s.offsetWidth/2+6;s.style.left=Math.min(innerWidth-h,Math.max(h,parseFloat(s.style.left)))+'px';}};
 return {update(dt,racing,live){if(done)return;if(!live){box.hidden=true;return;}if(box.hidden){show();if(!left)left=8;}if(racing&&(left-=dt)<=0){done=true;box.hidden=true;try{localStorage.setItem('speedf1coach','1');}catch(e){}}}};}
