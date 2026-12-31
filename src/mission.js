// in-race missions: one at a time, pays CR, then the next one appears
export function makeMission({pop,sound,buzz}){
 const LIST=[
  {text:'2대 추월하기',need:2,pay:400,add:(dt,me,f)=>f.passes},
  {text:'300km/h 찍기',need:1,pay:300,add:(dt,me)=>me.v*3.6>=300?1:0},
  {text:'슬립스트림 4초',need:4,pay:350,add:(dt,me)=>me.tow&&me.v>30?dt:0},
  {text:'ERS 3초 쓰기',need:3,pay:300,add:(dt,me)=>me.boost?dt:0},
  {text:'25초 무충돌 질주',need:25,pay:450,keep:true,add:(dt,me,f)=>f.hit?-1e9:me.v>30?dt:0},
  {text:'DRS 6초 열기',need:6,pay:350,add:(dt,me)=>me.drs?dt:0}];
 const el=document.getElementById('mission');
 let order=[],i=0,p=0,bonus=0,wait=0,lastV=0,lastD=0,age=0,done=0,on=false,shown='';
 const show=()=>{const m=order[i%order.length],s=on&&m?`🎯 ${m.text} <b>${m.need>2?Math.floor(Math.max(0,p)/m.need*100)+'%':Math.floor(p)+'/'+m.need}</b> +${m.pay}`:'';if(s!==shown){shown=s;el.innerHTML=s;el.hidden=!s;}};
 return {
  get bonus(){return bonus;},get done(){return done;},
  reset(){order=LIST.map(m=>[Math.random(),m]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);i=p=bonus=wait=lastV=lastD=age=done=0;on=false;show();},
  update(dt,me,passes,active){on=active;const D=me.dmg,d=D.fl+D.fr+D.rear+D.engine;const hit=d>lastD+.001||lastV-me.v>9;lastD=d;lastV=me.v;
   if(!active){show();return;}if(wait>0){wait-=dt;if(wait<=0){i++;p=age=0;}show();return;}const m=order[i%order.length];
   // nobody gets stuck: swap in another one after 45 s
   if((age+=dt)>45){i++;p=age=0;}
   else if(m){p=Math.max(0,p+m.add(dt,me,{passes,hit}));if(p>=m.need){p=m.need;bonus+=m.pay;done++;wait=2.5;pop('✅ 미션 성공  +'+m.pay);sound();buzz([30,40,60]);}}show();}};}
