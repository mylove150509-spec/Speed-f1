// result card to show off: the finishing scene plus position and lap times
export function brag({renderer,draw,info}){
 draw();const src=renderer.domElement,c=document.createElement('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d'),k=Math.max(c.width/src.width,900/src.height);
 g.fillStyle='#07090f';g.fillRect(0,0,c.width,c.height);g.drawImage(src,(c.width-src.width*k)/2,(900-src.height*k)/2,src.width*k,src.height*k);
 const gr=g.createLinearGradient(0,520,0,900);gr.addColorStop(0,'#07090f00');gr.addColorStop(1,'#07090f');g.fillStyle=gr;g.fillRect(0,520,1080,381);g.fillStyle='#07090f';g.fillRect(0,899,1080,451);
 const text=(s,x,y,size,col='#fff')=>{g.font=`italic 900 ${size}px Arial`;g.fillStyle=col;g.fillText(s,x,y,1080-x-40);};
 g.fillStyle='#ff1524';g.fillRect(60,830,14,200);text(info.title,100,960,130);text(info.track,102,1022,44,'#ffd21f');
 info.rows.forEach(([n,v],i)=>{text(n,80+i*340,1100,32,'#8d97ad');text(v,80+i*340,1160,56);});
 text('이 기록 깰 수 있어?',80,1260,58);text('mylove150509-spec.github.io/Speed-f1',80,1320,34,'#8fe3ff');text('SPEED',760,90,56);text('F1',950,90,56,'#ff1524');
 return c.toDataURL('image/jpeg',.9);}
