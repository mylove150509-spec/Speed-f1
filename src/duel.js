// friend 1v1: lobby with an invite code, then each phone drives its own car and streams it to the other
import {makeNet,cleanCode} from './net.js';
const num=(v,a,b,d=0)=>Number.isFinite(v)?Math.min(b,Math.max(a,v)):d;
export function makeDuel(g){
 const $=id=>document.getElementById(id);
 let role='',friend=null,active=false,sendT=0,last=null,quiet=0,helloed=false;
 let round=0,want=false,theirWant=false,mine=null,theirs=null,counted=false,score=[0,0],emoAt=0;
 const note=t=>{$('dnote').textContent=t;};
 const lobby=()=>{$('dcode').textContent='';$('dpick').hidden=false;note('친구랑 같은 게임 주소에서 열어야 해');$('duel').hidden=false;};
 const reset=()=>{net.close();role='';friend=null;last=null;helloed=false;round=0;want=theirWant=false;score=[0,0];};
 const hello=()=>({t:'hello',car:g.myCar()});
 const net=makeNet({
  onOpen(){note('연결됨! 곧 시작해');net.send(hello());},
  onClose(){const was=active;active=false;friend=null;net.close();if(was)g.lost();else{lobby();note('연결이 끊겼어');}},
  onError(m){if(!active){$('dpick').hidden=false;$('dcode').textContent='';note(m);}},
  onMessage(m){
   quiet=0;
   if(m.t==='hello'&&!helloed){helloed=true;friend={body:num(m.car?.body,0,0xffffff,0x00b8d9),trim:num(m.car?.trim,0,0xffffff,0x111111),id:String(m.car?.id||'')};
    if(role==='host')next();}
   else if(m.t==='setup'&&role==='guest'&&friend)begin({track:num(m.track,0,99)|0,weather:num(m.weather,0,3)|0},num(m.n,1,1e6,1)|0);
   else if(m.t==='re'&&active&&m.n===round){theirWant=true;if(want&&role==='host')next();else g.asked();}
   else if(m.t==='emo'&&active)g.emote(num(m.i,0,3)|0);
   else if(m.t==='go'&&active&&role==='guest')g.go();
   else if(m.t==='s'&&active&&m.n===round)last={x:num(m.x,-1e4,1e4),z:num(m.z,-1e4,1e4),h:num(m.h,-1e3,1e3),v:num(m.v,0,150),steer:num(m.st,-1,1),thr:m.th?1:0,brk:m.br?1:0,boost:!!m.bo,prog:num(m.p,-1e5,1e6),age:0};
   else if(m.t==='fin'&&active&&m.n===round){theirs=num(m.time,5,3600,3600);tally();g.finished(theirs,num(m.best,0,3600));}
  }});
 // host picks the track and starts both phones (first race and every rematch)
 function next(){const s=g.setup(),n=round+1;net.send({t:'setup',...s,n});begin(s,n);setTimeout(()=>{if(active&&round===n){net.send({t:'go'});g.go();}},900);}
 function tally(){if(counted||mine===null||theirs===null)return;counted=true;score[mine<theirs||(mine===theirs&&role==='host')?0:1]++;}
 function begin(s,n){round=n;last=null;want=theirWant=counted=false;mine=theirs=null;active=true;$('duel').hidden=true;g.begin(s,friend);}
 $('duelb').onclick=()=>{reset();lobby();};
 $('dmake').onclick=()=>{reset();role='host';$('dpick').hidden=true;note('방 만드는 중…');net.host(code=>{$('dcode').textContent=code;note('이 초대코드를 친구한테 알려줘. 들어오면 바로 시작. 코드 보내고 바로 이 화면으로 돌아와');});};
 $('djoin').onclick=()=>{const code=cleanCode($('dinput').value);if(code.length!==5){note('초대코드 5자리를 넣어');return;}reset();role='guest';$('dpick').hidden=true;note('들어가는 중…');net.join(code);};
 $('dclose').onclick=()=>{reset();$('duel').hidden=true;};
 return {
  get active(){return active;},get host(){return role==='host';},
  leave(){active=false;reset();},
  get score(){return score;},get want(){return want;},get theirWant(){return theirWant;},
  again(){if(!active||want)return;want=true;net.send({t:'re',n:round});if(theirWant&&role==='host')next();},
  emote(i){const t=performance.now();if(!active||t-emoAt<1200)return false;emoAt=t;net.send({t:'emo',i});return true;},
  finish(time,best){mine=time;net.send({t:'fin',time,best,n:round});tally();},
  // every frame while racing: send my car ~15 times a second, ease theirs toward the newest report
  update(dt,me,other){if(!active)return;if((sendT+=dt)>=1/15){sendT=0;const r=v=>Math.round(v*100)/100;net.send({t:'s',n:round,x:r(me.x),z:r(me.z),h:r(me.h),v:r(me.v),st:r(me.steer),th:me.thr?1:0,br:me.brk?1:0,bo:me.boost?1:0,p:r(me.prog)});}
   if(!last)return;last.age+=dt;const ahead=Math.min(last.age,.3),tx=last.x+Math.sin(last.h)*last.v*ahead,tz=last.z+Math.cos(last.h)*last.v*ahead,k=Math.hypot(tx-other.x,tz-other.z)>25?1:Math.min(1,dt*10);
   other.x+=(tx-other.x)*k;other.z+=(tz-other.z)*k;other.h+=Math.atan2(Math.sin(last.h-other.h),Math.cos(last.h-other.h))*k;other.v=last.v;other.steer=last.steer;other.thr=last.thr;other.brk=last.brk;other.boost=last.boost;other.prog=last.prog+last.v*ahead;}};}
