'use strict';
/* ---------- a holding's walls as they stand on the map (doc/FORTIFICATIONS_DESIGN.md step 3; the owner, 2026-12-05: "can we then
   make this concept and plug into the real world map?") ----------
   Its pieces (a ring in its culture's shape, world/trace.js TRACES,
   towers, gates, each a piece with its type: world/defences.js Defences), but fitted to the map as it is, not laid out afresh:
   - round its real buildings: its centre, houses, nooks and inner works (lots.js INNER), a yard's width of ground between them
     and the wall (TOWN_WALL.pad), never smaller than its kind's own plan; a building of its own in the wall's line: held too;
   - on a grid of half tiles (S a side, its corner the map's tile (ox, oy)): a wall is half a tile thick, as the buildings are drawn
     at half their plan's size on the map;
   - a ring whole (the owner, 2026-12-06: "make sure there is no gap on walls"): its wall stands in water and on rock
     (TOWN_WALL.stand; a road's bridge through its line a gate like any), none on a building or a road. Never on water since
     2026-12-10 (TOWN_WALL.dryOnly; the owner: "wall should never cross the rivers"): its line set where it holds none. A building of the
     holding in its line is taken inside and the ring laid again (hold, inLine). A side whose line a road runs along is moved
     off it (TOWN_WALL.shift), and one a river runs along too (wet); a square corner a road runs round on the line is cut
     (clip), the road passing outside;
   - dry (the owner, 2026-12-06: "most castles should not have water tiles flow into their manor area or through walls and mostly
     is a moat around the outside of the wall"): its sides are set where its line crosses the least water, a building across a
     river or a lake left outside if need be (TOWN_WALL.dry, dryOff), so a river runs along outside its wall, not under it; a
     pond within it may stay;
   - a round wall (TRACES.round) is laid as eight sides: the cut form, its corners TOWN_WALL.oct of its shorter side deep, drawn
     aslant (laid: the form it is laid in; trace: its culture's, the streets' and the hall's);
   - a way where a road of the world crosses its line (a road's own path as the generator laid it; never an estate's track: one
     is laid clear of its walls), roads beside each other one wider gate; a cut corner a road crosses is left square, for its
     gate; where its line is not straight there all the same (a round wall's turn), an open way between two towers;
   - few gates (doc/CASTLE_LAYOUT_DESIGN.md step 1; the owner, 2026-12-07: "make it like a real castle layout"): of its ways it
     keeps its kind's count (TOWN_WALL.gates: a fort or a castle one gatehouse and a postern, a city four gates), shuts the rest
     and has their roads led round outside to a gate kept (rule, around; laid on the map by world/ringroads.js);
   - towers at its corners, a pair at each gate, then no run of wall longer than TOWN_WALL.span tiles without one (stand).
   Read by world/townwalls.js TownWall (the router's shut tiles, the gates, the drawing). Never saved: made again from the holding
   when its walls, its buildings or the roads change (MapPlan.key) ---------- */
