'use strict';
/* ---------- a holding's ring in a fight on the map (doc/HOLDING_VARIANTS_DESIGN.md §6; the owner, 2026-12-06: "why separate world
   map and siege map? Why not create a separated siegemap like the world battle concept?", "i want the siege battle have the same
   world map detail not a bland look and squared") ----------
   The assault on a holding whose walls stand on the map (world/townwalls.js TownWall, world/mapplan.js MapPlan) is a fight on the
   map (battle/worldbattle.js), at the holding: its field the map's own window round the ring, its picture the map's. The ring is
   laid on the field's cells as an outpost's tower is (world/outposts.js OutpostTower.lay), a half tile of the map RingWorks#n
   cells: a stretch of wall and a tower a walk raised by the wall's level, its men drawn up on it (the field's lift), sheer on
   every face but at its stairs inside and your ladders outside; a gate's and an open way's tiles shut (built on) till broken.
   Its rules are the wall's (battle/siegeworks.js WallRules: the ram, pitch, the ladders thrown down, your engines' stones, a
   stretch brought down, the banner in the court), asked of this shape. The defenders at their posts till roused (interior.js
   insideRoused, B.holds): shooters on the walk on your side, foot behind the gates nearest you, the rest by the hall; with
   WALL_GARRISON on, the garrison's own order instead (battle/wallgarrison.js WallGarrison: tower tops, every side, over the
   gate, the gate's passage, a reserve by the stairs; refilled, falling back).
   What falls falls on the map's own picture, at once (pic: world/townwalls.js TownWall.art draws the ring by it while the fight
   lasts), and what an assault leaves is noted as ever (world/scars.js Scars). A breach not yet mended is open as the fight
   begins: the map shows it open. The one siege battle (the owner, 2026-12-10): the battle test bench storms a real holding the
   same way (battle/lab.js LabSiegeSetup; its ram and engines its own: a.arms). Your defence of a holding you are inside (the
   owner, 2026-12-17: "Defend from the walls"; world/wallstand.js WallStand) is the same fight with the sides turned (atk 1,
   a.defend its lord): the field round the ring and the lord's army, the stormers' place (you) his, the garrison your allies at
   their posts, your own shooters on the walk on his side and your foot in the court (placeYours), the ram, ladders and engines his
   (WallStand.arms). RING_FIGHT.on false, or a holding with no ring on
   the map (the tests' harness: TOWN_WALL.on false): the open field (battle/setup.js BattleSetup) ---------- */
/* RING_FIGHT, the one table. on; apron: the country kept round the ring in the fight's field (px of the map); room: and round
   your army; ladders: yours, how many (its stairs: data in world/wallstairs.js); apart: half tiles between two of them at least; over: a tower's top drawn this much over the walk (a share of the
   wall's rise over it, data/defences.js over); hold: px inside a gate its foot stand; perTile: shooters a half tile of walk;
   bar: an open way's barricade, its strength a share of a gate's; section: a stretch falls this many of the map's tiles
   together; engines: your trebuchets stand this far behind your army (px of the map); foot: a man on the walk stands in front
   of his wall's picture (px of the map past its ground line); run: a ladder's and a stair's climb, half tiles out from the face;
   dent: a stretch at this share of its strength or less stands battered (its merlons gone, cracked: the three states of a piece);
   edge: a shooter's post on the walk, this far inside its outer face (px of the map: behind the parapet, his legs covered by it,
   world/townwalls.js TownWall.art crest; the owner, 2026-12-06: "archer shooting from above"); stairW: a stair's width, cells
   of its half tile's side (3, the whole side: a body's room, battle/route.js routeSearch need, is more than one cell's, so no
   group's way went up a stair one cell wide; 1 before the garrison's defence, battle/wallgarrison.js); yard: your groups in the
   court in your defence (placeYours), the fight's px; perch: your shooters on the walk (perchStep): near: half tiles within
   which blades up on the walk send them off it; touch: half tiles within which a blade that has just struck one of them
   does (a climber at his ladder's top); clear: s the walk by their posts is free of foes before they go up again */
const RING_FIGHT={on:true,apron:36,room:30,ladders:3,apart:3,over:1,hold:40,perTile:2,bar:.5,section:2,engines:26,foot:1,run:1,dent:.5,edge:1.5,stairW:3,yard:{back:150,most:.6,gap:84},high:{reach:.08,most:3},perch:{near:3,touch:.5,clear:5,every:.5}};
/* ---------- a castle's inner wards' walls as walks (doc/FORTIFICATIONS_DESIGN.md §11.12): pure plan geometry, read by the
   fight on the ring (RingWorks) and the map's watch alike. WardWalk.of(p): for each of plan p's wards (world/mapplan.js WallLine,
   p.lines, the innermost first) {I: the ward, walk: its walk's half tiles (its line and its fore, but its drums'), drums: each
   drum's half tiles, gate: its gate (the plan's, {side, line, a, x, y, w, h}),
   z: its walk's height drawn (px of the map), zt: a drum's top's}; kept on the plan ---------- */
const WardWalk={
  of(p){if(p._wardWalk)return p._wardWalk;const S=p.S,X=RING_FIGHT;return p._wardWalk=(p.lines||[]).map(I=>{const walk=[],dr=new Map(),on=i=>I.ring[i]||I.fore[i];
    const drum=i=>I.block[i]||I.towers.findIndex(q=>q.y*S+q.x===i)+1;for(let i=0;i<S*S;i++)if(on(i)){const d=drum(i);if(d){if(!dr.has(d))dr.set(d,[]);dr.get(d).push(i)}else walk.push(i)}
    const row=I.def.wallRow({k:'wall'});return{I,walk,drums:[...dr.values()],gate:I.gates[0]||null,z:row.z,zt:Math.round(row.z+(row.over||0)*X.over)}})}};
