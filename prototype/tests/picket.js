'use strict';
// A camp's mounts (the owner, 2026-12-23: "Can you make unit rest according to its type" ... "Go"; world/picket.js, data/rest.js
// REST.camp, doc/UNIT_REST_DESIGN.md step 3): in camp nobody sits in the saddle: your riders and you are on foot, the horses on a
// picket line at its edge, wolves on a line of their own, a griffin loose, no more than the limits, each on fit ground clear of the
// tents; none while it goes up or a fight has it; packed, a rider walks to his mount last; an army camped by a gate the same, the
// rest of its men on foot in their ranks.
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,W=t.W,C=t.CampSite,K=t.Picket,R=t.REST,X=R.camp,GF=t.GateFile;Kit.begin('soldier',1);Kit.clear();Kit.world();G.quietEvents=true;G.encCool=1e9;t.WORLD_BATTLE.on=true;
 const [x,y]=Kit.field(t.TOWNS[0]),m0=P.gear.mount,tr0=P.troops,lv0=P.level,k0=window.darkness;window.darkness=()=>0;
 const camp=(troops,mount)=>{if(P.camp){P.camp=null;C.strike('you')}Kit.goTo(x,y);P.troops=troops;P.gear.mount=mount||'';P.level=9;t.MARCH_ARMIES.delete(P);for(let i=0;i<6;i++)t.updateWorld(1/30);t.drawWorld();t.pitchCamp();P.camp.up=P.camp.at;
  const c=C.yours(P.x,P.y),L=C.layoutOf(c);return{c,L,who:C.folkOf(c,L),lines:K.of(c,L)}};
 const kind=m=>R.mounts[m.mount?m.mount.mount:m.type]||'wild',far=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 try{
  // ---- your camp: riders on foot, each kind on its own line
  const d=camp({hum_levy:30,hum_knight:24,orc_wolf:8},'m_horse'),all=d.lines.flatMap(l=>l.mounts),st=d.lines.find(l=>l.mounts.some(m=>kind(m)==='stable')),pk=d.lines.find(l=>l.mounts.some(m=>kind(m)==='pack'));
  info(d.L.length+' tents, '+d.who.length+' up; lines: '+d.lines.map(l=>l.mounts.length+' '+kind(l.mounts[0])+(l.rope?' on a rope':' loose')+' '+Math.round(far(l,d.c))+' px off').join(', '));
  ok(d.who.length>1&&d.who.every(u=>u.afoot)&&d.who[0].type==='hero','in camp everyone about the fire is on foot, you too ('+d.who.length+' up)');
  ok(st&&pk&&st!==pk&&d.lines.every(l=>new Set(l.mounts.map(kind)).size===1)&&st.rope&&pk.rope,'the horses stand on a picket line, the wolves on a line of their own');
  ok(st.mounts.length<=X.line.stable&&st.mounts.length>=4&&pk.mounts.length<=X.line.pack&&pk.mounts.length>=1,'no more than the limits: '+st.mounts.length+' horses (of '+X.line.stable+'), '+pk.mounts.length+' wolves (of '+X.line.pack+')');
  const hero=t.MarchArmy.of(P).units.find(u=>u.type==='hero');
  const up=k=>d.who.filter(u=>u.type==='hero'||t.ST[u.type]?.mounted).filter(u=>kind({mount:t.marchLook(u,P)})===k),on=(l,k)=>l.mounts.filter(m=>up(k).some(u=>u.id===m.id)).length;
  ok(st.mounts[0].id===hero.id&&on(st,'stable')===Math.min(X.line.stable,up('stable').length)&&on(pk,'pack')===Math.min(X.line.pack,up('pack').length),'yours is the first on the line, then those of the riders who are up ('+on(st,'stable')+' horses, '+on(pk,'pack')+' wolves)');
  ok(all.every(m=>C.tentOk(m.x,m.y)&&d.L.every(q=>far(q,m)>=X.tent)&&far(m,d.c)>=X.r[0]-X.off-1)&&new Set(all.map(m=>m.x+','+m.y)).size===all.length,'each on ground a tent could stand on, clear of the tents and the fire, no two in a place');
  ok(st.mounts.every(m=>far(m,st)<=X.off+X.row*X.line.stable/4+1)&&far(st,pk)>X.clear&&all.every(m=>m.tied&&!m.walking),'tied to both sides of their rope, the two lines apart ('+Math.round(far(st,pk))+' px)');
  ok(K.of(d.c,d.L)===d.lines,'kept from frame to frame');
  // ---- on the frame: a mount is on the map's list, not as one of yours (no mark through a roof); the map draws
  const ents=[];C.draw(ents,{x:P.x-200,y:P.y-100},d.c);const mine=ents.filter(e=>e.own),bad=ents.filter(e=>Object.keys(e).some(k=>!(k in t.WORLD_ENT)));let err='';try{for(let i=0;i<3;i++)t.drawWorld()}catch(e){err=e.message}
  ok(mine.length===d.who.length+(t.Drill.of(d.c,d.L)?.men.length||0)+t.CampGuard.on(d.c.key).length&&ents.length>=d.L.length+d.who.length+all.length+d.lines.length&&!bad.length&&!err,'the camp puts them on the map\'s list ('+ents.length+' entries, '+mine.length+' of them your men, those at drill and on guard counted), and the map draws'+(err?' ('+err+')':''));
  // ---- none while it goes up, nor while a fight has it
  P.camp.up=t.Clock.hours()+1;const e2=[];C.draw(e2,{x:P.x-200,y:P.y-100},d.c);P.camp.up=P.camp.at;
  ok(e2.length<=d.L.length+1&&!K.of({...d.c,folk:false,key:'zz3'},d.L).length,'none while the camp goes up (your men stand by, mounted), none in a camp a fight caught (its riders are on the field, mounted)');
  // ---- packed: a rider fetches his mount last
  {const rider=d.who.find(u=>t.ST[u.type]?.mounted),foot=d.who.find(u=>u.type!=='hero'&&!t.ST[u.type]?.mounted),c0=G.clock;t.breakCamp();const p=P.camp.pack;G.clock=c0+(p.until-p.at)*.999*t.DAY/24;
   const w=C.packWalk(d.c,d.L),at=u=>u&&w.men.find(m=>m.id===u.id),own=u=>all.find(m=>m.id===u.id),r=at(rider),f=at(foot),h=w.men.find(m=>m.type==='hero');
   ok(w.out&&r&&far(r,own(rider))<=5&&h&&far(h,own(hero))<=5&&(!f||far(f,d.c)<=12),'packed, a rider walks to his mount, you to yours; those on foot gather at the fire');
   G.clock=c0;t.cancelCampPack()}
  // ---- a griffin stands loose, out by the line
  {const g=camp({hum_levy:12,hum_knight:6},'m_griffin'),wild=g.lines.find(l=>!l.rope),line=g.lines.find(l=>l.rope);
   ok(wild&&line&&wild.mounts.length===1&&wild.mounts[0].id===t.MarchArmy.of(P).units.find(u=>u.type==='hero').id&&far(wild,g.c)>=far(line,g.c)-1&&far(wild.mounts[0],line)>X.clear,'your griffin stands loose, out by the line ('+Math.round(far(wild,g.c))+' px from the fire), not on it')}
  // ---- on foot, no line; off, as before
  {const a=camp({hum_levy:12});ok(!a.lines.length&&a.who.every(u=>u.afoot),'a band on foot has no line');
   R.on=false;try{const b=camp({hum_levy:12,hum_knight:12},'m_horse');ok(!b.lines.length&&b.who.every(u=>!u.afoot),'REST.on false: no line, the riders in the saddle as before')}finally{R.on=true}}
  // ---- an army camped by a gate: some about its fire, the rest on foot in their ranks, their mounts on its line
  {const ham=t.TOWNS.find(h=>h.kind==='hamlet'&&!t.foeAt(h)),l=W.lords.find(q=>!q.dead),keep={...l},g=t.gateGoal(ham);if(P.camp){P.camp=null;C.strike('you')}P.troops={hum_levy:6};P.gear.mount='';
   try{Object.assign(l,{x:g.x,y:g.y,inside:null,fight:null,state:'rest',tgt:ham.name,troops:[...Array(ham.T.quarter+2).fill('hum_spear'),...Array(8).fill('hum_knight')]});Kit.goTo(g.x+20,g.y+20);t.MARCH_ARMIES.delete(l);
    const A=t.MarchArmy.of(l);for(let i=0;i<30;i++)A.step(1/30);const key='l:'+l.id,n=A.units.filter(u=>!u.dead).length;
    let ents=[];t.StaySplit.parties();GF.camps(ents,{x:0,y:0},t.vis());C.t0.set(key,-99);ents=[];GF.camps(ents,{x:0,y:0},t.vis());
    const men=GF.campMen(l),lines=K.lay.get(key)?.lines||[],E=[];t.marchDraw(E,l,{x:0,y:0});const lead=A.units.find(u=>u.row==='leader');
    ok(men&&men.size>0&&men.size<n&&lines.some(q=>q.mounts.length>0)&&A.units.every(u=>u.afoot)&&lead&&!men.has(lead.id),'a lord camped by '+ham.name+'\'s gate: '+men.size+' of his '+n+' about the fire, the rest on foot in their ranks, he among them, '+lines.reduce((a,q)=>a+q.mounts.length,0)+' mounts on his line');
    l.state='travel';t.StaySplit.parties();GF.camps([],{x:0,y:0},t.vis());const E2=[],A2=t.MarchArmy.of(l);t.marchDraw(E2,l,{x:0,y:0});
    ok(!GF.campMen(l)&&A2.units.every(u=>!u.afoot)&&E2.length>E.length,'on the road again they are in the saddle, every man in his rank ('+E.length+' → '+E2.length+' drawn)')}
   finally{for(const k of Object.keys(l))if(!(k in keep))delete l[k];Object.assign(l,keep);t.MARCH_ARMIES.delete(l);C.strike('l:'+l.id)}}
 }finally{window.darkness=k0;if(P.camp){if(P.camp.pack)t.cancelCampPack();P.camp=null;C.strike('you')}P.gear.mount=m0;P.troops=tr0;P.level=lv0}
});
