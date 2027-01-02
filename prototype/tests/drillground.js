'use strict';
// The barracks' drill ground and the arena (the owner, 2027-01-02: "Make sure barracks or military buildings have more area. For
// example drill area with dummy target"; "Make sure the arena has its own building ... Otherwise the arena can be a drill open
// ground"; world/lots.js DRILL_YARD, ARENA_YARD; gfx/drillground3d.js, gfx/lists3d.js) and those who drill there and rest ("the
// workers or training guards at barracks etc should also get some rest right?"; world/drillguard.js, data/rest.js DRILL_WATCH,
// world/folk.js FIELD.rest).
Kit.suite(({ok,info})=>{
  const t=T,G=t.G,P=t.P,TILE=t.TILE,MW=t.MW,H=t.HoldSpots;
  if(!window.THREE){const q=new XMLHttpRequest();q.open('GET',t.WORLD3D.lib,false);q.send();(0,eval)(q.responseText)}
  Kit.fresh();t.begin('soldier',{preset:'normal',seed:'c3'});G.quietEvents=true;
  const TW=t.TOWNS,yard=(z,Y)=>z.lots.find(l=>Y.types.includes(l.type)),names=L=>L.slice(0,5).join('; ');
  // ---- where they stand
  {
    const hires=TW.filter(z=>z.T.tabs.includes('recruit')),D=hires.filter(z=>yard(z,t.DRILL_YARD)),held=TW.filter(z=>z.T.tourney),A=held.filter(z=>yard(z,t.ARENA_YARD)),bad=[];
    for(const z of TW)for(const l of z.lots.filter(t.openYard)){
      const ring=t.TownWall.of(z),shut=new Set(ring?ring.shut:[]);
      if(l.n!==t.lotSize(l.type)||l.st!=='built')bad.push(z.name+' '+l.type+' of '+l.n);
      t.lotTiles(l,(x,y)=>{const i=y*MW+x,q=t.tiles[i];if(shut.has(i)||q===t.T_WATER||q===t.T_FORD||q===t.T_ROAD||t.occAt(x,y)!==l.id)bad.push(z.name+' '+l.type+' at '+x+','+y)})
    }
    ok(D.length>=hires.length*.8,'a drill ground at '+D.length+' of the '+hires.length+' holdings that hire soldiers');
    ok(A.length>0&&held.filter(z=>z.T.tourney===true).every(z=>H.lists(z)),'an arena at '+A.length+' of the '+held.length+' that may hold lists, and every town and city has the one or its drill ground');
    ok(!bad.length,'each on a plot of its own: dry, off the roads, clear of its walls and moat'+(bad.length?': '+names(bad):''));
    ok(held.every(z=>{const l=H.lists(z);return t.PLACES.tourney.at(z)===(z.T.tourney===true||!!l)&&(!l||l===(yard(z,t.ARENA_YARD)||yard(z,t.DRILL_YARD)))}),'the lists are at the arena, else on the drill ground; a castle with neither holds none');
    const full=TW.filter(z=>z.lots.some(t.openYard)&&t.housing(z)!==z.lots.reduce((a,l)=>a+(l.st!=='built'?0:l.k==='centre'?t.HOUSING.centre[l.type]||0:l.k==='house'&&!t.yardLot(l)?t.lotHouseholds(z,l)*t.HOUSING.household:0),0));
    ok(!full.length,'nobody lives on one');
    ok(TW.every(z=>z.lots.filter(t.openYard).every(l=>!t.MapPlan.inner(l)&&!H.near(z).includes(l))),'no soldier is lodged there, no wall drawn round it')
  }
  // ---- what is tapped
  {
    const z=TW.find(z=>yard(z,t.ARENA_YARD)&&yard(z,t.DRILL_YARD)),M=H.byLot(z),w=TW.find(z=>z.T.tourney&&!yard(z,t.ARENA_YARD)&&H.lists(z));
    ok(M.get(yard(z,t.ARENA_YARD))?.k==='tourney'&&M.get(yard(z,t.DRILL_YARD))?.k==='recruit','the arena answers as the arena, the drill ground as the barracks');
    ok(!w||H.byLot(w).get(H.lists(w))?.k==='tourney','a drill ground that holds the lists answers for them'+(w?' ('+w.name+')':' (none here)'));
    // (the bout: in the stone ring, or within rails put up for the day)
    const old=window.startBattle,got=[];window.startBattle=o=>got.push(o);P.gold=100;
    try{for(const q of [z,w].filter(Boolean)){q.today().lists=0;t.PLACES.tourney.entry.perform(q)}}finally{window.startBattle=old}
    ok(got.every(o=>o.tournament)&&!got[0].arena&&(!w||got[1].arena.stakes===true),'a bout at the arena in its own ring, one on a drill ground within stakes');
    const a=new t.TourneyArena({culture:'vale',stakes:true}),b=new t.TourneyArena({culture:'vale'});
    ok(a.style.kind==='stake'&&!a.gatehouse&&b.style.kind!=='stake'&&!!b.gatehouse,'the stakes have no gatehouse')
  }
  // ---- the models: every plot, people and side
  {
    const view={scene:new THREE.Scene(),tex:c=>new THREE.CanvasTexture(c),veiled:m=>m},lots=new t.Lots3D(view),bad=[],shut=[],most={};
    const hit=(B,x,y,r)=>B.some(b=>x+r>b.x&&x-r<b.x+b.w&&y+r>b.y&&y-r<b.y+b.h);
    for(const type of [...t.DRILL_YARD.types,...t.ARENA_YARD.types]){
      const lists=t.ARENA_YARD.types.includes(type),what=lists?'lists':'drill',C=lists?t.Lists3D:t.DrillGround3D,n=t.lotSize(type);
      for(const owner of ['vale','karn','sylvan','ashgor','league','town'])for(const yaw of owner==='vale'?[0,2,4,6]:[0]){
        const l={k:'house',st:'built',seed:22,n,x:20,y:20,lv:1,type,yaw},z=Object.assign(Object.create(t.Holding.prototype),{name:'Test',x:400,y:400,kind:owner==='town'?'town':'city',owner:'vale',races:[({karn:'dwarf',sylvan:'elf',ashgor:'orc'})[owner]||'human'],wall:0,lots:[l]}),id=type+' '+owner+' '+yaw;
        const o=lots.make(z,l,'one',0,what),g=o.mesh.geometry;g.computeBoundingBox();const b=g.boundingBox;
        most[type]=Math.max(most[type]||0,g.index.count);
        if(Math.max(b.max.x,b.max.z,-b.min.x,-b.min.z)>n*TILE/2+.01||!g.attributes.position.array.every(Number.isFinite)||!g.attributes.uv.array.every(Number.isFinite))bad.push(id);
        // (its footing: a way 12 px wide from its gate to its middle ground, and a clear place for each man)
        const B=t.Shop3D.footing(z,l,what),d=C.door(l),mx=(20+n/2)*TILE,my=(20+n/2)*TILE,S=[...C.drills(l),...(lists?[]:C.seats(l))],deep=lists?C.plan(l).half-C.plan(l).ring+8:10;
        for(let k=-6;k<deep;k+=2)if(hit(B,d.x-d.nx*k,d.y-d.ny*k,k<4||!lists?1:6)||hit(B,d.x-d.nx*k+d.ny*4,d.y-d.ny*k+d.nx*4,1)||hit(B,d.x-d.nx*k-d.ny*4,d.y-d.ny*k-d.nx*4,1)){shut.push(id+' gate at '+k);break}
        for(const s of S)if(hit(B,s.x,s.y,.5))shut.push(id+' '+s.kind+' '+Math.round(s.x-mx)+','+Math.round(s.y-my));
        if(lists&&hit(B,mx,my,(C.plan(l).ring-3)*.7))shut.push(id+' sand');
        if(lists){let open=0;for(let a=0;a<360;a+=10){const r=C.plan(l).ring+5,x=mx+r*Math.cos(a*Math.PI/180),y=my+r*Math.sin(a*Math.PI/180);if((x-mx)*d.nx+(y-my)*d.ny<r*.95&&!hit(B,x,y,1.5))open++}if(open)shut.push(id+' '+open+' gaps in the stands')}
        lots.lots.set(l,o);lots.drop(l)
      }
    }
    ok(!bad.length,'every drill ground and arena, each people\'s, fits its plot at every side'+(bad.length?': '+names(bad):''));
    ok(!shut.length,'the gate is open to the ground inside, every place on it clear, the stands shut to walkers'+(shut.length?': '+shut.length+': '+names(shut):''));
    info('most corners: '+Object.entries(most).map(([k,v])=>k+' '+v).join(', '))
  }
  // ---- the garrison at drill, in the 3D view
  const on=t.WORLD3D.on,st=t.World3D.state,rest=t.FIELD.rest.on,X=t.DRILL_WATCH;
  try{
    t.WORLD3D.on=true;t.World3D.state='ready';
    const z=TW.filter(z=>H.drill(z)&&H.barracks(z)&&t.wallOf(z)<=0).sort((a,b)=>b.gar-a.gar)[0],g0=z.gar;z.gar=Math.max(24,g0);P.x=z.x;P.y=z.y;
    const hour=h=>{G.clock=Math.floor(G.clock/t.DAY)*t.DAY+t.DAY*h},men=w=>w.men.filter(m=>m.kind==='drill'),others=w=>w.men.length-men(w).length;
    hour(.3);t.Time.t=t.DRILL.turns.sit*30+1;const w=new t.TownWatch(z);w.step(0);const A=men(w),N=others(w);
    ok(A.length>=X.least&&A.length<=Math.max(X.least,Math.round(z.gar*X.share)),A.length+' of '+z.gar+' at drill at '+z.name+' by day, '+N+' on watch beside them');
    const count=k=>A.filter(m=>m.now===k).length,sum=[];
    for(let p=0;p<3;p++){t.Time.t=t.DRILL.turns.sit*(30+p)+1;for(const m of A)m.set(m.want());sum.push(count('rest'))}
    ok(sum.reduce((a,b)=>a+b,0)===A.length&&sum.every(n=>n<A.length),'each sits by the fire one turn in three, never all at once ('+sum.join(', ')+')');
    ok(A.every(m=>m.inYard),'all of them on their ground');
    hour(.8);for(const m of A)m.set(m.want());
    ok(A.every(m=>m.hid&&!m.afoot&&m.now==='in'),'at night they are in the barracks');
    w.step(0);ok(others(w)>0&&men(w).every(m=>m.hid),'and its sentries still stand ('+others(w)+')');
    // (on foot from bed to the ground at dawn and back at dusk, by the door)
    const walk=(h,s)=>{hour(h);const B=men(w);for(const m of B){m.now=m.now||'in'}let steps=0;for(let i=0;i<s*20;i++){t.Time.t+=.05;for(const m of B){const x=m.x,y=m.y;m.step(.05,w);if(!m.hid&&Math.hypot(m.x-x,m.y-y)>3&&t.yourSight().sees(x,y,1))steps++}}return steps};
    const S0=t.yourSight,jump=walk(.3,90);ok(men(w).every(m=>!m.hid&&m.inYard),'at dawn they come out and take their places');
    const j2=walk(.7,90);ok(men(w).every(m=>m.hid),'at dusk they go in to sleep');ok(!(jump+j2),'walking, never a leap in your sight ('+(jump+j2)+')');
    z.gar=0;w.step(0);ok(!men(w).length,'no garrison, nobody at drill');z.gar=g0;
    X.on=false;try{ok(!new t.TownWatch(z).men.length&&!t.DrillMan.posts(z).length,'DRILL_WATCH.on false: none')}finally{X.on=true}
    // ---- the workers' midday rest
    t.FIELD.rest.on=true;const R=t.FIELD.rest.hours,mid=(R[0]+R[1])/2;
    ok(t.noonRest(mid)&&!t.noonRest(R[0]-.01)&&!t.noonRest(R[1]),'the workers sit down at midday, and work again after');
    t.FIELD.rest.on=false;ok(!t.noonRest(mid),'off: they work through')
  }finally{t.WORLD3D.on=on;t.World3D.state=st;t.FIELD.rest.on=rest}
  // ---- pulled down: a house, never a yard
  {
    const z=TW.find(z=>z.lots.some(t.openYard)&&z.lots.filter(l=>l.k==='house'&&!t.yardLot(l)).length>2),n=z.lots.filter(t.yardLot).length,h=z.lots.length,o=z.owner;z.owner='player';G.town={ref:z};
    try{t.act('fief-demolish','house');ok(z.lots.length===h-1&&z.lots.filter(t.yardLot).length===n,'pulling a house down takes a house, not its drill ground')}finally{z.owner=o;G.town=null}
  }
});
