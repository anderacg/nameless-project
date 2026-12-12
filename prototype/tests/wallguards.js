'use strict';
// The walls' garrison fights beside you (battle/engage.js wallForce, REINF.walls; the owner, 2026-12-12: "Do guard in town or wall
// help player fight", yes): a fight by a walled holding's walls that is not hostile to you brings out part of its garrison, its
// archers first, out of its gate nearest the fight; on the map they are held at that gate and come out of it one after another
// (worldbattle.js DoorOut.gate); its losses come off the garrison, the rest go back in. Not far from its walls, not a hostile
// holding's, not one under siege, not against a realm at peace with it, none with no garrison or with the walls off.
Kit.suite(({ok,info})=>{const t=T,G=t.G,P=t.P,W=t.W,X=t.REINF.walls,TW=t.TOWN_WALL,on0=TW.on,g0=t.GATES.on;
 const end=()=>{if(t.B&&!t.B.over){t.B.over=true;t.B.endT=0}if(t.B)t.finishBattle();Kit.done({cont:true,world:true})};
 try{
  TW.on=true;t.GATES.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();t.Router.holdings();{const r=t.partyRoster(P);r.add('archer',8)}
  // (a walled holding with a garrison, not besieged, and open ground 3 tiles out from one of its gates)
  let z=null,at=null;
  for(const h of t.TOWNS){if(t.wallOf(h)<=0||!(h.gar>=6)||!h.owner||h.closed())continue;const r=t.TownWall.of(h);if(!r||!r.gates.length)continue;const cx=(r.x0+r.x1+1)/2*t.TILE,cy=(r.y0+r.y1+1)/2*t.TILE,sh=new Set(r.shut);
    for(const i of r.gates){const gx=(i%t.MW+.5)*t.TILE,gy=(Math.floor(i/t.MW)+.5)*t.TILE,l=Math.hypot(gx-cx,gy-cy)||1,x=gx+(gx-cx)/l*3*t.TILE,y=gy+(gy-cy)/l*3*t.TILE,j=Math.floor(y/t.TILE)*t.MW+Math.floor(x/t.TILE);
      if(t.walkTile(j)&&t.WM.kind[j]!==t.T_WATER&&!sh.has(j)&&!t.TownWall.inside(r,x,y)){z=h;at={x,y};break}}if(z)break}
  if(!z){info('no walled holding with open ground before a gate: nothing to check');return}
  W.lords=[];W.patrols=[];W.caravans=[];W.monsters=[];t.bandits.length=0;P.fac=null;
  const band=(x=P.x+5,y=P.y)=>{const b=t.asParty({x,y,n:6,cool:0,t:0,a:0,kind:'bandits'});t.bandits.push(b);return b};
  const vs=()=>({kind:'party',ref:band(),n:6,band:'bandits'});
  Kit.goTo(at.x,at.y);Kit.world({encCool:0});const gar0=z.gar;
  // ---- who helps
  {const e=vs(),f=t.wallForce(e),n=Math.min(X.most,gar0,Math.max(1,Math.round(gar0*X.share[t.Clock.isNight?'night':'day']))),rng=new Set(z.races.map(k=>t.RACES[k].ranged));
   ok(f&&f.src===z&&f.kind==='garrison'&&f.troops.length===n&&f.part===n,'bandits at '+z.name+'’s gate: '+(f?f.troops.length:0)+' of its garrison of '+gar0+' come out ('+n+' meant)');
   const bows=f?f.troops.filter(k=>rng.has(k)).length:0;ok(f&&bows>=Math.min(Math.ceil(n/2),t.garList(z).filter(k=>rng.has(k)).length),'its archers first ('+bows+' of '+n+')');
   const r=t.TownWall.of(z),gd=f&&Math.min(...r.gates.map(i=>Math.hypot((i%t.MW+.5)*t.TILE-f.door.x,(Math.floor(i/t.MW)+.5)*t.TILE-f.door.y)));
   ok(f&&gd===0&&Math.hypot(f.door.x-at.x,f.door.y-at.y)<=4*t.TILE+1,'out of one of its gates, the one nearest the fight');
   t.bandits.length=0}
  {Kit.goTo(at.x+400,at.y);const f=t.wallForce(vs());ok(!f||f.src!==z,'400 px from its walls: no one of '+z.name+' comes out'+(f?' ('+f.src.name+'’s, near there)':''));Kit.goTo(at.x,at.y);t.bandits.length=0}
  {const R=t.realmOf(z.owner),own=Object.prototype.hasOwnProperty.call(R,'hostile'),h0=R.hostile;R.hostile=()=>true;
   try{ok(!t.wallForce(vs()),'a holding hostile to you: no one comes out')}finally{if(own)R.hostile=h0;else delete R.hostile}t.bandits.length=0}
  {z.besiegers=()=>[{}];try{ok(!t.wallForce(vs()),'a holding under siege: its men stay on its walls')}finally{delete z.besiegers}t.bandits.length=0}
  {const g=z.gar;z.gar=0;try{ok(!t.wallForce(vs()),'no garrison: no one')}finally{z.gar=g}t.bandits.length=0}
  {TW.on=false;try{ok(!t.wallForce(vs()),'the walls off: no one')}finally{TW.on=true}t.bandits.length=0}
  {const facs=Object.keys(t.FACS).filter(k=>k!==z.owner&&k!=='player'&&t.realmOf(k));const peace=facs.find(k=>!t.atWar(z.owner,k)),war=facs.find(k=>t.atWar(z.owner,k));
   const lordOf=fac=>({kind:'lord',ref:t.asParty({id:'L'+fac,name:'Lord '+fac,fac,x:P.x+5,y:P.y,troops:Array(6).fill('hum_spear'),state:'rest',tgt:z.name,sd:0,dead:false,cool:0})});
   if(peace)ok(!t.wallForce(lordOf(peace)),'against a realm at peace with it ('+peace+'): no one');else info('no realm at peace with '+z.owner);
   if(war){const e=lordOf(war),f=t.wallForce(e);ok(f&&f.src===z&&/against the /.test(e.help.get(f).why),'against a realm at war with it ('+war+'): they come out ('+(f?e.help.get(f).why:'none')+')')}else info('no realm at war with '+z.owner)}
  // ---- on the pre-battle page, one of REINF.max, first
  {Kit.world({encCool:0});t.startEncounter(vs());const e=G.enc,f=e.allies[0];
   ok(f&&f.door&&f.src===z&&e.allies.length<=t.REINF.max,'they stand first among those beside you (of at most '+t.REINF.max+')');
   ok(new RegExp('the garrison of '+z.name+' \\(\\d+ fighters\\), its archers and gate guards out against the bandits at its walls').test(Kit.panel()),'the page says who and why');
   // ---- the fight on the map: held at the gate, out of it one after another
   t.act('fight');Kit.engage();const b=t.B,d=b&&b.gateOut,men=b?b.units.filter(u=>u.sourceArmy===f):[];
   ok(b&&b.world&&d&&d.men.length===men.length&&men.length===f.part,'on the map their '+men.length+' men held at the gate');
   const out=()=>men.filter(u=>!u.waiting&&u.hp>0),got=new Map();
   for(let i=0;i<Math.round((t.DOOR_OUT.first+t.DOOR_OUT.gap*1.5)/.05);i++){t.updateBattle(.05);for(const u of out())if(!got.has(u))got.set(u,Math.hypot(u.x-d.at.x,u.y-d.at.y))}
   ok(out().length>=1&&out().length<men.length&&[...got.values()].every(r=>r<12),'out of it one after another ('+out().length+' of '+men.length+' after '+b.t.toFixed(1)+' s), each at the gate');
   for(let i=0;i<Math.round(t.DOOR_OUT.gap*men.length/.05)+4;i++)t.updateBattle(.05);ok(out().length===men.length,'all of them out in time');
   const dead=out()[0];dead.hp=1;t.applyDmg(dead,999);
   b.units.filter(u=>u.team===1).forEach(u=>t.applyDmg(u,999));for(let i=0;i<80&&!b.over;i++)t.updateBattle(.05);end();
   ok(z.gar===gar0-1,'won with one of them dead: the garrison '+gar0+' → '+z.gar+', the rest back in');
   ok(!f.src.gone&&W.lords.length===0,'the holding stands, nothing routed')}
  ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
 }finally{TW.on=on0;t.GATES.on=g0}
});
