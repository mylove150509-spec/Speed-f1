// one steering wheel per car. Face coordinates in metres: x right, y up; the hands always grip near (±0.193,-0.012)
const oval=(rx,ry,a0=0,a1=360,n=28)=>[...Array(n+1)].map((_,i)=>{const a=(a0+(a1-a0)*i/n)*Math.PI/180;return [Math.cos(a)*rx,Math.sin(a)*ry];});
const both=p=>[p,p.map(([x,y])=>[-x,y])];
const horn=both([[.158,.07],[.194,.038],[.193,-.03],[.18,-.092],[.148,-.11]]);
const F1=[[-.12,.085],[.12,.085],[.19,.06],[.19,-.075],[.14,-.1],[.09,-.082],[-.09,-.082],[-.14,-.1],[-.19,-.075],[-.19,.06]];
const BOX=[[-.135,.09],[.135,.09],[.135,-.082],[-.135,-.082]];
const HEX=[[-.1,.092],[.1,.092],[.155,0],[.1,-.085],[-.1,-.085],[-.155,0]];
const dee=(rx,top,flat)=>[...oval(rx,top,-25,205),[-.13,-flat],[.13,-flat],[rx*.906,-top*.42]];
export const WHEELS={
 r1:{name:'F1 카본',plate:F1,rim:horn,color:0x0b0b0d,accent:'#ffe100',layout:'f1',spoke:0},
 volt:{name:'GT 스웨이드 원형',plate:BOX,rim:[oval(.195,.14)],color:0x141414,accent:'#ffd400',mark:0xffd400,layout:'dial',spoke:3},
 aqua:{name:'D컷 스포츠',plate:BOX,rim:[dee(.196,.13,.115)],color:0x101820,accent:'#00e5ff',mark:0x00e5ff,layout:'bar',spoke:3},
 amg:{name:'실버 하이브리드',plate:HEX,rim:horn,color:0xb8bec8,metal:1,accent:'#00d2be',layout:'bar',spoke:2},
 phantom:{name:'버터플라이',plate:HEX,rim:both([[.075,.115],[.165,.098],[.197,.02],[.19,-.06],[.13,-.112],[.05,-.092]]),color:0x17181f,accent:'#ff2bd6',glow:0xff2bd6,layout:'f1',spoke:2},
 lambo:{name:'육각 파이터',plate:HEX,rim:[[[-.12,.13],[.12,.13],[.196,0],[.12,-.115],[-.12,-.115],[-.196,0],[-.12,.13]]],sharp:1,color:0x0d0f0a,accent:'#8dff1a',glow:0x39ff14,layout:'dial',spoke:2},
 inferno:{name:'레드 레이싱',plate:F1,rim:[dee(.196,.12,.112)],color:0xb00d12,accent:'#ffd000',mark:0xffd000,layout:'f1',spoke:2},
 koenig:{name:'오픈탑 요크',plate:BOX,rim:both([[.13,.13],[.185,.085],[.196,0],[.182,-.08],[.12,-.115],[0,-.12]]),color:0xe8e8e8,accent:'#ff5500',mark:0xff4400,layout:'bar',spoke:3},
 legend:{name:'황금 클래식',plate:HEX,rim:[oval(.196,.145)],color:0xd9a520,metal:1,accent:'#ffd35a',mark:0x3a1d08,layout:'dial',spoke:4},
 jesko:{name:'네온 제트 요크',plate:BOX,rim:[...horn,[[-.15,.1],[-.07,.128],[.07,.128],[.15,.1]]],color:0x2b1a5e,metal:1,accent:'#b48cff',glow:0x8a5cff,layout:'bar',spoke:2}};
export const SPOKES={0:[],2:[[1,0],[-1,0]],3:[[1,0],[-1,0],[0,-1]],4:[[1,.5],[-1,.5],[1,-.6],[-1,-.6]]};
export const spokeEnd=([x,y],w)=>y<0&&!x?[0,-.116]:[x*.19,y*.09];
const hex=n=>'#'+n.toString(16).padStart(6,'0');
// flat drawing of the same wheel, used for the touch control and the garage
export function wheelSvg(id,u='w'){const w=WHEELS[id]||WHEELS.r1,P=([x,y])=>(100+x*500).toFixed(1)+' '+(70-y*500).toFixed(1),d=p=>'M'+p.map(P).join('L');
 const rim=w.rim.map(d).join(''),line=(col,wd,extra='')=>`<path d="${rim}" fill="none" stroke="${col}" stroke-width="${wd}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
 const top=70-Math.max(...w.rim.flat().map(p=>p[1]))*500,knob=(x,y,c,r=8)=>`<circle cx="${x}" cy="${y}" r="${r+2}" fill="#b9bec6"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x-r*.3}" cy="${y-r*.35}" r="${r*.3}" fill="#fff" opacity=".5"/>`;
 return `<defs><linearGradient id="${u}p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4e59"/><stop offset=".45" stop-color="#1c1e25"/><stop offset="1" stop-color="#0b0c10"/></linearGradient></defs>`
 +line('#05060a',25)+SPOKES[w.spoke].map(s=>`<path d="M100 70L${P(spokeEnd(s,w))}" stroke="#8d929c" stroke-width="12"/>`).join('')
 +line(hex(w.color),19)+line('#fff',5,'opacity=".22" transform="translate(0 -4)"')+line('#000',19,'opacity=".25" stroke-dasharray="2 7"')
 +(w.glow?line(hex(w.glow),3):'')
 +`<path d="${d(w.plate)}Z" fill="url(#${u}p)" stroke="${w.accent}" stroke-width="2" stroke-linejoin="round"/>`
 +(w.mark?`<rect x="94" y="${(top-10).toFixed(1)}" width="12" height="20" rx="2" fill="${hex(w.mark)}" stroke="#000" stroke-width="1.5"/>`:'')
 +`<rect x="67" y="40" width="66" height="45" rx="5" fill="#020306" stroke="#555b66" stroke-width="2"/>`
 +[...Array(9)].map((_,i)=>`<circle cx="${76+i*6}" cy="34" r="2.3" fill="${i<3?'#17ff5a':i<6?'#ff2a2a':'#8a4bff'}"/>`).join('')
 +`<text class="wg" x="100" y="75" text-anchor="middle" font-family="Arial" font-size="32" font-weight="900" fill="${w.accent}">N</text>`
 +knob(52,45,'#18b34a',6.5)+knob(148,45,'#1466e0',6.5)+knob(52,65,'#ffd000',6.5)+knob(148,65,'#d6001c',6.5)
 +knob(74,97,'#1466e0')+knob(100,99,'#d6001c')+knob(126,97,'#ffd000');}
