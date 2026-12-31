// three challenges a day, the same three for everyone who plays on that date
const POOL=[['run','레이스 2번 완주',2,r=>1],['pass','추월 15번',15,r=>r.pass],['clean','충돌 없이 완주 1번',1,r=>r.hit?0:1],['pod','3위 안에 들기 2번',2,r=>!r.ta&&r.place<=3?1:0],['miss','미션 3개 성공',3,r=>r.missions],['ta','타임어택 1번 완주',1,r=>r.ta?1:0],['win','우승 1번',1,r=>!r.ta&&r.place===1?1:0]];
const PAY=3000,today=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();};
export function makeDaily(){
 let s={};try{s=JSON.parse(localStorage.getItem('speedf1daily'))||{};}catch(e){}
 const save=()=>{try{localStorage.setItem('speedf1daily',JSON.stringify(s));}catch(e){}};
 const fresh=()=>{const day=today();if(s.day===day&&s.p)return;let x=day;const rnd=()=>(x=(x*48271)%2147483647)/2147483647,left=POOL.map((_,i)=>i),ids=[];while(ids.length<3)ids.push(left.splice(rnd()*left.length|0,1)[0]);s={day,ids,p:[0,0,0]};save();};
 const rows=()=>s.ids.map((id,i)=>{const [,name,need]=POOL[id],n=Math.min(need,s.p[i]);return {name,need,n,ok:n>=need};});
 return {
  get done(){fresh();return rows().filter(r=>r.ok).length;},
  html(){fresh();return `<h2>📅 오늘의 도전 ${this.done}/3</h2>`+rows().map(r=>`<div class="day${r.ok?' ok':''}"><b>${r.ok?'✅':'⬜'} ${r.name}</b><span>${r.n}/${r.need}</span><em>+${PAY.toLocaleString()} CR</em></div>`).join('')+'<p>매일 새로 바뀜</p>';},
  gain(r){fresh();let pay=0;const got=[];s.ids.forEach((id,i)=>{const [,name,need,f]=POOL[id];if(s.p[i]>=need)return;s.p[i]+=f(r)||0;if(s.p[i]>=need){pay+=PAY;got.push(name);}});save();return {pay,html:got.length?`<p class="dayres">📅 도전 성공: ${got.join(', ')}  +${pay.toLocaleString()} CR</p>`:''};}};}
