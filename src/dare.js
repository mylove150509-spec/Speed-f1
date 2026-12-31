// friend challenge: a link that carries a circuit and a lap time to beat
export const HOME='https://mylove150509-spec.github.io/Speed-f1/';
export function readDare(search,tracks){const m=/[?&]c=(\d+)-(\d+)-(\d+)(?:&|$)/.exec(search);if(!m)return null;const [track,weather,ms]=m.slice(1).map(Number);return track<tracks&&weather<4&&ms>10000&&ms<900000?{track,weather,time:ms/1000}:null;}
export const dareLink=(track,weather,time)=>`${HOME}?c=${track}-${weather}-${Math.round(time*1000)}`;
export async function sendDare(text,url){
 try{if(navigator.share){await navigator.share({text,url});return '';}}catch(e){if(e.name==='AbortError')return '';}
 try{await navigator.clipboard.writeText(text+' '+url);return '링크를 복사했어. 친구에게 붙여넣기!';}catch(e){return url;}}