class MapPlan{
  // (what changes it: its walls, its shape, the buildings it holds, a new road)
  static key(t){const L=t.lots||[],c=L.find(l=>l.k==='centre');return [wallOf(t),t.kind,holdingCulture(t),MapPlan.made(),L.length,L.reduce((n,l)=>n+l.x*3+l.y*7+l.n,0),c&&c.p&&c.p[16]||0].join('|')}
  static of(t){const k=MapPlan.key(t),c=MapPlan.kept.get(t);if(c&&c.key===k)return c.plan;const plan=new MapPlan(t);MapPlan.kept.set(t,{key:k,plan});return plan}
  // (a lot the walls are raised round)
  static inner(l){return l.k==='centre'||l.k==='house'&&l.type!==STABLE_YARD.type||l.k==='nook'||INNER.includes(l.k)}
  /* (the roads a plan reads: the world's own, each as the generator laid it (pathOf: its path before it was led round a ring,
     world/ringroads.js). Never an estate's track: a track is laid after the walls, clear of them (lots.js estTrack), so no plan
     changes when one is laid. made: how many there are) */
  static pathOf(rd){return (rd.gen?rd.gen.path:rd.path)||[]}
  static made(){const R=WM.roads||[],k=MapPlan.mn;if(k&&k.of===R&&k.n===R.length)return k.v;let v=0;for(const rd of R)if(!rd.est)v++;MapPlan.mn={of:R,n:R.length,v};return v}
  // (the roads on the map's tiles: 1 a tile of a road's path, +2 where it runs east or west, +4 north or south; kept till a road is made)
  static roads(){const R=WM.roads||[],k=MapPlan.rd;if(k&&k.of===R&&k.n===R.length)return k.at;const at=new Uint8Array(MW*MH);
    for(const rd of R){if(rd.est)continue;const P=MapPlan.pathOf(rd);for(let i=0;i<P.length;i++){at[P[i]]|=1;for(const j of [i-1,i+1])if(j>=0&&j<P.length){const d=Math.abs(P[j]-P[i]);at[P[i]]|=d===1?2:d===MW?4:0}}}
    MapPlan.rd={of:R,n:R.length,at};return at}
  // (the map's bridges' spans, a tile each (WM.crossings): a span is road on the map, its water under it; one may carry no road now)
  static bridges(){const C=WM.crossings||[],k=MapPlan.br;if(k&&k.of===C&&k.n===C.length)return k.at;const at=new Uint8Array(MW*MH);
    for(const c of C)if(c.kind==='bridge')for(const v of c.tiles)at[v]=1;MapPlan.br={of:C,n:C.length,at};return at}
  constructor(t){const X=TOWN_WALL,cul=holdingCulture(t),trace=Trace.of(t,cul),wall=wallOf(t),oct=X.diag&&X.oct>0&&trace==='round',laid=oct?'cut':trace,TR=TRACES[laid];
    Object.assign(this,{t,cul,trace,laid,wall,kind:t.kind,seed:t.seed,need:(Trace.core(t,trace)-4)>>1,towers:[],gates:[],gaps:[],pass:[]});
    // (its box, grown a tile a side till its shape holds its buildings (a round wall's turns, a cut corner); past TOWN_WALL.grow: square)
    // (a round wall: eight sides, its corners cut TOWN_WALL.oct of its shorter side deep, an odd count of half tiles as a city's)
    const deep=b=>{const n=Math.min(b.x1-b.x0+1,b.y1-b.y0+1);return oct?Math.max(3,Math.round(n*2*X.oct)|1):TR.corners?Math.min(SETTLEMENT.cut[t.kind]||0,n>>1):0};
    // (a building of its own left in its line once it is grown, moved and cut: held too, and laid again, TOWN_WALL.hold times at most)
    // (a planned fort's or castle's, world/castleplan.js: its plan's own box and corners, its buildings put into it before; its
    // land's rules after, as any ring's: bank, step, a corner a road crosses or clips. Nothing is grown, moved or held)
    const P=this.plan=CastlePlan.of(t);this.arc=null;let fin;
    this.more=[];for(let n=0;;n++){this.steps=[];let b=P?Object.assign({},P.box):this.box(),g=0;if(P)this.held=P.held();for(;!P&&g<=X.grow&&!this.has(this.form(b,deep(b)));g++)b={x0:b.x0-1,y0:b.y0-1,x1:b.x1+1,y1:b.y1+1};
      let cut=P?P.cuts.slice():g>X.grow?0:deep(b);if(!P)b=this.off(b,cut);const h0=this.held,w0=this.wetOut,d=P?b:this.dryOff(b,cut);
      // (set off the water: its corners cut again by its new size, grown again a tile or two till that shape holds its
      // buildings; else where it was (2026-12-06: Elderglen's grew six tiles a side, its cut corners on its neighbours' fields))
      // (dryOnly: grown no wetter than it was set, else its corners square where they hold its buildings so, never back on the water)
      if(d!==b){let e=d;const D=X.dryOnly,ok=q=>!cut||this.has(this.form(q,deep(q))),up=q=>({x0:q.x0-1,y0:q.y0-1,x1:q.x1+1,y1:q.y1+1});
        for(let k=0;k<TOWN_WALL.dry.grow&&!ok(e)&&!(D&&MapPlan.wetLine(up(e))>MapPlan.wetLine(d));k++)e=up(e);
        if(ok(e)){b=e;if(cut)cut=deep(b)}else if(D&&this.has(this.form(d,0))){b=e=d;cut=0}else{this.held=h0;this.wetOut=w0;this.dry=null}
        // (grown so, a side may lie on a road it was moved off before: moved off it again, as its water allows
        // (2026-12-07: Elderglen's west side, two hamlets' track along it for eight tiles, each an open way))
        if(b===e)b=this.off(b,cut,true)}
      // (a cut corner a road crosses: square; a square one a road clips, running round it on its line and never in: cut
      // TOWN_WALL.clip deep, the road left outside it, where it still holds its buildings. Laid again; then once more square
      // where a road crosses a corner so cut)
      const cs=(r,was)=>[0,1,2,3].map(k=>{const c0=Array.isArray(was)?was[k]:was;return r.bad.includes(k)?0:r.clip.includes(k)&&!c0?X.clip:c0});
      // (a plan of wards, or with an open side: its own shape, no bank or step)
      if(P&&(P.joined||P.open.length))this.banks=[];else{cut=this.bank(b,cut);this.step(b,cut)}
      let r=this.lay(b,cut);fin=[b,cut];if(r.bad.length||r.clip.length){let c2=cs(r,cut);if(!this.has(this.form(b,c2)))c2=cs({bad:r.bad,clip:[]},cut);
        r=this.lay(b,c2);if(r.bad.length)this.lay(b,c2=cs({bad:r.bad,clip:[]},c2));fin=[b,c2]}
      const hit=!P&&n<X.hold?this.inLine():[];if(!hit.length)break;this.more.push(...hit)}
    this.curve(...fin);
    // (lines: its lines of wall within its curtain, a planned castle's (WallLine, below; doc/CASTLE_LINES_LEVELS_DESIGN.md §2),
    // the innermost first: laid before its towers stand, which are spaced by their ends; inners: its old name; inner: the first,
    // null none)
    this.gateways();this.lines=this.inners=WallLine.all(this);this.inner=this.lines[0]||null;this.stand();this.widen();for(const I of this.lines)I.widen();Defences.cut(this);this.def=new Defences(this,wall,cul,0,P&&P.main?P.row.kit||'outer':null,P&&P.suburb?(x,y)=>P.suburb(this.tile(x,y)):null);
    // (on the map: the tiles its walls shut (a building in its line shuts its own), each gate's and open way's own, and its rim's
    // box, tiles. Every other tile of its line a walker could cross (a run of wall not built, a stream or a shore shallow enough to
    // wade: map.js walkTile) is a way in too: shut with its gates)
    const R=this.rim,S=this.S,shut=new Set(),open=new Set(this.gaps),line=new Set(),pass=new Set(this.pass);
    for(let i=0;i<S*S;i++)if(this.full[i]){const w=this.tile(i%S,(i/S)|0);if(w<0||!walkTile(w))continue;line.add(w);if(this.ring[i]&&!pass.has(w)||MapPlan.built(w)||this.cliff.has(w))shut.add(w)}
    for(const q of this.gates){const ns=q.side==='N'||q.side==='S';for(let i=0;i<(ns?q.w:q.h);i++)open.add(this.tile(...this.row(q,q.a+i,0)))}
    for(const w of open)shut.delete(w);for(const w of line)if(!shut.has(w))open.add(w);this.shut=[...shut];this.open=[...open];this.box={x0:this.ox+(R.x0>>1),y0:this.oy+(R.y0>>1),x1:this.ox+(R.x1>>1),y1:this.oy+(R.y1>>1)};this.moat=this.ditch();
    // (its inner ward's own wall: its tiles shut with its own; its line its own now, WallLine#seal)
    if(this.inner){this.shut=[...new Set([...this.shut,...this.lines.flatMap(I=>I.shut)])];for(const I of this.lines)I.seal()}}
  /* (its moat, or null (the owner, 2026-12-07: "build a moat ... Dont fix to these holdings just randomly select"; 2026-12-10:
     "consider them as water and make sure they blend well with water and other tiles. Moat should be wider as well and should
     completely place around walls"): a holding of TOWN_WALL.moat.wall walls or better has one by a hash of its place, under
     moat.share, as its ground lets it (ringOf: water on low ground, its cut left dry on a low rise, none on a hill). A closed loop round its line: every tile of the country within moat.width tiles of it (eight ways) that
     is dry land, {water: [tile]}, shut on the map with its walls (TownWall.of). The world's own water in that band (a river, a
     lake, the sea, a ford, a bridge's span) is its moat there and joins it; rock is left dry (a castle's back to its cover).
     Before each run of its gates' and open ways' tiles a bridge across it toward the gate, {bridge: [tile]}: water under it,
     open to walk (ways: [{w: the run's first tile, n: its tiles, dx, dy: its way out, k: the tiles it spans}], drawn by
     gfx/defenceart.js MoatArt). Its band is the ring's own: roads led round and the estates' tracks keep out of it (clear), its
     works and fields too (lots.js Layout#wallBox); a road or a building still in it is left dry ({road, lots: [tile]}). Where
     the world's water lies within moat.join tiles past its band, the dry country between, {fill: [tile]}: water too, so the two
     are one body (the owner, 2026-12-07: "check if the world has river near by so it not look weird"), but for the way on from a
     bridge's far end. All of it is still water
     to the map's painter (TownWall.moats: its colours by climate and depth, its bank, no plant in it); width: its band's. A dry
     ditch (dug: a hillfort's, TOWN_WALL.ditch) the same, its band its own width, no fill; dry: true, dug earth to the painter
     (gfx/defenceart.js MoatArt.ditch), shut on the map as its water would be, crossed as a marsh is in a fight) */
  /* (what rings its walls (P: its plan, wall: its walls), by chance and by its ground (the owner, 2026-12-28: "Do we even have a
     castle above the hills? The one without moat?", "Make them mixed varieties"): a holding of TOWN_WALL.moat.wall walls or
     better has a ring by a hash of its place, under moat.share, or as its world's one sure castle (sure). What it is, by how its
     ground stands over the land round it (moat.high; CastlePlan.land's rise against CASTLE_PLANS.land.rise): on a hill none
     (null), on a low rise its moat's cut left dry ('dry': water does not stand on a slope; as wide as a moat, so its roads and gates
     stand as a moat's; a moat all the same where the world's water feeds it, ditch), on low ground water ('moat'). A plan whose kit digs a ditch (dugOf, a hillfort's): 'ditch' wherever it stands) */
  static ringOf(t,P,wall=wallOf(t)){const M=TOWN_WALL.moat;if(MapPlan.dugOf(P))return 'ditch';if(!M||!(M.width>0)||wall<M.wall)return null;
    const R=CASTLE_PLANS.land.rise,up=M.high?CastlePlan.land(t).rise:-Infinity;if(up>=R[1]||!(hash(t.tx,t.ty,M.salt)<M.share||MapPlan.sure()===t))return null;
    return up>=R[0]?'dry':'moat'}
  /* (its world's one sure moat (moat.sure): where no castle on low ground has one by chance, the castle on low ground whose hash
     is least has it (a world's castles a mix: worldplace.js placeHill); null: one has it by chance, or no castle stands low) */
  static sure(){const M=TOWN_WALL.moat,c=MapPlan.sured;if(c&&c.of===WM&&c.T===TOWNS)return c.t;let best=null,bv=Infinity;
    if(M.sure)for(const o of TOWNS){if(o.kind!=='castle'||M.high&&CastlePlan.land(o).rise>=CASTLE_PLANS.land.rise[0])continue;const v=hash(o.tx,o.ty,M.salt);if(v<M.share){best=null;break}if(v<bv){bv=v;best=o}}
    MapPlan.sured={of:WM,T:TOWNS,t:best};return best}
  // (its band's width, tiles: a hillfort's ditch's, or the moat's, wet or dry; 0: none)
  static ringW(k){return k==='ditch'?TOWN_WALL.ditch.width:k?TOWN_WALL.moat.width:0}
  static moatOf(t,P){return MapPlan.ringW(MapPlan.ringOf(t,P))}
  ringKind(){return MapPlan.ringOf(this.t,this.plan,this.wall)}
  moated(){return !!this.ringKind()}
  // (a dry ditch, not water: its plan's kit digs one (a hillfort's bank, TOWN_WALL.ditch), or its moat's cut is left dry on a rise
  //  that no water feeds (ditch))
  static dugOf(P){const D=TOWN_WALL.ditch,K=P&&P.main&&P.row.kit&&DEFENCES.kits[P.row.kit];return !!D&&D.width>0&&!!K&&!!K.ditch}
  dug(){return !!(this.moat&&this.moat.dry)}
  moatW(){return MapPlan.ringW(this.ringKind())||TOWN_WALL.moat.width}
  ditch(){if(!this.moated())return null;const M=TOWN_WALL.moat,kind=this.ringKind(),W=this.moatW(),J0=kind==='ditch'?0:M.join||0,rd=MapPlan.roads(),bs=MapPlan.bridges(),line=new Set(this.shut.concat(this.open)),open=new Set(this.open),
      wet=v=>tiles[v]===T_WATER||tiles[v]===T_FORD||!!bs[v],fin=this.paths(),road=v=>fin.has(v),dry=v=>passable(tiles[v])&&!wet(v),
      water=new Set(),bridge=new Set(),fill=new Set(),span=[],left=[],lots=[],ways=[],D=new Map(),at=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH;
    // (each tile of the country by how many tiles it lies from the line, eight ways, out to its band and moat.join past it)
    let fr=[...line];for(const v of fr)D.set(v,0);
    for(let d=1;d<=W+J0;d++){const nx=[];for(const w of fr){const x=w%MW,y=(w-x)/MW;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const v=(y+j)*MW+x+i;if(!at(x+i,y+j)||D.has(v)||this.side(v)<=0)continue;D.set(v,d);nx.push(v)}}fr=nx}
    // (a cut left dry on a rise all the same holds water where the world's water lies in its band or within moat.join of it, a
    // stream run down to it or a lake at its corner: fed, it is a moat, and no brook ends at a dry ditch)
    const dug=kind==='ditch'||kind==='dry'&&![...D.keys()].some(v=>tiles[v]===T_WATER||tiles[v]===T_FORD),J=dug?0:J0;
    // (its ways out: each run of open tiles along its line that leads out the same way; a bridge from it across the band, as far as
    // the band runs dry or a stream's ford (Ashford's east gate))
    // (a gate's tile may lie a tile within its line, the line two tiles thick there: out over that one too (m), its own side only)
    const gside=new Map();for(const g of this.gates){const ns=g.side==='N'||g.side==='S';for(let i=0;i<(ns?g.w:g.h);i++)gside.set(this.tile(...this.row(g,g.a+i,0)),{N:[0,-1],S:[0,1],W:[-1,0],E:[1,0]}[g.side])}
    const outs=w=>[[0,-1],[1,0],[0,1],[-1,0]].map(([i,j])=>{const x=w%MW,y=(w-x)/MW;for(let m=0;m<2;m++){const a=x+i*(m+1),b=y+j*(m+1);if(!at(a,b))return null;const sd=this.side(b*MW+a);if(sd>0)return[i,j,m];if(sd<0||!gside.has(w)||gside.get(w)[0]!==i||gside.get(w)[1]!==j)return null}return null}).filter(q=>q),done=new Set();
    for(const w of this.open)for(const [dx,dy,m] of outs(w)){if(done.has(w+':'+dx+':'+dy))continue;const s=dy?1:MW,o=dx+dy*MW,on=v=>open.has(v)&&outs(v).some(q=>q[0]===dx&&q[1]===dy&&q[2]===m);
      let a=w,n=0,k=0;while(on(a-s))a-=s;for(let v=a;on(v);v+=s){done.add(v+':'+dx+':'+dy);n++}
      for(;k<W;k++){let ok=true;for(let q=0;q<n&&ok;q++){const v=a+q*s+(m+k+1)*o;if(!(dry(v)||tiles[v]===T_FORD)||MapPlan.built(v))ok=false}if(!ok)break;for(let q=0;q<n;q++)bridge.add(a+q*s+(m+k+1)*o)}
      if(k)ways.push({w:a+m*o,n,dx,dy,k})}
    for(const [v,d] of D){if(!d||d>W||bridge.has(v)||!dry(v))continue;if(MapPlan.built(v))lots.push(v);else if(road(v))(d<W?span:left).push(v);else water.add(v)}
    // (the dry country between its band and the world's water, moat.join tiles at most, from its band out)
    for(let d=W+1;d<=W+J;d++)for(const [v,e] of D){if(e!==d||!dry(v)||MapPlan.built(v)||road(v))continue;const x=v%MW,y=(v-x)/MW;let near=false,dw=99;
      for(let j=-J-1;j<=J+1;j++)for(let i=-J-1;i<=J+1;i++){if(!at(x+i,y+j))continue;const u=(y+j)*MW+x+i,c=Math.max(Math.abs(i),Math.abs(j));if(c===1&&(water.has(u)||fill.has(u)))near=true;if(wet(u)&&this.side(u)>0)dw=Math.min(dw,c)}
      if(near&&d-W+dw<=J+1)fill.add(v)}
    // (a bridge comes down on land and its way goes on from there (Tidewatch's postern, its bridge down in the fill between moat
    //  and lake): where dry land of moat.shore tiles does not lie at its far end, the fill's shortest way to some is left dry, and
    //  the fill a tile round it: the drawn banks would else meet over it)
    if(fill.size)for(const b of ways){const o=b.dx+b.dy*MW,s=b.dy?1:MW,end=[],go=v=>v>=0&&v<MW*MH&&dry(v)&&!MapPlan.built(v)&&!water.has(v)&&!bridge.has(v)&&this.side(v)>0,
        land=v=>{const seen=new Set([v]),Q=[v];for(let i=0;i<Q.length&&Q.length<M.shore;i++)for(const d of [1,-1,MW,-MW]){const u=Q[i]+d;if(!seen.has(u)&&go(u)&&!fill.has(u)){seen.add(u);Q.push(u)}}return Q.length>=M.shore};
      for(let q=0;q<b.n;q++){const v=b.w+q*s+(b.k+1)*o;if(go(v))end.push(v)}
      const from=new Map(end.map(v=>[v,-1])),Q=[...end];
      for(let i=0;i<Q.length&&i<400;i++){const v=Q[i];if(!fill.has(v)&&land(v)){if(from.get(v)>=0||end.some(u=>fill.has(u))){const way=[...end];for(let u=v;u>=0;u=from.get(u))way.push(u);for(const u of way)for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)fill.delete(u+j*MW+i)}break}
        for(const d of [1,-1,MW,-MW])if(!from.has(v+d)&&go(v+d)){from.set(v+d,v);Q.push(v+d)}}}
    // (nor any before a main gate, its way on dry land as wide as it is kept bare: fores)
    for(const [x0,y0,x1,y1] of this.fores())for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)fill.delete(y*MW+x);
    return{water:[...water],bridge:[...bridge],fill:[...fill],span,ways,road:left,lots,width:W,dry:dug}}
  // (the tiles its roads run on as it leads them: each road's path as the generator laid it, its led stretches laid in (as
  // world/ringroads.js lays them))
  paths(){const o=new Set();(WM.roads||[]).forEach((rd,ri)=>{if(rd.est)return;const P=MapPlan.pathOf(rd),n=P.length;let at=0;
    const C=this.led.filter(l=>l.ri===ri).map(l=>l.fwd?{lo:l.lo,hi:l.hi,T:l.tiles}:{lo:n-1-l.hi,hi:n-1-l.lo,T:l.tiles}).sort((a,b)=>a.lo-b.lo);
    for(const c of C){if(c.lo<at)continue;for(let k=at;k<c.lo;k++)o.add(P[k]);c.T.forEach(v=>o.add(v));at=c.hi+1}for(let k=at;k<n;k++)o.add(P[k])});return o}
  /* (how far a point is out of its wall's outer face, px of its plan (16 a half tile, from its grid's corner; less than 0 within):
     its box's, its wall its whole tile (widen); a cut corner's aslant (diags); a step's (stepped bites) out of its three walls'
     faces, each a tile within its box, open to its side; a corner's (notched) out of its two. Its moat's water is laid to it,
     TownWall.moats) */
  faceOut(px,py){const T=TILE,B=this.B,X0=(B.x0-2)*T,X1=(B.x1+3)*T,Y0=(B.y0-2)*T,Y1=(B.y1+3)*T;let d=Math.max(X0-px,px-X1,Y0-py,py-Y1);
    for(const q of this.diags||[])d=Math.max(d,MapPlan.turnOut(q,q.sx*(px-q.x*T),q.sy*(py-q.y*T)));
    for(const q of this.bites||[]){const f={W:px-(q.x0+2)*T,E:(q.x1-1)*T-px,N:py-(q.y0+2)*T,S:(q.y1-1)*T-py};d=Math.max(d,Math.min(...['W','E','N','S'].filter(k=>!q.side.includes(k)).map(k=>f[k])))}
    return d}
  // (a box of tiles a yard's width out (TOWN_WALL.pad), need tiles a side at least; a holding's plan's size, as its ring will be:
  // lots.js Layout#wallBox, its works outside keep clear of it)
  static pad(b,need){const [pn,pe,ps,pw]=TOWN_WALL.pad;let x0=b.x0-pw,x1=b.x1+pe,y0=b.y0-pn,y1=b.y1+ps;const dx=need-(x1-x0+1),dy=need-(y1-y0+1);if(dx>0){x0-=dx>>1;x1=x0+need-1}if(dy>0){y0-=dy>>1;y1=y0+need-1}return{x0,y0,x1,y1}}
  static size(t){return(Trace.core(t,Trace.of(t,holdingCulture(t)))-4)>>1}
  // (the tiles it holds: its inner lots, its own tile and the one before its centre's gate; then any other lot of its own that
  // stands within or in its line. Its box round them, a yard's width out, its plan's size at least)
  box(){const t=this.t,need=this.need,wo=this.wetOut||[],on=l=>!wo.includes(l),held=this.held=[[t.tx,t.ty,1],[t.tx,t.ty+1,1],...t.lots.filter(l=>on(l)&&(MapPlan.inner(l)||this.more.includes(l))).map(l=>[l.x,l.y,l.n])];let b=null;
    const box=()=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const [x,y,n] of held){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+n-1);y1=Math.max(y1,y+n-1)}
      return MapPlan.pad({x0,y0,x1,y1},need)};
    for(let n=0;n<3;n++){b=box();const more=t.lots.filter(l=>on(l)&&!MapPlan.inner(l)&&!held.some(h=>h[0]===l.x&&h[1]===l.y)&&l.x<=b.x1+1&&l.x+l.n-1>=b.x0-1&&l.y<=b.y1+1&&l.y+l.n-1>=b.y0-1);if(!more.length)break;for(const l of more)held.push([l.x,l.y,l.n])}
    return b}
  // (its own buildings that stand in its line as laid)
  inLine(){const S=this.S,L=this.t.lots,out=new Set();for(let i=0;i<S*S;i++)if(this.full[i]){const w=this.tile(i%S,(i/S)|0),l=w>=0&&MapPlan.built(w)?LOT[OCC[w]]:null;if(l&&L.includes(l)&&!this.more.includes(l)&&!(this.wetOut||[]).includes(l))out.add(l)}
    // (a moated one's: a work in its moat's band too (Ashford's lumber camp, Fernwell's): within its walls, its water round it)
    if(this.moated()){const W=this.moatW(),near=(x,y)=>{for(let j=-W;j<=W;j++)for(let i=-W;i<=W;i++)if(this.side((y+j)*MW+x+i)<=0)return true;return false};
      for(const l of L)if(!out.has(l)&&!this.more.includes(l)&&!(this.wetOut||[]).includes(l)&&!MapPlan.inner(l)){let hit=false;for(let j=0;j<l.n&&!hit;j++)for(let i=0;i<l.n&&!hit;i++)hit=this.side((l.y+j)*MW+l.x+i)>0&&near(l.x+i,l.y+j);if(hit)out.add(l)}}
    return[...out]}
  // (its shape over a box of tiles, on the half tiles; cut: its corners' depth, or each corner's own (nw, ne, se, sw))
  form(b,cut){const lw=TOWN_WALL.land,M=2*lw,w=b.x1-b.x0+1,h=b.y1-b.y0+1,cs=Array.isArray(cut)?cut:null,B={x0:M,y0:M,x1:M+2*w-1,y1:M+2*h-1,c:cs?Math.max(...cs):cut,cs,arc:this.arc};
    const F={S:2*Math.max(w,h)+2*M,ox:b.x0-lw,oy:b.y0-lw,B,shape:TRACES[this.laid].make(B)};return this.steps&&this.steps.length?this.stepped(F):this.plan&&this.plan.bites.length?this.notched(F):F}
  /* (a form with its plan's bites taken out of it (world/castleplan.js CastlePlan bites: a castle's wards in a row, its curtain
     their outline, §4.5): each a box of tiles at a corner of its box, no longer within. runs: each stretch of its wall along a
     bite's side that faces within, a half tile past each end (where it turns); a tower at each turn, but one where two turns are
     near (turn: TOWN_WALL.bend; the drum where its ward's wall meets it first) (bites: each's on its half tiles, {side: the
     sides of its box it lies on, x0, y0, x1, y1}) */
  notched(F){const B=F.B,base=F.shape,rects=this.plan.bites.map(r=>[2*(r.x0-F.ox),2*(r.y0-F.oy),2*(r.x1-F.ox)+1,2*(r.y1-F.oy)+1]),runs=[],tw=[],
      inside=(x,y)=>base.inside(x,y)&&!rects.some(r=>x>=r[0]&&y>=r[1]&&x<=r[2]&&y<=r[3]);
    for(const r of rects)for(const [side,line,o,lo,hi] of [['N',r[3],1,r[0],r[2]],['S',r[1],-1,r[0],r[2]],['W',r[2],1,r[1],r[3]],['E',r[0],-1,r[1],r[3]]]){const ns=side==='N'||side==='S',
        at=a=>ns?[a,line]:[line,a],face=a=>{const [x,y]=at(a);return !inside(x,y)&&(ns?inside(x,y+o):inside(x+o,y))};
      for(let a=lo;a<=hi;a++){if(!face(a))continue;let e=a;while(e<hi&&face(e+1))e++;runs.push({side,line,from:a-1,to:e+1,notch:true});tw.push(...[at(a-1),at(e+1),at(a),at(e)].map(q=>[...q,2,true]));a=e}}
    const bites=rects.map(r=>({side:(r[1]<=B.y0?'N':'')+(r[3]>=B.y1?'S':'')+(r[0]<=B.x0?'W':'')+(r[2]>=B.x1?'E':''),x0:r[0],y0:r[1],x1:r[2],y1:r[3]}));
    return{...F,runs,bites,shape:{inside,towers:[...base.towers,...tw]}}}
  /* (a form with its steps taken out of it (step): each {side, a0, a1: its first and last tile along the side, d: its depth,
     tiles} a box of tiles that is no longer within (bites: each's on its half tiles, {side, x0, y0, x1, y1}); its wall stands on
     that box's own rim, on the tiles the country left it.
     A tower where it leaves its side's line and where it comes back to it. runs: each step's own stretch along the back of it) */
  stepped(F){const B=F.B,base=F.shape,rects=[],tw=[],runs=[],bites=[];
    for(const s of this.steps){const ns=s.side==='N'||s.side==='S',o=ns?F.ox:F.oy,p0=2*(s.a0-o),p1=2*(s.a1-o)+1,d=2*s.d,l=s.side==='N'?B.y0-1:s.side==='S'?B.y1+1:s.side==='W'?B.x0-1:B.x1+1,k=s.side==='N'||s.side==='W'?l+d:l-d;
      rects.push(s.side==='N'?[p0,B.y0,p1,B.y0+d-1]:s.side==='S'?[p0,B.y1-d+1,p1,B.y1]:s.side==='W'?[B.x0,p0,B.x0+d-1,p1]:[B.x1-d+1,p0,B.x1,p1]);
      tw.push(ns?[p0,l]:[l,p0],ns?[p1,l]:[l,p1]);runs.push({side:s.side,line:k,from:p0+2,to:p1-2,step:true});const r=rects[rects.length-1];bites.push({side:s.side,x0:r[0],y0:r[1],x1:r[2],y1:r[3]})}
    return{...F,runs,bites,shape:{inside:(x,y)=>base.inside(x,y)&&!rects.some(r=>x>=r[0]&&y>=r[1]&&x<=r[2]&&y<=r[3]),towers:[...base.towers,...tw]}}}
  /* (the land's hand, water or rock in its line (doc/CASTLE_LAYOUT_DESIGN.md §4.3, step 2; the owner, 2026-12-07: "Yes go with
     2"): the wall steps round it, a tower at each step, where a whole side was moved before or the wall stood in the water.
     Along each side, clear of its corners, a stretch of its line on water or rock TOWN_WALL.step.long tiles long at most: the
     wall leaves its line a tile before it, runs in till the ground is dry (step.deep tiles at most, and step.share of its box's
     shorter side), along the back of it and out again. Only on ground a wall may stand on, no road or building in its way, and
     where it still holds its buildings; else as it was. Not a round wall laid in steps. stepsLeft: each stretch it looked at and left,
     {side, a0, a1, why: 'corner', 'long', 'behind' (no dry ground there within its depth) or 'holds'}, for the tests) */
  step(b,cut){const K=TOWN_WALL.step;this.steps=[];this.stepsLeft=[];if(!K||this.laid==='round'||this.wall<=0)return;
    const rd=MapPlan.roads(),bs=MapPlan.bridges(),w=b.x1-b.x0+1,h=b.y1-b.y0+1,cs=Array.isArray(cut)?cut:[cut,cut,cut,cut],most=Math.min(K.deep,Math.floor(Math.min(w,h)*K.share)),
      wet=(x,y)=>x<0||y<0||x>=MW||y>=MH||!passable(tiles[y*MW+x]),ok=(x,y)=>{const v=y*MW+x;return!wet(x,y)&&tiles[v]!==T_FORD&&!bs[v]&&!(rd[v]&1)&&!MapPlan.built(v)},m=c=>Math.ceil(c/2)+3;
    // (a side: its line's tiles from lo to hi; at(a, d): the tile a along it, d rows in from its line; its two corners' cuts)
    for(const [side,lo,hi,at,c0,c1] of [['N',b.x0,b.x1,(a,d)=>[a,b.y0-1+d],cs[0],cs[1]],['S',b.x0,b.x1,(a,d)=>[a,b.y1+1-d],cs[3],cs[2]],['W',b.y0,b.y1,(a,d)=>[b.x0-1+d,a],cs[0],cs[3]],['E',b.y0,b.y1,(a,d)=>[b.x1+1-d,a],cs[1],cs[2]]]){
      for(let a=lo+m(c0);a<=hi-m(c1);a++){if(!wet(...at(a,0)))continue;let e=a;while(e+1<=hi&&wet(...at(e+1,0)))e++;const a0=a-1,a1=e+1;a=e;const no=why=>this.stepsLeft.push({side,a0,a1,why});
        if(a0<lo+m(c0)-1||a1>hi-m(c1)+1){no('corner');continue}if(e-a0>K.long){no('long');continue}let why='behind';
        for(let d=1;d<=most;d++){let good=true;for(let q=a0;q<=a1&&good;q++)if(!ok(...at(q,d)))good=false;for(let j=0;j<d&&good;j++)if(!ok(...at(a0,j))||!ok(...at(a1,j)))good=false;
          // (no road through what it leaves out)
          for(let q=a0+1;q<a1&&good;q++)for(let j=0;j<d;j++){const [x,y]=at(q,j);if(x>=0&&y>=0&&x<MW&&y<MH&&rd[y*MW+x]&1)good=false}
          if(!good)continue;const s={side,a0,a1,d};this.steps.push(s);if(!this.has(this.form(b,cut))){this.steps.pop();why='holds'}else why='';break}
        if(why)no(why)}}}
  /* (the land's hand, a bank that bites a corner (doc/CASTLE_LAYOUT_DESIGN.md §4.3, step 2; the owner, 2026-12-07: "Yes go with
     2"): the corner is cut along the bank, where that takes its wall out of the water or water out of its walls; a crag in a
     corner the same. Each corner in turn (nw, ne, se, sw): of the cuts deeper than its own, two half tiles at a time as far as
     TOWN_WALL.bank.reach of its box's shorter side, the one that costs least: line a tile of its wall in water, rock one on
     rock, pond a tile of water within it. Taken where it saves bank.gain or more, over bank.size a half tile of its depth, it
     still holds its buildings, two cuts leave a side between them and it lays no wall across a road. Not a round wall laid in
     steps (oct off). Back: the cut, or each corner's; banks: the corners so cut) */
  bank(b,cut){const K=TOWN_WALL.bank;this.banks=[];if(!K||!TOWN_WALL.diag||this.laid==='round')return cut;
    const w=b.x1-b.x0+1,h=b.y1-b.y0+1,L=Math.floor(Math.min(w,h)*K.reach),W=w+2,H=h+2,rd=MapPlan.roads(),room=c=>c[0]+c[1]<=2*w-4&&c[2]+c[3]<=2*w-4&&c[1]+c[2]<=2*h-4&&c[3]+c[0]<=2*h-4,
      // (a shape's tiles, its box's and a tile round it: -1 within, 0 its line's, 1 without)
      cls=q=>{const F=this.form(b,q),In=F.shape.inside,o=new Int8Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const u=2*(b.x0-1+i-F.ox),v=2*(b.y0-1+j-F.oy);let n=0,near=false;
        for(let dv=-1;dv<=2;dv++)for(let du=-1;du<=2;du++)if(In(u+du,v+dv)){near=true;if(du>=0&&du<2&&dv>=0&&dv<2)n++}o[j*W+i]=n===4?-1:near?0:1}return o},
      // (what it costs; null: its line on a road's tile that was not its line's before (C0))
      sum=(C,C0)=>{let n=0;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const s=C[j*W+i],x=b.x0-1+i,y=b.y0-1+j;if(s>0||x<0||y<0||x>=MW||y>=MH)continue;const v=y*MW+x,g=tiles[v];if(!s&&C0&&C0[j*W+i]&&rd[v]&1)return null;n+=g===T_WATER?(s?K.pond:K.line):g===T_MOUNT&&!s?K.rock:0}return n},
      // (wet: its line's tiles in water; a cut never lays more of it there, though it leaves less water within (the mountains'
      // world: Karn Hold's cut its crag off for the river, 5 to 17 of its wall in it))
      wet=C=>{let n=0;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=b.x0-1+i,y=b.y0-1+j;if(!C[j*W+i]&&x>=0&&y>=0&&x<MW&&y<MH&&tiles[y*MW+x]===T_WATER)n++}return n};
    let cs=[0,1,2,3].map(k=>Array.isArray(cut)?cut[k]:cut),C0=cls(cut),now=sum(C0),w0=wet(C0);if(!now)return cut;
    for(let k=0;k<4;k++){let best=null,bc=now-K.gain;
      for(let c=Math.max(cs[k],3)+2;c<=2*L+5;c+=2){const q=cs.slice();q[k]=c;if(!room(q)||!this.has(this.form(b,q)))break;const Cq=cls(q),n=sum(Cq,C0);if(n!==null&&wet(Cq)<=w0&&n+K.size*(c-cs[k])<bc){bc=n+K.size*(c-cs[k]);best=q}}
      if(best){cs=best;C0=cls(cs);now=sum(C0);w0=wet(C0);this.banks.push(k)}}
    return this.banks.length?cs:cut}
  /* (its corners curved (the owner, 2026-12-26: "Re design wall styles a variations. Are threre a circle?"): once its buildings and its
     roads' ways are settled, each corner a true quarter of a circle in place of its cut or its square, as deep as its buildings,
     gates and roads leave room: a culture whose walls curve (TOWN_WALL.turn.of: the share of its holdings that do) and only where the
     curve's line meets no water, rock, building or road and leaves no road or building outside. A plan of joined wards, with an
     open side, a bite or a step keeps the depths it has. arc: each corner's (nw, ne, se, sw), null none) */
  curve(b,cut){const X=TOWN_WALL.turn,t=this.t,P=this.plan;if(!X||!TOWN_WALL.diag||this.wall<=0||this.laid==='round'||hash(t.tx,t.ty,X.salt)>=(X.of[this.cul]||0))return;
    const c0=Array.isArray(cut)?cut.slice():[cut,cut,cut,cut],w=2*(b.x1-b.x0+1),h=2*(b.y1-b.y0+1),B=this.B,fixed=!!(this.steps.length||P&&(P.joined||P.open.length||P.bites.length)),gates=this.cross.map(q=>q.g),was=this.inside,line=this.full,S=this.S,
      rd=MapPlan.roads(),bs=MapPlan.bridges(),cs=c0.slice(),arc=[false,false,false,false],lim=[0,1,2,3].map(()=>99),by=[[],[],[],[]];
    // (a corner's most: clear of a ward of its keep's that lies in it, and of the gates on its two sides, or ending on a gate's own tower)
    const near=(k,n)=>{lim[k]=Math.min(lim[k],n)},free=(k,c)=>c<=lim[k]&&by[k].every(n=>c<=n-X.gate||c===n-1);
    for(const g of gates){if(!g)continue;const ns=g.side==='N'||g.side==='S',lo=g.a-(ns?B.x0:B.y0),hi=(ns?B.x1:B.y1)-(g.a+g.w-1),[i,j]={N:[0,1],E:[1,2],S:[3,2],W:[0,3]}[g.side];by[i].push(lo);by[j].push(hi)}
    for(const d of P&&P.wards||[]){const L=d.x0-b.x0<2,R=b.x1-d.x1<2,N=d.y0-b.y0<2,So=b.y1-d.y1<2,m=2*Math.min(d.x1-d.x0+1,d.y1-d.y0+1)-X.gate;if(N&&L)near(0,m);if(N&&R)near(1,m);if(So&&R)near(2,m);if(So&&L)near(3,m)}
    // (and outside every line within it that is not at that corner: its keep's wards', a concentric castle's main line)
    for(const d of P?[...P.wards||[],P.main].filter(Boolean):[]){const W=2*(d.x0-b.x0),N=2*(d.y0-b.y0),E=2*(b.x1-d.x1),So=2*(b.y1-d.y1);
      [[W,N],[E,N],[E,So],[W,So]].forEach(([p,q],k)=>{if(p<4&&q<4)return;let c=X.most;while(c>=X.min&&p-2<c&&q-2<c&&Math.hypot(c-p+2,c-q+2)>c-1)c--;near(k,c)})}
    const room=q=>[[0,1,w],[3,2,w],[0,3,h],[1,2,h]].every(([i,j,n])=>q[i]+q[j]<=Math.max(n-X.room,c0[i]+c0[j])),
      fits=(k,c)=>{const q=cs.slice(),a0=arc[k];q[k]=c;arc[k]=true;this.arc=arc;const ok=room(q)&&this.has(this.form(b,q))&&this.curveFits(k,c,was,line,S,rd,bs);arc[k]=a0;return ok};
    for(let k=0;k<4;k++){const c=Math.max(X.min,c0[k]|1);for(const q of c0[k]&&c0[k]<c?[c,c0[k]]:[c])if((c0[k]||!fixed)&&(free(k,q)||c0[k]===q)&&fits(k,q)){cs[k]=q;arc[k]=true;break}}
    if(!fixed)for(let on=true;on;){on=false;for(let k=0;k<4;k++){if(!arc[k])continue;let c=cs[k]+2;while(c<=X.most&&!free(k,c))c+=2;if(c<=X.most&&fits(k,c)){cs[k]=c;on=true}}}
    this.arc=arc.some(a=>a)?arc:null;if(!this.arc)return;
    // (its ways as they were, each gate at its own place; else as it was laid)
    const r=this.lay(b,cs),same=this.cross.length===gates.length&&this.cross.every((q,i)=>!q.g===!gates[i]&&(!q.g||q.g.side===gates[i].side&&q.g.a===gates[i].a));
    if(r.bad.length||!same){this.arc=null;this.lay(b,cut)}}
  // (corner k curved c half tiles deep: is its band free of water, rock, building, road and bridge, and is no road or building it held left outside)
  curveFits(k,c,was,line,S,rd,bs){const B=this.B,east=k===1||k===2,south=k>1;
    for(let v=-2;v<c;v++)for(let u=-2;u<c;u++){const r=Math.hypot(c-u-.5,c-v-.5);if(r<=c)continue;const x=east?B.x1-u:B.x0+u,y=south?B.y1-v:B.y0+v,w=this.tile(x,y);if(w<0)return false;
      if(r<c+2){if(rd[w]&1||bs[w]||MapPlan.water(w)||!passable(tiles[w])||MapPlan.built(w))return false}else if((was(x,y)||line[y*S+x])&&(rd[w]&1||MapPlan.built(w)))return false}
    return true}
  // (does a form hold every tile of its buildings)
  has(F){const In=F.shape.inside;return this.held.every(([x,y,n])=>[[x,y],[x+n-1,y],[x,y+n-1],[x+n-1,y+n-1]].every(([a,d])=>{const u=2*(a-F.ox),v=2*(d-F.oy);return In(u,v)&&In(u+1,v)&&In(u,v+1)&&In(u+1,v+1)}))}
  // (each side moved off a road that runs along its line, where the wall would stand on the road: a tile or two out, or one in
  // (TOWN_WALL.shift), where fewer of the road's tiles lie along it, no more of it is built on (of its side's straight line, and of
  // its shape's own: over), and it still holds its buildings and its plan's size. A side with no road along it but water
  // (TOWN_WALL.wet tiles of it or more: a river running along its line) is moved the same way, where that many fewer of its
  // tiles are water and no road runs along it: the wall stands on the bank, not in the river all its length)
  // (dry: off a road only, and on to more water only where that costs less than the road it leaves (TOWN_WALL.dry water, road):
  // after its sides are set off the water, dryOff, and no smaller than that leaves it)
  // (dryOnly: never on to more water than its line has)
  off(b,cut,dry){const rd=MapPlan.roads(),D=TOWN_WALL.dryOnly,need=dry?Math.ceil(this.need*TOWN_WALL.dry[D?'tight':'least']):this.need,
      // (a side's line: [the road's tiles that run along it, the tiles of it built on]; off the map: none will do)
      line=(s,q)=>{let n=0,m=0,wt=0;const ns=s==='N'||s==='S',v=s==='N'?q.y0-1:s==='S'?q.y1+1:s==='W'?q.x0-1:q.x1+1,a0=ns?q.x0-1:q.y0-1,a1=ns?q.x1+1:q.y1+1;if(v<0||v>=(ns?MH:MW))return[1e9,1e9,1e9];
        for(let a=Math.max(0,a0);a<=Math.min((ns?MW:MH)-1,a1);a++){const w=ns?v*MW+a:a*MW+v;if(rd[w]&(ns?2:4))n++;if(MapPlan.built(w))m++;if(D?MapPlan.water(w):tiles[w]===T_WATER)wt++}return[n,m,wt]};
    for(const [s,k,d] of [['N','y0',-1],['S','y1',1],['W','x0',-1],['E','x1',1]]){let [bn,bm,bw]=line(s,b),ov=-1;const wet=TOWN_WALL.wet;
      for(const o of TOWN_WALL.shift){if(!bn&&(dry||bw<wet))break;const q={...b,[k]:b[k]+d*o};if(q.x1-q.x0+1<need||q.y1-q.y0+1<need)continue;const [n,m,wt]=line(s,q);if(m>bm||D&&wt>bw||(bn?n>=bn||dry&&(wt-bw)*TOWN_WALL.dry.water>=(bn-n)*TOWN_WALL.dry.road:n>0||wt>bw-wet))continue;
        const F=this.form(q,cut);if(ov<0)ov=this.over(this.form(b,cut));if(this.has(F)&&this.over(F)<=ov){b=q;bn=n;bm=m;bw=wt;ov=-1}}}
    return b}
  /* (its sides set off the water: of every box about b (each side up to TOWN_WALL.dry.in tiles in, dry.out out, its plan's size
     at least, its centre's two tiles within), the one whose line, a tile out of it all round, costs least: each tile of water or
     a ford on it dry.water (a bridge's span dry.bridge more, MapPlan.bridges: no gate stands on one, so its road would leave a hole in it,
     and one with no road would be walled across: the owner, 2026-12-06, "Check whether if there any wall collapse with bridge"), each within it dry.pond, each of its houses and inner works left out dry.lot, each tile built on dry.built and each a road runs along dry.road (of those more than b's own line has: its
     ring takes in what stands on it, inLine), each tile it differs from b by dry.size. A building it leaves out stays out (wetOut): its line by a river
     or a lake's shore, the water outside. None on its line: b as it is) */
  dryOff(b,cut){const X=TOWN_WALL.dry,D=TOWN_WALL.dryOnly,t=this.t,need=Math.ceil(this.need*(D?X.tight:X.least)),rd=MapPlan.roads(),bs=MapPlan.bridges(),R=X.in+X.out+2,x0=b.x0-R,y0=b.y0-R,w=b.x1-b.x0+1+2*R,h=b.y1-b.y0+1+2*R;
    /* (three costs a tile on its line has, each summed along its row (east and west) and down its column: k 0 its water, 1 a
       building on it, 2 a road along it; and its water within (ar, summed both ways)) */
    const hr=[0,1,2].map(()=>new Float32Array(w*(h+1))),vr=[0,1,2].map(()=>new Float32Array((w+1)*h)),ar=new Float32Array((w+1)*(h+1));
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=x0+i,y=y0+j,v=x<0||y<0||x>=MW||y>=MH?-1:y*MW+x,wt=v>=0&&(tiles[v]===T_WATER||tiles[v]===T_FORD||bs[v]===1),
        c=[v<0?1e6:wt?(D?X.never:X.water)+(bs[v]||rd[v]&1?X.bridge:0):0,v>=0&&MapPlan.built(v)?1:0];
      for(let k=0;k<3;k++){const a=k<2?c[k]:0;hr[k][j*(w+1)+i+1]=hr[k][j*(w+1)+i]+a+(k===2&&v>=0&&rd[v]&2?1:0);vr[k][i*(h+1)+j+1]=vr[k][i*(h+1)+j]+a+(k===2&&v>=0&&rd[v]&4?1:0)}
      ar[(j+1)*(w+1)+i+1]=ar[j*(w+1)+i+1]+ar[(j+1)*(w+1)+i]-ar[j*(w+1)+i]+(wt?X.pond:0)}
    const H=(k,y,a,d)=>hr[k][(y-y0)*(w+1)+d-x0+1]-hr[k][(y-y0)*(w+1)+a-x0],V=(k,x,a,d)=>vr[k][(x-x0)*(h+1)+d-y0+1]-vr[k][(x-x0)*(h+1)+a-y0],
      A=(i0,j0,i1,j1)=>ar[(j1-y0+1)*(w+1)+i1-x0+1]-ar[(j0-y0)*(w+1)+i1-x0+1]-ar[(j1-y0+1)*(w+1)+i0-x0]+ar[(j0-y0)*(w+1)+i0-x0],
      on=(k,q)=>H(k,q.y0-1,q.x0-1,q.x1+1)+H(k,q.y1+1,q.x0-1,q.x1+1)+V(k,q.x0-1,q.y0,q.y1)+V(k,q.x1+1,q.y0,q.y1),
      // (a box's: its water on its line and within it, and the buildings and roads it puts on its line more than b's own (those
      // its ring takes in later, inLine))
      bb=on(1,b),br=on(2,b),line=q=>on(0,q)+A(q.x0,q.y0,q.x1,q.y1)+X.built*Math.max(0,on(1,q)-bb)+X.road*Math.max(0,on(2,q)-br);
    let wet=false;for(let y=b.y0-1;y<=b.y1+1&&!wet;y++)for(let x=b.x0-1;x<=b.x1+1;x++)if(x>=0&&y>=0&&x<MW&&y<MH&&(tiles[y*MW+x]===T_WATER||tiles[y*MW+x]===T_FORD||bs[y*MW+x])){wet=true;break}
    if(!wet)return b;
    const L=t.lots.filter(l=>MapPlan.inner(l)),out=q=>{let n=0;for(const l of L)if(l.x<q.x0||l.y<q.y0||l.x+l.n-1>q.x1||l.y+l.n-1>q.y1)n++;return n};
    // (what it must keep: its centre, and every building on the land its centre stands on, a step round its box without crossing
    // water (2026-12-06: Granitegate's sides fled its lake, its castle and eight of its ten houses left out); only one across a river or a lake may be left)
    const bx0=b.x0-X.out-1,by0=b.y0-X.out-1,bw=b.x1-b.x0+2*X.out+3,bh=b.y1-b.y0+2*X.out+3,land=new Uint8Array(bw*bh),q0=[[t.tx-bx0,t.ty-by0]],dry=v=>tiles[v]!==T_WATER&&tiles[v]!==T_FORD;
    if(q0[0][0]>=0&&q0[0][1]>=0&&q0[0][0]<bw&&q0[0][1]<bh){land[q0[0][1]*bw+q0[0][0]]=1;for(let k=0;k<q0.length;k++){const [i,j]=q0[k];for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=i+di,v=j+dj,X2=bx0+u,Y2=by0+v;
      if(u<0||v<0||u>=bw||v>=bh||land[v*bw+u]||X2<0||Y2<0||X2>=MW||Y2>=MH||!dry(Y2*MW+X2))continue;land[v*bw+u]=1;q0.push([u,v])}}}
    const ashore=l=>{for(let j=l.y;j<l.y+l.n;j++)for(let i=l.x;i<l.x+l.n;i++){const u=i-bx0,v=j-by0;if(u>=0&&v>=0&&u<bw&&v<bh&&land[v*bw+u])return true}return false},
      must=L.filter(l=>l.k==='centre'||ashore(l)),M=must.length?{x0:Math.min(...must.map(l=>l.x)),y0:Math.min(...must.map(l=>l.y)),x1:Math.max(...must.map(l=>l.x+l.n-1)),y1:Math.max(...must.map(l=>l.y+l.n-1))}:{x0:t.tx,y0:t.ty,x1:t.tx,y1:t.ty+1};
    const N=this.need,small=(u,v)=>X.small*(Math.max(0,N-u)+Math.max(0,N-v)),find=(M,nd=need)=>{let best=null,bc=Infinity;
      for(let a=b.x0-X.out;a<=b.x0+X.in;a++)for(let c=b.x1-X.in;c<=b.x1+X.out;c++){if(c-a+1<nd||a>Math.min(t.tx,M.x0)||c<Math.max(t.tx,M.x1))continue;
        for(let d=b.y0-X.out;d<=b.y0+X.in;d++)for(let e=b.y1-X.in;e<=b.y1+X.out;e++){if(e-d+1<nd||d>Math.min(t.ty,M.y0)||e<Math.max(t.ty+1,M.y1))continue;const q={x0:a,y0:d,x1:c,y1:e};
          const k=line(q)+small(c-a+1,e-d+1);if(k>=bc)continue;const all=k+out(q)*X.lot+X.size*(Math.abs(a-b.x0)+Math.abs(c-b.x1)+Math.abs(d-b.y0)+Math.abs(e-b.y1));if(all<bc){bc=all;best=q}}}
      return best};
    let best=find(M);
    // (dryOnly: none dry that holds its centre's bank's buildings: its centre's own box at least, a tile round it at the least
    // (X.hug), the rest left outside)
    if(D&&(!best||on(0,best)>=X.never)){const c=L.find(l=>l.k==='centre'),q=find(c?{x0:c.x,y0:c.y,x1:c.x+c.n-1,y1:c.y+c.n-1}:{x0:t.tx,y0:t.ty,x1:t.tx,y1:t.ty+1},(c?c.n:2)+2*X.hug);if(q&&(!best||on(0,q)<on(0,best)))best=q}
    if(!best)return b;this.dry={was:on(0,b),now:on(0,best)};/* (its line's water's cost, the box's and its own: the tests') */
    // (wholly out of its line: one on it its ring takes in, inLine. dryOnly: any not wholly within, its own and those it held, so
    // its line stays where it was set)
    const inB=(x,y,n)=>x>=best.x0&&y>=best.y0&&x+n-1<=best.x1&&y+n-1<=best.y1,left=D?t.lots.filter(l=>(MapPlan.inner(l)||this.more.includes(l))&&!inB(l.x,l.y,l.n)):L.filter(l=>l.x+l.n<best.x0-1||l.y+l.n<best.y0-1||l.x>best.x1+1||l.y>best.y1+1);
    this.wetOut=[...new Set([...(this.wetOut||[]),...left])];this.held=this.held.filter(([x,y,n])=>D?inB(x,y,n):!left.some(l=>l.x===x&&l.y===y&&l.n===n));return best}
  // (the tiles of water on a box's line, a tile out of it all round (dryOnly))
  static wetLine(q){let n=0;const at=(x,y)=>{if(x>=0&&y>=0&&x<MW&&y<MH&&MapPlan.water(y*MW+x))n++};
    for(let x=q.x0-1;x<=q.x1+1;x++){at(x,q.y0-1);at(x,q.y1+1)}for(let y=q.y0;y<=q.y1;y++){at(q.x0-1,y);at(q.x1+1,y)}return n}
  // (the tiles of a shape's own line that are built on: a round wall's line leaves its box's, and a side moved three out stood
  // Redspire's on its mine and its quarry)
  over(F){const {S,ox,oy}=F,In=F.shape.inside,seen=new Set();
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){if(In(x,y))continue;let near=false;for(let j=-1;j<=1&&!near;j++)for(let i=-1;i<=1;i++)if(In(x+i,y+j)){near=true;break}
      if(!near)continue;const tx=ox+(x>>1),ty=oy+(y>>1),w=ty*MW+tx;if(tx>=0&&ty>=0&&tx<MW&&ty<MH&&MapPlan.built(w))seen.add(w)}
    return seen.size}
  at(x,y){const S=this.S;return x>=0&&y>=0&&x<S&&y<S&&!!this.ring[y*S+x]}
  was(x,y){const S=this.S;return x>=0&&y>=0&&x<S&&y<S&&!!this.full[y*S+x]}
  // (how far apart two tiles of the map are, a step aslant as one)
  static apart(a,b){return Math.max(Math.abs(a%MW-b%MW),Math.abs(Math.floor(a/MW)-Math.floor(b/MW)))}
  // (the map's tile under a half tile of its grid, -1 off the map; is a tile built on, a field apart: the wall crosses a field)
  tile(x,y){const tx=this.ox+(x>>1),ty=this.oy+(y>>1);return tx<0||ty<0||tx>=MW||ty>=MH?-1:ty*MW+tx}
  static built(i){const id=OCC[i],l=id>0&&LOT[id],x=i%MW,y=(i-x)/MW;return !!l&&x>=l.x&&x<l.x+l.n&&y>=l.y&&y<l.y+l.n}
  // (is a tile of the map water: a river's, a lake's, the sea's, a ford's)
  static water(i){const k=tiles[i];return k===T_WATER||k===T_FORD}
  // (a tile of the map by its whole line: 0 on it, -1 within, 1 without)
  side(w){const S=this.S,lx=2*(w%MW-this.ox),ly=2*(Math.floor(w/MW)-this.oy);if(lx<0||ly<0||lx>=S||ly>=S)return 1;return this.was(lx,ly)||this.was(lx+1,ly)||this.was(lx,ly+1)||this.was(lx+1,ly+1)?0:this.inside(lx,ly)?-1:1}
  /* (its runs (doc/CASTLE_LAYOUT_DESIGN.md §6, step 2: "sides into runs"): each straight stretch of its line, {side: the way it
     faces, out (N, E, S, W); line: the row or column of half tiles it lies on; from, to: along it}. A box has one a side, in
     its rim's order; a wall stepped round a rock has more (notch). A run is named by itself, by a gate on it ({side, line}) or
     by a side's letter: the first that faces that way) */
  static runsOf(R){return [['N',R.y0,R.x0,R.x1],['E',R.x1,R.y0,R.y1],['S',R.y1,R.x0,R.x1],['W',R.x0,R.y0,R.y1]].map(([side,line,from,to])=>({side,line,from,to}))}
  run(s){return typeof s==='string'?this.runs.find(r=>r.side===s):s}
  // (half tile a along run s, d steps in)
  row(s,a,d){const r=this.run(s),v=r.side==='N'||r.side==='W'?r.line+d:r.line-d;return r.side==='N'||r.side==='S'?[a,v]:[v,a]}
  // (its line straight at a: the wall there, the inside a step in, none of the line a step out; room for a gate w wide from a:
  // straight all along it, wall either side for its towers (a corner's tower will do))
  straight(s,a){const [x,y]=this.row(s,a,0),[xi,yi]=this.row(s,a,1),[xo,yo]=this.row(s,a,-1);return this.at(x,y)&&this.inside(xi,yi)&&!this.was(xo,yo)}
  span(s,a,w){for(let q=a;q<a+w;q++)if(!this.straight(s,q))return false;return this.at(...this.row(s,a-1,0))&&this.at(...this.row(s,a+w,0))}
  // (does a way at tile w on its side open into its keep's ward, or onto where the ward's own wall meets it (world/castleplan.js
  // wardWall): no postern there, the keep's ward kept to its one gate)
  byWard(w,side){const W=this.plan&&this.plan.wardWall();if(!W)return false;const o={N:-MW,S:MW,W:-1,E:1}[side]||0,i=w-o,x=i%MW,y=(i-x)/MW;
    return this.plan.wards.some(d=>x>=d.x0-1&&x<=d.x1+1&&y>=d.y0-1&&y<=d.y1+1)}
  // (a crossing's gate, at the map's tile w: {side, line: its run's, a: its first half tile along it, w: its width}; null: no
  // room for one. North and south before west and east)
  gateAt(w){const lx=2*(w%MW-this.ox),ly=2*(Math.floor(w/MW)-this.oy);
    for(const s of 'NSWE')for(const r of this.runs){if(r.side!==s)continue;const ns=s==='N'||s==='S',a=ns?lx:ly,p=ns?ly:lx;if(r.line>>1===p>>1&&a>=r.from&&a<=r.to&&this.span(r,a,2))return{side:s,line:r.line,a,w:2}}
    return null}
  // (its line on the box b, and where the roads cross it; back: the cut corners (0 nw, 1 ne, 2 se, 3 sw) a crossing has no gate at)
  lay(b,cut){const F=this.form(b,cut),{S,ox,oy,B,shape}=F,inside=shape.inside,ring=new Uint8Array(S*S),full=new Uint8Array(S*S),R={x0:B.x0-1,y0:B.y0-1,x1:B.x1+1,y1:B.y1+1};
    Object.assign(this,{S,ox,oy,ring,full,inside,shape,rim:R,runs:[...MapPlan.runsOf(R),...(F.runs||[])],bites:F.bites||[],cut:B.c,B});
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){if(inside(x,y))continue;let near=false;for(let j=-1;j<=1&&!near;j++)for(let i=-1;i<=1;i++)if(inside(x+i,y+j)){near=true;break}if(near)full[y*S+x]=1}
    // (a curved corner's line: all its wall drawn covers, not its inner row alone)
    if(B.arc&&B.cs)B.arc.forEach((on,k)=>{const c=B.cs[k];if(on)for(let v=-2;v<c;v++)for(let u=-2;u<c;u++){const r=Math.hypot(c-u-.5,c-v-.5);if(r>c&&r<c+TOWN_WALL.turn.wide)full[(k>1?B.y1-v:B.y0+v)*S+(k===1||k===2?B.x1-u:B.x0+u)]=1}
      // (towers along a long one, TOWN_WALL.turn.mids)
      if(on)for(const a of MapPlan.mids(c)){const u=Math.floor(c-(c+.7)*Math.cos(a)),v=Math.floor(c-(c+.7)*Math.sin(a));shape.towers.push([k===1||k===2?B.x1-u:B.x0+u,k>1?B.y1-v:B.y0+v])}});
    // (the land: no wall off the map, or where a building stands in its line; in water and on rock it stands: TOWN_WALL.stand)
    // (a river town's quay side (world/cityplan.js CityPlan#onQuay): no wall stands there, open to its water)
    // (dryOnly: none on water at all, a ford's too; where its line still lies on it, it is open to the water there)
    const ST=TOWN_WALL.stand,D=TOWN_WALL.dryOnly,Q=this.plan&&this.plan.onQuay&&this.plan.quays.length?this.plan:null;
    for(let i=0;i<S*S;i++)if(full[i]){const w=this.tile(i%S,(i/S)|0);if(w>=0&&!(Q&&Q.onQuay(w))&&!(D&&MapPlan.water(w))&&(passable(tiles[w])||(tiles[w]===T_WATER?ST.water:ST.rock))&&!MapPlan.built(w))ring[i]=1}
    // (a plan's open sides (world/castleplan.js CastlePlan open, §4.3): no wall on its line where it is water or rock, no road or
    // bridge on it; its wall ends there, a tower at each end (stand). cliff: those tiles, shut where a walker could wade them)
    this.cliff=new Set();const P=this.plan;if(P&&P.open&&P.open.length){const rd=MapPlan.roads(),bs=MapPlan.bridges();
      for(const s of P.open)for(let a=s&1?R.y0:R.x0;a<=(s&1?R.y1:R.x1);a++){const x=s&1?(s===1?R.x1:R.x0):a,y=s&1?a:s===0?R.y0:R.y1,i=y*S+x,w=this.tile(x,y);if(!full[i]||w<0)continue;
        const k=tiles[w];if((k===T_WATER||k===T_FORD||!passable(k)||DEP_AT[w]>=0)&&!(rd[w]&1)&&!bs[w]){ring[i]=0;this.cliff.add(w)}}}
    // (where the roads cross it: along each road's own path, a stretch of it on the line with the inside at one end and the country
    // at the other (or the road's own end): each tile of it, the one it steps in by first (tiles side by side make one wider gate:
    // gateways); a road only running along the wall: none. The great roads first)
    // (arms: each road's stretch through it, {ri: the road, k, e: the stretch in its path, fwd: it comes in as its path runs, ws};
    // along: each stretch that runs along it with the country at both ends, {ri, k, e})
    const cross=this.cross=[],arms=this.arms=[],along=this.along=[],clips=[],seen=new Set(),hit=(w,pri)=>{if(w>=0&&!seen.has(w)&&passable(tiles[w])){seen.add(w);cross.push({w,pri})}};
    for(const [rd,ri] of (WM.roads||[]).map((rd,ri)=>[rd,ri]).filter(q=>!q[0].est).sort((a,d)=>(a[0].kind==='road'?0:1)-(d[0].kind==='road'?0:1))){const P=MapPlan.pathOf(rd),pri=rd.kind==='road'?0:1;
      for(let k=0;k<P.length;){if(this.side(P[k])!==0){k++;continue}let e=k;while(e+1<P.length&&this.side(P[e+1])===0)e++;const a=k>0?this.side(P[k-1]):0,d=e+1<P.length?this.side(P[e+1]):0;if(a!==d){const st=P.slice(k,e+1),fwd=d<0||!d&&a>0;if(fwd)st.reverse();for(const w of st)hit(w,pri);arms.push({ri,k,e,fwd,ws:st})}else if(a>0){clips.push(...P.slice(k,e+1));along.push({ri,k,e})}else if(a<0)for(const w of P.slice(k,e+1))hit(w,pri);/* (a road within that runs along its line: no wall on it, a way as a track's was there till 2026-12-07: Tidewatch's south) */k=e+1}}
    // (no road's path through it: where a road's tiles cross it; none at all: before its centre's gate, on its south side)
    if(!cross.length)for(let w=0,rd=i=>tiles[i]===T_ROAD||tiles[i]===T_FORD;w<MW*MH;w++){if(!rd(w)||this.side(w)!==0)continue;const x=w%MW;if([[w-MW,w+MW],[x>0?w-1:w,x<MW-1?w+1:w]].some(([p,q])=>p>=0&&q<MW*MH&&rd(p)&&rd(q)&&this.side(p)*this.side(q)<0))hit(w,1)}
    if(!cross.length){const t=this.t,ly=(R.y1>>1)+oy;for(const dx of [0,1,-1,2,-2,3,-3]){const w=ly*MW+t.tx+dx;if(t.tx+dx>=0&&t.tx+dx<MW&&ly<MH&&this.side(w)===0&&passable(tiles[w])&&!MapPlan.built(w)){hit(w,1);break}}}
    // (the corner a tile of the map is by, c half tiles of it: 0 nw, 1 ne, 2 se, 3 sw; -1 none)
    const by=(w,c)=>{const lx=2*(w%MW-ox),ly=2*(Math.floor(w/MW)-oy),W=lx-R.x0<=c+1,E=R.x1-lx-1<=c+1,N=ly-R.y0<=c+1,So=R.y1-ly-1<=c+1;return N&&W?0:N&&E?1:So&&E?2:So&&W?3:-1};
    const c=B.c,bad=[],clip=[],own=k=>B.cs?B.cs[k]:c;for(const q of cross){q.g=this.gateAt(q.w);if(q.g||!c)continue;const k=B.cs?[0,1,2,3].find(k=>own(k)&&by(q.w,own(k))===k):by(q.w,c);if(k>=0&&own(k)&&!bad.includes(k))bad.push(k)}
    // (nor a cut corner's wall on a bridge, which may carry no road now: square too (Silverbough's and Wardenhall's, 2026-12-07))
    if(c){const bs=MapPlan.bridges();for(let i=0;i<S*S;i++)if(ring[i]){const w=this.tile(i%S,(i/S)|0);if(w<0||!bs[w])continue;const k=B.cs?[0,1,2,3].find(k=>own(k)&&by(w,own(k))===k):by(w,c);if(k>=0&&own(k)&&!bad.includes(k))bad.push(k)}}
    if(TOWN_WALL.diag)for(const w of clips){const k=by(w,1);if(k>=0&&!own(k)&&!clip.includes(k))clip.push(k)}
    return{bad,clip}}
  // (its gates and open ways, from its crossings)
  gateways(){const X=TOWN_WALL,S=this.S,ring=this.ring,gs=[],lone=[];this.foot=new Set();this.posts=[];
    // (a gate beside one already there, TOWN_WALL.merge tiles between them at most: one wider gate, no wider than TOWN_WALL.wide tiles)
    // (ws: the crossings a gate is for; lone: a crossing with no room for a gate, an open way)
    for(const q of this.cross){const g=q.g;if(!g){lone.push(q.w);continue}g.pri=q.pri;g.ws=[q.w];
      const o=gs.find(o=>o.side===g.side&&o.line===g.line&&g.a<=o.a+o.w+2*X.merge&&o.a<=g.a+g.w+2*X.merge),a=o?Math.min(o.a,g.a):g.a,w=o?Math.max(o.a+o.w,g.a+g.w)-a:g.w;
      if(o)o.pri=Math.min(o.pri,g.pri);
      if(!o)gs.push(g);else if(w<=2*X.wide&&this.span(o,a,w)){o.a=a;o.w=w;o.ws.push(q.w)}else if(g.a>=o.a&&g.a+g.w<=o.a+o.w)o.ws.push(q.w);else if(g.a+g.w+2<=o.a||o.a+o.w+2<=g.a)gs.push(g);/* (too wide together: its own, a tower each between them) */else lone.push(q.w)}
    // (the ways it keeps: rule. One it shuts has no gate and no open way, its wall whole across it; its postern a gate a tile wide)
    const shut=this.rule(gs,lone);for(const w of lone)if(!shut.has(w))this.gaps.push(w);
    for(const g of gs){if(g.postern)Object.assign(g,this.gateAt(g.ws[0]));else if(g.shut)continue;const [x0,y0]=this.row(g,g.a,-1),[x1,y1]=this.row(g,g.a+g.w-1,0),x=Math.min(x0,x1),y=Math.min(y0,y1),ns=g.side==='N'||g.side==='S';
      for(let i=0;i<g.w;i++){const [rx,ry]=this.row(g,g.a+i,0);ring[ry*S+rx]=0}
      const road=g.pri===0;/* (a great road's: its gate and the towers beside it are the greater types, data/defences.js base.road) */
      this.gates.push({side:g.side,line:g.line,a:g.a,x,y,w:ns?g.w:2,h:ns?2:g.w,road:road&&!g.postern,postern:!!g.postern,est:!!g.est});
      // (foot: a postern's own tiles and the one before each outside: a work's track may come in by them, world/lots.js estTrack)
      if(g.postern)for(let i=0;i<g.w;i++){const v=this.tile(...this.row(g,g.a+i,0));if(v>=0){this.foot.add(v);this.foot.add(v+{N:-MW,S:MW,W:-1,E:1}[g.side])}}
      if(this.wall>0&&!g.postern)for(const q of [g.a-1,g.a+g.w]){const [tx,ty]=this.row(g,q,0);this.towers.push({x:tx,y:ty,gate:true,road,gi:this.gates.length-1})}}
    // (no wall on a road: every other tile of a road's path under its line an open way too)
    // (but one that is no way through (a road passing a corner's outer tile): its wall stays, and the road's tile is not shut: pass)
    const rd=MapPlan.roads(),gaps=new Set(this.gaps);for(let i=0;i<S*S;i++)if(ring[i]){const w=this.tile(i%S,(i/S)|0);if(rd[w]&1&&!shut.has(w))gaps.add(w)}{const all=[...gaps];this.gaps=this.through(all);this.pass=all.filter(w=>!this.gaps.includes(w))}
    // (an open way: its tile's wall out)
    for(const w of this.gaps){const lx=2*(w%MW-this.ox),ly=2*(Math.floor(w/MW)-this.oy);for(const [i,j] of [[0,0],[1,0],[0,1],[1,1]])if(lx+i<S&&ly+j<S)ring[(ly+j)*S+lx+i]=0}}
  /* (the ways through its line it keeps (doc/CASTLE_LAYOUT_DESIGN.md §2 rules 2 and 3, step 1; the owner, 2026-12-07: "make it
     like a real castle layout": a gate stood wherever a road crossed, 62 on 19 rings, Highmoor's and Dunrak's 6 each).
     TOWN_WALL.gates by its kind: main gates, the one with good ground before it first (before; the owner, 2026-12-28: "not blocked
     by environment or landscape"), then the greatest way (a great road's, then the one more roads come to, then the nearest its
     centre's door), a further one only for a road of pri or better, foot.gap from the others; one with bad ground and no way round
     moved along the wall (reseat); postern: one small gate more, for men on foot.
     Every other way is shut where each road of it can be led round outside to a way that is kept (around); where the land
     gives no way round (water, rock, its own fields), its gate stays. Its postern: the shut way farthest from every gate kept.
     led: [{ri: the road, fwd, lo, hi: the stretch of its path, as it runs toward the holding, that gives way, tiles: what it
     runs on instead (the new stretch, then the kept way's own on to the holding's tile), at: where it leaves its old way,
     link: the new stretch}], laid on the map by world/ringroads.js. drop: the tiles of road left outside its wall and under
     it, no road now (its moat runs over them: ditch). Back: the crossings shut) */
  rule(gs,lone){const X=TOWN_WALL,G=X.gates&&(X.gates[this.kind]||X.gates.other),t=this.t,shut=new Set();this.led=[];this.drop=new Set();if(!G||!X.round)return shut;
    const root=t.ty*MW+t.tx,pri=w=>(this.cross.find(q=>q.w===w)||{pri:1}).pri,ways=[...gs.map(g=>({g,ws:g.ws,pri:g.pri})),...lone.map(w=>({ws:[w],pri:pri(w)}))],
      dist=(a,b)=>Math.abs(a%MW-b%MW)+Math.abs(Math.floor(a/MW)-Math.floor(b/MW));
    // (a road that only passes through, in by one way and out by the next and never to the holding's own tile: led round
    // whole, from its way before to its way after)
    // (and one that steps out of it and in again by the next way, a loop outside its wall: kept within, the same way)
    {const As=this.arms.slice().sort((a,b)=>a.ri-b.ri||a.k-b.k),run=(T,ok)=>{let n=0;while(n<T.length&&ok(T[n]))n++;return T.slice(0,n)};
      for(let i=0;i+1<As.length;i++){const a=As[i],b=As[i+1];if(a.ri!==b.ri||a.fwd===b.fwd||a.by)continue;
        const P=MapPlan.pathOf(WM.roads[a.ri]),r=P.indexOf(root,a.e),In=!a.fwd,ok=v=>In?this.side(v)<0:this.side(v)>0;if(!In&&r>=0&&r<b.k)continue;
        const T=new Map();run(P.slice(b.e+1,b.e+1+X.round.seek),ok).forEach((v,j)=>{if(!T.has(v))T.set(v,[[v],0,b.e+1+j])});
        const l=this.around({a:{ri:a.ri,fwd:true},O:P,k:a.k,e:a.e,out:run(P.slice(0,a.k).reverse(),ok),hi:-1},T,In);if(!l)continue;
        a.by=b.by=true;this.led.push(l.rec);for(const v of l.gone.concat(P.slice(a.e+1,l.rec.hi)))if(this.side(v)>=0)this.drop.add(v)}
      // (and one that runs along its line and never in (lay's along: a hamlet's track by its wall, a road round its corner;
      // 2026-12-07: each tile of it was an open way): led a step out the same way, its wall whole there)
      for(const a of this.along){const P=MapPlan.pathOf(WM.roads[a.ri]),ok=v=>this.side(v)>0,T=new Map();run(P.slice(a.e+1,a.e+1+X.round.seek),ok).forEach((v,j)=>{if(!T.has(v))T.set(v,[[v],0,a.e+1+j])});
        const l=this.around({a:{ri:a.ri,fwd:true},O:P,k:a.k,e:a.e,out:run(P.slice(0,a.k).reverse(),ok),hi:-1},T,false);if(!l)continue;
        this.led.push(l.rec);for(const v of P.slice(a.k,a.e+1))shut.add(v);for(const v of l.gone.concat(P.slice(a.e+1,l.rec.hi)))if(this.side(v)>=0)this.drop.add(v)}}
    for(const w of ways){w.arms=[];w.all=0;w.d=dist(w.ws[0],root+MW);w.lv=w.g?this.before(w.g):0;w.l=this.plan?0:w.lv}
    // (a road's stretch along the line may lie on two ways: it is an arm of each, and kept open at one it keeps the other open)
    for(const a of this.arms)for(const w of ways)if(a.ws.some(v=>w.ws.includes(v))){w.all++;if(!a.by)w.arms.push(a);/* (one that runs along it, or by two gates side by side: no way in) */if(!this.plan&&(a.ws.length>X.approach.run||ways.some(o=>o!==w&&o.g&&a.ws.some(v=>o.ws.includes(v)))))w.l=2}
    // (a way every road of which passes round now: shut)
    for(const w of ways)if(w.all&&!w.arms.length){w.shut=true;if(w.g)w.g.shut=true;for(const v of w.ws)shut.add(v)}
    // (inW: a way into one of its joined wards (a row's, a ring's): never a gate of it, shut though no road of it is led round)
    const ord=ways.filter(w=>!w.shut).sort((a,b)=>(a.g?0:1)-(b.g?0:1)||a.l-b.l||a.pri-b.pri||b.arms.length-a.arms.length||a.d-b.d||a.ws[0]-b.ws[0]),main=[],
      inW=w=>!!(this.plan&&this.plan.joined&&w.g&&this.byWard(w.ws[0],w.g.side)),
      // (within foot.gap tiles of another: one gate does for both (Saltmere's west had two, 3 tiles apart))
      row=(w,m)=>m.g&&w.g&&w.ws.some(u=>m.ws.some(v=>MapPlan.apart(u,v)<X.foot.gap));
    for(const w of ord)if(!inW(w)&&main.length<G.main&&(!main.length||w.g&&w.l<2&&w.pri<=G.pri&&!main.some(m=>row(w,m))))main.push(w);
    // (a road's arm as it runs toward the holding (O): out, its tiles outside from the wall outward, as far as it keeps outside;
    // inn, from its stretch on the line in to the holding's own tile, null where it does not come to it (a road passing through
    // on its way elsewhere); hi: the last of its path that gives way if it is led round, the holding's tile, or its own end at
    // the wall (a spur to a bridge: Dunrak's); -1: it cannot be)
    const arm=a=>{const P=MapPlan.pathOf(WM.roads[a.ri]),n=P.length,O=a.fwd?P:P.slice().reverse(),k=a.fwd?a.k:n-1-a.e,e=a.fwd?a.e:n-1-a.k;let m=e+1,o=k;while(m<n&&this.side(O[m])<0)m++;while(o>0&&this.side(O[o-1])>0)o--;
        const r=O.indexOf(root,k),to=r>=0&&r<m;return{a,O,k,e,out:O.slice(o,k).reverse(),inn:to?O.slice(k,r+1):null,hi:to?r:m>=n?n-1:-1}},
      // (a good gate's straight way out, on to the holding by its road's: another may come to it so, its own road laid along the wall)
      straight=w=>{const a=w.arms.find(a=>!a.led&&arm(a).inn);if(!a||this.moated())return;const I=arm(a).inn,{o,T}=this.out(w.g),i=I.findIndex(v=>T.includes(v));if(i>=0)way([...Array(X.round.off+1)].map((_,k)=>I[i]+(X.round.off+1-k)*o).concat(I.slice(i)))},
      // (W: every tile of a way to a gate kept, [its way on to the holding's tile, its place in it])
      W=new Map(),way=c=>c.forEach((v,i)=>{if(!W.has(v))W.set(v,[c,i])}),
      keep=w=>{if(w.kept)return;w.kept=true;if(w.g&&!w.l)straight(w);for(const a of w.arms){if(a.led)continue;if(!a.kept){a.kept=true;const A=arm(a);if(A.inn)way(A.out.slice().reverse().concat(A.inn))}for(const o of ways)if(o.arms.includes(a))keep(o)}};
    // (a way w into bad ground (before) or along the line, no way round to a good one: its gate moved along the wall to where its
    //  roads come to it over good ground (reseat); its way then, null: it stays)
    // (a road on its way to the holding as one, however often it crosses the line: from its first tile there (whole); round to a way kept
    //  by its gate's straight way out, else to its new gate)
    const whole=a=>{const A=arm(a),r=A.O.indexOf(root);if(r<0)return A;const k=A.O.findIndex((v,i)=>i<=A.k&&this.side(v)<=0);let o=k;while(o>0&&this.side(A.O[o-1])>0)o--;return{a,O:A.O,k,e:r-1,out:A.O.slice(o,k).reverse(),inn:A.inn,hi:r}},
      move=w=>{if(!w.g||w.l<2||!w.arms.length)return null;const As=[...new Map(w.arms.filter(a=>!a.led).map(a=>[a.ri,whole(a)])).values()];if(!As.length||As.some(A=>A.hi<0))return null;
        // (a road that ends at the wall, nothing of it outside (Elderglen's south, its foot in the lake): it ends within)
        const old=As.map(A=>A.out.length||A.k?this.around(A,W):{rec:{ri:A.a.ri,fwd:A.a.fwd,lo:0,hi:A.e,at:A.O[0],link:[],tiles:[]},way:[],gone:A.O.slice(0,A.e+1)}),to=old.every(l=>l)?{led:old}:this.reseat(w,As,this.arms.map(a=>arm(a).inn),ways,root);if(!to)return null;
        w.shut=w.g.shut=true;for(const v of w.ws)shut.add(v);if(to.g)for(const v of to.ws)shut.delete(v);
        As.forEach((A,k)=>{const l=to.led[k];if(!l){A.a.kept=true;to.arms.push(A.a);way(A.out.slice().reverse().concat(A.inn));return}for(const a of this.arms)if(a.ri===A.a.ri&&!a.kept)a.led=true;this.led.push(l.rec);way(l.way);for(const v of l.gone)if(this.side(v)>=0)this.drop.add(v)});
        if(to.g){gs.push(to.g);ways.push(to)}return to};
    // (a greater road's way than the best's, along the line: it is moved first, the main gate its road's (Silverdown's two great roads,
    // six tiles down its east wall, beside a track's gate))
    {const top=main[0]&&main[0].l<2&&ord.filter(w=>w.g&&w.l>1&&!inW(w)&&w.pri<main[0].pri).sort((a,b)=>a.pri-b.pri||b.arms.length-a.arms.length)[0],to=move(top||main[0]||{});
      if(to&&to.g)main.splice(0,main.length,to,...(top?main:main.slice(1)).filter(m=>!row(m,to)).slice(0,G.main-1))}
    main.forEach(keep);
    for(const w of ord){if(w.kept)continue;const todo=w.arms.filter(a=>!a.led),L=[];for(const a of todo){const A=arm(a),l=A.hi>=0&&this.around(A,W);if(!l)break;L.push(l)}
      if((!w.arms.length||L.length<todo.length)&&!inW(w)){const to=move(w);if(!to)keep(w);else if(to.g&&main.length<G.main)main.push(to);continue}
      w.shut=true;if(w.g)w.g.shut=true;for(const v of w.ws)shut.add(v);todo.forEach((a,k)=>{const l=L[k];if(!l)return;a.led=true;this.led.push(l.rec);way(l.way);for(const v of l.gone)this.drop.add(v)})}
    for(const v of [...this.drop])if(W.has(v))this.drop.delete(v);
    if(this.moated())this.moatWays(arm);
    // (its works' posterns first (foots); then its own where one is left it)
    if(G.postern>this.foots(gs,ways,G)){const open=ways.filter(w=>!w.shut),far=w=>Math.min(...open.map(o=>dist(o.ws[0],w.ws[0]))),c=ways.filter(w=>w.shut&&w.g&&!this.byWard(w.ws[0],w.g.side)).sort((a,b)=>(a.lv>1)-(b.lv>1)||far(b)-far(a)||a.ws[0]-b.ws[0])[0];if(c){c.g.postern=true;c.postern=true}
      // (none left it: its plan's own, in its back wall, world/castleplan.js)
      else{const w=this.plan?this.plan.post:-1,g=w>=0&&passable(tiles[w])&&!MapPlan.built(w)&&this.gateAt(w);if(g){gs.push(Object.assign(g,{pri:2,ws:[w],postern:true}));ways.push({g,ws:[w],pri:2,postern:true})}}}
    // (ways: each as it ends, for the tests: {ws, pri, as: 'main', 'kept' (no way round), 'postern' or 'shut'})
    this.ways=ways.map(w=>({ws:w.ws,pri:w.pri,as:main.includes(w)?'main':w.postern?'postern':w.shut?'shut':'kept'}));
    return shut}
  // (a gate g's way out: {o: a tile on, s: a tile along it, T: its own tiles of the map, w: its moat's band, tiles})
  out(g){const o={N:-MW,S:MW,W:-1,E:1}[g.side],n=g.h==null||o%MW===0?g.w:g.h,T=[];for(let i=0;i<n;i+=2)T.push(this.tile(...this.row(g,g.a+i,0)));return{o,s:Math.abs(o)===1?MW:1,T,w:this.moated()?this.moatW():0}}
  /* (what lies before gate g (TOWN_WALL.approach): 0 dry open ground, clean tiles of it past its wall or its moat, side more either
     side; 1 its road's own bridge there, over the world's water, dry ground before it; 2 water at its foot, rock or a building) */
  before(g){const X=TOWN_WALL.approach,bs=MapPlan.bridges(),{o,s,T,w}=this.out(g),n=T.length,bad=v=>v<0||v>=MW*MH||!passable(tiles[v])||MapPlan.built(v);let lv=0;
    for(let k=1;k<=w+X.clean;k++){let br=false;for(const v of T){const u=v+k*o;if(bs[u])br=true;else if(bad(u)||MapPlan.water(u))return 2}
      if(br){if(k<w+X.clean)return 2;lv=1;continue}if(k>w)for(let j=1;j<=X.side;j++)for(const u of [T[0]-j*s+k*o,T[n-1]+j*s+k*o])if(bad(u)||MapPlan.water(u))return 2}
    return lv}
  // (the ground kept bare before its main gates, boxes of tiles [x0, y0, x1, y1], from the line out; kept)
  fores(){if(this.bare)return this.bare;const X=TOWN_WALL.approach,L=[];if(X)for(const g of this.gates){if(g.postern)continue;const {o,s,T,w}=this.out(g),a=T[0]-X.side*s+o,b=T[T.length-1]+X.side*s+(w+X.long)*o,at=v=>[v%MW,(v-v%MW)/MW],[ax,ay]=at(a),[bx,by]=at(b);
      L.push([Math.min(ax,bx),Math.min(ay,by),Math.max(ax,bx),Math.max(ay,by)])}return this.bare=L}
  /* (another place in its wall for way w's gate, As its roads' arms (rule): each tile of its line with room for a gate, good ground
     before it (before), foot.gap tiles from any other way kept, dry ground within it and a walk from there to the roads' ways in (inn)
     (or its centre's door): one tile of its own that a road of it comes straight in by, that road as it is (led null) and the others
     round to it; else the one its first road comes to by the shortest way (around), its others with it. Its way: {g, ws, pri, led:
     each arm's way round}; null: none) */
  reseat(w,As,inn,ways,root){const X=TOWN_WALL,S=this.S,OUT={N:-MW,S:MW,W:-1,E:1},free=v=>this.side(v)<0&&passable(tiles[v])&&!MapPlan.water(v)&&!(OCC[v]>0)&&DEP_AT[v]<0,
      on=new Map(),Q=[],put=(v,c)=>{if(!on.has(v)){on.set(v,c);Q.push(v)}};
    // (from its old ways in outward over its court: each tile's way on to the holding's)
    for(const I of inn)if(I)I.forEach((v,i)=>{if(this.side(v)<0&&v!==root)put(v,I[i+1])});if(!Q.length)put(root+MW,root);
    for(let i=0;i<Q.length;i++)for(const d of [1,-1,MW,-MW]){const u=Q[i]+d;if(!on.has(u)&&u!==root&&free(u))put(u,Q[i])}
    const kept=ways.filter(o=>o!==w&&o.kept).flatMap(o=>o.ws),W=new Map(),G=new Map(),off=Math.max(X.round.off,this.moated()?this.moatW():0)+1,seen=new Set(),
      into=(A,v,o)=>A.inn&&A.O[A.k]===v&&A.O[A.k-1]===v+o&&A.O[A.k+1]===v-o,make=(g,v,led)=>({g:Object.assign(g,{pri:w.pri,ws:[v]}),ws:[v],pri:w.pri,arms:[],all:0,d:w.d,l:0,lv:0,kept:true,led});
    for(let i=0;i<S*S;i++){if(!this.ring[i])continue;const v=this.tile(i%S,(i/S)|0);if(v<0||seen.has(v))continue;seen.add(v);if(!passable(tiles[v])||MapPlan.built(v))continue;
      const g=this.gateAt(v),o=g&&OUT[g.side];if(!g||this.byWard(v,g.side)||!on.has(v-o)||this.before(g)||kept.some(u=>MapPlan.apart(u,v)<X.foot.gap))continue;
      const c=[];for(let k=off;k>=0;k--)c.push(v+k*o);for(let u=v-o;u!=null;u=u===root?null:on.get(u))c.push(u);
      if(w.ws.includes(v)){if(As.some(A=>into(A,v,o))){const led=As.map(A=>into(A,v,o)?null:this.around(A,new Map([[c[0],[c,0]]]))||0);if(!led.includes(0))return make(g,v,led)}continue}
      G.set(c,{g,v});W.set(c[0],[c,0])}
    let to=null;const led=[];for(const A of As){const l=W.size&&this.around(A,to?new Map([[to[0],[to,0]]]):W);if(!l)return null;led.push(l);if(!to)to=[...G.keys()].find(c=>l.way.includes(c[0])&&l.way.includes(G.get(c).v))}
    if(!to)return null;const {g,v}=G.get(to);return make(g,v,led)}
  /* (a moated one's roads kept out of its moat's band (ditch; the owner, 2026-12-10: the moat "should completely place around
     walls"), so its water is whole round it: a kept way's road that runs along its wall within the band before it comes in (a
     road the generator laid to its gate along the wall) is led straight out of its gate across the band, over its bridge, and
     from there round to its old way (around); a road that only passes by within the band is led round it, as one along its
     line is (rule). Their old tiles in the band are no road now (drop): its moat runs over them. arm: rule's) */
  moatWays(arm){const M=TOWN_WALL.moat,B=this.moatW(),R=TOWN_WALL.round,D4=[-MW,1,MW,-1],run=(T,ok)=>{let n=0;while(n<T.length&&ok(T[n]))n++;return T.slice(0,n)},band=v=>this.side(v)>0&&!this.clear(v),
      gs=[],way=A=>{const g=A.O[A.k],o=D4.find(d=>this.side(g+d)>0&&A.out[0]===g+d)??D4.find(d=>this.side(g+d)>0);if(o==null)return null;const st=[];for(let i=1;i<=B+1;i++)st.push(g+i*o);return st},
      ok=a=>a.kept&&!a.led&&!a.by,pay=v=>!this.clear(v,B-1)?M.span:!this.clear(v)?M.bank:0;
    // (its gates' straight ways out across the band, each on to the holding's tile: any of them takes a road led out of the band)
    for(const a of this.arms){if(!ok(a))continue;const A=arm(a),st=A.hi>=0&&A.inn&&way(A);if(st&&!gs.some(c=>c[0]===st[B]))gs.push(st.slice().reverse().concat(A.inn))}
    for(const a of this.arms){if(!ok(a))continue;const A=arm(a);if(A.hi<0||!A.inn)continue;const st=way(A);if(!st)continue;let s=0;while(s<A.out.length&&band(A.out[s]))s++;if(A.out.slice(0,s).every(v=>st.includes(v)))continue;
      const Wg=new Map(gs.map(c=>[c[0],[c,0,A.hi]])),A2=Object.assign({},A,{out:A.out.slice(s),k:A.k-s}),l=this.around(A2,Wg)||this.around(A2,Wg,false,0,pay);if(!l)continue;
      this.led.push(l.rec);for(const v of l.gone.concat(A.out.slice(0,s)))if(!gs.some(c=>c.includes(v))&&!l.rec.tiles.includes(v)&&this.side(v)>0)this.drop.add(v)}
    for(const [ri,rd] of (WM.roads||[]).entries()){if(rd.est)continue;const P=MapPlan.pathOf(rd);
      for(let k=1;k<P.length-1;){if(!band(P[k])){k++;continue}let e=k;while(e+1<P.length&&band(P[e+1]))e++;
        if(e<P.length-1&&this.clear(P[k-1])&&this.clear(P[e+1])){const ok=v=>this.side(v)>0,T=new Map();run(P.slice(e+1,e+1+R.seek),ok).forEach((v,j)=>{if(!T.has(v))T.set(v,[[v],0,e+1+j])});
          const l=this.around({a:{ri,fwd:true},O:P,k,e,out:run(P.slice(0,k).reverse(),ok),hi:-1},T,false);
          if(l){this.led.push(l.rec);for(const v of l.gone.concat(P.slice(e+1,l.rec.hi)))if(this.side(v)>0)this.drop.add(v)}}
        k=e+1}}}
  /* (its works' posterns (2026-12-07: with one gate a ring and the works where they stood, half of those outside had a walk
     in of over twice the straight way, Silverdown's lumber camp 83 tiles for 13; the owner's measure, tests/workerways.js: a
     worker's way at most twice the straight way and 3 tiles). A work outside whose walk in by the ways kept is over
     TOWN_WALL.foot.round times the straight way and foot.more tiles gets a postern, the worst first: where its walk is
     shortest, the wall straight there (gateAt), foot.gap tiles from any other way, and only if it leaves at most foot.save
     of the walk. As many as its kind's gates leave: its postern, and the main gates it has not used (a city's four). Walks
     are 8 ways over dry ground (a yard is open to walk; its centre's own is not), within foot.reach tiles of its rim, its
     moat crossed before a way only, its keep's ward's own wall by its gate only (its plan's wardWall); from the work's middle, as
     its workers set out (Layout#spots) and the router reckons it (Coldmarch's farm: 26 from the tiles round it, 30 so). The walk
     in from a postern: from the tile inside it on to its centre's door by that walk too (the mountains' world: Dunrak's and
     Skullrock's posterns reckoned straight to the door, through their keep's ward's wall; the walk round to its gate was 39)
     posts: [{w: its tile, k: the work, was, walk: the walk before and with it}], for the tests. Back: how many) */
  foots(gs,ways,G){const F=TOWN_WALL.foot,t=this.t;this.posts=[];if(!F)return 0;
    let left=G.postern+Math.max(0,G.main-ways.filter(w=>!w.shut).length),n=0;if(left<=0)return 0;
    const B=this.rim,x0=this.ox+(B.x0>>1)-F.reach,y0=this.oy+(B.y0>>1)-F.reach,W=((B.x1-B.x0)>>1)+2+2*F.reach,H=((B.y1-B.y0)>>1)+2+2*F.reach,
      L=v=>{const x=v%MW-x0,y=(v-v%MW)/MW-y0;return v<0||v>=MW*MH||x<0||y<0||x>=W||y>=H?-1:y*W+x},sd=new Int8Array(W*H).fill(2),
      side=v=>{const l=L(v);return l<0?1:sd[l]===2?(sd[l]=this.side(v)):sd[l]},ce=(t.lots||[]).find(l=>l.k==='centre'),
      // (dry ground, a ford or a bridge; a yard is open to walk, as the router has it, its centre's own is not)
      land=v=>{if(L(v)<0||!passable(tiles[v]))return false;const x=v%MW,y=(v-x)/MW;return !(ce&&x>=ce.x&&x<ce.x+ce.n&&y>=ce.y&&y<ce.y+ce.n)},
      open=new Set(),rd=MapPlan.roads(),wet=this.moated(),N4=[1,-1,MW,-MW],mw=wet?this.moatW():1,
      // (a tile of the country under its moat: within its band of its line (TOWN_WALL.moat.width), no road and none on a way's
      // bridge, straight out of it across the band)
      band=v=>{const x=v%MW,y=(v-x)/MW;for(let j=-mw;j<=mw;j++)for(let i=-mw;i<=mw;i++)if(x+i>=0&&x+i<MW&&y+j>=0&&y+j<MH&&side(v+i+j*MW)===0)return true;return false},
      moat=v=>wet&&band(v)&&!(rd[v]&1&&!this.drop.has(v))&&!N4.some(d=>{for(let k=1;k<=mw;k++)if(open.has(v+k*d))return true;return false}),
      WW=this.plan&&this.plan.wardWall(),ww=new Set(WW?WW.tiles:[]),
      out=v=>land(v)&&side(v)>0&&!moat(v),thru=v=>land(v)&&!ww.has(v)&&(side(v)<0||(side(v)>0?!moat(v):open.has(v))),
      flood=(src,ok,c0)=>{const D=new Float64Array(W*H).fill(Infinity),Q=new WayHeap();src.forEach((v,j)=>{const c=c0?c0[j]:0;if(L(v)>=0&&ok(v)&&c<D[L(v)]){D[L(v)]=c;Q.push(c,v)}})
        while(Q.n){const d=Q.top,v=Q.pop();if(d>D[L(v)])continue;
          for(const [dx,dy] of DIR8){const x=v%MW+dx,u=v+dx+dy*MW;if(x<0||x>=MW||L(u)<0||!ok(u)||dx&&dy&&!(ok(v+dx)&&ok(v+dy*MW)))continue;const c=d+(dx&&dy?1.4142:1);if(c<D[L(u)]){D[L(u)]=c;Q.push(c,u)}}}
        return D},
      g0=(t.ty+1)*MW+t.tx,gx=t.tx+.5,gy=t.ty+1.5,near=(D,e)=>e.src.reduce((m,v,j)=>L(v)<0?m:Math.min(m,D[L(v)]+e.off[j]),1e6);
    for(const w of ways)if(!w.shut)for(const v of w.ws)open.add(v);for(const [x,y] of WW?WW.gates||[WW.gate]:[])ww.delete(y*MW+x);
    // (its works outside, each from the tiles round it)
    const E=(t.lots||[]).filter(l=>ESTATES[l.k]&&!MapPlan.inner(l)&&this.side(l.y*MW+l.x)>0).map(l=>{const src=[];
      for(let i=-1;i<=l.n;i++)for(const [x,y] of [[l.x+i,l.y-1],[l.x+i,l.y+l.n],[l.x-1,l.y+i],[l.x+l.n,l.y+i]])if(x>=0&&y>=0&&x<MW&&y<MH)src.push(y*MW+x);
      const S=[...new Set(src)];return{l,src:S,off:S.map(v=>Math.hypot(v%MW+.5-l.x-l.n/2,Math.floor(v/MW)+.5-l.y-l.n/2)),st:Math.hypot(l.x+l.n/2-gx,l.y+l.n/2-gy),at:l.y*MW+l.x}});
    const line=[];{const seen=new Set(),S=this.S;for(let i=0;i<S*S;i++)if(this.ring[i]){const w=this.tile(i%S,(i/S)|0);if(w>=0&&!seen.has(w)){seen.add(w);line.push(w)}}}
    const OUT={N:-MW,S:MW,W:-1,E:1},by=(a,b)=>Math.max(Math.abs(a%MW-b%MW),Math.abs(Math.floor(a/MW)-Math.floor(b/MW)));
    while(left>0&&E.length){const Dw=flood([g0],thru);for(const e of E)e.walk=near(Dw,e);
      const c=E.filter(e=>!e.no&&e.walk>F.round*e.st+F.more).sort((a,b)=>(b.walk-b.st)-(a.walk-a.st)||a.at-b.at)[0];if(!c)break;
      const De=flood(c.src,out,c.off);let best=null,fair=null;
      for(const w of line){const g=land(w)&&this.gateAt(w);if(!g||this.byWard(w,g.side)||this.plan&&this.plan.row.along&&g.side!=='NESW'[(this.plan.f+2)%4]||[...open].some(o=>by(o,w)<F.gap))continue;const o=w+OUT[g.side],i=w-OUT[g.side];
        if(!land(o)||MapPlan.water(o)||!land(i)||side(o)<=0||side(i)>=0||MapPlan.built(o)||MapPlan.built(i))continue;const f=w+(mw+1)*OUT[g.side],far=L(f)>=0?De[L(f)]+mw:Infinity,
          k=Math.min(De[L(o)],far)+2+Dw[L(i)];if(!best||k<best.k)best={w,g,k};if((!fair||k<fair.k)&&this.before(g)<2)fair={w,g,k}}
      // (one on good ground (before) where it does as well)
      if(fair&&fair.k<=F.save*c.walk)best=fair;
      if(!best||!(best.k<=F.save*c.walk)){c.no=true;continue}
      open.add(best.w);gs.push(Object.assign(best.g,{pri:2,ws:[best.w],postern:true,est:true}));this.posts.push({w:best.w,k:c.l.k,was:c.walk,walk:best.k});left--;n++}
    return n}
  // (is a tile of the country clear of its wall: none of its line nor of its inside within TOWN_WALL.round.off tiles of it, so
  // its ditch has room between; a moated one's, none within its moat's band (TOWN_WALL.moat.width); kept)
  clear(v,n){const C=n==null?this.clr||(this.clr=new Map()):new Map();let c=C.get(v);if(c!==undefined)return c;const o=n??Math.max(TOWN_WALL.round.off,this.moated()?this.moatW():0),x=v%MW,y=(v-x)/MW;c=true;
    for(let j=-o;j<=o&&c;j++)for(let i=-o;i<=o;i++){const a=x+i,b=y+j;if(a>=0&&b>=0&&a<MW&&b<MH&&this.side(b*MW+a)<=0){c=false;break}}C.set(v,c);return c}
  /* (a shut way's road led round (rule): from its own way outside, one of the first TOWN_WALL.round.from tiles of it clear of
     the wall (out a tile dearer each), to the nearest tile of a way kept (W), over ground clear of the wall, open to walk, no
     water, ford or bridge, nothing built or sown, no vein, within round.reach tiles of its rim, out of every other
     holding's planned curtain (world/castleplan.js: Ashford's led track ran through Wardenhall's), and, step 5c on (CASTLE_PLANS
     cover roads), off its own plan's line past a cut corner too (CastlePlan#bars: the moved test world's Redspire, a passing road
     led round its north-east cut along its box's line); four ways, a turn round.turn
     dearer, a tile of an old road round.road. A tile of its way that is a kept way already (round.seek tiles out at most): it
     joins there and no more is laid. In: a way kept within its walls instead (rule: a loop outside), over its inside. Null: no
     way round) */
  around(A,W,In,n,pay){const R=TOWN_WALL.round,oth=this.oth||(this.oth=CastlePlan.others(this.t)),CV=CASTLE_PLANS.cover,own=CV&&CV.on&&CV.roads&&this.plan&&!CityPlan.on(this.t)?this.plan:null,
      ok=In?v=>this.side(v)<0:v=>this.clear(v,n)&&!oth.some(p=>p.bars(v,1))&&!(own&&own.bars(v,1)),rd=MapPlan.roads(),bs=MapPlan.bridges(),B=this.rim,x0=this.ox+(B.x0>>1)-R.reach,y0=this.oy+(B.y0>>1)-R.reach,w=((B.x1-B.x0)>>1)+2+2*R.reach,h=((B.y1-B.y0)>>1)+2+2*R.reach;
    const out=A.out,end=A.O.slice(A.k,A.e+1),done=(j,link)=>{const [c,i,hi=A.hi]=W.get(link.length?link[link.length-1]:out[j]),on=c.slice(i+1);
      return{rec:{ri:A.a.ri,fwd:A.a.fwd,lo:A.k-j,hi,at:out[j],link,tiles:link.concat(on)},way:out.slice(j).reverse().concat(link,on),gone:out.slice(0,j).concat(end)}};
    let s=0;while(s<out.length&&!ok(out[s]))s++;if(s>=out.length)return null;
    for(let j=s;j<Math.min(out.length,s+R.seek);j++)if(W.has(out[j])&&ok(out[j]))return done(j,[]);
    const L=v=>{const x=v%MW-x0,y=(v-v%MW)/MW-y0;return x<0||y<0||x>=w||y>=h?-1:y*w+x},free=v=>passable(tiles[v])&&tiles[v]!==T_FORD&&!bs[v]&&!OCC[v]&&DEP_AT[v]<0&&ok(v),
      D=new Float64Array(w*h*4).fill(Infinity),F=new Int32Array(w*h*4).fill(-1),H=new WayHeap(),DR=[1,-1,MW,-MW],at=new Map(),src=new Map();
    for(let n=0;n<R.from&&s+n<out.length&&ok(out[s+n]);n++){const v=out[s+n],l=L(v);if(l<0)break;src.set(v,s+n);at.set(l,v);for(let d=0;d<4;d++){D[l*4+d]=n*R.out;H.push(n*R.out,l*4+d)}}
    while(H.n){const c=H.top,u=H.pop();if(c>D[u])continue;const l=u>>2,d=u&3,v=at.get(l);
      if(W.has(v)&&!src.has(v)){const link=[];let q=u;for(;F[q]>=0;q=F[q])link.push(at.get(q>>2));return done(src.get(at.get(q>>2)),link.reverse())}
      for(let e=0;e<4;e++){const nv=v+DR[e],nl=nv>=0&&nv<MW*MH&&Math.abs(nv%MW-v%MW)<=1?L(nv):-1;if(nl<0||src.has(nv)||!(W.has(nv)?ok(nv):free(nv)))continue;
        const k=c+(rd[nv]&1?R.road:1)+(e!==d?R.turn:0)+(pay?pay(nv):0);if(k<D[nl*4+e]){D[nl*4+e]=k;F[nl*4+e]=u;at.set(nl,nv);H.push(k,nl*4+e)}}}
    return null}
  // (the tiles of the map in its line that are a way through it: those that touch each other by a side taken together, their half
  // tiles touch the inside by a side, and the country by one)
  through(ws){const S=this.S,at=new Map(),k=(a,b)=>this.was(a,b)?0:this.inside(a,b)?-1:1,D=[[1,0],[-1,0],[0,1],[0,-1]],keep=new Set();
    for(const w of ws){const [x,y]=this.spot(w);for(const [i,j] of [[0,0],[1,0],[0,1],[1,1]])at.set((y+j)*S+x+i,w)}
    const seen=new Set();for(const s of at.keys()){if(seen.has(s))continue;const q=[s],tl=new Set();let inn=false,out=false;seen.add(s);
      for(let h=0;h<q.length;h++){const i=q[h],x=i%S,y=(i-x)/S;tl.add(at.get(i));const v=k(x,y);if(v<0)inn=true;else if(v>0)out=true;
        for(const [a,b] of D){const j=(y+b)*S+x+a;if(at.has(j)){if(!seen.has(j)){seen.add(j);q.push(j)}}else{const u=k(x+a,y+b);if(u<0)inn=true;else if(u>0)out=true}}}
      if(inn&&out)for(const w of tl)keep.add(w)}
    return ws.filter(w=>keep.has(w))}
  // (its towers: its gates', its shape's, then one where a wall ends, at water, rock or an open way (TOWN_WALL.apart half tiles from
  // any other at least); its one great tower the one nearest a northern corner of its rim, as its own plan's. Every run of wall
  // stands, however short: till 2026-12-06 one under 8 half tiles was not built, and the ground it left was a way in no gate shut
  // in its streets (the owner: "check the blocking whether walls are block correctly"; Karn Hold, Silverbough))
  stand(){const X=TOWN_WALL,S=this.S,ring=this.ring,R=this.rim;
    this.towers=this.towers.filter(q=>ring[q.y*S+q.x]);if(this.wall<=0)return;
    // (where its inner ward's own wall meets it, a drum each (WallLine ends; doc/CASTLE_LAYOUT_DESIGN.md §3: "drum towers where the walls meet"))
    for(const I of this.lines||[])for(const q of I.ends)if(this.at(q.x,q.y)&&!this.towers.some(o=>Math.abs(o.x-q.x)<2&&Math.abs(o.y-q.y)<2))this.towers.push({x:q.x,y:q.y,drum:true});
    const free=(x,y,gap)=>this.at(x,y)&&!this.towers.some(q=>Math.abs(q.x-x)<gap&&Math.abs(q.y-y)<gap);
    // (a gate's tower within TOWN_WALL.byGate half tiles of one of its shape's (a corner's, a side's) gives way to it, that its gate's tower (the owner,
    // 2026-12-06: "make sure tower, walls battlements are correctly places and not overlap": Highmoor's south-east gate's stood
    // half within its corner's drum), but not its own gate's other (gi) where it stands on one of them; a side's (one with its own
    // gap, gap > 2) gives way to a gate's, so each gate keeps both
    // (the owner, 2026-12-07: "Make sure all snap to grid": 24 of 62 gates stood with one tower, Frosthelm's north with a side's
    // taken out for and then not raised either, its other gate tower within its gap)
    for(const [x,y,gap=2,turn] of this.shape.towers){if(!this.at(x,y)||gap>2&&X.span)continue;const d=q=>Math.max(Math.abs(q.x-x),Math.abs(q.y-y));
      if(gap>2){if(this.towers.some(q=>q.gate&&d(q)<X.byGate))continue}else{const own=new Set(this.towers.filter(q=>q.gate&&!d(q)).map(q=>q.gi));this.towers=this.towers.filter(q=>!q.gate||!d(q)||d(q)>=X.byGate||own.has(q.gi))}if(free(x,y,turn?X.bend:gap))this.towers.push({x,y})}
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){if(!this.at(x,y))continue;let n=0;for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]])if(this.at(x+i,y+j)||this.gates.some(g=>x+i>=g.x&&x+i<g.x+g.w&&y+j>=g.y&&y+j<g.y+g.h))n++;if(n<2&&free(x,y,X.apart))this.towers.push({x,y,end:true})}
    /* (at even spacing (doc/CASTLE_LAYOUT_DESIGN.md §2 rule 7; the owner, 2026-12-07: "make it like a real castle layout"):
       along each run, a stretch between two of its towers longer than TOWN_WALL.span tiles is cut evenly by more, each where its
       wall runs straight, a half tile or two off its place if need be. In place of its shape's own side towers (TRACE.mid),
       which stood at the middle of a side whatever stood beside them) */
    if(X.span)for(const s of this.runs){const ns=s.side==='N'||s.side==='S',on=[...new Set(this.towers.map(q=>{const a=ns?q.x:q.y,[x,y]=this.row(s,a,0);return x===q.x&&y===q.y&&a>=s.from&&a<=s.to?a:-1}).filter(a=>a>=0))].sort((a,d)=>a-d);
      for(let k=1;k<on.length;k++){const a0=on[k-1],a1=on[k],n=Math.ceil((a1-a0)/(2*X.span));
        for(let i=1;i<n;i++){const m=Math.round(a0+(a1-a0)*i/n),a=[0,1,-1,2,-2].map(o=>m+o).find(a=>this.straight(s,a)&&free(...this.row(s,a,0),X.apart));if(a!==undefined){const [x,y]=this.row(s,a,0);this.towers.push({x,y,mid:true})}}}}
    this.crown()}
  // (its one great tower: the one nearest a northern corner of its rim, as its own plan's; no drum of its inner ward's)
  crown(){const R=this.rim,gx=hs(this.seed,3,7)<.5?R.x0:R.x1,q=this.towers.filter(q=>!q.gate&&!q.drum).sort((a,d)=>Math.abs(a.x-gx)+2*Math.abs(a.y-R.y0)-Math.abs(d.x-gx)-2*Math.abs(d.y-R.y0))[0];if(q)q.great=true}
  /* (its wall's whole width; the owner, 2026-12-06, with two boards of a wall-walk and a walled town: "the wall with battlement
     should be bigger the wall should also have diagonal variant". Its line (ring) is half a tile thick and stands on the inner
     half of its tile of the map: the wall is that tile whole (TOWN_WALL.deck). fore: the half tiles of a tile its line stands on
     that are not within it, nor its line's: its outer half, so it shuts the tiles it ever did (none on a tile left open under a
     road: pass). host: a fore half tile's own of the line (its stretch, its piece). block: a tower stands on its whole tile:
     each half tile's tower, its place in towers +1.
     diags (TOWN_WALL.diag): its cut corners (world/trace.js TRACES.cut): each drawn as one straight stretch aslant, not a
     stair of half tiles, where its line stands (gfx/defenceart.js DefenceArt: cut off where it does not, water, rock, a building,
     an open way). Each {k: nw, ne, se, sw; c: its depth; x, y: its box's corner, a point of the grid; sx, sy: the way from it
     into the box}: the band from c-2 to c half tiles in from the corner, counted across and down together, so as deep north to
     south as a straight stretch and joined to one square on; it lies over the line's own half tiles. arc: the corner is a curve
     (curve): the band a quarter of a ring about (c, c), its inner face c half tiles from it. zone: each half tile's
     corner +1, the square the band crosses; no fore in it) */
  widen(){const S=this.S,ring=this.ring,B=this.B,X=TOWN_WALL,fore=this.fore=new Uint8Array(S*S),host=this.host=new Int32Array(S*S).fill(-1),block=this.block=new Uint8Array(S*S),zone=this.zone=new Uint8Array(S*S),pass=new Set(this.pass);this.diags=[];this.ends=0;this.caps=[];
    if(this.wall<=0||!X.deck)return;
    if(X.diag&&(TRACES[this.laid].corners||B.cs)){const cs=B.cs||[B.c,B.c,B.c,B.c];[[B.x0,B.y0,1,1],[B.x1+1,B.y0,-1,1],[B.x1+1,B.y1+1,-1,-1],[B.x0,B.y1+1,1,-1]].forEach(([x,y,sx,sy],k)=>{const c=cs[k];if(!c)return;
      const d={k,c,x,y,sx,sy,arc:!!(B.arc&&B.arc[k])},cells=[];let ok=true,any=false;
      for(let v=-2;v<c&&ok;v++)for(let u=-2;u<c;u++){const i=MapPlan.cell(d,u,v,S);if(i<0){ok=false;break}cells.push(i);if(ring[i])any=true}
      if(ok&&any){this.diags.push(d);for(const i of cells)zone[i]=this.diags.length}})
    }
    /* (its towers of eight sides, a stone wall's (SETTLE_ART.octa; gfx/defenceart.js DefenceArt.octas: drawn there, walked through at
       its walk's height; the owner's boards, 2026-12-07, "Diagonal curtain", "Corner tower" and "End tower", Codex's sheet
       doc/concepts/structure-atlas/wall-edge-towers.png: "A diagonal wall turns east through a two-door tower. At a bluff, a
       single-door tower closes the walk"). A cut corner SETTLE_ART.octa.min half tiles deep or more (oct): at each of its ends,
       where it turns into a straight wall, one with a door onto each walk, in place of the shape's square tower there (the
       owner, of the walk ending against their sides: "still incorrect and look weird not connected"); ends: [its end along the
       wall across the top or bottom, its end along the side], each true if one stands there. A wall's end at water, rock or an
       open way (stand: end): one with a single door onto it, in place of that tower; caps: [{x, y: its half tile, dir: the
       walk's way from it}]. A gate's tower stays, and its great tower where no other is left to be it. ends: how many were
       left out in all) */
    {const O=SETTLE_ART.octa,row=Defences.styled(this.cul,'wall',DEFENCES.base.wall[this.wall])||{},stone=!!O&&(row.lv||0)>=2&&row.mat!=='stakes',lost=new Set();
      const uv=(d,q)=>[d.sx>0?q.x-d.x:d.x-1-q.x,d.sy>0?q.y-d.y:d.y-1-q.y],at=(d,q,e)=>{const [u,v]=uv(d,q);return e?Math.abs(v-d.c)<=1&&u>=-2&&u<0:Math.abs(u-d.c)<=1&&v>=-2&&v<0};
      for(const d of this.diags){d.oct=stone&&d.c>=(d.arc?X.turn.min:O.min);if(d.oct)for(const q of this.towers)if(!q.gate&&(at(d,q,0)||at(d,q,1)||d.arc&&!q.drum&&uv(d,q).every(n=>n>=-2&&n<d.c)))lost.add(q)}
      if(stone)for(const q of this.towers){if(!q.end||q.gate||lost.has(q))continue;const w=[[1,0],[-1,0],[0,1],[0,-1]].filter(([i,j])=>this.at(q.x+i,q.y+j));if(w.length===1){lost.add(q);this.caps.push({x:q.x,y:q.y,dir:w[0],q})}}
      let g=this.towers.find(q=>q.great);const moved=!!g&&lost.has(g)&&this.towers.some(q=>!q.gate&&!q.drum&&!lost.has(q));
      // (every other lost, its ring curved all round: the great one at a curve's end, not in the middle of it)
      if(g&&!moved&&lost.has(g)&&!this.diags.some(d=>at(d,g,0)||at(d,g,1))){const e=this.towers.find(q=>lost.has(q)&&!q.drum&&this.diags.some(d=>at(d,q,0)||at(d,q,1)));if(e){g.great=false;g=e;g.great=true}}
      if(g&&!moved){lost.delete(g);this.caps=this.caps.filter(c=>c.q!==g)}
      this.towers=this.towers.filter(q=>!lost.has(q));this.ends=lost.size;if(moved)this.crown();for(const c of this.caps)delete c.q;
      for(const d of this.diags)d.ends=[0,1].map(e=>d.oct&&!this.towers.some(q=>at(d,q,e)))}
    // (its outer half: beside its line first, then a corner's own)
    for(const near of [true,false])for(let i=0;i<S*S;i++){if(!ring[i]||zone[i])continue;const x=i%S,y=(i-x)/S;if(pass.has(this.tile(x,y)))continue;
      for(const [a,b] of near?[[x^1,y],[x,y^1]]:[[x^1,y^1]]){const j=b*S+a;if(a<0||b<0||a>=S||b>=S||ring[j]||this.full[j]||fore[j]||zone[j]||this.inside(a,b))continue;fore[j]=1;host[j]=i}}
    this.towers.forEach((q,n)=>{for(const [a,b] of [[q.x&~1,q.y&~1],[q.x|1,q.y&~1],[q.x&~1,q.y|1],[q.x|1,q.y|1]]){const j=b*S+a;if(a<S&&b<S&&(ring[j]||fore[j]))block[j]=n+1}})}
  // (a cut corner d's half tile (u, v), counted from its corner into the box, on a grid S a side: its index, -1 off it)
  static cell(d,u,v,S){const x=d.sx>0?d.x+u:d.x-1-u,y=d.sy>0?d.y+v:d.y-1-v;return x<0||y<0||x>=S||y>=S?-1:y*S+x}
  // (does the half tile stand in water)
  wet(x,y){const w=this.tile(x,y);return w>=0&&tiles[w]===T_WATER}
  // (the wall there: its line or its outer half)
  body(x,y){const S=this.S;return x>=0&&y>=0&&x<S&&y<S&&(!!this.ring[y*S+x]||!!this.fore[y*S+x])}
  /* (a cut corner drawn aslant, d: its band's south edge at X, px of its plan (16 a half tile), from the plan's corner: a northern
     corner's inner edge, a southern one's outer. What stands on its walk is drawn before it, battle/ringworks.js footOf) */
  static southAt(d,X){const T=TILE,u=d.sx*(X-d.x*T),c=d.c*T;if(d.arc){const R=d.sy>0?c:c+2*T,a=Math.min(R,Math.max(0,c-u));return d.y*T+d.sy*(c-Math.sqrt(R*R-a*a))}return d.sy>0?d.y*T+Math.min(c,c-u):d.y*T-(c-2*T-u)}
  /* (a corner d's wall at (u, v), px from its box's corner into the box: how far out of its outer face (less than 0: within it): cut
     straight across, or a curve (arc) about (c, c), its inner face c from it and its outer 2 half tiles more; on: is it in the wall, k px about it) */
  static turnOut(d,u,v){const T=TILE,c=d.c*T;return d.arc?u<c&&v<c?Math.hypot(c-u,c-v)-c-2*T:-1e9:(c-2*T-u-v)/Math.SQRT2}
  static turnOn(d,u,v,k=0){const T=TILE,o=MapPlan.turnOut(d,u,v);return o<=k&&o>=-(d.arc?2*T:T*Math.SQRT2)-k}
  // (the turns the towers along a curve c deep stand at, evenly between its ends: one, or two on a longer)
  static mids(c){const n=TOWN_WALL.turn.mids.filter(m=>c>=m).length;return Array.from({length:n},(_,i)=>(i+1)/(n+1)*Math.PI/2)}
  // (a curve's point at turn a, 0 at its side's end to PI/2 at its top's or bottom's, r px from its middle, on the plan)
  static turnAt(d,a,r){const T=TILE,c=d.c*T;return[d.x*T+d.sx*(c-r*Math.cos(a)),d.y*T+d.sy*(c-r*Math.sin(a))]}
  // (a tile of the map on its grid: its first half tile [x, y]; its ring's half tiles on it: [index])
  spot(w){return[2*(w%MW-this.ox),2*(Math.floor(w/MW)-this.oy)]}
  under(w){const S=this.S,[x,y]=this.spot(w),o=[];for(const [i,j] of [[0,0],[1,0],[0,1],[1,1]])if(this.at(x+i,y+j))o.push((y+j)*S+x+i);return o}
  // (is the map's tile (tx, ty) within its walls)
  holds(tx,ty){return tx>=0&&ty>=0&&tx<MW&&ty<MH&&this.side(ty*MW+tx)<0}
  // (a point of its grid on the map, px)
  px(x,y){return[this.ox*TILE+x*TILE/2,this.oy*TILE+y*TILE/2]}
}
MapPlan.kept=new WeakMap();
/* ---------- a castle's inner ward's own wall on the map (doc/CASTLE_LAYOUT_DESIGN.md §3, §6 "inner pieces", step 4; the owner,
   2026-12-07: "Ok go step 4, 5 and 6") ----------
   A planned castle's keep stands in its own ward at a back corner (world/castleplan.js CastlePlan#wardWall): the curtain is two
   of the ward's sides, this wall the other two. A plan of its own on its curtain's grid (the same half tiles: S, ox, oy), with
   what the curtain's readers read of a plan, so it is cut into pieces (world/defences.js Defences.cut, their names after i:
   it1, igS, iE, iS1), drawn (gfx/defenceart.js DefenceArt, through world/townwalls.js TownWall.art) and marked for what grows
   (TownWall.picOf) as the curtain is:
   - its line (ring) is the ward's side of its tile, its outer half (fore) the court's: its parapet toward the court;
   - from where its two walls meet, each runs till it meets the curtain's line (a step of the curtain's or a cut corner's
     too). ends: the curtain's half tiles there, where a drum of the curtain's stands (MapPlan#stand: one of its towers,
     {drum}, so its towers are spaced by them); a third drum where the two walls meet, its own: three;
   - one gate, a tile wide, in the side that faces the court (CastlePlan#wardGates), with no towers of its own;
   - no wall where a building stands in its line; in water and on rock it stands, as the curtain (never in water: dryOnly);
   - joins: the curtain's half tiles beside it, wall to its pieces' pictures.
   shut: its tiles on the map, shut with the curtain's (MapPlan shut, TownWall.of); its gate's tile is open and is no gate of
   the holding's: never shut, no road led to it, no camp before it (the siege's rules for a second ward are step 8).
   seal: its line into the curtain's own (full), once the curtain's ways are set: no ground in a fight on the ring
   (battle/ringworks.js), so its gate is the one way to its keep there too. Made with its curtain's plan, never saved.
   A line of wall within the curtain (doc/CASTLE_LINES_LEVELS_DESIGN.md §2.5, T1; was WardWall, its old name kept): a ward's,
   or a whole circuit of its own (a concentric castle's main line, the lists between it and the curtain) ---------- */
