'use strict';
/* ---------- a holding's places on the map (the owner, 2026-11-24: "Make holding have the same mechanic as camp where the shop and
   market should be interact at estate or certain buildings"; data/holdings.js HOLD_SPOTS) ----------
   As a camp's services (world/encampments.js CampSpots): a badge for each of its shops over the building that keeps it (the market in
   its market hall, the smith in its smithy, where those estates stand; else each shop in one of the houses nearest its centre: the
   tavern, with houses by the gate reserved for the barracks and stable), and its centre's own badge for the rest of its places (its hall, its notices, its stores,
   its garrison...). Its notices have a badge of their own at the notice board before its hall, where that board stands (the 3D
   view's model: the owner, 2026-12-17: "Can you make town board icon at the actual board object position?"); without one they are
   its centre's, as before. Shown while you are near it and in your sight; a tap walks you there, its gate asks what it asks at its centre
   (siege.js approachHolding), then that place opens alone (G.town.only); its centre's badge, or arriving at its centre, opens the rest
   (G.town.except: ui/townui.js townShows). Its centre's badge a castle, there at every holding near you, even with all its places
   housed (its hall, its stay, who keeps it), and at your foe's alone, the way to besiege it (the owner, 2026-12-20: "Can you add castle
   icon to interact with the holding?"). Each estate built a badge of its own over its building, a tap on it as on the building
   (its window: ui/estate.js; the owner, 2026-12-21: "Make icons for all other building to indicate the access and interaction"), at
   your foe's too (to raid or wreck it). Drawn only: nothing of them is saved, the world's draws untouched ---------- */
