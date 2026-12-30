'use strict';
/* ---------- where their hosts were last seen (doc/COMMANDER_DESIGN.md step 3; the owner, 2026-12-30: "Go commander mode") ----------
   The region view (ui/regionview.js) shows where the hosts that threaten you are, or were: a mark kept for each.
   - Worth a mark (hosts): a foe's lord in the field (a marshal: one who leads a campaign), an invasion's host, a band of
     REGION_VIEW.seen.band men or more.
   - Seen (by): in your own sight, in the reach of an army of yours' scouts (ArmyOrders.sees), or of the watch of a holding of
     yours or your realm's (DEFEND.see, as the land's defence sees a threat: world/defence.js; less into woods). None of them sees one
     lying in wait.
   - A mark: who, how many, where, the hour, and the holding it marched on or besieged when that showed. Seen now (now), it follows
     its host; out of sight it stays where it was last seen, and is forgotten after forget days, or when its host is no more.
   - No mark gives a host a number of its own: a lord is known by his id, another host by the number it has already, one with none
     by itself until the game is saved (such a mark, loaded, stays where it was and fades).
   Numbers: data/armyorders.js REGION_VIEW.seen. Looked at each hour, and a few times a second while the region view shows.
   Saved: sightings [{u: its key, k: lord | marshal | tide | band, f: its realm, n: its name, m: men, x, y, at: the hour, d: the day,
   aim: a holding's name, by: you | army | a holding's name}] ---------- */
class Sightings{
  static clear(){this.list=[];this.live=new Set();this.mem=new WeakMap();this.who=new WeakMap()}
  // ---- who is worth a mark, and who sees it
  static *hosts(){for(const l of W.lords)if(!l.inside&&!l.held&&ArmyOrders.kindOf(l)==='foe')yield l;
    for(const m of W.monsters)if(m.inv&&m.n>0)yield asMonster(m);
    for(const b of bandits)if(!b.dead&&!b.inside&&b.fighters>=REGION_VIEW.seen.band)yield b}
  static kind(o){return o.mapKind==='monster'?'tide':o.mapKind==='band'?'band':o.campaign?'marshal':'lord'}
  static men(o){return o.mapKind==='monster'?o.n:o.fighters}
  static nameOf(o){return o.mapKind==='lord'&&!KNOWLEDGE.knowsLord(o)?'A host of '+FACS[o.fac].n:partyName(o)}
  // (the holding it marches on or lies before, when it shows one)
  static aim(o){const t=o.mapKind==='monster'?o.tgt:o.mapKind==='lord'?o.campaign?.tgt||(['siege','march','relieve'].includes(o.state)?o.tgt:null):null;return t&&townBy(t)?t:null}
  // (its key: a lord's id, another host's number if it has one already; none, it is known by itself alone)
  static key(o){return o.mapKind==='lord'?'l'+o.id:o.uid||null}
  // (who has o in sight: 'you', 'army', a holding's name; '' none)
  static by(o,V,mine,holds){if(Waylay.hidden(o))return '';if(!P.stay&&spotted(o,V))return 'you';if(mine.some(p=>ArmyOrders.sees(p,o)))return 'army';
    const R=DEFEND.see*(hiddenAt(o.x,o.y)?REGION_VIEW.seen.woods:1),t=holds.find(t=>Math.hypot(o.x-t.x,o.y-t.y)<R);return t?t.name:''}
  // ---- the look: each host in sight marked where it is; the marks too old, or of a host that is no more, dropped; the oldest over most
  static look(){const S=REGION_VIEW.seen,V=vis(),mine=ArmyOrders.all().filter(p=>!p.inside),holds=TOWNS.filter(t=>ArmySiege.yours(t)),now=Clock.hours(),live=this.live;live.clear();
    for(const o of this.hosts()){const by=this.by(o,V,mine,holds);if(!by)continue;const r=this.mark(o);live.add(r);
      Object.assign(r,{k:this.kind(o),f:o.mapKind==='lord'?o.fac:null,n:this.nameOf(o),m:this.men(o),x:Math.round(o.x),y:Math.round(o.y),at:now,d:G.day,aim:this.aim(o),by})}
    this.list=this.list.filter(r=>live.has(r)||now-r.at<S.forget*24&&!this.gone(r));
    if(this.list.length>S.most)this.list=this.list.sort((a,b)=>b.at-a.at).slice(0,S.most)}
  // (o's mark, a new one if it has none; one with no key takes the place of a loaded mark of its name that no host owns)
  static mark(o){const u=this.key(o);let r=this.mem.get(o)||(u?this.list.find(r=>r.u===u):null);if(r&&!this.list.includes(r))r=null;
    if(!r){if(!u){const i=this.list.findIndex(q=>!q.u&&!this.who.get(q)&&q.n===this.nameOf(o));if(i>=0)this.list.splice(i,1)}this.list.push(r={u})}
    r.u=u;this.mem.set(o,r);this.who.set(r,o);return r}
  // (the host a mark is of, if it still is; gone: it is known to be no more)
  static host(r){let o=this.who.get(r);if(!o&&r.u){o=r.u[0]==='l'?W.lords.find(l=>'l'+l.id===r.u):partyBy(r.u);if(o)this.who.set(r,o)}return o&&!o.dead&&!o.gone&&this.men(o)>0?o:null}
  static gone(r){return (!!r.u||!!this.who.get(r))&&!this.host(r)}
  static hour(){if(REGION_VIEW.on)this.look()}
  // ---- read
  static now(r){return this.live.has(r)}
  // (how long ago, in the news' words: world/worldlog.js wlWhen)
  static ago(r){const h=Clock.hours()-r.at;return h<1?'just now':r.d===G.day||h<12?Math.max(1,Math.round(h))+' h ago':wlWhen(r.d)}
  // (its strength in words: counted when seen now, else roughly: world/sites.js)
  static strength(r){return this.now(r)?r.m+(r.m===1?' man':' men'):roughly(r.m)}
  static what(r){return r.k==='marshal'?'A marshal’s host':r.k==='lord'?'A lord’s host':r.k==='tide'?'An invasion’s host':'A band'}
  static col(r){return r.f&&FACS[r.f]?FACS[r.f].col:REGION_VIEW.seen.col}
  // (the marks, the newest first; those that march on holding t)
  static all(){return [...this.list].sort((a,b)=>this.now(b)-this.now(a)||b.at-a.at)}
  static on(t){return this.list.filter(r=>r.aim===t.name)}
  static save(){return this.list.length?this.list.map(r=>({...r})):undefined}
  static load(v){this.clear();if(Array.isArray(v))this.list=v.filter(r=>r&&r.x!=null&&r.at!=null).map(r=>({...r}))}
}
Sightings.clear();
onWorld(()=>Sightings.clear());
Systems.add({name:'sightings',order:{hour:31.7},hour:()=>Sightings.hour()});
Saves.add({key:'sightings',order:348.7,defaults:null,save:()=>Sightings.save(),load:v=>Sightings.load(v)});
