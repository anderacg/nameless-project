'use strict';
/* Wounds: a man's health carried between the map and a fight on it (the owner, 2026-12-29: "The attacked guards or units on the
   world casualties should remain." "The casualties also include the health etc."). The dead stay dead (attacks.js: off his band as he
   falls; guardtalk.js fell: his post empty); one who lives comes out of the fight with the health it left him, however it ended (won,
   withdrawn from, parted, he fled), and into the next with it:
   - a band's man (yours, a lord's, a patrol's, bandits, monsters): on his own figure on the map (march.js MarchArmy units: hp, max;
     worldbattle.js finish writes it, place reads it), and on his band (o.hurt: [[type, his health in hundredths], ...] as at
     o.hurtAt, kept in the save: whole numbers, parties.js toJSON keeps tenths) for when its figures are made again (MarchArmy sync: deal) or those who got away are a band of their own (engage.js
     bandAway);
   - a holding's guard, an estate's and the lord's household too: on his holding, by his post's key (t.gw: {key: [share, day]}, kept
     in the save: holding.js saveRec);
   - a lair's, a camp's and an outpost's own people: on themselves already (sitelife.js).
   They heal WOUNDS.heal of their whole health a day. Your hero, your companions and a lord's own person keep their own health
   (parties.js, companions.js). */
const WOUNDS={on:true,heal:.25};
class Wounds{
  static now(){return G.day+Clock.frac}
  // (the share of his health man m of the map has; 1: whole)
  static share(m){return m&&m.hp!=null&&m.max>0?clamp(m.hp/m.max,0,1):1}
  // (fighter u comes into the fight with share f of his health, one life at the least)
  static into(u,f){if(WOUNDS.on&&f<1&&!u.hero&&!u.comp&&!u.leader)u.hp=Math.max(1,u.max*f)}
  // (the share fighter u goes out of the fight with: one who left it alive, what he left with)
  static out(u){return u.max>0?clamp((u.left?u.hpLeft??u.hp:u.hp)/u.max,0,1):1}
  // ---- a band's men
  // (band o's wounded as they are now, healed since they were written; null: none)
  static list(o){const L=o.hurt;if(!Array.isArray(L))return null;const t=this.now(),k=100*WOUNDS.heal*Math.max(0,t-(o.hurtAt??t)),M=L.map(([y,f])=>[y,f+k]).filter(w=>w[1]<100);
    if(M.length){o.hurt=M;o.hurtAt=t}else{delete o.hurt;delete o.hurtAt}return o.hurt||null}
  // (army a's figures' wounds written on its band: after a fight, and each hour as they heal)
  static note(a){const o=a.owner,L=[];for(const u of a.units)if(!u.dead&&!u.character&&u.hp!=null&&u.hp<u.max*.995)L.push([u.type,Math.round(100*u.hp/u.max)]);
    if(L.length){o.hurt=L;o.hurtAt=this.now()}else{delete o.hurt;delete o.hurtAt}}
  // (army a's figures made again: the new ones given the wounds its band holds over those its older figures carry)
  static deal(a){const L=WOUNDS.on&&this.list(a.owner);if(!L)return;const by=new Map();for(const [y,f] of L){if(!by.has(y))by.set(y,[]);by.get(y).push(f)}
    for(const u of a.units)if(!u.dead&&u.hp!=null&&u.hp<u.max-.01)by.get(u.type)?.pop();
    for(const u of a.units){const q=by.get(u.type);if(u.dead||u.character||u.hp!=null||!q||!q.length)continue;u.max=ST[u.type]?.hp||100;u.hp=u.max*q.pop()/100}}
  // (rows L [{type, hp: his share}] as a band's list: those who got away, engage.js bandAway)
  static of(L){const H=L.filter(r=>r.hp<.995).map(r=>[r.type,Math.round(100*r.hp)]);return H.length?{hurt:H,hurtAt:this.now()}:null}
  // ---- a holding's guards, by their posts
  static post(t,key){const w=t&&t.gw&&t.gw[key];return w?Math.min(1,w[0]+WOUNDS.heal*Math.max(0,this.now()-w[1])):1}
  static setPost(t,key,f){if(f<1)(t.gw||(t.gw={}))[key]=[Math.round(1e3*f)/1e3,this.now()];else if(t.gw)delete t.gw[key]}
  // (its posts' wounds not healed yet, for its save; null: none)
  static posts(t){const L=Object.entries(t.gw||{}).filter(([k])=>this.post(t,k)<1);return L.length?Object.fromEntries(L):null}
  // ---- an hour on the map: every figure heals, and its band's list with it
  static hour(){const k=WOUNDS.heal/24;for(const o of marchOwners()){const a=MARCH_ARMIES.get(o);if(!a)continue;let n=0;for(const u of a.units)if(!u.dead&&!u.character&&u.hp!=null&&u.hp<u.max){u.hp=Math.min(u.max,u.hp+u.max*k);n++}if(n||a.owner.hurt)this.note(a)}}
}
Systems.add({name:'wounds',order:{hour:169},hour:()=>Wounds.hour()});
