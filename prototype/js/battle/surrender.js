'use strict';
/* Any soldier may give himself up (the owner, 2027-01-02: "The units can surrender or run away (all Units)"). A broken man runs as ever
   (morale.js routStep); one run down, a foe upon him, may throw down his weapon instead: every side's men, yours too. He kneels where he
   is, out of the fight and alive, struck by no one, till it is over; then, the field his captors', he is theirs (settle): a foe yours, bound
   and marched with your band as far as it has room, the rest disarmed and let go; one of yours led away, or slipped back to you hurt. The field his own
   side's, or no one's, he gets up and is its man still. Heroes, companions and leaders, beasts, the big and the undead do not; no one
   gives himself up to a beast or the undead; a holding's guard has his own way (world/guardtalk.js giveUp). Not in a bout, the lab or a hunt.
   look: s between two looks at a running man, the first after s on the run; near: px (of a blade's reach) a foe is upon him within; odds: to yield at
   one look: base, and hurt by the share of his health gone, crowd for each foe upon him past the first, shattered if his unit is broken for
   good, last as the day is lost; most; slip: one of yours led away slips back to you, hurt, this often */
const SURRENDER={on:true,look:.5,after:.3,near:1.6,odds:{base:.08,hurt:.35,crowd:.15,shattered:.1,last:.15,most:.75},slip:.5};
class Surrender{
  static next=new WeakMap();
  // (is he of those who would, and is he one a man would yield to)
  static can(u){return !steady(u)&&!undead(u)&&!u.post&&!u.worker&&!u.wildlife&&!u.bound}
  static takes(e){return fighting(e)&&!withdrawing(e)&&!e.wildlife&&!e.high&&!ST[e.type]?.beast&&!undead(e)}
  static live(){return SURRENDER.on&&!B.opts.tournament&&!B.opts.sandbox&&!B.hunt}
  // (a running man's moment: true once he has given himself up)
  static step(u){
    const X=SURRENDER;if(!this.live()||!this.can(u))return false;
    const at=this.next.get(u);if(at==null||at<B.t-5*X.look){this.next.set(u,B.t+X.after);return false}if(B.t<at)return false;this.next.set(u,B.t+X.look);return this.asks(u,0)}
  /* (the fight is over, no one of his side standing: each still running, one look more; and those on their knees are seen so till its end, END_WAIT: battle.js) */
  static last(b){if(!this.live())return;for(const u of b.units)if(u.hp>0&&u.rout&&this.can(u))this.asks(u,SURRENDER.odds.last)}
  static asks(u,more){
    const X=SURRENDER,O=X.odds,r=X.near*BLADE.reach*meleeK(),L=B.units.filter(e=>fighting(e)&&battleEnemy(e,u)&&Math.hypot(e.x-u.x,e.y-u.y)<=r),by=L.find(e=>this.takes(e));
    if(!by||L.some(e=>!this.takes(e)))return false;
    const p=Math.min(O.most,O.base+O.hurt*(1-u.hp/u.max)+O.crowd*(L.length-1)+(u.shattered?O.shattered:0)+more);if(Math.random()>=p)return false;
    this.give(u,by);return true}
  static give(u,by){if(u.s.mounted)Dismount.down(u,'order');u.remount=null;u.kneels=u.yields=true;u.yieldTo=by;u.rout=false;u.spdNow=0;u.tgt=u.shot=null;u.dir=Math.atan2(by.y-u.y,by.x-u.x);u.face=by.x<u.x?-1:1;delete u.worldEscape;
    B.floats.push({x:u.x,y:u.y-fxUp(22),t:'Yields',life:1.2,c:'#e8d8a0'});leaveField(u)}
  // (his look on his knees: his weapon out of his hands)
  static look(u,L){return u.kneelLook||(u.kneelLook={...L,weapon:null,weaponStyle:null,shield:null,slung:null})}
  /* fight b is over, before anything is counted: each who knelt, led away if a foe of his holds the field and none of his own side does: off his army
     as one fallen (resolution.js, sides.js: the spoils, the renown), but with no body; b.gaveUp: the kinds of those who are yours to bind */
  static settle(b){
    const L=b.units.filter(u=>u.kneels);if(!L.length)return;const up=b.units.filter(u=>fighting(u)&&!withdrawing(u)),mine={};b.gaveUp=[];
    for(const u of L){if(up.some(e=>e.team===u.team||battleFriend(e.team,u.team))||!up.some(e=>battleEnemy(e,u)))continue;u.left=false;u.taken=true;
      if(yourOwn(u)){partyRoster(P).remove(u.type,1,u.sourceGroupId);const back=Math.random()<SURRENDER.slip;if(back)layWounded(u.type,u.sourceGroupId);const m=mine[back?'back':'gone']||(mine[back?'back':'gone']=[]);m.push(u.type);continue}
      offRoll(u);if(b.sides)b.sides.kill(u,u.yieldTo,b.sides.active);if(!b.sides?.active&&u.team===1){b.kills++;b.slain.push(u.type)}
      if(u.yieldTo.team===0&&u.team!==0)b.gaveUp.push(u.type)}
    const g=mine.gone?.length||0,k=mine.back?.length||0;if(g||k)log((g+k)+' of your men gave themselves up'+(g?': '+g+(g>1?' are':' is')+' led away'+(k?', '+k+' slip'+(k>1?'':'s')+' back to you, hurt':''):', and slip'+(k>1?'':'s')+' back to you, hurt')+'.','bad','war')}
  // (won: those who gave themselves up to you, bound, as many as you can hold; none: none of yours is standing to do it. How many; and
  // who is left of slain, those who fell)
  static bind(b,none){const L=b?.gaveUp;if(!L?.length)return 0;const n=none?0:cage(L),rest=L.length-n;
    log(L.length+(L.length>1?' foes':' foe')+' gave up: '+[n?n+' bound and marched with you':'',rest?rest+' disarmed and let go':''].filter(Boolean).join(', ')+'.','good','war');return n}
  static fell(b,slain){const L=(slain||[]).slice();for(const k of b?.gaveUp||[]){const i=L.indexOf(k);if(i>=0)L.splice(i,1)}return L}
}
