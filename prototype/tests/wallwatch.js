'use strict';
// The garrison on the walls (world/wallwatch.js WallWatch, data/wallwatch.js WALL_WATCH; doc/FORTIFICATIONS_DESIGN.md §10; the
// owner, 2026-12-09: "the holding's garrison is seen on its walls in peace. Sentries walk the wall walk through the tower doors,
// archers in the towers, guards at the gates. Their number follows the real garrison; fewer at night, with torches"): as many as
// its garrison gives, its caps; fewer at night, the sentries and guards with torches; every man on the walk, a tower's open top
// or open ground inside a gate, never off them, on a breach or in a gate's way; every door a beat goes by a walk door; all at
// their posts under siege, the besiegers' side first; near you only; never drawing on the world's Math.random.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,X=t.WALL_WATCH,TW=t.TOWN_WALL,on0=TW.on,WW=t.WallWatch,TILE=t.TILE,MW=t.MW;
 const r0=Math.random;let draws=0;const counted=fn=>{Math.random=()=>{draws++;return r0()};try{return fn()}finally{Math.random=r0}};
 try{
  TW.on=true;Kit.begin('soldier',3);Kit.clear();Kit.world();t.Router.holdings();
  const walled=t.TOWNS.filter(z=>t.wallOf(z)>0&&t.TownWall.of(z)),day=()=>{G.clock=t.DAY*.4},night=()=>{G.clock=t.DAY*.95};
  // (holding z's watch made afresh at this hour (its picture drawn first, as the map does), stepped n moments of d)
  const watch=(z,n=0,d=.25)=>counted(()=>{const r=t.TownWall.of(z),w=new WW(z);w.step(0,r);for(let i=0;i<n;i++)w.step(d,r);return w});
  // (where a man stands, on holding z's plan: {i, X, Y}; is it the walk, a tower's floor, a cut corner's band)
  const at=(z,m)=>{const p=t.TownWall.of(z).plan,[ox,oy]=p.px(0,0),X=(m.x-ox)*2,Y=(m.y-oy)*2,hx=Math.floor(X/16),hy=Math.floor(Y/16);return{p,X,Y,hx,hy,i:hy*p.S+hx}};
  const band=(p,X,Y)=>{const i=Math.floor(Y/16)*p.S+Math.floor(X/16),z=p.zone[i];if(!z)return false;const d=p.diags[z-1],c=d.c*16,u=d.sx*(X-d.x*16),v=d.sy*(Y-d.y*16);return u+v>=c-32-.5&&u+v<=c+.5};
  const gateCell=(p,hx,hy)=>p.gates.some(g=>hx>=g.x&&hx<g.x+g.w&&hy>=g.y&&hy<g.y+g.h);
  // (what is wrong with where man m of holding z stands, '' nothing)
  const wrong=(z,m,w)=>{const {p,X,Y,hx,hy,i}=at(z,m),r=t.TownWall.of(z),tile=Math.floor(m.y/TILE)*MW+Math.floor(m.x/TILE),skip=p.art.skip;
   if(m.kind==='guard'&&!m.z)return !t.walkTile(tile)||t.WM.kind[tile]===t.T_WATER||t.isWater(tile%MW,Math.floor(tile/MW))||t.MapPlan.built(tile)||t.TownWall.at(tile%MW,Math.floor(tile/MW))||r.gates.includes(tile)?'guard off open dry ground':'';
   if(hx<0||hy<0||hx>=p.S||hy>=p.S)return 'off the plan';if(skip.has(i)||p.fore[i]&&skip.has(p.host[i]))return 'on a breach';if(gateCell(p,hx,hy)||r.gates.includes(tile)&&!p.block[i]&&m.kind!=='guard')return 'in a gate\'s way';
   if(m.kind==='archer'){const c=p.art.towers.find(c=>c.q===p.towers[p.block[i]-1]);return !c?'archer off a tower':c.row.roof?'archer on a roofed tower':''}
   if(m.kind==='guard')return gateCell(p,hx,hy-1)||gateCell(p,hx,hy+1)||p.gates.some(g=>hx>=g.x-1&&hx<=g.x+g.w&&hy>=g.y-1&&hy<=g.y+g.h)?'':'gatehouse guard off its gate';
   return p.ring[i]||p.fore[i]||p.block[i]||band(p,X,Y)?'':'sentry off the walk'};
  // ---- how many: a share of the garrison, by its caps; none with none
  day();const D=new Map(walled.map(z=>[z,watch(z)]));
  {const bad=walled.filter(z=>{const w=D.get(z),r=t.TownWall.of(z),k=Math.min(Math.max(1,Math.round(z.gar*X.share.day)),Math.ceil(r.parts.length/X.perTile),X.most[z.kind]||X.most.other);return w.men.length!==k});
   ok(walled.length&&!bad.length,'by day a share of each garrison stands its walls ('+X.share.day+', one for '+X.perTile+' tiles of wall, '+Object.keys(X.most).map(k=>k+' '+X.most[k]).join(', ')+' at most): '+walled.slice(0,6).map(z=>z.name+' '+z.gar+' → '+D.get(z).men.length).join(', ')+(bad.length?' (not: '+bad.map(z=>z.name).join(', ')+')':''))}
  {const z=walled.find(z=>z.kind==='castle')||walled[0],g0=z.gar,ns=[];try{for(const g of [0,1,4,8,16,40]){z.gar=g;ns.push(watch(z).men.length)}}finally{z.gar=g0}
   ok(ns[0]===0&&ns[1]===1&&ns.every((n,i)=>!i||n>=ns[i-1])&&ns[5]>ns[2],'the count follows the garrison at '+z.name+': '+[0,1,4,8,16,40].map((g,i)=>g+' → '+ns[i]).join(', '))}
  {const all=[...D.values()].flatMap(w=>w.men),k=s=>all.filter(m=>m.kind===s).length;
   ok(k('sentry')&&k('archer')&&k('guard'),'sentries, archers and guards among them ('+k('sentry')+', '+k('archer')+', '+k('guard')+')');
   const sh=walled.flatMap(z=>D.get(z).men.filter(m=>m.kind==='archer').map(m=>[z,m])),rng=([z,m])=>(z.races||[]).some(r=>t.RACES[r].ranged===m.type);
   ok(sh.every(rng),'the archers the garrison’s shooters: '+[...new Set(sh.map(q=>q[1].type))].join(', '))}
  // ---- where they stand: on the walk, a tower's open top or ground inside a gate, through many moments of their beats
  {const bad=[];let n=0,hidden=0,moved=0;for(const z of walled){const r=t.TownWall.of(z),w=D.get(z),x0=w.men.map(m=>m.x);
    counted(()=>{for(let i=0;i<160;i++){w.step(.25,r);for(const m of w.men){if(m.hid){hidden++;continue}n++;const e=wrong(z,m,w);if(e)bad.push(z.name+' '+m.kind+' '+e+' at '+Math.round(m.x)+','+Math.round(m.y))}}});
    moved+=w.men.filter((m,i)=>m.kind==='sentry'&&Math.abs(m.x-x0[i])+Math.abs(m.y-w.men[i].y)>0).length}
   ok(n&&!bad.length,'every man on the walk, an open tower top or the ground inside a gate, never on a breach or in a gate’s way ('+n+' looks over 40 s, '+hidden+' inside a tower)'+(bad.length?' (not: '+bad.slice(0,4).join('; ')+')':''));
   ok(moved>0&&hidden>0,'the sentries walk their beats ('+moved+' moved), and go into the towers by their doors')}
  // ---- their doors: each a tower's walk door (DefenceArt.fit, to 'walk') or a way through a tower of eight sides
  {const bad=[];let nd=0,thr=0;for(const z of walled){const g=D.get(z).geo;for(const b of g.beats){thr+=b.hid.filter(Boolean).length;for(const q of b.doors){nd++;if(q.d?!(q.d.to==='walk'&&q.at.doors.includes(q.d)):!(q.way&&q.at.ways.includes(q.way)))bad.push(z.name+' '+b.n)}}}
   ok(nd>0&&thr>0&&!bad.length,'every door a beat goes by is a walk door ('+nd+' doors, '+thr+' ways through a tower)'+(bad.length?' (not: '+bad.slice(0,4).join(', ')+')':''))}
  // ---- by night: fewer, torches in the sentries' and guards' hands, their light in the frame's
  night();{const N=new Map(walled.map(z=>[z,watch(z)])),fewer=walled.filter(z=>z.gar>=4&&N.get(z).men.length<D.get(z).men.length),big=walled.filter(z=>z.gar>=4);
   const lit=[...N.values()].flatMap(w=>w.men).filter(m=>m.kind!=='archer'),dk=[...D.values()].flatMap(w=>w.men).filter(m=>m.torch);
   ok(big.length&&fewer.length===big.length,'fewer at night: '+big.slice(0,6).map(z=>z.name+' '+D.get(z).men.length+' → '+N.get(z).men.length).join(', '));
   ok(lit.length&&lit.every(m=>m.torch)&&!dk.length,'by night every sentry and guard holds a torch ('+lit.length+'), by day none');
   const z=walled.find(z=>N.get(z).men.some(m=>m.torch)),w=N.get(z),m=w.men.find(m=>m.torch);WW.cam={x:m.x-100,y:m.y-100};const n0=t.LIGHTQ.length;WW.q=null;t.WallWatch.draw(m);
   ok(t.LIGHTQ.length===n0+1&&t.LIGHTQ[n0].s>0,'its light goes into the frame’s lights (strength '+(t.LIGHTQ[n0]?.s||0).toFixed(2)+')')}
  day();
  // ---- a breach, or a battered stretch: no beat there, no one on it
  {const z=walled.find(z=>t.wallOf(z)>=2&&D.get(z).geo.beats.length>1),r=t.TownWall.of(z),p=r.plan,b=D.get(z).geo.beats[0],k=b.pts.findIndex((q,i)=>i&&!b.hid[i-1]),q=b.pts[k],[ox,oy]=p.px(0,0),w0=p.tile(Math.floor(q[0]/16),Math.floor(q[1]/16)),sc0=z.scar;
   try{z.scar={side:'S',gate:false,holes:1,day:G.day,at:[w0]};t.TownWall.art(z,r);const w=watch(z,40),S=p.S,skip=p.art.skip,near=new Set();for(const i of skip){const x=i%S,y=(i-x)/S;for(let j=-1;j<=1;j++)for(let a=-1;a<=1;a++)near.add((y+j)*S+x+a)}
    const on=w.geo.beats.some(b=>b.pts.some((q,i)=>{const j=Math.floor(q[1]/16)*S+Math.floor(q[0]/16);return near.has(j)}));
    ok(skip.size&&!on&&w.men.every(m=>m.hid||!wrong(z,m,w)),'a breach at '+z.name+' ('+skip.size+' half tiles down): no beat on it or beside it, no one on it');
    z.scar={side:'S',gate:false,holes:0,day:G.day,hurt:[w0]};t.TownWall.art(z,r);const h=watch(z),hu=t.Scars.hurt(p,z.scar),on2=h.geo.beats.some(b=>b.pts.some(q=>hu.has(Math.floor(q[1]/16)*S+Math.floor(q[0]/16))));
    ok(hu.size&&!on2,'a battered stretch has no beat ('+hu.size+' half tiles)')}finally{z.scar=sc0;t.TownWall.art(z,r)}}
  // ---- under siege: everyone at his post, more of them, the besiegers' side first, none resting inside
  {const z=walled.find(z=>z.kind==='castle'&&D.get(z).geo.beats.length>2)||walled[0],r=t.TownWall.of(z),w=new WW(z),camp=t.TownWall.camp(z,{x:(r.x1+12)*TILE,y:(r.y0+r.y1)/2*TILE});w.siege=()=>camp;counted(()=>{w.step(0,r);for(let i=0;i<40;i++)w.step(.25,r)});
   const s=w.men.filter(m=>m.kind==='sentry'),d=q=>Math.hypot(q.mid.x-camp.x,q.mid.y-camp.y),bs=w.geo.beats.slice().sort((a,b)=>d(a)-d(b)),first=w.men.find(m=>m.kind==='sentry');
   ok(w.men.length>D.get(z).men.length&&w.men.every(m=>m.still&&!m.walking&&!m.hid),'under siege at '+z.name+' all '+w.men.length+' at their posts (in peace '+D.get(z).men.length+'), none walking or inside');
   ok(first&&first.b===bs[0]&&s.every(m=>Math.cos(m.dir)*(camp.x-m.x)>=0),'the beat nearest the besiegers’ camp manned first, the sentries facing it')}
  // ---- near you only, on the screen, by the world's frames; forgotten far off; none with the walls off; the world's Math.random untouched
  {const z=walled[0],r=t.TownWall.of(z);WW.of.clear();Kit.goTo((r.x0+r.x1)/2*TILE,(r.y0+r.y1)/2*TILE);G.cam={x:P.x-t.VW/2,y:P.y-t.VH/2};counted(()=>{for(let i=0;i<5;i++)WW.step(.1)});
   const keys=[...WW.of.keys()],far=walled.find(q=>Math.hypot(q.x-z.x,q.y-z.y)>X.forget+2000);
   ok(keys.includes(z)&&WW.count(z)>0&&(!far||!keys.includes(far)),'watched near you: '+keys.map(q=>q.name).join(', ')+' ('+WW.count(z)+' at '+z.name+')');
   const m0=WW.of.get(z).men.find(m=>!m.hid);Kit.goTo(m0.x,m0.y+24);
   const ents=[],F=t.SEEN_FADE,f0=F.on;F.on=false;try{WW.ents(z,ents,{x:P.x-t.VW/2,y:P.y-t.VH/2})}finally{F.on=f0}ok(ents.length&&ents.every(e=>e.y>=e.ly&&typeof e.f==='function'),'drawn among the figures, each by his ground line ('+ents.length+')');
   Kit.goTo(far?far.x:P.x+X.forget*3,far?far.y:P.y);counted(()=>WW.step(.1));ok(!WW.of.has(z),'forgotten once you are far off');
   TW.on=false;counted(()=>WW.step(.1));ok(!WW.of.size,'none with the map’s walls off');TW.on=true;
   ok(!draws,'never a draw on the world’s Math.random ('+draws+')')}
 }finally{TW.on=on0}
});