class WallLine{
  /* (plan p's: its wards' own walls, where its plan has them and any of each stands, the innermost first; []: none. A ward
     whose wall would meet its curtain on a tile a gate of the curtain stands on has none: a road's gate kept there. A wall a
     ward shares with one inside it is that one's: taken, the tiles of the walls before it) */
  static all(p){const P=p.plan,W=P&&p.wall>0?P.wardWall():null,o=[],taken=new Set(),meet=new Set();if(!W)return o;
    // (a concentric castle's main line laid first (main): its keep's ward's wall ends on it (meet), a drum of its own there; then
    // all the innermost first, as the rest)
    const L=(W.wards||[{box:P.ward,gate:W.gate}]).map((d,i)=>[d,i]);
    [...L.filter(q=>q[0].main),...L.filter(q=>!q[0].main)].forEach(([d,i])=>{const w=new WallLine(p,d.box,d.gate,taken,i?'i'+(i+1):'i',!!d.main,meet);
      if(!w.ring.some(v=>v)||w.ends.some(e=>p.gates.some(g=>e.x>>1>=g.x>>1&&e.x>>1<=g.x+g.w-1>>1&&e.y>>1>=g.y>>1&&e.y>>1<=g.y+g.h-1>>1)))return;o[i]=w;
      for(let j=0;j<w.full.length;j++)if(w.full[j]){const v=p.tile(j%p.S,(j/p.S)|0);if(v>=0)taken.add(v);if(d.main)meet.add(j)}
      for(const g of w.gates)for(let y=g.y;y<g.y+g.h;y++)for(let x=g.x;x<g.x+g.w;x++){const v=p.tile(x,y);if(v>=0)taken.add(v)}});
    const out=o.filter(Boolean),M=out.find(w=>w.main),near=(q,e,d)=>Math.abs(q.x-e.x)<d&&Math.abs(q.y-e.y)<d;
    if(M)for(const w of out)if(w!==M)for(const e of w.ends)if(M.ring[e.y*M.S+e.x]){M.towers=M.towers.filter(q=>q.drum||!near(q,e,6));if(!M.towers.some(q=>near(q,e,2)))M.towers.push({x:e.x,y:e.y,drum:true})}
    return out}
  /* (ward w's (tiles {x0, y0, x1, y1}) own wall: the rim of half tiles round it, within its curtain and off its curtain's line
     (where it meets that line, an end), on no tile taken by a wall before it; its gate, [x, y, the way out of it], a tile wide
     in it; a drum at each of its corners that stands. pre: its pieces' names' first letters. main: a concentric castle's main
     line (CastlePlan#listsWay), a tower every CASTLE_PLANS.lines towers tiles along it besides, off its gate; meet: the half tiles
     of such a line, where a ward's wall ends as on its curtain's) */
  constructor(p,w,gate,taken,pre,main,meet){const S=p.S,N=S*S,hx=x=>2*(x-p.ox),hy=y=>2*(y-p.oy),B={x0:hx(w.x0),y0:hy(w.y0),x1:hx(w.x1)+1,y1:hy(w.y1)+1},
      ST=TOWN_WALL.stand,[gx,gy,gs]=gate,ns=!(gs&1),g0=ns?hx(gx):hy(gy),[dx,dy]=CastlePlan.OUT[gs],gl=[B.y0-1,B.x1+1,B.y1+1,B.x0-1][gs];
    Object.assign(this,{of:p,t:p.t,S,ox:p.ox,oy:p.oy,cul:p.cul,wall:p.wall,seed:p.seed,pre,main:!!main,B,rim:{x0:B.x0-1,y0:B.y0-1,x1:B.x1+1,y1:B.y1+1},
      ring:new Uint8Array(N),full:new Uint8Array(N),fore:new Uint8Array(N),host:new Int32Array(N).fill(-1),block:new Uint8Array(N),zone:new Uint8Array(N),
      diags:[],caps:[],bites:[],gaps:[],pass:[],towers:[],gates:[],ends:[],joins:[],shut:[],moat:null,inside:(x,y)=>x>=B.x0&&x<=B.x1&&y>=B.y0&&y<=B.y1});
    const on=(x,y)=>x>=0&&y>=0&&x<S&&y<S,R=this.rim,rim=[],was=[],F=(x,y)=>on(x,y)&&!!this.full[y*S+x];
    for(let x=R.x0;x<=R.x1;x++)rim.push([x,R.y0],[x,R.y1]);for(let y=B.y0;y<=B.y1;y++)rim.push([R.x0,y],[R.x1,y]);
    // (no wall on its gate, nor on a building; in water and on rock it stands, as the curtain)
    for(const [x,y] of rim){if(!on(x,y))continue;if(p.was(x,y)||meet&&meet.has(y*S+x)){was.push([x,y]);continue}const v=p.tile(x,y);if(!p.inside(x,y)||v>=0&&taken.has(v))continue;
      if(ns?y===gl&&x>=g0&&x<g0+2:x===gl&&y>=g0&&y<g0+2)continue;this.full[y*S+x]=1;
      if(v>=0&&!(TOWN_WALL.dryOnly&&MapPlan.water(v))&&(passable(tiles[v])||(tiles[v]===T_WATER?ST.water:ST.rock))&&!MapPlan.built(v))this.ring[y*S+x]=1}
    // (its ends: where a wall of it runs on to its curtain's line, those it meets north or south first)
    const up=([x,y])=>F(x,y-1)||F(x,y+1);this.ends=[...was.filter(up),...was.filter(q=>!up(q)&&(F(q[0]-1,q[1])||F(q[0]+1,q[1])))].map(([x,y])=>({x,y}));
    this.gates.push({side:'NESW'[gs],line:gl,a:g0,x:ns?g0:Math.min(gl,gl+dx),y:ns?Math.min(gl,gl+dy):g0,w:2,h:2,road:false,postern:false,est:false,inner:true});
    for(const [x,y] of [[R.x0,R.y0],[R.x1,R.y0],[R.x1,R.y1],[R.x0,R.y1]])if(on(x,y)&&this.ring[y*S+x])this.towers.push({x,y,drum:true});
    if(main){const E=2*CASTLE_PLANS.lines.towers,g=this.gates[0],far=(x,y)=>x<g.x-3||x>g.x+g.w+2||y<g.y-3||y>g.y+g.h+2;
      for(const [a0,a1,y0,y1,ns] of [[R.x0,R.x1,R.y0,R.y1,true],[R.y0,R.y1,R.x0,R.x1,false]]){const n=Math.round((a1-a0)/E);
        for(let j=1;j<n;j++){const a=a0+Math.round(j*(a1-a0)/n/2)*2;for(const b of [y0,y1]){const [x,y]=ns?[a,b]:[b,a];if(on(x,y)&&this.ring[y*S+x]&&far(x,y))this.towers.push({x,y})}}}}}
  /* (its whole width, as the curtain's (MapPlan#widen): fore, each tile's half toward the court; host; block, its drum's whole
     tile; joins. Then its pieces (Defences.cut) and its tiles on the map (shut). After its curtain's own widen: none of it on
     the curtain's wall) */
  widen(){const p=this.of,S=this.S,ring=this.ring,fore=this.fore,shut=new Set();
    if(TOWN_WALL.deck)for(const near of [true,false])for(let i=0;i<S*S;i++){if(!ring[i])continue;const x=i%S,y=(i-x)/S;
      for(const [a,b] of near?[[x^1,y],[x,y^1]]:[[x^1,y^1]]){const j=b*S+a;if(a<0||b<0||a>=S||b>=S||ring[j]||this.full[j]||fore[j]||this.inside(a,b)||p.was(a,b)||p.body(a,b)||p.lines.some(o=>o!==this&&o.body(a,b))||this.gates.some(g=>a>=g.x&&a<g.x+g.w&&b>=g.y&&b<g.y+g.h))continue;fore[j]=1;this.host[j]=i}}
    if(TOWN_WALL.deck)this.towers.forEach((q,n)=>{for(const [a,b] of [[q.x&~1,q.y&~1],[q.x|1,q.y&~1],[q.x&~1,q.y|1],[q.x|1,q.y|1]]){const j=b*S+a;if(ring[j]||fore[j])this.block[j]=n+1}});
    const J=new Set();for(let i=0;i<S*S;i++){if(!ring[i]&&!fore[i])continue;const x=i%S,y=(i-x)/S,v=p.tile(x,y);if(ring[i]&&v>=0&&walkTile(v))shut.add(v);
      for(let b=y-1;b<=y+1;b++)for(let a=x-1;a<=x+1;a++)if(p.body(a,b))J.add(b*S+a)}
    // (drawn a step higher than its curtain, a step more for each line round it: a concentric castle's keep's ward over its main line)
    const B=this.B,up=1+p.lines.filter(o=>o!==this&&o.B.x0<=B.x0&&o.B.x1>=B.x1&&o.B.y0<=B.y0&&o.B.y1>=B.y1).length;
    this.joins=[...J];this.shut=[...shut];Defences.cut(this);this.def=new Defences(this,this.wall,this.cul,CASTLE_PLANS.inner.rise*up)}
  // (its line the curtain's own too: MapPlan#was, side; read by a fight on the ring)
  seal(){const F=this.of.full;for(let i=0;i<F.length;i++)if(this.full[i])F[i]=1}
  // (what a plan's readers ask of it, on its curtain's grid)
  at(x,y){const S=this.S;return x>=0&&y>=0&&x<S&&y<S&&!!this.ring[y*S+x]}
  body(x,y){const S=this.S;return x>=0&&y>=0&&x<S&&y<S&&(!!this.ring[y*S+x]||!!this.fore[y*S+x])}
  tile(x,y){return this.of.tile(x,y)}
  wet(x,y){return this.of.wet(x,y)}
  px(x,y){return this.of.px(x,y)}
  spot(w){return this.of.spot(w)}
  under(w){const S=this.S,[x,y]=this.spot(w),o=[];for(const [i,j] of [[0,0],[1,0],[0,1],[1,1]])if(this.at(x+i,y+j))o.push((y+j)*S+x+i);return o}
}
const WardWall=WallLine;
