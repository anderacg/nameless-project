'use strict';

class Soundscape{
  static travel(active,night){
    if(!active||!sfxOn()){this.walk=null;return}
    const now=AUDIO.ctx.currentTime,d=WALKED.get(P)||0;
    if(this.walk==null||this.ctx!==AUDIO.ctx||this.walk>d){
      this.ctx=AUDIO.ctx;this.walk=d;this.next=now+1
    }
    if(now>=this.next){
      const sky=Weather.grid&&Weather.at(P.x,P.y),rain=sky==='rain'||sky==='storm';
      if(!['blizzard','sandstorm','snow'].includes(sky)){
        sfx(rain?'shower':night?'crickets':'lark',{pan:(AUDIO.rng()-.5)*.86})
      }
      this.next=now+(rain?2.5:8+AUDIO.rng()*9)
    }
    if(d-this.walk<5)return;
    const m=mountDef(),terrain=terrAt(P.x,P.y);
    this.walk=d;
    if(m?.fly||P.camp||P.stay||terrain===T_WATER)return;
    const hoof=['horse','ram','stag'].includes(m?.fig?.[0]);
    sfx(terrain===T_FORD?'wade':hoof?'trot':'boots',{pitch:terrain===T_ROAD?1.12:1})
  }
  static move(group){
    const u=group.units.find(u=>u.hp>0&&!u.left);
    if(u)sfxAt(u.s.mounted?'trot':'march',u.x,u.y)
  }
  static shot(u,src){
    const cue=src.magic?'cast':src.flat?'bolt':'loose';
    if(u.hero||sndTurn(cue))sfxAt(cue,u.x,u.y)
  }
  static event(type,d){
    if(!sfxOn())return;
    const u=d?.u;
    if(!u)return;
    if(type==='swing')sfxAt(d.c.shape==='slam'?'slam':'swipe',u.x,u.y);
    else if(type==='blow')blowSound(u,d.e,false,false);
    else if(type==='land')sfxAt('slam',u.x,u.y);
    else if(type==='down'&&u.s&&!u.wildlife&&!u.s.beast&&/^(mail|plate)$/.test(armorOf(u.s)))sfxAt('gear',u.x,u.y)
  }
}
