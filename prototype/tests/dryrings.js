'use strict';
// Walls never on water (the owner, 2026-12-10, of Brinewatch's curtain straight across its inlet: "First, dont spawn holding like
// this, wall should never cross the rivers"; world/townwalls.js TOWN_WALL.dryOnly, world/worldplace.js PLACE_DRY): no wall of a
// walled holding (its curtain and towers, its gates, its wards' walls) stands on water, a river's, a ford's, a lake's or the
// sea's: on the test world, on other generated worlds and round a village that raises a palisade. The test world's rings hold no
// river and no water on their line; its walled holdings stand where their ring's room is dry. Off: every holding and wall as before.
Kit.suite(({ok,info})=>{
 const t=T,r0=Math.random,raf=window.requestAnimationFrame,X=t.TOWN_WALL,on0=X.on,d0=X.dryOnly,P=t.PLACE_DRY,p0=P.on,MW=t.MW;
 // (each walled holding's ring: its wall's tiles on water (rings, wards, gates), the river's tiles within, its line's water)
 const survey=()=>{const M=t.WM,wet=w=>w>=0&&t.MapPlan.water(w),out=[];
  for(const h of t.TOWNS){const r=t.TownWall.of(h);if(!r)continue;const p=r.plan,S=p.S,on=new Set(),line=new Set();let river=0;
   for(const L of [p,...(p.inners||[])])for(let i=0;i<S*S;i++)if(L.ring[i]){const w=p.tile(i%S,(i/S)|0);if(wet(w))on.add(w)}
   for(const g of p.gates)for(let y=g.y;y<g.y+g.h;y++)for(let x=g.x;x<g.x+g.w;x++){const w=p.tile(x,y);if(wet(w))on.add(w)}
   for(let i=0;i<S*S;i++)if(p.full[i]){const w=p.tile(i%S,(i/S)|0);if(wet(w))line.add(w)}
   for(let y=p.box.y0;y<=p.box.y1;y++)for(let x=p.box.x0;x<=p.box.x1;x++){const w=y*MW+x;if(p.side(w)<0&&wet(w)&&M.river[w]&3)river++}
   out.push({h,on:on.size,line:line.size,river})}
  return out};
 const nm=L=>L.map(o=>o.h.name+(o.on?' '+o.on+' on':'')+(o.river?' river '+o.river:'')+(o.line?' line '+o.line:'')).join(', ')||'none';
 const install=R=>{Math.random=t.seeded(3);window.requestAnimationFrame=()=>0;t.forgeInstall(R);t.startGame('soldier',t.BGS.soldier);t.G.quietEvents=true};
 try{
  X.on=true;Kit.begin('soldier',3);Kit.world();
  // ---- the test world: every walled holding's ring dry, none with a river within or water on its line
  {const S=survey(),wall=S.filter(o=>t.wallOf(o.h)>0);
   ok(wall.length>=15&&wall.length===t.TOWNS.filter(h=>t.wallOf(h)>0).length,'the test world: '+wall.length+' walled holdings, each with its ring');
   ok(S.every(o=>!o.on),'no wall, tower or gate on water: '+nm(S.filter(o=>o.on)));
   ok(S.every(o=>!o.river&&!o.line),'no river within a ring, no water on its line: '+nm(S.filter(o=>o.river||o.line)));
   const B=t.townBy('Brinewatch'),m=t.WM;
   {const g=B&&t.placeDryness(m,{wa:t.placeWaterSums(m)},B.ty*MW+B.tx,B.kind),o=S.find(o=>o.h===B);
    ok(g>0&&o&&!o.on&&!o.line,'Brinewatch, by the owner’s picture: none of its walls on its inlet, its ring’s room dry'+(g<1?' at its core (its bay by its ring as a moat)':'')+' ('+(B&&B.tx+','+B.ty)+')')}
   // (its walled ones' rooms (placeDryness): whole, or the core of it)
   const F={wa:t.placeWaterSums(m)},dry=wall.filter(o=>t.placeDryness(m,F,o.h.ty*MW+o.h.tx,o.h.kind)>0);
   ok(dry.length===wall.length,'each walled holding’s ring’s room dry, or its core: '+dry.length+' of '+wall.length+' ('+wall.filter(o=>t.placeDryness(m,F,o.h.ty*MW+o.h.tx,o.h.kind)<1).map(o=>o.h.name).join(', ')+' its core only)')}
  // ---- a village raising a palisade by the water: its wall none on it either (a stilt village's or a port's line open to it)
  {const V=t.TOWNS.filter(h=>h.kind==='village'&&t.wallOf(h)<=0),w0=V.map(h=>h.wall);
   try{for(const h of V){h.wall=1;if(h.layout&&h.layout.sync)h.layout.sync()}
    const S=survey().filter(o=>V.includes(o.h));
    ok(S.length===V.length&&S.every(o=>!o.on),V.length+' villages with a palisade raised: no wall on water ('+nm(S.filter(o=>o.on))+')');
    info('raised: water on its line or a river within (an open side): '+nm(S.filter(o=>o.line||o.river)))}
   finally{V.forEach((h,i)=>{h.wall=w0[i];if(h.layout&&h.layout.sync)h.layout.sync()})}}
  // ---- other worlds: no wall on water; a river within a ring now and then at most (a capital on a river's head, its ring open)
  for(const seed of ['DRYRINGS','CASTLEPLAN','SECOND KEEP']){install(t.genWorld(t.normSettings({preset:'normal',seed})));
   const S=survey();
   ok(S.length>=10&&S.every(o=>!o.on),'world '+seed+': '+S.length+' walled, no wall on water ('+nm(S.filter(o=>o.on))+')');
   ok(S.filter(o=>o.river).length<=1,'world '+seed+': a river within one ring at most ('+nm(S.filter(o=>o.river))+')');
   info('world '+seed+': water on the line (an open side to the sea or a lake): '+nm(S.filter(o=>o.line&&!o.river)))}
  // ---- off (TOWN_WALL.dryOnly, PLACE_DRY on false): the test world as it was, its walls in the water again
  {let R=null;try{X.dryOnly=false;P.on=false;R=t.genWorld(t.classicSettings());install(R);
    const at=n=>{const h=R.holdings.find(o=>o.name===n);return h?h.tx+','+h.ty:'none'},was={Brinewatch:'277,200',Ashford:'81,83',Saltmere:'221,241','Karn Hold':'338,78',Highmoor:'122,141'};
    ok(Object.entries(was).every(([n,v])=>at(n)===v),'off: the walled holdings where they stood ('+Object.keys(was).map(n=>n+' '+at(n)).join(', ')+')');
    const S=survey(),on=S.filter(o=>o.on);
    ok(on.length>=5,'off: '+on.length+' rings with wall on water again ('+nm(on)+')')}
   finally{X.dryOnly=d0;P.on=p0}}
 }finally{Math.random=r0;window.requestAnimationFrame=raf;X.on=on0;X.dryOnly=d0;P.on=p0}
});
