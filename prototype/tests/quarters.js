'use strict';
// An army at rest inside a holding, and coming out of it (the owner, 2026-12-23: "Ok go for step 2"; world/quarters.js, world/gatefile.js
// comeOut, data/rest.js, doc/UNIT_REST_DESIGN.md): your mounts in the stable's yard or tied beside it, no more than the limits; a few
// of your men about by day, one on watch by night; the same found again after a load; out again from where each rested, the riders
// mounted, nobody lost, doubled or left unseen, and you not moved by it.
Kit.suite(({ok,info})=>{const t=T,P=t.P,G=t.G,W=t.W,R=t.REST,GF=t.GateFile,H=t.HoldSpots,Q=t.Quarters;Kit.begin('soldier',1);Kit.world();G.quietEvents=true;G.encCool=1e9;t.WORLD_BATTLE.on=true;
 const g0=P.gold,m0=P.gear.mount,tr0=P.troops,c0=G.clock,v0=t.WORLD3D.on,s0=t.World3D.state,dt=1/30,night=[...Array(48).keys()].map(i=>i/48*t.DAY).reduce((a,c)=>{G.clock=c;const d=t.darkness();return d>a[1]?[c,d]:a},[0,-1])[0],free=h=>!t.foeAt(h)&&!t.ruined(h)&&!t.besieged(h);P.gold=5000;
 if(!window.THREE){const q=new XMLHttpRequest();q.open('GET',t.WORLD3D.lib,false);q.send();(0,eval)(q.responseText)}
 const built=(h,l)=>!!(l&&l.st==='built'&&t.LotDoors.at(h,l)),step=s=>{for(let i=0;i<s/dt;i++){Q.step(dt);GF.step(dt)}};
 // (the 3D view's yard, with no 3D drawn: what the view says of itself)
 const view=n=>{t.WORLD3D.on=n===3;t.World3D.state=n===3?'lost':s0};
 const near=(h,troops,mount='')=>{P.stay=null;P.camp=null;GF.list=[];Q.of.clear();P.troops=troops;P.gear.mount=mount;const g=t.gateGoal(h),p=t.Router.open(g.x+40,g.y+50,g)||g;Kit.goTo(p.x,p.y);t.MARCH_ARMIES.delete(P);const a=t.MarchArmy.of(P);for(let i=0;i<10;i++)a.step(dt)};
 const stay=(h,troops,mount)=>{near(h,troops,mount);const r=t.startStay(h);let k=0;while(GF.list.some(f=>f.o===P)&&k++<2000)GF.step(dt);step(R.every+R.about.show+.2);return r!==false&&!!P.stay},of=()=>Q.of.get(P);
 // (out to the end: s taken; the unseen among them counted, and any seen twice)
 const out=()=>{t.leaveStay();const f=GF.list.find(f=>f.o===P&&f.a),a=t.MarchArmy.of(P),at=[P.x,P.y];let k=0;const men=f?[...f.men]:[];while(GF.list.includes(f)&&k++<900){GF.step(dt);a.step(dt)}return{f,a,men,s:k*dt,moved:Math.hypot(P.x-at[0],P.y-at[1]),hid:a.units.filter(u=>u.out).length}};
 try{G.clock=t.DAY*.4;
  const v=t.TOWNS.find(x=>x.kind==='village'&&free(x)&&built(x,H.stable(x))&&built(x,H.barracks(x))),ham=t.TOWNS.find(x=>x.kind==='hamlet'&&free(x)&&!built(x,H.stable(x)));
  // ---- while you stay
  view(3);ok(t.footView()===3,'the 3D view stands in');
  ok(stay(v,{hum_spear:6,hum_knight:20},'m_horse')&&!!of(),v.name+': you stay, your mounts and men at rest inside');
  {const m=of().mounts,yard=m.filter(u=>u.place==='yard'),line=m.filter(u=>u.place==='line'),pens=t.Shop3D.model('stable',H.stable(v)).pens(H.stable(v));
   ok(yard.length===R.yard&&line.length>0&&line.length<=R.line&&m.length===yard.length+line.length,'of 21 mounts '+yard.length+' stand in the yard (limit '+R.yard+') and '+line.length+' on the line (limit '+R.line+')');
   ok(yard.every(u=>pens.some(p=>Math.hypot(p.x-u.x,p.y-u.y)<1))&&new Set(yard.map(u=>u.x+','+u.y)).size===yard.length,'each in the yard at a place of its own');ok(Q.mounted(v),'the stable\'s own horse makes room for them');
   ok(of().men.length===R.about.day&&of().men.every(u=>u.seen===1&&u.afoot),'by day '+of().men.length+' of your men are about, on foot');
   // (step 4, the owner, 2026-12-24: "Go step 4": what they are at, and clear of the mounts and each other)
   {const [a,b,c]=of().men,gap=Math.min(...[a,b].flatMap(u=>[...m,u===a?b:a].map(o=>Math.hypot(o.x-u.x,o.y-u.y))));ok(a.stance===''&&b.stance===R.ease.door&&c.stance===R.ease.mount&&m.some(o=>Math.hypot(o.x-c.x,o.y-c.y)<R.about.near+1),'one stands by the barracks\' door, one sits by it, one sees to a mount');
    ok(gap>=R.about.near,'the two by the door '+gap.toFixed(1)+' px clear of the mounts and each other')}
   {const q=line.flatMap((a,i)=>line.slice(i+1).map(b=>Math.hypot(a.x-b.x,a.y-b.y)));ok(!q.length||Math.min(...q)>=R.row-.1,'the tied ones a row\'s step apart ('+(q.length?Math.min(...q).toFixed(1):'one')+' px)')}
   G.clock=night;step(R.about.show+.1);ok(of().men.filter(u=>u.seen>0).length===R.about.night,'by night '+R.about.night+' keeps watch');ok(of().men.find(u=>u.seen>0)?.stance==='','on his feet, his weapon with him');G.clock=t.DAY*.4;step(R.about.show+.1);
   const E=[];let err='';try{Q.draw(E,{x:v.x-200,y:v.y-150});for(const e of E)e.f()}catch(e){err=e.message}ok(!err&&E.length>0,'drawn: '+E.length+' figures'+(err?' ('+err+')':''));
   // (a game loaded while you stay: nothing kept, laid out again)
   const was=m.length;Q.of.clear();GF.list=[];step(R.every+.1);ok(of()&&of().mounts.length===was,'found again after a load: '+(of()?.mounts.length)+' mounts');
   view(2);step(R.every*2+.1);ok(of()&&!of().mounts.some(u=>u.place==='yard')&&of().mounts.length<=R.line,'in 2D, no yard: '+of().mounts.length+' tied in a line');view(3);step(R.every*2+.1)}
  // ---- coming out
  {const n=t.MarchArmy.of(P).units.filter(u=>!u.dead).length,st=of().mounts.map(u=>[u.id,u.x,u.y]),r=out();
   ok(r.f&&r.men.length===n-1&&new Set(r.men.map(u=>u.ref)).size===n-1,'out: each of your '+(n-1)+' men once, you out at once');
   ok(st.filter(([id])=>r.men.some(u=>u.ref.id===id)).length>=st.length-1&&r.men.every(u=>!u.afoot),'the riders come out mounted, from where their mounts stood');
   ok(!r.hid&&r.s<=R.out.last+R.out.fade+.2,'all in their places after '+r.s.toFixed(1)+' s, none left unseen');ok(!Q.of.has(P),'nothing of yours left standing inside');ok(r.moved<48,'you are not drawn off by it ('+r.moved.toFixed(1)+' px)')}
  // ---- leaving early
  {near(v,{hum_spear:8,hum_knight:4},'m_horse');t.startStay(v);for(let i=0;i<60;i++)GF.step(dt);const f=GF.list.find(f=>f.o===P),on=f.men.filter(u=>!u.mount).map(u=>[u.id,u.x,u.y]),n=t.MarchArmy.of(P).units.length;t.leaveStay();const g=GF.list.filter(f=>f.o===P);
   ok(g.length===1&&g[0].men.length===n-1,'leaving 2 s in: all '+(n-1)+' of your men come out');const met=on.filter(([id,x,y])=>g[0].men.some(u=>Math.hypot(u.x-x,u.y-y)<1)).length;ok(met>0,met+' of them turn back from where they were');
   const a=t.MarchArmy.of(P);let k=0;while(GF.list.length&&k++<900){GF.step(dt);a.step(dt)}ok(!a.units.some(u=>u.out)&&a.units.length===n,'and all are back in the march')}
  // ---- no stable, a lord, a fight, off
  if(ham&&stay(ham,{hum_spear:3,hum_knight:3,orc_wolf:2})){ok(of().mounts.length===5&&of().mounts.every(u=>u.place==='line'),ham.name+', no stable: its 5 mounts stay tied while you do');const r=out();ok(!r.hid&&!GF.list.length,'and all come out')}else info('no hamlet to stay in');
  {const l=W.lords.find(l=>!l.dead&&!t.hostileTo(l.faction));near(v,{hum_spear:2});if(l){l.inside=v.name;l.x=v.x;l.y=v.y;step(R.every*3+.1);const q=Q.of.get(l);ok(q&&!q.men.length,l.name+' found resting inside: '+(q?.mounts.length||0)+' mounts, none of your men about');l.inside=null;step(R.every*2+.1);ok(!Q.of.has(l),'gone from there once he is out');GF.list=[]}}
  {near(v,{hum_spear:4,hum_knight:2});t.startStay(v);while(GF.list.length)GF.step(dt);t.leaveStay();const f=GF.list.find(f=>f.a);for(let i=0;i<10;i++)GF.step(dt);P.fight={};GF.step(dt);P.fight=null;ok(!f.men.length&&!t.MarchArmy.of(P).units.some(u=>u.out),'a fight as they come out: every man in his place at once')}
  {R.on=false;ok(stay(v,{hum_spear:3,hum_knight:2})&&!of(),'off (REST.on): nothing stands inside');t.leaveStay();ok(!GF.list.some(f=>f.a)&&t.MarchArmy.of(P).units.some(u=>u.gateAt),'off: out from the hall\'s front, as before');R.on=true}
 }finally{R.on=true;P.gold=g0;P.gear.mount=m0;P.troops=tr0;P.stay=null;P.fight=null;G.clock=c0;t.WORLD3D.on=v0;t.World3D.state=s0;GF.list=[];Q.of.clear()}
});
