// two phones, one invite code: a direct WebRTC link, introduced by the public PeerJS broker
import {Peer} from 'peerjs';
const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',PRE='speedf1-v1-';
export const cleanCode=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);
export function makeNet({onMessage,onOpen,onClose,onError}){
 let peer=null,conn=null,timer=0;
 const opts=()=>window.__peer||{};
 const close=()=>{clearTimeout(timer);const p=peer;peer=conn=null;try{p?.destroy();}catch(e){}};
 const fail=m=>{close();onError(m);};
 const wire=c=>{conn=c;c.on('open',()=>{clearTimeout(timer);onOpen();});c.on('data',d=>{if(conn===c&&d&&typeof d==='object')onMessage(d);});
  const gone=()=>{if(conn!==c)return;close();onClose();};c.on('close',gone);c.on('error',gone);c.on('iceStateChanged',s=>{if(s==='failed'||s==='disconnected'||s==='closed')gone();});};
 const why=e=>e.type==='peer-unavailable'?'그 코드의 방이 없어. 코드를 다시 확인해':e.type==='browser-incompatible'?'이 브라우저는 1대1을 지원 안 해':'연결 실패. 인터넷이나 와이파이를 바꿔 봐';
 return {
  get open(){return !!conn?.open;},close,
  send(m){if(conn?.open)conn.send(m);},
  host(ready){close();const code=Array.from({length:5},()=>ABC[Math.random()*ABC.length|0]).join(''),p=peer=new Peer(PRE+code,opts());
   timer=setTimeout(()=>fail('서버에 연결이 안 돼'),15000);p.on('open',()=>{if(peer!==p)return;clearTimeout(timer);ready(code);});
   p.on('disconnected',()=>{if(peer===p&&!p.destroyed)setTimeout(()=>{if(peer===p&&p.disconnected&&!p.destroyed)p.reconnect();},1000);});
   p.on('connection',c=>{if(peer!==p||conn){c.close();return;}wire(c);});p.on('error',e=>{if(peer===p&&!conn?.open&&!['network','disconnected','socket-error','socket-closed'].includes(e.type))fail(why(e));});},
  join(code){close();const p=peer=new Peer(opts());timer=setTimeout(()=>fail('친구한테 연결이 안 돼. 둘 다 LTE로 해 봐'),20000);
   p.on('open',()=>{if(peer===p)wire(p.connect(PRE+code,{serialization:'json',reliable:false}));});p.on('error',e=>{if(peer===p&&!conn?.open)fail(why(e));});}};}
