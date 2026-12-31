// Engine sound is synthesised from individual exhaust pulses, looped at three base revs.
let ac,master,fx,dry,wet,ng,nf,turbo,tg,me,rival,cyl=6,lastGear=1,lastThr=0,indoor=false;
const BASE=[5200,9000,14000],MAXRPM={6:12500,8:14500,10:16500,12:17500};
const cache={};
function pulses(c,rpm){const sr=c.sampleRate,cycle=120/rpm,n=Math.max(8,Math.round(.9/cycle)),len=Math.round(n*cycle*sr),b=c.createBuffer(1,len,sr),d=b.getChannelData(0);
 let s=cyl*97+rpm;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;const amp=Array.from({length:cyl},(_,i)=>.72+.28*Math.abs(Math.sin(i*2.4+1))),off=Array.from({length:cyl},()=>(rnd()-.5)*.09);
 for(let k=0;k<n*cyl;k++){const i=k%cyl,start=Math.round((k+off[i])*cycle/cyl*sr),a=amp[i]*(.9+rnd()*.2),f1=rpm/60*cyl/2*1.02,L=Math.round(cycle/cyl*sr*2.4);
  for(let j=0;j<L;j++){const t=j/sr,env=Math.exp(-t*rpm/60*cyl*1.25);d[(start+j+len)%len]+=a*env*(Math.sin(6.2832*f1*t)+.6*Math.sin(6.2832*f1*2.7*t)+.35*Math.sin(6.2832*180*t)+(rnd()-.5)*1.1);}}
 let m=0,mean=0;for(let i=0;i<len;i++)mean+=d[i];mean/=len;for(let i=0;i<len;i++){d[i]-=mean;m=Math.max(m,Math.abs(d[i]));}for(let i=0;i<len;i++)d[i]*=.9/m;return b;}
function buffers(c){return cache[cyl+':'+c.sampleRate]??=BASE.map(r=>pulses(c,r));}
function voice(c,out){const g=c.createGain();g.gain.value=0;const sh=c.createWaveShaper(),cv=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/512-1;cv[i]=Math.tanh(x*2.2+x*x*.35)-.0;}sh.curve=cv;
 const body=c.createBiquadFilter();body.type='peaking';body.frequency.value=420;body.Q.value=1;body.gain.value=7;const bite=c.createBiquadFilter();bite.type='peaking';bite.frequency.value=2300;bite.Q.value=1.4;bite.gain.value=5;
 const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=70;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3000;
 const input=c.createGain();input.connect(sh);sh.connect(body);body.connect(bite);bite.connect(hp);hp.connect(lp);lp.connect(g);g.connect(out);
 let layers=[];const load=()=>{layers.forEach(l=>{l.s.stop();l.s.disconnect();});layers=buffers(c).map((b,i)=>{const s=c.createBufferSource(),v=c.createGain();s.buffer=b;s.loop=true;v.gain.value=0;s.connect(v);v.connect(input);s.start();return {s,v,base:BASE[i]};});};load();
 return {load,end(){layers.forEach(l=>{l.s.stop();l.s.disconnect();});input.disconnect();g.disconnect();},set(rpm,vol,open,t,pitch=1){const x=Math.log(rpm),p=BASE.map(Math.log);layers.forEach((l,i)=>{let w=0;if(i===0&&x<=p[0])w=1;else if(i===2&&x>=p[2])w=1;else{if(i<2&&x>=p[i]&&x<p[i+1])w=Math.cos((x-p[i])/(p[i+1]-p[i])*Math.PI/2);if(i>0&&x>p[i-1]&&x<p[i])w=Math.sin((x-p[i-1])/(p[i]-p[i-1])*Math.PI/2);}
   l.v.gain.setTargetAtTime(w,t,.03);l.s.playbackRate.setTargetAtTime(rpm/l.base*pitch,t,.025);});g.gain.setTargetAtTime(vol,t,.03);lp.frequency.setTargetAtTime(open,t,.05);}};}
