'use strict';
// A walled holding's assault as a fight on the map (battle/ringworks.js RingWorks; doc/HOLDING_VARIANTS_DESIGN.md §6; the owner,
// 2026-12-06: "why separate world map and siege map? Why not create a separated siegemap like the world battle concept?"): the
// fight is fought at the holding, on the map's own picture, its field the map's window round the ring; the ring laid on the
// field's cells (a walk raised, sheer but at its stairs and your ladders; its gates shut till broken); the defenders posted;
// the wall's rules asked of the ring (the ram, the ladders, a stretch brought down, the banner); what falls falls on the map's
// picture at once and is noted on the holding; a breach not yet mended is open when it is stormed again. The one siege battle (the
// owner, 2026-12-10: "make sure that the seige is only have one battle version"): the wall's own rules once checked on a straight
// wall's field (tests/siegewalls.js, tests/settlementsiege.js) checked here: the engines by the siege's day and their stones, the
// mangonel, a ladder thrown down and raised, pitch on the ram's crew, a mantlet's cover, the standard taken by holding it, your
// captain at the breach and inside the wall, no ram before it is built; what an assault leaves told, saved and mended. A raid on a
// village and RING_FIGHT.on false: the open field.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,X=t.RING_FIGHT,SW=t.SIEGE_WALL,keep=[t.TOWN_WALL.on,t.FIELD_SIZES.on,t.TERRAIN.on,X.on],B=()=>t.B;
 const set=([a,c,e,f])=>{t.TOWN_WALL.on=a;t.FIELD_SIZES.on=c;t.TERRAIN.on=e;X.on=f};
 try{
  set([true,true,true,true]);Kit.begin('soldier',1);Kit.clear();Kit.world();{const r=t.partyRoster(P);r.add('hum_foot',8);r.add('archer',4)}t.Router.holdings();
  // (the first ring, of no plan's first, whose garrison stands on its south walk as well as its towers' tops when stormed from the
  // south: walls never on water (the owner, 2026-12-10: "wall should never cross the rivers") moved Ashford, the one these checks
  // were written on, to dry ground and a plan)
  const hs=t.TOWNS.filter(z=>z.owner&&z.owner!=='player'&&z.walled()&&t.wallOf(z)>=2&&t.TownWall.of(z)&&t.TownWall.of(z).plan.gates.some(g=>g.side==='S')).sort((a,c)=>!!t.TownWall.of(a).plan.plan-!!t.TownWall.of(c).plan.plan);
  const south=z=>{const q=t.TownWall.of(z).plan,g=q.gates.find(o=>o.side==='S'),[x,y]=q.px(g.x+g.w/2,g.y+g.h/2);t.Timed.of(P,'hostile').extend(z.owner,60);Kit.world();Kit.goTo(x,y+56);P.siege={town:z.name,days:9};G.bes=z;G.mode='besiege';t.startAssault(z,'siege');Kit.engage();
    const w=B().works,n=B().units.filter(u=>u.team!==0&&u.hp>0&&w.K[w.half(u.x,u.y)]===1&&w.secs[w.secOf[w.half(u.x,u.y)]].side==='S').length;t.B=null;t.fieldDone();P.siege=null;Kit.world();return n>0};
  const h=hs.find(south)||hs[0],ring=t.TownWall.of(h),p=ring.plan,S=p.S;
  t.Timed.of(P,'hostile').extend(h.owner,60);
  const gs=p.gates.find(g=>g.side==='S'),[gx,gy]=p.px(gs.x+gs.w/2,gs.y+gs.h/2);
  const assault=(days=9)=>{Kit.world();Kit.goTo(gx,gy+56);P.siege={town:h.name,days};G.bes=h;G.mode='besiege';t.startAssault(h,'siege');Kit.engage();return B()};
  const done=()=>{t.B=null;t.fieldDone();P.siege=null;Kit.world()};
  // ---- the fight is on the map, at the ring
  let b=assault(),w=b.works,a=b.world,T2=b.terrain,cs=T2.cs;
  ok(!!a&&w instanceof t.RingWorks&&w.t===h&&t.RingWorks.live(h)===w,'the assault on '+h.name+' is a fight on the map, at its ring (world '+!!a+', works '+(w&&w.constructor.name)+')');
  {const [ox,oy]=p.px(0,0),f=a.field({x:ox,y:oy});let out=0;for(let i=0;i<S*S;i++)if(p.full[i]){const m=w.mid(i%S,(i/S)|0);if(!a.inside(m))out++}
   ok(w.n*cs===t.TILE/2*a.scale&&Math.abs(f.x-w.c0*cs)<1e-6&&Math.abs(f.y-w.r0*cs)<1e-6&&!out,'its field the map\'s own window: a half tile of the map '+w.n+' cells, the plan\'s corner on a cell\'s, the whole ring inside the fight\'s edge ('+out+' out)')}
  // (an octa's floor off the walk level with the walk through it, whatever ground is under it)
  {let walk=0,up=0,bad=0;for(let i=0;i<S*S;i++)if(w.K[i]===1||w.K[i]===2){walk++;w.cells(i%S,(i/S)|0,c=>{up++;if(!w.up[c]||T2.lift[c]<w.z||T2.lvl[c]<w.g0[c]+(p.ring[i]||p.fore[i]?w.L:0)||T2.built[c])bad++})}
   let shut=0;for(const g of w.gates)for(const i of g.tiles)w.cells(i%S,(i/S)|0,c=>{if(T2.built[c]===1)shut++});
   ok(walk>20&&up===walk*w.n*w.n&&!bad&&shut===w.gates.reduce((n,g)=>n+g.tiles.length,0)*w.n*w.n,'the ring laid on its cells: '+walk+' half tiles of walk raised '+w.L+' levels, its men drawn up '+w.z+' px ('+bad+' wrong); its '+w.gates.length+' gates shut ('+shut+' cells)')}
  // (its moat (world/mapplan.js MapPlan#ditch; the owner, 2026-12-07: "build a moat"): water on the field, waded (a ford's); a ladder in it only where no dry ground is before the wall)
  if(p.moat){let n=0,bad=0;for(const v of p.moat.water){const [x,y]=p.spot(v);for(const [i,j] of [[0,0],[1,0],[0,1],[1,1]])w.cells(x+i,y+j,c=>{if(!w.up[c]){n++;if(T2.kind[c]!==t.TKIND.ford)bad++}})}
   ok(n>0&&!bad&&w.lad.every((l,k)=>!l.wet||w.lad.slice(k).every(m=>m.wet)),'its moat water waded on the field: '+n+' cells ('+bad+' not); its ladders on dry ground first ('+w.lad.filter(l=>l.wet).length+' of '+w.lad.length+' in the water)')}
  else info(h.name+' has no moat');
  // ---- the defenders at their posts, yours outside
  {const them=b.units.filter(u=>u.team!==0&&u.hp>0),mine=b.units.filter(u=>u.team===0&&u.hp>0),on=them.filter(u=>w.high(u.x,u.y)),ins=them.filter(u=>!w.high(u.x,u.y)&&w.within(u));
   ok(on.length>0&&on.length+ins.length===them.length&&mine.every(u=>!w.within(u)&&!w.high(u.x,u.y)),'the defenders posted: '+on.length+' on the walk, '+ins.length+' inside the ring ('+(them.length-on.length-ins.length)+' elsewhere); your '+mine.length+' outside it');
   ok(on.every(u=>!u.s.mounted)&&mine.every(u=>!u.s.mounted)&&b.holds===true,'everyone on foot; the defenders hold their posts till roused');
   const u=on[0],fy=w.footOf(u),wy=a.world(u).y;ok(fy>wy&&fy<=wy+t.TILE/2+X.foot+1e-6&&!w.footOf(mine[0]),'a man on the walk stands in front of his wall\'s picture (his depth '+fy.toFixed(1)+', his ground '+wy.toFixed(1)+'); one on the ground by his own feet')}
  // (those on its walk: a great wall's gallery's men stand inside it, not on it: RingWorks#galleries)
  // ---- a battlement (the owner, 2026-12-06: "make sure that the walls is allowed the units to be stacked or place on top like
  // archer shooting from above. Or is it a battlement"): its shooters behind the parapet, shooting from above; a tower's top
  {const on=b.units.filter(u=>u.team!==0&&u.hp>0&&w.K[w.half(u.x,u.y)]===1&&!(u.slit&&u.slit.gallery)),k=w.n*cs,row=p.def.wallRow({k:'wall'}),A=t.TownWall.art(h,ring),cr=A.filter(q=>q.crest),HL=t.HILL;
   const sec=u=>w.secs[w.secOf[w.half(u.x,u.y)]],off=u=>{const i=w.half(u.x,u.y),s=sec(u),m=w.mid(i%S,(i/S)|0);return k/2-((u.x-m.x)*s.nx+(u.y-m.y)*s.ny)};
   ok(on.length>0&&on.every(u=>Math.abs(off(u)-X.edge*a.scale)<1e-6&&w.high(u.x,u.y)),'its shooters stand at the walk\'s outer edge, '+X.edge+' px of the map inside its face ('+on.length+')');
   const south=on.filter(u=>sec(u).side==='S'),behind=u=>{const q=a.world(u),f=w.footOf(u);return cr.some(c=>c.solid&&q.x>=c.x&&q.x<c.x+c.w&&c.foot-1>f&&c.foot-1<f+4)};
   ok(row.para>=4&&cr.length>0&&south.length>0&&south.every(behind),'a battlement: a parapet '+row.para+' px over the walk and merlons '+row.crown[1]+' more; the south one a picture of its own before the men on its walk ('+cr.length+' pieces), each of the '+south.length+' on the south walk behind it');
   const u=on[0],i=t.tIx(T2,u.x,u.y),rm=T2.rangeMul(i),two=on.length>1?w.cover(u,on[1]):1;
   ok(T2.lvl[i]===w.g0[i]+w.L&&rm>=1+HL.range*w.L-1e-9&&w.cover(u,{x:w.you.x,y:w.you.y,team:0})===SW.cover&&two===1&&w.cover({x:w.you.x,y:w.you.y,team:1},u)===1,
    'shooting from above: '+w.L+' levels up, his range times '+rm.toFixed(2)+'; a shot loosed below does him '+SW.cover+' of its harm, one from the walk all of it, and his the man below all of it');
   const tws=[];for(let j=0;j<S*S;j++)if(w.K[j]===2)tws.push(j);const [,oy]=p.px(0,0),pic=j=>{const q=p.block[j]?p.towers[p.block[j]-1]:{x:j%S,y:(j-j%S)/S},n=p.def.at(q.x,q.y).name;return p.art.pieces.find(o=>o.piece===n)};/* (a tower its whole tile of the map: the picture of the one whose top it is) */
   const open=tws.filter(j=>!w.towerAt(j).roof),good=j=>{const tw=w.towerAt(j),m=w.mid(j%S,(j/S)|0),f=w.footOf(m),q=pic(j);let lz=0;w.cells(j%S,(j/S)|0,c=>{lz=T2.lift[c]});return lz===tw.z&&(tw.roof?lz===w.z&&(!q||f<oy+q.y/2-1):lz>=w.z&&!!q&&f>oy+q.y/2-1)};
   ok(tws.length>0&&tws.every(good),'a tower\'s top: a man on an open one drawn up by its own height, before its picture ('+open.length+' of '+tws.length+'; '+[...new Set(open.map(j=>w.towerAt(j).z))].join(', ')+' px); in a roofed one behind it, at the walk\'s height')}
  /* ---- a deck, not a ledge (the owner, 2026-12-06, with a board of a wall-walk: "the wall with battlement should be bigger"):
     the walk its wall's whole width, two half tiles deep, its shooters on the half at the parapet, the way past behind them */
  {const fore=[],line=[];for(let j=0;j<S*S;j++)if(w.K[j]===1)(p.fore[j]?fore:line).push(j);const on=b.units.filter(u=>u.team!==0&&u.hp>0&&w.K[w.half(u.x,u.y)]===1&&!(u.slit&&u.slit.gallery)),k=w.n*cs;
   const outer=u=>{const s=w.secs[w.secOf[w.half(u.x,u.y)]];return !w.high(u.x+s.nx*k,u.y+s.ny*k)},same=fore.every(j=>{const hj=p.host[j];return hj>=0&&p.ring[hj]&&p.tile(j%S,(j-j%S)/S)===p.tile(hj%S,(hj-hj%S)/S)&&w.secOf[j]===w.secOf[hj]});
   ok(fore.length>20&&same&&on.length>0&&on.every(outer),'a deck two half tiles deep: '+fore.length+' half tiles of its outer half raised with the '+line.length+' of its line, each its line\'s own stretch; its '+on.length+' shooters on the half at the parapet')}
  /* ---- the battlement's posts (the owner, 2026-12-06: "The battlement should have a snap position to let player choose and place
     unit"): places on the walk at its parapet, the defenders' shooters on them; an order onto the walk gives each man of yours
     one, the free ones nearest where you point, each group's own; any other order takes them off it */
  {const PS=w.posts(),on=b.units.filter(u=>u.team!==0&&u.hp>0&&w.K[w.half(u.x,u.y)]===1&&!(u.slit&&u.slit.gallery)),at=(u,q)=>Math.hypot(u.x-q.x,u.y-q.y)<1e-6,d=(q,o)=>Math.hypot(q.x-o.x,q.y-o.y);
   ok(PS.length>40&&PS.length%X.perTile===0&&PS.every(q=>w.K[q.i]===1&&w.half(q.x,q.y)===q.i&&w.high(q.x,q.y))&&on.length>0&&on.every(u=>PS.some(q=>at(u,q))),'the battlement\'s posts: '+PS.length+' on its walk, '+X.perTile+' a half tile at its parapet; each of its '+on.length+' shooters on one');
   const mine=Object.keys(b.groups).filter(id=>b.groups[id].team===0&&t.grpUnits(id).length),g=mine.find(id=>b.groups[id].role==='arc')||mine[0],g2=mine.find(id=>id!==g),gr=b.groups[g],m=t.grpUnits(g);
   const was={ax:gr.ax,ay:gr.ay,face:gr.face,cf:gr.currentFacing,order:gr.order,s:m.map(u=>[u.sx,u.sy])},held=PS.find(q=>on.some(u=>at(u,q))),q=PS.filter(o=>w.free(o,[g])).sort((o,e)=>d(o,w.you)-d(e,w.you))[0];
   const pk=w.pick([g],q.x,q.y),pts=pk&&pk[0].pts,far=pts?Math.max(...pts.map(o=>d(o,q))):0,nearer=PS.filter(o=>w.free(o,[g])&&!pts.includes(o)&&d(o,q)<far-1e-6).length;
   ok(!!pk&&pk.length===1&&pk[0].g===g&&pts.length===m.length&&pts[0]===q&&new Set(pts).size===pts.length&&pts.every(o=>w.free(o,[g]))&&!nearer&&!w.free(held,[g])&&!pts.includes(held),
    'pointing at the walk: a post for each of the '+m.length+' men of a group, the free ones nearest the point ('+nearer+' nearer left out, the farthest '+(far/a.scale).toFixed(1)+' px of the map off); a post a defender stands on is not free');
   const up=w.pick([g],q.x,q.y-w.z*w.k);ok(w.pick([g],w.you.x,w.you.y)===null&&!!up&&up[0].pts[0]===q,'pointing at the walk as drawn, up by its height, finds the same posts; pointing at the ground outside finds none');
   const done=w.man([g],q.x,q.y),slot=u=>({x:gr.ax+u.sx,y:gr.ay+u.sy}),each=pts.every(o=>m.filter(u=>at(slot(u),o)).length===1),s=q.s;
   ok(done&&gr.onWall.length===pts.length&&gr.onWall.every((o,i)=>o===pts[i])&&each&&gr.order==='hold'&&Math.abs(Math.cos(gr.face)-s.nx)<1e-6&&Math.abs(Math.sin(gr.face)-s.ny)<1e-6,'ordered onto the walk: each man\'s place one of its posts, one a man, the group turned out over its parapet (the '+s.side+' stretch)');
   const two=g2?w.pick([g2],q.x,q.y):null;ok(!g2||!!two&&two[0].pts.every(o=>!pts.includes(o)),'a second group pointed at the same place takes other posts, though the first has not yet come to its own');
   t.layForm(g);const kept=pts.every(o=>m.filter(u=>at(slot(u),o)).length===1);gr.moveTo(was.ax,was.ay,{turn:false});t.layForm(g);
   ok(kept&&!gr.onWall&&!m.some(u=>pts.some(o=>at(slot(u),o))),'its formation laid again keeps it on its posts; a move elsewhere takes it off them, formed up as it was');
   Object.assign(gr,{ax:was.ax,ay:was.ay,face:was.face,currentFacing:was.cf,order:was.order});m.forEach((u,i)=>{u.sx=was.s[i][0];u.sy=was.s[i][1]})}
  // ---- a tower astride a cut corner (the owner's board "Diagonal curtain", 2026-12-07; gfx/defenceart.js DefenceArt.octa): its
  // walk through it; a man of yours in it drawn behind its south side and before its far one, and it cut away while he is in it
  {const os=t.DefenceArt.octas(p);if(!os.length)info(h.name+' has no tower astride a cut corner');else{const o=os[0],[ox,oy]=p.px(0,0),m=b.units.find(u=>u.team===0&&u.hp>0&&!u.hero),was={x:m.x,y:m.y},f=a.field({x:ox+o.x/2,y:oy+o.y/2});m.x=f.x;m.y=f.y;
    const hi=w.high(f.x,f.y),ft=w.footOf(m),inn=w.octIn(m),cut=t.TownWall.cutAway(h),y0=oy+(o.y-o.a)/2,y1=oy+(o.y+o.a)/2,pc=t.TownWall.art(h,ring).filter(q=>q.oct===o.i);m.x=was.x;m.y=was.y;const none=t.TownWall.cutAway(h);
    ok(hi&&!!inn&&inn.i===o.i&&ft>y0&&ft<y1&&cut.has(o.i)&&!none.has(o.i)&&[0,1,2].every(k=>pc.some(q=>q.room===k)),'a tower astride its '+['NW','NE','SE','SW'][o.d.k]+' corner: a man of yours at its middle is on the walk ('+hi+'), drawn behind its south side and before its far one (foot '+ft.toFixed(1)+' within '+y0.toFixed(1)+'..'+y1.toFixed(1)+'); it is cut away while he is in it and whole when he is not; its pictures whole, back and front (rooms '+pc.map(q=>q.room).join(',')+')')}}
  // ---- the ways in: the ladders and the stairs, till a gate is broken or a stretch falls
  const flagIn=w.within(w.flag),by=()=>t.wayLen(w.you,w.flag);
  {const l0=by();for(const l of w.lad)w.throwDown(l);const l1=by();for(const l of w.lad)w.raiseUp(l);const l2=by();
   ok(flagIn&&w.lad.length===X.ladders&&w.stairs.length>0&&isFinite(l0)&&!isFinite(l1)&&Math.abs(l2-l0)<1,'the gates shut: a way in by your '+w.lad.length+' ladders and its stairs ('+Math.round(l0)+' px); the ladders thrown down, none ('+l1+'); raised, as before')}
  {const g=w.gateBy(w.you,true),rp=w.ramPoint(),foot=b.units.filter(u=>u.team===0&&u.hp>0&&!u.s.range&&!u.hero).slice(0,6);for(const u of foot){u.x=rp.x;u.y=rp.y}const hp=g.hp;w.ramStep(1);
   ok(w.ram&&g.side==='S'&&g.hp<hp&&Math.abs(hp-g.hp-foot.length*SW.ram)<1e-6,'the ram works the gate nearest your army (its '+t.SIDE_N[g.side]+' one): '+foot.length+' of your foot at it take '+(hp-g.hp)+' a second from it')}
  {b.auto=true;const Cm=t.Commander.of(0),N=Cm.groups(),rp=w.ramPoint(),feet=w.lad.map(l=>w.ladFoot(l,t.SIEGE_AI.foot*w.k));for(const id of N.inf||[]){const g=b.groups[id];g.tgt=null}Cm.siege(N);
   const at=(N.inf||[]).map(id=>b.groups[id]).filter(g=>t.grpUnits(g.id).some(u=>u.hp>0&&!u.s.range)),toRam=at.filter(g=>Math.hypot(g.ax-rp.x,g.ay-rp.y)<6).length,toLad=at.filter(g=>g.hasTarget||feet.some(f=>Math.hypot(g.ax-f.x,g.ay-f.y)<6)).length;
   ok(at.length>0&&toRam>=1&&toRam+toLad===at.length,'its attacker\'s captains order by the ring\'s own ways: '+toRam+' of '+at.length+' foot groups to the ram, '+toLad+' to the ladders');b.auto=false}
  // ---- the fight at the wall (SIEGE_FIGHT): a ladder thrown down and raised again, pitch on the ram's crew, a mantlet's cover
  {const F=t.SIEGE_FIGHT,D=F.ladder,odds0=D.odds,k=w.k,l=w.lad.find(q=>q.up),tx=l.x-l.nx*w.inset,ty=l.y-l.ny*w.inset,def=b.units.find(u=>u.team!==0&&u.hp>0&&w.high(u.x,u.y)),me=b.units.find(u=>u.team===0&&u.hp>0&&!u.hero&&!u.s.range),keep=new Map(b.units.map(u=>[u,[u.x,u.y]]));
   try{D.odds=1;for(const u of b.units)if(u!==def&&u!==me&&(Math.hypot(u.x-tx,u.y-ty)<D.reach*k+8||Math.hypot(u.x-l.x,u.y-l.y)<D.foot*k+8)){u.x=w.you.x;u.y=w.you.y}
    def.x=tx;def.y=ty;const f=w.ladFoot(l,6*k);me.x=f.x;me.y=f.y;const hp0=me.hp;l.look=0;w.ladderStep(.01);
    ok(w.high(tx,ty)&&!l.up&&me.hp<hp0,'a defender at a ladder\'s top, none of yours up there and one at its foot: he throws it down, your man by it hurt ('+Math.round(hp0)+' → '+Math.round(me.hp)+')');
    def.x=w.you.x;def.y=w.you.y;const f2=w.ladFoot(l,D.foot*k*.5);me.x=f2.x;me.y=f2.y;w.ladderStep(D.raise*.5);const half=l.up;w.ladderStep(D.raise*.5+.01);
    ok(!half&&l.up,'your foot at its foot raise it again after '+D.raise+' s, not at once')}finally{D.odds=odds0;for(const [u,[x,y]] of keep){u.x=x;u.y=y}}
   const P2=F.pitch,g=w.gateBy(w.you,true),rp=w.ramPoint(g),crew=b.units.filter(u=>u.team===0&&u.hp>0&&!u.hero&&!u.s.range).slice(0,3),h0=crew.map(u=>u.hp);for(const u of crew){u.x=rp.x;u.y=rp.y}
   g.ramT=b.t;g.pitchCool=.001;w.pitchStep(.01);const h1=crew.map(u=>u.hp);w.pitchStep(.01);
   ok(w.ram&&!g.open&&crew.every((u,i)=>h1[i]<h0[i]&&u.hp===h1[i])&&g.pitchCool>=P2.every[0]-.02,'the ram at work: '+(w.kind==='stake'?'stones':'pitch')+' poured on its crew, every man of it hurt; then not for '+P2.every[0]+'-'+P2.every[1]+' s');
   // (P2, doc/CASTLE_PARTS_DESIGN.md §3.2: at a gate with pitch holes the pitch reaches SIEGE_FIGHT.pitch.holes.r px, past the plain r)
   {const D=w.plan.def,row=D.row(D.at(g.of.x,g.of.y)),u=crew[0],d=(P2.r+P2.holes.r)/2*k;for(const c of crew){c.x=w.you.x;c.y=w.you.y}u.x=g.x+g.nx*d;u.y=g.y+g.ny*d;const hp=u.hp;g.ramT=b.t;g.pitchCool=.001;w.pitchStep(.01);
    ok(g.holes===!!row.holes&&(g.holes?u.hp<hp:u.hp===hp),'its gate ('+row.id+') '+(g.holes?'with pitch holes: the pitch reaches a man '+Math.round(d/k)+' px out, past the plain '+P2.r:'without pitch holes: none reaches a man '+Math.round(d/k)+' px out'))}
   // (P2, doc/CASTLE_LINES_LEVELS_DESIGN.md §4: a great wall's gallery, loops along its stretches, bowmen in them on your side, unseen)
   // (bowmen go over the gates, to the watches and the towers' slits first: the gallery takes from those left, so a garrison with
   // no bowman left for the walk or the reserve has none in it)
   {const G=w.plan.def.wallRow({k:'wall'}).gallery,gl=w.galleries(),inG=(w.gar?w.gar.sq:[]).filter(q=>q.kind==='room'&&q.slit&&q.slit.gallery),men=inG.flatMap(q=>w.gar.live(q));
    const spare=(w.gar?w.gar.sq:[]).filter(q=>q.kind==='walk'||q.kind==='reserve').flatMap(q=>w.gar.live(q)).filter(u=>b.groups[u.grp]&&b.groups[u.grp].role==='arc').length;
    if(G)ok(gl.length>0&&gl.every(o=>w.stand(o)&&!o.T.tiles.length)&&(men.length>0||!spare)&&men.every(u=>u.residentHidden),'its great wall\'s gallery: '+gl.length+' loops along its stretches, '+men.length+' bowmen in those on your side, unseen ('+spare+' bowmen on the walk or in reserve)');
    else ok(!gl.length,'no gallery on a wall without one ('+w.kind+')')}
   for(const [u,[x,y]] of keep){u.x=x;u.y=y}
   const M=F.mantlet,clear=q=>![-6,M.back*k/2].some(d=>w.high(q.x+q.nx*d,q.y+q.ny*d)),m=w.mantlets.find(clear)||w.mantlets[0],u=me,ux=u.x,uy=u.y,wall={x:m.x-m.nx*100,y:m.y-m.ny*100,team:1},put=d=>{u.x=m.x+m.nx*d;u.y=m.y+m.ny*d};
   put(M.back*k/2);const cv=w.cover(u,wall),bk=w.cover(u,{x:u.x+m.nx*60,y:u.y+m.ny*60,team:1});put(-6);const fr=w.cover(u,wall);u.x=ux;u.y=uy;info(w.mantlets.filter(q=>!clear(q)).length+' of '+w.mantlets.length+' mantlets stand against the wall-walk\'s cells');
   ok(w.mantlets.length>=M.n[0]&&w.mantlets.length<=M.n[1]&&cv===M.cover&&bk===1&&fr===1,'your '+w.mantlets.length+' mantlets: behind one, a shot from the wall does '+M.cover+' of its harm; from behind, or before it, all of it ('+[cv,bk,fr].join(', ')+')')}
  {const u=b.units.find(q=>q.team!==0&&q.hp>0&&w.high(q.x,q.y)),me=b.units.find(q=>q.team===0&&q.hp>0);ok(w.cover(u,me)===SW.cover&&w.cover(me,u)===1,'a man on the walk takes '+w.cover(u,me)+' of a shot loosed below it; one below it all of it')}
  // ---- a stretch brought down: on the grid, on the map's picture, noted on the holding
  const key0=(t.TownWall.art(h,ring),p.art.key);
  {for(const l of w.lad)w.throwDown(l);const s=w.mark(),n0=b.units.filter(u=>u.team!==0&&u.hp>0&&s.tiles.includes(w.half(u.x,u.y))),i0=s.tiles[0],m0=w.mid(i0%S,(i0/S)|0),vic=n0[0]||b.units.find(u=>u.team!==0&&u.hp>0);if(!n0.length){vic.x=m0.x;vic.y=m0.y}const v0=vic.hp;w.collapse(s);let up=0;for(const i of s.tiles)w.cells(i%S,(i/S)|0,c=>{if(w.up[c]||T2.lift[c])up++});const l=by(),sc=t.Scars.of(h);
   ok(s.down&&!up&&isFinite(l)&&w.gapsOut(10).length===1&&vic.hp<v0,'a stretch of '+s.tiles.length+' half tiles brought down: its cells the ground\'s again, a way in by the breach with every ladder down ('+Math.round(l)+' px); its men fall with it, hurt');
   t.TownWall.art(h,ring);ok(p.art.key!==key0&&p.art.skip.size>=s.tiles.length&&s.tiles.every(i=>p.art.skip.has(i))&&!!sc&&sc.holes===1&&s.w.every(q=>sc.at.includes(q)),'the map\'s own picture shows it down at once ('+p.art.skip.size+' half tiles of wall gone, rubble there); noted on the holding (its '+t.SIDE_N[sc.side]+' wall, '+sc.holes+' breach)');
   ok(w.aimAt(w.secs.find(q=>!q.down).x,w.secs.find(q=>!q.down).y)===(w.engines.some(e=>e.hp>0))&&w.engines.length===t.siegeEngines(h),'your '+w.engines.length+' engines stand with your army; a click on a standing stretch is their mark');
   b.auto=true;const Cm=t.Commander.of(0),N=Cm.groups(),gaps=w.gapsOut(t.SIEGE_AI.foot*w.k);for(const id of N.inf||[])b.groups[id].tgt=null;Cm.siege(N);const sent=(N.inf||[]).filter(id=>{const g=b.groups[id];return g.hasTarget||gaps.some(q=>Math.hypot(g.ax-q.x,g.ay-q.y)<6)});b.auto=false;
   ok(gaps.length===1&&sent.length>0,'your captain sends his foot at the breach ('+sent.length+' of '+(N.inf||[]).length+' groups)')}
  // ---- the engines (SIEGE_ENGINE): yours by the siege's day, loosing at their mark; the defenders' mangonel on a tower
  {const E=t.SIEGE_ENGINE,s0=P.siege,n=d=>{P.siege={town:h.name,days:d};return t.siegeEngines(h)};
   ok(n(E.days-1)===0&&n(E.days)===1&&n(E.days+E.more)===2&&n(E.days+E.more*9)===E.most,'trebuchets by the siege\'s day: none before day '+E.days+', one more every '+E.more+', '+E.most+' at most');P.siege=s0;
   ok(t.wallOf(h)>=E.def.lv?!!w.mangonel:!w.mangonel,'the defenders\' mangonel on a tower behind walls of stone or better ('+!!w.mangonel+')');
   if(w.mangonel){const e=w.engines[0],e0=e.hp;w.land({def:true,at:e,tx:e.x,ty:e.y});ok(e.hp<e0,'the mangonel\'s stone on a trebuchet: its strength taken ('+e0+' → '+Math.round(e.hp)+')')}
   const sh=w.shots.length;let landed=0;w.land=q=>{if(!q.def)landed++};try{for(let i=0;i<40;i++)w.engineStep(.25)}finally{delete w.land;w.shots.length=0}ok(w.engines.length>0&&landed>sh,'in the fight, your trebuchets loose their stones ('+landed+' landed in 10 s; none let fall here)')}
  // (a stretch battered and standing: the three states of a piece, whole, battered, breached)
  {const s=w.secs.find(q=>!q.down&&!q.dent),key1=p.art.key,n0=p.art.skip.size;s.hp=s.hp0*X.dent+1;w.land({tx:-999,ty:-999,sec:s});const sc=t.Scars.of(h),A=t.TownWall.art(h,ring);
   ok(!s.down&&s.dent&&s.hp>0&&s.hp<=s.hp0*X.dent&&s.w.every(q=>w.pic.hurt.includes(q)&&sc.hurt.includes(q))&&p.art.key!==key1&&p.art.skip.size===n0&&A.length>0&&/breached/.test(t.Scars.line(h)),'a stone takes a stretch under '+X.dent+' of its strength: it stands battered (its merlons gone, cracked), on the map\'s picture at once and noted on the holding ('+sc.hurt.length+' tiles)')}
  // ---- a shut gate with nobody behind it: yours come to its face, and men of the garrison go to it (WALL_GARRISON.guard)
  {const G=w.gar,Y=t.WALL_GARRISON,g=w.gates.filter(q=>!q.open&&!q.ward).pop(),at=()=>G.sq.filter(q=>q.kind==='line'&&q.home===g).flatMap(q=>G.live(q));
   for(const q of G.sq)if(q.kind==='line'&&q.home===g)q.kind='reserve';const n0=at().length;G.guard();const idle=at().length,u=b.units.find(u=>u.team===0&&u.hp>0&&!u.hero&&!u.left),x=u.x,y=u.y;u.x=g.x+g.nx*w.unit*2;u.y=g.y+g.ny*w.unit*2;G.guard();const m=at(),go=m[0]&&b.groups[m[0].grp];u.x=x;u.y=y;
   ok(!n0&&!idle&&m.length>0&&m.length<=Y.guard&&go&&Math.hypot(go.ax-g.x,go.ay-g.y)<6*w.unit,'a shut gate with nobody behind it: none sent while yours are away, '+m.length+' run to it once they come to its face')}
  // ---- a gate broken
  {const g=w.gateBy(w.you,true),other=w.gates.find(q=>q!==g&&!q.bar),from={x:g.x+g.nx*60,y:g.y+g.ny*60},l0=t.wayLen(from,w.flag);w.breach(g);const l1=t.wayLen(from,w.flag);let shut=0;for(const i of g.tiles)w.cells(i%S,(i/S)|0,c=>{if(T2.built[c])shut++});t.TownWall.art(h,ring);
   ok(g.open&&w.open&&!shut&&l1<l0&&t.Scars.down(p,w.pic,g.of)&&(!other||!t.Scars.down(p,w.pic,other.of))&&t.Scars.of(h).gate,'the gate broken: its cells open, the way in by it shorter ('+Math.round(l1)+' px, '+Math.round(l0)+' before); the map shows that gate broken and no other; noted on the holding')}
  // ---- your captain inside the wall: to the standard (or, an inner ward's gate shut before it, its way in)
  {const f=w.flag,to=w.wayIn&&w.wayIn(0)||f;b.auto=true;const Cm=t.Commander.of(0),N=Cm.groups(),id=(N.inf||[])[0],g=id&&b.groups[id];
   if(g){for(const u of t.grpUnits(id))if(u.hp>0){u.x=f.x;u.y=f.y}g.tgt=null;Cm.siege(N);ok(Math.hypot(g.ax-to.x,g.ay-to.y)<6||g.hasTarget,'your captain sends a group inside the wall to the standard ('+(to===f?'in the court':'the inner ward\'s way in')+')')}b.auto=false}
  // ---- the standard (SIEGE_FIGHT.flag): held by yours alone it is taken, lost again slowly while theirs alone stand by it
  {const F=t.SIEGE_FIGHT.flag,f=w.flag,k=w.k,them=b.units.filter(u=>u.team!==0&&u.hp>0&&!u.left),mine=b.units.filter(u=>u.team===0&&u.hp>0&&!u.hero).slice(0,3),away=u=>{u.x=w.you.x;u.y=w.you.y},by=(u,i)=>{u.x=f.x+i*3;u.y=f.y};
   b.units.filter(u=>u.team===0&&u.hp>0).forEach(away);them.forEach(away);mine.forEach(by);w.flagStep(F.hold/2);const p1=f.prog;mine.forEach(away);by(them[0],0);w.flagStep(1);const p2=f.prog;away(them[0]);mine.forEach(by);w.flagStep(F.hold);
   ok(Math.abs(p1-F.hold/2)<.01&&p2<p1&&p2>0&&f.taken,'yours alone by it: its taking goes on ('+p1.toFixed(1)+' s); theirs alone: lost again, slowly ('+p2.toFixed(1)+'); held '+F.hold+' s: taken');
   ok(them.length>0&&them.every(u=>u.rout||u.left||u.hp<=0)&&them.filter(u=>u.hp>0).every(u=>{const r=t.resolveOf(u);return !r||r.shattered}),'the banner in the hall\'s court taken: every defender breaks for good, none rallies ('+them.length+')')}
  done();
  // ---- what it left (world/scars.js Scars): told on its page, saved with the holding, mended in time
  {const SC=t.Scars,XS=t.SETTLEMENT,rec=h.saveRec(),kp=h.scar;ok(/wall is breached/.test(SC.line(h))&&new RegExp('day '+(kp.day+XS.scar.days)).test(SC.line(h)),'told on its page: '+SC.line(h));
   delete h.scar;h.loadRec(rec);ok(JSON.stringify(h.scar)===JSON.stringify(kp),'saved with the holding and read back');
   const d0=G.day;G.day=kp.day+XS.scar.days;const gone=!SC.of(h)&&!h.scar&&SC.line(h)==='';G.day=d0;h.scar=kp;ok(gone,'mended after '+XS.scar.days+' days')}
  // ---- stormed again before it is mended: the map shows the breach, so it is one
  {b=assault();w=b.works;const g=w.gates.find(q=>q.side==='S'&&!q.bar),dn=w.secs.filter(q=>q.down);
   ok(w instanceof t.RingWorks&&g.open&&dn.length===1&&isFinite(t.wayLen(w.you,w.flag))&&w.lad.every(l=>!w.secs[w.secOf[l.i]].down),'stormed again before it is mended: its broken gate open and its breach down as the fight begins ('+dn.length+' stretch), no ladder set against the breach');
   const bat=w.secs.filter(q=>q.dent&&!q.down);ok(bat.length>0&&bat.every(q=>q.hp<=q.hp0*X.dent)&&bat.every(q=>q.w.every(m=>w.pic.hurt.includes(m))),'and its battered stretch battered still: at '+X.dent+' of its strength as the fight begins ('+bat.length+')');done()}
  // ---- before the ram is built: ladders only, the gate holds; no engines yet
  {delete h.scar;b=assault(t.LADDER_DAYS);w=b.works;const g=w.gateBy(w.you,true),rp=w.ramPoint(g),foot=b.units.filter(u=>u.team===0&&u.hp>0&&!u.s.range&&!u.hero).slice(0,4);for(const u of foot){u.x=rp.x;u.y=rp.y}const hp=g.hp;w.ramStep(2);
   ok(!w.ram&&g.hp===hp&&!w.engines.length,'before the ram is built ('+t.LADDER_DAYS+' days): ladders only, the gate holds, no trebuchet yet');done()}
  // ---- a raid on a village with no walls, and RING_FIGHT.on false: the open field
  {const v=t.TOWNS.find(z=>z.owner===h.owner&&!z.walled());if(v){Kit.world();Kit.goTo(v.x,v.y+60);G.bes=v;G.mode='besiege';t.startAssault(v,'raid');ok(!!B()&&!B().works,'a raid on '+v.name+' (no walls): the open field');done()}else info('no village of '+h.owner+' to raid')}
  {X.on=false;delete h.scar;b=assault();ok(!!b&&!b.world&&!b.works,'RING_FIGHT.on false: the open field, no walls in it (on the map: '+!!(b&&b.world)+')');done();X.on=true}
  // ---- the men's own searches on its large field, and the fight won: the holding's fate is yours
  {delete h.scar;b=assault();w=b.works;T2=b.terrain;const g=T2.route.foot,far=t.routeBudget(g)>t.ROUTE.budget,RS=window.routeSearch;let n=0,over=0;
   // (a man under the wall after one on it: a goal out of his reach)
   const on=b.units.find(u=>u.team!==0&&u.hp>0&&w.high(u.x,u.y)),me=b.units.filter(u=>u.team===0&&u.hp>0&&!u.hero);
   window.routeSearch=function(gr,i,j,bud,need){const L=RS(gr,i,j,bud,need);n++;if(t.ROUTE_WS.n>t.ROUTE.budget)over++;return L};
   try{for(const u of me){u.wy=null;T2.routes.steerTo(u,on.x,on.y,g)}}finally{window.routeSearch=RS}
   const ws=me.map(u=>u.wy).filter(Boolean);
   ok(far&&n>0&&!over&&ws.length>0&&ws.every(W=>W.p.n<=t.ROUTE.budget&&W.w>=1),'on its field ('+T2.C+' by '+T2.R+' cells, larger than a standard one) a man\'s own search goes no farther than on a standard one ('+n+' searches, '+over+' past '+t.ROUTE.budget+' cells; kept '+Math.max(...ws.map(W=>W.w)).toFixed(1)+' times as long at most)');
   for(const u of b.units)if(u.team!==0&&u.hp>0){u.hp=0;t.Actor.of(u).wound(999,1,'blunt',null,true)}for(let i=0;i<900&&G.mode==='battle';i++)t.updateBattle(.05);
   const panel=()=>document.getElementById('panel').textContent;
   ok(G.capture===h&&/Decide its fate/.test(panel()),'the fight won: Victory, and '+h.name+'\'s fate to decide (mode '+G.mode+')');
   t.act('cont');const cap=G.mode==='capture';if(cap){t.act('cap-peace');t.act('cont');Kit.done()}
   ok(cap&&h.owner==='player'&&!P.siege,'taken in peace: '+h.name+' is yours (owner '+h.owner+')')}
 }finally{set(keep);t.Router.holdings();t.B=null}
});
