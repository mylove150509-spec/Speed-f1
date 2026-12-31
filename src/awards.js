// lifetime achievements, each pays once
const LIST=[
 ['win','🏆 첫 우승','레이스에서 1위',2000,s=>!s.ta&&!s.surv&&s.place===1],
 ['podium','🥉 첫 포디움','3위 안에 들기',1000,s=>!s.ta&&!s.surv&&s.place<=3],
 ['pass','🔥 추월 장인','한 경기에서 10번 추월',1500,s=>s.pass>=10],
 ['fast','🚀 340 돌파','최고속 340km/h',1000,s=>s.top>=340],
 ['clean','🧼 무결점','충돌 없이 끝까지 달리기',2000,s=>!s.ta&&!s.surv&&s.hit===0],
 ['rival','⚔ 라이벌 격파','라이벌보다 앞서 들어오기',1000,s=>s.beat],
 ['mission','🎯 미션 헌터','한 경기에서 미션 3개',1500,s=>s.missions>=3],
 ['last','👑 최후의 1인','서바이벌 우승',3000,s=>s.surv&&s.place===1],
 ['item','★ 아이템 왕','아이템전 우승',1500,s=>s.item&&s.place===1],
 ['time','⏱ 기록 도전','타임어택 끝까지 달리기',800,s=>s.ta]];
let got=[];try{got=JSON.parse(localStorage.getItem('speedf1ach'))||[];}catch(e){}
export const awards={
 get total(){return LIST.length;},get count(){return LIST.filter(a=>got.includes(a[0])).length;},
 // returns the ones unlocked by this race
 check(s){const fresh=LIST.filter(a=>!got.includes(a[0])&&a[4](s));if(fresh.length){got.push(...fresh.map(a=>a[0]));try{localStorage.setItem('speedf1ach',JSON.stringify(got));}catch(e){}}return fresh.map(a=>({name:a[1],pay:a[3]}));},
 html(){return LIST.map(a=>`<div class="${got.includes(a[0])?'got':''}"><b>${a[1]}</b><span>${a[2]}</span><em>${got.includes(a[0])?'✔':'+'+a[3].toLocaleString()}</em></div>`).join('');}};
