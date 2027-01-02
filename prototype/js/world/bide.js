'use strict';
/* ---------- time spent, lived on the map (the owner, 2027-01-01: "there should be no skipping time"): a choice that takes hours (rest by a
   fire, push a cart free, walk with pilgrims: an outcome's hours, story/choice.js) closes its page, and the hours pass on the map as any do:
   Pause, the speeds, the night, whoever comes by. You stay where you are (or go along with: one who walks on), what it is and how long is
   left under the minimap with its Stop (ui/underway.js); the time up, the rest of its outcome, and its page again. Any order to travel
   breaks it off, and so does a fight: nothing gained, what you left is there still. lie: you lie where you fell (world/death.js), nobody
   to order and nobody's prey till you wake. Not in the save: loaded, what you left is offered again.
   BIDE.on off (the older suites): the hours at once, as before. ---------- */
const BIDE={on:true,by:14};// (by: px off the one you walk with)
class Bide{
  static now=null;
  // h hours of it (o: label its words, with who you walk with, lie): done when they are up (a Promise; none when off: at once)
  static spend(h,o={}){
    if(!(h>0))return null;if(!BIDE.on){Clock.passHours(h);return null}
    const at=Clock.hours(),w=this.now={mode:G.mode,road:G.road,...o,at,until:at+h,tx:null,ty:null};
    if(w.with&&w.with.end!=null)w.with.end=Math.max(w.with.end,at+h+1);
    P.tx=P.ty=null;P.stuck=0;G.chase=null;followStop();hidePanel();G.mode='world';updateHUD(true);return new Promise(r=>{w.done=r})}
  static left(){return this.now?Math.max(0,this.now.until-Clock.hours()):0}
  static step(){const w=this.now;if(!w||G.modal)return false;
    if(!w.lie&&(G.chase||P.tx!=null&&(P.tx!==w.tx||P.ty!==w.ty))){this.stop();return false}
    const o=w.with,go=!!o&&!o.gone&&Math.hypot(o.x-P.x,o.y-P.y)>BIDE.by;w.tx=go?o.x:null;w.ty=go?o.y:null;P.tx=w.tx;P.ty=w.ty;
    if(w.lie)G.encCool=Math.max(G.encCool,.5);
    if(Clock.hours()<w.until)return false;
    this.now=null;P.tx=P.ty=null;if(w.road){G.road=w.road;G.mode=w.mode}w.done();return true}
  // (broken off: the happening left as you would leave its page)
  static stop(say='You break off before it is done.'){const w=this.now;if(!w||w.lie)return;this.now=null;
    if(w.road&&G.road===w.road){w.road.settle();G.road=null}if(P.tx===w.tx&&P.ty===w.ty)P.tx=P.ty=null;if(say)log(say);updateHUD(true)}
}
// your hero not his own master: a captive, or lying where he fell (none hunts, meets or orders him); still: kept to one spot, drawn there
// alone (world/captive.js Captive.ents), not marching
const heroKept=()=>!!Captivity.held||!!Bide.now?.lie||!!(typeof B!=='undefined'&&B&&B.delve);// (or down in a dungeon, the world going on above: battle/delve.js)
const heroStill=()=>!!Bide.now?.lie||Captive.still();
// (hours in words: "40 min", "5 h", "1 day 6 h")
const hoursSay=h=>{const m=Math.max(1,Math.round(h*60));if(m<60)return m+' min';const n=Math.round(h),d=Math.floor(n/24);return d?d+(d>1?' days':' day')+(n%24?' '+n%24+' h':''):n+' h'};
worldOn('battle:ended',()=>Bide.stop(''));
onWorld(()=>{Bide.now=null});
Systems.add({name:'bide',order:{frame:12},frame:()=>Bide.step(),ends:true});
