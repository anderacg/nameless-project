'use strict';
/* ---------- a guard who got away (the owner, 2026-12-28: "I attacked the guards or garrisoned guard, he ran away success fully but
   he's disappeared once the battle ends"; data/wallwatch.js GUARD_TALK.run) ----------
   You won against a holding's guards (guardtalk.js fell) and one of them lives: he is still out on the map, from where he was at the
   fight's end or where he left its field, and runs, by the ways, for the nearest of his holding's barracks and its hall's or keep's
   door that he is nearer to than you, else for the door of a house you are furthest from; an outpost's sentry for the nearest holding
   of its realm. He is a guard like any (GuardFigure): caught, he is fought where he stands, and slain he is off the garrison. In at the
   door, he has told them: one line in the log a fight, and the garrison may ride out at you though none of its homes sees you
   (defence.js alarm, atYou). One up on a wall or a house got off inside it: he has told them at once. The barracks' sentry and the
   captain of the watch, their fight not won by you, walk back to their places the same way (home). He gets away from you once
   (GUARD_TALK.beaten; the owner, 2027-01-02): broken again, or beaten when caught, he throws down his weapon and kneels where he is
   (give), and waits on your word: taken prisoner, let go or cut down (guardtalk.js). Leave him and he gets up and goes home. One man of a watch (TownMan) with
   nowhere to stand; the men are art, never saved: his post's empty days are the record ---------- */
