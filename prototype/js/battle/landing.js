'use strict';
/* ---------- a blow lands when its weapon gets there (the owner, 2027-01-02: "Can you ensure the animation and damage sync
   together?"). Before, whoever was struck was hurt as the blow began, and the weapon was drawn reaching him 0.1 to 0.25 s later.
   Now a blow begins (u.atkAt), its weapon is brought back and down, and s seconds on it lands: the wound, the flinch, the blood, the
   sound, the block and the push all at that moment, and the model's blow is timed to be at its contact then (gfx/blows3d.js,
   gfx/beast3d.js). His pace is as it was: the next blow's wait runs from this one's start.
   Who meets it is settled as it begins, so his guard is up in time (guard s before). A man struck down, stunned or running before
   it lands strikes nobody; one whose foe has gone strikes another in his reach, or the air. At once, as ever: a couched lance (its
   horse brings it), a hard attack (it was wound up), a missile.
   on: false, every blow lands as it begins (tests/harness.js, for the older suites, whose fingerprints it would move;
   tests/landing.js turns it on) ---------- */
const LANDING={on:true,
  // s from a blow's start till it lands, by what he strikes with; finish: × for a combo's last blow
  s:{light:.11,blade:.14,pole:.15,heavy:.21,bash:.13,claw:.14,big:.23},finish:1.35,
  // (px past his reach the one he struck at may have stepped and still be struck, run: one his charge threw back; s his foe's guard comes up before)
  slack:10,run:36,guard:.06,
  // a dragon's fire reaching them; a stone let fall from a tower
  fire:.18,stone:.3,
  // the skills struck with a weapon or the whole body (battle/abilities.js, weaponarts.js): s, and the body's blow (gfx/blows3d.js)
  arts:{flurry:{s:.1,blow:'stab'},rend:{s:.16,blow:'rend'},shadow:{s:.12,blow:'gut'},impale:{s:.16,blow:'lunge'},crescent:{s:.18,blow:'hcleave'},
    skull:{s:.2,blow:'crush'},whirl:{s:.14,blow:'whirl'},quake:{s:.2,blow:'crush'}}};
class Landing{
  // (each one's last blow: at its start, s till it landed: read by the drawing, kept off him. now: whose blow lands this moment)
  static blows=new WeakMap();
  static now=null;
  static of(u){const b=this.blows.get(u);return b&&b.at===u.atkAt?b:null}
  // (a blow that lands as it begins, or when his own move brings it there: s)
  static mark(u,s=0){if(LANDING.on)this.blows.set(u,{u,at:u.atkAt,s,fn:null})}
  // (one under way, not landed)
  static busy(u){const b=LANDING.on&&this.blows.get(u);return !!(b&&b.fn)}
  static time(u){const L=LANDING.s,s=u.s;if(s.beast)return s.big?L.big:L.claw;if(s.big)return L.big;
    const w=heldWeapon(unitLook(u));return !w||w==='dagger'?L.light:POLE(w)?L.pole:holdKind(w)==='heavy'?L.heavy:L.blade}
  // (a lance or spear level before him in the saddle)
  static couched(u){return !!u.s.mounted&&POLE(heldWeapon(unitLook(u)))}
  // u's blow, begun now: fn as it lands, s on; lead, a moment before (his foe's guard)
  static blow(u,fn,s=this.time(u),lead=null){const b={u,at:B.t,s,fn,lead};this.blows.set(u,b);(B.landing||(B.landing=[])).push(b)}
  // each moment, before anyone's turn (battle/actors.js turns)
  static step(){const L=B.landing;if(!L?.length)return;let n=0;
    for(let i=0;i<L.length;i++){const b=L[i],u=b.u,left=b.at+b.s-B.t;if(this.spoilt(u)){b.fn=null;continue}
      if(b.lead&&left<=LANDING.guard){const f=b.lead;b.lead=null;f()}
      if(left>1e-6){L[n++]=b;continue}
      const f=b.fn;b.fn=null;this.as(u,f)}
    L.length=n}
  static as(u,f){const was=this.now;this.now=u;try{return f()}finally{this.now=was}}
  static spoilt(u){return u.hp<=0||u.left||u.rout||u.stun>0||u.down>0}
  // who it lands on: t still there, else another in his reach, else none
  static on(u,t,slack=LANDING.slack){const R=(u.s.reach||11)+2,d=e=>Math.hypot(e.x-u.x,e.y-u.y)-(e.s.big?12:0),up=e=>e.hp>0&&!e.left;
    if(up(t)&&d(t)<=(u.inMelee?Math.max(R,BLADE.reach*meleeK()+2):R)+slack)return t;
    let b=null,bd=R+1;for(const e of spatialOn()?SG.near(u.x,u.y,R+14,u.team,true):B.units)if(up(e)&&battleEnemy(u,e)&&d(e)<bd){bd=d(e);b=e}return b}
  // the foe's answer, settled as the blow begins: {k: how he meets it or null, lead: his guard coming up}. He strikes nothing meanwhile
  static answer(u,t,s){const k=Defence.rolls(u,t);if(k)t.cd=Math.max(t.cd,s);return{k,lead:k?()=>{if(t.hp>0)Defence.raise(u,t,k)}:null}}
  // (s of his own clock in the battle's: your hero's is quicker, battle/battle.js)
  static own(u,s){return u.hero&&!u.ranks?s/SPEED.hero:s}
  // (his body into a skill's blow, to land s on; not a shooter's, whose arms are his bow's)
  static pose(u,blow,s){if(!LANDING.on||u.s.range&&!u.inMelee)return false;u.atkAt=B.t;u.atkStyle='swing';Blows.as(u,blow);this.mark(u,s);return true}
  // a skill of LANDING.arts cast (st: its caster's state): he strikes, and go is what it does as it lands; false: at once
  static art(u,id,st,at,go){const A=LANDING.on&&LANDING.arts[id];if(!A||!this.pose(u,A.blow,A.s))return false;
    if(at&&Number.isFinite(at.x))u.face=at.x>=u.x?1:-1;st.art={id,t:0,dur:A.s,beats:[]};this.blow(u,go,A.s);return true}
}
