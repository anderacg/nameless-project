'use strict';
// Your men at drill (the owner, 2026-12-25: soldiers visibly drilling at the barracks' yard and in your camp, archers at targets,
// foot at dummies, "Ok"; world/drill.js, data/rest.js DRILL, doc/UNIT_REST_DESIGN.md §11): your camp gets a ground of its own at its
// edge, a straw man and a butt on fit ground clear of the tents, a man of the line at the one and a bowman before the other, none of
// them one of those about the fire; by day only, the things standing by night too; a small band has none. In a holding two spar
// before the barracks' door, and in the 3D view one is at its yard's own dummy, a bowman before its butt. Each on the game's clock.
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,C=t.CampSite,D=t.Drill,X=t.DRILL,R=t.REST,GF=t.GateFile,Q=t.Quarters,H=t.HoldSpots;Kit.begin('soldier',1);Kit.world();G.quietEvents=true;G.encCool=1e9;t.WORLD_BATTLE.on=true;
 const m0=P.gear.mount,tr0=P.troops,lv0=P.level,g0=P.gold,c0=G.clock,k0=window.darkness,T0=t.Time.t,v0=t.WORLD3D.on,s0=t.World3D.state,dt=1/30;let dark=0;window.darkness=()=>dark;P.gold=5000;
 const far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),bow=u=>!!t.ST[u.type].bow,pole=u=>/^(pole|lance)$/.test(t.holdKind(t.PEOPLE_LOOK[u.type].weapon))?X.pole:0,apart=p=>X.spar+pole(p[0])+pole(p[1]),free=h=>!t.foeAt(h)&&!t.ruined(h)&&!t.besieged(h);
 const [x,y]=Kit.field(t.TOWNS[0]);
 const camp=troops=>{P.stay=null;if(P.camp){P.camp=null;C.strike('you')}Kit.goTo(x,y);P.troops=troops;P.gear.mount='';P.level=9;t.MARCH_ARMIES.delete(P);for(let i=0;i<6;i++)t.updateWorld(dt);t.drawWorld();t.pitchCamp();P.camp.up=P.camp.at;
  const c=C.yours(P.x,P.y),L=C.layoutOf(c);return{c,L,who:C.folkOf(c,L),g:D.of(c,L)}};
 const view=n=>{t.WORLD3D.on=n===3;t.World3D.state=n===3?'lost':s0};
 const stay=(h,troops)=>{P.stay=null;if(P.camp){P.camp=null;C.strike('you')}GF.list=[];Q.of.clear();P.troops=troops;P.gear.mount='';const g=t.gateGoal(h),p=t.Router.open(g.x+40,g.y+50,g)||g;Kit.goTo(p.x,p.y);t.MARCH_ARMIES.delete(P);const a=t.MarchArmy.of(P);for(let i=0;i<10;i++)a.step(dt);
  const r=t.startStay(h);let k=0;while(GF.list.some(f=>f.o===P)&&k++<2000)GF.step(dt);for(let i=0;i<(R.every+R.about.show+.2)/dt;i++){Q.step(dt);GF.step(dt)}return r!==false&&!!P.stay&&Q.of.get(P)};
 try{G.clock=t.DAY*.4;
  // ---- your camp: a ground at its edge
  const d=camp({hum_levy:14,hum_bow:8}),g=d.g;
  ok(!!g&&g.props.length===2&&g.props[0].kind==='dummy'&&g.props[1].kind==='butt','your camp has a drill ground: a straw man and a butt'+(g?' '+Math.round(far(g,d.c))+' px from the fire':''));
  if(g){const [dm,bt]=g.props,a=g.men.find(u=>u.drill==='dummy'),b=g.men.find(u=>u.drill==='butt');
   info('nearest tent '+Math.min(...[...g.props,...g.men].flatMap(q=>d.L.map(l=>far(l,q)))).toFixed(1)+' px; at the dummy a '+a.type+' '+far(a,dm).toFixed(1)+' px off, before the butt a '+b.type+' '+far(b,bt).toFixed(1)+' px off');
   ok(g.men.length===2&&a&&b&&!bow(a)&&bow(b),'a man of the line at the straw man, a bowman before the butt');
   ok(Math.abs(far(a,dm)-X.reach-pole(a))<.01&&Math.abs(far(b,bt)-X.range)<.01&&Math.cos(a.dir)*(dm.x-a.x)>0&&Math.cos(b.dir)*(bt.x-b.x)>0,'each at his weapon\'s reach, facing his mark');
   ok([...g.props,...g.men].every(q=>C.tentOk(q.x,q.y)&&d.L.every(l=>far(l,q)>=X.camp.tent-X.pole-.01))&&far(g,d.c)>=X.camp.r[0]*t.CAMP_SITE.squash-1,'on ground a tent could stand on, clear of the tents and the fire');
   ok(g.men.every(u=>!d.who.some(w=>w.id===u.id)&&u.afoot&&!u.walking)&&new Set(g.men.map(u=>u.id)).size===2,'neither is one of those about the fire');
   ok(D.of(d.c,d.L)===g,'kept from frame to frame');
   // ---- by day only; its things stand by night too
   const list=()=>{const e=[];D.draw(e,{x:P.x-200,y:P.y-100},d.c,d.L);return e};dark=0;const day=list();dark=1;const night=list();dark=X.dark-X.fade/2;const dusk=D.seen();dark=0;
   ok(day.length===4&&night.length===2&&dusk>0&&dusk<1&&!day.some(e=>Object.keys(e).some(k=>!(k in t.WORLD_ENT))),'by day the two and their things are on the map\'s list, by night the things alone; they fade as it darkens');
   let err='';try{for(let i=0;i<3;i++)t.drawWorld()}catch(e){err=e.message}ok(!err,'the map draws'+(err?' ('+err+')':''));
   // ---- on the game's clock
   {const seen=u=>{const s=new Set();for(let i=0;i<400;i++){t.Time.t=i*.05;s.add(D.clip(u)[0])}return s},A=seen(a),Bw=seen(b),tt=[];
    ok(X.looks.every(l=>A.has('atk:'+l))&&A.has('guard')&&A.size===X.looks.length+1,'at the straw man he strikes each blow in turn, then stands on his guard ('+[...A].join(', ')+')');
    ok(['aim','loose','load','idle'].every(c=>Bw.has(c))&&Bw.size===4,'the bowman draws, looses, takes his next arrow and stands ('+[...Bw].join(', ')+')');
    for(let i=0;i<60;i++){t.Time.t=i*.05;const [c,p]=D.clip(a);tt.push(p);if(p<0||p>1)tt.bad=1;const n=D.pose(a);if(!(n>=0&&n<40))tt.bad=1}
    const two=D.crew(t.MarchArmy.of(P).units.filter(u=>u.type==='hum_levy'),D.pair(0,0,1,0));let both=0,none=0;
    for(let i=0;i<400;i++){t.Time.t=i*.05;const k=two.map(u=>D.clip(u)[0].startsWith('atk')).filter(Boolean).length;if(k===2)both++;if(!k)none++}
    ok(!tt.bad&&two.length===2&&Math.abs(far(two[0],two[1])-apart(two))<.01&&!both&&none>0,'two sparring strike in turn, never both at once, spearmen a spear\'s length further apart; every clip within its span')}}
  // ---- too few men, nobody fit, off
  ok(!camp({hum_levy:4}).g,'a small band keeps no ground');
  {const n=camp({hum_levy:14}).g;ok(!!n&&n.props.length===2&&n.men.length===1&&n.men[0].drill==='dummy','with no bowmen the butt stands unused')}
  X.on=false;try{ok(!camp({hum_levy:14,hum_bow:8}).g&&D.seen()===0,'DRILL.on false: none')}finally{X.on=true}
  // ---- the barracks' yard: where its dummy and its butt stand, turned with the building
  {const S=y=>t.Barracks3D.drills({x:10,y:20,n:2,yaw:y}),c={x:11*t.TILE,y:21*t.TILE},a=S(0),b=S(2),M=t.Barracks3D.drill;
   ok(Math.abs(a[0].x-c.x-M.dummy[0]-X.reach)<.01&&Math.abs(a[0].y-c.y-M.dummy[1])<.01&&Math.abs(a[1].y-c.y-M.butt[1]-X.range)<.01&&Math.abs(Math.cos(a[0].dir)+1)<.01&&Math.abs(Math.sin(a[1].dir)+1)<.01,'a yard\'s places are by its model\'s straw man and butt, each man facing his');
   ok(a.every((s,i)=>Math.abs(far(s,c)-far(b[i],c))<.01&&Math.abs(b[i].x-c.x+(s.y-c.y))<.01&&Math.abs(b[i].y-c.y-(s.x-c.x))<.01),'and turn with the building')}
  // ---- while you stay: two spar before the barracks' door; in the 3D view the yard's own are used
  {const built=(h,l)=>!!(l&&l.st==='built'&&t.LotDoors.at(h,l)),v=t.TOWNS.find(h=>free(h)&&built(h,H.barracks(h))&&(h.kind==='city'||h.kind==='town'||h.kind==='village'));
   if(!window.THREE){const q=new XMLHttpRequest();q.open('GET',t.WORLD3D.lib,false);q.send();(0,eval)(q.responseText)}
   view(2);const q2=stay(v,{hum_levy:14,hum_bow:8}),n2=q2?q2.drill.length:-1,sp=q2?q2.drill.filter(u=>u.drill==='spar'):[];
   ok(!!q2&&n2===sp.length&&(n2===0||n2===2&&Math.abs(far(sp[0],sp[1])-apart(sp))<.01&&sp[0].turn!==sp[1].turn),v.name+' ('+v.kind+'), the 2D view: '+(n2===2?'two spar before the barracks\' door':'no open ground before the door, none'));
   ok(!!q2&&q2.men.every(u=>!q2.drill.some(w=>w.id===u.id))&&q2.drill.every(w=>q2.men.every(u=>far(u,w)>=R.about.near-.01)),'those about are not those at drill, nor in their way');
   {const cam={x:P.x-200,y:P.y-100},e=[],e2=[];dark=0;D.men(e,cam,sp);dark=1;D.men(e2,cam,sp);dark=0;
    ok(e.length===sp.filter(u=>t.inSight(u.x,u.y)).length&&!e2.length,'on the map\'s list by day ('+e.length+'), none by night')}
   t.leaveStay();{let k=0;const a=t.MarchArmy.of(P);while(GF.list.some(f=>f.o===P)&&k++<900){GF.step(dt);a.step(dt)}}
   view(3);const q3=stay(v,{hum_levy:14,hum_bow:8}),own=t.Lots3D.own(v,H.barracks(v)),dm=q3&&q3.drill.find(u=>u.drill==='dummy');
   ok(!!q3&&(own!=='recruit'||!!dm&&!bow(dm))&&q3.drill.length>=n2,'the 3D view: '+(q3?q3.drill.map(u=>u.type+' '+u.drill).join(', '):'no stay')+(own==='recruit'?', a man at the yard\'s own straw man':''))}
 }finally{window.darkness=k0;t.Time.t=T0;t.WORLD3D.on=v0;t.World3D.state=s0;P.stay=null;GF.list=[];Q.of.clear();if(P.camp){if(P.camp.pack)t.cancelCampPack();P.camp=null;C.strike('you')}P.gear.mount=m0;P.troops=tr0;P.level=lv0;P.gold=g0;G.clock=c0}
});