class RingWorks extends WallRules{
  // (the holding a fight on the map is fought at the ring of: a siege's; null: none, or its walls not on the map)
  static of(e){const t=e&&(e.kind==='siege'?e.ref:e.walls);return RING_FIGHT.on&&WORLD_BATTLE.on&&t&&typeof t.walled==='function'&&t.walled()&&TownWall.of(t)?t:null}
  // (the works of the fight being fought at holding t's ring (no t: at any); null: none)
  static live(t){const w=typeof B!=='undefined'&&B&&B.works;return w instanceof RingWorks&&(!t||w.t===t)?w:null}
  /* (its fight's field: the ring whole, RING_FIGHT.apron of country round it, and the army that storms it where it stands (o: yours;
     the lord's, your defence); a half tile of the plan is whole cells; keep: its ring and apron, always in the window of its
     ground (FightGround), whoever goes out of it. The holders' start
     the holding itself: theirs when you storm, yours when you defend (a.defend: the lord; a.arms: what he brings)) */
  static fit(a,e){const t=RingWorks.of(e);if(!t)return;const o=e.walls?e.ref:P,p=TownWall.of(t).plan,X=RING_FIGHT,[x0,y0]=p.px(p.rim.x0,p.rim.y0),[x1,y1]=p.px(p.rim.x1+1,p.rim.y1+1),cx=(x0+x1)/2,cy=(y0+y1)/2;
    a.x=cx;a.y=cy;a.r=a.core=a.ring=a.fit=Math.max(Math.hypot(x1-x0,y1-y0)/2+X.apron,Math.hypot(o.x-cx,o.y-cy)+Math.max(marchOuter(o),MarchArmy.spread(o))+X.room);a.frame();a.keep=[x0-X.apron,y0-X.apron,x1+X.apron,y1+X.apron].map(v=>v*a.scale);
    const at={x:t.x,y:t.y,facing:Math.atan2(o.y-t.y,o.x-t.x)};a.ringOf=t;
    if(e.walls){a.starts[0]=at;a.defend=o;a.arms=WallStand.arms(o)}else{a.starts[1]=at;a.made=true}}
  // t: the holding; a: the fight's area (a.arms: {ram, engines} set, the battle lab's, else your camp's); T: its grid (worldbattle.js worldGrid), the ring laid on it
  constructor(t,a,T){super();const p=TownWall.of(t).plan,cs=T.cs,[ox,oy]=p.px(0,0),w=p.wall,row=p.def.wallRow({k:'wall'}),sg=mySiege(t),sc=Scars.of(t),arm=a.arms;
    Object.assign(this,{t,a,T,plan:p,cs,w,kind:w>=3?'great':w>=2?'stone':'stake',n:Math.round(TILE/2*a.scale/cs),c0:Math.round((ox-a.x0)*a.scale/cs),r0:Math.round((oy-a.y0)*a.scale/cs),ram:arm?!!arm.ram:!!G.capWith||!!sg&&sg.days>=RAM_DAYS,nEngines:arm?arm.engines|0:siegeEngines(t),seed:(t.seed||1)>>>0});
    this.L=SIEGE_WALL.lv[w]||1;this.z=row.z;this.zt=Math.round(row.z+(row.over||0)*RING_FIGHT.over);this.tw=new Map();this.atk=a.defend?1:0;this.you=a.field(a.starts[this.atk]);this.way=new Set();// (you: where the stormers stand)
    // (pic: what has fallen in this fight, as the map's picture reads a scar: every stretch and gate of it, on whatever side)
    this.pic={side:sc?sc.side:'S',gate:false,holes:0,at:[],gws:[],hurt:[],day:G.day,wear:new Map(),falls:[]};
    this.gates=p.gates.map(g=>this.gate(g)).concat(p.gaps.map(w=>this.bar(w)));
    // (with the garrison's own order, its inner wards a second ring (WardWalk.of): each ward's gate a gate, open till the curtain is broken)
    this.wards=RingWorks.wardsOf(p);for(const W of this.wards)if(W.gate){const g=this.gate(W.gate);g.ward=W;g.open=true;W.g=g;this.gates.push(g)}
    // (its lines within the curtain, outermost first (doc/CASTLE_LINES_LEVELS_DESIGN.md §2.4, T2): a concentric castle's main line,
    // then its keep's ward; any other's wards one line, as before)
    {const main=W=>W.I.main&&!W.I.ends.length,M=this.wards.filter(main);this.rows=M.length?[M,this.wards.filter(W=>!main(W))]:[this.wards]}
    this.lay();this.sections();this.setStairs();this.scarred(sc);this.setLadders();this.faces();
    this.engines=[];this.shots=[];this.mangonel=null;this.mantlets=[];this.aim=null;this.flag=null}
  get k(){return WORLD_BATTLE.sprite}
  get inset(){return this.n*this.cs*.5}
  get open(){return this.gates.some(g=>g.open&&!g.ward)}
  /* ---- what the garrison asks of a wall (battle/wallgarrison.js WallGarrison): unit, a half tile
     (field px); scale, a px of the map; grid, its foot routes; openAt, a point on open ground near p; lowAt, one off the walk
     too (a block laid by a stair's foot stands below, never on the walk: openAt takes a raised cell for open); midOf, half tile i's middle */
  get unit(){return this.n*this.cs}
  get scale(){return this.a.scale}
  get grid(){return this.T.route.foot}
  openAt(p){return this.a.openPoint(p,this.T)}
  lowAt(p){const a=this.a,T=this.T,ok=q=>a.inside(q,12)&&!T.solid[tIx(T,q.x,q.y)]&&!this.up[tIx(T,q.x,q.y)]&&!this.ramp[tIx(T,q.x,q.y)],o=this.openAt(p);if(ok(o))return o;
    for(let r=8;r<a.radius*2;r+=8)for(let k=0;k<16;k++){const q={x:o.x+Math.cos(k*Math.PI/8)*r,y:o.y+Math.sin(k*Math.PI/8)*r};if(ok(q))return q}return o}
  midOf(i){const S=this.plan.S;return this.mid(i%S,(i-i%S)/S)}
  keyAt(x,y){return this.half(x,y)}
  // (its ways up standing: the stairs and the towers' doors, each {i, x, y: its foot on the face, nx, ny: the way off it, top: its head's middle})
  climbs(){return this.stairs.concat(this.doors||[]).filter(l=>this.stands(l)).map(l=>(l.top=l.top||this.midOf(l.i),l))}
  // (a ladder's head: its places across its half tile of walk)
  headPts(l){const m=this.mid(l.hx,l.hy),h=this.unit;return[-1,0,1].map(j=>({x:m.x-l.ny*j*h/3,y:m.y+l.nx*j*h/3,i:l.i,s:this.secs[this.secOf[l.i]]||null}))}
  // (the hall's ground, by the banner's court)
  hallAt(){return this.a.field({x:this.t.x,y:this.t.y+TILE})}
  /* (the court the garrison falls back to at last: inside its inner ward's gate where it has one (world/mapplan.js WallLine), else
     by the banner in the hall's court) */
  courtAt(W){if(W)return this.courtIn(W);if(this._court)return this._court;const I=this.plan.inner,g=I&&I.gates[0],k=this.unit;let p;
    if(g){const [ox,oy]=WG_OUT[g.side],m=this.mid(g.x+.5,g.y+.5);p={x:m.x-ox*k*1.5,y:m.y-oy*k*1.5,face:Math.atan2(oy,ox)}}else{const f=this.flag||this.hallAt();p={x:f.x,y:f.y,face:Math.atan2(this.you.y-f.y,this.you.x-f.x)}}
    const o=this.openAt(p);return this._court={x:o.x,y:o.y,face:p.face}}
  // (inside ward W's gate (a concentric castle's main line's: where its men fall back to before going up onto it); none: courtAt's)
  courtIn(W){const c=this._courts||(this._courts=new Map());if(c.has(W))return c.get(W);const g=W.I.gates[0];if(!g)return this.courtAt();
    const [ox,oy]=WG_OUT[g.side],m=this.mid(g.x+.5,g.y+.5),k=this.unit,o=this.openAt({x:m.x-ox*k*1.5,y:m.y-oy*k*1.5}),r={x:o.x,y:o.y,face:Math.atan2(oy,ox)};c.set(W,r);return r}
  // (each half tile's length of the wall: walk and tower tops joined side by side, a gate's leaves or a fallen stretch between two; 0: neither)
  lengths(){return RingWorks.joined(this.K,this.plan.S)}
  static joined(K,S){const P=new Int32Array(S*S),st=[];let n=0;
    for(let i=0;i<S*S;i++){if(P[i]||K[i]!==1&&K[i]!==2)continue;P[i]=++n;st.push(i);
      while(st.length){const j=st.pop(),x=j%S;for(const o of [x<S-1?j+1:-1,x>0?j-1:-1,j+S,j-S])if(o>=0&&o<S*S&&!P[o]&&(K[o]===1||K[o]===2)){P[o]=n;st.push(o)}}}
    return P}
  // (half tile i's ward (WardWalk.of's), or null: the curtain's)
  wardOf(i){const n=this.wd&&this.wd[i];return n?this.wards[n-1]:null}
  blk(i){const W=this.wardOf(i);return W?W.I.block[i]:this.plan.block[i]}
  // (a half tile's cells: f(cell index); its middle, field px; the half tile at a field point, its index on the plan (-1: off it))
  cells(hx,hy,f){const {n,T}=this,c0=this.c0-(T.ox|0)/T.cs,r0=this.r0-(T.oy|0)/T.cs;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const c=c0+hx*n+i,r=r0+hy*n+j;if(c>=0&&r>=0&&c<T.C&&r<T.R)f(r*T.C+c)}}
  mid(hx,hy){const k=this.n*this.cs;return{x:this.c0*this.cs+(hx+.5)*k,y:this.r0*this.cs+(hy+.5)*k}}
  half(x,y){const S=this.plan.S,k=this.n*this.cs,hx=Math.floor((x-this.c0*this.cs)/k),hy=Math.floor((y-this.r0*this.cs)/k);return hx<0||hy<0||hx>=S||hy>=S?-1:hy*S+hx}
  /* (a gate: its half tiles on the ring's line, its strength, and its face: the middle of its outer side (x, y), the way out (nx,
     ny), half its width along the wall. An open way: its tile's, barred) */
  gate(g){const p=this.plan,S=p.S,tiles=RingWorks.gateTiles(p,g),len=tiles.length,k=this.n*this.cs,[nx,ny]={N:[0,-1],S:[0,1],W:[-1,0],E:[1,0]}[g.side];let mx=0,my=0;
    for(const i of tiles){const m=this.mid(i%S,(i-i%S)/S);mx+=m.x/len;my+=m.y/len}
    // (holes: its pitch holes, the pitch at it worse (SIEGE_FIGHT.pitch.holes))
    const hp=SIEGE_WALL.hp[this.w]||SIEGE_WALL.hp[1],D=p.def,pc=D.at(g.x,g.y),holes=!!(pc&&D.row(pc).holes);return{of:g,side:g.side,tiles,hp,hp0:hp,open:false,x:mx+nx*k/2,y:my+ny*k/2,nx,ny,half:len*k/2,holes}}
  bar(w){const p=this.plan,[x,y]=p.spot(w),tiles=RingWorks.barTiles(p,w),k=this.n*this.cs,m=this.mid(x+.5,y+.5),t=this.a.field(this.t),dx=m.x-t.x,dy=m.y-t.y,ns=Math.abs(dy)>=Math.abs(dx),nx=ns?0:Math.sign(dx)||1,ny=ns?Math.sign(dy)||1:0;
    const hp=Math.round((SIEGE_WALL.hp[this.w]||SIEGE_WALL.hp[1])*RING_FIGHT.bar);return{bar:true,w,side:ns?(ny>0?'S':'N'):nx>0?'E':'W',tiles,hp,hp0:hp,open:false,x:m.x+nx*k,y:m.y+ny*k,nx,ny,half:k}}
  static gateTiles(p,g){const n=g.side==='N'||g.side==='S'?g.w:g.h;return Array.from({length:n},(_,i)=>{const [x,y]=p.row(g,g.a+i,0);return y*p.S+x})}
  static barTiles(p,w){const S=p.S,[x,y]=p.spot(w),o=[];for(const [i,j] of [[0,0],[1,0],[0,1],[1,1]])if(x+i<S&&y+j<S&&p.full[(y+j)*S+x+i])o.push((y+j)*S+x+i);return o}
  /* laid on the cells: K, each half tile's part (1 a stretch's walk, 2 a tower's top, 3 a gate or a barred way, shut; 4 its line
     where no wall stands, water, rock or a building in it (world/mapplan.js lay): no way on the map, so none here; 0 none, or
     fallen); up, the cells raised; no, those of 4; g0, the ground's own levels under it. A walk L levels over the ground it
     stands on, open, its men drawn up by the wall's height (z; a tower's own, towerAt). The walk is its wall's whole width,
     its line and its outer half (world/mapplan.js MapPlan#widen fore: a deck two half tiles deep, its shooters at the parapet
     and a way past behind them; the owner's board, 2026-12-06: "Passing lane", "Defender positions"), a tower's top its whole
     tile of the map (block) */
  lay(){const T=this.T,p=this.plan,S=p.S,N=T.C*T.R,{K,oct,on,wd}=RingWorks.parts(p,this.wards,this.gates.filter(g=>!g.open).flatMap(g=>g.tiles)),U=this.up=new Uint8Array(N),Z=this.no=new Uint8Array(N);T.lift=T.lift||new Uint8Array(N);this.g0=T.lvl.slice();Object.assign(this,{K,oct,wd});
    for(let i=0;i<S*S;i++){const k=K[i],hx=i%S,hy=(i-hx)/S;if(!k)continue;if(k===3){this.cells(hx,hy,c=>{T.built[c]=1});continue}if(k===4){this.cells(hx,hy,c=>{Z[c]=1});continue}
      let g=0;if(on.has(i))for(const j of on.get(i))this.cells(j%S,(j-j%S)/S,c=>{g=Math.max(g,this.g0[c])});else this.cells(hx,hy,c=>{g=Math.max(g,T.lvl[c])});this.cells(hx,hy,c=>{U[c]=1;T.built[c]=0;T.kind[c]=TKIND.open;T.road[c]=0;T.lvl[c]=g+this.L;T.lift[c]=k===2?this.towerAt(i).z:wd[i]?this.wards[wd[i]-1].z:this.z})}
    // (its moat (world/mapplan.js MapPlan#ditch): water waded slowly (a ford's: the field's deep water is no way at all, and a
    // breach behind it would be none), its fill (the strip it joins a river or lake by) the same, a ladder's foot in it only where there is no dry ground before the wall;
    // a dry ditch's earth (a hillfort's, TOWN_WALL.ditch) crossed as a marsh is, slow, its foot dry ground for a ladder)
    if(p.moat)for(const w of p.moat.water.concat(p.moat.fill)){const [x,y]=p.spot(w),k=p.moat.dry?TKIND.marsh:TKIND.ford;for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]])this.cells(x+a,y+b,c=>{if(!U[c]){T.kind[c]=k;T.built[c]=0;T.road[c]=0;if(T.wet)T.wet[c]=p.moat.dry?0:1}})}}
  // (the plan's half of it, no fight needed (world/scars.js Scars.storm asks too): shut, the half tiles of its shut gates)
  static parts(p,wards,shut){const S=p.S,K=new Uint8Array(S*S);
    for(let i=0;i<S*S;i++)if(p.ring[i]||p.fore[i])K[i]=1;else if(p.full[i])K[i]=4;
    // (a tower of eight sides on the walk (gfx/defenceart.js DefenceArt.octas): its whole floor the walk's, at the height of the walk
    // through it (on: the half tiles of its walk under it, by which its others are raised); oct: its half tiles)
    const oc=new Uint8Array(S*S),on=new Map();for(const o of p.octs||(p.octs=DefenceArt.octas(p))){const own=[];
      for(let hy=Math.floor((o.y-o.a)/16);hy*16<o.y+o.a;hy++)for(let hx=Math.floor((o.x-o.a)/16);hx*16<o.x+o.a;hx++){const i=hy*S+hx;if(hx>=0&&hy>=0&&hx<S&&hy<S&&DefenceArt.inOcta(o,hx*16+8,hy*16+8)){oc[i]=1;own.push(i)}}
      const w=own.filter(i=>K[i]===1);if(w.length)for(const i of own)if(!K[i]){K[i]=1;on.set(i,w)}}
    // (a tower's top: but south of an east or west gate, where none is drawn: the walk's own height there (the owner's west gate
    // at Ashford, 2026-12-07: its men stood a tower's height over a bare wall))
    const top=q=>!Defences.gateEnd(p,q);for(const q of p.towers)if(K[q.y*S+q.x]&&top(q))K[q.y*S+q.x]=2;for(let i=0;i<S*S;i++)if(K[i]===1&&p.block[i]&&top(p.towers[p.block[i]-1]))K[i]=2;for(const i of shut)K[i]=3;
    // (its inner wards' walls (WardWalk.of): each one's walk K 1, its drums' tops K 2; wd, each half tile's ward (1 on), 0 the curtain's)
    const wd=new Uint8Array(S*S);wards.forEach((W,n)=>{for(const i of W.walk){K[i]=1;wd[i]=n+1}for(const d of W.drums)for(const i of d){K[i]=2;wd[i]=n+1}});
    return{K,oct:oc,on,wd}}
  // (is half tile (hx, hy) in its moat's water or fill, or a moated one's in the world's water by it, a river's ford (all of it
  // water since 2026-12-10, TownWall.moats: Ashford's ladders went to its river before its moat))
  wet(hx,hy){const m=this.plan.moat,v=this.plan.tile(hx,hy);return!!m&&(!m.dry&&(m.water.includes(v)||m.fill.includes(v))||tiles[v]===T_WATER||tiles[v]===T_FORD)}
  /* (the tower at half tile i: z, how high a man on it is drawn up: its own top's, its type's rise with it (data/defences.js up);
     out: how far its picture stands before its tile (px of the map); roof: a roofed one, which he passes through at the walk's
     height, unseen. He stood at one height on every tower, and behind the picture of any that stands out of its wall) */
  towerAt(i){let v=this.tw.get(i);if(!v){const W=this.wardOf(i),p=W?W.I:this.plan,S=this.plan.S,D=p.def,q=p.block[i]?p.towers[p.block[i]-1]:{x:i%S,y:(i-i%S)/S},r=D.row(D.at(q.x,q.y))||{};v={roof:!!r.roof,out:(r.out||0)/2,z:r.roof?W?W.z:this.z:Math.round((W?W.zt:this.zt)+(r.up||0)*RING_FIGHT.over)};this.tw.set(i,v)}return v}
  /* (its stretches, each falling whole to your engines: the map's tiles its walk stands on (a tile of the map two half tiles a
     side: what falls is noted and drawn by them, world/scars.js Scars), round the ring in turn, RING_FIGHT.section of them
     together at most, none across a tower or a gate. Each {w: its map tiles, tiles: its half tiles, hp, hp0, down, x, y: its
     middle, nx, ny: the way out, side}; secOf: each half tile's. A tower does not fall: top, its top for a shot's cover only) */
  sections(){const S=this.plan.S,E=SIEGE_ENGINE,h=E.hp[Math.min(3,this.w)]||E.hp[1],D=[[1,0],[0,1],[-1,0],[0,-1]];
    this.secOf=new Int16Array(S*S).fill(-1);this.top={tower:false,down:false};
    this.secs=RingWorks.stretches(this.plan,this).map(({w,tiles,q,side,ward},n)=>{let x=0,y=0;for(const i of tiles){const m=this.mid(i%S,(i-i%S)/S);x+=m.x/tiles.length;y+=m.y/tiles.length;this.secOf[i]=n}
      return{w,tiles,hp:h,hp0:h,tower:false,down:false,x,y,nx:D[q][0],ny:D[q][1],side,ward}})}
  // (the same stretches off plan p and its parts (parts), no fight needed: {w, tiles, q (0 east, 1 south, 2 west, 3 north: the way out), side, ward})
  static stretches(p,{K,wd,wards}){const S=p.S,X=RING_FIGHT,R=p.rim,mx=(R.x0+R.x1+1)/2,my=(R.y0+R.y1+1)/2,D=[[1,0],[0,1],[-1,0],[0,-1]],out=[];
    // (the curtain's, then each inner ward's (ward: its WardWalk; its way out away from the ward's court, off its own wall))
    for(const [n,W] of [[0,null],...wards.map((W,j)=>[j+1,W])]){const by=new Map(),I=W&&W.I,cx=I?(I.B.x0+I.B.x1+1)/2:mx,cy=I?(I.B.y0+I.B.y1+1)/2:my;
      const outOf=I?(a,b)=>a>=0&&b>=0&&a<S&&b<S&&!I.inside(a,b)&&!I.full[b*S+a]&&!I.fore[b*S+a]:(a,b)=>!p.inside(a,b)&&!p.was(a,b);
      for(let i=0;i<S*S;i++)if(K[i]===1&&wd[i]===n){const hx=i%S,w=p.tile(hx,(i-hx)/S);if(!by.has(w))by.set(w,[]);by.get(w).push(i)}
      const ang=w=>{const [x,y]=p.spot(w);return Math.atan2(y+1-cy,x+1-cx)},near=(a,b)=>Math.abs(a%MW-b%MW)<=1&&Math.abs(Math.floor(a/MW)-Math.floor(b/MW))<=1,ws=[...by.keys()].sort((a,b)=>ang(a)-ang(b));
      const add=w=>{const tiles=w.flatMap(q=>by.get(q)),n=[0,0,0,0];
        for(const i of tiles){const hx=i%S,hy=(i-hx)/S;for(let q=0;q<4;q++)if(outOf(hx+D[q][0],hy+D[q][1]))n[q]++}
        const q=n.indexOf(Math.max(...n));out.push({w,tiles,q,side:'ESWN'[q],ward:W})};
      let run=[];for(const w of ws){if(run.length&&(run.length>=X.section||!near(run[run.length-1],w))){add(run);run=[]}run.push(w)}if(run.length)add(run)}
    return out}
  static wardsOf(p){return WALL_GARRISON.on&&WALL_GARRISON.ward.on?WardWalk.of(p):[]}
  // (its curtain's stretches as a fight begins with every gate shut)
  static curtain(p){const wards=RingWorks.wardsOf(p),shut=[...p.gates.flatMap(g=>RingWorks.gateTiles(p,g)),...p.gaps.flatMap(w=>RingWorks.barTiles(p,w))];
    return RingWorks.stretches(p,{...RingWorks.parts(p,wards,shut),wards}).filter(s=>!s.ward)}
  // (a half tile's side q (0 east, 1 south, 2 west, 3 north): the half tile past it; its middle cell's edge there, a way up or down)
  past(hx,hy,q){return[hx+[1,0,-1,0][q],hy+[0,1,0,-1][q]]}
  edge(hx,hy,q,j=this.n>>1){const n=this.n,c=this.c0+hx*n+(q===0?n-1:q===2?0:j),r=this.r0+hy*n+(q===1?n-1:q===3?0:j);return this.edgeKey(c,r,q)}
  // (a cell's edge by its place on the whole field, wherever the window's corner is)
  edgeKey(c,r,q){return(r*65536+c)*4+q}
  /* (the window moved (FightGround take: o, w, the old and the new): its own cells after it) */
  moved(o,w){const N=w.C*w.R,g=this.T.lvl.slice();for(const k of ['up','no','ramp'])this[k]=FightGround.copy(this[k],o,new Uint8Array(N),w);this.g0=FightGround.copy(this.g0,o,g,w)}
  // (a stair's way up: its side's middle cell's edge; RING_FIGHT.stairW cells of it, about the middle)
  wide(w){const S=this.plan.S,n=this.n,k=Math.min(n,RING_FIGHT.stairW||1),a=(n>>1)-(k>>1);for(let j=a;j<a+k;j++)this.way.add(this.edge(w.hx,w.hy,w.q,j))}
  // (ground a man can stand on: a half tile clear of the ring, of buildings, rock and deep water)
  ground(hx,hy){const p=this.plan,T=this.T;if(hx<0||hy<0||hx>=p.S||hy>=p.S||p.full[hy*p.S+hx]||p.fore[hy*p.S+hx])return false;let ok=true;this.cells(hx,hy,c=>{if(T.built[c]||T.kind[c]===TKIND.rock||T.kind[c]===TKIND.deep)ok=false});return ok}
  // (a way up half tile i's side q: its foot on the wall's face there (x, y), the way off it (nx, ny), its edge)
  climb(i,q){const S=this.plan.S,hx=i%S,hy=(i-hx)/S,m=this.mid(hx,hy),k=this.n*this.cs,nx=[1,0,-1,0][q],ny=[0,1,0,-1][q];return{i,hx,hy,q,x:m.x+nx*k/2,y:m.y+ny*k/2,nx,ny,e:this.edge(hx,hy,q)}}
  /* (its stairs: the flights its picture stands (world/wallstairs.js WallStairs), those on clear ground: each a way up from its
     foot (x, y; nx, ny: off it) to its head's half tile i, its cells a ramp (ramp: each cell's flight, 1 on) sheer but at its foot and
     its head; f: the flight, g: its first cells' side toward its foot) */
  setStairs(){const T=this.T,S=this.plan.S;this.stairs=[];this.ramp=new Uint8Array(T.C*T.R);
    for(const f of WallStairs.of(this.plan).flights){if(!f.wall.every(i=>this.K[i]===1)||!f.cells.every(([x,y])=>this.ground(x,y)))continue;const W=f.I&&this.wards.find(W=>W.I===f.I);if(f.I&&!W)continue;
      const l=this.climb(f.i,f.q),p=this.a.field(f.spot(0)),q=WALL_DIRS.findIndex(d=>d[0]===-f.u[0]&&d[1]===-f.u[1]);Object.assign(l,{x:p.x,y:p.y,nx:-f.u[0],ny:-f.u[1],f,g:q,ward:W||undefined});this.stairs.push(l);this.wide(l);
      const n=f.cells.length,k=this.stairs.length;f.cells.forEach(([hx,hy],j)=>this.cells(hx,hy,c=>{this.ramp[c]=k;T.road[c]=0;T.lvl[c]=this.g0[c]+Math.round(this.L*Math.min(1,(j+1)/(n-f.land)))}))}}
  // (a flight standing: all the wall it leans on up; the one man u is on, or null)
  stands(l){return !!this.K[l.i]&&(!l.f||l.f.wall.every(i=>this.K[i]===1))}
  flightAt(u){const k=this.ramp[tIx(this.T,u.x,u.y)],l=k&&this.stairs[k-1];return l&&this.stands(l)?l.f:null}
  /* (your ladders, RING_FIGHT.ladders of them: against the stretches nearest your army, on a half tile with open country before it,
     RING_FIGHT.apart half tiles between two at least, none against a tower of eight sides (oct); a moat's water only where there is no dry ground before the wall (wet: its
     men wade to it). Each a way up (climb) and {up, look, raise, tilt}) */
  setLadders(){const p=this.plan,S=p.S,X=RING_FIGHT,can=[];this.lad=[];
    for(let i=0;i<S*S;i++){if(this.K[i]!==1||this.oct[i])continue;const hx=i%S,hy=(i-hx)/S;for(let q=0;q<4;q++){const [x,y]=this.past(hx,hy,q);if(p.inside(x,y)||!this.ground(x,y))continue;const c=this.ladAt(i,q);if(c)can.push({...c,wet:this.wet(x,y)});break}}
    // (on dry ground first; against a straight stretch first: a ladder stands square to its wall, and a corner drawn aslant has no square face)
    can.sort((a,b)=>(a.wet?1:0)-(b.wet?1:0)||(p.zone[a.i]?1:0)-(p.zone[b.i]?1:0)||Math.hypot(a.x-this.you.x,a.y-this.you.y)-Math.hypot(b.x-this.you.x,b.y-this.you.y));
    const far=(c,L,n)=>!L.some(l=>Math.abs(l.hx-c.hx)+Math.abs(l.hy-c.hy)<n),put=c=>{this.lad.push({...c,up:!this.atk,look:0,raise:0,tilt:0});if(!this.atk)this.way.add(c.e);return this.lad[this.lad.length-1]},F=SIEGE_FRONTS,fronts=F.on&&!this.atk&&!this.a.arms;
    /* (fronts, battle/siegefronts.js: the second ladder a flank of its own, F.flank half tiles or more from the first, where the wall
       has room, across the gate from it for choice; then one beside each army of yours camped F.flank or more from them all, that it storms from its own side) */
    if(fronts&&can.length&&X.ladders>1){const a=put(can[0]),g=this.gateBy(this.you,true)||this.gateBy(this.you),side=c=>g?Math.sign((c.x-g.x)*g.ny-(c.y-g.y)*g.nx):0,ok=c=>!c.wet&&!p.zone[c.i]&&far(c,[a],F.flank),b=can.find(c=>ok(c)&&side(c)!==side(a))||can.find(ok);if(b)put(b).flank=true}// (across the gate from the first, where it can stand there)
    for(const c of can){if(this.lad.length>=X.ladders)break;if(!far(c,this.lad,X.apart))continue;put(c)}
    if(fronts)for(const o of (G.enc?.allies||[]).map(f=>f.src).filter(o=>o&&cparties().includes(o))){const q=this.a.field(o),d=c=>Math.hypot(c.x-q.x,c.y-q.y),c=can.filter(c=>!c.wet&&far(c,this.lad,F.flank)).sort((a,b)=>d(a)-d(b))[0];if(c&&d(c)<Math.hypot(this.you.x-c.x,this.you.y-c.y))put(c).army=true}// (a lord's who storms a holding you defend: carried up and raised, SIEGE_FIGHT.ladder raise, not standing from the first)
    // (no ladder can stand against the wall anywhere (all of it sheer over its foot): the line is taken by its gate, so the ram is brought)
    if(!this.lad.length&&this.sheer)this.ram=true}
  /* (a ladder against half tile i's side q, its rise kept (rise), or null where the land under its wall stands SIEGE_FIGHT.ladder.sheer
     levels or more over its foot (doc/CASTLE_LINES_LEVELS_DESIGN.md §3.4: a wall on a revetment); sheer: one was refused) */
  ladAt(i,q){const l=this.climb(i,q),r=l.rise=this.rise(l);if(r<SIEGE_FIGHT.ladder.sheer)return l;this.sheer=true;return null}
  // (the levels of land under a way up's wall over those at its foot: the highest under the wall less the lowest under its foot)
  rise(l){const [x,y]=this.past(l.hx,l.hy,l.q);let a=0,b=9;this.cells(l.hx,l.hy,c=>{a=Math.max(a,this.g0[c])});this.cells(x,y,c=>{b=Math.min(b,this.g0[c])});return Math.max(0,a-b)}
  /* (its faces: every side of a raised cell that is not another raised cell's is sheer, both ways (the field's wall bits: 0 east,
     1 south, 2 west, 3 north), but at a way up (way: stairs, ladders standing); and every side of its line where no wall stands
     (no) that is open ground's) */
  faces(){const T=this.T,C=T.C,R=T.R,U=this.up,Z=this.no,D=[1,C,-1,-C],oc=(T.ox|0)/T.cs,or=(T.oy|0)/T.cs;
    for(let i=0;i<C*R;i++){if(Z[i]){const c=i%C,r=(i-c)/C;for(let q=0;q<4;q++){if(q===0&&c>=C-1||q===2&&c<1||q===1&&r>=R-1||q===3&&r<1)continue;const j=i+D[q];if(!Z[j]&&!U[j]){T.wall[i]|=1<<q;T.wall[j]|=1<<(q+2&3)}}continue}if(!U[i])continue;const c=i%C,r=(i-c)/C;for(let q=0;q<4;q++){if(q===0&&c>=C-1||q===2&&c<1||q===1&&r>=R-1||q===3&&r<1)continue;const j=i+D[q];if(U[j])continue;
      if(this.way.has(this.edgeKey(c+oc,r+or,q))){T.wall[i]&=~(1<<q);T.wall[j]&=~(1<<(q+2&3))}else{T.wall[i]|=1<<q;T.wall[j]|=1<<(q+2&3)}}}
    // (and a flight's sides, but at its foot)
    const M=this.ramp;for(let i=0;i<C*R;i++){const k=M[i];if(!k||U[i]||!this.stands(this.stairs[k-1]))continue;const c=i%C,r=(i-c)/C,l=this.stairs[k-1],[fx,fy]=l.f.cells[0],[hx,hy]=[Math.floor((c+oc-this.c0)/this.n),Math.floor((r+or-this.r0)/this.n)];
      for(let q=0;q<4;q++){if(q===0&&c>=C-1||q===2&&c<1||q===1&&r>=R-1||q===3&&r<1)continue;const j=i+D[q];if(M[j]===k||U[j]||q===l.g&&hx===fx&&hy===fy)continue;T.wall[i]|=1<<q;T.wall[j]|=1<<(q+2&3)}}}
  // (the gate nearest a point, field px; those standing only: shut)
  gateBy(p,shut){let best=null,bd=Infinity;for(const g of this.gates){if(shut&&g.open)continue;const d=Math.hypot(g.x-p.x,g.y-p.y);if(d<bd){bd=d;best=g}}return best}
  /* ---- what the rules ask of its shape (WallRules) */
  ladSec(l){return this.secs[this.secOf[l.i]]||null}
  /* (shooting down (doc/CASTLE_LINES_LEVELS_DESIGN.md §3.4): a shooter's reach × 1+RING_FIGHT.high.reach for each level he stands
     over his target, most levels at most; the walk counts its wall's levels over the land (lay). On top of his own ground's (terrain.js HILL.range)) */
  down(u,t){const H=RING_FIGHT.high,T=this.T,n=T.lvl[tIx(T,u.x,u.y)]-T.lvl[tIx(T,t.x,t.y)];return n>0?1+H.reach*Math.min(n,H.most):1}
  high(x,y){return !!this.up[tIx(this.T,x,y)]}
  // (is u up on its walk or a tower's top: the 3D view stands him where his feet are, clear of its parapet: gfx/world3d.js walked)
  walked(u){const i=this.half(u.x,u.y),k=i<0?0:this.K[i];return (k===1||k===2)&&!!u.lifted}
  secOn(x,y){const i=this.half(x,y);if(i<0)return null;const s=this.secOf[i];return s>=0?this.secs[s]:this.K[i]===2?this.top:null}
  secOff(s){return Math.hypot(s.x-this.you.x,s.y-this.you.y)}
  secPoint(s){const S=this.plan.S,i=s.tiles[Math.floor(Math.random()*s.tiles.length)],hx=i%S,m=this.mid(hx,(i-hx)/S),k=this.n*this.cs;return{x:m.x+(Math.random()-.5)*k,y:m.y+(Math.random()-.5)*k,nx:s.nx,ny:s.ny}}
  // (a ladder's edge sheer (thrown down) or a way up again; the ground changed, the field's ways made again: its area's, none past its ring)
  ladderFace(l,shut){if(shut)this.way.delete(l.e);else this.way.add(l.e);this.faces();this.reroute()}
  reroute(){this.a.routes(this.T);this.T.index()}
  // (what its attacker's captains ask, commander.js siege: is a point inside the ring; the foot of each breach, d px out; the gate the ram works: the nearest shut to your army)
  within(p){const i=this.half(p.x,p.y),S=this.plan.S;return i>=0&&!this.plan.full[i]&&this.plan.inside(i%S,(i-i%S)/S)}
  gapsOut(d){return this.secs.filter(s=>s.down).map(s=>({x:s.x+s.nx*d,y:s.y+s.ny*d}))}
  ramPoint(g=this.ramGate()){return super.ramPoint(g)}
  // (the gate the ram works: the next line's shut once a way through the line before it is made (an inner ward's), else the nearest shut to your army)
  /* (doc/CASTLE_LINES_LEVELS_DESIGN.md §2.4, T2, a concentric castle's only: its outer line's walk open to a shot from inside it
     (its back has only a low rail); the ram at its main line's gate, in the lists, at WALL_GARRISON.lines.ram; your engines on the
     outermost line still standing, the curtain's stretches, then the main line's, then the keep's ward's) */
  lined(){return !!this.rows&&this.rows.length>1}
  bare(s,by){return this.lined()&&!s.ward&&WallRules.out(s,by)<0}
  ramMul(g){return (this.lined()&&g.ward&&g.ward.I.main?WALL_GARRISON.lines.ram:1)*(this.atk?WALL_STAND.ram:1)}
  // (a gate you defend (world/wallstand.js WALL_STAND): his ram slower, and no more than its crew counted at it)
  ramMen(n){return this.atk?Math.min(n,WALL_STAND.crew):n}
  // (the banner of a holding you defend: his men hold it WALL_STAND.banner times as long to take it, time for you to come to it)
  // (whose banner flies in the court: its holder's; taken, who took it)
  flagRealm(){return this.flag.taken?(this.atk?forceRealm(this.a.defend):'player'):this.t.owner}
  flagHold(){return SIEGE_FIGHT.flag.hold*(this.atk?WALL_STAND.banner:1)}
  // (a defence gone still: no blow struck in WALL_STAND.lull s, no ram at work on a gate, none of his up on the walk or over the wall)
  stalled(){const X=WALL_STAND,A=this.atk;return !!A&&B.t-(B.lastHit||0)>X.lull&&!this.gates.some(g=>!g.open&&B.t-(g.ramT??-99)<X.lull)&&!B.units.some(u=>u.team===A&&u.hp>0&&!u.left&&!u.rout&&(this.high(u.x,u.y)||this.within(u)))}
  mark(){if(!this.lined())return super.mark();if(this.aim&&!this.aim.down)return this.aim;const n=this.linesDown(),L=n?this.rows[Math.min(n,this.rows.length)-1]:null;
    return this.weakest(this.secs.filter(s=>!s.down&&(L?L.includes(s.ward):!s.ward)))}
  // (a ward's stage, battle/siegefronts.js SiegeFronts#line: that ward's gate while shut)
  ramGate(){const F=B&&B.fronts,fg=F&&F.w===this&&F.line?F.L[0].g:null;if(fg&&!fg.open)return fg;const n=this.linesDown(),R=n?this.rows[Math.min(n,this.rows.length)-1]:null,wg=R&&R.map(W=>W.g).find(g=>g&&!g.open);return wg||this.gateBy(this.you,true)||this.gateBy(this.you)}
  broken(){return this.open||this.secs.some(s=>s.down&&!s.ward)}
  /* (the banner in an inner ward (the owner, 2026-12-29: "Go for the inner-ward stage"): flagIn(W): it stands in ward W's
     court. flagBy(u): a stormer counts at it only on the ground inside every ward it stands in that has a gate: not from
     outside its wall, nor from that wall's walk; the holders anywhere by it) */
  flagIn(W){const f=this.flag,S=this.plan.S,h=f?this.half(f.x,f.y):-1;return h>=0&&W.I.inside(h%S,(h-h%S)/S)}
  flagBy(u){if(u.team!==this.atk)return true;const H=this._fw||(this._fw=this.wards.filter(W=>W.g&&this.flagIn(W)));if(!H.length)return true;
    const i=this.half(u.x,u.y),S=this.plan.S;return i>=0&&!this.high(u.x,u.y)&&H.every(W=>W.I.inside(i%S,(i-i%S)/S))}
  // (how many of its lines are broken, the curtain first (rows): a stretch of one down, or its gate rammed open)
  linesDown(){if(!this.broken())return 0;let n=1;for(const R of this.rows){if(!R.some(W=>W.g&&W.g.open&&W.g.hp<=0||this.secs.some(s=>s.down&&s.ward===W)))break;n++}return n}
  /* (where a group of yours inside the curtain goes (commander.js siege) while an inner ward's gate is shut with the banner
     behind it: its ram's place, or the foot of one of its ladders standing, in turn by i; null: no such ward) */
  wayIn(i){const f=this.flag,S=this.plan.S,h=f&&this.half(f.x,f.y),g=f&&!f.taken&&h>=0?this.gates.find(g=>g.ward&&!g.open&&g.ward.I.inside(h%S,(h-h%S)/S)):null;if(!g)return null;
    const ps=[...(this.ram?[this.ramPoint(g)]:[]),...this.lad.filter(l=>l.ward===g.ward&&l.up).map(l=>this.ladFoot(l,SIEGE_AI.foot*this.k))];return ps.length?ps[i%ps.length]:this.ramPoint(g)}
  /* (a way through the curtain made: WALL_GARRISON.ward.ladders of yours against each inner ward's wall (L: those of the next line
     only, a concentric castle's), from its outer court, the nearest your army first, RING_FIGHT.apart half tiles apart; its ways made again) */
  wardLadders(L=this.wards){const p=this.plan,S=p.S,X=RING_FIGHT,n=WALL_GARRISON.ward.ladders,m=B.units.filter(u=>u.team===this.atk&&u.hp>0&&!u.left),c=m.length?centroid(m):this.you;let any=false;
    for(const W of L){const can=[];for(let i=0;i<S*S;i++){if(this.K[i]!==1||this.wd[i]!==this.wards.indexOf(W)+1)continue;const hx=i%S,hy=(i-hx)/S;
        for(let q=0;q<4;q++){const [x,y]=this.past(hx,hy,q);if(x<0||y<0||x>=S||y>=S||W.I.inside(x,y)||this.K[y*S+x]||!p.inside(x,y)||!this.ground(x,y))continue;const l=this.ladAt(i,q);if(l)can.push(l);break}}
      if(!can.length&&this.sheer&&!this.ramLost)this.ram=true;// (none against its wall: its gate is the way in, as the curtain's (setLadders))
      can.sort((a,b)=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y));const put=[];
      for(const l of can){if(put.length>=n)break;if(put.some(o=>Math.abs(o.hx-l.hx)+Math.abs(o.hy-l.hy)<X.apart))continue;put.push(l);this.lad.push({...l,up:true,look:0,raise:0,tilt:0,ward:W});this.way.add(l.e);any=true}}
    if(any){this.faces();this.reroute()}}
  // (an inner ward's gate shut: its leaves across its way, as a curtain's gate; its ways made again)
  shut(g){const T=this.T,S=this.plan.S;g.open=false;g.hp=g.hp0;for(const i of g.tiles){this.K[i]=3;this.cells(i%S,(i-i%S)/S,c=>{T.built[c]=1})}this.reroute()}
  // (inside a way in f (a gate, a fallen stretch): where the defenders' foot stand to hold it, facing out)
  hold(f){const d=RING_FIGHT.hold+this.n*this.cs;return{...this.a.openPoint({x:f.x-f.nx*d,y:f.y-f.ny*d},this.T),face:Math.atan2(f.ny,f.nx)}}
  /* (a stretch down: its cells the ground's own again, a rubble slope of SIEGE_ENGINE.rubble levels (none for a palisade's one),
     no one drawn up on them, their faces gone, sheer to the walk still standing beside it; on the fight's picture) */
  drop(s){const T=this.T,C=T.C,S=this.plan.S,rub=Math.min(SIEGE_ENGINE.rubble,Math.max(0,this.L-1)),D=[1,C,-1,-C];s.down=true;s.hp=0;
    for(const i of s.tiles){this.K[i]=0;const hx=i%S;this.cells(hx,(i-hx)/S,c=>{this.up[c]=0;T.lift[c]=0;T.lvl[c]=this.g0[c]+rub;T.wall[c]=0;for(let q=0;q<4;q++){const j=c+D[q];if(j>=0&&j<C*T.R)T.wall[j]&=~(1<<(q+2&3))}})}
    // (a flight that leaned on it down with it, its ground open again)
    this.stairs?.forEach((l,k)=>{if(l.down||this.stands(l))return;l.down=true;for(const [hx,hy] of l.f.cells)this.cells(hx,hy,c=>{if(this.ramp[c]!==k+1)return;this.ramp[c]=0;T.lvl[c]=this.g0[c];T.wall[c]=0;for(let q=0;q<4;q++){const j=c+D[q];if(j>=0&&j<C*T.R)T.wall[j]&=~(1<<(q+2&3))}})});
    this.faces();this.pic.holes++;this.pic.at.push(...s.w)}
  // (brought down in the fight: its men falling, hurt; noted on the holding)
  fall(s){const on=new Set(s.tiles);this.drop(s);
    WallDamage3D.fall(this,s,B.t);
    Scars.note(this.t,s.side,'hole',s.w);for(const u of B.units)if(u.hp>0&&!u.left&&on.has(this.half(u.x,u.y)))this.hurt(u,sRand(SIEGE_ENGINE.fall));return this.hold(s)}
  // (a gate's cells open ground: on the fight's picture, a gate's by the map's tile under it; a barred way's bar gone)
  ungate(g){const T=this.T,S=this.plan.S;g.open=true;g.hp=0;for(const i of g.tiles){this.K[i]=0;const hx=i%S;this.cells(hx,(i-hx)/S,c=>{T.built[c]=0})}
    if(g.bar||g.ward)return null;const i=g.tiles[0],w=this.plan.tile(i%S,(i-i%S)/S);this.pic.gate=true;this.pic.gws.push(w);if(this.pic.gw==null)this.pic.gw=w;return w}
  unbar(g){const w=this.ungate(g);if(w!=null)Scars.note(this.t,g.side,'gate',[w]);return this.hold(g)}
  // (a stretch at RING_FIGHT.dent of its strength: battered, on the map's picture at once and noted with what the assault leaves)
  dent(s){
    WallDamage3D.hit(this.pic,s);
    if(s.dent||s.hp>s.hp0*RING_FIGHT.dent)return;s.dent=true;this.pic.hurt.push(...s.w);Scars.note(this.t,s.side,'hurt',s.w)}
  /* (what the last assault left, not yet mended (Scars sc): the map shows its gate broken and its wall down, so they are: the
     stretches on the tiles noted down, the gate on its tile open, those battered at RING_FIGHT.dent of their strength, as the
     fight begins) */
  scarred(sc){if(!sc)return;const p=this.plan,S=p.S;if(sc.at)for(const s of this.secs)if(s.w.some(w=>sc.at.includes(w)))this.drop(s);
    if(sc.hurt)for(const s of this.secs)if(!s.down&&s.w.some(w=>sc.hurt.includes(w))){s.hp=Math.min(s.hp,s.hp0*RING_FIGHT.dent);this.dent(s)}
    if(sc.gate&&sc.gw!=null){const [x,y]=p.spot(sc.gw),g=this.gates.find(g=>!g.bar&&!g.ward&&g.tiles.some(i=>{const hx=i%S,hy=(i-hx)/S;return hx>=x&&hx<x+2&&hy>=y&&hy<y+2}));if(g)this.ungate(g)}}
  /* (each man not on the walk drawn up as he climbs: on a flight as high as its step under him; before a ladder standing or a tower's
     door, within RING_FIGHT.run half tiles of its face, by how near it he is; drawn only (u.z), a leap's own height left to it, as the straight wall's) */
  liftStep(){const run=RING_FIGHT.run*this.n*this.cs,ways=this.lad.filter(l=>l.up).concat(this.doors||[]).filter(l=>this.K[l.i]);
    for(const u of B.units){if(u.hp<=0||u.left||u.lifted)continue;let z=0;const f=this.flightAt(u),m=f&&this.a.world(u);if(f)z=f.rise(f.along(m.x,m.y))/2;else for(const l of ways){const d=WallRules.out(l,u);if(d>=0&&d<run&&WallRules.along(l,u)<this.cs){z=this.z*(1-d/run);break}}
      if(!u.z||Math.abs(u.z-(u.wz||0))<.01)u.z=z;u.wz=z}}
  /* (a man on the walk stands in front of the picture of the wall under him, and behind its south parapet's (TownWall.art crest): his
     depth among the map's pictures, the map's y; 0: on the ground. On a tower's open top before its picture, which stands out of
     its tile; in a roofed one behind it. The walk's height at a field point, field px: the fallen's lying up on it) */
  footOf(u){const i=this.half(u.x,u.y),p=this.plan,S=p.S,k=i<0?0:this.K[i];if(k!==1&&k!==2)return 0;const hy=(i-i%S)/S,tw=k===2?this.towerAt(i):null,X=RING_FIGHT;
    // (a tower's top its whole tile of the map; on a corner drawn aslant before the strip of it he is over: its band's south edge there, a strip's width on)
    if(tw)return tw.roof?p.px(0,this.blk(i)?hy&~1:hy)[1]:p.px(0,(this.blk(i)?hy|1:hy)+1)[1]+X.foot+tw.out;
    // (within a tower of eight sides on the walk (DefenceArt.octas): by where he stands, behind its south side, before its far one)
    const [ox,oy]=p.px(0,0),o=this.octIn(u);if(o)return oy+Math.max(o.y-o.a+2,Math.min(o.y+o.a-6,(this.a.world(u).y-oy)*2))/2+X.foot;
    if(p.zone[i])return oy+(MapPlan.southAt(p.diags[p.zone[i]-1],(this.a.world(u).x-ox)*2)+SETTLE_ART.strip)/2+X.foot;
    return p.px(0,hy+1)[1]+X.foot}
  liftAt(x,y){return this.T.lift[tIx(this.T,x,y)]*this.k}
  // (the tower of eight sides on the walk whose sides man u stands within (gfx/defenceart.js DefenceArt.octas, kept on the plan), or null)
  octIn(u){const p=this.plan,os=p.octs||(p.octs=DefenceArt.octas(p));if(!os.length)return null;const [ox,oy]=p.px(0,0),w=this.a.world(u),x=(w.x-ox)*2,y=(w.y-oy)*2;return os.find(o=>DefenceArt.inOcta(o,x,y))||null}
  /* (B made: the works its, everyone on foot, the defenders at their posts till roused, the banner in the hall's court, the
     stormers' engines and mantlets out; your defence: your own men at their places beside the garrison, placeYours) */
  muster(){B.works=this;B.holds=true;Dismount.outside(B.units);this.post();
    const f=this.a.openPoint(this.a.field({x:this.t.x,y:this.t.y+TILE}),this.T),n=this.nEngines;this.flag={x:f.x,y:f.y,court:SIEGE_FIGHT.flag.court,prog:0,taken:false};this.placeEngines();this.placeMantlets();
    if(this.atk){this.placeYours();return toast('The walls of '+this.t.name+': they come with ladders'+(this.ram?' and a ram':'')+(n?', '+(n>1?n+' trebuchets':'a trebuchet')+' behind them':'')+'. Your archers hold the wall-walk beside the garrison; keep them from the banner in the court.')}
    toast('The walls of '+this.t.name+': climb them by your ladders'+(this.ram?', or break a gate with the ram':'')+(n?'; your '+(n>1?n+' trebuchets':'trebuchet')+' batter the wall (click a stretch of it to aim them)':'')+'; their archers hold the wall-walk.')}
  /* (your own men in your defence of the holding: your shooters on the walk's free posts nearest the stormers, each group together
     (the curtain's, none of the garrison on them; onWall, as an order onto the walk: man); your foot, your riders and you in the
     court behind the garrison's line at the gate they storm, RING_FIGHT.yard: back px from it toward the hall, most of the way
     there at the most (never on the banner), gap px a group apart, facing the gate. Placed: the fight's muster leaves them
     there. The view on them and that gate, where the fight comes) */
  placeYours(){const you=this.you,Y=RING_FIGHT.yard,d=p=>Math.hypot(p.x-you.x,p.y-you.y),gs=Object.values(B.groups).filter(g=>g.player&&grpUnits(g.id).length),arc=gs.filter(g=>g.role==='arc'||g.role==='mag'),ids=arc.map(g=>g.id);
    const near=this.posts().filter(p=>!p.ward&&this.free(p,ids)).sort((a,b)=>d(a)-d(b));let at=0;
    for(const g of arc){const pts=near.slice(at,at+grpUnits(g.id).length);if(!pts.length)break;at+=pts.length;this.seatAt(g,pts,pts[0].s?Math.atan2(pts[0].s.ny,pts[0].s.nx):Math.atan2(you.y-pts[0].y,you.x-pts[0].x));g.onWall=pts}
    const gt=this.gar&&this.gar.gates[0]||this.gateBy(you,true)||this.gateBy(you),hall=this.hallAt(),h=gt?this.hold(gt):hall,D=Math.hypot(hall.x-h.x,hall.y-h.y)||1,k=Math.min(Y.most,Y.back/D),c={x:h.x+(hall.x-h.x)*k,y:h.y+(hall.y-h.y)*k},face=gt?Math.atan2(gt.ny,gt.nx):Math.atan2(you.y-hall.y,you.x-hall.x);
    gs.filter(g=>!g.onWall).forEach((g,i)=>{const o=(i+1>>1)*(i&1?1:-1)*Y.gap;this.blockAt(g,c.x-Math.sin(face)*o,c.y+Math.cos(face)*o,face)});
    this.yard={x:c.x,y:c.y,face};// (kept: where your reserve stands, battle/siegefronts.js)
    const v=this.a.world(gt?{x:(c.x+gt.x)/2,y:(c.y+gt.y)/2}:c);this.a.pan(v.x-VW/2-G.cam.x,v.y-VH/2-G.cam.y)}
  /* (group g set down at points pts, a man a point (more men than points: in turn again), facing face; and in a line of four
     files at most about (cx, cy), on open ground. Placed: the fight's muster leaves it there, worldbattle.js BattleMuster) */
  /* ---- shooters on the walk (the owner, 2026-12-29: "Make sure the archers are placed on the wall for advantage, only retreat
     when they got attacked by melee"). keeps(g): a group of shooters of the wall's own side at posts on its walk, or fallen
     back from them (the garrison's squads have their own rules, battle/wallgarrison.js). It keeps its posts and shoots from
     them: its captain gives it no order (battle/commander.js groups, stallWatch) and, on the walk, blades below the wall do not
     make it back off (battle/battlecontrol.js step).
     perchStep: blades up on the walk within perch.near half tiles of one of its men or its posts, or one of them just struck with a blade
     within perch.touch: off the wall to the court at a run
     (wallOff: the posts it left; off an inner ward's wall, to that ward's court). The walk by those posts clear of foes perch.clear s, the posts standing and half of them or more
     free (a comrade may have taken one), the group its captain's or still where it fell back to: up again (wallUp) */
  keeps(g){return !!(g.onWall||g.wallOff)&&!g.post&&g.team!==this.atk&&(g.role==='arc'||g.role==='mag')}
  step(dt){super.step(dt);this.perchStep(dt)}
  // (a foe up on the walk within R px of one of pts: one who fights hand to hand (blade), or any)
  upBy(team,pts,R,blade){return B.units.some(e=>e.hp>0&&!e.left&&!e.rout&&!(blade&&e.s.range)&&battleEnemy(team,e)&&this.high(e.x,e.y)&&pts.some(p=>Math.hypot(e.x-p.x,e.y-p.y)<R))}
  perchStep(dt){const X=RING_FIGHT.perch;if((this.pt=(this.pt||0)-dt)>0)return;this.pt=X.every;const R=X.near*this.unit;
    for(const g of Object.values(B.groups)){if(g.resolve?.routed)continue;
      if(g.onWall&&this.keeps(g)){const m=grpUnits(g.id).filter(u=>u.hp>0&&!u.left);if(m.length&&(this.upBy(g.team,m.concat(g.onWall),R,true)||m.some(u=>B.t-(u.hitAt??-9)<1&&meleeFoe(u,X.touch*this.unit))))this.wallOff(g)}
      else if(g.wallOff&&!g.onWall)this.wallUp(g,R)}}
  wallOff(g){const pts=g.onWall,W=pts[0]&&(pts[0].ward||pts[0].top?.ward),y=W?this.courtAt(W):this.yard||{...this.hallAt(),face:0},n=Object.values(B.groups).filter(o=>o!==g&&o.wallOff).length,s=((n+1)>>1)*(n&1?1:-1)*RING_FIGHT.yard.gap,p=this.openAt({x:y.x-Math.sin(y.face)*s,y:y.y+Math.cos(y.face)*s});
    g.moveTo(p.x,p.y,{run:true,face:y.face});g.wallOff={pts,x:g.ax,y:g.ay,t:B.t};if(g.player)toast(htmlText(groupName(g.id))+': off the wall, blades are up on it.')}
  wallUp(g,R){const O=g.wallOff,pts=O.pts.filter(p=>this.stand(p)),n=grpUnits(g.id).length;if(!n)return;
    if(!pts.length||g.player&&!aiHas(g)&&(g.order!=='hold'||Math.hypot(g.ax-O.x,g.ay-O.y)>8)){delete g.wallOff;return}
    if(this.upBy(g.team,pts,2*R)){O.t=B.t;return}
    const free=pts.filter(p=>this.free(p,[g.id]));if(B.t-O.t<RING_FIGHT.perch.clear||free.length*2<Math.min(n,pts.length))return;delete g.wallOff;this.man([g.id],0,0,[{g:g.id,pts:free}])}
  seatAt(g,pts,face){const m=grpUnits(g.id),ax=pts.reduce((a,q)=>a+q.x,0)/pts.length,ay=pts.reduce((a,q)=>a+q.y,0)/pts.length;Object.assign(g,{placed:true,order:'hold',ax,ay,tgt:null,queue:[]});g.face=g.currentFacing=face;
    m.forEach((u,i)=>{const q=pts[i%pts.length];u.x=q.x;u.y=q.y;u.sx=q.x-ax;u.sy=q.y-ay;u.dir=face;u.face=Math.cos(face)>=0?1:-1})}
  blockAt(g,cx,cy,face){const m=grpUnits(g.id);g.form='line';g.files=Math.max(1,Math.min(4,m.length));const sl=formSlots(g.form,m.length,face,g.files,WORLD_BATTLE.sprite);this.seatAt(g,sl.map(([x,y])=>this.a.openPoint({x:cx+x,y:cy+y})),face)}
  /* (the battlement's posts, its places to stand (the owner, 2026-12-06: "The battlement should have a snap position to let
     player choose and place unit"): RING_FIGHT.perTile across each half tile at its parapet, along the wall, at its outer edge
     behind the parapet, not the way past behind it, nor within a tower of eight sides (oct). Each {x, y, i: its half tile, s: its stretch}; gone with its stretch (K).
     The defenders' shooters stand on them (post); yours take them by an order onto the walk (man)) */
  posts(){if(this.spots)return this.spots;const S=this.plan.S,X=RING_FIGHT,w=this.n*this.cs,out=w/2-X.edge*this.a.scale,P=this.spots=[];
    for(let i=0;i<S*S;i++)if(this.K[i]===1&&!(this.oct&&this.oct[i])){const hx=i%S,hy=(i-hx)/S,m=this.mid(hx,hy),s=this.secs[this.secOf[i]],ox=s?s.nx*out:0,oy=s?s.ny*out:0,ew=s?!s.nx:this.K[i-1]||this.K[i+1];if(s&&this.up[tIx(this.T,m.x+s.nx*w,m.y+s.ny*w)])continue;
      for(let k=0;k<X.perTile;k++){const o=((k+.5)/X.perTile-.5)*w;P.push({x:m.x+ox+(ew?o:0),y:m.y+oy+(ew?0:o),i,s,ward:s&&s.ward||null})}}
    return P}
  /* (a tower's top's places (WALL_GARRISON on): each tower whose top stands open (K 2) {tiles, x, y: its middle, side: the ring's
     side it stands on, roof, slots: four a half tile, a quarter of it in from its middle, its outermost first; each slot a post
     {x, y, i, s: null, top}}; the battlement's posts and they together, theirs to take by an order (pick) as the garrison's) */
  tops(){if(this._tops)return this._tops;const p=this.plan,S=p.S,k=this.n*this.cs,c=this.centre(),by=new Map(),out=this._tops=[];
    for(let i=0;i<S*S;i++)if(this.K[i]===2){const key=this.wd[i]?'w'+this.wd[i]+':'+(this.blk(i)||-(i+1)):p.block[i]||-(i+1);if(!by.has(key))by.set(key,[]);by.get(key).push(i)}
    for(const tiles of by.values()){const T={tiles,x:0,y:0,roof:this.towerAt(tiles[0]).roof,ward:this.wardOf(tiles[0]),slots:[]};
      for(const i of tiles){const m=this.mid(i%S,(i-i%S)/S);T.x+=m.x/tiles.length;T.y+=m.y/tiles.length;for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])T.slots.push({x:m.x+a*k/4,y:m.y+b*k/4,i,s:null,top:T})}
      T.side=this.sideAt(T.x,T.y);const d=q=>Math.hypot(q.x-c.x,q.y-c.y);T.slots.sort((a,b)=>d(b)-d(a));out.push(T)}
    return out}
  /* (its towers' arrow slits (WALL_GARRISON on), open and roofed: one on each face of a tower that looks out of the ring (or its
     ward), but on a south face only where its model draws one (engine/defmodels.js slitOn: no banner, no door to the ground
     there). Each a post in its room {T, x, y: a quarter of a half tile in from the face, i, nx, ny: the way it looks, q: its
     side (0 east, 1 south, 2 west, 3 north), top: T, slit: true, gx, gy: where it is drawn (field px)}) */
  slits(){if(this._slits)return this._slits;const p=this.plan,S=p.S,k=this.unit,K=this.K,D=[[1,0],[0,1],[-1,0],[0,-1]],out=this._slits=[];if(!p.art)TownWall.art(this.t,TownWall.of(this.t));
    for(const T of this.tops()){const xs=T.tiles.map(i=>i%S),ys=T.tiles.map(i=>(i-i%S)/S),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),I=T.ward&&T.ward.I,P=I||p,b=P.block[T.tiles[0]];
      const q0=b?P.towers[b-1]:null,c=q0&&(p.art&&p.art.towers||[]).find(c=>c.q===q0),tw=this.towerAt(T.tiles[0]),z=(c&&c.z||tw.z)*(tw.roof?.6:.5)*this.k;
      const away=(x,y)=>x<0||y<0||x>=S||y>=S||!K[y*S+x]&&(I?!I.inside(x,y)&&!I.full[y*S+x]:!p.inside(x,y));
      for(let q=0;q<4;q++){const [nx,ny]=D[q],run=nx?[...Array(y1-y0+1).keys()].map(j=>[nx>0?x1+1:x0-1,y0+j]):[...Array(x1-x0+1).keys()].map(j=>[x0+j,ny>0?y1+1:y0-1]);
        if(!run.every(([x,y])=>away(x,y))||q===1&&c&&(c.ban||(c.doors||[]).some(d=>d.side==='S'&&d.to==='ground')))continue;
        const hw=(x1-x0+1)*k/2,hh=(y1-y0+1)*k/2,x=T.x+nx*(hw-k/4),y=T.y+ny*(hh-k/4),fy=T.y+hh;
        out.push({T,x,y,i:this.half(x,y),nx,ny,q,top:T,slit:true,gx:T.x+nx*hw,gy:q===1?fy-z:q===3?T.y-hh-tw.z*this.k:T.y+hh-z})}}
    return out}
  /* (a great wall's gallery (its row's gallery [z, every]; doc/CASTLE_LINES_LEVELS_DESIGN.md §4, P2 2026-12-12): along each stretch
     of the curtain's outer face a loop every every half tiles, a room behind it as a tower's slit's, men for it: the walk's posts
     there times WALL_GARRISON.gallery less one (half again as many shooters). Out of a ladder's reach, unseen while there;
     what stands on the stretch, it with it: {T: {side, tiles: none, gallery}, x, y, i, nx, ny, men, gx, gy: the loop as drawn}) */
  galleries(){if(this._gal)return this._gal;const out=this._gal=[],row=this.plan.def.wallRow({k:'wall'}),G=row.gallery,X=WALL_GARRISON.gallery;if(!G||!(X>1))return out;
    const S=this.plan.S,k=this.unit,K=this.K,men=Math.max(1,Math.round(RING_FIGHT.perTile*G[1]*(X-1))),bo=(row.batter?row.batter[1]:0)*this.k;
    for(const s of this.secs){if(s.ward)continue;const face=s.tiles.filter(i=>{const x=i%S+s.nx,y=(i-i%S)/S+s.ny;return x<0||y<0||x>=S||y>=S||!K[y*S+x]}).sort((a,b)=>a-b);
      for(let j=G[1]>>1;j<face.length;j+=G[1]){const i=face[j],m=this.mid(i%S,(i-i%S)/S),q=[[1,0],[0,1],[-1,0],[0,-1]].findIndex(([a,b])=>a===s.nx&&b===s.ny);
        out.push({T:{side:s.side,tiles:[],gallery:true},x:m.x+s.nx*k/4,y:m.y+s.ny*k/4,i,nx:s.nx,ny:s.ny,q,s,slit:true,gallery:true,men,
          gx:m.x+s.nx*(k/2-(s.ny?0:bo)),gy:s.ny<0?m.y-k/2-row.z*this.k:m.y+k/2-(s.ny>0?bo:0)-G[0]*this.k})}}
    return out}
  allPosts(){return this._all||(this._all=WALL_GARRISON.on?this.posts().concat(...this.tops().map(T=>T.slots)):this.posts())}
  // (a post standing: on the walk or a tower's top still)
  stand(p){const k=this.K[p.i];return k===1||k===2}
  // (the ring's middle, field px; the side of it a field point stands on, 'N', 'E', 'S' or 'W')
  centre(){const R=this.plan.rim,a=this.mid(R.x0,R.y0),b=this.mid(R.x1,R.y1);return{x:(a.x+b.x)/2,y:(a.y+b.y)/2}}
  sideAt(x,y){const c=this.centre(),dx=x-c.x,dy=y-c.y;return Math.abs(dx)>Math.abs(dy)?(dx>0?'E':'W'):dy>0?'S':'N'}
  /* (the ways up by a tower's door at its foot (gfx/defenceart.js DefenceArt.fit, its doors to: 'ground', D5; read off the plan's
     picture, TownWall.art): each a way up its top's side over the ground inside the ring, as a stair's; doors. A door drawn on
     a tower's outer face is none: the ring is shut to its foes) */
  setDoors(){const p=this.plan,S=p.S;this.doors=[];if(!p.art)TownWall.art(this.t,TownWall.of(this.t));
    for(const c of p.art&&p.art.towers||[])for(const d of c.doors)if(d.to==='ground'&&d.tile){const [x0,y]=d.tile,n=c.T/TILE,at=Math.max(0,Math.min(n-1,Math.floor((d.x0+SETTLE_ART.door.size[0]/2)/TILE)));
      for(const x of [x0+at,...[...Array(n).keys()].map(j=>x0+j)]){const i=(y-1)*S+x;if(y>0&&x>=0&&x<S&&this.K[i]===2&&p.inside(x,y)&&this.ground(x,y)){const w=this.climb(i,1);this.doors.push(w);this.wide(w);break}}}
    for(const d of WallStairs.of(p).doors)for(let j=0;j<d.n;j++){const [dx,dy]=WALL_DIRS[d.side],x=d.i%S+(dx?0:j),y=((d.i/S)|0)+(dx?j:0),i=y*S+x;if(this.K[i]!==2||!this.ground(x+dx,y+dy))continue;const w=this.climb(i,d.side);if(!this.doors.some(o=>Math.abs(o.hx-w.hx)+Math.abs(o.hy-w.hy)<3)){this.doors.push(w);this.wide(w)}break}
    if(this.doors.length){this.faces();this.reroute()}}
  // (a post standing, no man on it and none ordered to it by his side but the groups gs' own: theirs to take)
  free(p,gs){const r=this.n*this.cs/RING_FIGHT.perTile/2,tm=B.groups[gs[0]]?.team;return this.stand(p)&&!Object.keys(B.groups).some(id=>!gs.includes(id)&&B.groups[id].team===tm&&B.groups[id].onWall?.includes(p)&&grpUnits(id).length)&&!B.units.some(u=>u.hp>0&&!u.left&&!gs.includes(u.grp)&&Math.hypot(u.x-p.x,u.y-p.y)<r)}
  /* (what an order at field point (x, y) gives the groups gs: [{g, pts}], a post a man, the free ones nearest the point, each
     group's together; the point on the walk as drawn, up by its height, or on its ground (as aimAt's); null: on neither, a
     tower's top as the walk, or no post is free. postsAt: the same of the posts ok nearest (x, y), whatever is under it: a
     front's of your defence, battle/siegefronts.js) */
  pick(gs,x,y){const up=y+this.z*this.k,on=q=>{const i=this.half(x,q),k=i<0?0:this.K[i];return k===1||k===2};if(on(up))y=up;else if(!on(y))return null;return this.postsAt(gs,x,y)}
  postsAt(gs,x,y,ok){const d=p=>Math.hypot(p.x-x,p.y-y),near=this.allPosts().filter(p=>this.stand(p)&&(!ok||ok(p))).sort((a,b)=>d(a)-d(b)),out=[];let at=0;
    for(const g of gs){const n=grpUnits(g).length,pts=[];for(;at<near.length&&pts.length<n;at++)if(this.free(near[at],gs))pts.push(near[at]);if(pts.length)out.push({g,pts})}
    return out.length?out:null}
  /* (your groups gs ordered onto the walk at (x, y): each to its posts (onWall), turned out over its parapet; false: not there.
     Its place the posts' middle; that off the walk (posts round a corner, or either side of an open gate): the post nearest it,
     so its way leads up the stairs) */
  man(gs,x,y,P=this.pick(gs,x,y)){if(!P)return false;
    for(const {g,pts} of P){const gr=B.groups[g],s=pts[0].s,m={x:pts.reduce((a,q)=>a+q.x,0)/pts.length,y:pts.reduce((a,q)=>a+q.y,0)/pts.length},d=q=>Math.hypot(q.x-m.x,q.y-m.y),a=this.high(m.x,m.y)?m:pts.reduce((a,q)=>d(q)<d(a)?q:a);gr.moveTo(a.x,a.y,{turn:false});gr.onWall=pts;if(s)gr.face=gr.currentFacing=Math.atan2(s.ny,s.nx);layForm(g)}
    return true}
  /* (the defenders at their posts. Shooters on the walk of the stretches on your side, RING_FIGHT.perTile a half tile, each group
     together; foot inside the gates nearest you, turn about; the rest by the hall. Placed: the fight's muster leaves them there,
     worldbattle.js BattleMuster) */
  post(){if(WALL_GARRISON.on){this.setDoors();this.gar=new WallGarrison(this);return}const p=this.plan,S=p.S,X=RING_FIGHT,you=this.you,gs=Object.values(B.groups).filter(g=>g.team!==this.atk&&!g.player&&grpUnits(g.id).length),arc=gs.filter(g=>g.role==='arc'||g.role==='mag'),foot=gs.filter(g=>g.role==='inf'||g.role==='cav'),rest=gs.filter(g=>!arc.includes(g)&&!foot.includes(g));
    const set=(g,pts,face)=>this.seatAt(g,pts,face),block=(g,cx,cy,face)=>this.blockAt(g,cx,cy,face);
    // (the walk's places, nearest your army first)
    const walk=this.posts().slice();walk.sort((a,b)=>Math.hypot(a.x-you.x,a.y-you.y)-Math.hypot(b.x-you.x,b.y-you.y));let at=0;
    for(const g of arc){const m=grpUnits(g.id),pts=walk.slice(at,at+m.length);at+=m.length;if(!pts.length)break;set(g,pts,Math.atan2(you.y-pts[0].y,you.x-pts[0].x));g.post=true}
    const near=this.gates.slice().sort((a,b)=>Math.hypot(a.x-you.x,a.y-you.y)-Math.hypot(b.x-you.x,b.y-you.y)),hall=this.a.field({x:this.t.x,y:this.t.y+TILE});
    foot.forEach((g,i)=>{const gt=near[i%Math.max(1,Math.min(near.length,2))];if(!gt)return block(g,hall.x,hall.y,Math.atan2(you.y-hall.y,you.x-hall.x));const d=X.hold+this.n*this.cs+Math.floor(i/2)*X.hold;block(g,gt.x-gt.nx*d,gt.y-gt.ny*d,Math.atan2(gt.ny,gt.nx))});
    rest.forEach((g,i)=>block(g,hall.x+(i%2?28:-28),hall.y+Math.floor(i/2)*28,Math.atan2(you.y-hall.y,you.x-hall.x)))}
  /* ---- the engines (SIEGE_ENGINE): the stormers' in a file behind their army, RING_FIGHT.engines px of the map back from it, across the
     way to the ring; the defenders' mangonel on the tower nearest you, behind walls of SIEGE_ENGINE.def.lv or more */
  placeEngines(){const E=SIEGE_ENGINE,a=this.a,n=E.on?this.nEngines:0,you=this.you,dx=a.cx-you.x,dy=a.cy-you.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,back=RING_FIGHT.engines*a.scale,gap=E.gap*this.k*.5;this.engines=[];
    for(let i=0;i<n;i++){const o=(i-(n-1)/2)*gap,p=a.openPoint({x:you.x-ux*back-uy*o,y:you.y-uy*back+ux*o},this.T,E.dry*this.k);this.engines.push({x:p.x,y:p.y,hp:E.hp0,hp0:E.hp0,cool:sRand(E.first),shotT:-9})}
    const tw=this.w>=E.def.lv&&E.on?this.plan.towers.map(q=>this.mid(q.x,q.y)).sort((p,q)=>Math.hypot(p.x-you.x,p.y-you.y)-Math.hypot(q.x-you.x,q.y-you.y))[0]:null;
    this.mangonel=tw?{x:tw.x,y:tw.y,cool:sRand(E.def.first),shotT:-9,lost:false}:null}
  // (the stormers' mantlets (SIEGE_FIGHT.mantlet): one out before each ladder and the gate the ram works, then one beside each in turn)
  placeMantlets(){const M=SIEGE_FIGHT.mantlet,k=this.k;this.mantlets=[];if(!M.on)return;const n=Math.round(sRand(M.n)),g=this.gateBy(this.you,true),at=[...this.lad,...(g?[g]:[])];if(!at.length)return;
    for(let i=0;i<n;i++){const f=at[i%at.length],o=Math.floor(i/at.length),s=(o+1>>1)*(o&1?1:-1)*M.gap*k*.5+(f===g?M.gate*k:0);const q=this.dryOut(f,s,M.out*k,M.bank*k);if(q)this.mantlets.push({...q,nx:f.nx,ny:f.ny})}}
  // (the first dry spot, no rock, d px or more out from face f, s px along it, up to far px farther: a moat's bank; null: none)
  dryOut(f,s,d,far){const T=this.T;for(let o=d;o<=d+far;o+=T.cs/2){const x=f.x+f.nx*o-f.ny*s,y=f.y+f.ny*o+f.nx*s,K=T.kind[tIx(T,x,y)];if(K!==TKIND.ford&&K!==TKIND.deep&&K!==TKIND.rock)return{x,y}}return null}
  // (a click on the wall, on its ground or on its walk as drawn: the stretch there your engines' mark; true: taken)
  aimAt(x,y){if(this.atk||!this.engines.some(e=>e.hp>0))return false;const s=[this.secOn(x,y),this.secOn(x,y+this.z*this.k)].find(q=>q&&q!==this.top&&!q.down&&!q.ward);if(!s)return false;this.aim=s;toast('Your engines aim at that stretch of wall.');return true}
  draw(){RingFightArt.draw(this)}
}
/* ---------- what the map's picture has not: drawn on the field over it, under the men (worldbattle.js draw), field px. Your
   ladders against the walk (world/outposts.js ladderSprite, as an outpost's tower's; one thrown down lying before the wall);
   the ram's shed before the gate it works, its head swinging; your trebuchets and the stones in flight; your
   mantlets; an open way's barricade while it stands; the lord's banner in the court, its ring, its taking an arc round it; the
   battlement's posts while you have groups picked ---------- */
