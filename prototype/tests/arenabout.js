'use strict';
// A bout in the lists fought where it stands (the owner, 2027-01-02: "But do arenas use the arena as a fighting place?";
// battle/arenabout.js ARENA_BOUT, ArenaBout, BoutArea, BoutEntry; gfx/crowd3d.js, its crowd): in the arena's own ring, or on the drill
// ground of a holding with no arena; you walk in at the gate; neither leaves the ring and nobody else comes into it; to retreat
// is to yield; the fee, the prize and the once a day as they were; in the flat view the screen of its own still.
Kit.suite(({ok,info})=>{
  const t=T,G=t.G,P=t.P,TILE=t.TILE,H=t.HoldSpots,X=t.ARENA_BOUT;
  if(!window.THREE){const q=new XMLHttpRequest();q.open('GET',t.WORLD3D.lib,false);q.send();(0,eval)(q.responseText)}
  Kit.fresh();const world=o=>{t.begin('soldier',o);G.quietEvents=true;held=t.TOWNS.filter(z=>H.lists(z));A=held.find(arena);D=held.find(z=>!arena(z))};let held,A,D;
  const was={on:X.on,w:t.WORLD3D.on,s:t.World3D.state},names=L=>L.slice(0,5).join('; '),arena=z=>t.ARENA_YARD.types.includes(H.lists(z).type);
  const enter=z=>{G.mode='world';G.modal=false;t.hidePanel();G.enc=null;P.gold=100;P.renown=30;P.hp=null;z.today().lists=0;const g=t.ArenaBout.of(z)?.gate||z;P.x=g.x+g.nx*6||z.x;P.y=g.y+g.ny*6||z.y;G.town={ref:z,tab:'tourney'};t.PLACES.tourney.entry.perform(z);return t.B};
  const end=()=>{if(t.B){t.B.over=true;t.B.win=false;t.B.endT=0;t.finishBattle()}t.hidePanel();G.mode='world';G.modal=false};
  const walk=B=>{let n=0;while(B.muster?.active&&n++<2000)t.updateBattle(.05);return n*.05};
  try{
    X.on=true;t.WORLD3D.on=true;t.World3D.state='ready';
    // ---- the ground: each ring, the way in and the places clear
    for(const [name,o] of [['a big world',{preset:'normal',seed:'c3'}],['the small one',Object.assign({},t.WORLD3D.small)]]){
      world(o);const bad=[],seats=[],hit=(F,x,y,r)=>F.some(b=>x+r>b.x&&x-r<b.x+b.w&&y+r>b.y&&y-r<b.y+b.h);
      for(const z of held){
        const q=t.ArenaBout.of(z),l=q.lot,F=t.Shop3D.footing(z,l,arena(z)?'lists':'drill'),in_=p=>Math.hypot(p.x-q.x,p.y-q.y)<=q.r+.01,C=arena(z)?t.Lists3D:t.DrillGround3D;
        if(q.r<12||!q.marks.every(in_)||!in_(q.wait))bad.push(z.name+' marks');
        const L=[q.gate,...q.way,q.marks[0]];
        for(let i=1;i<L.length;i++)for(let k=0;k<=20;k++){const x=L[i-1].x+(L[i].x-L[i-1].x)*k/20,y=L[i-1].y+(L[i].y-L[i-1].y)*k/20;if(hit(F,x,y,.5)){bad.push(z.name+' way in '+i+' at '+Math.round(x)+','+Math.round(y));break}}
        for(const p of [...q.marks,q.wait])if(hit(F,p.x,p.y,1))bad.push(z.name+' a mark blocked');
        if(Math.hypot(q.marks[0].x-q.marks[1].x,q.marks[0].y-q.marks[1].y)<14)bad.push(z.name+' marks too near');
        if(!arena(z))for(const p of C.watchers(l))if(hit(F,p.x,p.y,.5)||Math.hypot(p.x-q.x,p.y-q.y)<q.r+1)bad.push(z.name+' a watcher at '+Math.round(p.x)+','+Math.round(p.y));
        const S=C.places(l),half=l.n*TILE/2,mx=l.x*TILE+half,my=l.y*TILE+half;seats.push(z.name+' '+l.type+' '+S.length);
        if(S.length<(arena(z)?120:10)||S.some(p=>Math.max(Math.abs(p.x-mx),Math.abs(p.y-my))>half+1.5||in_(p)))bad.push(z.name+' places')
      }
      ok(A&&!bad.length,name+': the '+held.length+' holdings with lists each have a ring to fight in, its way in, its marks and the watchers\' places clear'+(bad.length?': '+bad.length+': '+names(bad):''));
      info(name+', places to watch from: '+seats.join(', '))
    }
    ok(A&&D,'an arena and a drill ground to fight on: '+A?.name+', '+D?.name);
    for(const z of [A,D]){
      const what=arena(z)?'the arena':'a drill ground',q=t.ArenaBout.of(z),gar=z.gar;let B=enter(z);const at={x:P.x,y:P.y},m=u=>({x:u.x/B.world.scale,y:u.y/B.world.scale}),far=(u,p)=>{const w=m(u);return Math.hypot(w.x-p.x,w.y-p.y)};
      ok(B&&B.world?.bout&&!(B.arena instanceof t.TourneyArena)&&B.units.length===2&&B.world.bout.lot===H.lists(z)&&P.gold===90,z.name+': the bout at '+what+' is on the map, on that ground, you and the champion alone, the fee paid');
      const champ=B.units.find(u=>u.team===1),hero=B.hero;
      ok(B.muster?.active&&!B.ready&&!B.paused&&far(hero,q.gate)<X.near+1&&far(champ,q.wait)<1&&!hero.s.mounted,'no window and no Start: you come in at the gate, on foot, the champion waits inside');
      const s=walk(B);
      ok(!B.muster.active&&!B.ready&&!B.paused&&far(hero,q.marks[0])<1&&far(champ,q.marks[1])<1&&s<8,'both walk to their marks and it begins at once ('+s.toFixed(1)+' s)');
      // (fought a while, neither to fall, ordered out of the ring)
      B.noEnd=1;hero.hp=hero.max=champ.hp=champ.max=1e6;let out=0,ended=false,blows=0;const hp=B.units.map(u=>u.hp);
      for(let i=0;i<400&&t.B===B;i++){if(i%80===20)for(const id of t.playerGroups())B.groups[id].moveTo?.(B.world.cx+4000,B.world.cy+4000);if(i%80===50)for(const id of t.playerGroups())B.groups[id].charge();t.updateBattle(.05);B.units.forEach((u,k)=>{if(u.hp<hp[k])blows++;hp[k]=u.hp});for(const u of B.units)if(Math.hypot(m(u).x-q.x,m(u).y-q.y)>q.r+.1)out++;if(B.over)ended=true}
      ok(!out&&!ended&&B.units.length===2&&blows>0,'20 s of it: neither leaves the ring, ordered out of it or not ('+out+' times), no one comes in, blows land ('+blows+')');
      ok(P.x===at.x&&P.y===at.y&&!t.WorldCombat.live()&&t.WatchCall.on()&&!t.fightHolds(P)&&z.gar===gar&&!t.foeAt(z),'your band stays where you left it; the guards go on with their day; no one is made your foe');
      for(const id of t.playerGroups())B.groups[id].withdraw();
      ok(B.over&&!B.win&&B.retreat,'to order a retreat is to yield');
      B.endT=0;t.finishBattle();
      ok(!t.B&&!G.enc&&P.gold===90&&P.renown===30&&G.lootView.next==='back-town'&&t.BH===t.FIELD_H&&P.x===at.x&&P.y===at.y,'yielded: the fee gone, you by the gate again, the fight cleared away');
      ok(!!t.PLACES.tourney.entry.why(z),'once a day still');end();
      B=enter(z);walk(B);B.units.find(u=>u.team===1).hp=0;for(let i=0;i<5&&!B.over;i++)t.updateBattle(.05);const won=B.over&&B.win;B.endT=0;if(t.B)t.finishBattle();
      ok(won&&!t.B&&P.gold===135&&P.renown===36,'won: 45 gold and 6 renown, as before ('+P.gold+', '+P.renown+')');end()
    }
    // ---- the garrison's men at a bout on their drill ground
    {
      const z=held.filter(z=>!arena(z)&&H.barracks(z)).sort((a,b)=>b.gar-a.gar)[0],g=z.gar;z.gar=Math.max(24,g);G.clock=Math.floor(G.clock/t.DAY)*t.DAY+t.DAY*.35;const B=enter(z),w=new t.TownWatch(z);w.step(0);
      const L=w.men.filter(m=>m.kind==='drill'),q=B.world.bout;for(let i=0;i<1200;i++)for(const m of L)m.step(.05,w);
      ok(L.length>1&&L.every(m=>m.now==='watch'&&!m.hid&&!m.drill&&Math.hypot(m.x-q.x,m.y-q.y)>q.r&&Math.hypot(m.x-q.x,m.y-q.y)<q.r+12),z.name+': '+L.length+' of the garrison leave their drill and stand round the ring to watch');
      end();for(const m of L)m.step(.05,w);ok(L.every(m=>m.now!=='watch'),'and go back to it after');z.gar=g
    }
    // ---- the crowd
    {
      const V={scene:new THREE.Scene(),tex:c=>new THREE.CanvasTexture(c),veiled:m=>m,veilU:{}},C=new t.ArenaCrowd3D(V),now=performance.now,B=enter(A);let clock=1e6;
      try{
        performance.now=()=>clock;const run=s=>{for(let i=0;i<s*10;i++){clock+=100;C.draw()}},n=k=>C.groups.get(k)?.mesh?.count||0;
        C.draw();run(3);const sat=n('coat'),all=C.folk.length;
        ok(all>100&&sat+n('coatUp')===all&&n('short')+n('long')===all,'the stands fill: '+all+' people on the benches');
        run(3);C.cheers.cheer(B.world.cx,1.4,clock/1000,true,'roar');run(.3);const up=n('coatUp');
        ok(up>all*.5&&n('stand')>0,'a roar has '+up+' of them up with their arms in the air, '+n('stand')+' on their feet');
        run(6);ok(n('coatUp')<all*.1,'and down again after it');
        const col=new Set(C.folk.map(p=>p.cloth.getHexString())),tris=C.folk.length?[...C.groups.values()].reduce((a,g)=>a+(g.mesh?.count||0)*g.geo.index.count/3,0):0;
        ok(col.size>40,'dressed each his own way ('+col.size+' colours)');info('the crowd: '+Math.round(tris)+' triangles in '+C.groups.size+' draws');
        const t0=now.call(performance);run(10);ok((now.call(performance)-t0)/100<4,'a step of them under 4 ms ('+((now.call(performance)-t0)/100).toFixed(2)+')');
        end();G.town=null;run(8);ok(!n('coat')&&!C.share,'gone home after the bout')
      }finally{performance.now=now;end()}
    }
    // ---- the flat view, and switched off: the screen of its own
    {
      const B=(t.World3D.state='off',t.WORLD3D.on=false,enter(A));ok(B&&!B.world&&B.arena instanceof t.TourneyArena,'in the flat view the bout keeps its own screen');end();
      t.WORLD3D.on=true;t.World3D.state='ready';X.on=false;const C=enter(D);ok(C&&!C.world&&C.arena?.o?.stakes===true,'ARENA_BOUT.on false: as before');end()
    }
  }finally{X.on=was.on;t.WORLD3D.on=was.w;t.World3D.state=was.s;if(t.B)end();G.town=null}
});
