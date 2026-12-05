'use strict';
/* ---------- the town scene: laid out from the town's seed, people, walls and trade ---------- */
// A ring of walls (or a fence where there are none) with the gate at the bottom, a market square in the middle and a street
// down to the gate. The buildings of the people who work here go where they like to stand (the hall at the top, the barracks
// and stable by the gate, the tavern, smithy and temple by the square), houses fill the rest, and every door gets a path
// to the streets, so the whole town is walkable. Port towns have the sea along the east wall, with a pier.
// The same town always gets the same layout.
// which panel tabs a holding offers (the town panel and the scene agree on this: the places it has, ui/town.js PLACES)
const TAB_N={recruit:'Recruit',trade:'Trade',stores:'Stores',smith:'Smith',stable:'Stable',jobs:'Jobs',tavern:'Tavern'};
function townTabs(t){
  const tabs=t.T.tabs.map(k=>[k,TAB_N[k]]);
  if(PLACES.fief.at(t))tabs.unshift(['fief','Fief']);
  tabs.push(['garrison','Garrison']);
  // any holding that is not yours or your employer's can be attacked from its own tab
  if(PLACES.siege.at(t))tabs.push(['siege','Besiege']);
  return tabs;
}
// the people who work here: everyone whose tab the holding offers (the reeve instead of the steward in your own fief)
function townRoles(t){
  const tabs=townTabs(t).map(x=>x[0]);
  return Object.keys(SCENE_ROLES).filter(r=>{const R=SCENE_ROLES[r];if(r==='steward')return t.owner!=='player';if(r==='priest')return !!t.T.temple;return tabs.includes(R.tab)});
}
/* (the town's streets: its plan (scene/settlement.js SettlementLayout: the ring, the gates on its roads' sides, the streets, the
   square, the keep, its places and houses) and the people in it: whoever works here at their door, merchants at the stalls, two
   guards inside every gate, its folk in the streets, lords staying here by the hall. side: the side you come in by (the gate on
   it, else the nearest: where you stand, S.start); none: its main gate. A walled holding's plan is the map's own (MapLayout):
   its buildings its lots, drawn as the map draws them) */
function genTown(t,side){
  const L=SettlementLayout.of(t),W=L.S,H=L.S,R=seeded(t.seed*977+11),ri=(a,b)=>a+Math.floor(R()*(b-a+1)),X=SETTLEMENT;
  const S={kind:'town',ref:t.name,W,H,tiles:L.tiles,lay:L,blds:L.blds.map(b=>({...b})),npcs:[],folk:[],deco:L.deco,style:t.style||t.races[0],clim:t.clim||climAt(t.x,t.y),wall:L.wall,seed:t.seed,col:facCol(t),dev:t.owner?facDev(t.owner):null,port:L.port,
    gates:L.gates,gate:L.gate,square:L.square,pier:L.pier,cul:typeof holdingCulture==='function'?holdingCulture(t):'vale'};
  const at=(x,y)=>sceneAt(S,x,y),foot=(x,y)=>({x:(x+.5)*TILE,y:(y+1)*TILE-3}),roles=townRoles(t);
  // the people who work here, at their doors (the map's own plan: whoever has no door of his own, in the hall's court); a merchant at the first stall (at the market's door)
  for(const r of roles){const R0=SCENE_ROLES[r];if(R0.bld==='stall')continue;const b=S.blds.find(x=>x.k===R0.bld)||(L.plan&&S.blds.find(x=>x.hall));if(!b)continue;if(!b.role)b.role=r;
    S.npcs.push({role:r,...foot(b.door[0],b.door[1]),dir:1,ph:R()*6});if(b.npcs)S.npcs[S.npcs.length-1].x+=10*b.npcs;b.npcs=(b.npcs||0)+1}
  {const st=S.deco.find(d=>d.k==='stall')||S.blds.find(b=>b.k==='market'||b.type==='stall');if(st&&roles.includes('merchant'))S.npcs.push({role:'merchant',...(st.door?foot(st.door[0],st.door[1]):{x:(st.x+1)*TILE,y:(st.y+2)*TILE-3}),dir:1,ph:R()*6})}
  // townsfolk wander the streets
  S.walk=[];for(let j=2;j<H-2;j++)for(let i=2;i<W-2;i++)if(at(i,j)===S_PATH)S.walk.push([i,j]);
  const folk=clamp(Math.round((t.pop||100)/25),3,16),race=t.races;
  for(let i=0;i<folk&&S.walk.length;i++){const [x,y]=S.walk[ri(0,S.walk.length-1)];S.folk.push({folk:true,...foot(x,y),dir:1,race:race[i%race.length],v:ri(0,23),wait:R()*3,t:0})}
  // lords staying here, by the hall
  {const hall=S.blds.find(b=>b.k==='hall');if(hall)lordsInside(t).slice(0,3).forEach((l,i)=>S.npcs.push({lord:l.id,x:(hall.door[0]+.5)*TILE-14*(i+1),y:(hall.door[1]+1)*TILE-3,dir:1,ph:R()*6,race:t.races[0]}))}
  // two guards inside every gate (a holding with no walls and no watch of its own: none)
  if(L.wall>0||(t.T.guards||0)>0)for(const g of L.gates)for(const [q,dir] of [[g.a-1,1],[g.a+HoldingPlan.wide(g),-1]]){const [x,y]=L.edge(g.side,q,L.clear(g.side));if(sceneOpen(S,x,y))S.npcs.push({guard:true,...foot(x,y),dir,ph:R()*6,race:race[0]})}
  // (read off the map (scene/maplayout.js): in by the way nearest where you stand on it, or where you stand within its walls)
  if(L.arrive){const a=L.arrive(P.x,P.y);S.in=a.in;S.start=a.start}else{S.in=L.gateOn(side||L.gate.side);S.start=L.inAt(S.in)}
  return S;
}
