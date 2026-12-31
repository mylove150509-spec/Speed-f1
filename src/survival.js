// survival: the car running last is knocked out on a timer until one is left
export const FIRST=30,EVERY=14;
export function makeSurvival(){
 let left=FIRST,n=0,warned=false;
 return {
  get left(){return left;},get gone(){return n;},
  reset(){left=FIRST;n=0;warned=false;},
  // order is best-first; returns the car to remove this frame, or null
  update(dt,order,{warn}){left-=dt;const alive=order.filter(c=>!c.out);if(alive.length<2)return null;
   if(left<=5&&!warned){warned=true;warn(alive[alive.length-1]);}
   if(left>0)return null;left=EVERY;warned=false;n++;return alive[alive.length-1];}};}
