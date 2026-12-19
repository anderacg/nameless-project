'use strict';
// (a side's name: Scars.line, world/retinue.js where)
const SIDE_N={N:'north',E:'east',S:'south',W:'west'};
/* ---------- what an assault leaves (the owner, 2026-12-05: damage stays; data/settlement.js SETTLEMENT.scar) ----------
   t.scar = {side, gate, holes, day, at, gw, hurt}: the side stormed, its gate broken, the stretches of its wall brought down (at most
   SETTLEMENT.scar.holes), the day of it; hurt: the map's tiles of the stretches battered and still standing (the three states
   of a piece, 2026-12-06: whole, battered, breached), on whatever side; the map's own tiles of them too (at: the
   wall's, gw: the gate's), so the map and the next assault show the same breach; noted as they fall (battle/ringworks.js fall, unbar, dent), saved with the holding
   (world/holding.js), mended scar.days days on (of: gone by then). Seen on the map (gfx/defenceart.js: the gate's doors gone,
   rubble where the wall was breached), told on its page (line), and open still to whoever storms it again before it is mended
   (battle/ringworks.js RingWorks#scarred) ---------- */
const Scars={
  of(t){const s=t&&t.scar;if(!s)return null;if(G.day-s.day>=SETTLEMENT.scar.days){delete t.scar;return null}return s},
  note(t,side,what,where){const old=Scars.of(t),s=old&&(old.side===side||what==='hurt')?old:(t.scar={side,gate:false,holes:0,day:G.day}),W=where&&where.length?where:null;s.day=G.day;
    if(what==='hurt'){if(W)s.hurt=[...new Set([...(s.hurt||[]),...W])]}
    else if(what==='gate'){s.gate=true;if(W)s.gw=W[0]}else if(s.holes<SETTLEMENT.scar.holes){s.holes++;if(W)s.at=[...new Set([...(s.at||[]),...W])]}},
  // (the gate an assault broke, on a plan: the one on the map's tile it was, s.gw (a plan read off the map), else its side's; null: none)
  gate(L,s){if(!s)return null;if(s.gw!=null&&L.spot){const [x,y]=L.spot(s.gw);return L.gates.find(g=>x+1>=g.x&&x<g.x+g.w&&y+1>=g.y&&y<g.y+g.h)||null}return L.gates.find(q=>q.side===s.side)||null},
  // (is gate g of plan L one an assault broke: the one noted, and any more broken in the fight being fought (s.gws: battle/ringworks.js RingWorks pic))
  down(L,s,g){return !!s&&!!s.gate&&(Scars.gate(L,s)===g||(s.gws||[]).some(w=>Scars.gate(L,{gw:w})===g))},
  // (its ring's tiles brought down, on a plan read off the map: those on the map's tiles noted, s.at; null: by its count, near its gate)
  holes(L,s){if(!s||!s.at||!L.under)return null;const o=new Set();for(const w of s.at)for(const i of L.under(w))if(!L.towers.some(q=>q.y*L.S+q.x===i))o.add(i);return o},
  // (its ring's tiles battered and still standing, on a plan read off the map; none on another)
  hurt(L,s){const o=new Set();if(s&&s.hurt&&L.under)for(const w of s.hurt)for(const i of L.under(w))o.add(i);return o},
  line(t){const s=Scars.of(t),bat=s&&s.hurt&&s.hurt.length;if(!s||!s.gate&&!s.holes&&!bat)return '';const n=SIDE_N[s.side];
    return cap1([s.gate&&'its '+n+' gate lies broken',s.holes&&'its '+n+' wall is breached'+(s.holes>1?' in '+s.holes+' places':''),!s.holes&&bat&&'its wall is battered'].filter(Boolean).join(' and '))+': mended by day '+(s.day+SETTLEMENT.scar.days)+'.'}
};