class HoldSpot extends Fixture{
  constructor(t,k){super();this.t=t;this.k=k;this.x=t.x;this.y=t.y;this.box=null}
  get mapKind(){return 'holdspot'}
  here(){return TOWNS.includes(this.t)}
  get meetsAnyTime(){return true}
  inView(V){return !!this.box}
  // (its badge as last drawn, in the ground's px, a finger's slack round it)
  pick(at){const b=this.box;if(b)at.box(this,b[0],b[1],b[2],b[3])}
  // (an estate's: that building's own window, never its holding's. A click on the building or its field comes here as its badge
  //  (holding.js pickBadged), and opened the whole town (the owner, 2027-01-02: "fix the estate interaction to only building info not all town info"))
  meet(){const o=this.picks();if(o===this)approachHolding(this.t,this.k);else o.meet()}
  // (the door of the building it stands over (world/lotdoors.js): a tap walks you there, not to its holding's hall; its notices' board none)
  entry(){const l=HoldSpots.lotOf(this.t,this.k);return l?LotDoors.at(this.t,l):null}
  // (what a tap on it picks: an estate's badge its estate, walked to and met as its building is; the rest this badge)
  picks(){return HOLD_SPOTS.est[this.k]?estatePick(this.t,this.k):this}
  get label(){return HoldSpots.name(this.t,this.k)}
  tip(){return '<b>'+this.label+'</b><small>'+this.t.name+'</small><span class="act">Click: '+(foeAt(this.t)?'go to its walls':'go to it')+'</span>'}
}
const HoldSpots={
  of:new Map(),houses:new Map(),far:new Map(),
  // (its places on its rail as it has them, none narrowed by a window open now)
  places(t){return Object.values(PLACES).filter(p=>p.rail&&p.at(t)).map(p=>p.id)},
  // (its shops with a building of their own, housed; with them its notices where their board stands, board: the places with a badge
  // of their own, shops; the rest of its places, its centre's)
  housed(t){const L=this.places(t);return HOLD_SPOTS.shops.filter(k=>L.includes(k)&&(k!=='tourney'||this.lists(t)))},
  board(t){return typeof World3D!=='undefined'&&this.places(t).includes(HOLD_SPOTS.board)?World3D.boardAt(t):null},
  shops(t){const S=this.housed(t);return this.board(t)?[...S,HOLD_SPOTS.board]:S},
  rest(t){const S=this.shops(t);return this.places(t).filter(k=>!S.includes(k))},
  // (its estates built, in its lots' order, but those a shop's badge stands over (its market, its smithy); at your foe's all of them)
  estates(t){const E=HOLD_SPOTS.est,cov=foeAt(t)?[]:this.housed(t).map(s=>HOLD_SPOTS.at[s]),L=[];
    for(const l of t.lots||[])if(E[l.k]&&bldLv(t,l.k)&&!cov.includes(l.k)&&!L.includes(l.k))L.push(l.k);return L},
  // (at your foe's no shops: its estates, and its centre's, a tap walking you there to besiege it)
  keys(t){return foeAt(t)?[...this.estates(t),'keep']:[...this.shops(t),...this.estates(t),'keep']},
  name(t,k){return k==='keep'?HOLD_SPOTS.keep[t.kind]||'Hall':HOLD_SPOTS.est[k]?ESTATES[k].n:PLACES[k].short||PLACES[k].n},
  list(t){let L=this.of.get(t);const ks=this.keys(t);if(!L||L.map(o=>o.k).join()!==ks.join()){L=ks.map(k=>(L||[]).find(o=>o.k===k)||new HoldSpot(t,k));this.of.set(t,L)}return L},
  // Reserve houses near the gate for the garrison and horses. Other shops take the houses nearest the centre.
  near(t){return this.assign(t).houses},
  assign(t){
    const lots=t.lots||[],old=this.houses.get(t);
    if(old&&old.lots===lots&&old.n===lots.length&&old.kind===t.kind&&old.wall===t.wall)return old.order;
    const c=lotCentre(t),mid=c?lotMid(c):t;
    const yard=lots.find(l=>l.k==='house'&&l.type===STABLE_YARD.type);// (its stable's own yard, lots.js: no house is asked for it)
    const H=lots.filter(l=>l.k==='house'&&!yardLot(l)).map(l=>{
      const p=lotMid(l);
      return {l,d:Math.hypot(p.x-mid.x,p.y-mid.y)}
    }).sort((a,b)=>a.d-b.d).map(q=>q.l);
    const reserved=HOLD_SPOTS.shops.filter(k=>(k==='recruit'||k==='stable'&&!yard)&&t.T?.tabs.includes(k));
    if(H.length>1&&reserved.length){
      const gate=TownWall.of(t)?.gates[0];
      if(gate!=null){
        const d=l=>Math.hypot(l.x+l.n/2-(gate%MW+.5),l.y+l.n/2-(Math.floor(gate/MW)+.5));
        const front=H.slice().sort((a,b)=>d(a)-d(b)).slice(0,reserved.length);
        for(const l of front)H.splice(H.indexOf(l),1);
        H.unshift(...front)
      }
    }
    const order={houses:H,yard};
    reserved.forEach((k,i)=>order[k]=H[i]);
    if(yard&&t.T?.tabs.includes('stable'))order.stable=yard;
    order.drill=lots.find(l=>l.k==='house'&&DRILL_YARD.types.includes(l.type)&&l.st==='built');// (its drill ground, lots.js DRILL_YARD: the barracks' too)
    order.lists=lots.find(l=>l.k==='house'&&ARENA_YARD.types.includes(l.type)&&l.st==='built');// (its arena, lots.js ARENA_YARD)
    order.tilt=lots.find(l=>l.k==='house'&&TILT_YARD.types.includes(l.type)&&l.st==='built');// (its tilt yard, lots.js TILT_YARD)
    this.houses.set(t,{lots,n:lots.length,kind:t.kind,wall:t.wall,order});return order
  },
  barracks(t){return this.assign(t).recruit},
  stable(t){return this.assign(t).stable},
  drill(t){return this.assign(t).drill},
  // (where its lists are held: its arena, else its drill ground; neither: none, a town's and a city's at their centre as before)
  lists(t){const A=this.assign(t);return t.T?.tourney&&(A.lists||A.drill)||null},
  // (where its joust is ridden; none: none)
  tilt(t){return t.T?.tourney&&this.assign(t).tilt||null},
  // (what each stands at: the centre for its own; an estate's its building; its notices at their board (with none, the centre, whose they are then); a shop's
  // estate building where it stands; else the next of the houses nearest the centre, in the shops' order; with too few houses, a
  // step aside of the centre)
  anchor(t,k){const U=HOLD_SPOTS.up,b=k===HOLD_SPOTS.board&&this.board(t);if(b)return{x:b.x,y:b.y,up:U.board};
    const c=k==='keep'||k===HOLD_SPOTS.board,l=this.lotOf(t,k);if(l)return{...lotMid(l),up:c?U.centre:U.lot};if(c)return{x:t.x,y:t.y,up:U.centre};
    const need=this.need(t),i=need.indexOf(k);return{x:t.x+(i-(need.length-1)/2)*TILE,y:t.y+TILE,up:U.lot}},
  // (the shops with no estate building of their own, housed in the houses nearest the centre in this order)
  need(t){return this.housed(t).filter(s=>s!=='tourney'&&s!=='joust'&&!(HOLD_SPOTS.at[s]&&lotAt(t,HOLD_SPOTS.at[s])))},
  // (the building a badge stands over: its centre's lot (its notices' too, with no board), an estate's, a shop's estate or house;
  //  none for the board or a shop short of a house)
  lotOf(t,k){if(k==='tourney')return this.lists(t);if(k==='joust')return this.tilt(t);if(k==='keep'||k===HOLD_SPOTS.board)return k===HOLD_SPOTS.board&&this.board(t)?null:lotCentre(t);if(HOLD_SPOTS.est[k])return lotAt(t,k);
    const A=this.assign(t);return HOLD_SPOTS.at[k]&&lotAt(t,HOLD_SPOTS.at[k])||(k==='stable'&&A.yard||A.houses[this.need(t).filter(s=>s!=='stable'||!A.yard).indexOf(k)])||null},
  // (each building with a badge, lot to badge: a click on it is a click on its badge (holding.js pickBadged))
  byLot(t){const m=new Map();for(const o of this.list(t)){const l=this.lotOf(t,o.k);if(l)m.set(l,o);if(o.k==='recruit'){const d=this.drill(t);if(d&&!m.has(d))m.set(d,o)}}return m},
  // (shown: the look on, a holding you know, near you: within HOLD_SPOTS.near of it, or near enough to the building farthest out for
  //  that one's badge: an estate's (its fields lie out in its land, some 500 px off), a shop's, its arena's or its tilt yard's)
  sight:k=>HOLD_SPOTS.far[k]||MAP_BADGES.near,
  reach(t){const L=t.lots||[];let r=this.far.get(t);if(!r||r.lots!==L||r.n!==L.length){let d=HOLD_SPOTS.near;
    const far=(l,near)=>{if(l){const m=lotMid(l);d=Math.max(d,Math.hypot(m.x-t.x,m.y-t.y)+near+MAP_BADGES.fade)}};
    for(const l of L)if(HOLD_SPOTS.est[l.k])far(l,MAP_BADGES.near);for(const k of HOLD_SPOTS.shops)far(this.lotOf(t,k),this.sight(k));
    this.far.set(t,r={lots:L,n:L.length,d})}return r.d},
  /* (where a quest at the holding t points you (the owner, 2026-12-21: "Recheck quest pointer to invalid buildings or structures.
     Such as quest givers at boards"): the badge of the place it is done at, k: its notices ('jobs', where a job is reported, a
     letter handed over, word given: story/questtalk.js), their board's badge where it has one, else its centre's; 'keep' (a lord
     in his hall, a holding to raid or relieve); an estate's (spotOf). {x, y} that badge's spot, spot
     its key (quests.js drawQuestMarks: the arrow over that badge while it is drawn); at your foe's its centre's, but an estate's own;
     with the badges off, the holding's own) */
  goal(t,k,name=t?.name){if(!t)return null;if(!HOLD_SPOTS.on||!TOWNS.includes(t))return{x:t.x,y:t.y,name};
    const key=foeAt(t)&&!HOLD_SPOTS.est[k]||k===HOLD_SPOTS.board&&!this.board(t)?'keep':k,a=this.anchor(t,key);return{x:Math.round(a.x),y:Math.round(a.y),name,spot:t.name+':'+key}},
  // (the badge an estate's door is reached by: its own, else the shop's that stands in it (the market's stalls, the smith), else its centre's)
  spotOf(t,lot){return this.estates(t).includes(lot)?lot:Object.keys(HOLD_SPOTS.at).find(s=>HOLD_SPOTS.at[s]===lot&&this.housed(t).includes(s))||'keep'},
  // (the badge spot, 'holding:key', as drawn this frame: its box)
  drawn(spot){const i=spot.lastIndexOf(':'),t=townBy(spot.slice(0,i)),k=spot.slice(i+1);return !!(t&&this.of.get(t)?.find(o=>o.k===k)?.box)},
  shown(t){return HOLD_SPOTS.on&&TOWNS.includes(t)&&Discovery.named(t)&&Math.hypot(t.x-P.x,t.y-P.y)<=this.reach(t)},
  all(){const out=[];for(const L of this.of.values())out.push(...L);return out},
  // each frame: the holdings near you, their badges laid out on the screen and drawn (render.js drawWorld, with the camps'); their
  // boxes kept for a tap (world.js pickAt); the lists' put away while you fight there (battle/arenabout.js), the tilt yard's while you ride (ui/joust.js)
  draw(cam){
    for(const [t,L] of this.of){if(!this.shown(t)){for(const o of L)o.box=null;if(!TOWNS.includes(t))this.of.delete(t)}}
    const items=[];for(const t of TOWNS){if(!this.shown(t))continue;const bout=ArenaBout.now()?.holding===t,ride=Joust.now()?.holding===t;for(const o of this.list(t))if(bout&&o.k==='tourney'||ride&&o.k==='joust')o.box=null;else items.push({o,a:{...this.anchor(t,o.k),near:this.sight(o.k)}})}
    const qs=items.length?questSpots():null;MapBadges.draw(items,cam,HOLD_SPOTS,o=>HOLD_SPOTS.ico[o.k]||HOLD_SPOTS.est[o.k],o=>qs?.get(o.t.name+':'+o.k))}
};
/* from the centre's window to its arena or its tilt yard (ui/townui.js townOverview: Go there): the window shut, you walk to its door as if
   its badge were tapped. None while your band stays there (it leaves first) */
HoldSpots.out=(t,k)=>!P.stay&&!foeAt(t)&&!!HoldSpots.housed(t).includes(k)&&!!HoldSpots.lotOf(t,k);
onAct('spot-',(a,k)=>{const t=G.town&&G.town.ref;if(!t||!HoldSpots.out(t,k))return true;const o=HoldSpots.list(t).find(q=>q.k===k),at=HoldSpots.anchor(t,k);o.x=at.x;o.y=at.y;act('leave');worldApproach(o.picks());return true});
onWorld(()=>{HoldSpots.of.clear();HoldSpots.houses.clear();HoldSpots.far.clear()});
