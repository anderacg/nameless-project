'use strict';
// The joust (the owner, 2027-01-02: "Add jousting arena and add its mini game as well"): the tilt yards (world/lots.js TILT_YARD,
// gfx/tiltyard3d.js), each on a plot of its own and nothing moved for it, its lanes, ways in and seats clear; the ride on it
// (ui/joust.js), played by a plain bot; what comes of it; its people, its braziers and its two riders (gfx/joust3d.js).
Kit.suite(({ok,info})=>{
  const t=T,G=t.G,P=t.P,TILE=t.TILE,H=t.HoldSpots,J=t.Joust,X=t.JOUST,Y=t.TILT_YARD,Q=t.Knack,K=t.JoustKnack;
  if(!window.THREE){const q=new XMLHttpRequest();q.open('GET',t.WORLD3D.lib,false);q.send();(0,eval)(q.responseText)}
  Kit.fresh();const names=L=>L.length+': '+L.slice(0,5).join('; '),hit=(F,x,y,r)=>F.some(b=>x+r>b.x&&x-r<b.x+b.w&&y+r>b.y&&y-r<b.y+b.h);
  const was={on:X.on,y:Y.on,w:t.WORLD3D.on,s:t.World3D.state,k:t.KNACK.on,can:Q.can,sc:t.Knack3D.scenes},mid=l=>({x:(l.x+l.n/2)*TILE,y:(l.y+l.n/2)*TILE});
  const world=o=>{t.begin('soldier',o);G.quietEvents=true},yards=()=>t.TOWNS.filter(z=>H.tilt(z)),small=()=>Object.assign({},t.WORLD3D.small);
  class Still{draw(){}inset(){}free(){}}
  try{
    X.on=true;t.WORLD3D.on=true;t.World3D.state='ready';
    // ---- where they stand
    // (a work may turn its door: its track runs round the yard)
    const plots=()=>t.TOWNS.map(z=>z.name+':'+z.lots.filter(l=>!Y.types.includes(l.type)).map(l=>[l.k,l.type,l.x,l.y,l.n].join()).join(' '));
    Y.on=false;world(small());const before=plots();Y.on=true;world(small());const after=plots(),moved=before.filter((s,i)=>s!==after[i]);
    ok(before.length===after.length&&!moved.length&&yards().length>0,'the small world: '+yards().length+' tilt yards, and no other plot moved for them'+(moved.length?': '+names(moved.map(s=>{const A=s.split(' '),B=after[before.indexOf(s)].split(' ');return A[0]+' '+A.filter(x=>!B.includes(x)).slice(0,2)+' to '+B.filter(x=>!A.includes(x)).slice(0,2)})):''));
    for(const [name,o] of [['the small world',null],['a big one',{preset:'normal',seed:'c3'}]]){
      if(o)world(o);const bad=[],L=yards(),held=t.TOWNS.filter(z=>z.T.tourney);
      for(const z of L){
        const l=H.tilt(z),ring=t.TownWall.of(z),shut=new Set(ring?ring.shut:[]),F=t.Shop3D.footing(z,l,'tilt'),q=t.TiltYard3D.lists(l),m=mid(l),half=l.n*TILE/2;
        t.lotTiles(l,(x,y)=>{const i=y*t.MW+x,k=t.tiles[i];const w=shut.has(i)?'a wall':k===t.T_WATER||k===t.T_FORD?'water':k===t.T_ROAD?'a road':t.occAt(x,y)!==l.id?'lot '+t.occAt(x,y)+' for '+l.id:'';if(w)bad.push(z.name+' at '+x+','+y+': '+w)});
        // (the ride: both riders, both ways, down the lane and round the end; clear of everything, within the yard)
        for(const s of [1,-1]){
          const r=new t.JoustRider(q,{},s,true);let at=r.place();
          for(;r.p<r.round;r.p+=.5){const p=r.place();if(hit(F,p.x,p.y,1.5)){bad.push(z.name+' the lane at '+Math.round(p.x-m.x)+','+Math.round(p.y-m.y));break}
            if(Math.hypot(p.x-at.x,p.y-at.y)>.6||Math.abs(t.yawIn(p.dir-at.dir))>.2||Math.max(Math.abs(p.x-m.x),Math.abs(p.y-m.y))>half-3){bad.push(z.name+' the ride jumps or leaves the yard');break}at=p}
          const a=new t.JoustRider(q,{},-s,true).place();r.p=r.round;const b=r.place();
          if(Math.hypot(a.x-b.x,a.y-b.y)>.1||Math.abs(t.yawIn(a.dir-b.dir))>.01)bad.push(z.name+' the next course starts elsewhere')
        }
        for(const p of [...q.ways,...q.waits])if(hit(F,p.x,p.y,2))bad.push(z.name+' a way in blocked');
        const S=t.TiltYard3D.places(l);if(S.length<40||S.some(p=>Math.max(Math.abs(p.x-m.x),Math.abs(p.y-m.y))>half+1))bad.push(z.name+' seats '+S.length);
        for(const p of t.TiltYard3D.braziers(l))if(Math.abs((p.x-q.x)*-Math.sin(q.dir)+(p.y-q.y)*Math.cos(q.dir))<q.lane+4)bad.push(z.name+' a brazier on the sand')
      }
      ok(L.length>0&&L.every(z=>z.T.tourney)&&!bad.length,name+': '+L.length+' of '+held.length+' holdings with lists have a tilt yard, dry and clear; its lanes, turns, ways in, seats and braziers clear'+(bad.length?': '+names(bad):''));
      ok(L.every(z=>H.keys(z).includes('joust')&&H.byLot(z).get(H.tilt(z))?.k==='joust'&&t.PLACES.joust.at(z))&&held.filter(z=>!H.tilt(z)).every(z=>!t.PLACES.joust.at(z)),name+': the yard answers as the tilt yard; where there is none there is no joust')
    }
    // ---- the models
    {
      const view={scene:new THREE.Scene(),tex:c=>new THREE.CanvasTexture(c),veiled:m=>m},lots=new t.Lots3D(view),bad=[],shut=[],most={};
      for(const type of Y.types){
        const n=t.lotSize(type);
        for(const owner of ['vale','karn','sylvan','ashgor','league'])for(const yaw of owner==='vale'?[0,2,4,6]:[0]){
          const l={k:'house',st:'built',seed:22,n,x:20,y:20,lv:1,type,yaw},z=Object.assign(Object.create(t.Holding.prototype),{name:'Test',x:400,y:400,kind:'city',owner:'vale',races:[({karn:'dwarf',sylvan:'elf',ashgor:'orc'})[owner]||'human'],wall:0,lots:[l]}),id=type+' '+owner+' '+yaw;
          const o=lots.make(z,l,'one',0,'tilt'),g=o.mesh.geometry;g.computeBoundingBox();const b=g.boundingBox;most[type]=Math.max(most[type]||0,g.index.count);
          if(Math.max(b.max.x,b.max.z,-b.min.x,-b.min.z)>n*TILE/2+.01||!g.attributes.position.array.every(Number.isFinite)||!g.attributes.uv.array.every(Number.isFinite))bad.push(id);
          const F=t.Shop3D.footing(z,l,'tilt'),d=t.TiltYard3D.door(l);
          for(let k=-6;k<16;k+=2)if(hit(F,d.x-d.nx*k,d.y-d.ny*k,k<4?1:5)){shut.push(id+' at '+k);break}
          lots.lots.set(l,o);lots.drop(l)
        }
      }
      ok(!bad.length&&!shut.length,'each people\'s yard fits its plot at every side, its gate open'+(bad.length||shut.length?': '+names([...bad,...shut]):''));info('most corners: '+JSON.stringify(most))
    }
    // ---- the ride, by a plain bot: spurs near the beat, aims a little behind what it sees
    world(small());const z=yards()[0],yard=J.of(z),run=(p,skill,helm)=>{
      const q=new K({p,yard,rival:{...J.rival(z),skill},holds:()=>true});q.paint=q.cheer=()=>{};q.keys={};q.begun=true;q.press();let see=[];
      for(let i=0;i<60*90&&!q.over;i++){
        if(q.stage==='ready')q.press();else if(q.stage==='ride'){if(!q.spent&&q.beat>.5+(Math.random()-.5)*.5)q.press()}
        else if(q.stage==='aim'){see.push({...q.tip});const s=see[Math.max(0,see.length-16)],h=helm?q.k.point.head:[0,0];q.drag(-(s.x-h[0])*.006,(s.y-h[1])*.006)}
        else see=[];
        q.t+=1/60;q.step(1/60)}
      return q},sfx=window.sfx;
    try{
      window.sfx=()=>{};const R=(p,s,h)=>{const L=Array.from({length:60},()=>run(p,s,h));return{w:L.filter(q=>q.over?.won===true).length/60,done:L.filter(q=>q.over).length,s:L.reduce((a,q)=>a+q.t,0)/60}};
      const a=R(.15,.6),b=R(.85,.6),c=R(.5,.95),d=R(.5,.25);
      ok(a.done===60&&b.done===60&&a.s<34&&b.s<34,'it always ends, in about '+a.s.toFixed(0)+' s hard, '+b.s.toFixed(0)+' s easy (three courses at most)');
      ok(b.w>a.w+.1&&b.w>.55&&d.w>c.w+.1,'your skills count ('+Math.round(a.w*100)+'% won hard, '+Math.round(b.w*100)+'% easy), and his ('+Math.round(d.w*100)+'% against a new man, '+Math.round(c.w*100)+'% against the best)');
      // (what a point does; who wins)
      const q=run(.5,.5);q.me.v=X.pace.top;ok(q.mark({x:0,y:0}).fall&&q.mark({x:X.point.head[0],y:X.point.head[1]}).on==='helm'&&q.mark({x:12,y:12}).fall===false&&!q.mark({x:12,y:12}).points,'full speed and a true point throw him; on his helm it is his helm; wide of both, nothing');
      q.me.v=X.pace.go;ok(q.mark({x:0,y:0}).points===1&&!q.mark({x:0,y:0}).fall,'at a walk it only breaks: 1');
      const score=(mine,his)=>{const q=new K({p:.5,yard,rival:J.rival(z)});q.paint=q.cheer=()=>{};q.n=X.courses;q.mine=mine;q.his=his;q.point={x:12,y:12};q.hisMark=()=>({on:null,points:0,fall:false});q.begun=true;q.strike();return q.out.won};
      ok(score(3,2)===true&&score(2,3)===false&&score(2,2)===null,'by points: more wins, fewer loses, the same is level, a last miss by both and all');
      // (the end: the view shut, both pulled up, a thrown one on the ground)
      const e=new K({p:.5,yard,rival:J.rival(z)});e.paint=e.cheer=e.swing=()=>{};e.keys={};e.begun=true;e.n=X.courses;e.stage='aim';e.me.v=e.him.v=20;e.me.p=e.him.p=e.meet;e.point={x:12,y:12};e.view=1;e.hisMark=()=>({on:'shield',broke:true,points:1,fall:true});e.strike();
      let shut=0;for(let i=0;i<300;i++){e.run(.05);if(!shut&&e.view===0)shut=(i+1)*.05}
      ok(e.over&&e.over.won===false&&shut>0&&shut<1&&e.me.fell&&e.me.p===e.me.round&&e.him.p===e.him.round,'thrown: your view shuts in '+shut.toFixed(2)+' s, you lie where you fell, both horses go on and stop')
    }finally{window.sfx=sfx}
    // ---- asked, and what comes of it
    t.KNACK.on=true;Q.can=()=>true;t.Knack3D.scenes=new Proxy({},{get:()=>Still});
    const day=()=>{z.today().joust=0;P.gold=100;P.renown=0;G.mode='world';G.modal=false},ride=()=>{day();J.begin(z);return Q.now},end=(q,won)=>{q.start();q.finish(won,'x');q.t+=1;q.close()};
    {
      let q=ride();ok(q instanceof K&&P.gold===100-X.fee&&!!J.why(z)&&J.now()===q.yard&&q.map,'asked: the fee paid, the day\'s ride taken, ridden on the map itself');
      ok(document.querySelector('#knack .kn-lance')&&/Ride/.test(document.querySelector('#knack .kn-act').textContent),'its panel, and the place for the view along your lance');
      q.back();ok(P.gold===100&&!J.why(z)&&!Q.now&&!J.now(),'Back before you ride: the fee and the day given back');
      q=ride();end(q,true);ok(P.gold===100-X.fee+X.win.gold&&P.renown===X.win.renown,'won: '+X.win.gold+' gold and '+X.win.renown+' renown');
      q=ride();end(q,false);ok(P.gold===100-X.fee&&P.renown===0&&!!J.why(z),'lost: the fee gone, no second ride today');
      q=ride();end(q,null);ok(P.gold===100&&!J.why(z),'level: the fee given back');
      q=ride();q.start();q.drop();ok(P.gold===100&&!J.why(z)&&!J.now(),'broken off by the world: the same');
      day();P.gold=X.fee-1;ok(/gold/.test(J.why(z)),'no gold, no ride');day()
    }
    {const o=J.rival(z),L=yards().map(z=>J.rival(z)),d=G.day;G.day=d+70;const p=J.rival(z);G.day=d;
      ok(J.rival(z).name===o.name&&L.every(r=>r.skill>=X.skill[0]&&r.skill<=X.skill[1]&&t.ST[r.type])&&p.name!==o.name,'its rider the same all week, another in time ('+o.name+', then '+p.name+')')}
    // ---- drawn: the crowd in its seats, two riders with their lances
    {
      const V={scene:new THREE.Scene(),tex:c=>new THREE.CanvasTexture(c),veiled:m=>m,veilU:{}},q=ride(),C=new t.ArenaCrowd3D(V),now=performance.now;let clock=1e6;
      try{performance.now=()=>clock;for(let i=0;i<40;i++){clock+=100;C.draw()}ok(C.folk.length>40&&C.groups.get('coat')?.mesh.count>20,'its people on the benches and along the rail: '+C.folk.length);C.hide()}finally{performance.now=now}
      const R=t.JoustRiders3D.of(V),E=[];R.ents(E,q);ok(E.length===2,'two riders on the map'+(E.length===2?'':': '+E.length));q.drop()
    }
    // ---- the way to them (the owner, 2027-01-02: "How can i access to jousting and arena? Do we have icon for access?"): beside one its
    //  badge is looked at, however far out it stands; the centre's window names both, with Go there
    {world(small());Kit.clear();P.stay=null;const B=t.MAP_BADGES.near,near=[];let n=0;
      for(const z of t.TOWNS)for(const k of ['tourney','joust']){const l=H.lotOf(z,k);if(!l||!H.housed(z).includes(k))continue;const m=mid(l);n++;if(Math.hypot(m.x-z.x,m.y-z.y)+B>H.reach(z)+.01)near.push(z.name+' '+k)}
      ok(n>2&&!near.length,'beside each of '+n+' arenas and tilt yards its holding\'s badges are looked at'+(near.length?': '+names(near):''));
      const z=yards().find(z=>!t.foeAt(z)&&z.owner!=='player'&&H.lotOf(z,'tourney'));let went='';
      for(const k of ['tourney','joust']){t.hidePanel();G.mode='world';G.modal=false;P.x=z.x;P.y=z.y+30;G.chase=null;P.tx=P.ty=null;t.enterTown(z);const q=document.querySelector('#panel [data-act="spot-go"][data-arg="'+k+'"]'),x=P.x,y=P.y;
        if(q)q.click();if(!q||G.mode!=='world'||P.x!==x||P.y!==y||!(G.chase||P.tx!=null))went+=' '+k+(q?' '+[G.mode,P.x-x,P.y-y,!!G.chase,P.tx]:' no button')}
      ok(!went,'the centre\'s window ('+z.name+'): Go there for the arena and the tilt yard shuts it and walks you, never puts you there'+went);G.chase=null;P.tx=P.ty=null}
  }finally{Q.now?.drop();X.on=was.on;Y.on=was.y;t.WORLD3D.on=was.w;t.World3D.state=was.s;t.KNACK.on=was.k;Q.can=was.can;t.Knack3D.scenes=was.sc}
});