class GuardRun extends TownMan{
  static out=[];
  /* (r: him in the fight's men (GuardTalk.fight); q: where he is; o: up: he got off inside, site: the outpost he was of, home: his
     own place; word: what those of one fight carry, told once) */
  constructor(t,r,q,word,o={}){super(r.key,r.type,r.id);const lord=r.lord!=null&&W.lords.find(l=>l.id===r.lord)||null;
    Object.assign(this,{t,kind:r.kind,x:q.x,y:q.y,post0:{est:r.est},src:lord,w:{t,o:watchArmy(t),torches:1},own:t.owner,word,site:o.site||null,raid:!!r.raid,home:o.home||null,hid:!!o.up,in:null,till:G.day+GUARD_TALK.fled,to:null,lot:null,shut:new Set(),wind:0,stall:0,look:0,stance:'',yielded:false,disarmed:false,spared:false,begged:false})}
  static begin(...a){this.out.push(new GuardRun(...a))}
  // (outpost s beaten: those of its people who live after the fight on the map (sitelife.js finish))
  static outpost(s){const t=s.realm&&s.supplier(),word={told:false};if(t)for(const p of SiteLife.book(s).people)if(p.hp>0&&p.mode==='return')this.begin(t,{key:'out'+s.i+'.'+p.id,type:p.type,id:((s.seed|0)*92821+p.id*7919)>>>0,kind:'outpost'},p,word,{site:s})}
  // (estate k of holding t taken: those of its guards who live, L [{type, x, y}] (battle/resolution.js ownAway))
  static estate(t,k,L){const word={told:false};(L||[]).forEach((q,i)=>this.begin(t,{key:'raid'+k+G.day+'.'+i,type:q.type,id:((Math.round(q.x)*92821+Math.round(q.y))*7919+i)>>>0,kind:'estate',est:k,raid:true},q,word))}
  // (those of holding t's out now; one of them on his way back to his place key)
  static at(t){return this.out.filter(m=>m.t===t&&!m.hid)}
  static homing(t,key){return this.out.some(m=>m.home&&m.t===t&&m.key===key)}
  static step(d){if(this.out.length)this.out=this.out.filter(m=>m.step(d))}
  // (caught, his fight left unwon, and off again from q)
  again(q){this.x=q.x;this.y=q.y;this.wind=this.stall=0;this.to=this.sill=null;if(!GuardRun.out.includes(this))GuardRun.out.push(this);return this}
  // (he yields at q: his weapon down, on his knees before you; up: on his feet again, and on his way home, unarmed)
  give(q){this.again(q);Object.assign(this,{yielded:true,disarmed:true,spared:false,begged:false,mLook:null,walking:false,stance:'crouch:pray',dir:Math.atan2(P.y-q.y,P.x-q.x)});return this}
  rise(){this.yielded=false;this.stance=''}
  // (one in your hands, whether he has knelt yet or not)
  get caught(){return !this.home&&!this.spared}
  /* (a moment; false: gone in, or his holding taken. Winded after GUARD_TALK.run.wind s, he slows; past far px from you, or held up
     where you do not see him, he is in) */
  step(d){const X=GUARD_TALK.run,t=this.t;if(this.in!=null)return !this.home&&(this.in+=d)<X.fade;
    if(t.gone||t.ruined()||t.owner!==this.own||!this.home&&G.day>=this.till)return false;
    if(this.yielded){if(B||G.mode!=='world')return true;if(!this.begged){this.begged=true;Speech.say(GuardFigure.fig(this,t),GuardTalk.say('yield',t))}
      if(Math.hypot(this.x-P.x,this.y-P.y)>GUARD_TALK.beaten.wait)this.rise();return true}
    if(!this.hid&&Math.hypot(this.x-P.x,this.y-P.y)<X.far&&!(this.stall>X.stall&&!yourSight().sees(this.x,this.y,1.3))){const q=this.goal(d),l=Math.hypot(q.x-this.x,q.y-this.y);
      if(l>X.at&&!this.sill){const x=this.x,y=this.y,st=Math.min(l,footStep(X.gait[(this.wind+=d)<X.wind?0:1],d));this.torch=Clock.isNight;this.go(q,st);this.stall=Math.hypot(this.x-x,this.y-y)<st*.3?this.stall+d:0;return true}
      // (in past the door's sill, where the view has it hung: gfx/doors3d.js)
      if(!this.sill&&q.nx!=null&&(this.into=Door3D.way(q.x,q.y)))this.sill=[this.into.front,this.into.inn];
      if(this.sill?.length){Door3D.coming(this,this.into);GateFile.walk(this,this.sill,footStep(X.gait[0],d));return true}
      if(q.nx!=null)this.dir=Math.atan2(-q.ny,-q.nx)}
    this.hid=true;this.in=0;this.walking=false;if(!this.home)this.tell();return true}
  // (where he makes for: looked at again when you stand at that door before him, or he gets no further)
  goal(d){const X=GUARD_TALK.run,q=this.to,far=o=>Math.hypot(o.x-q.x,o.y-q.y);if(this.home)return this.home;this.look-=d;
    if(!q||this.stall>X.stall||this.look<=0&&far(P)<X.shy&&far(P)<far(this)){if(q&&this.stall>X.stall)this.shut.add(this.lot);this.stall=0;this.look=X.look;this.to=this.refuge()}
    return this.to}
  refuge(){const t=this.t,d=(l,o)=>{const m=lotMid(l);return Math.hypot(m.x-o.x,m.y-o.y)},lead=l=>d(l,this)-d(l,P),own=[HoldSpots.lotOf(t,'barracks'),lotCentre(t)].filter(Boolean);
    for(const l of [...own.filter(l=>lead(l)<0).sort((a,b)=>d(a,this)-d(b,this)),...own.concat((t.lots||[]).filter(l=>(l.k==='house'&&!openYard(l)||l.k==='dwelling')&&l.st==='built')).sort((a,b)=>lead(a)-lead(b))]){
      const q=!this.shut.has(l)&&LotDoors.at(t,l);if(q&&Router.reach(this,q)){this.lot=l;return q}}
    this.lot=null;return{x:t.x,y:t.y+12}}
  tell(){const t=this.t,s=this.site;if(this.spared||this.word.told)return;this.word.told=true;log('A guard of '+(s?'the '+s.name:t.name)+' got away and raised the alarm'+(s?' in '+t.name:'')+'.','bad','war');LandDefence.alarm(t)}
  static ents(ents,cam){if(!WatchCall.on()||!this.out.length)return;WallWatch.cam=cam;const S=yourSight();for(const m of this.out)m.show(ents,cam,S)}
}
onWorld(()=>{GuardRun.out=[]});