function noise(c,sec){const b=c.createBuffer(1,c.sampleRate*sec,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;}
let amb;
export function graph(c,out){ // shared by the live context and offline tests
 ac=c;master=ac.createGain();master.gain.value=.6;const comp=ac.createDynamicsCompressor();master.connect(comp);comp.connect(out);
 fx=ac.createGain();dry=ac.createGain();wet=ac.createGain();wet.gain.value=0;fx.connect(dry);dry.connect(master);
 const conv=ac.createConvolver(),ir=ac.createBuffer(2,ac.sampleRate*1.6,ac.sampleRate);for(let k=0;k<2;k++){const d=ir.getChannelData(k);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(ac.sampleRate*.35));}conv.buffer=ir;fx.connect(conv);conv.connect(wet);wet.connect(master);
 me=voice(ac,fx);rival=voice(ac,fx);
 turbo=ac.createOscillator();turbo.type='sine';tg=ac.createGain();tg.gain.value=0;turbo.connect(tg);tg.connect(fx);turbo.start();
 amb={};{const loop=(type,f,q)=>{const n=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();n.buffer=noise(ac,2);n.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.value=0;n.connect(b);b.connect(g);g.connect(master);n.start(0,Math.random());return {g,b};};
  amb.crowd=loop('bandpass',850,.7);amb.wind=loop('lowpass',420,.5);amb.squeal=loop('bandpass',1150,14);
  const o=ac.createOscillator(),g=ac.createGain(),lp=ac.createBiquadFilter();o.type='square';o.frequency.value=38;lp.type='lowpass';lp.frequency.value=260;g.gain.value=0;o.connect(lp);lp.connect(g);g.connect(master);o.start();amb.kerb={g,o};}
 const n=ac.createBufferSource();n.buffer=noise(ac,1);n.loop=true;nf=ac.createBiquadFilter();nf.type='bandpass';ng=ac.createGain();ng.gain.value=0;n.connect(nf);nf.connect(ng);ng.connect(master);n.start();}
