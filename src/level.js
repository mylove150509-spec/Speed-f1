// driver level: every finished race gives XP, every level pays out
const TITLES=[[1,'신인'],[3,'루키'],[5,'프로'],[8,'에이스'],[12,'챔피언'],[18,'전설'],[25,'레이싱의 신']];
const need=l=>300+(l-1)*150,title=l=>TITLES.filter(t=>l>=t[0]).pop()[1];
export function makeLevel(extra=()=>''){
 let s={lv:1,xp:0};try{s={...s,...JSON.parse(localStorage.getItem('speedf1level'))};}catch(e){}
 const save=()=>{try{localStorage.setItem('speedf1level',JSON.stringify(s));}catch(e){}};
 const el=document.createElement('div');el.id='lvbadge';document.getElementById('menu').append(el);
 const bar=()=>`<div class="lvbar"><i style="width:${s.xp/need(s.lv)*100|0}%"></i></div>`;
 const badge=()=>{el.innerHTML=`<b>Lv.${s.lv}</b><span>${title(s.lv)}<small>${s.xp} / ${need(s.lv)} XP</small></span>${bar()}<em>${extra()}</em>`;};badge();
 return {refresh:badge,get lv(){return s.lv;},
  // returns what to show and how much money the new levels pay
  gain({ta,place,pass,hit,missions}){const parts=[['완주',100]];if(!ta){parts.push(['순위',(12-place)*25]);if(pass)parts.push(['추월',Math.min(pass,15)*15]);if(!hit)parts.push(['무충돌',150]);}if(missions)parts.push(['미션',missions*60]);
   const got=parts.reduce((n,p)=>n+p[1],0),from=s.lv;let pay=0;s.xp+=got;while(s.xp>=need(s.lv)){s.xp-=need(s.lv);s.lv++;pay+=s.lv*1000;}save();badge();
   return {pay,html:`<div class="lvres${s.lv>from?' up':''}">${s.lv>from?`<strong>🎉 레벨 업! Lv.${from} → Lv.${s.lv} · ${title(s.lv)} · +${pay.toLocaleString()} CR</strong>`:''}<span>Lv.${s.lv} ${title(s.lv)} · +${got} XP <small>${parts.filter(p=>p[1]).map(p=>p[0]+' '+p[1]).join(' · ')}</small></span>${bar()}</div>`};}};}
