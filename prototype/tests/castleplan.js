'use strict';
// A fort's or a castle's plan (world/castleplan.js CastlePlan, data/castleplans.js CASTLE_PLANS; doc/CASTLE_LAYOUT_DESIGN.md
// §2, §3, §8, step 3; the owner, 2026-12-07: "make it like a real castle layout", "Please complete 3 as well"): the plan
// comes first. Its curtain's box on the slot grid round its keep, the keep at the back; one gatehouse on its front, a postern
// behind; its roads brought round to that gate and in by its ways only; a court nothing is built on; its buildings in its
// slots along its walls; its works outside. Saved with its centre's lot. Off, or no dry place for one: the fitted ring.
// Its arrangement (§4.1, §4.4, step 5; the owner, 2026-12-07: "All, I love them all!"): a row of its kind's, by its land, its
// culture, its neighbour and its seed; the rows that are one ward: the Water castle, the Ringwork, the Road fort, the Horde ring.
// Its joined wards and open sides (§4.3, §4.5; the owner, 2026-12-08: "Ok go step 4, 5 and 6"): Wards in a row, a Ring within a
// ring, a Shell on a mound, a Spur, a Motte and bailey, a Promontory, each by its own rules.
Kit.suite(({ok:OK,info})=>{
 const ok=OK,t=T,r0=Math.random,raf=window.requestAnimationFrame,X=t.TOWN_WALL,on0=X.on,MW=t.MW,MH=t.MH,CP=t.CastlePlan,K=t.CASTLE_PLANS,kon=K.on;
 try{
  X.on=true;
  // (the rules, on the world in use: tag, what each line begins with)
  const cov={has:0,guard:0,H:0,strong:0,not:[],at:[]};
  const rules=(tag,ok=(c,m)=>OK(c,tag+m))=>{if(!tag)Kit.begin('soldier',3);Kit.world();t.Router.holdings();
  const F=t.TOWNS.filter(z=>z.lots&&!z.gone&&K[z.kind]),all=F.map(z=>({z,p:CP.of(z),m:t.MapPlan.of(z),r:t.TownWall.of(z),c:z.lots.find(l=>l.k==='centre')})),P=all.filter(o=>o.p),
    nm=a=>a.map(o=>o.z?o.z.name:o).join(', ')||'none',xy=v=>[v%MW,Math.floor(v/MW)],inBox=(b,l,m=0)=>l.x>=b.x0-m&&l.y>=b.y0-m&&l.x+l.n-1<=b.x1+m&&l.y+l.n-1<=b.y1+m;
  // ---- the plan first
  ok(F.length>=6&&P.length>=F.length*.55,P.length+' of '+F.length+' forts and castles are laid out by a plan (none where no front gives a dry way from its keep’s door to a court, or its roads none to its gate: '+nm(all.filter(o=>!o.p))+')');
  ok(P.every(o=>o.c&&o.c.p===o.p.rec&&o.m.plan===o.p),'each kept with its centre’s lot, and its wall laid on it');
  // (on any world (2026-12-08, round 6; CastlePlan#dry, onLine): its ways on ground a man walks, a castle's keep's ward a gate of
  // its own (the last resort set one generated world's Deeprak on a mountain's foot, no way from its keep's door round the rock
  // to its ward's gate). INFO: those with another road or a track along their line, a place no sound one was found for (onLine))
  {const rock=P.filter(({p})=>(p.ways||[]).some(v=>!t.passable(t.tiles[v])||t.tiles[v]===t.T_WATER)),ward=P.filter(({p})=>p.ward&&!p.joined&&K.inner.on&&!p.wgate);
   ok(P.length&&!rock.length&&!ward.length,'its ways on walkable ground ('+nm(rock)+' not), a keep’s ward a gate of its own ('+nm(ward)+' not)');
   info((tag||'')+'another road along its line, no sound place found: '+nm(P.filter(({p})=>p.onLine())))}
  {const bad=P.filter(({z,p})=>{const L=CP.least(z),b=p.box;return(L.x0-b.x0)%2||(b.x1-L.x1)%2||(L.y0-b.y0)%3||(b.y1-L.y1)%3||b.x0>L.x0||b.x1<L.x1||b.y0>L.y0||b.y1<L.y1});
   ok(!bad.length,'its sides on the slot grid, counted from its keep: '+nm(bad)+' off it')}
  {const bad=P.filter(({m,p})=>{const b=m.box;return!b||b.x0!==p.box.x0-1||b.y0!==p.box.y0-1||b.x1!==p.box.x1+1||b.y1!==p.box.y1+1});ok(!bad.length,'its curtain a tile outside its box all round: '+nm(bad)+' not')}
  // ---- the keep at the back
  {const back=({z,p})=>{const k=p.keep,b=p.box,d=[k.y-b.y0,b.x1-k.x-k.n+1,b.y1-k.y-k.n+1,k.x-b.x0];return d[(p.f+2)%4]<=d[p.f]},forts=P.filter(o=>o.z.kind==='fort'),cas=P.filter(o=>o.z.kind==='castle');
   ok(P.every(back),'its keep no nearer its front than its back');
   const own=cas.filter(({p})=>p.row.keep==='corner');
   ok(own.every(({p})=>p.ward&&(p.ward.x0===p.box.x0||p.ward.x1===p.box.x1)&&p.keep.x>p.ward.x0&&p.keep.x+p.keep.n-1<p.ward.x1),own.length+' castles: the keep in its own ward at a back corner; '+forts.length+' forts: the hall across from the gate ('+forts.filter(({p})=>!p.ward).length+' with no ward)')}
  // ---- one gatehouse, a postern, the roads to them
  {const main=P.filter(({m,p})=>(m.ways||[]).some(w=>w.as==='main'&&w.ws.includes(p.at[1]*MW+p.at[0]))),more=P.filter(({m})=>m.ways.filter(w=>w.as==='main'||w.as==='kept').length>1),post=P.filter(({m})=>m.gates.filter(g=>g.postern&&!g.est).length>1);
   ok(main.length===P.length,'its gatehouse where its plan set it, on its front: '+main.length+' of '+P.length);
   ok(more.length<=P.length/4&&!post.length,'one gatehouse each but '+more.length+' where the land gives a road no way round ('+nm(more)+'), one postern of its own at most');
   const cut=[],thru=[];for(const {z,p} of P){const own=z.ty*MW+z.tx;for(const rd of t.WM.roads){if(rd.est){if(rd.est!==z.name&&rd.path.some(v=>p.near(v,1)))cut.push(z.name+' ('+rd.est+'’s track)');continue}
     if(rd.path.some(v=>v!==own&&p.bars(v,1)))thru.push(z.name+' ('+rd.a+'-'+rd.b+')')}}
   ok(!thru.length,'no road within a curtain but on its ways, none on its line but at a gate: '+(thru.join(', ')||'none'));
   ok(!cut.length,'no other holding’s track through one: '+(cut.join(', ')||'none'));
   // (clear of every other holding's walls: Wardenhall's north front stood on Ashford's south wall, their gates two tiles apart)
   {const W=t.TOWNS.filter(z=>z.lots&&!z.gone&&t.wallOf(z)>0).map(z=>({z,b:(t.MapPlan.of(z)||{}).box})).filter(o=>o.b),by=[];
    for(const {z,m} of P)for(const o of W){const a=m.box,b=o.b;if(o.z!==z&&a.x0<=b.x1+3&&b.x0<=a.x1+3&&a.y0<=b.y1+3&&b.y0<=a.y1+3)by.push(z.name+' and '+o.z.name)}
    ok(!by.length,'its walls and ditch clear of every other holding’s, a tile between their ditches at least: '+(by.join(', ')||'none'))}
   const mine=P.flatMap(({z,p})=>t.WM.roads.filter(rd=>!rd.est&&(rd.a===z.name||rd.b===z.name)).map(rd=>({z,p,rd}))),by=mine.filter(({p,rd})=>rd.path.includes(p.at[1]*MW+p.at[0]));
   ok(by.length>=mine.length*.8,by.length+' of its '+mine.length+' roads come in by its gatehouse');
   // (a walker's way from its gate to its keep's door, over its ways: nothing built, no water, no wall)
   const walk=({z,p,r})=>{const D=(z.ty+1)*MW+z.tx,s=p.at[1]*MW+p.at[0],seen=new Set([s]),q=[s],shut=new Set(r?r.shut:[]);
     for(let h=0;h<q.length;h++){const v=q[h];if(v===D)return true;for(const d of [1,-1,MW,-MW]){const w=v+d,[x,y]=xy(w);if(seen.has(w)||!p.free.has(w)||shut.has(w)||!t.passable(t.tiles[w])||t.tiles[w]===t.T_WATER||t.LOT[t.occAt(x,y)])continue;seen.add(w);q.push(w)}}return false};
   const no=P.filter(o=>!walk(o));ok(!no.length,'a walker comes from its gate to its keep’s door by its ways: '+nm(no)+' not')}
  // ---- the court, the slots, the works outside
  {const big=P.flatMap(({z,p})=>z.lots.filter(l=>l.k!=='centre'&&l.n>1&&t.MapPlan.inner(l)).map(l=>({z,p,l}))),inn=big.filter(({p,l})=>inBox(p.box,l)),on=o=>{for(let j=0;j<o.l.n;j++)for(let i=0;i<o.l.n;i++)if(o.p.free.has((o.l.y+j)*MW+o.l.x+i))return true;return false};
   ok(big.length>15&&inn.length>=big.length*.9,inn.length+' of '+big.length+' houses and inner works stand within their curtain (the rest before its gate: '+(big.filter(o=>!inn.includes(o)).map(o=>o.z.name+' '+o.l.k).join(', ')||'none')+')');
   ok(!big.some(on),'none on a court nor on a way');
   const pad=X.pad,off=inn.filter(({z,p,l})=>!t.gridOn(z,l.x,l.y,l.n)||l.x<p.box.x0+pad[3]||l.x+l.n-1>p.box.x1-pad[1]||l.y<p.box.y0+pad[0]||l.y+l.n-1>p.box.y1-pad[2]);
   ok(!off.length,'each in a slot of the grid, a yard’s width off the wall: '+(off.map(o=>o.z.name+' '+o.l.k).join(', ')||'none')+' not');
   const wall=inn.filter(({p,l})=>p.by(l.x,l.y,l.n).off<=K.band.s),ward=inn.filter(({p,l})=>p.ward&&l.x<=p.ward.x1+1&&l.x+l.n-1>=p.ward.x0-1&&l.y<=p.ward.y1+1&&l.y+l.n-1>=p.ward.y0-1);
   ok(wall.length>=inn.length*.75&&!ward.length,wall.length+' of '+inn.length+' within a band’s depth of a wall, none in a keep’s ward');
   const nook=P.filter(({z,p})=>z.lots.filter(l=>l.k==='nook'&&p.free.has(l.y*MW+l.x)).length>p.row.nooks.length);ok(!nook.length,'a court holds its well and no more');
   const works=P.flatMap(({z,p})=>z.lots.filter(l=>t.ESTATES[l.k]&&!t.INNER.includes(l.k)&&l.x<=p.box.x1+1&&l.x+l.n-1>=p.box.x0-1&&l.y<=p.box.y1+1&&l.y+l.n-1>=p.box.y0-1).map(l=>z.name+' '+l.k));
   ok(!works.length,'no farm, pasture, camp, quarry, mine or port within a curtain: '+(works.join(', ')||'none'));
   let wet=0,n=0,cw=0;for(const {p} of P){for(let y=p.box.y0;y<=p.box.y1;y++)for(let x=p.box.x0;x<=p.box.x1;x++){n++;if(t.tiles[y*MW+x]===t.T_WATER)wet++}for(const v of p.free)if(t.tiles[v]===t.T_WATER)cw++}
   ok(wet<=n*K.fit.most&&!cw,'water on '+wet+' of '+n+' tiles within them, none on a court or a way')}
  // ---- the seed's hand
  {const kinds=new Set(P.map(({p})=>p.front+(p.box.x1-p.box.x0+1)+'x'+(p.box.y1-p.box.y0+1))),cuts=new Set(P.map(({p})=>p.cuts.join())),fronts=new Set(P.map(o=>o.p.front));
   ok(kinds.size>=Math.min(4,P.length)&&cuts.size>=3&&fronts.size>=2,kinds.size+' shapes among '+P.length+' ('+[...kinds].join(' ')+'), '+cuts.size+' sets of corners, fronts '+[...fronts].join(''))}
  // ---- its arrangement: by its land, its culture, its neighbour, its seed (§4.4, §8)
  {const cul=z=>t.holdingCulture(z),like=z=>(K.like[cul(z)]||{})[z.kind]||{},C=P.map(o=>Object.assign({ch:CP.choose(o.z),L:CP.land(o.z),k:o.p.key},o)),
     says=({z,p,ch,k})=>ch.includes(k)&&K.use[z.kind].includes(k)&&(k==='A'||ch.pass.includes(k)||like(z)[k]>0&&!p.row.need||ch.bare&&p.row.keep==='ring'),
     // (step 5c: a castle with no side covered (bare) takes its middle keep's row first, else the next with a place (mid); one with a
     // side covered, the first row of its order with a place whose back is (backed))
     backed=C.filter(o=>o.k!==o.ch[0]&&CP.backed.get(o.z)===o.k),mid=C.filter(o=>o.ch.bare&&o.k!==o.ch[0]),free=C.filter(o=>o.ch.among>1&&!o.ch.bare),
     led=C.filter(o=>o.ch.pass.length&&!o.ch.bare),off=led.filter(o=>!o.ch.pass.includes(o.ch[0])),next=C.filter(o=>o.k!==o.ch[0]&&!backed.includes(o)&&!mid.includes(o)&&!(CP.spared.get(o.z)||[]).includes(o.ch[0])),spared=C.filter(o=>o.k!==o.ch[0]&&!next.includes(o)&&!backed.includes(o)&&!mid.includes(o)),
     tally=kind=>{const n={};for(const o of C)if(o.z.kind===kind)n[o.k]=(n[o.k]||0)+1;return kind+'s '+(Object.keys(n).sort().map(k=>k+' '+n[k]).join(', ')||'none')};
   ok(C.every(says),'each by a row in use that its land, its people or its culture names, else by A ('+tally('fort')+'; '+tally('castle')+'): '+nm(C.filter(o=>!says(o)))+' not');
   ok(!off.length,'where a row’s test of the land or the people passes, such a row is chosen: '+led.length+' ('+(led.map(o=>o.z.name+' '+o.ch.pass.join('')).join(', ')||'none')+')');
   // (two fifths at most: the joined rows' boxes, 18 to 22 tiles a side and no water in a ward, find no dry place by this
   // world's rivers more often than a single ward's. Not counted: one whose row chosen had sound places, but each would cost
   // it a work it has (CastlePlan.spared): its works first)
   ok(next.length<=P.length*.4,(P.length-next.length-spared.length-backed.length-mid.length)+' of '+P.length+' laid out by the row chosen, the rest by the next that found a place: '+(next.map(o=>o.z.name+' '+o.ch[0]+' then '+o.k).join(', ')||'none')+'; '+spared.length+' spared a row for its works ('+(spared.map(o=>o.z.name+' '+o.ch[0]+' then '+o.k).join(', ')||'none')+'); '+backed.length+' by the first with its back to cover ('+(backed.map(o=>o.z.name+' '+o.ch[0]+' then '+o.k).join(', ')||'none')+'); '+mid.length+' with no cover, its middle with no place ('+(mid.map(o=>o.z.name+' '+o.ch[0]+' then '+o.k).join(', ')||'none')+')');
   ok(free.every(o=>o.ch[0]!==CP.nearRow(o.z)),'none takes the row of the nearest of its kind before it, where the land allows another: '+free.length+' with a choice ('+(free.map(o=>o.z.name+' '+o.ch[0]).join(', ')||'none')+')');
   // (a row only where its land is (need): first where its test passes, its land rarer than the others')
   {const nd=C.filter(o=>!o.ch.bare&&o.ch.pass.some(k=>K[o.z.kind][k].need&&k!==CP.nearRow(o.z)));ok(nd.every(o=>K[o.z.kind][o.ch[0]].need),nd.length+' where a row that needs its land may be: that row first ('+(nd.map(o=>o.z.name+' '+o.ch[0]+' then '+o.k).join(', ')||'none')+')')}
   {const bad=[];for(const kind of ['fort','castle']){const S=C.filter(o=>o.z.kind===kind);if(S.length<4)continue;for(const k of K.use[kind]){const n=S.filter(o=>o.k===k&&o.ch.among>1).length;if(n>S.length/2)bad.push(kind+' '+k+' '+n+' of '+S.length)}}
    ok(!bad.length,'four or more of a kind: no row has more than half of them where the land allows another: '+(bad.join(', ')||'none'))}
   // (no two alike: its box's size, its corners, its front, its gate's place, of the same kind and row: a castle's A and a fort's
   // B in the same box are not alike within, its wards)
   {const line=({z,p})=>[z.kind,p.key,p.box.x1-p.box.x0,p.box.y1-p.box.y0,p.cuts,p.f,p.at[0]-p.box.x0,p.at[1]-p.box.y0].join(),seen={},same=[];for(const o of P){const l=line(o);if(seen[l])same.push(seen[l]+' and '+o.z.name);else seen[l]=o.z.name}
    ok(!same.length,'no two of a world have the same outline (kind, row, box, corners, front, gate): '+(same.join(', ')||'none'))}
   // (each row's own rules)
   {const tw=C.filter(o=>o.p.row.keep==='tower'),al=C.filter(o=>o.p.row.along),rd=C.filter(o=>o.p.row.round),rg=C.filter(o=>o.p.row.ring),
      corner=({z,p})=>{const L=CP.least(z),b=p.box,h=[b.y0===L.y0,b.x1===L.x1,b.y1===L.y1,b.x0===L.x0];return !p.ward&&h[(p.f+2)%4]&&(h[(p.f+1)%4]||h[(p.f+3)%4])},
      long=({p,L})=>{const w=p.box.x1-p.box.x0+1,h=p.box.y1-p.box.y0+1,[ox,oy]=CP.OUT[p.f],d=p.f&1?w:h,a=p.f&1?h:w;return d>=a*1.4&&!!L.road&&Math.abs(ox*L.road[0]+oy*L.road[1])>=Math.SQRT1_2},
      end=({p})=>{const [gx,gy]=p.at,b=p.box;return [gy<b.y0,gx>b.x1,gy>b.y1,gx<b.x0][p.f]},
      eight=({p,m})=>p.cuts.every(c=>c>=3)&&CP.round(p.t,p.row)&&(m.B.cs||[m.B.c,m.B.c,m.B.c,m.B.c]).every(c=>c>=3),
      spread=({z,p})=>{const c=p.court,L=z.lots.filter(l=>l.k!=='nook'&&l.n>1&&inBox(p.box,l)),q=new Set(L.map(l=>(l.x+l.n/2>c.x+c.w/2?1:0)+(l.y+l.n/2>c.y+c.h/2?2:0)));return L.length<3||q.size>=3};
    ok(tw.every(corner),tw.length+' water castles: one ward, the keep in a back corner against the curtain ('+nm(tw)+')');
    ok(al.every(o=>long(o)&&end(o)),al.length+' road forts: long along its great road, its gate at one end ('+nm(al)+')');
    ok(rd.every(eight),rd.length+' ringworks and horde rings: eight sides, every corner cut, in its plan and as its wall is laid ('+nm(rd)+'): '+(rd.filter(o=>!eight(o)).map(({z,p,m})=>z.name+' '+p.cuts+' laid '+(m.B.cs||[m.B.c])).join(', ')||'none')+' not');
    ok(rg.every(spread),rg.length+' horde rings: its buildings round its court, on three quarters of it or more ('+nm(rg)+')')}
   // (the rows of joined wards and open sides (§4.3, §4.5), each by its own rules)
   {const of=k=>C.filter(o=>o.p.row.keep===k),inB=(w,x,y)=>x>=w.x0&&x<=w.x1&&y>=w.y0&&y<=w.y1,back=(p,w)=>[w.y0,w.x1,w.y1,w.x0][(p.f+2)%4]===[p.box.y0,p.box.x1,p.box.y1,p.box.x0][(p.f+2)%4],
      // (a row's: its wards one behind the other from its back, a wall's row between, the keep's the first, each as wide as the one behind it at least)
      line=({p})=>{const W=p.wards,ns=!(p.f&1),next=(a,b)=>[a.y0-2===b.y1,a.x1+2===b.x0,a.y1+2===b.y0,a.x0-2===b.x1][p.f];
        return W.length===p.row.wards.length&&back(p,W[0])&&inB(W[0],p.keep.x,p.keep.y)&&W.every((w,i)=>!i||next(W[i-1],w)&&(ns?w.x0<=W[i-1].x0&&w.x1>=W[i-1].x1:w.y0<=W[i-1].y0&&w.y1>=W[i-1].y1))},
      // (a ring's: its keep's ward clear of the curtain all round, its wall and a yard within it)
      clear=({p})=>{const w=p.wards[0];if(p.wards.length!==1||!inB(w,p.keep.x,p.keep.y))return false;for(let y=w.y0-2;y<=w.y1+2;y++)for(let x=w.x0-2;x<=w.x1+2;x++)if(!p.holds(x,y))return false;return true},
      // (an open side's: wall on no rock or water there, some of its line left open, a tower at each end of its wall)
      cliff=({p,m})=>{const R=m.rim,S=m.S;let n=0,k=0,bad=0;for(const s of p.open)for(let a=s&1?R.y0:R.x0;a<=(s&1?R.y1:R.x1);a++){const x=s&1?(s===1?R.x1:R.x0):a,y=s&1?a:s===0?R.y0:R.y1,i=y*S+x,w=m.tile(x,y);
          if(!m.full[i]||w<0)continue;n++;if(!m.ring[i]&&m.cliff.has(w))k++;else if(m.ring[i]&&(!t.passable(t.tiles[w])||t.tiles[w]===t.T_WATER))bad++}return n>0&&k>0&&!bad},
      ends=({m})=>{const S=m.S,at=(x,y)=>x>=0&&y>=0&&x<S&&y<S&&!!m.ring[y*S+x],gate=(x,y)=>m.gates.some(g=>x>=g.x&&x<g.x+g.w&&y>=g.y&&y<g.y+g.h),E=[];
        for(let y=0;y<S;y++)for(let x=0;x<S;x++)if(at(x,y)&&[[1,0],[-1,0],[0,1],[0,-1]].filter(([i,j])=>at(x+i,y+j)||gate(x+i,y+j)).length<2)E.push([x,y]);
        return E.length>=2&&E.every(([x,y])=>m.towers.some(q=>Math.max(Math.abs(q.x-x),Math.abs(q.y-y))<X.apart))},
      rows=of('row'),rings=of('ring'),shell=rows.filter(o=>o.p.row.shell),bite=rows.filter(o=>o.p.row.bite),opens=C.filter(o=>o.p.open.length);
    ok(rows.every(line),rows.length+' wards in a row (castle B, D; fort B): its wards one behind the other from its back, its keep in the last of them ('+nm(rows)+'): '+nm(rows.filter(o=>!line(o)))+' not');
    ok(bite.every(({p,m})=>p.bites.length>0&&m.bites.length===p.bites.length&&p.wards.every(w=>[[w.x0-1,w.y0],[w.x1+1,w.y1],[w.x0,w.y0-1],[w.x1,w.y1+1]].every(([x,y])=>!p.holds(x,y)||p.rims.has(y*MW+x)))),bite.length+' in steps: its curtain the outline of its wards, each ward’s sides its own wall or its curtain ('+nm(bite)+')');
    ok(shell.every(({p})=>{const w=p.wards[0],ns=!(p.f&1);return(ns?w.x0===p.box.x0&&w.x1===p.box.x1:w.y0===p.box.y0&&w.y1===p.box.y1)&&p.cuts[(p.f+2)%4]>=3&&p.cuts[(p.f+3)%4]>=3}),shell.length+' shells: its keep’s ward across its back, its back corners cut round ('+nm(shell)+')');
    ok(rings.every(clear),rings.length+' rings within a ring: its keep’s ward clear of the curtain all round ('+nm(rings)+'): '+nm(rings.filter(o=>!clear(o)))+' not');
    ok(opens.every(o=>cliff(o)&&ends(o)),opens.length+' open sides (fort D): no wall on its cliff or shore, its wall on dry ground, a tower at each of its ends ('+nm(opens)+'): '+nm(opens.filter(o=>!cliff(o)||!ends(o)))+' not')}
   info(tag+'rows: '+C.map(o=>o.z.name+' '+o.k).join(', '))}
  // ---- its back to cover (§4.4 rule 0, step 5c; the owner, 2026-12-08: "for the layout that has a castle at the edge, normally
  // they have mountains cover their back"): where a side of it is covered, its back is (shield), or its keep is in the middle; a
  // castle with none, a ring within a ring first (after a realm's seat's own row, doc/CASTLE_LINES_LEVELS_DESIGN.md §2.6); the generator's forts and castles on strong ground (worldplace.js placeStrong).
  // The two shares over the suite's worlds together (cov, checked after the last): a world has 1 to 5 with a side covered and 7
  // forts and castles, too few for a share of its own (worlds 1 to 20 and the suite's, 2026-12-09: 52 of 67 backed, 58 of 164 strong)
  if(K.cover&&K.cover.on){const S='NESW',cv=o=>CP.cover(o.z),has=P.filter(o=>cv(o).some(v=>v>=1)),guard=has.filter(o=>o.p.row.keep==='ring'||CP.shield(o.z,o.p.box,(o.p.f+2)%4)>=1),
     bare=P.filter(o=>o.z.kind==='castle'&&CP.bare(o.z)),mid=bare.filter(o=>o.p.row.keep==='ring'),first=bare.filter(o=>{const c=CP.choose(o.z).filter(k=>K.castle[k].land!=='seat');return CP.choose(o.z).bare&&K.castle[c[0]].keep==='ring'}),
     H=t.TOWNS.filter(z=>z.kind==='castle'||z.kind==='fort'),strong=H.filter(z=>t.placeCover(t.WM,z.ty*MW+z.tx)>=1),
     line=o=>o.z.name+' '+o.p.key+' back '+S[(o.p.f+2)%4]+' (cover '+cv(o).map(v=>v.toFixed(1)).join(' ')+')';
   cov.has+=has.length;cov.guard+=guard.length;cov.H+=H.length;cov.strong+=strong.length;
   cov.not.push(...has.filter(o=>!guard.includes(o)).map(line));cov.at.push((tag||'the test world: ')+guard.length+'/'+has.length+' backed, '+strong.length+'/'+H.length+' strong');
   ok(first.length===bare.length,bare.length+' castles with no side covered: each a ring within a ring first, a realm\'s seat\'s own row (castle G) aside ('+mid.length+' laid out so; '+(bare.filter(o=>!mid.includes(o)).map(line).join(', ')||'none')+' found no place for one)');
   info(tag+'cover: '+P.map(line).join('; '))}
  info(tag+P.map(({z,p})=>z.name+' '+z.kind+' '+p.front+' '+(p.box.x1-p.box.x0+1)+'x'+(p.box.y1-p.box.y0+1)+' court '+p.court.w+'x'+p.court.h).join('; '));
  return P};
  const P=rules('');
  // ---- saved and loaded; off
  {const o=P[0],z=o.z,c=o.c,rec=z.saveRec(),sl=(rec[3].l||[]).find(l=>l.k==='centre')||{},q=new CP(z,JSON.parse(JSON.stringify(o.p.rec)));
   ok(sl.p&&sl.p.join()===o.p.rec.join(),'saved with its centre’s lot ('+z.name+': '+o.p.rec.join(' ')+')');
   ok(JSON.stringify(q.box)===JSON.stringify(o.p.box)&&q.at.join()===o.p.at.join()&&q.free.size===o.p.free.size&&q.slots(2).length===o.p.slots(2).length,'and made again from its record the same: its box, its gate, its court and ways, its slots');
   const p0=c.p;try{delete c.p;ok(CP.of(z)===null,'a saved game from before the plans (its centre has none): no plan, its ring fitted as before')}finally{c.p=p0}
   try{K.on=false;ok(CP.of(z)===null&&CP.make(z)===null,'off: none')}finally{K.on=kon}
   ok(CP.of(z)===o.p,'on again: its own')}
  // ---- a plan never costs a holding a work it has with none (CastlePlan#keeps: Skullrock's castle stood over its mine's rock):
  // its own world made again with the plans off, each fort's and castle's works by name
  {const works=()=>new Map(t.TOWNS.filter(z=>K[z.kind]).map(z=>[z.name,(z.lots||[]).filter(l=>t.ESTATES[l.k]).map(l=>l.k)])),on=works();
   try{K.on=false;const R=t.genWorld(t.classicSettings());Math.random=t.seeded(3);window.requestAnimationFrame=()=>0;t.forgeInstall(R);t.startGame('soldier',t.BGS.soldier);t.G.quietEvents=true}finally{K.on=kon}
   const off=works(),bad=[...on].filter(([n,ks])=>(off.get(n)||[]).some(k=>!ks.includes(k))).map(([n,ks])=>n+' ('+off.get(n).filter(k=>!ks.includes(k)).join(', ')+')');
   ok(on.size>=6&&!bad.length,'no fort or castle has fewer works with its plan than with none ('+on.size+'): '+(bad.join(', ')||'none'))}
  // ---- strong ground (step 5c): the test world's forts and castles on it, against its generator with PLACE_FORT cover 0 (none moved);
  // with its ring's room dry first (PLACE_DRY; the owner, 2026-12-10: "wall should never cross the rivers") a third of them at least:
  // a river's bend, strong ground, is wet ground for a ring (6 of 14 before, 5 with it)
  {const F=t.PLACE_FORT,c0=F.cover,n=(R,m)=>R.filter(h=>h.kind==='castle'||h.kind==='fort').filter(h=>t.placeCover(m,h.ty*m.w+h.tx)>=1).length;let off=null;
   try{F.cover=0;off=t.genWorld(t.classicSettings())}finally{F.cover=c0}
   const a=n(t.TOWNS,t.WM),b=n(off.holdings,off.map);
   ok(a>b&&a>=t.TOWNS.filter(h=>h.kind==='castle'||h.kind==='fort').length*(t.PLACE_DRY.on?1/3:.4),'the test world: '+a+' forts and castles on strong ground, '+b+' with none moved (PLACE_FORT cover 0)')}
  // ---- other worlds: the same rules (the tests' own world is one seed; -Seed only seeds a suite's dice; &ws=: one more world's seed)
  const ws=new URLSearchParams(location.search).get('ws');
  for(const seed of ['CASTLEPLAN','SECOND KEEP',...(ws?[ws]:[])]){const R=t.genWorld(t.normSettings({preset:'normal',seed}));Math.random=t.seeded(3);window.requestAnimationFrame=()=>0;t.forgeInstall(R);t.startGame('soldier',t.BGS.soldier);t.G.quietEvents=true;
   rules('world '+seed+': ');ok(t.WM===R.map,'(that world in use: '+t.TOWNS.length+' holdings)')}
  // ---- its back to cover, over the suite's worlds together (cov: the test world's and each other's)
  if(K.cover&&K.cover.on){ok(cov.has&&cov.guard>=cov.has*.75,cov.guard+' of '+cov.has+' with a side covered: its back to it, or its keep in the middle ('+cov.at.join('; ')+'; '+(cov.not.join(', ')||'none')+' not)');
   ok(cov.strong>=cov.H*.3,cov.strong+' of '+cov.H+' forts and castles on strong ground (placeCover; '+cov.at.join('; ')+')')}
 }finally{Math.random=r0;window.requestAnimationFrame=raf;X.on=on0;K.on=kon;t.Router.holdings()}
});