function burst(vol,freq,decay,at=0){const t=ac.currentTime+at,n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=noise(ac,Math.max(.25,decay));f.type='lowpass';f.frequency.value=freq;g.gain.setValueAtTime(Math.max(.001,vol),t);g.gain.exponentialRampToValueAtTime(.001,t+decay);n.connect(f);f.connect(g);g.connect(fx);n.start(t);n.stop(t+decay+.02);}
export const audio={
 init(){if(ac){ac.resume();return;}try{const c=new (window.AudioContext||window.webkitAudioContext)();graph(c,c.destination);}catch(e){}},
 setEngine(c){if(c===cyl)return;cyl=c;if(ac){me.load();rival.load();}},
 setIndoor(v){indoor=v;if(ac){wet.gain.value=v?.55:.06;}},
 music(){if(!ac)return;this.stopMusic();const bus=ac.createGain();bus.gain.value=.7;bus.connect(master);this.bus=bus;const t0=ac.currentTime+.05,hz=n=>440*2**((n-69)/12),nb=noise(ac,.3);
  const note=(n,at,len,type,vol,cut=3000,slide)=>{const o=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();o.type=type;o.frequency.setValueAtTime(hz(n),t0+at);if(slide)o.frequency.exponentialRampToValueAtTime(hz(slide),t0+at+len);f.type='lowpass';f.frequency.value=cut;g.gain.setValueAtTime(0,t0+at);g.gain.linearRampToValueAtTime(vol,t0+at+.012);g.gain.exponentialRampToValueAtTime(.001,t0+at+len);o.connect(f);f.connect(g);g.connect(bus);o.start(t0+at);o.stop(t0+at+len+.05);};
  const hit=(at,len,type,freq,vol)=>{const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=nb;f.type=type;f.frequency.value=freq;g.gain.setValueAtTime(vol,t0+at);g.gain.exponentialRampToValueAtTime(.001,t0+at+len);n.connect(f);f.connect(g);g.connect(bus);n.start(t0+at);n.stop(t0+at+len);};
  const roots=[38,34,41,36],b=.21;for(let bar=0;bar<14;bar++){const root=roots[bar%4],s=bar*b*8;
   for(let i=0;i<8;i++){note(root+(i%2?12:0),s+i*b,b*.9,'sawtooth',.17,800);if(bar>0){hit(s+i*b,.04,'highpass',7000,i%2?.14:.07);if(i%2===0)note(48,s+i*b,.16,'sine',.75,3000,24);if(i===2||i===6)hit(s+i*b,.18,'bandpass',1800,.55);}}
   for(const iv of [24,31,36])for(const det of [-.08,.08])note(root+iv+det,s,b*7.6,'sawtooth',.032,bar<2?900:2600);
   if(bar>1)[36,39,43,46,48,46,43,39].forEach((iv,i)=>note(root+iv,s+i*b,b*1.4,'square',.05,3200));
   if(bar%4===0){hit(s,1.4,'highpass',3000,.3);note(26,s,1.2,'sine',.8,500,14);}}},
 rev(){if(!ac)return;this.rv?.();const v=voice(ac,fx),t=ac.currentTime,top=MAXRPM[cyl];v.set(4200,.05,1500,t);v.set(top*.86,.6,7500,t+.05);v.set(top*.55,.4,3500,t+.42);v.set(top*.93,.65,8500,t+.6);v.set(4000,.001,900,t+1.05);
  const id=setTimeout(()=>this.rv?.(),2200);this.rv=()=>{clearTimeout(id);this.rv=null;v.end();};},
 stopMusic(){if(this.bus){this.bus.disconnect();this.bus=null;}},
 mute(m){if(ac)master.gain.value=m?0:.6;},
 ambient(squeal,kerb,crowd,v){if(!ac||!amb)return;const t=ac.currentTime;amb.squeal.g.gain.setTargetAtTime(squeal*1.3,t,.05);amb.squeal.b.frequency.setTargetAtTime(1000+v*5,t,.08);amb.crowd.g.gain.setTargetAtTime(crowd*(.13+.03*Math.sin(t*3.1)),t,.2);amb.wind.g.gain.setTargetAtTime(Math.min(.3,v*v*.000035),t,.1);amb.kerb.g.gain.setTargetAtTime(kerb?.16:0,t,.02);amb.kerb.o.frequency.setTargetAtTime(20+v*.6,t,.05);},
 click(hi){if(!ac)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(hi?880:520,t);o.frequency.exponentialRampToValueAtTime(hi?1320:700,t+.07);g.gain.setValueAtTime(0.42,t);g.gain.exponentialRampToValueAtTime(.001,t+.11);o.connect(g);g.connect(master);o.start(t);o.stop(t+.12);},
 beep(hz,len){if(!ac)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=hz;g.gain.setValueAtTime(.16,t);g.gain.setValueAtTime(.16,t+len*.8);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g);g.connect(master);o.start(t);o.stop(t+len+.02);},
 whoosh(){if(!ac)return;const t=ac.currentTime,n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=noise(ac,1);f.type='bandpass';f.Q.value=1.4;f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(2600,t+.45);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(1,t+.15);g.gain.exponentialRampToValueAtTime(.001,t+.7);n.connect(f);f.connect(g);g.connect(master);n.start(t);n.stop(t+.75);},
 cheer(){if(!ac)return;const t=ac.currentTime,n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=noise(ac,2);f.type='bandpass';f.frequency.setValueAtTime(700,t);f.frequency.linearRampToValueAtTime(1300,t+.5);f.Q.value=.8;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.9,t+.35);g.gain.exponentialRampToValueAtTime(.001,t+1.8);n.connect(f);f.connect(g);g.connect(master);n.start(t);n.stop(t+1.9);
  [1320,1760].forEach((hz,i)=>{const o=ac.createOscillator(),v=ac.createGain(),a=t+i*.09;o.type='triangle';o.frequency.value=hz;v.gain.setValueAtTime(.12,a);v.gain.exponentialRampToValueAtTime(.001,a+.22);o.connect(v);v.connect(master);o.start(a);o.stop(a+.25);});},
 shift(){if(!ac)return;burst(.25,240,.08);},
 thunder(){if(!ac)return;burst(2.6,160,2.2,.25);burst(1.4,420,1.1,.3);burst(1.1,90,2.8,.8);},
 crash(v){if(!ac)return;burst(Math.max(0,v)*2.6,2400,.5);burst(Math.max(0,v)*1.4,200,.7);},
 // rpm 0..1, pitch is used for the passing car
 update(rpm,thr,v,slip,off){if(!ac)return;const t=ac.currentTime,max=MAXRPM[cyl],R=rpm?3800+rpm*(max-3800):4000;
  const gear=Math.min(8,1+Math.floor(v/12));if(rpm&&gear!==lastGear){if(gear>lastGear){burst(.28,900,.09);}else{burst(.45,1400,.12);burst(.3,900,.1,.07);}lastGear=gear;}
  if(rpm&&!thr&&v>25&&rpm>.45&&Math.random()<.12)burst(.12+Math.random()*.25,1800,.07);
  me.set(R,rpm?(thr?.52:.3):0,thr?2200+rpm*7000:900+rpm*2200,t);
  turbo.frequency.setTargetAtTime(1800+rpm*5200,t,.12);tg.gain.setTargetAtTime(cyl===6&&rpm&&thr?.012+rpm*.018:0,t,.15);
  if(cyl===6&&lastThr&&!thr&&v>30)burst(.2,5000,.28);lastThr=thr;
  nf.frequency.setTargetAtTime(off?250:slip>.85?1900:700+v*9,t,.05);ng.gain.setTargetAtTime(off&&v>8?.5:slip>.85?.16:Math.min(.16,v*v*.000018),t,.08);},
 // nearest other car: distance in metres, closing speed in m/s
 passing(dist,closing,rpm){if(!ac)return;const t=ac.currentTime;rival.set(4000+rpm*(MAXRPM[cyl]-4000),dist<60?.34*(1-dist/60)**2:0,4200,t,Math.max(.8,Math.min(1.25,1+closing/340)));}
};
