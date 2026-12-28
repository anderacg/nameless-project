'use strict';
/* ---------- the guard a lord keeps while he is at home (the owner, 2026-12-27: "When the lord garison in his palace then it should be
   more guards etc"; data/wallwatch.js GUEST_WATCH) ----------
   While a lord rests inside his holding (or a companion's party, or you, staying), men of his own army stand guard at its lord's
   house beside the household (townwatch.js TOWN_WATCH.hall): a pair more before the door, out past the first, at the house's corners,
   more up on its towers and balconies and on its rounds; a man for every GUEST_WATCH.per of his men inside, most at most, his bowmen
   up on the house. They are his: his colours, his kinds; one slain is off his army (guardtalk.js fell). He rides out, and they are gone
   with him. The one with the most men inside has his there. Riders stand none (their mounts rest). Never saved, no chance drawn ---------- */
class GuestWatch{
  // (whose men stand guard at holding t now; null: none rests there)
  static host(t){if(!GUEST_WATCH.on)return null;let b=P.stay&&stayTown()===t&&!Retinue.at(t)&&!fightHolds(P)?P:null,n=b?this.size(b):0;
    for(const o of W.lords){const k=o.dead||fightHolds(o)?0:StaySplit.inside(o,t);if(k>n){n=k;b=o}}
    for(const id in P.comps){const o=P.comps[id].party,k=!o||o.dead||fightHolds(o)?0:StaySplit.inside(o,t);if(k>n){n=k;b=o}}
    return b}
  // (his men inside: yours, those with a bed: stay.js StaySplit)
  static size(o){return o===P?Math.max(0,partySize()-StaySplit.out()):Math.max(0,o.size-(StaySplit.of.get(o)?.n||0))}
  static yours(o){return !!o&&o.faction==='player'}
  static label(o){return o===P?'your own':o.mapKind==='lord'?(KNOWLEDGE.knowsLord(o)?lordName(o):'the lord')+'\'s own':o.label()+'\'s'}
  // (what they are laid out by: told apart, a change of it lays the watch anew (TownWatch step))
  static key(t){const o=this.host(t);return o?(o===P?'you':o.id||o.cid)+':'+this.count(o)+':'+Object.keys(o.tc).join('.')+':'+G.day:''}
  static count(o){const X=GUEST_WATCH;return Math.min(X.most,Math.max(X.least,Math.ceil(this.size(o)/X.per)))}
  // (n of his soldiers on foot, picked through his ranks: who fight hand to hand, and who shoot)
  static men(o,n){const K={line:[],shot:[]};for(const k in o.tc){const s=ST[k];if(s&&!s.mounted&&!s.beast)for(let i=0;i<o.tc[k];i++)K[s.range?'shot':'line'].push(k)}
    for(const k in K){const L=K[k],d=Math.max(1,L.length/n);K[k]=L.length<=n?L:Array.from({length:n},(_,i)=>L[Math.floor(i*d)])}return K}
  /* (the places his men take at t, Gd its watch's places (townwatch.js WatchPosts), up: how many of the household are up on the house
     before them: GUEST_WATCH.mix in turn, each kind's own list in its order, a place with no room there passed over) */
  static posts(t,Gd,up){const o=TownWatch.hall(t)?this.host(t):null;if(!o)return [];const X=GUEST_WATCH,n=this.count(o),K=this.men(o,n),out=[],givers=GiverFigure.at(t)?GiverFigure.of(t):[],free=s=>!givers.some(f=>Math.hypot(f.x-s.x,f.y-s.y)<X.clear);
    const Q={hall:[...WatchPosts.hall(t,1),...WatchPosts.hall(t,2)].filter(free),corner:Gd.corners().filter(free),deck:Gd.decks(up+n).slice(up),about:Gd.guards(n,.5)};
    for(let i=0,idle=0;out.length<n&&idle<X.mix.length;i++){const k=X.mix[i%X.mix.length],s=Q[k][0],L=k==='deck'&&K.shot.length||!K.line.length?K.shot:K.line;if(!s||!L.length){idle++;continue}
      idle=0;Q[k].shift();out.push({...s,key:'g'+s.key,guest:o,type:L.shift()})}
    return out}
}