const RingFightArt={
  // (at field point (x, y), a px of it k field px, its east turned to (nx, ny): f(ctx) draws it about its own middle)
  at(x,y,k,nx,ny,f){ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(k,k);if(nx||ny)ctx.rotate(Math.atan2(ny,nx));try{f(ctx)}finally{ctx.restore()}},
  draw(w){const k=w.k,now=performance.now()/1000,wood=TOURNEY_ARENA.walls.timber.c;ctx.save();ctx.imageSmoothingEnabled=false;
    const solid=typeof World3D!=='undefined'&&World3D.laying&&World3D.siege?.battle===w;
    try{
      if(!solid)this.bars(w,k,wood);
      this.posts(w,k);this.slits(w,k);this.flag(w,k,solid);
      if(solid)return;
      for(const m of w.mantlets)this.at(m.x,m.y,k,m.nx,m.ny,c=>this.mantlet(c,wood));this.ladders(w,k);this.ram(w,k,now);
      for(const e of w.engines)this.at(e.x,e.y,k,0,0,c=>this.trebuchet(c,{...e,x:0,y:0},now,wood));this.stones(w,k)}finally{ctx.restore()}},
  /* (the battlement's posts while you have groups picked: each standing one a pale pip on its walk or a tower's open top; those your order would take
     where you point (RingWorks#pick) lit; those your picked groups hold gold; none on a wall you have not seen) */
  posts(w,k){if(B.over||B.deploy||Casual.on())return;const gs=selGroups().filter(g=>grpUnits(g).length);if(!gs.length)return;
    const h=B.hov,P=h?w.pick(gs,h.x,fieldGround(h.x,h.y)):null,lit=new Set(P?P.flatMap(q=>q.pts):[]),own=new Set(gs.flatMap(g=>B.groups[g].onWall||[])),d=Math.max(1,Math.round(k));
    for(const p of w.allPosts()){if(!w.stand(p))continue;const m=w.a.world(p);if(!seenTile(Math.floor(m.x/TILE),Math.floor(m.y/TILE)))continue;/* (as its wall's picture: where you have seen its ground) */const x=Math.round(p.x),y=Math.round(p.y-w.liftAt(p.x,p.y)),on=lit.has(p),mine=own.has(p);
      if(on||mine){rect(ctx,'rgba(20,16,10,.7)',x-2*d,y-2*d,4*d,4*d);rect(ctx,on?'#fff3c0':'#e8c040',x-d,y-d,2*d,2*d)}else rect(ctx,'rgba(255,255,255,.4)',x-d,y-d,2*d,2*d)}},
  /* (a tower's slit manned (WallGarrison#slitState): a dark figure in it; a shot just loosed from it, a glint (WALL_GARRISON.slit.glint s)) */
  slits(w,k){const G=w.gar;if(!G)return;const d=Math.max(1,Math.round(k));
    for(const sl of w.slits().concat(w.galleries())){const s=G.slitState(sl);if(!s)continue;const m=w.a.world({x:sl.gx,y:sl.gy});if(!seenTile(Math.floor(m.x/TILE),Math.floor(m.y/TILE)))continue;const x=Math.round(sl.gx),y=Math.round(sl.gy);
      rect(ctx,'#0c0a08',x-d,y-3*d,2*d,5*d);rect(ctx,'#3a3028',x-d,y-3*d,2*d,d);if(s===2){rect(ctx,'rgba(255,236,170,.35)',x-2*d,y-4*d,4*d,7*d);rect(ctx,'#fff6d0',x,y-2*d,d,2*d)}}},
  // (an open way's barricade: a row of stakes across it, lashed)
  bars(w,k,W){for(const g of w.gates){if(!g.bar||g.open)continue;const d=w.n*w.cs,h=Math.round(g.half/k);this.at(g.x-g.nx*d,g.y-g.ny*d,k,g.nx,g.ny,c=>{rect(c,'rgba(10,12,18,.3)',-5,-h,3,2*h);for(let y=-h;y<h;y+=3){rect(c,W[3],-3,y,7,3);rect(c,W[1],-2,y,5,2);rect(c,W[0],-2,y,2,2)}rect(c,'#c8b070',0,-h,1,2*h)})}},
  // (a mantlet: its planks toward the wall, its struts behind it)
  mantlet(c,W){rect(c,'rgba(10,12,18,.3)',1,-11,6,22);rect(c,W[3],-3,-13,5,26);for(let y=-12;y<12;y+=3){rect(c,y%2?W[1]:W[2],-2,y,3,3);rect(c,W[0],-2,y,1,3)}for(const y of [-8,7])rect(c,'#4a4a52',-2,y,3,1);for(const y of [-9,6])rect(c,W[3],1,y,5,2)},
  ladders(w,k){const A=OUTPOST_ART.ladder,sc=w.a.scale,top=w.z*k,half=w.n*w.cs/2;
    for(const l of w.lad){if(!w.K[l.i])continue;
      if(!l.up){const f=w.ladFoot(l,SIEGE_FIGHT.ladder.foot*k*.5),sp=ladderSprite(Math.max(4,Math.round(top/sc)),0,w.seed+l.i);ctx.save();ctx.translate(Math.round(f.x),Math.round(f.y));ctx.rotate(Math.atan2(l.ny,l.nx)+Math.PI/2+l.tilt);ctx.drawImage(sp,-sp.ax*sc,-sp.height*sc/2,sp.width*sc,sp.height*sc);ctx.restore();continue}
      // (standing: on the south face from the ground at its foot to the walk; on a side's leaning out from it (east, west); on the north one only its top over the parapet)
      const back=l.q===3,y1=l.y-top-(back?A.over*sc:0),y0=back?l.y-top+A.over*sc:l.q===1?l.y:l.y+half,lean=l.q===0?A.lean:l.q===2?-A.lean:0,sp=ladderSprite(Math.max(4,Math.round((y0-y1)/sc)),lean,w.seed+l.i);
      ctx.drawImage(sp,Math.round(l.x-sp.ax*sc),Math.round(y1),sp.width*sc,sp.height*sc)}},
  // (the ram: a shed on wheels, its roof of hides, the beam slung under it, its iron head at the gate: swinging while it works)
  ram(w,k,now){if(!w.ram)return;const work=q=>!q.open&&B.t-(q.ramT??-9)<.4,g=w.gates.find(work)||w.gateBy(w.you,true);if(!g)return;const sw=work(g)?Math.round(3*Math.sin(now*6)):0;
    this.at(g.x+g.nx*30*k,g.y+g.ny*30*k,k,-g.nx,-g.ny,c=>{rect(c,'rgba(10,12,18,.3)',-15,10,34,4);for(const x of [-13,9])for(const y of [-11,8]){rect(c,'#2a1a0c',x,y,6,4);rect(c,'#6a4a2a',x+1,y+1,4,2)}
      rect(c,'#3a2614',sw-1,-2,26,4);rect(c,'#6a6a72',sw+23,-3,6,6);rect(c,'#9a9aa2',sw+24,-3,4,1);rect(c,'#2a1a0c',-17,-10,34,20);for(let i=0;i<34;i+=4)rect(c,i%8?'#8a6a44':'#a07a4c',-17+i,-9,3,18);rect(c,'#c8a87a',-17,-10,34,1);rect(c,'#4a3020',-17,9,34,1)})},
  // (a trebuchet, Wd its wood: at rest, loosing, wound back again; smashed, its timbers)
  trebuchet(g,e,now,Wd){const x=Math.round(e.x),y=Math.round(e.y);rect(g,'rgba(10,12,18,.3)',x-16,y+2,36,5);
    if(e.hp<=0){for(let k=0;k<6;k++)rect(g,Wd[k%3],x-14+k*5,y-4+((k*7)%5),12,3);rect(g,'#3a2a1a',x-4,y-10,3,10);return}
    const since=B?B.t-e.shotT:9,R0=3.5,R1=1,a=since<.35?R0+(R1-R0)*(since/.35):since<3?R1+(R0-R1)*Math.min(1,(since-.35)/2.6):R0;// (its long arm back and down at rest (west, from the wall), up over the top to the east as it looses, then wound back)
    rect(g,Wd[3],x-17,y-3,34,5);rect(g,Wd[1],x-16,y-3,32,2);rect(g,Wd[0],x-16,y-3,32,1);for(const wx of [x-15,x+9]){rect(g,'#2a1a0c',wx,y,6,5);rect(g,'#6a4a2a',wx+1,y+1,4,3);rect(g,'#9a7a4a',wx+2,y+2,2,1)}// (its base of squared timbers and its wheels)
    for(const s of [-1,1])for(let k=0;k<31;k++){const lx=x+s*Math.round(10-k*.3);rect(g,s<0?Wd[0]:Wd[2],lx,y-3-k,2,1);rect(g,Wd[3],lx+(s<0?2:-1),y-3-k,1,1)}// (its A-frame, two timbers a side, lit on the west)
    rect(g,Wd[2],x-7,y-16,14,2);rect(g,Wd[1],x-6,y-16,12,1);rect(g,Wd[3],x-3,y-35,6,4);rect(g,'#5a5a62',x-1,y-34,2,2);// (its brace across the frame, the axle block and its iron pin)
    const ax=x,ay=y-33,L1=32,L2=11,ca=Math.cos(a),sa=Math.sin(a);for(let k=-L2;k<=L1;k++){const px=Math.round(ax+ca*k),py=Math.round(ay-sa*k);rect(g,k<0?Wd[2]:Wd[1],px,py,2,2);rect(g,Wd[0],px,py,1,1)}// (its arm: long to the sling, short to the weight)
    {const tx=Math.round(ax+ca*L1),ty=Math.round(ay-sa*L1),hang=since<.35?0:8;rect(g,'#d8c8a0',tx,ty,1,hang+2);if(hang)rect(g,'#6e665e',tx-1,ty+hang+2,3,3)}// (its sling, and the next stone in it once wound back)
    const wx=Math.round(ax-ca*L2),wy=Math.round(ay+sa*L2);rect(g,'#2e2e34',wx-5,wy,10,9);rect(g,'#4e4e56',wx-4,wy+1,8,3);rect(g,'#7a6a50',wx-5,wy+3,10,1);rect(g,'#7a6a50',wx-5,wy+7,10,1);// (the counterweight box, iron-banded)
    if(e.hp<e.hp0)rect(g,'#120e0a',x-6,y-12,1,6)},
  // (stones in flight: high in their arc, their shadow on the ground under them)
  stones(w,k){for(const q of w.shots){const t=q.t/q.T,x=q.fx+(q.tx-q.fx)*t,y=q.fy+(q.ty-q.fy)*t,h=Math.sin(Math.PI*t)*Math.min(160*k,Math.hypot(q.tx-q.fx,q.ty-q.fy)*.35);
    rect(ctx,'rgba(10,12,18,.25)',Math.round(x-2*k),Math.round(y),4*k,2*k);rect(ctx,'#6e665e',Math.round(x-2*k),Math.round(y-h-3*k),5*k,5*k);rect(ctx,'#9a9286',Math.round(x-2*k),Math.round(y-h-3*k),3*k,2*k)}},
  // (the lord's banner in the court (its holder's; taken, yours), the ground it is taken on a faint ring, its taking an arc of your colour;
  //  in the 3D view (solid) an outpost's standard stands there: gfx/outposts3d.js court)
  flag(w,k,solid){const f=w.flag,F=SIEGE_FIGHT.flag;if(!f||!F.on||typeof outpostSprite!=='function')return;const r=F.r*k,own=w.flagRealm(),s=F.k*k;
    if(!f.taken){ctx.save();ctx.strokeStyle='rgba(255,240,200,.3)';ctx.lineWidth=k;ctx.setLineDash([4*k,4*k]);ctx.beginPath();ctx.arc(f.x,f.y,r,0,6.283);ctx.stroke();ctx.setLineDash([]);
      if(f.prog>0){ctx.strokeStyle=w.atk?'rgba(255,120,100,.85)':'rgba(110,170,255,.85)';ctx.lineWidth=3*k;ctx.beginPath();ctx.arc(f.x,f.y,r,-Math.PI/2,-Math.PI/2+6.283*f.prog/w.flagHold());ctx.stroke()}ctx.restore()}
    if(solid)return;if(f.of!==own){f.of=own;f.pic=outpostSprite({realm:own,band:false,col:()=>(FACS[own]&&FACS[own].col)||'#9a9a9a',lv:1,seed:w.seed,broken:false})}
    const sp=f.pic;ctx.drawImage(sp,Math.round(f.x-sp.ax*s),Math.round(f.y-sp.ay*s),sp.width*s,sp.height*s)}
};
