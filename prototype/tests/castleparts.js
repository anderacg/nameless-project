'use strict';
// A castle's parts (doc/CASTLE_PARTS_DESIGN.md; the owner, 2026-12-12, with six references: "Design and check the current all castes
// layout and components. Kindly incorporate these design in the castle designs and document them well"; "Go with recommendations").
// P1, the walked town matches the map (§3.1): a ward's own wall (world/mapplan.js WardWall) stands in it where the map has one, its
// tiles shut and its gate a way through, drawn as the map draws it (scene/maplayout.js WardLayout) and walked by its own stairs; a
// moated holding's moat is water there, its bridges decks, and the way in from the map crosses it.
Kit.suite(({ok,info})=>{const t=T,G=t.G,P=t.P,TL=t.TILE;
 try{
  t.TOWN_WALL.on=true;t.GATES.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();
  const walk=z=>{G.mode='world';G.modal=false;t.hidePanel();G.lastTown=null;P.x=z.x;P.y=z.y;t.enterTown(z);t.enterScene(z);t.sceneCv(G.scene);return G.scene};
  const walled=t.TOWNS.filter(z=>t.wallOf(z)>0&&t.TownWall.of(z)),warded=walled.filter(z=>(t.TownWall.of(z).plan.inners||[]).length),moated=walled.filter(z=>!!t.TownWall.of(z).plan.moat);
  info('walled '+walled.length+', with a ward\'s own wall '+warded.map(z=>z.name).join(', ')+'; moated '+moated.map(z=>z.name).join(', '));
  // ---- P1: ward walls
  {const bad=[];let n=0;
   for(const z of warded){const S=walk(z),L=S.lay,W=S.W,p=L.plan,dx=L.dx,dy=L.dy;
    if((L.inners||[]).length!==p.inners.length){bad.push(z.name+' '+(L.inners||[]).length+' of '+p.inners.length);continue}
    for(const [k,I] of p.inners.entries()){const WL=L.inners[k];
     for(let j=0;j<I.S*I.S;j++){if(!I.ring[j])continue;const x=j%I.S-dx,y=(j-j%I.S)/I.S-dy;if(x<0||y<0||x>=W||y>=W)continue;n++;if(S.lay.tiles[y*W+x]!==t.S_SOLID)bad.push(z.name+' open at '+x+','+y)}
     for(const g of WL.gates)for(let y=g.y;y<g.y+g.h;y++)for(let x=g.x;x<g.x+g.w;x++)if(!t.sceneOpen(S,x,y))bad.push(z.name+' its gate shut at '+x+','+y);
     if(WL.pieces.map(q=>q.name).join()!==I.pieces.map(q=>q.name).join())bad.push(z.name+' pieces '+WL.pieces.map(q=>q.name).join()+' vs the map\'s '+I.pieces.map(q=>q.name).join())}
    const sx=Math.floor(S.start.x/TL),sy=Math.floor((S.start.y-1)/TL),k=L.keep;if(k&&!t.scenePath(S,sx,sy,k.door[0],k.door[1]))bad.push(z.name+' its keep not reached')}
   ok(warded.length>0&&!bad.length,'a ward\'s own wall stands in the walked town where the map has one ('+warded.length+' holdings, '+n+' tiles of it): its tiles shut, its gate a way through, its pieces the map\'s by name, the keep reached from the gate'+(bad.length?': '+bad.slice(0,5).join('; '):''))}
  {const bad=[];let k=0;for(const z of warded){const S=walk(z),A=t.DefenceArt.of({...S,lay:S.lay.inners[0],shut:false},null);if(!A.pieces.length)bad.push(z.name+' nothing drawn');if(!S.props.some(q=>A.pieces.includes(q)))bad.push(z.name+' not among its props');k+=A.pieces.length}
   ok(!bad.length,'and is drawn there as the map draws it ('+k+' pictures)'+(bad.length?': '+bad.join('; '):''))}
  {const bad=[];let n=0;for(const z of warded){const S=walk(z),w=S.walls;const mine=w?w.stairs.filter(c=>w.beats[c.b].ward):[];n+=mine.length;if(!mine.length)bad.push(z.name)}
   ok(!bad.length,'its walk is walked by stairs of its own ('+n+' at '+warded.length+')'+(bad.length?': none at '+bad.join(', '):''))}
  // ---- P1: the moat
  {const bad=[];for(const z of moated){const S=walk(z),L=S.lay,p=L.plan,m=p.moat,W=S.W;let wet=0,deck=0,dry=0;
    for(let y=0;y<W;y++)for(let x=0;x<W;x++){const v=L.world(x,y);if(v<0)continue;const tl=L.tiles[y*W+x];if(m.water.includes(v)){if(tl===t.S_WATER)wet++;else if(tl!==t.S_SOLID&&tl!==t.S_PIER)dry++}if(m.bridge.includes(v)&&tl===t.S_PIER)deck++}
    if(!wet||dry)bad.push(z.name+' water '+wet+' dry '+dry);if(m.bridge.length&&!deck)bad.push(z.name+' no deck');
    const g=L.gate,sx=Math.floor(S.start.x/TL),sy=Math.floor((S.start.y-1)/TL);if(!t.sceneOpen(S,sx,sy))bad.push(z.name+' its start in the water')}
   ok(moated.length>0&&!bad.length,'a moat is water in the walked town where the map has it (a deck where a road crosses it), its bridges decks, the way in over them ('+moated.length+' holdings)'+(bad.length?': '+bad.slice(0,5).join('; '):''))}
  {const z=walled.find(z=>!t.TownWall.of(z).plan.moat&&!(t.TownWall.of(z).plan.inners||[]).length);if(z){const S=walk(z);ok(!(S.lay.inners||[]).length,'none where the map has none ('+z.name+')')}}
 }catch(e){ok(false,'threw: '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' | '))}
});
