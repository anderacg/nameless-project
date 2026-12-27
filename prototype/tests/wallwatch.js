'use strict';
// The garrison on the walls (world/wallwatch.js WallWatch, data/wallwatch.js WALL_WATCH; doc/FORTIFICATIONS_DESIGN.md §10; the
// owner, 2026-12-09: "the holding's garrison is seen on its walls in peace. Sentries walk the wall walk through the tower doors,
// archers in the towers, guards at the gates. Their number follows the real garrison; fewer at night, with torches"): as many as
// its garrison gives, its caps; fewer at night, the sentries and guards with torches; every man on the walk, a tower's open top
// or open ground by a gate, never off them, on a breach or in a gate's way; every gate with its man (the owner, 2026-12-27), before it in
// peace, inside under siege; every door a beat goes by a walk door; all at
// their posts under siege, the besiegers' side first; near you only; never drawing on the world's Math.random. Round 2 (W12-W15):
// a roofed tower's man inside, its slit lit at night and a face at it by day, a ward at its walk door; an inner ward's own watch;
// laid out again only on a change; busy the one number for more.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,X=t.WALL_WATCH,TW=t.TOWN_WALL,on0=TW.on,WW=t.WallWatch,TILE=t.TILE,MW=t.MW;
 const r0=Math.random;let draws=0;const counted=fn=>{Math.random=()=>{draws++;return r0()};try{return fn()}finally{Math.random=r0}};
 try{
  TW.on=true;Kit.begin('soldier',3);Kit.clear();Kit.world();t.Router.holdings();
  const walled=t.TOWNS.filter(z=>t.wallOf(z)>0&&t.TownWall.of(z)),day=()=>{G.clock=t.DAY*.4},night=()=>{G.clock=t.DAY*.95};
  // (holding z's watch made afresh at this hour (its picture drawn first, as the map does), stepped n moments of d)
  const watch=(z,n=0,d=.25)=>counted(()=>{const r=t.TownWall.of(z),w=new WW(z);w.step(0,r);for(let i=0;i<n;i++)w.step(d,r);return w});
  // (where a man stands, on his ground's plan (the curtain's or a ward's): {i, X, Y}; is it the walk, a tower's floor, a cut corner's band)
  const at=(z,m)=>{const p=m.g.p,[ox,oy]=p.px(0,0),X=(m.x-ox)*2,Y=(m.y-oy)*2,hx=Math.floor(X/16),hy=Math.floor(Y/16);return{p,X,Y,hx,hy,i:hy*p.S+hx}};
  const band=(p,X,Y)=>{const i=Math.floor(Y/16)*p.S+Math.floor(X/16),z=p.zone[i];if(!z)return false;const d=p.diags[z-1];if(d.arc)return t.MapPlan.turnOn(d,d.sx*(X-d.x*16),d.sy*(Y-d.y*16),.5);const c=d.c*16,u=d.sx*(X-d.x*16),v=d.sy*(Y-d.y*16);return u+v>=c-32-.5&&u+v<=c+.5};
  const gateCell=(p,hx,hy)=>p.gates.some(g=>hx>=g.x&&hx<g.x+g.w&&hy>=g.y&&hy<g.y+g.h);
  // (what is wrong with where man m of holding z stands, '' nothing)
  const wrong=(z,m,w)=>{const {p,X,Y,hx,hy,i}=at(z,m),r=t.TownWall.of(z),tile=Math.floor(m.y/TILE)*MW+Math.floor(m.x/TILE),skip=p.art.skip;
   if(m.kind==='guard'&&!m.z)return !t.walkTile(tile)||t.WM.kind[tile]===t.T_WATER||t.isWater(tile%MW,Math.floor(tile/MW))||t.MapPlan.built(tile)||t.TownWall.at(tile%MW,Math.floor(tile/MW))||r.gates.includes(tile)?'guard off open dry ground':'';
   if(hx<0||hy<0||hx>=p.S||hy>=p.S)return 'off the plan';if(skip.has(i)||p.fore[i]&&skip.has(p.host[i]))return 'on a breach';if(gateCell(p,hx,hy)||r.gates.includes(tile)&&!p.block[i]&&m.kind!=='guard')return 'in a gate\'s way';
   if(m.kind==='archer'){const q=m.g.tops.find(q=>q.x===m.x&&q.y===m.y),c=q&&p.art.towers.includes(q.c)&&X>=q.c.x*16&&X<=q.c.x*16+q.c.T&&Y>=q.c.y*16&&Y<=q.c.y*16+q.c.T+q.c.out?q.c:null;return !c?'archer off a tower':c.row.roof?'archer on a roofed tower':''}
   if(m.kind==='guard')return gateCell(p,hx,hy-1)||gateCell(p,hx,hy+1)||p.gates.some(g=>hx>=g.x-1&&hx<=g.x+g.w&&hy>=g.y-1&&hy<=g.y+g.h)?'':'gatehouse guard off its gate';
   return p.ring[i]||p.fore[i]||p.block[i]||band(p,X,Y)?'':'sentry off the walk'};
  // ---- how many: a share of the garrison, by its caps; none with none
  day();const D=new Map(walled.map(z=>[z,watch(z)]));
  // (as many as W1 and W13 give: a ward's share to its caps, the curtain the rest to its own; more where the gates would take them all: X.gates)
  const expect=(z,w,sh)=>{const n=Math.max(1,Math.round(z.gar*sh*X.busy)),r=t.TownWall.of(z),cap=(k,m)=>Math.min(Math.ceil(k/X.perTile*X.busy),Math.round(m*X.busy)),
    ws=w.wards.map(G=>G?Math.min(cap(G.p.shut.length,X.most.ward),Math.round(n*X.ward.share)):0),left=n-ws.reduce((a,b)=>a+b,0);
   let all=z.gar,later=w.wards.reduce((a,G)=>a+(G?G.gates.length:0),0);const man=(G,n,W)=>{const g=G?G.gates.length:0,k=G?G.gates.reduce((a,q)=>a+Math.min(X.guards,q.out.length),0):0;if(W)later-=g;const m=Math.min(Math.max(all-later,Math.min(all,g)),k?Math.max(n,k+Math.ceil(n*X.gates)):n);all-=m;return m};return man(w.geo,Math.min(left,cap(r.parts.length,X.most[z.kind]||X.most.other)))+ws.reduce((a,n,i)=>a+man(w.wards[i],n,true),0)};
  // (fewer only where its walls have no more posts for one man each: WALL_WATCH.alone)
  {const bad=walled.filter(z=>{const w=D.get(z),e=expect(z,w,X.share.day);return w.men.length!==e&&!(w.short&&w.men.length<e)});
   ok(walled.length&&!bad.length,'by day a share of each garrison stands its walls ('+X.share.day+', one for '+X.perTile+' tiles of wall, '+Object.keys(X.most).map(k=>k+' '+X.most[k]).join(', ')+' at most): '+walled.slice(0,6).map(z=>z.name+' '+z.gar+' → '+D.get(z).men.length).join(', ')+(bad.length?' (not: '+bad.map(z=>z.name).join(', ')+')':''))}
  {const z=walled.find(z=>z.kind==='castle')||walled[0],g0=z.gar,ns=[];try{for(const g of [0,1,4,8,16,40]){z.gar=g;ns.push(watch(z).men.length)}}finally{z.gar=g0}
   ok(ns[0]===0&&ns[1]===1&&ns.every((n,i)=>!i||n>=ns[i-1])&&ns[5]>ns[2],'the count follows the garrison at '+z.name+': '+[0,1,4,8,16,40].map((g,i)=>g+' → '+ns[i]).join(', '))}
  {const all=[...D.values()].flatMap(w=>w.men),k=s=>all.filter(m=>m.kind===s).length;
   ok(k('sentry')&&k('archer')&&k('guard'),'sentries, archers and guards among them ('+k('sentry')+', '+k('archer')+', '+k('guard')+')');
   const sh=walled.flatMap(z=>D.get(z).men.filter(m=>m.kind==='archer').map(m=>[z,m])),rng=([z,m])=>(z.races||[]).some(r=>t.RACES[r].ranged===m.type);
   ok(sh.every(rng),'the archers the garrison’s shooters: '+[...new Set(sh.map(q=>q[1].type))].join(', '))}
  // ---- two men at every gate (the owner, 2026-12-27: "Make sure there's a guard defends gates", "Guard should be atleast two person
  // right?"; every one its first before any its second, as its garrison allows), by day, by night and under siege: before
  // it in peace, looking out (with only water there, inside), inside it under siege
  {const OUT={N:[0,-1],S:[0,1],W:[-1,0],E:[1,0]},big=walled.filter(z=>z.gar>0),bad=[];let n=0,out=0,wet=0,two=0;
   const look=(z,w,how)=>{for(const G of [w.geo,...w.wards])if(G)for(const q of G.gates){const m=w.men.find(m=>m.g===G&&m.key.endsWith('g'+q.n+'.0')),[ox,oy]=OUT[q.g.side];n++;if(!m){if(w.men.length<z.gar)bad.push(z.name+' '+how+' '+q.g.side+' none');continue}
     const m2=w.men.find(o=>o.g===G&&o.key.endsWith('g'+q.n+'.1')),gap=m2&&Math.hypot(m.x-m2.x,m.y-m2.y);if(m2){two++;if(gap<8||gap>t.GUARD_TALK.near)bad.push(z.name+' '+how+' '+q.g.side+' '+Math.round(gap)+' px apart')}else if(w.men.length<z.gar)bad.push(z.name+' '+how+' '+q.g.side+' one alone');
     const d=(m.x-q.door.x)*ox+(m.y-q.door.y)*oy;if(how==='siege'){if(d>0&&q.spots!==q.out)bad.push(z.name+' siege '+q.g.side+' outside')}else if(q.out===q.spots)wet++;else{out++;if(d<=0||Math.cos(m.dir)*ox+Math.sin(m.dir)*oy<.99)bad.push(z.name+' '+how+' '+q.g.side+' '+Math.round(d))}}};
   for(const z of big){day();look(z,watch(z),'day');night();look(z,watch(z),'night');day();const r=t.TownWall.of(z),w=new WW(z);w.sieger=()=>({x:(r.x1+12)*TILE,y:(r.y0+r.y1)/2*TILE});counted(()=>w.step(0,r));look(z,w,'siege')}
   ok(n&&two>n*.8&&out>wet&&!bad.length,'two men at every gate, by day, by night and under siege ('+n+' looks, '+two+' with both; '+out+' before it looking out, '+wet+' with only water there)'+(bad.length?' (not: '+bad.slice(0,6).join('; ')+')':''))}
  // ---- one man to a post in peace (the owner, 2026-12-21: "For those on wall they tend to be single unit (except during siege)")
  // (walls made four times as busy and garrisons of 200, so every wall has more men than posts: in peace those posts stay single, under siege they pair)
  {const g0=new Map(walled.map(z=>[z,z.gar])),b0=X.busy;try{X.busy=4;for(const z of walled)z.gar=200;const B=walled.map(z=>watch(z)),two=B.flatMap(w=>w.men.filter(m=>/b\d+\.1$/.test(m.key)));
    ok(X.alone&&!two.length&&B.some(w=>w.short),'in peace one man to each post up on the walls, the walls full: no second sentry ('+B.reduce((a,w)=>a+w.men.length,0)+' men, '+B.filter(w=>w.short).length+' of '+B.length+' walls with every post manned)'+(two.length?' (not: '+two.slice(0,4).map(m=>m.key).join(', ')+')':''));
    const z=walled.find(z=>z.kind==='castle')||walled[0],r=t.TownWall.of(z),w=new WW(z);w.sieger=()=>({x:(r.x1+12)*TILE,y:(r.y0+r.y1)/2*TILE});counted(()=>w.step(0,r));const pair=w.men.filter(m=>/b\d+\.1$/.test(m.key));
    ok(pair.length>0,'under siege the beats take a second man: '+pair.length+' second sentries at '+z.name+' ('+w.men.length+' men)')}finally{X.busy=b0;for(const z of walled)z.gar=g0.get(z)}}
  // ---- where they stand: on the walk, a tower's open top or ground inside a gate, through many moments of their beats
  {const bad=[];let n=0,hidden=0,moved=0;for(const z of walled){const r=t.TownWall.of(z),w=D.get(z),x0=w.men.map(m=>m.x);
    counted(()=>{for(let i=0;i<160;i++){w.step(.25,r);for(const m of w.men){if(m.hid){hidden++;continue}n++;const e=wrong(z,m,w);if(e)bad.push(z.name+' '+m.kind+' '+e+' at '+Math.round(m.x)+','+Math.round(m.y))}}});
    moved+=w.men.filter((m,i)=>m.kind==='sentry'&&Math.abs(m.x-x0[i])+Math.abs(m.y-w.men[i].y)>0).length}
   ok(n&&!bad.length,'every man on the walk, an open tower top or the ground by a gate, never on a breach or in a gate’s way ('+n+' looks over 40 s, '+hidden+' inside a tower)'+(bad.length?' (not: '+bad.slice(0,4).join('; ')+')':''));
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
  {const z=walled.find(z=>z.kind==='castle'&&D.get(z).geo.beats.length>2)||walled[0],r=t.TownWall.of(z),w=new WW(z),camp=t.TownWall.camp(z,{x:(r.x1+12)*TILE,y:(r.y0+r.y1)/2*TILE});w.sieger=()=>({x:(r.x1+12)*TILE,y:(r.y0+r.y1)/2*TILE});counted(()=>{w.step(0,r);for(let i=0;i<40;i++)w.step(.25,r)});
   const s=w.men.filter(m=>m.kind==='sentry'),d=q=>Math.hypot(q.mid.x-camp.x,q.mid.y-camp.y),bs=w.geo.beats.slice().sort((a,b)=>d(a)-d(b)),first=w.men.find(m=>m.kind==='sentry');
   ok(w.men.length>D.get(z).men.length&&w.men.every(m=>m.still&&!m.walking&&(!m.hid||m.inside)),'under siege at '+z.name+' all '+w.men.length+' at their posts (in peace '+D.get(z).men.length+'), none walking or inside');
   ok(first&&first.b===bs[0]&&s.every(m=>Math.cos(m.dir)*(camp.x-m.x)>=0),'the beat nearest the besiegers’ camp manned first, the sentries facing it')}
  // ---- round 2 (W12-W15), each with a big garrison: a roofed tower's man inside, his slit; door wards; an inner ward's watch; busy
  {const g0=new Map(walled.map(z=>[z,z.gar])),b0=X.busy;try{for(const z of walled)z.gar=60;day();const B=new Map(walled.map(z=>[z,watch(z)])),all=[...B].flatMap(([z,w])=>w.men.map(m=>[z,w,m]));
    const box=(G,c)=>({x0:G.ox+c.x*8,x1:G.ox+(c.x*16+c.T)/2,y0:G.oy+c.y*8,y1:G.oy+(c.y*16+c.T)/2,fr:G.oy+(c.y*16+c.T+c.out)/2});
    const ins=all.filter(q=>q[2].inside),badI=ins.filter(([z,w,m])=>{const q=m.g.tops.find(q=>q.roof&&q.x===m.x&&q.y===m.y),b=q&&box(m.g,q.c);return !q||m.kind!=='archer'||!m.hid||!q.c.row.roof||m.x<b.x0||m.x>b.x1||Math.abs(m.y-b.fr)>.01||m.z<=0});
    ok(ins.length&&!badI.length,'a roofed tower’s man inside it, never drawn as a man, his slit in its front face ('+ins.length+' at '+new Set(ins.map(q=>q[0].name)).size+' holdings)'+(badI.length?' (not: '+badI.slice(0,3).map(q=>q[0].name).join(', ')+')':''));
    const [,wi,mi]=ins[0]||[];let pk=0,dk=0;if(wi){counted(()=>{for(let i=0;i<240;i++){wi.step(.25,t.TownWall.of(wi.t));mi.peek?pk++:dk++}})}
    WW.cam={x:(mi?.x||0)-100,y:(mi?.y||0)-100};WW.q=null;const n0=t.LIGHTQ.length;if(mi)WW.draw(mi);const lday=t.LIGHTQ.length-n0;night();WW.q=null;const n1=t.LIGHTQ.length;if(mi)WW.draw(mi);const lnight=t.LIGHTQ.length-n1;day();
    ok(mi&&pk>0&&dk>0&&!lday&&lnight===1,'his slit: by day dark, his face at it now and then ('+pk+' of '+(pk+dk)+' moments), at night lit, its light into the frame’s ('+lnight+')');
    const wd=all.filter(q=>q[2].kind==='warden'),badW=wd.filter(([z,w,m])=>{if(wrong(z,m,w))return true;return !m.g.art.towers.some(c=>{if(!c.row.roof||!c.doors.some(d=>d.to==='walk'))return false;const b=box(m.g,c);return Math.hypot(Math.max(b.x0-m.x,0,m.x-b.x1),Math.max(b.y0-m.y,0,m.y-b.y1))<=(X.doorWard+24)/2})});
    ok(wd.length&&!badW.length&&wd.every(q=>q[2].torch===false),'a ward at a roofed tower’s walk door, on the walk ('+wd.length+')'+(badW.length?' (not: '+badW.slice(0,3).map(([z,w,m])=>z.name+' '+(wrong(z,m,w)||'off its door')).join('; ')+')':''));
    const wz=[...B].filter(([z,w])=>w.wards.some(Boolean)),wm=all.filter(([z,w,m])=>m.g!==w.geo),badR=wm.filter(([z,w,m])=>!m.hid&&wrong(z,m,w)),
      gd=wz.filter(([z,w])=>w.wards.some(G=>G&&G.gates.length&&w.men.some(m=>m.g===G&&m.kind==='guard'))),most=Math.round(X.most.ward*X.busy),over=wz.filter(([z,w])=>w.wards.some(G=>G&&w.men.filter(m=>m.g===G).length>Math.max(most,G.manned(false)+Math.ceil(most*X.gates))));
    ok(wz.length&&wm.length&&!badR.length&&gd.length&&!over.length&&wm.some(q=>q[2].kind==='sentry'),'an inner ward’s own watch: '+wz.map(([z,w])=>z.name+' '+w.men.filter(m=>m.g!==w.geo).length).join(', ')+' (sentries and its gate\'s guards, at most '+most+' or as its gates ask)'+(badR.length?' (not: '+badR.slice(0,3).map(([z,w,m])=>z.name+' '+m.kind+' '+wrong(z,m,w)).join('; ')+')':''));
    const z=walled.find(z=>z.kind==='castle')||walled[0],n1b=watch(z).men.length;X.busy=2;const n2=watch(z).men.length;X.busy=b0;
    ok(n2>n1b,'busy the one number for busier walls: '+z.name+' '+n1b+' → '+n2+' at busy 2')}
   finally{X.busy=b0;for(const [z,g] of g0)z.gar=g}}
  // ---- laid out once: no new layout while nothing changes, again at nightfall (W14)
  {const z=walled.find(z=>z.kind==='castle')||walled[0],r=t.TownWall.of(z);day();const w=watch(z),geo=w.geo;let n=0;const r0=w.roster.bind(w),sg0=w.sieger.bind(w);let sq=0;w.roster=(...a)=>{n++;return r0(...a)};w.sieger=()=>{sq++;return sg0()};
   counted(()=>{for(let i=0;i<100;i++)w.step(.25,r)});const n100=n;night();counted(()=>w.step(.25,r));day();
   ok(!n100&&n===1&&w.geo===geo&&sq===101,'laid out once: 100 moments with nothing changed, none again ('+n100+'); at nightfall again ('+(n-n100)+'), its ground kept')}
  // ---- near you only, on the screen, by the world's frames; forgotten far off; none with the walls off; the world's Math.random untouched
  {const z=walled[0],r=t.TownWall.of(z);WW.of.clear();Kit.goTo((r.x0+r.x1)/2*TILE,(r.y0+r.y1)/2*TILE);G.cam={x:P.x-t.VW/2,y:P.y-t.VH/2};counted(()=>{for(let i=0;i<5;i++)WW.step(.1)});
   const keys=[...WW.of.keys()],far=walled.find(q=>Math.hypot(q.x-z.x,q.y-z.y)>X.forget+2000);
   ok(keys.includes(z)&&WW.count(z)>0&&(!far||!keys.includes(far)),'watched near you: '+keys.map(q=>q.name).join(', ')+' ('+WW.count(z)+' at '+z.name+')');
   const m0=WW.of.get(z).men.find(m=>!m.hid);Kit.goTo(m0.x,m0.y+24);
   const ents=[],F=t.SEEN_FADE,f0=F.on;F.on=false;try{WW.ents(z,ents,{x:P.x-t.VW/2,y:P.y-t.VH/2})}finally{F.on=f0}ok(ents.length&&ents.every(e=>e.y>=e.ly&&typeof e.f==='function'),'drawn among the figures, each by his ground line ('+ents.length+')');
   // (where his feet are in plan, for the 3D view (the owner, 2026-12-16: "Fix all still not right", a sentry at the parapet's edge): py, and dz px on to the middle of an east-west walk)
   {const men=WW.of.get(z).men,mid=men.filter(m=>m.dz<0),byEnt=ents.every(e=>men.some(m=>m.ent===e&&e.py===m.y&&e.dz===m.dz));
    ok(byEnt&&men.every(m=>typeof m.dz==='number'&&m.dz<=0&&m.dz>-TILE)&&mid.length>0,'each told where his feet are in plan, and how far north the middle of his walk is ('+mid.length+' of '+men.length+' on an east-west walk, '+(mid[0]?mid[0].dz:0)+' px)')}
   // (a cut corner's lane told its walk's middle too: the owner, 2026-12-16, "Ensure that the sprite is not look like floating": on its band's south edge he stood in a southern corner's parapet, on a northern one's rail)
   {let n=0,bad=0;for(const q of walled){const p=t.TownWall.of(q).plan;for(const b of D.get(q).geo.beats)for(const c of b.pts){if(c.length<4||!p.zone[Math.floor(c[1]/16)*p.S+Math.floor(c[0]/16)]||!band(p,c[0],c[1]))continue;n++;const d=p.diags[p.zone[Math.floor(c[1]/16)*p.S+Math.floor(c[0]/16)]-1];if(d.arc?Math.abs(c[3])>3||Math.abs(t.MapPlan.turnOut(d,d.sx*(c[0]-d.x*16),d.sy*(c[1]-d.y*16))+16)>8:c[3]!==X.edge-TILE)bad++}}
    ok(n>0&&!bad,'a cut corner\'s lane told the middle of its band ('+n+' points, each '+(X.edge-TILE)+' plan px on, a curve\'s on it already (8 at most off, through its towers\' doors); '+bad+' not)')}
   Kit.goTo(far?far.x:P.x+X.forget*3,far?far.y:P.y);counted(()=>WW.step(.1));ok(!WW.of.has(z),'forgotten once you are far off');
   TW.on=false;counted(()=>WW.step(.1));ok(!WW.of.size,'none with the map’s walls off');TW.on=true;
   ok(!draws,'never a draw on the world’s Math.random ('+draws+')')}
 }finally{TW.on=on0}
});
