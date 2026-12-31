// overtake combos and near misses: passing cars refills ERS and pays a bonus
export function makeFun({pop,cheer,sound,buzz}){
 let ahead=new Map(),again=new Map(),paid=new Map(),combo=0,left=0,bonus=0,lastV=0,t=0,passes=0,lost=-99;
 return {
  get bonus(){return bonus;},get passes(){const n=passes;passes=0;return n;},get combo(){return combo;},
  reset(){ahead.clear();again.clear();paid.clear();combo=left=bonus=lastV=t=passes=0;lost=-99;},
  update(dt,me,cars,racing){if(!racing){lastV=me.v;return;}t+=dt;if((left-=dt)<=0)combo=0;
   // a sudden stop means a crash: the combo is gone
   if(lastV-me.v>9){if(combo>1)pop('💥 콤보 끊김');combo=0;}lastV=me.v;
   for(const o of cars){if(o===me||o.out)continue;const g=o.prog-me.prog,was=ahead.get(o);ahead.set(o,g>0);
    // someone got past me
    if(was===false&&g>0&&g<8&&t>6&&t-lost>6&&me.v>20){lost=t;pop('▼ '+o.name+'에게 추월당함');buzz(40);}
    if(!was||g>0||g<-20||t<3||(again.get(o)??-99)>t-8)continue;again.set(o,t);
    combo++;left=8;const close=Math.abs(o.d-me.d)<2.8&&me.v>30,prize=paid.get(o)===me.lap?0:50*Math.min(combo,6)+(close?50:0);paid.set(o,me.lap);if(prize)passes++;bonus+=prize;buzz(close?[20,30,40]:25);me.ers=Math.min(1,me.ers+(close?.35:.22));
    pop((close?'😱 아슬아슬 추월!':'🔥 추월!')+(combo>1?' x'+combo:'')+(prize?'  +'+prize:''));sound(combo);if(combo>=3)cheer();}}};}
