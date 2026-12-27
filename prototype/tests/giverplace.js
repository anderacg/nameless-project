'use strict';
// Where quest givers stand, and that you walk to them (world/giverfigure.js; the owner, 2026-12-25: "quests should not teleport
// player to that character but instead should only auto guide and walk player to it"; "make sure quest givers are correctly draw
// and in the correct location in the map"): in every holding each giver stands on a free tile of their own, off every door's tile
// and every guard's place, in the open where a building just south would hide them, a walk from its gate; a lord's job is told to
// the holding's steward where he stands, a slain captain's to whoever keeps its hall; one inside a ring's walls is walked to with
// any band (it camps at the gate as you step in: world/retinue.js), and a band set down inside a ring is in it.
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,q=Kit.q,qa=Kit.qa,TILE=t.TILE,MW=t.MW,F=t.GIVER_FIG,GF=t.GiverFigure,R=t.Retinue,keep={g:t.GATES.on,tw:t.TOWN_WALL.on};
 const tileOf=o=>[Math.floor(o.x/TILE),Math.floor(o.y/TILE)],ringOf=o=>R.ringAt(...tileOf(o));
 try{
  t.GATES.on=true;t.TOWN_WALL.on=true;Kit.begin('soldier',1);Kit.world();Kit.clear();t.Router.holdings();t.GUIDE.on=false;t.TalkMemory.all={};P.quests=[];P.renown=1000;
  const band=n=>{P.troops={};P.army={nextId:1,groups:[]};P.comps={};P.retinue=null;t.partyRoster(P).add('hum_foot',n)},towns=t.TOWNS.filter(h=>!h.gone&&h.lots);
  band(3);
  // ---- every holding: where each of its givers stands
  let n=0;const bad=[],hid=[];
  for(const h of towns){const posts=t.WatchPosts.stands(h),doors=new Set(h.lots.filter(l=>l.k!=='nook').map(l=>t.lotDoor(l).join())),gate=t.gateSpot(h),seen=new Set();
   for(const f of GF.of(h)){n++;const [x,y]=tileOf(f),k=x+','+y,why=[];
    if(!t.passable(t.tAt(x,y))||t.tAt(x,y)===t.T_FORD||t.occAt(x,y)>0||t.lotOf(x,y))why.push('not on open ground');
    if(seen.has(k))why.push('on another\'s tile');seen.add(k);
    if(doors.has(k))why.push('on a door\'s tile');
    if(posts.some(p=>Math.hypot(p.x-f.x,p.y-f.y)<F.clear))why.push('on a guard\'s place');
    if(!t.Router.reach(gate,f))why.push('no way from its gate');
    if(why.length)bad.push(h.name+' '+f.g.role+': '+why.join(', '));if(GF.hidden(x,y))hid.push(h.name+' '+f.g.role)}}
  ok(n>0&&!bad.length,n+' givers in '+towns.length+' holdings: each on open ground, a tile of their own, off every door\'s tile and guard\'s place, a walk from the gate'+(bad.length?': '+bad.join('; '):''));
  const inway=towns.filter(h=>{const c=t.WatchPosts.lord(h);if(!c)return false;const [x,y]=t.lotDoor(c);return GF.of(h).some(f=>Math.floor(f.x/TILE)===x&&f.y>y*TILE&&f.y<(y+F.way)*TILE)});
  ok(!inway.length,'none in the way in to a lord\'s door, between his guards'+(inway.length?': '+inway.map(h=>h.name).join(', '):''));
  ok(hid.length<=n*.1,'in the open, not behind a building or among trees: '+hid.length+' of '+n+' hidden'+(hid.length?' ('+hid.join(', ')+')':''));
  // ---- hidden: a building just south (within GIVER_FIG.hide.south tiles), a low nook never
  {const clear=(x,y)=>t.tAt(x,y)!==t.T_FOREST,all=towns.flatMap(h=>h.lots.filter(l=>l.st!=='ruined')),
    hs=all.find(l=>l.k==='house'&&clear(l.x,l.y-1)&&clear(l.x,l.y-2)),lo=all.find(l=>l.k==='nook'&&F.hide.low.includes(l.type)&&clear(l.x,l.y-1)&&!t.lotOf(l.x,l.y+1)),
    op=all.find(l=>clear(l.x,l.y+l.n)&&[1,2].every(k=>!t.lotOf(l.x,l.y+l.n+k)));
   if(hs)ok(GF.hidden(hs.x,hs.y-1)&&GF.hidden(hs.x,hs.y-F.hide.south)&&(F.hide.south>2||!t.lotOf(hs.x,hs.y-3)===!GF.hidden(hs.x,hs.y-3)||!clear(hs.x,hs.y-3)),'a tile just north of a house, and '+F.hide.south+' north: hidden behind it');else info('no house to try');
   if(lo)ok(!GF.hidden(lo.x,lo.y-1),'north of a low thing ('+lo.type+'): not hidden');else info('no low nook to try');
   if(op)ok(!GF.hidden(op.x,op.y+op.n),'south of a building, open ground below: not hidden');else info('no open tile south of a building to try')}
  // ---- the guards' places are the watch's own: where its men stand, by its hall and its estates
  {const h=towns.find(x=>!(t.wallOf(x)>0)&&(x.gar|0)>0&&!x.ruined()&&t.WatchPosts.stands(x).length>=2);
   if(h){t.heroAtGate(h);Kit.frames(3);const S=t.WatchPosts.stands(h),men=t.TownWatch.men(h).filter(m=>m.kind==='hall'||m.kind==='estate'),off=men.filter(m=>!S.some(p=>Math.hypot(p.x-m.px,p.y-m.py)<1));
    ok(men.length>0&&!off.length,h.name+': each of its '+men.length+' standing guards (its hall\'s pair, its estates\') stands at one of WatchPosts.stands ('+S.length+')');
    ok(GF.of(h).every(f=>men.every(m=>Math.hypot(m.px-f.x,m.py-f.y)>=F.clear)),'and none of its givers within '+F.clear+' px of one')}else info('no unwalled holding with a watch: not tried')}
  // ---- a lord's job, done: told to the steward of his realm's nearest holding where he stands, walked to from its board
  {const l=t.W.lords.find(x=>!x.dead&&!x.gone&&!t.hostileTo(x.fac)&&t.fiefsOf(x.fac).some(h=>h.lots&&GF.of(h).length));let job=null;
   for(let k=0;l&&k<40&&!job;k++){const j=t.lordJob(l);if(j&&j.type!=='message'&&!t.Quest.as(j).handsOver&&t.Quest.as(j).state==='available')job=j}
   if(job&&t.acceptQuest(job)){job.done=true;const J=t.Quest.as(job),gl=J.goal(),h=gl&&gl.giver&&t.townBy(gl.giver.split(':')[0]),f=h&&GF.find(h,gl.giver);
    ok(J.lord&&f&&t.QuestTalk.to(J,h).key===gl.giver&&Math.hypot(gl.x-f.x,gl.y-f.y)<1,'a lord\'s job done ('+job.title+'): it points to '+(gl&&gl.name)+' where they stand');
    t.heroAtGate(h);t.enterTown(h);t.act('tab','jobs');const row=qa('#panel .qw-ready').find(r=>r.textContent.includes(job.title)),go=row&&row.querySelector('[data-act="gv-go"]');
    ok(go&&go.textContent==='Go to '+f.g.name&&!row.querySelector('[data-act="qtalk-talk"]'),'its board: "Go to '+f.g.name+'", no talk from the board');
    const at=[P.x,P.y];go.click();ok(!G.town&&G.mode==='world'&&P.x===at[0]&&P.y===at[1]&&(G.chase===f||t.DialogueBox.shown()),'Go to: out on the map where you stood, walking to them');
    Kit.frames(3000,.05,null,()=>t.DialogueBox.shown());const r1=q('#panel [data-act="qtalk-hand"]'),g0=P.gold;
    ok(t.DialogueBox.shown()&&q('.talk-head h2')?.textContent===f.g.name&&!!r1&&Math.hypot(P.x-f.x,P.y-f.y)<=t.chaseReach(f)+TILE,'met beside them ('+Math.round(Math.hypot(P.x-f.x,P.y-f.y))+' px): your report in their talk');
    r1&&r1.click();ok(!P.quests.includes(job)&&P.gold>g0&&!q('#panel [data-act="qtalk-hand"]')&&!t.questMapMarks().some(m=>m.title.includes(job.title)),'reported once: paid '+(P.gold-g0)+' gold, the quest and its mark gone');
    t.QuestReward.close?.();t.act('gvt-leave')}else info('no lord with a job to try: not tried')}
  // ---- its captain slain or driven off: his work told to whoever keeps its hall, walked to as any
  {Kit.world({town:null});const h=towns.find(x=>!t.hostileTo(x.owner)&&!t.besieged(x)&&t.Givers.of(x).some(g=>g.role==='captain')&&t.Givers.of(x).length>1),cap=h&&t.Givers.of(h).find(g=>g.role==='captain');let job=null;
   for(let k=0;h&&k<12&&!job;k++)for(const ty of t.GIVERS.captain.jobs){const j=!job&&ty!=='troops'&&t.makeQuest(ty,h,null,cap);if(j&&t.Quest.as(j).state==='available')job=j}
   if(job){t.jobsAt(h).push(job);t.heroAtGate(h);t.acceptQuest(job);job.done=true;const J=t.Quest.as(job),had=h.gp;
    ok(J.goal().giver===cap.key&&t.QuestTalk.to(J,h).key===cap.key,h.name+': a captain\'s job done points to the captain');
    try{h.gp={...(had||{}),captain:G.day+5};const gl=J.goal(),to=t.QuestTalk.to(J,h),f=GF.find(h,to.key);
     ok(GF.away(h,cap)&&!GF.of(h).some(x=>x.g.role==='captain')&&to.role!=='captain'&&gl.giver===to.key&&f&&Math.hypot(gl.x-f.x,gl.y-f.y)<1,'the captain driven off: not on the map, his work told to '+to.name+', the '+to.n+', where they stand');
     t.enterTown(h);t.act('tab','jobs');const row=qa('#panel .qw-ready').find(r=>r.textContent.includes(job.title));
     ok(row&&row.querySelector('[data-act="gv-go"]')?.textContent==='Go to '+to.name&&!row.querySelector('[data-act="qtalk-talk"]'),'its board: "Go to '+to.name+'", no talk with a captain who is not there')}
    finally{if(had)h.gp=had;else delete h.gp;P.quests=P.quests.filter(x=>x!==job);Kit.world({town:null})}}else info('no captain\'s job to try: not tried')}
  // ---- a giver inside a ring's walls is walked to with any band (the owner, 2026-12-25: you and your chosen men walk in while
  // the rest camp at the gate): the band camps at its gate as you step in, and you come to them; no gate page, no window
  {const h=towns.find(x=>t.TownWall.of(x)&&x.owner!=='player'&&!t.foeAt(x)&&!t.closedNow(x)&&t.Gates.admits(x).ok&&GF.of(x).some(f=>ringOf(f)===x)),rg=h&&t.TownWall.of(h);
   const free=gi=>{const x0=gi%MW,y0=(gi-x0)/MW;return [[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[x0+a,y0+b]).find(([x,y])=>!R.ringAt(x,y)&&!t.TownWall.at(x,y)&&t.passable(t.tAt(x,y))&&R.ringAt(2*x0-x,2*y0-y)===h)},gi=rg&&rg.gates.find(free);
   if(gi!=null){const gx=gi%MW,gy=(gi-gx)/MW,out=free(gi),o=[(out[0]+.5)*TILE,(out[1]+.5)*TILE],f=GF.of(h).find(x=>ringOf(x)===h),cap=f.g;
    const outside=()=>{Kit.world({town:null,lastTown:null,gate:null,retinue:null,ringIn:null,ringOut:null});R.strike(true);t.GateFile.list=[];t.DialogueBox.shown()&&t.act('gvt-leave');Kit.world();Kit.goTo(o[0],o[1]);Kit.frames(2)};
    let job=null;for(let k=0;k<12&&!job;k++)for(const ty of t.GIVERS[cap.role].jobs){const j=!job&&ty!=='message'&&t.makeQuest(ty,h,null,cap);if(j&&t.Quest.as(j).state==='available'&&!t.Quest.as(j).handsOver)job=j}
    band(3);outside();ok(GF.find(h,cap.key)===f,h.name+', a band of 3: '+cap.name+' inside its ring is walked to');
    band(12);P.retinue=R.now();outside();
    if(job){t.jobsAt(h).push(job);t.acceptQuest(job);job.done=true;const gl=t.Quest.as(job).goal();ok(R.waits(h)>0&&gl&&gl.giver===cap.key&&Math.hypot(gl.x-f.x,gl.y-f.y)<1,'a band of 12 (7 must wait): '+cap.name+'\'s work done still points to them where they stand, inside the ring');
     t.enterTown(h);t.act('tab','jobs');const row=qa('#panel .qw-ready').find(r=>r.textContent.includes(job.title));ok(row&&row.querySelector('[data-act="gv-go"]')&&!row.querySelector('[data-act="qtalk-talk"]'),'its board: "Go to", no report from the board');
     P.quests=P.quests.filter(x=>x!==job);t.jobsAt(h).splice(t.jobsAt(h).indexOf(job),1)}else info('no job of '+cap.name+'\'s to try')
    // (tapped from outside, the choice made: in by the gate, the band camped there, and on to them)
    outside();t.approach(f);let gate=0,town=0;Kit.frames(4000,.05,null,()=>{if(G.mode==='gate')gate++;if(G.town)town++;return t.DialogueBox.shown()||G.mode!=='world'});
    ok(!gate&&!town&&t.DialogueBox.shown()&&q('.talk-head h2')?.textContent===cap.name&&ringOf(P)===h&&Math.hypot(P.x-f.x,P.y-f.y)<=t.chaseReach(f)+TILE,'walking to '+cap.name+' with the band: no gate page, no window; met beside them inside the ring ('+Math.round(Math.hypot(P.x-f.x,P.y-f.y))+' px)');
    ok(R.at(h)&&!R.within(h,...tileOf(P.gateCamp))&&t.MarchArmy.of(P).units.length===6,'your band camped at its gate, five with you');t.act('gvt-leave');
    // (no choice made yet: asked once at the gate; Enter, and you walk on to them)
    P.retinue=null;P.comps={brann:{}};t.partyRoster(P).add('hum_foot',0);outside();
    if(R.asks(h)){t.approach(f);Kit.frames(4000,.05,null,()=>G.mode!=='world');ok(G.mode==='gate'&&ringOf(P)!==h&&!!q('#panel [data-act="rt-go"]'),'no choice made yet: asked at the gate on the way to '+cap.name);
     t.act('rt-go');ok(G.mode==='world'&&G.chase===f&&!G.town,'Enter: on your way to them again');let again=0;Kit.frames(4000,.05,null,()=>{if(G.mode==='gate')again++;return t.DialogueBox.shown()||G.mode!=='world'});
     ok(!again&&t.DialogueBox.shown()&&q('.talk-head h2')?.textContent===cap.name,'not asked again: met beside them');t.act('gvt-leave')}else info('no choice to make with this band: not tried');
    P.comps={};
    // ---- set down inside a ring (out of your lodgings, freed): in it, not put back where you last stood outside one
    band(12);Kit.world({town:null,lastTown:null,gate:null,retinue:null,ringIn:null,ringOut:null});R.strike(true);const far=[o[0]+40*TILE,o[1]];G.ringOut=far.slice();t.heroAtGate(h);
    if(ringOf(P)===h){const at=[P.x,P.y];ok(!R.halt()&&P.x===at[0]&&P.y===at[1]&&G.mode==='world'&&G.ringIn===h,'set down inside its ring with the band: you stay where you were put, no gate opens');
     ok(R.at(h)&&GF.find(h,cap.key)===f,'your band camped at its gate, and from inside '+cap.name+' is walked to')}else info(h.name+'\'s gate spot is outside its ring: not tried');R.strike(true)}
   else info('no ringed holding that lets you in with givers inside: not tried')}
 }finally{t.GATES.on=keep.g;t.TOWN_WALL.on=keep.tw;P.retinue=null}
});
