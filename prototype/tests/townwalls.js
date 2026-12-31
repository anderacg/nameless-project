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
  const walled=t.TOWNS.filter(z=>t.wallOf(z)>0),open=t.TOWNS.filter(z=>t.wallOf(z)===0),plan=z=>t.TownWall.of(z).plan,rd=new Uint8Array(MW*t.MH);
  // (rd: the roads as they run now, every road's and track's path: one led round a ring (world/ringroads.js) by its new way)
  for(const r of t.WM.roads)for(const v of r.path)rd[v]|=1;
  ok(walled.length&&walled.every(z=>t.TownWall.of(z))&&open.every(z=>!t.TownWall.of(z)),'a ring round every holding with walls ('+walled.length+'); none round the '+open.length+' without (no fences for now)');
  // ---- fitted to the map: round its real buildings, in its culture's shape, of its plan's pieces
  {const inner=z=>z.lots.filter(l=>t.MapPlan.inner(l)),out=walled.filter(z=>!inner(z).every(l=>{const r=t.TownWall.of(z);for(let y=l.y;y<l.y+l.n;y++)for(let x=l.x;x<l.x+l.n;x++)if(!t.TownWall.inside(r,x,y))return false;return true}));
   ok(!out.length,'each holds its centre, its houses and its inner works, every tile of them ('+walled.reduce((n,z)=>n+inner(z).length,0)+' buildings'+(out.length?'; not: '+names(out):'')+')');
   const by={};for(const z of walled){const p=plan(z);by[p.trace]=(by[p.trace]||0)+1}
   ok(walled.every(z=>plan(z).trace===t.Trace.of(z,t.holdingCulture(z)))&&Object.keys(by).length>1,'in its culture’s own shape, as its plan’s: '+Object.keys(by).map(k=>by[k]+' '+k).join(', '));
   {const n=p=>Math.ceil(p.need*X.dry.least),less=walled.filter(z=>{const p=plan(z),w=p.box.x1-p.box.x0-1,h=p.box.y1-p.box.y0-1;return w<p.need||h<p.need});
   ok(walled.every(z=>{const p=plan(z),w=p.box.x1-p.box.x0-1,h=p.box.y1-p.box.y0-1;return w>=n(p)&&h>=n(p)}),'never smaller than its kind’s own plan, but set off the water (TOWN_WALL.dry.least of it'+(less.length?': '+names(less):'')+')')}
   const pcs=walled.flatMap(z=>plan(z).pieces.map(q=>[plan(z),q]));
   ok(pcs.length&&pcs.every(([p,q])=>q.name&&p.def.row(q)&&p.def.at(q.tiles[0]%p.S,(q.tiles[0]/p.S)|0)===q),'cut into the same pieces, each named and of its wall’s type ('+pcs.length+': '+['tower','gate','wall'].map(k=>pcs.filter(x=>x[1].k===k).length+' '+k+'s').join(', ')+')');
   {const odd=walled.filter(z=>plan(z).towers.filter(q=>q.great).length!==1);ok(!odd.length,'one great tower each'+(odd.length?'; not: '+odd.map(z=>z.name+' '+plan(z).towers.filter(q=>q.great).length+' of '+plan(z).towers.length).join(', '):''))}
   /* (the land as it is: a ring is whole (the owner, 2026-12-06: "make sure there is no gap on walls"), so its wall stands in
      water and on rock (TOWN_WALL.stand); none on a building, none on a road. TOWN_WALL.dryOnly (the owner, 2026-12-10: "wall
      should never cross the rivers"): none in water, tests/dryrings.js) */
   const stands=(p,f)=>{let n=0;for(let i=0;i<p.S*p.S;i++)if(p.ring[i]){const w=p.tile(i%p.S,(i/p.S)|0);if(w>=0&&f(t.tiles[w]))n++}return n},isW=k=>k===t.T_WATER,isR=k=>k!==t.T_WATER&&!t.passable(k);
   const wet=walled.filter(z=>stands(plan(z),isW)),rock=walled.filter(z=>stands(plan(z),isR)),on=walled.filter(z=>plan(z).shut.some(w=>t.MapPlan.built(w))),road=walled.filter(z=>plan(z).shut.some(w=>rd[w]&1));
   ok((X.dryOnly?!wet.length:wet.length>0)&&rock.length>0&&!on.length,'a wall stands in water (at '+wet.length+': '+names(wet.slice(0,4))+'…'+(X.dryOnly?'; none, TOWN_WALL.dryOnly':'')+') and on rock (at '+rock.length+': '+names(rock.slice(0,4))+'), none on a building'+(on.length?' (not: '+names(on)+')':''));
   ok(!road.length,'none on a road: every tile of every road’s path clear of them'+(road.length?' (not: '+names(road)+')':''));
   // (none on a bridge (the owner, 2026-12-06: "Check whether if there any wall collapse with bridge"): a span is road on the map,
   // and one may carry no road now (Dunrak's west wall stood across one))
   {const bs=t.MapPlan.bridges(),n=[...bs].filter(Boolean).length,over=walled.filter(z=>(p=>{for(let i=0;i<p.S*p.S;i++)if(p.ring[i]){const w=p.tile(i%p.S,(i/p.S)|0);if(w>=0&&bs[w])return true}return false})(plan(z)));
    ok(n>0&&!over.length,'none on a bridge: the '+n+' tiles of the map\'s bridges clear of every ring'+(over.length?' (not: '+names(over)+')':''))}
   // (a moat (the owner, 2026-12-07: "build a moat ... Dont fix to these holdings just randomly select"): some of the stone rings
   // and not all, by a hash of the place; its water outside the wall within its width of it (2026-12-10: "Moat should be wider";
   // tests/moat.js), on dry land, no road nor building; a bridge before each gate; its water shut on the map, its bridges open)
   {const M=t.TOWN_WALL.moat,st=walled.filter(z=>t.wallOf(z)>=M.wall),mo=st.filter(z=>plan(z).moat),bad=[],gone=[];t.holdShut(true);
    for(const z of mo){const p=plan(z),m=p.moat,near=v=>{const x=v%t.MW,y=(v-x)/t.MW,k=M.width;for(let j=-k;j<=k;j++)for(let i=-k;i<=k;i++)if(p.side((y+j)*t.MW+x+i)===0)return true;return false};
      if(m.water.some(v=>p.side(v)!==1||!near(v)||t.tiles[v]===t.T_WATER||rd[v]&1||t.MapPlan.built(v)||!(t.SHUT[v]&4))||m.bridge.some(v=>t.SHUT[v]&4))bad.push(z);
      for(const w of p.open){const x=w%t.MW,y=(w-x)/t.MW;for(const [i,j] of [[0,-1],[1,0],[0,1],[-1,0]]){const v=w+j*t.MW+i;if(p.side(v)===1&&t.passable(t.tiles[v])&&t.tiles[v]!==t.T_WATER&&t.tiles[v]!==t.T_FORD&&!t.MapPlan.built(v)&&!m.bridge.includes(v)&&!t.MapPlan.bridges()[v])gone.push(z.name+' '+x+','+y)}}}
    ok(mo.length>0&&mo.length<st.length&&mo.every(z=>t.hash(z.tx,z.ty,M.salt)<M.share)&&!bad.length,'a moat round '+mo.length+' of the '+st.length+' stone rings, by a hash of the place: its water outside beside the wall, on dry land, no road nor building, shut on the map'+(bad.length?' (not: '+names(bad)+')':''));
    // (a river's ford before a gate is its crossing there: no moat is dug on it, MapPlan#ditch. Ashford's east gate on the
    // mountains' world opens onto one)
    ok(!gone.length,'a bridge over it before every gate and open way (its own, or a river’s there, a bridge or a ford)'+(gone.length?' (not: '+gone.slice(0,4).join('; ')+')':''))}
   // (its towers of eight sides, walked through (the owner's boards, 2026-12-07, "Diagonal curtain", "Corner tower", "End tower";
   // DefenceArt.octas): at each end of a long cut corner of stone where it turns into a straight wall, a door onto each walk, its
   // middle on both walks; at its middle too on one SETTLE_ART.octa.mid deep or more; none on a wall of stakes)
   {const X=t.SETTLE_ART.octa,all=walled.map(z=>({z,p:plan(z)})).filter(q=>q.p.diags&&q.p.diags.length),bad=[],stake=[],n={turn:0,mid:0};let long=0;
    const side=(x,y)=>(Math.round(Math.atan2(y,x)/(Math.PI/4))+15)%8;
    // (long: a stone wall's long cut corners (oct), each with its turns; a timber or a stake wall's have none)
    for(const {z,p} of all){long+=p.diags.filter(d=>d.oct).length;for(const o of t.DefenceArt.octas(p)){n[o.kind]++;const d=o.d,hx=Math.floor(o.x/16),hy=Math.floor(o.y/16),at=(a,b)=>!!p.ring[(hy+b)*p.S+hx+a];if(o.row.mat==='stakes')stake.push(z.name);
      // (a curve's: on its ring's middle line, its walk straight on through an end one)
      if(d.arc){const u=d.sx*(o.x-d.x*16),v=d.sy*(o.y-d.y*16),c=d.c*16;if(o.doors.length!==2||(o.kind==='mid'?Math.abs(Math.hypot(c-u,c-v)-c-16)>1:o.doors.some(k=>k%2===0)||(o.doors[0]-o.doors[1]+8)%8!==4)||d.c<t.TOWN_WALL.turn.min)bad.push(z.name+' '+o.i);continue}
      if(o.kind==='mid'){const m=(d.c-1)>>1,j=t.MapPlan.cell(d,m,d.c-1-m,p.S);if(d.c<X.mid||!p.ring[j]||Math.abs(Math.abs(o.x-d.x*16)-Math.abs(o.y-d.y*16))>1e-6||o.doors.join()!==[side(d.sx,-d.sy),side(-d.sx,d.sy)].join())bad.push(z.name+' mid '+d.k)}
      else if(o.doors.length!==2||o.doors.filter(k=>k%2).length!==1||!(at(0,0)||at(-1,0)||at(0,-1)||at(-1,-1))||d.c<X.min)bad.push(z.name+' '+o.i)}}
    ok(n.turn>=long&&!bad.length&&!stake.length,'a tower of eight sides at '+n.turn+' turns of the '+long+' cut corners '+X.min+' half tiles deep or more, a door onto each walk; at the middle of '+n.mid+' (those '+X.mid+' deep or more); none on stakes'+(bad.length||stake.length?' (not: '+bad.concat(stake).join(', ')+')':''))}
   // (its walk runs on from the straight walls into the corner unbroken: no square tower at a long corner's turns but a gate's,
   // or its holding's one great tower where no other could be it (the owner, 2026-12-07: "still incorrect and look weird not connected"))
   {const near=[],left=[];let ends=0;for(const z of walled){const p=plan(z);ends+=p.ends;for(const d of p.diags.filter(d=>d.oct)){for(const q of p.towers){const u=d.sx>0?q.x-d.x:d.x-1-q.x,v=d.sy>0?q.y-d.y:d.y-1-q.y;
      if(!q.gate&&(Math.abs(u-d.c)<=1&&v>=-2&&v<0||Math.abs(v-d.c)<=1&&u>=-2&&u<0))(q.great&&!p.towers.some(r=>!r.gate&&!r.drum&&r!==q)?left:near).push(z.name+' '+d.k)}}}
    ok(ends>0&&!near.length,'no square tower at a long corner’s turns: '+ends+' left out at all'+(left.length?'; a great tower kept, no other to be it: '+left.join(', '):'')+(near.length?'; not: '+near.join(', '):''))}
   // (a wall's end (none on seed 1's maps: every ring closes): its tower of eight sides, one door onto its walk)
   {const z=walled.find(z=>plan(z).diags.some(d=>d.oct)),p=plan(z),S=p.S;let c=null;for(let i=0;i<S*S&&!c;i++){if(!p.ring[i]||p.zone[i])continue;const x=i%S,y=(i-x)/S;if(p.ring[i+1]&&!p.ring[i-1]&&!p.ring[i-S]&&!p.ring[i+S])c={x,y,dir:[1,0]}}
    const os=c?t.DefenceArt.octas({...p,diags:[],caps:[c]}):[],o=os[0],m=o&&t.DefenceArt.octa(o,'grass','stone','stone',null,'whole'),b=o&&t.DefenceArt.octa(o,'grass','stone','stone',null,'back');
    ok(os.length===1&&o.kind==='end'&&o.doors.join()==='7'&&o.x===((c.x&~1)+1)*16&&!!m&&!!b,'a wall’s end: a tower of eight sides on its tile, its one door onto its walk (side '+(o&&o.doors)+'), drawn whole and cut away')}
   // (where it meets a river (the owner, 2026-12-07: "check if the world has river near by so it not look weird"): a moat's fill
   // is the dry land between its water and a river or lake, moat.join tiles at most: each tile beside its water or fill, the
   // world's water within join+1 tiles of it, outside, shut on the map)
   {const mo=walled.filter(z=>plan(z).moat),wet=v=>t.tiles[v]===t.T_WATER||t.tiles[v]===t.T_FORD,bad=[],fl=[];
    for(const z of mo){const p=plan(z),m=p.moat;if(m.fill.length)fl.push(z.name+' '+m.fill.length);
      const J=t.TOWN_WALL.moat.join+1,by=(v,f,k)=>{const x=v%t.MW,y=(v-x)/t.MW;for(let j=-k;j<=k;j++)for(let i=-k;i<=k;i++)if((i||j)&&f((y+j)*t.MW+x+i))return true;return false};
      if(m.fill.some(v=>p.side(v)!==1||!by(v,u=>m.water.includes(u)||m.fill.includes(u),1)||!by(v,wet,J)||!(t.SHUT[v]&4)))bad.push(z)}
    ok(fl.length>0&&!bad.length,'joined to the river by its fill: '+fl.join(', ')+' tiles'+(bad.length?' (not: '+names(bad)+')':''))}
   // (off the water (the owner, 2026-12-06: no water "through walls", a moat outside): a side moved never has more on its line than its box had)
   {const moved=walled.filter(z=>plan(z).dry),worse=moved.filter(z=>plan(z).dry.now>plan(z).dry.was);
    ok(moved.some(z=>plan(z).dry.now<plan(z).dry.was)&&!worse.length,'set off the water: '+moved.length+' rings moved, '+moved.filter(z=>plan(z).dry.now<plan(z).dry.was).map(z=>z.name+' '+Math.round(plan(z).dry.was/X.dry.water)+' → '+Math.round(plan(z).dry.now/X.dry.water)).join(', ')+' tiles of water on its line'+(worse.length?'; more at '+names(worse):''))}
   /* (the land's hand (doc/CASTLE_LAYOUT_DESIGN.md §4.3, step 2; the owner, 2026-12-07: "Yes go with 2"). Its sides are runs
      (MapPlan.runsOf): four of its box, and a step's own; each gate on one. A corner is cut along a bank (MapPlan#bank) and
      a wall steps round water or rock in its line (MapPlan#step), a tower at each step, its own wall on dry ground: less of
      its wall in water and on rock than with both off, no more water within */
   {const odd=walled.filter(z=>{const p=plan(z);return p.runs.filter(r=>!r.notch).length!==4+p.steps.length||!['N','E','S','W'].every((s,i)=>p.runs[i].side===s&&p.run(s)===p.runs[i])||!p.gates.every(g=>p.runs.some(r=>r.side===g.side&&r.line===g.line&&g.a>=r.from&&g.a+g.w-1<=r.to))});
    ok(!odd.length,'its sides are runs: four of its box in its rim’s order, one more a step, each gate on a run of its own side'+(odd.length?'; not: '+names(odd):''));
    const wetOf=()=>{let w=0,k=0,n=0;for(const z of walled){const p=plan(z),seen=new Set();for(let i=0;i<p.S*p.S;i++)if(p.ring[i]){const v=p.tile(i%p.S,(i/p.S)|0);if(v<0||seen.has(v))continue;seen.add(v);if(t.tiles[v]===t.T_WATER)w++;else if(!t.passable(t.tiles[v]))k++}
      for(let y=p.box.y0;y<=p.box.y1;y++)for(let x=p.box.x0;x<=p.box.x1;x++)if(p.side(y*MW+x)<0&&t.tiles[y*MW+x]===t.T_WATER)n++}return[w,k,n]};
    const banked=walled.filter(z=>plan(z).banks.length),stepped=walled.filter(z=>plan(z).steps.length),now=wetOf(),bad=[];let tw=0,st=0;
    for(const z of stepped){const p=plan(z);for(const b of p.bites){st++;const ends=b.side==='N'?[[b.x0,b.y0-1],[b.x1,b.y0-1]]:b.side==='S'?[[b.x0,b.y1+1],[b.x1,b.y1+1]]:b.side==='W'?[[b.x0-1,b.y0],[b.x0-1,b.y1]]:[[b.x1+1,b.y0],[b.x1+1,b.y1]];
      for(const [x,y] of ends)if(p.towers.some(q=>(q.x>>1)===(x>>1)&&(q.y>>1)===(y>>1)))tw++;
      // (its own wall: the line's half tiles in the box it left out)
      for(let y=b.y0;y<=b.y1;y++)for(let x=b.x0;x<=b.x1;x++)if(p.at(x,y)&&!t.passable(t.tiles[p.tile(x,y)]))bad.push(z.name)}}
    const B0=X.bank,S0=X.step;let off;try{X.bank=null;X.step=null;t.MapPlan.kept=new WeakMap();off=wetOf()}finally{X.bank=B0;X.step=S0;t.MapPlan.kept=new WeakMap()}
    // (a step only on a world that has the case: a stretch of a ring's line on water or rock, clear of its corners and short, with
    // dry ground behind it within its depth. The mountains' world has none: each such stretch left by the rule (MapPlan#step
    // stepsLeft), water or a building behind it, by a corner or too long; a world with none would fail it for want of the land.
    // TOWN_WALL.dryOnly (the owner, 2026-12-10: "wall should never cross the rivers"): no ring by the water, so no bank to cut
    // along, none of it in water to take out: none needed)
    const lft=walled.flatMap(z=>(plan(z).stepsLeft||[]).map(s=>z.name+' '+s.side+' '+s.why)),can=lft.filter(s=>s.endsWith('holds'));
    ok((banked.length>0||X.dryOnly&&!now[0])&&(stepped.length>0||!can.length)&&tw===2*st&&!bad.length,'the land’s hand: a corner cut along its bank at '+banked.length+' ('+names(banked)+'), a wall stepped round at '+stepped.length+' ('+names(stepped)+'): '+st+' steps, a tower at each end ('+tw+'), its own wall on dry ground'+(bad.length?' (not: '+bad.join(', ')+')':'')+(stepped.length?'':'; none on this world, every stretch left by the rule ('+lft.slice(0,8).join(', ')+')'));
    ok((now[0]+now[1]<off[0]+off[1]||X.dryOnly&&!now[0])&&now[0]<=off[0]&&now[1]<=off[1]&&now[2]<=off[2],'less of the walls in water and on rock for it: '+off[0]+' → '+now[0]+' tiles in water, '+off[1]+' → '+now[1]+' on rock; '+off[2]+' → '+now[2]+' tiles of water within the walls')}
   // (no tower in another (the owner, 2026-12-06: "make sure tower, walls battlements are correctly places and not overlap"): no gate's tower within TOWN_WALL.byGate half tiles of its shape's)
   {const crowd=walled.filter(z=>{const T=plan(z).towers;return T.some(q=>q.gate&&T.some(c=>!c.gate&&!c.end&&c!==q&&Math.max(Math.abs(c.x-q.x),Math.abs(c.y-q.y))<X.byGate))});
    ok(!crowd.length,'no gate’s tower crowds its shape’s ('+walled.reduce((n,z)=>n+plan(z).towers.length,0)+' towers)'+(crowd.length?'; not: '+names(crowd):''))}
   // (whole: every half tile of every line a wall's or a gate's (a castle's keep's ward's own wall's too: its line its curtain's, MapPlan inner); with the wall kept off water and rock, as it was, rings end there)
   // (an open side's cliff or shore no hole: its line left open on purpose, MapPlan cliff)
   const holes=p=>{const I=p.inners||[];let n=0;for(let i=0;i<p.S*p.S;i++)if(p.full[i]&&!p.ring[i]&&p.pieceAt[i]<0&&!I.some(L=>L.ring[i]||L.pieceAt[i]>=0)&&!(p.cliff&&p.cliff.has(p.tile(i%p.S,(i/p.S)|0))))n++;return n},lines=walled.reduce((a,z)=>a+plan(z).full.reduce((n,v)=>n+(v?1:0),0),0),open=walled.filter(z=>holes(plan(z))||plan(z).gaps.length);
   const ST=X.stand;let was=0;X.stand={water:false,rock:false};try{was=wet.concat(rock).filter(z=>holes(new t.MapPlan(z))>0).length}finally{X.stand=ST}
   ok(!open.length&&lines>2000&&was>0,'every ring whole: each of the '+lines+' half tiles of the '+walled.length+' lines a wall\'s or a gate\'s, no open way'+(open.length?' (not: '+names(open)+')':'')+'; kept off water and rock, '+was+' of them end there');
   // (the roads: each crossing a gate or an open way, or shut and its roads led round (MapPlan#rule); a cut corner a road crosses left square for its gate)
   const cr=walled.flatMap(z=>plan(z).cross.map(q=>[z,q])),shutAt=(z,w)=>plan(z).ways.some(y=>(y.as==='shut'||y.as==='postern')&&y.ws.includes(w)),lost=cr.filter(([z,q])=>!plan(z).open.includes(q.w)&&!shutAt(z,q.w)),gates=walled.reduce((n,z)=>n+plan(z).gates.length,0);
   ok(cr.length&&!lost.length,'every road’s crossing open, or shut and its road led round ('+cr.length+' crossings of '+walled.length+' rings: '+gates+' gates, '+cr.filter(([z,q])=>shutAt(z,q.w)).length+' shut)'+(lost.length?'; not at '+names([...new Set(lost.map(x=>x[0]))]):''));
   /* (few gates (doc/CASTLE_LAYOUT_DESIGN.md §2 rules 2 and 3, step 1; the owner, 2026-12-07: "make it like a real castle
      layout": a gate stood wherever a road or a track crossed, 62 on the 19 rings of seed 1). TOWN_WALL.gates by its kind: a
      fort or a castle one gatehouse and a postern, a city four gates; one more only where the land gives no way round (as
      'kept'). A road of a shut way runs round outside to a gate kept: no road's path over a wall, every one still from its one
      end to its other step by step, and a led road's new stretch clear of the wall, its ditch between. No estate's track
      through a wall either, but in by a postern.
      Its works' posterns (MapPlan#foots; 2026-12-07: with one gate a ring half the works outside walked over twice the
      straight way in, by the router with the walls drawn): a work whose walk in is far gets one, within its kind's count (its
      postern and the main gates it has not used), TOWN_WALL.foot.gap tiles from any other way, its walk with it at most
      foot.save of the walk before. Then, by the router, at most one work in three outside a ring walks over twice the straight
      way and 3 tiles in (tests/workerways.js WAYS_ROUND: a fort's or a castle's one postern serves one side) */
   {const G=X.gates,over=[],most=[],post=[],broke=[],close=[],tracks=[];let led=0,kept=0,shutN=0;
    for(const z of walled){const p=plan(z),g=G[z.kind]||G.other,W=p.ways,n=k=>W.filter(y=>y.as===k).length;kept+=n('kept');shutN+=n('shut')+n('postern');led+=p.led.length;
      const pn=p.gates.filter(q=>q.postern).length;
      if(n('main')>g.main||n('postern')>g.postern||pn>g.postern+Math.max(0,g.main-n('main')-n('kept'))||n('main')<Math.min(1,W.length))most.push(z);
      if(pn!==n('postern')+p.posts.length||p.gates.filter(q=>q.est).length!==p.posts.length||p.gates.some(q=>q.postern&&(q.w!==2||q.h!==2||q.road||p.towers.some(o=>o.gate&&o.gi===p.gates.indexOf(q)))))post.push(z);
      const S=new Set(p.shut),O=new Set(p.open);for(const r of t.WM.roads)if(r.path.some(v=>S.has(v)&&!O.has(v)||r.est&&p.side(v)===0&&!p.foot.has(v))){(r.est?tracks:over).push(z.name);break}
      for(const l of p.led)if(l.link.some(v=>p.side(v)===0))close.push(z.name)}
    for(const r of t.WM.roads){const Q=r.path;for(let k=1;k<Q.length;k++){const a=Q[k-1],b=Q[k];if(Math.abs(a%MW-b%MW)>1||Math.abs(Math.floor(a/MW)-Math.floor(b/MW))>1){broke.push((r.a||'')+'-'+(r.b||r.est||''));break}}
      if(r.gen&&(r.path[0]!==r.gen.path[0]&&r.path[r.path.length-1]!==r.gen.path[r.gen.path.length-1]))broke.push('ends '+r.a+'-'+r.b)}
    ok(!most.length,'no ring with more main gates or posterns than its kind’s (TOWN_WALL.gates): '+walled.reduce((a,z)=>a+plan(z).gates.length,0)+' gates on '+walled.length+' rings, '+kept+' of them kept for want of a way round'+(most.length?'; not: '+names(most):''));
    ok(led>0&&shutN>0&&!over.length,led+' roads led round, '+shutN+' ways shut: no road’s path over a wall'+(over.length?' (not: '+over.join(', ')+')':''));
    ok(!tracks.length,'no estate’s track through a wall, but in by a postern'+(tracks.length?' (not: '+tracks.join(', ')+')':''));
    {const F=X.foot,by=(a,b)=>Math.max(Math.abs(a%MW-b%MW),Math.abs(Math.floor(a/MW)-Math.floor(b/MW))),bad=[],far=[];let n=0,all=0;
     for(const z of walled){const p=plan(z),sp=t.bldSpots(z);n+=p.posts.length;
      for(const q of p.posts)if(!p.open.includes(q.w)||p.open.some(o=>o!==q.w&&by(o,q.w)<F.gap)||!(q.walk<=F.save*q.was))bad.push(z.name+' '+q.k);
      for(const l of z.lots){if(!t.ESTATES[l.k]||t.MapPlan.inner(l)||!sp[l.k]||p.side(l.y*MW+l.x)<=0)continue;const a=sp[l.k],h={x:z.x,y:z.y+10},st=Math.hypot(a.x-h.x,a.y-h.y)/TL,w=t.wayFind(a.x,a.y,h.x,h.y);
       let d=0;if(w){let v=Math.floor(a.y/TL)*MW+Math.floor(a.x/TL);for(const c of w){d+=Math.hypot(c%MW-v%MW,Math.floor(c/MW)-Math.floor(v/MW));v=c}}all++;if(!w||d>2*st+3)far.push(z.name+' '+l.k+' '+(w?d.toFixed(0):'no way')+' for '+st.toFixed(0))}}
     ok(n>0&&!bad.length,n+' works’ posterns: each open, '+F.gap+' tiles from any other way, its work’s walk at most '+F.save+' of the walk before'+(bad.length?' (not: '+bad.join(', ')+')':''));
     // (one in five till the castles' curtains grew: a castle keeps one main gate and one postern, each set where it saves the worst walk most: 18 of 65, 2026-12-31)
     ok(all>0&&far.length*3<=all&&!far.some(s=>s.includes('no way')),'by the router, at most one work in three outside a ring walks over twice the straight way and 3 tiles in: '+far.length+' of '+all+(far.length?' ('+far.join(', ')+')':''))}
    ok(!broke.length,'every road whole, step by step from end to end, a led one still to the end it had'+(broke.length?' (not: '+broke.slice(0,4).join(', ')+')':''));
    ok(!close.length,'no new stretch on a wall’s line'+(close.length?' (not: '+close.join(', ')+')':''));
    ok(!post.length&&walled.some(z=>plan(z).gates.some(q=>q.postern)),'a postern a tile wide, no towers of its own, no great road’s'+(post.length?' (not: '+names(post)+')':''));
    // (towers at even spacing: no straight run of wall between two towers of a side longer than TOWN_WALL.span tiles, but where no wall stands to take one)
    const long=[];for(const z of walled){const p=plan(z);for(const s of ['N','E','S','W']){const ns=s==='N'||s==='S',on=[...new Set(p.towers.map(q=>{const a=ns?q.x:q.y,[x,y]=p.row(s,a,0);return x===q.x&&y===q.y?a:-1}).filter(a=>a>=0))].sort((a,d)=>a-d);
      for(let k=1;k<on.length;k++){let run=true;for(let a=on[k-1]+1;a<on[k];a++)if(!p.straight(s,a)){run=false;break}if(run&&on[k]-on[k-1]>2*X.span+4)long.push(z.name+' '+s+' '+(on[k]-on[k-1])/2)}}}
    ok(!long.length,'towers at even spacing: no run of wall between two towers of a side longer than '+X.span+' tiles (and the two a tower may stand off its place)'+(long.length?'; not: '+long.slice(0,5).join(', '):''));
    // (settled once the world is laid out: a heart's well and stalls are stood after the roads are led and make each plan anew,
    // but no ring's line or ways move, so nothing is led again in play: RingRoads.sync, mark)
    {const R=t.RingRoads,h=()=>t.WM.roads.map(r=>r.path.length+':'+r.path[r.path.length>>1]).join(','),was=R.want()===R.sig(),h0=h(),again=R.sync();
     ok(was&&!again&&h()===h0,'the roads are settled once the world is laid out: nothing is led again in play')}
    // (taken up and led again alike, as a loaded game leads them: on the ground as it was first, before the pens grew and the
    // outposts held theirs (lots.js occRebuild); off: none led, every road as the generator laid it)
    const sig=()=>t.WM.roads.filter(r=>!r.est).map(r=>r.path.length+':'+r.path[r.path.length>>1]).join(','),s0=sig(),n0=t.WM.roads.filter(r=>r.gen).length;t.tracksUp(t.WM);t.RingRoads.up();const bare=t.WM.roads.every(r=>!r.gen),s1=sig();
    t.occRebuild();t.Router.holdings();
    ok(bare&&s1!==s0&&sig()===s0&&t.WM.roads.filter(r=>r.gen).length===n0&&n0>0,'taken up, every road as the generator laid it; led again, the same '+n0+' roads by the same ways')}
   ok(walled.every(z=>plan(z).open.length>0),'every ring has a way in');
   const city=walled.filter(z=>z.kind==='city'),cg=city.map(z=>plan(z).cross.filter(q=>q.g).length),cc=city.map(z=>plan(z).cross.length);
   ok(cg.reduce((a,b)=>a+b,0)*2>cc.reduce((a,b)=>a+b,0),'the cities’ roads mostly through gatehouses ('+cg.reduce((a,b)=>a+b,0)+' of '+cc.reduce((a,b)=>a+b,0)+' crossings)')}
  // ---- shut on the router's layer; the way in by a gate
  const h=t.townBy('Ashford'),r=t.TownWall.of(h),mx=(r.x0+r.x1)/2,my=(r.y0+r.y1)/2;
  ok(r.shut.every(i=>t.SHUT[i]&4)&&r.gates.every(i=>!(t.SHUT[i]&4)),h.name+' ('+(r.x1-r.x0+1)+' × '+(r.y1-r.y0+1)+' tiles): its walls shut ('+r.shut.length+' tiles), its gates open ('+r.gates.length+')');
  {const onPath=new Set((t.WM.roads||[]).flatMap(q=>q.path));ok(r.gates.some(i=>onPath.has(i)),'a gate on a road’s own path through its wall');
   /* (each road painted straight through its gate's middle (gfx/worldart.js wallLead; the owner, 2026-12-07: "make sure ... the
      gates are connected to road correctly"): at a gate a tile wide, the road as painted from half a tile in to a tile out, its
      middle within 2 px of the gate's; till then up to 10 px off it at 57 of 62, crossing the wall aslant) */
   {const AP={tramples:[]};t.artGenPlan(AP,()=>{},true);const O={N:[0,-1],S:[0,1],W:[-1,0],E:[1,0]},bad=[];let n=0;
    for(const z of walled){const p=plan(z);for(const g of p.gates){if((g.side==='N'||g.side==='S'?g.w:g.h)!==2||g.postern||!p.arms.some(a=>a.kept&&a.ws.includes(p.tile(...p.row(g.side,g.a,0)))))continue;/* (a gate a road runs through: no postern) */n++;const [cx,cy]=p.px(g.x+g.w/2,g.y+g.h/2),[ux,uy]=O[g.side];
      for(const s of [-8,0,8,16]){const [qx,qy,d]=t.artRoadNear(AP,cx+ux*s,cy+uy*s),a=Math.abs((qy-cy)*ux-(qx-cx)*uy);if(d>12||a>2){bad.push(z.name+' '+g.side+' '+s+': '+(d>12?'none':a.toFixed(1)+' px'));break}}}}
    ok(n>20&&!bad.length,'each road painted straight through its gate’s middle ('+n+' gates a tile wide'+(bad.length?'; not: '+bad.slice(0,4).join(', '):'')+')')}
   /* (a walled holding's centre without walls of its own (lots.js lotSpec ring; the owner, 2026-12-07: "remove the wall that
      embeded in the holding buildings sprites": a keep's or a citadel's curtain and towers stood within the ring): its model as
      an unwalled one's, every culture's keep, walled or a capital's citadel: its curtain left out, a cart and a crate in its yard
      instead) */
   {const sp=walled.map(z=>t.lotSpec(z,z.lots.find(l=>l.k==='centre')));ok(sp.every(q=>q.ring),'every walled holding’s centre drawn without walls of its own ('+sp.length+')');
    const sig=q=>JSON.stringify(q.parts.map(p=>p.name).sort()),bad=[];
    for(const culture of ['vale','karn','sylvan','ashgor'])for(const [type,x] of [['keep',{fort:2}],['citadel',{capital:true}]]){const b0={type,culture,seed:3},a=t.PX.buildingModelSpec(Object.assign({},b0,x,{ring:true}));
      if(type==='keep'){if(sig(a)!==sig(t.PX.buildingModelSpec(Object.assign({},b0,{fort:0}))))bad.push(culture+' '+type)}else{const c=t.PX.buildingModelSpec(Object.assign({},b0,x)),N=new Set(c.parts.map(p=>p.name));if(!(a.parts.length<c.parts.length&&a.parts.every(p=>N.has(p.name)||/^[pb]\d+$/.test(p.name))))bad.push(culture+' capital')}}
    ok(!bad.length,'its model as an unwalled one’s (every culture’s keep), a capital’s with its curtain left out'+(bad.length?'; not: '+bad.join(', '):''))}
   // (each gate between both its towers, but where a corner's stands a tile off one side, its tower there (MapPlan#stand; till
   // 2026-12-07 a side's tower took a gate's place and was then not raised either: 24 of 62 with one)
   {let n=0;const one=[];for(const z of walled){const p=plan(z);p.gates.forEach(g=>{if(g.postern)return;n++;const W=g.side==='N'||g.side==='S'?g.w:g.h;
      for(const q of [g.a-1,g.a+W]){const [x,y]=p.row(g.side,q,0);if(p.towers.some(o=>o.x===x&&o.y===y))continue;if(!p.shape.towers.some(([a,b,gap=2])=>gap<=2&&Math.max(Math.abs(a-x),Math.abs(b-y))<X.byGate))one.push(z.name+' '+g.side)}})}
    ok(n&&!one.length,'each of '+n+' gates between its two towers, or a corner’s'+(one.length?'; not: '+one.slice(0,4).join(', '):''))}
   // (closed all round: from outside, its middle reached only through a gate or an open way, even stepping corner to corner; from
   // beyond a moat's water, its bridges to its gates)
   const leak=walled.filter(z=>{const q=t.TownWall.of(z),e=1+(q.plan.moat?X.moat.width+X.moat.join+1:0),wall=new Set(q.shut.concat(q.gates)),seen=new Set(),st=[[q.x0-e,q.y0-e]];
     while(st.length){const [x,y]=st.pop(),i=y*MW+x;if(x<q.x0-e||y<q.y0-e||x>q.x1+e||y>q.y1+e||x<0||y<0||x>=MW||y>=t.MH||seen.has(i)||wall.has(i)||!t.walkTile(i)||t.SHUT[i]&2)continue;seen.add(i);if(x===z.tx&&y===z.ty+1)return true;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(dx||dy)st.push([x+dx,y+dy])}return false});
   ok(!leak.length,'every ring closed, wading too: from outside, its middle reached only by a gate or an open way'+(leak.length?'; not: '+names(leak):''))}
  {const out={x:(r.x0-6)*TL,y:my*TL},p=t.findPath(out.x,out.y,h.x,h.y+12,30);ok(p&&p.some(i=>r.gates.includes(i))&&!p.some(i=>r.shut.includes(i)),'the way in from outside ('+(p&&p.length)+' tiles): by a gate, over no wall');
   const gx=i=>Math.min(...r.gates.map(g=>Math.abs(g%MW-i))),mw=r.plan.moat?X.moat.width:0,w=r.parts.filter(q=>q.y===r.y1&&r.plan.side(q.i-MW)<0&&[1,2].every(k=>t.passable(t.tiles[q.i+(k+mw)*MW])&&!(t.SHUT[q.i+(k+mw)*MW]&4))).sort((a,b)=>gx(b.x)-gx(a.x))[0],o={x:(w.x+.5)*TL,y:(w.y+mw+2.5)*TL};/* (from beyond its moat, 2026-12-10; its straight wall, the town behind it, the moat's water no wider there: not a cut corner's, Ashford's on dry ground) */for(let k=0;k<80;k++)t.walk(o,0,-1,1);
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
     if(q.k==='gate'){gates++;if(q.of.road){roads++;if(D.type(q)!==DF.base.road[lv])odd.push(x.name+' '+q.name)}else if(D.type(q)!==(q.of.postern?DF.base.postern:DF.base.gate)[lv])odd.push(x.name+' '+q.name)}
     if(q.k==='tower'&&!q.great&&D.type(q)!==(DF.base.at[q.place]||DF.base.tower)[lv])odd.push(x.name+' '+q.name)
     if(q.k==='tower'&&(q.place==='road')!==!!(q.of.gate&&q.of.road))odd.push(x.name+' '+q.name+' place')}}
   ok(!odd.length&&roads>0&&n.road>0&&n.corner>0,'on the map: a tower\'s type by its place ('+Object.keys(n).map(k=>n[k]+' '+k).join(', ')+'), '+roads+' of '+gates+' gates a great road\'s, the greater gate and gate towers there'+(odd.length?'; not: '+odd.slice(0,5).join(', '):''))}
  /* ---- a wall as wide as a deck, and aslant across a cut corner (the owner, 2026-12-06, with two boards: "the wall with
     battlement should be bigger the wall should also have diagonal variant") */
  {const TT=t.TILE,SA=t.SETTLE_ART,cities=walled.filter(z=>plan(z).diags.length),bad=[];let fores=0,ds=0;
   for(const z of walled){const p=plan(z),S=p.S,sh=new Set(p.shut);for(let j=0;j<S*S;j++){if(!p.fore[j])continue;fores++;const x=j%S,y=(j-x)/S,hj=p.host[j];
     if(p.inside(x,y)||p.full[j]||p.zone[j]||hj<0||!p.ring[hj]||p.tile(x,y)!==p.tile(hj%S,(hj-hj%S)/S)||!sh.has(p.tile(x,y))&&t.walkTile(p.tile(x,y)))bad.push(z.name+' '+x+','+y)}
    for(let j=0;j<S*S;j++)if(p.block[j]){const q=p.towers[p.block[j]-1];if(p.tile(j%S,(j-j%S)/S)!==p.tile(q.x,q.y)||!p.body(j%S,(j-j%S)/S))bad.push(z.name+' tower '+j)}}
   // (off: the wall half a tile thick, a cut corner a stair; the same line, towers, gates and tiles shut either way)
   const same=walled.filter(z=>{const p=plan(z);X.deck=false;let q;try{q=new t.MapPlan(z)}finally{X.deck=true}return !q.fore.some(v=>v)&&!q.diags.length&&q.shut.join()===p.shut.join()&&q.open.join()===p.open.join()&&q.ring.join('')===p.ring.join('')&&q.towers.length===p.towers.length+p.ends&&q.gates.length===p.gates.length});
   ok(fores>500&&!bad.length&&same.length===walled.length,'a wall its tile of the map whole: '+fores+' half tiles of its outer half, each on a tile its line shuts (or rock or deep water no one walks), a tower its whole tile; with the deck off the same line, towers (and a cut corner’s two at its ends, its tower astride it then), gates and tiles shut, at all '+same.length+(bad.length?'; not: '+bad.slice(0,4).join(', '):''));
   // (a cut corner: no outer half in its square; its band's south edge meets the straight wall's at both its ends)
   const ends=[];for(const z of cities){const p=plan(z),S=p.S;for(const d of p.diags){ds++;const c=d.c*TT,xa=(d.x+d.sx*d.c)*TT,xb=d.arc&&d.sy<0?(d.x-2*d.sx)*TT:d.x*TT,ya=t.MapPlan.southAt(d,xa),yb=t.MapPlan.southAt(d,xb);let f=0;for(let j=0;j<S*S;j++)if(p.zone[j]===p.diags.indexOf(d)+1&&p.fore[j])f++;
     if(f||ya!==d.y*TT+(d.sy>0?0:2*TT)||yb!==d.y*TT+(d.sy>0?c:d.arc?-c:2*TT-c))ends.push(z.name+' '+d.k)}}
   ok(cities.length>=3&&ds>=8&&!ends.length,'a cut corner aslant: '+ds+' corners at '+cities.length+' cities, each a band '+2+' half tiles deep north to south, square on to the wall at both its ends'+(ends.length?'; not: '+ends.join(', '):''));
   // (its picture: the corner in strips, each by its own ground line, none of its tiles drawn as a stair; a southern corner's parapet before the man on it; but where a tower astride it stands on its band's south edge)
   // (a southern corner with no tower of eight sides at its middle: one 11 half tiles deep or more has its middle's strips cut
   // away by it (DefenceArt.octas, counted above); the mountains' world made Ashford's first southern corner one such)
   const solo=q=>plan(q).diags.find(d=>d.sy<0&&!t.DefenceArt.octas(plan(q)).some(o=>o.d===d&&o.kind==='mid')),
     z=cities.find(solo)||cities.find(q=>plan(q).diags.some(d=>d.sy<0))||cities[0],p=plan(z),ring=t.TownWall.of(z),A=t.TownWall.art(z,ring).slice(0,p.art.pieces.length)/* (its own: a ward's after it, Ashford's on dry ground, 2026-12-10) */,[ox,oy]=p.px(0,0),st=A.filter(q=>q.strip&&!q.crest),cr=A.filter(q=>q.strip&&q.crest),d=solo(z)||p.diags.find(d=>d.sy<0)||p.diags[0];
   const big=A.filter(q=>ring.plan.pieces.some(o=>o.k==='tower'&&o.name===p.art.pieces[A.indexOf(q)].piece)),wideT=big.every(q=>q.w>=TT);
   // (a strip a tower stands before (a short corner's end, under its tower's overhang: Ashford's on dry ground, 2026-12-11): its foot the tower's, not counted)
   const hid=q=>big.some(b=>q.x+q.w/2>=b.x&&q.x+q.w/2<=b.x+b.w&&b.foot>=q.foot),
     oc=t.DefenceArt.octas(p).filter(o=>o.d===d),mine=st.filter(q=>q.strip===d.k+1),lines=mine.filter(q=>{const X=(q.x+q.w/2-ox)*2;return!hid(q)&&!oc.some(o=>t.DefenceArt.inOcta(o,X,t.MapPlan.southAt(d,X)-2))}).map(q=>(q.foot-oy)*2-t.MapPlan.southAt(d,(q.x+q.w/2-ox)*2));
   ok(mine.length>=d.c*TT/SA.strip&&mine.every(q=>q.w<=SA.strip/2+2)&&lines.every(v=>Math.abs(v)<=SA.strip+2)&&(d.sy>0||cr.some(q=>q.strip===d.k+1))&&big.length>0&&wideT,
    'its picture at '+z.name+': corner '+d.k+' in '+mine.length+' strips '+SA.strip/2+' px wide, each by its band\'s south edge there (off by '+Math.max(...lines.map(Math.abs)).toFixed(1)+' at most)'+(d.sy<0?', its parapet a piece before the man on it':'')+'; '+big.length+' towers a tile wide');
   ok(p.art&&[...t.DefenceArt.kept.entries()].filter(([k])=>k[0]==='A').every(([,R])=>R.fit&&R.fit.u===1&&R.fit.v===1&&R.fit.z===1),'a corner\'s model is drawn at its own size')}
  /* ---- whole and clear (the owner, 2026-12-06: "make sure there is no gap on walls and no overlap trees and walls ... Make sure
     the walls are aligned"): a round wall laid as eight sides, its corners aslant; no building of the holding left in a line; a
     wall in water shows an arch at its foot; a timber gate's walk across; nothing of the land's nature against a wall's picture */
  {const TT=t.TILE,round=walled.filter(z=>plan(z).trace==='round'),eight=round.filter(z=>{const p=plan(z);return p.laid==='cut'&&p.diags.length>=2&&p.diags.every(d=>d.c>=3&&d.c%2===1)});
   ok(round.length>0&&eight.length===round.length&&walled.every(z=>plan(z).trace==='round'||plan(z).laid===plan(z).trace),'a round wall is eight sides on the map, its corners cut '+X.oct+' of its shorter side and drawn aslant ('+round.map(z=>z.name+' '+plan(z).diags.length+' x '+plan(z).diags[0]?.c).join(', ')+'; a corner a road crosses square for its gate)');
   const held=walled.filter(z=>plan(z).inLine().length),more=walled.filter(z=>plan(z).more.length);
   ok(!held.length,'no building of its holding stands in a line: one that would is taken inside it, the ring laid again ('+more.length+' rings: '+names(more.slice(0,4))+')'+(held.length?' — not: '+names(held):''));
   // (a wall's south face in water: an arch with a grille at its foot; none such with TOWN_WALL.dryOnly, the owner, 2026-12-10:
   // "wall should never cross the rivers": its arch drawn all the same)
   {const z=walled.find(v=>{const p=plan(v);return p.ring.some((r,i)=>r&&p.wet(i%p.S,(i/p.S)|0))}),p=z&&plan(z),cv=document.createElement('canvas');cv.width=cv.height=32;const g=cv.getContext('2d');let wetN=0;if(p)for(let i=0;i<p.S*p.S;i++)if(p.ring[i]&&p.wet(i%p.S,(i/p.S)|0))wetN++;
    t.DefenceArt.culvert(g,8,24,20);const d=g.getImageData(0,0,32,32).data;let dark=0,below=0;for(let y=0;y<32;y++)for(let x=0;x<32;x++)if(d[(y*32+x)*4+3]){dark++;if(y>=24||x<8||x>=24)below++}
    // (a hole through the wall's picture, the owner, 2026-12-06: "Make gate more realistic like transparent not dark": on a solid face its arch is open but for its bars)
    g.fillStyle='#888';g.fillRect(0,0,32,32);t.DefenceArt.culvert(g,8,24,20);const e=g.getImageData(0,0,32,32).data;let hole=0,out=0;for(let y=0;y<32;y++)for(let x=0;x<32;x++)if(!e[(y*32+x)*4+3]){hole++;if(y>=24||y<14||x<11||x>=21)out++}
    ok((X.dryOnly?!z:wetN>0)&&dark>20&&!below&&hole>20&&!out,'a wall standing in water ('+(z?wetN+' half tiles of '+z.name+'\'s':'none: TOWN_WALL.dryOnly')+') shows an arch at its south face\'s foot: a rim and bars of '+dark+' px, within its tile and over its ground line, '+hole+' px of it a hole the water shows through')}
   // (the battlement and the passage by the owner's boards, 2026-12-06: blocks broad enough to read from the map's height; a gate you see through)
   {const W=t.DEFENCES.wall,PS=t.SETTLE_ART.pass,bad=['stone','great'].filter(k=>!(W[k].thick>=3&&W[k].crown[0]>W[k].crown[1]&&W[k].crown[0]>=2*W[k].thick));
    ok(!bad.length&&PS.floor[0]<.5&&PS.floor[1]<PS.floor[0]&&PS.veil<.5&&PS.side<.5&&t.SETTLE_ART.gap>=1,'a stone wall\'s battlement: a parapet '+W.stone.thick+' px thick, its merlons '+W.stone.crown[0]+' long (longer than high), the top between them '+t.SETTLE_ART.gap+' tones under theirs; a gate\'s passage thin enough to see through ('+PS.floor.join(' to ')+')'+(bad.length?': '+bad.join():''))}
   // (a timber gate in a wide wall: its walk's planks across, from tower to tower)
   {const bx=c=>{const n=[];PX.DEFENCE.gates.posts(c,(name,...a)=>n.push([name,...a]));return n},row={mat:'log'},c={T:32,row,gw:32,z:23},dk=bx({...c,deck:14}).filter(q=>q[0]==='gd'),no=bx(c).filter(q=>q[0]==='gd');
    ok(dk.length===1&&dk[0][3]===0&&dk[0][4]>=c.T-4&&dk[0][6]===14&&!no.length,'a timber gate in a wide wall: planks across at its walk\'s height, as deep as its wall ('+(dk[0]?dk[0].slice(1,7).join(' '):'none')+'); in a thin one its beam alone')}
   // (a palisade as whole as stone, the owner, 2026-12-07: "Can you fix other tower and walls, battlement to have the same quality as stone one?")
   {const W=t.DEFENCES.wall,Tw=t.DEFENCES.tower,pa=W.palisade,dr=t.SETTLE_ART.door,st=PX.DEFENCE.styles.ashgor.wall.stone,base=t.DEFENCES.base,
     tws=[...new Set([base.tower[1],base.great[1],...Object.values(base.at).map(a=>a[1])])].map(k=>Tw[k]),gt=t.DEFENCES.gate[base.gate[1]],
     parts=[],boxes=[],c={T:32,out:3,z:pa.z+pa.over,row:Tw.hoard,wall:pa,mat:'log',walk:'boards',crown:(...a)=>boxes.push(['crown',...a])};
    PX.DEFENCE.towers.hoard(c,(...a)=>boxes.push(a),parts,[]);const top=Math.max(...boxes.map(q=>q[6]||0));
    ok(pa.kerb>0&&pa.rail&&pa.watch&&pa.crown[3]>0&&pa.thick>=3&&pa.top==='boards'&&pa.bind.length&&st.rail&&st.top==='boards'&&PX.MODEL_MAT.includes('boards'),
      'a palisade’s battlement: logs cut at two heights ('+pa.crown.join(' ')+'), '+pa.thick+' px thick, a railed walk of boards, ropes on its face, its watch; its towers '+pa.over+' px over the walk (raised where a door needs more, DefenceArt.fit: '+dr.size[1]+' high); the Horde’s stakes the same');
    ok(tws.every(r=>!r.roof)&&tws.filter(r=>r.look==='square').every(r=>r.mat==='log')&&gt.look==='house'&&gt.arch&&gt.arch[2]==='sq'&&!parts.length&&boxes.some(q=>q[0]==='crown')&&top>c.z-7,
      'its towers open on top ('+tws.map(r=>r.id+' '+r.look).join(', ')+'), a corner’s a jutting deck in a parapet of stakes, its posts over it; its gate a gatehouse of stakes, a square opening')}
   // (PX.TileMask#any: any pixel of a box set)
   {const m=new PX.TileMask(4,4,16);m.fill(10,10,3,3);m.fill(32,32,16,16);
    ok(!m.any(0,0,9,9)&&m.any(0,0,10,10)&&m.any(12,12,20,20)&&!m.any(13,13,31,31)&&m.any(13,13,32,32)&&m.any(40,40,400,400)&&!m.any(-50,-50,9,60)&&!m.any(48,0,63,31),'a mask answers whether any pixel of a box is set, across its tiles and past its edges')}
   /* (the walls' picture mask (TownWall.picOf, TOWN_WALL.rise): it covers the walls' own pictures, and nothing the land grows
      (gfx/worldterrain.js terrainProps) stands with its picture's box over it) */
   {const WA=t.WorldArt;WA.plan=null;const PL=WA.ensure(),Wm=PL.wall,woods=z=>{const b=plan(z).box;let n=0;for(let y=b.y0;y<=b.y1;y++)for(let x=b.x0;x<=b.x1;x++)if(t.tiles[y*MW+x]===t.T_FOREST)n++;return n};
    const pick=[...new Set([walled.slice().sort((a,b)=>woods(b)-woods(a))[0],round[0]])],res=[];let props=0,hit=0;
    for(const z of walled){const A=t.TownWall.art(z,t.TownWall.of(z));let art=0,out=0;
     for(const q of A){if(!q.solid&&!q.crest)continue;const d=q.img.getContext('2d').getImageData(0,0,q.img.width,q.img.height).data,W2=q.img.width,X0=Math.round(q.x),Y0=Math.round(q.y);
      for(let y=0;y<q.h;y++)for(let x=0;x<q.w;x++)if(d[(2*y*W2+2*x)*4+3]){art++;if(!Wm.at(X0+x,Y0+y))out++}}
     res.push([z.name,art,out])}
    // (and the way before each main gate, bare: TOWN_WALL.approach)
    {const X1=X.approach,off=[];let n=0;for(const z of walled)for(const [x0,y0,x1,y1] of plan(z).fores()){n++;let all=(x1-x0+1)*(y1-y0+1)>=(2*X1.side+1)*X1.long;for(let y=y0*TT+4;y<(y1+1)*TT;y+=8)for(let x=x0*TT+4;x<(x1+1)*TT;x+=8)if(!Wm.at(x,y)||!PL.clear.at(x,y))all=false;if(!all)off.push(z.name)}
     ok(n>=walled.length&&!off.length,'the way before each of '+n+' main gates kept bare, '+(2*X1.side+1)+' tiles wide and '+X1.long+' long'+(off.length?'; not: '+off.join(', '):''))}
    for(const z of pick){const b=plan(z).box,C=WA.rect(0,0)[2],m=X.rise.tower+TT;
     for(let cy=Math.floor((b.y0*TT-m)/C);cy<=Math.floor(((b.y1+1)*TT+m)/C);cy++)for(let cx=Math.floor((b.x0*TT-m)/C);cx<=Math.floor(((b.x1+1)*TT+m)/C);cx++){if(cx<0||cy<0||cx>=WA.cols||cy>=WA.rows)continue;
      const [x0,y0,w,hh]=WA.rect(cx,cy),cv=document.createElement('canvas');cv.width=w;cv.height=hh;const rec={fine:2};t.runGen(t.paintSteps(PL,x0,y0,w,hh,cv.getContext('2d',{willReadFrequently:true}),0,0,rec));
      for(const q of rec.props){props++;const ax=q.x-q.ax/2,ay=q.y-q.ay/2;if(Wm.any(Math.floor(ax),Math.floor(ay),Math.floor(ax+q.s.width/2-1),Math.floor(ay+q.s.height/2-1)))hit++}}}
    const worst=res.slice().sort((a,b)=>b[2]/b[1]-a[2]/a[1])[0],arts=res.reduce((a,q)=>a+q[1],0);
    ok(res.length===walled.length&&arts>100000&&res.every(q=>q[1]>0&&q[2]/q[1]<.02),'the walls\' picture mask covers their pictures: '+(100-100*res.reduce((a,q)=>a+q[2],0)/arts).toFixed(1)+'% of '+arts+' px at '+res.length+' holdings ('+worst[0]+' the least, '+(100-100*worst[2]/worst[1]).toFixed(1)+'%)');
    ok(props>1000&&!hit,'no tree, bush or rock against a wall: of '+props+' things the land grows round '+names(pick)+', '+hit+' with its picture over a wall\'s')}}
  /* ---- the towers' doors, by their rules (the owner, 2026-12-08: "all tower should have door in many variants. And the door should
     have the same size as well"; 2026-12-09: "the door should connected to the path or battlements. Design and make rules so that
     the generation always follow this rule"; gfx/defenceart.js DefenceArt.fit, doc/FORTIFICATIONS_DESIGN.md §7 "Tower doors: the
     rules"): each to its wall's walk or the holding's ground; a walk door's sill on walk floor joined to the walk (in plan, and
     in its picture: the row under it floor); a landing's parapet round it; a ground door's tile open and joined to a gate; none
     toward the country; each the octa's size, its frame under its top; its look by its tile, the same drawn again */
  // (a plan point's u + v about cut corner q's corner: its outer face at (c - 2) tiles, its inner at c)
  const jsum=(q,x,y)=>(q.sx>0?x-q.x*t.TILE:q.x*t.TILE-x)+(q.sy>0?y-q.y*t.TILE:q.y*t.TILE-y);
  {const DR=t.SETTLE_ART.door,[dw,dh]=DR.size,F=DR.frame,BD=PX.DEFENCE.body,TL2=t.TILE,all=[],bad={to:[],sill:[],floor:[],px:[],rim:[],ground:[],country:[],oct:[],blind:[]},bl=[],tall=[],ban=[],size=[],looks={},miss={};
   const at=(z,c)=>z.name+' '+c.q.x+','+c.q.y+' '+c.row.look,hi=D=>{const q=[...Array(dw).keys()].map(i=>t.DefenceArt.doorAt(D,i,D.z,'round')).filter(Boolean);return q.length===dw?Math.max(...q.map(v=>v.up)):-1};
   // (a plan cell of open ground inside joined to a gate's way in, found again here: the map's tile walkable, not shut, not built on)
   const opened=(p,x,y)=>{const i=p.tile(x,y);return i>=0&&t.walkTile(i)&&!(t.SHUT&&t.SHUT[i]&7)&&!t.MapPlan.built(i)},joined=(p,x,y)=>{const S=p.S,seen=new Uint8Array(S*S),q=[[x,y]],gin=new Set();
     for(const g of p.gates)for(let j=0;j<(g.side==='N'||g.side==='S'?g.w:g.h);j++){const [u,v]=g.side==='N'?[g.x+j,g.y+g.h]:g.side==='S'?[g.x+j,g.y-1]:g.side==='W'?[g.x+g.w,g.y+j]:[g.x-1,g.y+j];gin.add(v*S+u)}
     while(q.length){const [u,v]=q.pop(),i=v*S+u;if(u<0||v<0||u>=S||v>=S||seen[i]||p.ring[i]||!p.inside(u,v)||!opened(p,u,v))continue;seen[i]=1;if(gin.has(i))return true;q.push([u+1,v],[u-1,v],[u,v+1],[u,v-1])}return false};
   for(const z of walled){const p=plan(z),A=t.TownWall.art(z,t.TownWall.of(z)),ring=(x,y)=>x>=0&&y>=0&&x<p.S&&y<p.S&&(!!p.ring[y*p.S+x]||!!(p.fore&&p.fore[y*p.S+x]));
    for(const c of p.art.towers.filter(c=>c.drawn)){all.push(c);const L=c.row.look,P=c.T,g=c.out,wz=c.wall.z,n=P/TL2,sy=c.y+n;looks[L]=looks[L]||0;for(const k of c.miss)miss[k]=(miss[k]||0)+1;
     {const js=[...Array(n).keys()],gt=x=>p.gates.some(q=>x>=q.x&&x<q.x+q.w&&sy>=q.y&&sy<q.y+q.h),out=js.some(j=>!ring(c.x+j,sy)&&!p.inside(c.x+j,sy)&&!gt(c.x+j))&&!js.some(j=>ring(c.x+j,sy)&&!gt(c.x+j)&&!(p.zone&&p.zone[sy*p.S+c.x+j]>0));
      if(c.blind)bl.push(c);if(!!c.blind!==out||c.blind&&c.doors.some(d=>d.diag==null))bad.blind.push(at(z,c)+(c.blind?' blind, '+c.doors.length+' doors':' not blind'))}
     if(!c.doors.length)continue;looks[L]++;const m=t.DefenceArt.raws.get(c.base),I=m&&m.px;
     for(const d of c.doors){const w=at(z,c)+' '+d.side+' '+d.to;if(d.to!=='walk'&&d.to!=='ground'){bad.to.push(w);continue}if(hi(d)!==dh)size.push(w);
      if(d.to==='ground'){const [x,y]=d.tile;if(d.z!==0)bad.sill.push(w);if(!p.inside(x,y)||ring(x,y))bad.country.push(w);if(!opened(p,x,y)||!joined(p,x,y))bad.ground.push(w);continue}
      if(d.z!==wz)bad.sill.push(w);if(wz+dh+F+(BD[L].head||0)+1>c.z)tall.push(w);
      // (its opening over floor joined to the walk: a landing's, the floor before each column clear of its parapet's foot and the walk
      // into it 4 px at least; its front's, over its wall's walk run on south; a lookout's, on the walk before its hut)
      const cl=[...Array(dw).keys()].map(i=>d.x0+i);
      if(d.land){const e=d.land,y=c.ways[d.side];if(!y||cl.some(u=>P+g-e.pt-d.foot(u)<e.ph+2)||P-e.pt-Math.max(P+g-e.d,y[0])<4)bad.floor.push(w);
        // (its parapet round it: from its wall's south one round its outer edge and along its south edge, to its bay's side)
        const bx=[],rec=(...a)=>bx.push(a);rec.prism=(...a)=>bx.push(['prism',...a]);PX.DEFENCE.towers[L](c,rec,[],[]);const tl=bx.filter(q=>q[0]==='tl'),W=d.side==='W',ex=W?-g:P+g;
        if(!tl.some(q=>(W?q[1]===ex:q[2]===ex)&&q[3]<=P-e.pt&&q[4]>=P+g)||!tl.some(q=>q[4]===P+g&&q[3]===P+g-e.pt&&(W?q[1]<=-g&&q[2]>=-g+e.k:q[1]<=P+g-e.k&&q[2]>=P+g)))bad.rim.push(w)}
      else if(d.hut){if(!(ring(c.x,sy)||c.hut+3<=P-2)||![...Array(n).keys()].every(j=>ring(c.x+j,c.y+n-1)))bad.floor.push(w)}
      // (on its cut toward a cut corner's wall (J1): each column's foot on that wall's walk between its parapet and its rail)
      else if(d.diag!=null){const q=p.diags.find(q=>q.k===d.diag),r=t.DefenceArt.rowOf(p.def,q,p.S),lo=q.c*TL2-2*TL2+t.DefenceArt.across(r),hi=q.c*TL2-(r.kerb?(r.rail?3:2):0);
        if(cl.some(u=>{const s=jsum(q,c.x*TL2+u+.5,c.y*TL2+d.foot(u)+.5);return s<lo-1||s>hi+1}))bad.floor.push(w)}
      else if(cl.some(u=>{const x=c.x+Math.floor(u/TL2);return !ring(x,sy)||p.gates.some(q=>x>=q.x&&x<q.x+q.w&&sy>=q.y&&sy<q.y+q.h)}))bad.floor.push(w);
      if(!ring(c.q.x,c.q.y))bad.country.push(w);
      // (in its picture: the row under its sill a top at its walk's height (its landing's or the walk's), not a parapet nor empty)
      if(!d.hut&&d.diag==null&&I)for(const u of cl){const X=m.o[0]+u,Y=t.DefenceArt.sill(d,u-d.x0,d.z,c.v.arch,m.o[0],m.o[1],{fi:I.fi,F:I.F,w:m.img.width}).y+1,i=Y*m.img.width+X,fc=I.F[I.fi[i]];if(!fc||fc.cls!=='top'||Math.abs(I.z[i]-wz)>1){bad.px.push(w+' col '+u);break}}}
     if(c.ban)for(const d of c.doors)for(let i=-F;i<dw+F;i++){const x=d.x0+i;if(d.foot(x)!=null&&x>=P/2-5&&x<P/2+5)ban.push(at(z,c)+' '+d.side)}}
    // (an octa's doors (D7): each on a side it is walked through, seen from the front)
    for(const o of t.DefenceArt.octas(p)){o.doors.forEach((k,i)=>{const [dx,dy]=o.ways[i],l=Math.hypot(dx,dy),x=Math.floor((o.x+dx/l*(o.a+4))/TL2),y=Math.floor((o.y+dy/l*(o.a+4))/TL2);if(t.DefenceArt.seen(k)&&!ring(x,y))bad.oct.push(z.name+' '+o.i+' '+k)});
     for(const k of o.doors.filter(t.DefenceArt.seen)){const q=t.DefenceArt.octaDoor(o,k);if(q.length!==dw||Math.max(...q.map(v=>v.bot-v.top))!==dh)size.push(z.name+' '+o.i+' '+k)}}}
   const lk=Object.keys(looks),ds=all.flatMap(c=>c.doors),nb=Object.keys(bad).filter(k=>bad[k].length),tell=k=>k+': '+bad[k].slice(0,3).join('; ');
   info('tower doors on seed 1: '+ds.filter(d=>d.to==='walk').length+' to the walk ('+['S','E','W'].map(k=>ds.filter(d=>d.to==='walk'&&d.side===k).length+' '+k).join(', ')+'), '+ds.filter(d=>d.to==='ground').length+' to the ground, on '+all.filter(c=>c.doors.length).length+' of '+all.length+' towers; walks with none: '+Object.keys(miss).map(k=>miss[k]+' '+k).join(', '));
   ok(all.length>50&&ds.length>all.length/2&&!bad.to.length&&!bad.sill.length&&!bad.floor.length&&!bad.country.length&&!bad.ground.length&&!bad.oct.length,'every door reached (D1-D7): '+ds.filter(d=>d.to==='walk').length+' to its wall\'s walk, its sill at the walk\'s height over walk floor joined to it ('+ds.filter(d=>d.land).length+' on a landing, '+ds.filter(d=>d.band).length+' on its walk run on south, '+ds.filter(d=>d.hut).length+' a lookout\'s); '+ds.filter(d=>d.to==='ground').length+' to the ground, its tile open and joined to a gate; none toward the country; an octa\'s where it is walked through'+(nb.length?'; not: '+nb.filter(k=>k!=='px'&&k!=='rim').map(tell).join(' | '):''));
   ok(!bad.px.length&&!bad.rim.length&&ds.filter(d=>d.land).length>10,'in its picture the row under each walk door\'s opening is floor at the walk\'s height (its landing\'s top or the walk\'s), never a parapet or empty; each landing\'s parapet runs round it from the wall\'s'+(bad.px.length||bad.rim.length?'; not: '+['px','rim'].filter(k=>bad[k].length).map(tell).join(' | '):''));
   ok(!size.length&&!tall.length&&lk.length>=6&&lk.every(k=>looks[k]>0||!all.some(c=>c.row.look===k&&!c.blind)),'every door the octa\'s size, '+dw+' by '+dh+', a walk door\'s frame under its tower\'s top (raised where it must be: '+all.filter(c=>c.z>c.z0).length+' towers), on every look ('+lk.map(k=>k+' '+looks[k]).join(', ')+')'+(size.length||tall.length?'; not: '+size.concat(tall).slice(0,5).join('; '):''));
   /* (D10, the owner, 2026-12-11: "south tower should not have door frame facing outside or to camera"): a tower whose front looks
      on the country (a tile of its front row out of the holding, none of it its wall run on south) is blind: no door but on a cut toward a cut corner's wall, whose walk comes up to it there (the owner, 2026-12-11: "the tower facing
      south east and south west with this angle upward it should have a door frame"); the others keep theirs) */
   ok(bl.length>20&&!bad.blind.length&&all.filter(c=>!c.blind).some(c=>c.doors.some(d=>d.side==='S'))&&bl.some(c=>c.doors.some(d=>d.diag!=null)),'D10: no door on the '+bl.length+' towers whose front looks on the country (their walks with none: '+bl.reduce((n,c)=>n+c.miss.filter(k=>k==='out').length,0)+') but on a cut toward a cut corner\'s wall ('+bl.reduce((n,c)=>n+c.doors.filter(d=>d.diag!=null).length,0)+'), the front doors of the others kept ('+all.filter(c=>!c.blind).reduce((n,c)=>n+c.doors.filter(d=>d.side==='S').length,0)+')'+(bad.blind.length?'; not: '+bad.blind.slice(0,3).join('; '):''));
   const fr=new Set(all.filter(c=>c.v).map(c=>c.v.frame)),st=new Set(all.filter(c=>c.v).map(c=>c.v.state)),vk=new Set(all.filter(c=>c.v).map(c=>c.v.key)),bt=all.filter(c=>c.ban&&c.doors.length);
   ok(fr.size>=5&&st.size===3&&vk.size>=10&&!ban.length,'their looks: '+vk.size+' of frame, state and touches, frames '+[...fr].join(', ')+', '+[...st].join(', ')+'; on '+bt.length+' towers under a banner, none of their doors on it'+(ban.length?' (not: '+ban.slice(0,4).join('; ')+')':''));
   // (fixed by its tile: drawn again from nothing, the same looks and the same pixels)
   const z=walled.find(z=>plan(z).art.towers.some(c=>c.doors.length>1)),p=plan(z),ring=t.TownWall.of(z),key=a=>a.towers.map(c=>c.v?c.v.key:'').join(),px=a=>a.pieces.filter(q=>q.piece&&a.towers.some(c=>c.doors.length&&p.def.at(c.q.x,c.q.y).name===q.piece)).map(q=>{const d=q.img.getContext('2d').getImageData(0,0,q.img.width,q.img.height).data;let h=0;for(let i=0;i<d.length;i++)h=(h*31+d[i])|0;return h}).join();
   const k0=key(p.art),p0=px(p.art);p.art=null;t.DefenceArt.kept.clear();t.DefenceArt.raws.clear();t.TownWall.art(z,ring);
   ok(p0.length>0&&key(p.art)===k0&&px(p.art)===p0,'a tower\'s doors the same drawn again from nothing at '+z.name+' ('+p.art.towers.filter(c=>c.v).length+' towers with doors): their looks by a hash of its tile')}
  /* ---- the joins, by their rules (the owner, 2026-12-09: "Now recheck the wall and battlement placement whether they are correctly
     place and align with tower especially the diagonal ones"; gfx/defenceart.js DefenceArt.fit, doc/FORTIFICATIONS_DESIGN.md §7
     "Joins: the rules"): at each end of a cut corner with no octa, its tower centred on the joint or none touching it (J4); a
     square one's corner toward it cut along its line from foot to top, its two ends on the wall's two faces, no landing or walk
     band for it (J1, J3); none of its pixels within a tower's body (J2); its walk as high as its neighbours' (J5) */
  {const TL3=t.TILE,BD=PX.DEFENCE.body,bad={j1:[],cut:[],door:[],j2:[],j4:[],j5:[]},n={ends:0,octa:0,towers:0,cut:0,doors:0,round:0};
   for(const z of walled){const p=plan(z);t.TownWall.art(z,t.TownWall.of(z));
    for(const L of [p,...(p.inners||[])]){const A=L.art,W=L.S;if(!A)continue;
     for(const d of L.diags||[])for(const e of [0,1]){if(d.arc)continue;n.ends++;if(d.ends&&d.ends[e]){n.octa++;continue}const c=d.c,uv=(x,y)=>[d.sx>0?x-d.x:d.x-1-x,d.sy>0?y-d.y:d.y-1-y],w=z.name+' k'+d.k+(e?'b':'a');
      const near=A.towers.filter(q=>q.drawn).map(q=>{const [u0,v0]=uv(q.x,q.y),[u1,v1]=uv(q.x+q.T/TL3-1,q.y+q.T/TL3-1),u=Math.min(u0,u1),v=Math.min(v0,v1);return{q,off:(e?v:u)-c,across:e?u:v}}).filter(o=>o.off>=-3&&o.off<=1&&o.across>=-3&&o.across<=0);
      // (J4: centred (its first half tile one before the joint) or clear of it; on the wall's line)
      for(const o of near)if(o.off===-2||o.off===0||o.across!==-2)bad.j4.push(w+' off '+o.off+' across '+o.across);
      // (J5: the corner's walk, the straight wall's at the joint, the tower's wall)
      const r0=t.DefenceArt.rowOf(L.def,d,W),ji=e?t.MapPlan.cell(d,-1,c,W):t.MapPlan.cell(d,c,-1,W),jr=ji>=0&&L.ring[ji]?L.def.wallRow(L.def.at(ji%W,(ji/W)|0)||{k:'tower'}):null;
      if(jr&&jr.z!==r0.z||near.some(o=>o.q.wall.z!==r0.z))bad.j5.push(w+' '+r0.z+'/'+(jr&&jr.z)+'/'+near.map(o=>o.q.wall.z).join('/'));
      const band=A.bands.find(b=>b.d===d);
      for(const {q:o,off} of near){if(off!==-1)continue;n.towers++;const B=BD[o.row.look]||{};
       // (J2: no ground point of its band within the tower's body is the corner's)
       let hit=0;for(let py=o.y*TL3-o.out;py<o.y*TL3+o.T+o.out&&!hit;py++)for(let px=o.x*TL3-o.out;px<o.x*TL3+o.T+o.out;px++){const s=jsum(d,px+.5,py+.5);if(s<c*TL3-2*TL3||s>=c*TL3)continue;
         if([2,r0.z-2,r0.z+2].some(h=>o.solid(px,py,h)&&band&&band.own(px-d.x*TL3,py-d.y*TL3,h))){hit=1;break}}
       if(!band||hit)bad.j2.push(w+' '+o.row.look);
       if(B.round||B.inset){n.round++;continue}
       // (J1: its corner toward the corner, cut a tile each way from foot to top; that cut's two ends on the wall's outer and inner faces)
       const j=(o.joins||[]).find(j=>j.d===d&&j.e===e),P=o.T,g=o.out;if(!j){bad.j1.push(w+' no join');continue}
       const k=[o.cut[j.ci],o.low[j.ci]],X=o.x*TL3,Y=o.y*TL3,E=j.ci%2?[[X+P+g,Y+(j.ci<2?P+g-TL3:-g+TL3)],[X+P+g-TL3,j.ci<2?Y+P+g:Y-g]]:[[X-g,Y+(j.ci<2?P+g-TL3:-g+TL3)],[X-g+TL3,j.ci<2?Y+P+g:Y-g]],
         ss=E.map(([x,y])=>jsum(d,x,y)).sort((a,b)=>a-b);
       if(k[0]!==TL3||k[1]!==TL3||ss[0]!==c*TL3-2*TL3||ss[1]!==c*TL3)bad.cut.push(w+' cut '+k+' ends '+ss);else n.cut++;
       for(const s of Object.keys(o.ways))if([...Array(P/TL3).keys()].some(i=>{const x=s==='E'?o.x+P/TL3:o.x-1,y=o.y+i;return L.zone[y*W+x]>0}))bad.j1.push(w+' a walk '+s+' of its'+(o.land[s]?' (a landing)':''));
       // (a door on it if it is seen and one fits: D1-D3 as every door's)
       const dr=o.doors.find(q=>q.diag===d.k);if(dr)n.doors++;if(j.ci>1&&dr||j.ci<2&&(o.wall.lv||0)>=1&&!o.ban&&!dr&&!o.miss.includes('room'))bad.door.push(w+' ci '+j.ci)}}}}
   const nb=Object.keys(bad).filter(k=>bad[k].length),tell=k=>k+': '+bad[k].slice(0,3).join('; ');
   info('cut corners\' ends on seed 1: '+n.ends+', '+n.octa+' at an octa, '+n.towers+' at a tower on the joint ('+n.cut+' cut along the corner\'s line, '+n.doors+' doors on it, '+n.round+' drums and lookouts)');
   ok(n.towers>=4&&n.cut>=4&&!bad.j1.length&&!bad.cut.length&&!bad.door.length,'J1: every square tower at a cut corner\'s end has its corner toward it cut a tile each way from foot to top, the cut\'s ends on the wall\'s outer and inner faces ('+n.cut+'), no walk or landing of its for the corner\'s, a door on the cut where it is seen and one fits ('+n.doors+')'+(nb.length?'; not: '+['j1','cut','door'].filter(k=>bad[k].length).map(tell).join(' | '):''));
   ok(!bad.j2.length,'J2: no pixel of a cut corner\'s wall stands within a tower\'s body at its end ('+n.towers+' towers)'+(bad.j2.length?'; not: '+tell('j2'):''));
   ok(!bad.j4.length&&!bad.j5.length,'J4, J5: each tower at a cut corner\'s end centred on its joint or clear of it, on the wall\'s line; the walks at each join as high'+(bad.j4.length||bad.j5.length?'; not: '+['j4','j5'].filter(k=>bad[k].length).map(tell).join(' | '):''))}
  /* ---- J3 under every landing (the owner, 2026-12-09: "Below a cut or landing, a tower's lower body is one flat face in each
     direction, its logs or courses running unbroken. Nothing reads as stairs"): its base and its body both from its foot (their
     courses in step), its base's face at its tower's own front, and no wall's picture within its outer column there (the wall
     ends at its face, never drawn over the base's end) */
  {const TL3=t.TILE,bad={foot:[],face:[],wall:[]};let n=0;const mat={};
   for(const z of walled){const p=plan(z);t.TownWall.art(z,t.TownWall.of(z));
    for(const L of [p,...(p.inners||[])])for(const c of (L.art?L.art.towers:[]).filter(q=>q.drawn&&Object.keys(q.land||{}).length)){n++;mat[c.mat]=(mat[c.mat]||0)+1;const P=c.T,g=c.out,wz=c.wall.z,w=z.name+' '+c.x+','+c.y,parts=[],
       box=(nm,x0,x1,y0,y1,z0,z1)=>parts.push({nm,x0,x1,y0,y1,z0,z1});box.prism=(nm,pts,z0,z1)=>parts.push({nm,x0:Math.min(...pts.map(q=>q[0])),x1:Math.max(...pts.map(q=>q[0])),y0:Math.min(...pts.map(q=>q[1])),y1:Math.max(...pts.map(q=>q[1])),z0,z1});
     t.DefenceArt.towers[c.row.look](c,box,[],[]);
     // (its base (a part to the walk's height, its body's name and '0') and its body: both from the foot, the base to its front)
     const base=parts.filter(q=>/0$/.test(q.nm)&&q.z0===0&&q.z1===wz),body=parts.filter(q=>base.some(b=>b.nm===q.nm+'0'));
     if(!base.length||body.some(q=>q.z0!==0))bad.foot.push(w+' '+c.row.look+' '+parts.filter(q=>/^t/.test(q.nm)&&q.z0<wz).map(q=>q.nm+' z'+q.z0+'-'+q.z1).join(' '));
     if(base.some(q=>q.y1!==P+g||q.x0!==-g||q.x1!==P+g))bad.face.push(w);
     // (its outer column on a landing's side, from its wall's walk's north edge (or its back corner's cut) to its front: within it, so no wall drawn there)
     for(const s of Object.keys(c.land)){const x=c.x*TL3+(s==='W'?-g:P+g-1),y0=c.y*TL3+Math.max(c.ways[s][0],c.low[s==='W'?2:3]||0);
      for(let y=y0;y<c.y*TL3+P+g-1;y++)if(!c.solid(x,y,1)||!c.solid(x,y,wz-1)){bad.wall.push(w+' '+s+' at '+(y-c.y*TL3));break}}}}
   info('towers with a landing on seed 1: '+n+' ('+Object.entries(mat).map(([k,v])=>k+' '+v).join(', ')+')');
   ok(n>10&&!bad.foot.length&&!bad.face.length,'J3: under every landing its tower\'s base is one face at its front, its body\'s courses in step with it, both from the foot ('+n+' towers)'+(bad.foot.length||bad.face.length?'; not: '+[...bad.foot,...bad.face].slice(0,3).join('; '):''));
   ok(!bad.wall.length,'J3: no wall drawn over a landing\'s base at its end, the wall\'s face ending at the tower\'s ('+n+' towers)'+(bad.wall.length?'; not: '+bad.wall.slice(0,3).join('; '):''))}
  /* ---- D9: a door square to its way (the owner, 2026-12-09: "Make sure the angle of door and path is correct"; gfx/defenceart.js
     DefenceArt.fit, doc/FORTIFICATIONS_DESIGN.md §7 "D9"): every door's face square to the way at its sill, across it (the way
     runs out along its normal: a walk run on south, the ground, a cut corner's walk into its cut, an octa's walk) or along it (its
     sill on the way's edge, the floor before it out along its normal to a parapet as straight as its sill: a landing's bay, a
     lookout's hut), never at 45 deg; a landing's bay back to its walk's north edge; drawn on its face, each column's sill the row
     under its face's foot there (a cut corner's walk is another piece: its slope only), nothing of the tower before its frame */
  {const DA=t.DefenceArt,DR=t.SETTLE_ART.door,[dw]=DR.size,F=DR.frame,n={across:0,along:0,aslant:0},bad={way:[],bay:[],frame:[],cover:[],oct:[]},kinds={},raw0=DA.raw;let last=null;
   const rel=(a,b)=>{const d=Math.abs(a[0]*b[0]+a[1]*b[1])/Math.hypot(...a)/Math.hypot(...b);return d>.99?'across':d<.01?'along':'aslant'},tell=k=>k+': '+bad[k].slice(0,3).join('; ');
   try{DA.raw=function(...a){return last=raw0.apply(this,a)};
    // (each ring's art made again, its towers' models with it: a block before cleared them)
    for(const z of walled){const p=plan(z);for(const L of [p,...(p.inners||[])])L.art=null;t.TownWall.art(z,t.TownWall.of(z));
     for(const L of [p,...(p.inners||[])]){if(!L.art)continue;
      for(const c of L.art.towers.filter(q=>q.drawn))for(const d of c.doors){const B=PX.DEFENCE.body[c.row.look]||{},P=c.T,g=c.out,w=z.name+' '+c.x+','+c.y+' '+c.row.look+' '+d.side+' '+d.to,
        K=B.round?'drum':B.inset?'lookout':DA.timber[c.mat]?'timber':/league/i.test(c.mat)?'League stone':'stone';kinds[K]=(kinds[K]||0)+1;
       // (its face's normal at its middle; the way at its sill: south from the front or to the ground, a cut corner's walk, else the walk east and west)
       const m=dw>>1,nv=[-(d.foot(d.x0+m+1)-d.foot(d.x0+m-1))/2,1],q=d.diag!=null&&L.diags.find(q=>q.k===d.diag),r=rel(d.to==='ground'||d.band?[0,1]:q?[q.sx,-q.sy]:[1,0],nv);
       n[r]++;if(r==='aslant')bad.way.push(w);
       if(d.land){const e=d.land,y=c.ways[d.side],b=c.bay&&c.bay[d.side==='W'?0:1],b0=d.side==='W'?-g:P+g-e.k,yb=P+g-e.d;
        if(!b||b[0]!==e.k||b[1]!==e.d||d.x0!==b0+(e.k-dw)/2||[...Array(dw+2*F).keys()].some(i=>d.foot(d.x0-F+i)!==yb)||!(e.d===P/2+g||yb>=y[0]&&yb<=y[0]+4)||P-e.pt-yb<4)bad.bay.push(w)}
       const M=DA.raws.get(c.base),I=M.px,W=M.img.width,J={fi:I.fi,F:I.F,w:W};let s0=null,s1=null;
       for(let i=-F;i<dw+F;i++){const s=DA.sill(d,i,d.z,c.v.arch,M.o[0],M.o[1],J);if(!s)continue;if(i===0)s0=s;if(i===dw-1)s1=s;const f0=I.fi[(s.y-3)*W+s.x];let b=s.y-3;while(I.fi[(b+1)*W+s.x]===f0)b++;
        if(d.diag==null&&b!==s.y-1){bad.frame.push(w+' col '+i);break}
        let hid=0;for(let y=s.y-s.up-F-(c.v.lintel?1:0);y<s.y;y++)if(I.fi[y*W+s.x]!==f0)hid++;if(hid){bad.cover.push(w+' col '+i);break}}
       if(d.diag!=null&&s0&&s1&&Math.abs(s1.y-s0.y)!==dw-1)bad.frame.push(w+' slope')}
      // (an octa's: on the side its walk goes out by, its sill on that side's foot as its model draws it)
      for(const o of DA.octas(L))o.doors.forEach((k,i)=>{if(!DA.seen(k))return;const a=Math.PI/4+k*Math.PI/4,r=rel(o.ways[i],[Math.cos(a),Math.sin(a)]);n[r]++;kinds.octa=(kinds.octa||0)+1;if(r==='aslant')bad.way.push(z.name+' '+o.i);
       DA.kept.clear();last=null;DA.octa(o,'grass','stone','stone',null,'whole');const R=last,fi=R.I.F.findIndex(f=>f.name==='ob.'+k);
       for(const s of DA.octaDoor(o,k)){const X=R.ox+s.x;let b=-1;for(let y=0;y<R.N;y++)if(R.I.fi[y*R.N+X]===fi)b=y;if(b-o.row.z+1!==R.oy+s.bot){bad.oct.push(z.name+' '+o.i+' '+k);break}}})}}}
   finally{DA.raw=raw0;DA.kept.clear()}
   info('D9 on seed 1: '+Object.entries(kinds).map(([k,v])=>v+' '+k).join(', ')+' doors; '+n.across+' across their way, '+n.along+' along it, '+n.aslant+' aslant');
   ok(n.across>50&&n.along>10&&!bad.way.length&&!bad.bay.length,'D9: every door\'s face square to the way at its sill ('+n.across+' across it, '+n.along+' along it on a landing\'s bay or before a lookout\'s hut), none aslant; each landing\'s door on its bay\'s back, the walk\'s north edge, the parapet before it along its sill'+(bad.way.length||bad.bay.length?'; not: '+['way','bay'].filter(k=>bad[k].length).map(tell).join(' | '):''));
   ok(!bad.frame.length&&!bad.cover.length&&!bad.oct.length,'D9: each door drawn on its face, its sill the row under its face\'s foot column by column (on a cut a px down each px across, as the cut), nothing of its tower before its frame; an octa\'s on its side\'s foot'+(bad.frame.length||bad.cover.length||bad.oct.length?'; not: '+['frame','cover','oct'].filter(k=>bad[k].length).map(tell).join(' | '):''))}
  // ---- one lift along a ring's line (the owner, 2026-12-11: "Make sure the wall align with mountain edge and no clipping or weird
  //      non connected joint"; TownWall.lifts): every piece drawn at its column's line's lift, two half tiles of a line side by side
  //      a few px apart at most (each piece its own foot's: up to 22 at Karn Hold, 15 in one column at Wardenhall)
  {let jump=0,at='',off=0,n=0;const W2=MW*2;for(const z of walled){const r=t.TownWall.of(z),A=t.TownWall.art(z,r),p=r.plan,U=t.TownWall.ups,[ox,oy]=p.px(0,0),hx=Math.round(ox/8),hy=Math.round(oy/8);
     for(const q of A){n++;if(q.up!==t.TownWall.liftOn(q.x+q.w/2,q.foot-1))off++}
     for(let y=0;y<p.S;y++)for(let x=0;x<p.S;x++){const u=U[(hy+y)*W2+hx+x];if(u<0)continue;for(const [a,b] of [[1,0],[0,1]]){const v=U[(hy+y+b)*W2+hx+x+a];if(v>=0&&Math.abs(u-v)>jump){jump=Math.abs(u-v);at=z.name+' '+x+','+y}}}}
   ok(n>1000&&!off&&jump<=6,'one lift along the line: '+n+' pieces at their column\'s line\'s lift ('+off+' not), two half tiles of a line side by side '+jump+' px apart at most ('+at+'; 6 allowed)')}
  // ---- off
  {X.on=false;t.Router.holdings();ok(!t.TownWall.of(h)&&r.shut.every(i=>!(t.SHUT[i]&4)),'off: no walls, none shut')}
 }finally{X.on=on0;t.Router.holdings()}
});
