'use strict';
// One place (scene/maplayout.js MapLayout; the owner, 2026-12-05: "the siege should work using the same location (separated map is
// fine but all detail should be the same, as well as outcome) make sure that the gates are working correctly, recheck unit
// pathfinding"): a walled holding's own map, walked and stormed, is its place on the world's map at twice the size. Its ring is
// the map's (the same tiles, towers, gates and pieces), its ground the map's (water, roads, woods), its buildings the holding's own
// lots where they stand, drawn as the map draws them; every way in leads to its hall; you come in by the way nearest where you
// stand and walk out onto the map's own tile. Its assault is the fight on the map at its ring (tests/ringfight.js; the one siege
// battle, 2026-12-10). The map's walls off, or a holding with none: its plan laid out afresh, as before.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,X=t.SETTLEMENT,TW=t.TOWN_WALL,keep={tw:TW.on,fs:t.FIELD_SIZES.on},TILE=t.TILE,MW=t.MW;
 try{
  TW.on=true;t.FIELD_SIZES.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();t.Router.holdings();{const r=t.partyRoster(P);r.add('archer',8);r.add('hum_levy',24)}
  const walled=t.TOWNS.filter(h=>t.TownWall.of(h)),bare=t.TOWNS.filter(h=>!t.TownWall.of(h)),lay=h=>t.SettlementLayout.of(h),open=(L,x,y)=>{const v=x<0||y<0||x>=L.S||y>=L.S?t.S_SOLID:L.tiles[y*L.S+x];return v===t.S_GROUND||v===t.S_PATH||v===t.S_PIER};
  // ---- whose plan is the map's
  ok(walled.length>8&&walled.every(h=>lay(h) instanceof t.MapLayout)&&bare.every(h=>!(lay(h) instanceof t.MapLayout)),'every walled holding\'s plan is read off the map ('+walled.length+'); one with no walls is laid out afresh ('+bare.length+')');
  {TW.on=false;const off=walled.every(h=>!(lay(h) instanceof t.MapLayout));TW.on=true;t.MAP_PLAN.on=false;const off2=walled.every(h=>!(lay(h) instanceof t.MapLayout));t.MAP_PLAN.on=true;ok(off&&off2,'the map\'s walls off, or MAP_PLAN off: every plan laid out afresh, as before')}
  // ---- its ring: the map's own
  {const bad=[];let tiles=0,gates=0,tow=0;for(const h of walled){const L=lay(h),p=L.plan,S=L.S;let n=0,m=0;for(let i=0;i<S*S;i++)if(L.ring[i]){n++;if(!p.at(i%S+L.dx,((i/S)|0)+L.dy))bad.push(h.name+' ring')}for(let i=0;i<p.S*p.S;i++)if(p.ring[i])m++;
    if(n!==m)bad.push(h.name+' '+n+' of '+m+' tiles');if(L.towers.length!==p.towers.length||L.gates.length!==p.gates.length)bad.push(h.name+' towers or gates');
    if(L.pieces.map(q=>q.name).join()!==p.pieces.map(q=>q.name).join())bad.push(h.name+' pieces');
    L.gates.forEach((g,k)=>{const q=p.gates[k];if(g.side!==q.side||L.world(g.x,g.y)!==p.tile(q.x,q.y)||g.w!==q.w||g.h!==q.h)bad.push(h.name+' gate '+k)});
    if(L.ways.length!==p.gaps.length&&L.ways.length<p.gaps.length-1)bad.push(h.name+' ways '+L.ways.length+' of '+p.gaps.length);
    if((L.dx&1)||(L.dy&1)||L.rim.x0<X.land+1||L.rim.y0<X.land+1||L.rim.x1>S-2-X.land||L.rim.y1>S-2-X.land)bad.push(h.name+' grid');tiles+=n;gates+=L.gates.length;tow+=L.towers.length}
   ok(!bad.length,'its ring is the map\'s: the same tiles ('+tiles+'), towers ('+tow+'), gates ('+gates+') and pieces by name, each gate on its own tile of the map, the country '+X.land+' tiles round it'+(bad.length?' — '+bad.slice(0,4).join('; '):''))}
  // ---- its ground: the map's
  {const bad=[];let wat=0,road=0;const rd=new Uint8Array(t.MW*t.MH);for(const r of t.WM.roads)for(const v of r.gen?r.path.concat(r.gen.path.filter(v=>t.tiles[v]===t.T_ROAD)):r.path)rd[v]|=1;/* (the roads as they run now, and the lanes those led round its walls left within: world/ringroads.js) */for(const h of walled){const L=lay(h),S=L.S;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const w=L.world(x,y),v=L.tiles[y*S+x];if(w<0)continue;const k=t.tiles[w];
     if(k===t.T_WATER){wat++;const pl=L.plan,j=(y+L.dy)*pl.S+x+L.dx;if(v!==t.S_WATER&&v!==t.S_PIER&&!(pl.ring[j]||pl.fore[j]||pl.block[j]||pl.pieceAt[j]>=0)&&!L.blds.some(q=>x>=q.x&&x<q.x+q.w&&y>=q.y&&y<q.y+q.h))bad.push(h.name+' dry water '+x+','+y)}else if(v===t.S_WATER&&k!==t.T_FORD&&!(L.plan.moat&&(L.plan.moat.water.includes(w)||L.plan.moat.fill.includes(w))))bad.push(h.name+' water on land');// (a ford off the roads: water there; its moat's, the map's own: tests/castleparts.js)
     if(rd[w]&1){road++;if(v!==t.S_PATH&&v!==t.S_PIER&&v!==t.S_SOLID)bad.push(h.name+' road not paved '+x+','+y)}}}
   ok(!bad.length&&wat>100&&road>500,'its ground is the map\'s: water where the map has water or its moat ('+wat+' tiles; a building the map stands on its shore, on it; its wall standing in it, on it), a street or planks along every road\'s path ('+road+')'+(bad.length?' — '+bad.slice(0,3).join('; '):''))}
  // ---- its buildings: the holding's own lots
  {const bad=[];let n=0,lost=0,doors=0;for(const h of walled){const L=lay(h),p=L.plan,S=L.S;
    for(const l of h.lots){const x=2*(l.x-p.ox)-L.dx,y=2*(l.y-p.oy)-L.dy,c=2*l.n,inGrid=x>=1&&y>=1&&x+c<=S-1&&y+c<=S-2,b=L.blds.find(q=>q.lot===l);if(inGrid!==!!b){bad.push(h.name+' '+l.k+(b?' extra':' missing'));continue}if(!b)continue;n++;
     if(b.x<x||b.y<y||b.x+b.w>x+c||b.y+b.h!==y+c||b.n!==c*TILE||b.at[0]!==x*TILE||b.at[1]!==y*TILE)bad.push(h.name+' '+l.k+' off its tiles');
     for(let j=b.y;j<b.y+b.h;j++)for(let i=b.x;i<b.x+b.w;i++)if(L.tiles[j*S+i]!==t.S_SOLID)bad.push(h.name+' '+l.k+' not solid')}
    const c=h.lots.find(l=>l.k==='centre');if(!L.keep||L.keep.lot!==c||L.keep.k!=='hall'||!L.keep.hall)bad.push(h.name+' keep');
    for(const b of L.blds){if(b.k==='nook'||b.lot.plots||!L.inside(b.door[0],b.door[1]))continue;doors++;if(!b.way)lost++}}
   ok(!bad.length&&n>150,'its buildings are the holding\'s own lots, each on its own tiles at twice the size, its centre the hall ('+n+' buildings)'+(bad.length?' — '+bad.slice(0,4).join('; '):''));
   ok(lost<=2&&doors>60,'a way trodden from every door to the streets ('+(doors-lost)+' of '+doors+'; one with water at its door has none)')}
  // ---- drawn as the map draws them
  {const h=walled.find(z=>z.kind==='city'),S0=t.genTown(h);t.sceneCv(S0);const b=S0.blds.find(q=>q.lot&&q.lot.k==='house'),c=S0.blds.find(q=>q.hall),m=t.lotModel(h,b.lot,2);
   ok(!!b.pic&&b.pic.width===b.n&&m.img.width===b.n&&b.px===b.at[0]&&b.py===b.at[1]&&c.pic.width===2*t.lotModel(h,c.lot).img.width,'drawn as the map draws them: each lot\'s own model twice as fine, on its tiles ('+h.name+': a house '+b.n+' px, its hall '+c.n+')')}
  // ---- the people at their doors
  {const bad=[];let n=0;for(const h of walled){const S0=t.genTown(h),want=t.townRoles(h).filter(r=>t.SCENE_ROLES[r].bld!=='stall'),got=S0.npcs.filter(q=>q.role).map(q=>q.role);n+=got.length;
    if(!got.includes('steward')&&!got.includes('reeve'))bad.push(h.name+' no steward');const miss=want.filter(r=>!got.includes(r));if(miss.length)bad.push(h.name+' lacks '+miss.join(','));
    for(const q of S0.npcs)if(q.role&&!t.sceneFree(S0,q.x,q.y)&&!t.sceneOpen(S0,Math.floor(q.x/TILE),Math.floor((q.y-1)/TILE)))bad.push(h.name+' '+q.role+' in a wall')}
   ok(!bad.length&&n>60,'whoever works there stands at a door: the smith at the smithy, the merchant at the market, the rest lodged in its houses or in the hall\'s court, none missing ('+n+' of them over '+walled.length+' holdings)'+(bad.length?' — '+bad.slice(0,4).join('; '):''))}
  // ---- its ring shut in its streets: no way in but its ways in
  {const bad=[];let n=0;for(const h of walled){const L=lay(h),S=L.S,shut=new Uint8Array(S*S);for(const g of L.doors)for(let j=g.y;j<g.y+g.h;j++)for(let i=g.x;i<g.x+g.w;i++)shut[j*S+i]=1;
    const can=(x,y)=>x>=0&&y>=0&&x<S&&y<S&&!shut[y*S+x]&&[t.S_GROUND,t.S_PATH,t.S_PIER].includes(L.tiles[y*S+x]),seen=new Uint8Array(S*S),q=[];
    for(let a=0;a<S;a++)for(const i of [a,(S-1)*S+a,a*S,a*S+S-1])if(can(i%S,(i/S)|0)&&!seen[i]){seen[i]=1;q.push(i)}
    for(let k=0;k<q.length;k++){const i=q[k],x=i%S,y=(i/S)|0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const j=(y+b)*S+x+a;if((a||b)&&can(x+a,y+b)&&!seen[j]){seen[j]=1;q.push(j)}}}
    const hit=q.find(i=>L.inside(i%S,(i/S)|0));if(hit!=null)bad.push(h.name+' at '+(hit%S)+','+((hit/S)|0));n+=q.length;for(let i=0;i<S*S;i++)if(L.ring[i]&&!shut[i]&&L.tiles[i]!==t.S_SOLID)bad.push(h.name+' wall walked')}
   ok(!bad.length&&n>1000,'its ring shut in its streets: with every way in barred, nothing within its walls is reached from the country, not by a step aslant between two wall tiles either; no wall tile walked ('+walled.length+' rings)'+(bad.length?' — '+bad.slice(0,4).join('; '):''))}
  // ---- every way in leads to the hall
  const flood=(L,from,can)=>{const S=L.S,seen=new Uint8Array(S*S),q=[];for(const i of from)if(can(i%S,(i/S)|0)){seen[i]=1;q.push(i)}for(let k=0;k<q.length;k++){const i=q[k],x=i%S,y=(i/S)|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const j=(y+b)*S+x+a;if(x+a>=0&&y+b>=0&&x+a<S&&y+b<S&&!seen[j]&&can(x+a,y+b)){seen[j]=1;q.push(j)}}}return seen};
  {const bad=[];let n=0,cut=[];for(const h of walled){const L=lay(h),S=L.S,kd=L.keep.door;if(!L.doors.length)bad.push(h.name+' no way in');
    for(const g of L.doors){n++;const p=L.inAt(g),sx=Math.floor(p.x/TILE),sy=Math.floor((p.y-1)/TILE);if(!open(L,sx,sy)||!L.inside(sx,sy)){bad.push(h.name+' '+g.side+g.a+' starts shut');continue}
     if(!flood(L,[sy*S+sx],(x,y)=>open(L,x,y))[kd[1]*S+kd[0]])bad.push(h.name+' '+g.side+g.a+' walk');if(g.keep===false)cut.push(h.name+' '+g.side)}
    if(!L.doors.some(g=>g.keep))bad.push(h.name+' no way to its hall')}
   ok(!bad.length&&n>30,'gates and pathfinding, in its streets: from every one of its '+n+' ways in you stand on open ground inside and can walk to its hall\'s door'+(bad.length?' — '+bad.slice(0,4).join('; '):''));
   ok(cut.length<=3,'within its walls nearly every way in leads to its hall; a quarter cut off by water is not stormed by its own gates ('+(cut.join(', ')||'none')+')')}
  // ---- in by the way nearest you, out onto the map's own tile
  {const h=walled.find(z=>lay(z).gates.length>1),L=lay(h),g=L.gates[1],o=L.out(g.x+g.w/2-.5,g.y+g.h/2-.5),D=t.SIDE_D[g.side];Kit.world();P.x=o.x+D[0]*30;P.y=o.y+D[1]*30;P.tx=null;const S1=t.genTown(h);
   ok(S1.in===g&&Math.hypot(S1.start.x-(g.x+g.w/2)*TILE,S1.start.y-(g.y+g.h/2)*TILE)<8*TILE,'you come in by the way nearest where you stand on the map ('+h.name+', its '+t.SIDE_N[g.side]+' gate of '+L.doors.length+')');
   P.x=h.x;P.y=h.y+TILE;const S2=t.genTown(h),[fx,fy]=L.from(P.x,P.y);ok(S2.in===null&&Math.hypot(S2.start.x/TILE-fx,S2.start.y/TILE-fy)<6,'standing within its walls on the map, you start where you stand ('+Math.round(S2.start.x/TILE)+', '+Math.round(S2.start.y/TILE)+' by '+fx+', '+fy+')');
   // (out: an edge's tile whose own tile of the map is free)
   let e=null;for(let a=1;a<L.S-1&&!e;a++)for(const [x,y,sd] of [[a,0,'N'],[a,L.S-1,'S'],[0,a,'W'],[L.S-1,a,'E']]){const w=L.world(x,y);if(w>=0&&open(L,x,y)&&t.passable(t.tiles[w])&&t.occAt(w%MW,Math.floor(w/MW))===0&&!t.TownWall.at(w%MW,Math.floor(w/MW))){e=[x,y,sd,w];break}}
   t.enterScene(h);t.exitScene(e[2],[e[0],e[1]]);ok(!G.scene&&Math.floor(P.x/TILE)===e[3]%MW&&Math.floor(P.y/TILE)===Math.floor(e[3]/MW),'you walk out onto the map\'s own tile under the one you left by (tile '+(e[3]%MW)+', '+Math.floor(e[3]/MW)+')');Kit.world()}
 }finally{TW.on=keep.tw;t.FIELD_SIZES.on=keep.fs;t.B=null;for(const h of t.TOWNS)delete h.scar}
});
