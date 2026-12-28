'use strict';
// Where an army's men rest in a holding (the owner, 2026-12-23: "Can you make unit rest according to its type, right now all units
// walk into the building including mount units"; world/billets.js, data/rest.js, doc/UNIT_REST_DESIGN.md): soldiers in at the
// barracks' door, riders down at the stable and on foot to a bed, your hero to the hall or the tavern, by ways round every building;
// a mount led in at the stable or tied outside, never in at a bed's door.
Kit.suite(({ok,info})=>{const t=T,P=t.P,G=t.G,W=t.W,R=t.REST,GF=t.GateFile,H=t.HoldSpots;Kit.begin('soldier',1);Kit.world();G.quietEvents=true;G.encCool=1e9;t.WORLD_BATTLE.on=true;
 const same=(d,q)=>!!d&&!!q&&Math.hypot(d.x-q.x,d.y-q.y)<1e-6,at=(h,l)=>l&&l.st==='built'?t.LotDoors.at(h,l):null,riders=['hum_knight','orc_wolf','dw_ram','elf_hart'];
 const go=(h,troops,mount='')=>{P.stay=null;P.camp=null;P.troops=troops;P.gear.mount=mount;const g=t.gateGoal(h),r=t.TownWall.of(h);let p={x:g.x+30,y:g.y+30};
   if(r&&r.gates.length){const c=r.gates[0],x=(c%t.MW+.5)*16,y=(Math.floor(c/t.MW)+.5)*16,l=Math.hypot(x-h.x,y-h.y)||1;p={x:x+(x-h.x)/l*40,y:y+(y-h.y)/l*40}}
   p=t.Router.open(p.x,p.y,g);Kit.goTo(p.x,p.y);t.MARCH_ARMIES.delete(P);const a=t.MarchArmy.of(P);for(let i=0;i<10;i++)a.step(1/30);t.GateFile.list=[];GF.start(P,h);return GF.list[0]};
 // (walked in to the end: who went through a building's footing, the longest a pace took a man, s taken; seen: called each step)
 const walk=(f,h,seen)=>{const B=t.marchFootings(h.x-700,h.y-700,h.x+700,h.y+700),bad=new Set();let k=0;while(GF.list.includes(f)&&k++<3000){GF.step(1/30);for(const u of f.men)if(!u.tied&&!u.gone&&B.some(b=>u.x>b.x+1&&u.x<b.x+b.w-1&&u.y>b.y+1&&u.y<b.y+b.h-1))bad.add(u.id);seen&&seen(f)}return{bad:bad.size,s:k/30}};
 const g0=P.gold,m0=P.gear.mount,tr0=P.troops;P.gold=500;
 try{
  // ---- each kind of holding
  for(const kind of ['hamlet','village','town','city','fort','castle']){const h=t.TOWNS.find(x=>x.kind===kind&&!t.foeAt(x)&&!t.ruined(x)&&!t.besieged(x));if(!h){info('no '+kind+' to try');continue}
   const f=go(h,{hum_spear:5,hum_bow:2,hum_knight:3},'m_horse');if(!f){ok(false,h.name+': its men file in');continue}
   const bar=at(h,H.barracks(h)),st=at(h,H.stable(h)),foot=f.men.filter(u=>u.type!=='hero'&&!t.ST[u.type]?.mounted),ride=f.men.filter(u=>t.ST[u.type]?.mounted),you=f.men.find(u=>u.type==='hero');
   if(bar)ok(foot.length&&foot.every(u=>u.legs.length===1&&u.legs[0].end==='door'&&same(u.legs[0],bar)),kind+' '+h.name+': its '+foot.length+' men on foot go to the barracks\' door');
   else ok(foot.length&&foot.every(u=>u.legs.length===1&&u.legs[0].end==='door'),kind+' '+h.name+': no barracks, its '+foot.length+' men on foot go to another door');
   ok(ride.length===3&&ride.every(u=>u.legs.length===2&&u.legs[0].end==='down'&&u.legs[1].end==='door'&&(st?!!u.legs[0].home:!u.legs[0].home)),kind+' '+h.name+': a rider gets down before '+(st?'the stable, his horse led in':'he goes in, his horse tied outside (no stable)')+', then goes to a bed');
   const inn=H.housed(h).includes('tavern')&&!t.stayFree(h)?at(h,H.lotOf(h,'tavern')):at(h,t.lotCentre(h));ok(you&&you.legs.length===2&&(!inn||same(you.legs[1],inn)),kind+' '+h.name+': your hero gets down too, to '+(H.housed(h).includes('tavern')&&!t.stayFree(h)?'the tavern':'the hall'));
   // (a horse is seen on its own once its rider is down; nobody mounted is ever within a bed's door)
   let horses=0,mounted=0;const r=walk(f,h,f=>{horses=Math.max(horses,f.men.filter(u=>u.mount).length);for(const u of f.men)if(!u.mount&&!u.afoot&&u.legs.length===1&&t.ST[u.type]?.mounted)mounted++});
   ok(horses>0&&!mounted&&!r.bad&&r.s<R.last,kind+' '+h.name+': all in after '+r.s.toFixed(1)+' s, none through a building, none mounted to a bed ('+horses+' horses left at a time)')}
  // ---- beds, kinds of mount
  const v=t.TOWNS.find(x=>['town','city'].includes(x.kind)&&!t.foeAt(x)&&at(x,H.barracks(x))&&at(x,H.stable(x)));
  {const f=go(v,{hum_spear:70}),bar=at(v,H.barracks(v)),n=f.men.filter(u=>same(u.legs[0],bar)).length;ok(n===Math.min(R.beds.barracks,f.men.length-1)&&f.men.every(u=>u.legs[0].end==='door'),v.name+': the barracks beds '+n+' of 70 men, the rest go to other doors ('+new Set(f.men.map(u=>u.legs[0].x+','+u.legs[0].y)).size+' doors)')}
  {const f=go(v,{hum_knight:4,orc_wolf:4,dw_ram:2,elf_hart:2}),D=k=>f.men.filter(u=>u.type===k).map(u=>u.legs[0]),st=at(v,H.stable(v));
   ok(['hum_knight','dw_ram','elf_hart'].every(k=>D(k).length&&D(k).every(q=>q.home&&(q.home[0].place==='line'||same(q.home.at(-1),st))))&&D('orc_wolf').length===4&&D('orc_wolf').every(q=>!q.home),'horses, rams and harts are led to the stable or its line, wolves tied apart');
   const near=Math.min(...D('orc_wolf').flatMap(a=>D('hum_knight').map(b=>Math.hypot(a.x-b.x,a.y-b.y)))),all=riders.flatMap(D),gap=Math.min(...all.flatMap((a,i)=>all.slice(i+1).map(b=>Math.hypot(a.x-b.x,a.y-b.y))));ok(near>R.row&&gap>1,'the wolves '+near.toFixed(0)+' px off from the horses, no two mounts in one place');
   walk(f,v)}
  {const f=go(v,{hum_spear:3},'m_griffin'),y=f.men.find(u=>u.type==='hero');ok(y.legs[0].end==='down'&&!y.legs[0].home,'your griffin stands in the open, not in the stable');const L=t.marchLook(y,P);y.afoot=true;const F=t.marchLook(y,P);ok(L.mount==='griffin'&&!F.mount&&F.weapon===L.weapon,'your hero down from it is drawn on foot, his gear the same')}
  // ---- tied, then gone; drawn at every step
  {const h=t.TOWNS.find(x=>x.kind==='hamlet'&&!t.foeAt(x)&&!at(x,H.stable(x))&&at(x,H.barracks(x)));if(h){const f=go(h,{hum_knight:3,orc_warg:1});let tied=0,err='';const r=walk(f,h,f=>{tied=Math.max(tied,f.men.filter(u=>u.tied).length);if(!err)try{const E=[];GF.draw(E,{x:h.x-200,y:h.y-150});for(const e of E)e.f()}catch(e){err=e.message}});
   ok(tied===4&&!GF.list.length&&!err,h.name+', no stable: its 4 mounts stand tied outside, gone '+R.stay+' s after the last man is in'+(err?' ('+err+')':''))}else info('no hamlet to try')}
  // ---- a refugee band, an army coming out, off
  {const h=t.TOWNS.find(x=>x.kind==='village'&&!t.foeAt(x)),bar=at(h,H.barracks(h)),r=t.asRefugees({rf:true,from:'x',to:h.name,n:6,race:'human',x:h.x+30,y:h.y+40,dir:1,cool:0});Kit.goTo(h.x+40,h.y+60);W.refugees.push(r);t.MarchArmy.of(r);GF.list=[];GF.start(r,h);const f=GF.list[0];ok(f&&f.men.every(u=>u.legs.length===1&&!same(u.legs[0],bar)),'refugees go to its people, not the barracks');W.refugees.splice(W.refugees.indexOf(r),1);GF.list=[]}
  {go(v,{hum_spear:6,hum_knight:2});GF.out(P,v);const L=GF.list.filter(f=>f.o===P);ok(L.length===1&&L[0].a&&L[0].men.every(u=>u.ref.out),'leaving while they still file in: one file of them, none drawn twice')}
  {R.on=false;const f=go(v,{hum_spear:4,hum_knight:2}),g=t.gateGoal(v);ok(f&&!f.nav&&f.men.every(u=>u.legs.length===1&&u.legs[0].x===g.x&&u.legs[0].y===g.y),'off (REST.on): all to one point before the hall, as before');R.on=true}
  // ---- step 4: a slow phone's frame (the doors made ready as you come near, the ways looked for a few a frame)
  {const c=t.TOWNS.find(x=>x.kind==='city'&&!t.foeAt(x)),lots=()=>['barracks','stable','hall','tavern','houses'].flatMap(k=>t.Billets.lots(c,k,t.Billets.houses(t.GATE_FILE.most))).filter(l=>l&&l.st==='built');const g=t.gateGoal(c);Kit.goTo(g.x+60,g.y+60);for(const l of lots())delete l._drF;
   const left=()=>lots().filter(l=>l._drF!==t.lotFooting(c,l)).length,n0=left();t.Billets.ready();const n1=left();for(let i=0;i<60;i++)t.Billets.ready();ok(n0>1&&n1===n0-1&&!left(),c.name+': its '+n0+' doors made ready near it, one at a look');
   const f=go(c,{hum_spear:40}),w=GF.way;let n=0,most=0;GF.way=function(...a){n++;return w.apply(this,a)};try{for(let i=0;i<200;i++){n=0;GF.step(1/30);most=Math.max(most,n)}}finally{GF.way=w}ok(most>0&&most<=R.ways,'no more than '+R.ways+' ways looked for in a frame ('+most+')')}
  // ---- every door stands on the march's ground (the owner, 2026-12-28: "Ok check and fix": the place before a door is on cells the
  //      march stands on, lotdoors.js DoorGround; a step nearer its wall, 14 of them were passed over, Ashford's stable among them)
  {let n=0;const bad=[];for(const h of t.TOWNS){if(t.ruined(h))continue;const f=go(h,{hum_spear:2}),B=f&&new t.Billets(P,h,f.men);if(!B)continue;
    for(const k of ['barracks','tavern','hall','stable','houses'])for(const d of B.doors(k)){n++;if(!B.ok(d))bad.push(h.name+' '+k)}}
   ok(n>100&&!bad.length,'of '+n+' doors in every holding, a way leads to each'+(bad.length?': not to '+bad.slice(0,6).join(', '):''))}
 }finally{R.on=true;P.gold=g0;P.gear.mount=m0;P.troops=tr0;P.stay=null;GF.list=[]}
});
