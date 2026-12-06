'use strict';
// A holding's walls on the map (world/mapplan.js MapPlan, world/townwalls.js TownWall; doc/FORTIFICATIONS_DESIGN.md step 3; the
// owner, 2026-12-05: its walls' own plan plugged "into the real world map"): every holding with walls is ringed in its culture's
// shape round its real buildings, of the pieces its own plan is made of; no wall on water, a building or a road; a gate or an
// open way where each road crosses it; its walls shut to every way and walker (router.js SHUT bit 4, world.js walk), so the way in
// is by a gate; raised and razed with the walls; drawn at half size where you have seen them; shut to its foes; the world runs on
// with no one standing in a wall. Off: none.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,X=t.TOWN_WALL,on0=X.on,TL=t.TILE,MW=t.MW,names=a=>a.map(z=>z.name).join(', ');
 try{
  X.on=true;Kit.begin('soldier',3);Kit.world();t.Router.holdings();
  const walled=t.TOWNS.filter(z=>t.wallOf(z)>0),open=t.TOWNS.filter(z=>t.wallOf(z)===0),plan=z=>t.TownWall.of(z).plan,rd=t.MapPlan.roads();
  ok(walled.length&&walled.every(z=>t.TownWall.of(z))&&open.every(z=>!t.TownWall.of(z)),'a ring round every holding with walls ('+walled.length+'); none round the '+open.length+' without (no fences for now)');
  // ---- fitted to the map: round its real buildings, in its culture's shape, of its plan's pieces
  {const inner=z=>z.lots.filter(l=>t.MapPlan.inner(l)),out=walled.filter(z=>!inner(z).every(l=>{const r=t.TownWall.of(z);for(let y=l.y;y<l.y+l.n;y++)for(let x=l.x;x<l.x+l.n;x++)if(!t.TownWall.inside(r,x,y))return false;return true}));
   ok(!out.length,'each holds its centre, its houses and its inner works, every tile of them ('+walled.reduce((n,z)=>n+inner(z).length,0)+' buildings'+(out.length?'; not: '+names(out):'')+')');
   const by={};for(const z of walled){const p=plan(z);by[p.trace]=(by[p.trace]||0)+1}
   ok(walled.every(z=>plan(z).trace===t.Trace.of(z,t.holdingCulture(z)))&&Object.keys(by).length>1,'in its culture’s own shape, as its plan’s: '+Object.keys(by).map(k=>by[k]+' '+k).join(', '));
   ok(walled.every(z=>{const p=plan(z),w=p.box.x1-p.box.x0-1,h=p.box.y1-p.box.y0-1;return w>=p.need&&h>=p.need}),'never smaller than its kind’s own plan');
   const pcs=walled.flatMap(z=>plan(z).pieces.map(q=>[plan(z),q]));
   ok(pcs.length&&pcs.every(([p,q])=>q.name&&p.def.row(q)&&p.def.at(q.tiles[0]%p.S,(q.tiles[0]/p.S)|0)===q),'cut into the same pieces, each named and of its wall’s type ('+pcs.length+': '+['tower','gate','wall'].map(k=>pcs.filter(x=>x[1].k===k).length+' '+k+'s').join(', ')+')');
   ok(walled.every(z=>plan(z).towers.filter(q=>q.great).length===1),'one great tower each');
   // (the land as it is: no wall on water or rock, on a building, or on a road)
   const wet=walled.filter(z=>plan(z).shut.some(w=>!t.passable(t.tiles[w]))),on=walled.filter(z=>plan(z).shut.some(w=>t.MapPlan.built(w))),road=walled.filter(z=>plan(z).shut.some(w=>rd[w]&1));
   ok(!wet.length&&!on.length,'no wall on water or rock, none on a building'+(wet.length+on.length?' (not: '+names(wet.concat(on))+')':''));
   ok(!road.length,'none on a road: every tile of every road’s path clear of them'+(road.length?' (not: '+names(road)+')':''));
   const partial=walled.filter(z=>{const p=plan(z);let n=0;for(let i=0;i<p.S*p.S;i++)if(p.full[i]&&!p.ring[i]&&p.pieceAt[i]<0)n++;return n>4});
   ok(partial.length>0,'open where the land is: '+partial.length+' rings end at water, rock or a road ('+names(partial.slice(0,4))+'…)');
   // (the roads: each crossing a gate or an open way; a cut corner a road crosses left square for its gate)
   const cr=walled.flatMap(z=>plan(z).cross.map(q=>[z,q])),lost=cr.filter(([z,q])=>!plan(z).open.includes(q.w)),gates=walled.reduce((n,z)=>n+plan(z).gates.length,0);
   ok(cr.length&&!lost.length,'every road’s crossing open ('+cr.length+' crossings of '+walled.length+' rings: '+gates+' gates, the rest open ways)'+(lost.length?'; not at '+names([...new Set(lost.map(x=>x[0]))]):''));
   ok(walled.every(z=>plan(z).open.length>0),'every ring has a way in');
   const city=walled.filter(z=>z.kind==='city'),cg=city.map(z=>plan(z).cross.filter(q=>q.g).length),cc=city.map(z=>plan(z).cross.length);
   ok(cg.reduce((a,b)=>a+b,0)*2>cc.reduce((a,b)=>a+b,0),'the cities’ roads mostly through gatehouses ('+cg.reduce((a,b)=>a+b,0)+' of '+cc.reduce((a,b)=>a+b,0)+' crossings)')}
  // ---- shut on the router's layer; the way in by a gate
  const h=t.townBy('Ashford'),r=t.TownWall.of(h),mx=(r.x0+r.x1)/2,my=(r.y0+r.y1)/2;
  ok(r.shut.every(i=>t.SHUT[i]&4)&&r.gates.every(i=>!(t.SHUT[i]&4)),h.name+' ('+(r.x1-r.x0+1)+' × '+(r.y1-r.y0+1)+' tiles): its walls shut ('+r.shut.length+' tiles), its gates open ('+r.gates.length+')');
  {const onPath=new Set((t.WM.roads||[]).flatMap(q=>q.path));ok(r.gates.some(i=>onPath.has(i)),'a gate on a road’s own path through its wall');
   // (closed all round: from outside, its middle reached only through a gate or an open way, even stepping corner to corner)
   const leak=walled.filter(z=>{const q=t.TownWall.of(z),wall=new Set(q.shut.concat(q.gates)),seen=new Set(),st=[[q.x0-1,q.y0-1]];
     while(st.length){const [x,y]=st.pop(),i=y*MW+x;if(x<q.x0-1||y<q.y0-1||x>q.x1+1||y>q.y1+1||x<0||y<0||x>=MW||y>=t.MH||seen.has(i)||wall.has(i)||!t.walkTile(i)||t.SHUT[i]&2)continue;seen.add(i);if(x===z.tx&&y===z.ty+1)return true;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(dx||dy)st.push([x+dx,y+dy])}return false});
   ok(!leak.length,'every ring closed, wading too: from outside, its middle reached only by a gate or an open way'+(leak.length?'; not: '+names(leak):''))}
  {const out={x:(r.x0-6)*TL,y:my*TL},p=t.findPath(out.x,out.y,h.x,h.y+12,30);ok(p&&p.some(i=>r.gates.includes(i))&&!p.some(i=>r.shut.includes(i)),'the way in from outside ('+(p&&p.length)+' tiles): by a gate, over no wall');
   const gx=i=>Math.min(...r.gates.map(g=>Math.abs(g%MW-i))),w=r.parts.filter(q=>q.y===r.y1&&t.passable(t.tiles[q.i+MW])&&t.passable(t.tiles[q.i+2*MW])).sort((a,b)=>gx(b.x)-gx(a.x))[0],o={x:(w.x+.5)*TL,y:(w.y+2.5)*TL};for(let k=0;k<80;k++)t.walk(o,0,-1,1);
   ok(Math.floor(o.y/TL)>w.y,'walking straight at the wall: stopped before it ('+Math.floor(o.y/TL)+' vs the wall’s row '+w.y+')')}
  // (you ride in from outside: round to a gate and up to the holding)
  {Kit.world();Kit.goTo((r.x0-5)*TL,my*TL);t.Router.holdings();const n=Kit.travel(h.x,h.y+10,6000),d=Math.hypot(P.x-h.x,P.y-h.y-10);
   ok(d<40||G.mode!=='world','riding to '+h.name+' from outside its walls: there in '+n+' steps ('+Math.round(d)+' px off, '+G.mode+')');Kit.world()}
  // (raised and razed with the walls)
  {const v=open.find(z=>z.kind==='village'&&z.lots);v.wall=1;t.Router.holdings();const rv=t.TownWall.of(v);ok(rv&&rv.shut.length&&rv.shut.every(i=>t.SHUT[i]&4)&&rv.gates.length,'a village fortified (palisade): its ring raised and shut ('+rv.shut.length+' tiles, '+rv.plan.pieces.length+' pieces)');
   v.wall=0;t.Router.holdings();ok(!t.TownWall.of(v)&&rv.shut.every(i=>!(t.SHUT[i]&4)||t.TOWNS.some(z=>z!==v&&t.TownWall.of(z)&&t.TownWall.of(z).shut.includes(i))),'its walls razed: the ring gone, its tiles open')}
  // (drawn: its pieces among the buildings at half their plan's size, only where you have seen their ground)
  {Kit.goTo(mx*TL,(r.y1+3)*TL);t.reveal();const ents=[];t.TownWall.ents(h,ents,{x:P.x-t.VW/2,y:P.y-t.VH/2});let err=null;try{t.drawWorld()}catch(e){err=e}const A=t.TownWall.art(h,r);
   ok(ents.length>0&&!err,'drawn among the buildings ('+ents.length+' pieces in view of '+A.length+')');ok(A.every(q=>q.w===q.img.width/2&&q.h===q.img.height/2),'each its plan’s own picture at half size');
   const far=t.TOWNS.find(z=>t.TownWall.of(z)&&!t.TownWall.of(z).parts.some(q=>t.seenTile(q.x,q.y)));if(far){const e2=[];t.TownWall.ents(far,e2,{x:far.x-t.VW/2,y:far.y-t.VH/2});ok(!e2.length,'not where you have never seen ('+far.name+')')}}
  // (the world runs on: after two days no one stands in a wall)
  {Kit.world();const n=Kit.frames(900,.2),movers=[...t.W.lords.filter(l=>!l.dead&&!l.inside),...t.W.caravans||[],...t.bandits,...(t.W.refugees||[])];
   const stuck=movers.filter(o=>t.TownWall.at(Math.floor(o.x/TL),Math.floor(o.y/TL)));ok(!stuck.length,'after '+n+' frames of the world, none of '+movers.length+' parties stands in a wall'+(stuck.length?': '+stuck.slice(0,3).map(o=>o.name||o.kind).join(', '):''))}
  // ---- shut to its foes (the owner, 2026-11-06): besieged, its gates shut too, no way in; its besiegers camp outside a gate;
  // you, its foe, met at that gate; lifted, open again
  {Kit.world();const L=t.W.lords.find(l=>!l.dead&&l.fac!==h.owner),s0={st:L.state,tgt:L.tgt,x:L.x,y:L.y},In=(x,y)=>t.TownWall.inside(r,Math.floor(x/TL),Math.floor(y/TL));t.Router.holdings();ok(!t.TownWall.shutTo(h),'at peace: its gates open');
   const pics=()=>t.TownWall.art(h,r).map(q=>q.img.toDataURL()).join(),p0=pics();
   L.state='siege';L.tgt=h.name;t.Router.holdings();const cp=t.TownWall.camp(h,{x:(r.x0-8)*TL,y:h.y});
   ok(t.TownWall.shutTo(h)&&r.gates.every(i=>t.SHUT[i]&4),'besieged: every gate shut ('+r.gates.length+' tiles)');
   ok(!t.findPath((r.x0-6)*TL,my*TL,h.x,h.y+12,40),'no way in while it is shut');
   ok(cp&&!In(cp.x,cp.y)&&t.findPath((r.x0-6)*TL,my*TL,cp.x,cp.y,40),'its besiegers’ camp outside a gate, reached from outside');
   ok(pics()!==p0,'its gates drawn shut, their portcullises down');
   const mp=h.meetPoint();ok(mp&&!In(mp.x,mp.y),'riding at it now: you are met before a gate, outside its walls');
   Object.assign(L,{state:s0.st,tgt:s0.tgt});t.Router.holdings();ok(!t.TownWall.shutTo(h)&&r.gates.every(i=>!(t.SHUT[i]&4))&&pics()===p0,'the siege lifted: its gates open again');
   t.Timed.of(P,'hostile').extend(h.owner,60);Kit.goTo((r.x0-4)*TL,my*TL);t.Router.holdings();ok(t.TownWall.shutTo(h),'you its foe at its walls: shut to you');
   Kit.goTo(h.x,h.y+20);t.Router.holdings();ok(!t.TownWall.shutTo(h),'but not on one already inside them (you may still get out)');t.Timed.of(P,'hostile').clear?.(h.owner);Kit.world()}
  // ---- on the full map and the minimap
  {Kit.world();t.Router.holdings();const pic=t.fullMapPic(t.WM,1,new Uint8Array(MW*t.MH).fill(1),t.LAND,t.TOWNS),g=pic.getContext('2d'),q=r.parts[0],c=g.getImageData(q.x,q.y,1,1).data,w=t.fmRgb(t.TownWall.mapCol(h));
   ok(c[0]===w[0]&&c[1]===w[1]&&c[2]===w[2],'on the full map: its walls where you have seen them');let err=null;try{t.drawWorld()}catch(e){err=e}ok(!err,'and on the minimap, its outline')}
  // ---- its pieces' types on the map's plan (data/defences.js base.at, base.road): a great road's gate and the towers beside it
  {const DF=t.DEFENCES,n={},odd=[];let roads=0,gates=0;
   for(const x of t.TOWNS){const w=t.TownWall.of(x);if(!w||w.plan.wall<1)continue;const p=w.plan,D=p.def,lv=p.wall;
    for(const q of p.pieces){if(q.k==='tower')n[q.place]=(n[q.place]||0)+1;
     if(q.k==='gate'){gates++;if(q.of.road){roads++;if(D.type(q)!==DF.base.road[lv])odd.push(x.name+' '+q.name)}else if(D.type(q)!==DF.base.gate[lv])odd.push(x.name+' '+q.name)}
     if(q.k==='tower'&&!q.great&&D.type(q)!==(DF.base.at[q.place]||DF.base.tower)[lv])odd.push(x.name+' '+q.name)
     if(q.k==='tower'&&(q.place==='road')!==!!(q.of.gate&&q.of.road))odd.push(x.name+' '+q.name+' place')}}
   ok(!odd.length&&roads>0&&n.road>0&&n.corner>0,'on the map: a tower\'s type by its place ('+Object.keys(n).map(k=>n[k]+' '+k).join(', ')+'), '+roads+' of '+gates+' gates a great road\'s, the greater gate and gate towers there'+(odd.length?'; not: '+odd.slice(0,5).join(', '):''))}
  /* ---- a wall as wide as a deck, and aslant across a cut corner (the owner, 2026-12-06, with two boards: "the wall with
     battlement should be bigger the wall should also have diagonal variant") */
  {const TT=t.TILE,SA=t.SETTLE_ART,cities=walled.filter(z=>plan(z).diags.length),bad=[];let fores=0,ds=0;
   for(const z of walled){const p=plan(z),S=p.S,sh=new Set(p.shut);for(let j=0;j<S*S;j++){if(!p.fore[j])continue;fores++;const x=j%S,y=(j-x)/S,hj=p.host[j];
     if(p.inside(x,y)||p.full[j]||p.zone[j]||hj<0||!p.ring[hj]||p.tile(x,y)!==p.tile(hj%S,(hj-hj%S)/S)||!sh.has(p.tile(x,y)))bad.push(z.name+' '+x+','+y)}
    for(let j=0;j<S*S;j++)if(p.block[j]){const q=p.towers[p.block[j]-1];if(p.tile(j%S,(j-j%S)/S)!==p.tile(q.x,q.y)||!p.body(j%S,(j-j%S)/S))bad.push(z.name+' tower '+j)}}
   // (off: the wall half a tile thick, a cut corner a stair; the same line, towers, gates and tiles shut either way)
   const same=walled.filter(z=>{const p=plan(z);X.deck=false;let q;try{q=new t.MapPlan(z)}finally{X.deck=true}return !q.fore.some(v=>v)&&!q.diags.length&&q.shut.join()===p.shut.join()&&q.open.join()===p.open.join()&&q.ring.join('')===p.ring.join('')&&q.towers.length===p.towers.length&&q.gates.length===p.gates.length});
   ok(fores>500&&!bad.length&&same.length===walled.length,'a wall its tile of the map whole: '+fores+' half tiles of its outer half, each on a tile its line shuts, a tower its whole tile; with the deck off the same line, towers, gates and tiles shut, at all '+same.length+(bad.length?'; not: '+bad.slice(0,4).join(', '):''));
   // (a cut corner: no outer half in its square; its band's south edge meets the straight wall's at both its ends)
   const ends=[];for(const z of cities){const p=plan(z),S=p.S;for(const d of p.diags){ds++;const c=d.c*TT,xa=(d.x+d.sx*d.c)*TT,xb=d.x*TT,ya=t.MapPlan.southAt(d,xa),yb=t.MapPlan.southAt(d,xb);let f=0;for(let j=0;j<S*S;j++)if(p.zone[j]===p.diags.indexOf(d)+1&&p.fore[j])f++;
     if(f||ya!==d.y*TT+(d.sy>0?0:2*TT)||yb!==d.y*TT+(d.sy>0?c:2*TT-c))ends.push(z.name+' '+d.k)}}
   ok(cities.length>=3&&ds>=8&&!ends.length,'a cut corner aslant: '+ds+' corners at '+cities.length+' cities, each a band '+2+' half tiles deep north to south, square on to the wall at both its ends'+(ends.length?'; not: '+ends.join(', '):''));
   // (its picture: the corner in strips, each by its own ground line, none of its tiles drawn as a stair; a southern corner's parapet before the man on it)
   const z=cities.find(q=>plan(q).diags.some(d=>d.sy<0))||cities[0],p=plan(z),ring=t.TownWall.of(z),A=t.TownWall.art(z,ring),[ox,oy]=p.px(0,0),st=A.filter(q=>q.strip&&!q.crest),cr=A.filter(q=>q.strip&&q.crest),d=p.diags.find(d=>d.sy<0)||p.diags[0];
   const mine=st.filter(q=>q.strip===d.k+1),lines=mine.map(q=>(q.foot-oy)*2-t.MapPlan.southAt(d,(q.x+q.w/2-ox)*2));
   const big=A.filter(q=>ring.plan.pieces.some(o=>o.k==='tower'&&o.name===p.art.pieces[A.indexOf(q)].piece)),wideT=big.every(q=>q.w>=TT);
   ok(mine.length>=d.c*TT/SA.strip&&mine.every(q=>q.w<=SA.strip/2+2)&&lines.every(v=>Math.abs(v)<=SA.strip+2)&&(d.sy>0||cr.some(q=>q.strip===d.k+1))&&big.length>0&&wideT,
    'its picture at '+z.name+': corner '+d.k+' in '+mine.length+' strips '+SA.strip/2+' px wide, each by its band\'s south edge there (off by '+Math.max(...lines.map(Math.abs)).toFixed(1)+' at most)'+(d.sy<0?', its parapet a piece before the man on it':'')+'; '+big.length+' towers a tile wide');
   ok(p.art&&[...t.DefenceArt.kept.entries()].filter(([k])=>k[0]==='A').every(([,R])=>R.fit&&R.fit.u===1&&R.fit.v===1&&R.fit.z===1),'a corner\'s model is drawn at its own size')}
  // ---- off
  {X.on=false;t.Router.holdings();ok(!t.TownWall.of(h)&&r.shut.every(i=>!(t.SHUT[i]&4)),'off: no walls, none shut')}
 }finally{X.on=on0;t.Router.holdings()}
});
