'use strict';

class Soundscape{
  static casts={
    whirl:'swipe',leap:'swipe',cry:'cry',quake:'rubble',dash:'swipe',volley:'volley',
    fireball:'flame',nova:'arcane',heal:'heal',banner:'rally',howl:'growl',bless:'heal',
    rune:'ward',call:'growl',vines:'rustle',raise:'chant',net:'swipe',
    flurry:'swipe',rend:'swipe',shadow:'swipe',impale:'brace',crescent:'swipe',skull:'slam',rush:'cry'
  };
  static orders={
    fire:'flame',scout:'signal',rapid:'volley',mount:'whinny',dismount:'dismount',
    volley:'volley',counter:'block',storm:'volley',parthian:'gallop',ward:'ward'
  };
  /* your own steps (the owner, 2026-12-22: "make sure the sound of movement matching with animation"): one is heard as your figure's
     foot comes down, not at a distance of its own. gate: s between two (a landing sooner is left out, not kept for later: at speed,
     every other foot); soft: the other foot's loudness; fight: a step's in a fight; ride: px of ground to a mount's hooves' cue (its
     cue is a stretch of hoofbeats, not one: it keeps to the ground covered) */
  static tread={gate:.32,soft:.94,fight:.6,ride:5};
  /* how far your figure has walked on the map (march.js unit.walk: its step is drawn by it, hero3d.js march, marchdraw.js), else how
     far you have gone; and which of its feet came down last: one each half of its stride, the first a quarter in (rig3d.js stride) */
  static walked(){const u=typeof MARCH_ARMIES!=='undefined'&&MARCH_ARMIES.get(P)?.units.find(u=>u.type==='hero');return u?u.walk||0:WALKED.get(P)||0}
  static foot(d,stride){return Math.floor(d/stride+.5)}
  static stepSound(terrain,climate,mounted){
    if(terrain===T_FORD||terrain===T_WATER)return 'wade';
    if(mounted)return 'trot';
    if(terrain===T_ROAD)return 'paving';
    if(terrain===T_FOREST)return 'woodland';
    return climate==='desert'?'sand':'boots'
  }
  static places={trade:'market',smith:'forge',stable:'stable',tavern:'tavern',recruit:'drills'};
  static town(town){
    const cue=town&&this.places[town.tab];
    if(!cue||!sfxOn()){this.place=null;this.placeCtx=null;return}
    const now=AUDIO.ctx.currentTime;
    if(cue!==this.place||this.placeCtx!==AUDIO.ctx){
      this.placeCtx=AUDIO.ctx;this.place=cue;this.placeAt=now+.24
    }
    if(now>=this.placeAt){
      this.placeAt=Infinity;sfx(cue,{pan:(AUDIO.rng()-.5)*.5})
    }
  }
  static travel(active,night){
    if(!active||!sfxOn()){this.walk=null;return}
    const now=AUDIO.ctx.currentTime,m=mountDef(),d=WALKED.get(P)||0,n=this.foot(this.walked(),2*WALK.foot*WALK.step);
    if(this.walk==null||this.ctx!==AUDIO.ctx||this.walk>d){
      this.ctx=AUDIO.ctx;this.walk=d;this.feet=n;this.softStep=false;this.footAt=now;this.next=now+1;this.camp=0
    }
    if(P.camp&&now>=this.camp){sfx('hearth');this.camp=now+2.94}
    if(now>=this.next){
      const sky=Weather.grid&&Weather.at(P.x,P.y),terrain=terrAt(P.x,P.y);
      this.ambient(sky,terrain,night,now)
    }
    // (mounted: its hooves' cue each stretch of ground; on foot: a step as a foot of your figure lands)
    const landed=n!==this.feet;this.feet=n;
    if(m?d-this.walk<this.tread.ride:!landed){if(!m)this.walk=d;return}
    this.walk=d;
    if(m?.fly||P.camp||P.stay||(!m&&now<this.footAt))return;
    const cue=this.stepSound(terrAt(P.x,P.y),climAt(P.x,P.y),['horse','ram','stag'].includes(m?.fig?.[0]));
    if(m){sfx(cue);return}
    // Keep one cadence across terrain changes, even at fast travel speeds.
    if(sfx(cue,{vol:this.softStep ? this.tread.soft : 1})){
      this.softStep=!this.softStep;this.footAt=now+this.tread.gate
    }
  }
  // (your steps in a fight, on foot: one as a foot of your figure lands, its step drawn by how far he has gone: render.js walkPhase)
  static fight(b){
    const h=b&&!b.over&&!G.paused&&sfxOn()?b.hero:null;if(!h||h.hp<=0||h.s?.mounted||unitLook(h).mount){this.pace=null;return}
    const n=this.foot(h.walkPhase||0,2);if(this.pace==null||this.paced!==b){this.pace=n;this.paced=b;return}
    if(n===this.pace)return;this.pace=n;
    const w=b.world?.world(h),cue=w?this.stepSound(terrAt(w.x,w.y),climAt(w.x,w.y),false):'boots';sfx(cue,{vol:this.tread.fight})
  }
  static ambient(sky,terrain,night,now){
    const pan=(AUDIO.rng()-.5)*.8,rain=sky==='rain'||sky==='storm';
    if(sky==='storm')sfx('thunder',{pan});
    if(rain){sfx('shower');this.next=now+3.3;return}
    if(['snow','blizzard','sandstorm'].includes(sky)||terrain===T_HILL){
      sfx('wind',{pan,vol:sky==='blizzard'||sky==='sandstorm'?1:.62});this.next=now+4.62;return
    }
    if(terrain===T_FORD||terrain===T_WATER){sfx('stream',{pan});this.next=now+3.12;return}
    sfx(night?'crickets':'lark',{pan});this.next=now+(night?2.76:7+AUDIO.rng()*6)
  }
  static move(group){
    const u=group.units.find(u=>u.hp>0&&!u.left);
    if(u)sfxAt(u.s.mounted?'trot':'march',u.x,u.y)
  }
  static shot(u,src){
    const cue=src.magic?'cast':src.flat?'bolt':'loose';
    if(u.hero||sndTurn(cue))sfxAt(cue,u.x,u.y)
  }
  static opening(b){
    if(b.hunt)return 'rustle';
    if(b.btype?.kind==='ambush'||b.surprise||b.opts?.ambush||b.opts?.surprise||G.enc?.ambush||G.enc?.surprise)return 'ambush';
    if(b.boss)return 'boss';
    return b.opts?.tournament?'cheer':'horn'
  }
  static event(type,d){
    if(!sfxOn()||!d)return;
    if(type==='reinforcement')return sfx('reinforcement');
    if(type==='fallback'||type==='withdraw')return sfx('withdraw');
    if(type==='ability'){
      const key=Soundscape.orders[d.id];
      if(key){const p=d.g.centre();sfxAt(key,p.x,p.y)}
      return
    }
    if(type==='boss'){
      const key=d.k==='phase'?'boss':d.k==='fall'?'slam':d.k==='hit'?'rubble':
        d.k==='land'&&d.m?.X?.does==='slam'?'slam':null;
      const p=d.m||d.b.u;
      if(key)sfxAt(key,p.x,p.y);
      return
    }
    const u=d.u;
    if(!u)return;
    let key;
    switch(type){
      case 'ambush':return sfx('ambush');
      case 'leader':return sfx('leader');
      case 'cast':key=Soundscape.casts[d.id];break;
      case 'chant':key='chant';break;
      case 'chantbreak':key='refused';break;
      case 'swing':key=d.c.shape==='slam'?'slam':'swipe';break;
      case 'blow':return blowSound(u,d.e,false,false);
      case 'land':key='slam';break;
      case 'down':
        if(!u.s||u.wildlife||u.s.beast)return;
        key=/^(mail|plate)$/.test(armorOf(u.s))?'gear':'fall';break
    }
    if(key)sfxAt(key,u.x,u.y)
  }
}
if(typeof worldOn==='function'){
  const cues={'company:camped':'tent','company:hired':'march','quest:new':'contract',
    'meat:hunted':'harvest','place:discovered':'found'};
  for(const [event,key] of Object.entries(cues))worldOn(event,()=>{
    if(G.mode!=='title'&&!G.quietEvents)sfx(key)
  })
}
