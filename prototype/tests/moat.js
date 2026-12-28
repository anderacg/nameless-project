'use strict';
// A holding's moat (world/mapplan.js MapPlan#ditch, #moatWays; world/townwalls.js TownWall.moats; the owner, 2026-12-10: "Please
// check moat, consider them as water and make sure they blend well with water and other tiles. Moat should be wider as well and
// should completely place around walls (if any)"): TOWN_WALL.moat.width tiles of water round the whole wall, a bridge at each way
// out and where a road must cross it, no road, work or field on its band; water to the map (the router's, the painter's, the full
// map's, the land's nature's), its water painted to its wall's foot as a pond's, nothing growing in it.
Kit.suite(({ok,info})=>{
 const t=T,X=t.TOWN_WALL,M=X.moat,on0=X.on,MW=t.MW,MH=t.MH;window.requestAnimationFrame=()=>0;
 try{
  X.on=true;Kit.begin('soldier',3);Kit.world();t.Router.holdings();t.holdShut(true);
  const mo=t.TOWNS.filter(z=>t.TownWall.of(z)&&t.TownWall.of(z).plan.moat&&!t.TownWall.of(z).plan.moat.dry),plan=z=>t.TownWall.of(z).plan,bs=t.MapPlan.bridges();
  ok(mo.length>0&&M.width>=2,'a moat round '+mo.length+' rings, '+M.width+' tiles wide: '+mo.map(z=>z.name).join(', '));
  // (each tile out of its wall by how many tiles it lies from its line, eight ways)
  const far=(p,v,n)=>{const x=v%MW,y=(v-x)/MW;for(let d=0;d<=n;d++)for(let j=-d;j<=d;j++)for(let i=-d;i<=d;i++){if(Math.max(Math.abs(i),Math.abs(j))!==d)continue;const a=x+i,b=y+j;if(a>=0&&b>=0&&a<MW&&b<MH&&p.side(b*MW+a)===0)return d}return n+1};
  const rd=new Uint8Array(MW*MH);for(const r of t.WM.roads)for(const v of r.path)rd[v]=1;
  // (wide and whole: every tile of its band (its line's outside, width tiles out) its water, a bridge over it, the world's own water
  // or rock; a road only on its band's outer tiles where no road round it is dry (Highmoor's, a lake at its corner), a building only
  // a neighbour's left standing in it, or its own port's on the shore (walls never on water, the owner, 2026-12-10: "wall should
  // never cross the rivers": Saltmere's harbour outside its wall, at its foot))
  {const bad=[],kept=[],left=[];let n=0;
   for(const z of mo){const p=plan(z),m=p.moat,own=new Set(m.water.concat(m.bridge,m.span,m.fill)),road=new Set(m.road),lots=new Set(m.lots);
    const x0=p.box.x0-M.width-1,y0=p.box.y0-M.width-1,x1=p.box.x1+M.width+1,y1=p.box.y1+M.width+1;
    for(let y=Math.max(0,y0);y<=Math.min(MH-1,y1);y++)for(let x=Math.max(0,x0);x<=Math.min(MW-1,x1);x++){const v=y*MW+x;if(p.side(v)<=0)continue;const d=far(p,v,M.width);if(d>M.width)continue;n++;
     if(own.has(v)||t.tiles[v]===t.T_WATER||t.tiles[v]===t.T_FORD||bs[v]||!t.passable(t.tiles[v]))continue;
     if(road.has(v)&&d===M.width)kept.push(z.name+' '+x+','+y);else if(lots.has(v)&&(!z.lots.includes(t.LOT[t.OCC[v]])||t.LOT[t.OCC[v]].k==='port'))left.push(z.name+' '+x+','+y);else bad.push(z.name+' '+x+','+y+' d'+d)}}
   ok(n>0&&!bad.length,'its band whole: '+n+' tiles within '+M.width+' of its walls, each its water, a bridge, the world\'s water or rock'+(bad.length?' (not: '+bad.slice(0,6).join('; ')+')':''));
   info('a road kept on its band\'s outer tiles: '+(kept.length?kept.length+' ('+kept.slice(0,3).join('; ')+')':'none')+'; another holding\'s building or its own port\'s left in it: '+(left.length?left.length+' tiles ('+left.slice(0,2).join('; ')+')':'none'))}
  // (closed: the tiles at its wall's foot all round it its water, a bridge or the world's water or rock: a loop)
  {const bad=[];for(const z of mo){const p=plan(z),m=p.moat,own=new Set(m.water.concat(m.bridge,m.span,m.fill));let gap=0;
    for(let y=p.box.y0-1;y<=p.box.y1+1;y++)for(let x=p.box.x0-1;x<=p.box.x1+1;x++){const v=y*MW+x;if(p.side(v)<=0||far(p,v,1)!==1)continue;
     if(!own.has(v)&&t.passable(t.tiles[v])&&t.tiles[v]!==t.T_WATER&&t.tiles[v]!==t.T_FORD&&!bs[v]&&!m.lots.includes(v))gap++}
    if(gap)bad.push(z.name+' '+gap)}
   ok(!bad.length,'closed: every tile at its walls\' foot outside its water, a bridge, the world\'s water or rock, on all '+mo.length+(bad.length?' (gaps: '+bad.join(', ')+')':''))}
  // (a bridge across it at each way out, width tiles long where its band is dry, or to the world's own bridge (Saltmere's north
  // gate, a lake's); every road on its band on a bridge or its outer tiles)
  {const short=[],wet=[];let nw=0;for(const z of mo){const p=plan(z),m=p.moat,cross=new Set(m.bridge.concat(m.span,m.road));nw+=m.ways.length;
    for(const w of m.ways)if(w.k<M.width&&(()=>{const o=w.dx+w.dy*MW,s=w.dy?1:MW;for(let q=0;q<w.n;q++){const v=w.w+q*s+(w.k+1)*o;if(t.passable(t.tiles[v])&&t.tiles[v]!==t.T_WATER&&t.tiles[v]!==t.T_FORD&&!t.MapPlan.built(v)&&!bs[v])return true}return false})())short.push(z.name+' '+(w.w%MW)+','+Math.floor(w.w/MW));
    for(const v of m.water.concat(m.fill))if(rd[v])wet.push(z.name+' '+(v%MW)+','+Math.floor(v/MW));
    for(const v of cross)if(!rd[v]&&!m.bridge.includes(v))wet.push(z.name+' '+(v%MW)+','+Math.floor(v/MW)+' (no road)')}
   ok(nw>=mo.length&&!short.length&&!wet.length,'a bridge at each of its '+nw+' ways out, across its whole band; no road in its water'+(short.length||wet.length?' (not: '+short.concat(wet).slice(0,6).join('; ')+')':''))}
  // (a bridge comes down on land and its way goes on: no fill between moat and lake at its far end (Tidewatch's postern))
  {const bad=[],flood=(from,go,cap)=>{const seen=new Set(from.filter(go)),Q=[...seen];for(let i=0;i<Q.length&&Q.length<cap;i++)for(const d of [1,-1,MW,-MW]){const u=Q[i]+d;if(!seen.has(u)&&go(u)){seen.add(u);Q.push(u)}}return Q.length};let n=0;
   for(const z of mo){const p=plan(z),m=p.moat,F=new Set(m.fill),W=new Set(m.water.concat(m.bridge)),go=v=>v>=0&&v<t.tiles.length&&t.passable(t.tiles[v])&&t.tiles[v]!==t.T_WATER&&t.tiles[v]!==t.T_FORD&&!bs[v]&&!t.MapPlan.built(v)&&!W.has(v)&&p.side(v)>0,S=M.shore;
    for(const w of m.ways){const o=w.dx+w.dy*MW,s=w.dy?1:MW,end=[];for(let q=0;q<w.n;q++)end.push(w.w+q*s+(w.k+1)*o);if(flood(end,go,S)<S)continue;n++;if(flood(end,v=>go(v)&&!F.has(v),S)<S)bad.push(z.name+' '+(w.w%MW)+','+Math.floor(w.w/MW))}}
   ok(n>0&&!bad.length,'the '+n+' bridges that can come down on land do, their way on left dry'+(bad.length?' (not: '+bad.join(', ')+')':''))}
  // (water to the map: shut to every walker (router.js SHUT bit 4), its bridges and spans open; still water to the painter
  // (TownWall.moats), to the land's nature (WorldArt's plan wk, its depth a pond's) and to the full map)
  {const A=t.TownWall.moats(),P=t.WorldArt.ensure();let bad=0,n=0,shut=0,dep=0;for(const z of mo){const m=plan(z).moat;
    for(const v of m.water.concat(m.fill)){n++;if(!(t.SHUT[v]&4))shut++;if(A.at[v]!==1||P.wk[v]!==1)bad++;if(!P.dep[v])dep++}
    for(const v of m.bridge.concat(m.span))if(t.SHUT[v]&4)shut++}
   ok(n>0&&!bad&&!shut&&!dep,'its '+n+' tiles of water shut on the map, its bridges open; still water to the painter and the land\'s nature, with a depth'+(bad||shut||dep?' (not: '+bad+' water, '+shut+' shut, '+dep+' depth)':''))}
  // (painted: a chunk at a moated ring's corner, as the map's painter paints it: its water to its wall's face all along (the px
  // just out of the face wet: no strip of ground, no sawtooth), none within its walls (but by the world's own water, two tiles:
  // Ashford's pond by its west wall spilt within before the moat too); nothing growing in it. The first ring whose corner's chunk
  // shows 50 px of its face: walls never on water (the owner, 2026-12-10: "wall should never cross the rivers") moved Ashford,
  // its cut corner's chunk 45 px)
  const corner=z=>{const p=plan(z),A=t.TownWall.moats(),WA=t.WorldArt,fine=t.paintRes(),T0=t.TILE,cx=Math.floor((p.box.x0-1)*T0/t.CHUNK),cy=Math.floor((p.box.y1+1)*T0/t.CHUNK);
   const j=WA.paintJob(cx,cy,fine);t.runGen(j.gen);const rec=j.rec,[X,Y,w,h]=WA.rect(cx,cy);let face=0,dry=0,inn=0,wetIn=0,grow=0;const wt=new Set(),nat=(x,y)=>{for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const u=(y+j)*MW+x+i;if(t.tiles[u]===t.T_WATER||t.tiles[u]===t.T_FORD||t.WM.river[u]&3)return true}return false};
   for(const [v,L] of A.lip){const tx=v%MW,ty=(v-tx)/MW;if(!p.shut.concat(p.open).includes(v))continue;for(let b=0;b<16;b++)for(let a=0;a<16;a++){const gx=tx*T0+a,gy=ty*T0+b;if(gx<X||gy<Y||gx>=X+w||gy>=Y+h)continue;
     const f=p.faceOut(2*(gx-p.ox*T0)+1,2*(gy-p.oy*T0)+1);if(f>2&&f<=6){face++;if(!rec.wet[(gy-Y)*w+gx-X])dry++}}}
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){const tx=(X+x)>>4,ty=(Y+y)>>4,v=ty*MW+tx;if(p.side(v)<0&&!nat(tx,ty)){inn++;if(rec.wet[y*w+x]){wetIn++;wt.add(tx+','+ty+':'+A.at[v]+':'+t.tiles[v])}}}
   for(const q of rec.props||[]){const v=Math.floor(q.y/T0)*MW+Math.floor(q.x/T0);if(A.at[v]===1&&p.moat.water.includes(v))grow++}
   return{z,face,dry,inn,wetIn,wt,grow}};
  {let c=null;for(const z of mo){c=corner(z);if(c.face>50)break}const {z,face,dry,inn,wetIn,wt,grow}=c;
   ok(face>50&&dry<=face*.02,z.name+'\'s corner painted: its water at its wall\'s face, '+(face-dry)+' of '+face+' px just out of it wet');
   ok(inn>500&&!wetIn&&!grow,'none within its walls ('+wetIn+' of '+inn+' px wet'+(wt.size?': '+[...wt].slice(0,8).join(' '):'')+'), nothing growing in its water ('+grow+')')}
  // ---- the mix (the owner, 2026-12-28: "Do we even have a castle above the hills? The one without moat?", "Make them mixed
  // varieties"; MapPlan.ringOf): its ground decides what the chance gives, on a hill nothing, on a low rise its moat's cut left dry (water
  // does not stand on a slope; as wide as a moat; a moat all the same where the world's water feeds it, a stream run down to it), on low
  // ground water; the test world has a castle of each. A hillfort's own ditch (dugOf) aside
  {const R=t.CASTLE_PLANS.land.rise,up=z=>t.CastlePlan.land(z).rise,kind=z=>plan(z).ringKind(),nm=L=>L.map(z=>z.name).join(', '),
     W2=t.TOWNS.filter(z=>t.TownWall.of(z)&&t.wallOf(z)>=M.wall&&!t.MapPlan.dugOf(plan(z).plan)),
     hill=W2.filter(z=>up(z)>=R[1]),di=W2.filter(z=>up(z)>=R[0]&&up(z)<R[1]&&kind(z)),low=W2.filter(z=>up(z)<R[0]),we=low.filter(z=>kind(z));
   ok(M.high&&hill.length>0&&hill.every(z=>!kind(z)&&!plan(z).moat),'on a hill no moat and no ditch: '+nm(hill));
   const wetAt=v=>t.tiles[v]===t.T_WATER||t.tiles[v]===t.T_FORD,fed=z=>{const p=plan(z),b=p.box,n=M.width+M.join;for(let y=Math.max(0,b.y0-n-1);y<=Math.min(MH-1,b.y1+n+1);y++)for(let x=Math.max(0,b.x0-n-1);x<=Math.min(MW-1,b.x1+n+1);x++){const v=y*MW+x;if(wetAt(v)&&p.side(v)>0&&far(p,v,n)<=n)return true}return false},
     dr=di.filter(z=>plan(z).moat.dry),fd=di.filter(z=>!plan(z).moat.dry);
   ok(di.length>0&&di.every(z=>kind(z)==='dry'&&plan(z).moat&&plan(z).moat.width===M.width)&&dr.length>0&&dr.every(z=>!fed(z)&&!plan(z).moat.water.some(v=>t.TownWall.moats().at[v]===1)),'on a low rise its cut left dry, as wide as a moat, no water to the map: '+nm(dr));
   ok(fd.every(z=>fed(z)&&mo.includes(z)),'and a moat where the world\'s water feeds its cut, no brook ending at a dry ditch: '+(nm(fd)||'none here'));
   ok(we.length>0&&we.every(z=>kind(z)==='moat'&&mo.includes(z))&&mo.every(z=>low.includes(z)||fd.includes(z)),'water else on low ground only: '+nm(we));
   ok(hill.some(z=>z.kind==='castle')&&we.some(z=>z.kind==='castle'),'the test world has a castle on a hill with no moat and a moated castle on low ground');
   // (the dry cut in the 3D view: its earth laid flat on the ground's sheet (TownWall.ditches, gfx/terrain3d.js Flat3D make), not stood
   //  up as cards behind its wall, where it was not seen; the 2D map draws it as before)
   {const z=dr[0],b=plan(z).box,TL=t.TILE,W3=t.World3D,st=W3.state,c=t.ctx,d0=c.drawImage;let n=0;Kit.goTo((b.x0+b.x1)/2*TL,(b.y1+3)*TL);t.reveal();
    const cam={x:t.P.x-t.VW/2,y:t.P.y-t.VH/2},cut=()=>{const e=[];t.TownWall.ents(z,e,cam);return e.filter(q=>q.wp&&q.wp.part==='ditch').length},flat=k=>{n=0;t.TownWall.ditches(k);return n},n2=cut();
    try{c.drawImage=function(){n++;return d0.apply(this,arguments)};W3.state='ready';const n3=cut(),on=flat(cam),off=flat({x:cam.x+400*TL,y:cam.y});
     ok(n2>0&&n3===0&&on>=n2&&off===0,z.name+'\'s dry cut: '+n2+' pieces on the 2D map, none stood up in the 3D view, '+on+' laid on its ground, '+off+' drawn from far off')}
    finally{delete c.drawImage;W3.state=st}}
   // (the sure moat, moat.sure: where the chance gives no castle on low ground one, the one whose hash is least has it; where one has it, none is added)
   ok(M.sure&&t.MapPlan.sure()===null,'a castle on low ground has a moat by chance here: none is added');
   const s0=M.share;try{M.share=0;t.MapPlan.sured=null;const s=t.MapPlan.sure();
     ok(!!s&&s.kind==='castle'&&up(s)<R[0]&&t.MapPlan.ringOf(s,plan(s).plan)==='moat'&&W2.every(z=>z===s||!t.MapPlan.ringOf(z,plan(z).plan)),'where the chance gives none, one castle on low ground has its world\'s sure moat ('+(s&&s.name)+') and no other holding one')}
   finally{M.share=s0;t.MapPlan.sured=null}}
 }finally{X.on=on0}
});
