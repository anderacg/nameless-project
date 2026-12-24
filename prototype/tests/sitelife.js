'use strict';
Kit.suite(({ok,info})=>{const t=T,P=t.P,G=t.G,W=t.W,L=t.SiteLife,H=t.IndividualHealth;window.requestAnimationFrame=()=>0;
 Kit.begin('soldier',1);Kit.clear();Kit.world();G.paused=true;t.GUIDE.on=false;
 ok(H.segments(100,100).join()==='1,1,1,1'&&H.segments(200,200).length===8,'individual maximum health controls the number of squares');
 ok(H.segments(30,100).join()==='1,0.2,0,0','damage empties squares with a partially filled last healthy square');
 ok(H.segments(30,30).join()==='1,1'&&H.segments(0,0).length===0,'a short last segment is full at maximum health; invalid health has no segments');
 // A lot of health (the owner, 2026-11-29: "the square are too much"): over UNIT_HEALTH.most squares, one bar, notched by its size.
 {const U=t.UNIT_HEALTH,c=t.ctx,fr=c.fillRect,R=[];c.fillRect=function(...a){R.push(a);return fr.apply(c,a)};
  try{const w=U.row*(U.size+U.gap)-U.gap,e=U.size+2,draw=(hp,max)=>{R.length=0;H.paint(0,0,hp,max);return{sq:R.filter(r=>r[2]===e&&r[3]===e).length,frame:R.filter(r=>r[2]===w+2&&r[3]===U.bar.h+2).length,fill:R.filter(r=>r[2]<=w&&r[3]===U.bar.h).map(r=>r[2]),ticks:R.filter(r=>r[2]===1&&r[3]===U.bar.h-1).length}};
   const bear=draw(460,460),top=draw(U.most*U.per,U.most*U.per),dragon=draw(1500,3000),wyrm=draw(1300,1300),huge=draw(1,10000);
   ok(!H.big(U.most*U.per)&&H.big(U.most*U.per+1)&&bear.sq===19&&!bear.frame&&top.sq===U.most&&!top.frame,'up to '+U.most+' squares ('+U.most*U.per+' HP) health is squares, as before (a bear '+bear.sq+')');
   ok(dragon.sq===0&&dragon.frame===1&&dragon.fill.includes(Math.round(.5*w))&&wyrm.sq===0&&wyrm.frame===1,'more is one bar a row wide, filled by the share left (a dragon at half: '+Math.round(.5*w)+' of '+w+' px), never a block of squares');
   ok(dragon.ticks===5&&wyrm.ticks===2&&huge.ticks===3&&huge.fill.includes(1),'a notch every '+U.bar.tick+' HP says how much it is (a wyrm 2, the dragon 5), past '+U.bar.most+' at its quarters; a last sliver still shows')}
  finally{c.fillRect=fr}}
 t.HPBARS.on=false;ok(!H.wanted({hp:100,max:100})&&H.wanted({hp:60,max:100}),'automatic health hides idle healthy individuals and shows wounds');
 t.HPBARS.on=true;ok(H.wanted({hp:100,max:100})&&!H.wanted({hp:0,max:100})&&!H.wanted({hp:20,max:100,residentHidden:true}),'always shows living visible people without exposing sleepers or dead units');t.HPBARS.on=false;
 const post=W.sites.find(s=>s instanceof t.Outpost&&s.guards>=3&&s.realm),first=L.ensure(post),ids=first.map(p=>p.id).join(),roster=post.guardList().join();
 ok(first.length===post.guards&&post.guardList().length===post.guards,'every outpost defender is one real garrison resident');
 ok(L.ensure(post).map(p=>p.id).join()===ids&&post.guardList().join()===roster,'drawing or reopening an outpost does not reroll its garrison');
 const victim=first[0];victim.hp=0;post.guards--;L.ensure(post);
 ok(!L.fighters(post).includes(victim)&&post.guardList().length===post.guards,'a dead sentry is removed from the real count without instant replacement');
 const wounded=L.fighters(post)[0];wounded.hp=wounded.max*.4;const hp=wounded.hp;post.residents=JSON.parse(JSON.stringify(post.residents));L.forces.delete(post);
 ok(L.ensure(post).find(p=>p.id===wounded.id).hp===hp,'resident wounds and IDs survive a save-shaped JSON round trip');
 post.guards++;L.ensure(post);ok(post.residents.people.some(p=>p.id>Math.max(...first.map(p=>p.id)))&&post.residents.people.find(p=>p.id===victim.id).hp===0,'normal outpost reinforcement creates a new person and preserves the dead identity');
 const camp=W.sites.find(s=>s instanceof t.Encampment&&s.TR.roles.some(([r])=>r==='guard'));
 t.CampFolk.forget(camp);const C=t.CampFolk.make(camp),guard=C.ppl.find(p=>p.role==='guard');guard.resident.hp=0;guard.resident.counted=true;camp.pop--;const id=guard.resident.id;
 t.CampFolk.forget(camp);const C2=t.CampFolk.make(camp),guard2=C2.ppl.find(p=>p.resident.id===id);
 ok(guard2&&guard2.hid&&L.busy(guard2)&&!L.fighters(camp).includes(guard2.resident),'leaving and returning to camp does not resurrect its visible guard');
 ok(C2.ppl.every(p=>p.resident)&&C2.ppl.filter(p=>!p.resident.fighter).every(p=>!L.fighters(camp).includes(p.resident)),'camp routines share persistent people; children and civilians are not silently drafted');
 // (a hideout: its people the most (LAIR_LIFE.hideout), enough for a watch, cooks, raiders and a raid; a bandit camp holds 1-6: tests/lairlife.js)
 const den=W.sites.find(s=>s instanceof t.Hideout&&s.life&&!s.tunnel);den.cleared=false;const a=L.ensure(den),old=G.clock;
 G.clock=t.DAY*.7;L.routines(den,a,.1);
 ok(a.some(p=>p.mode==='watch')&&a.filter(p=>p.role!=='watch').every(p=>p.mode==='sleep'),'a hostile camp has a night watch while its other people sleep');
 G.clock=t.DAY*.2;L.routines(den,a,.1);ok(a.some(p=>p.mode==='cook')&&a.some(p=>p.mode==='train'),'bandit cooks and raiders have daytime routines');
 const sleeping=a.find(p=>p.role==='raider');sleeping.mode='sleep';ok(!L.detects(den,sleeping,{x:sleeping.x,y:sleeping.y}),'sleeping bandits cannot detect intruders through the whole camp');
 const watch=a.find(p=>p.role==='watch');watch.mode='watch';ok(L.detects(den,watch,{x:watch.x+5,y:watch.y})&&!L.detects(den,watch,{x:watch.x+500,y:watch.y}),'detection belongs to each awake individual and has a local range');
 const before=a.filter(p=>p.hp>0).length;L.raid(den);const raid=t.bandits.find(b=>b.residentHome===den.i);
 ok(raid&&raid.residentIds.length===t.SITE_LIFE.raid&&L.fighters(den).length+raid.troops.length===before,'a raid takes actual residents out of camp instead of creating duplicate soldiers');
 const out=raid.residentIds.slice(),dead=a.find(p=>p.id===out[0]);raid.troops=raid.troops.slice(1);L.settleRaid(den,raid);
 ok(a.filter(p=>out.includes(p.id)&&p.hp<=0).length===1,'losses in a raiding party persist in the home camp');
 raid.x=den.x;raid.y=den.y;raid.returnAt=0;L.returnRaid(raid,1,true);
 ok(!t.bandits.includes(raid)&&a.filter(p=>out.includes(p.id)&&p.hp>0).every(p=>!p.away)&&L.fighters(den).length===before-1,'surviving raiders return home; the dead do not');
 const epoch=den.residents.owner;den.back=(den.back||0)+1;const fresh=L.ensure(den);ok(den.residents.owner!==epoch&&fresh.every(p=>p.id>Math.max(...a.map(p=>p.id))),'a respawned camp has a new generation of people, not resurrected old IDs');
 // Fight the camp with its actual residents, at their current routine positions.
 Kit.goTo(den.x+70,den.y+40);G.clock=t.DAY*.7;G.encCool=0;P.troops={hum_foot:2};t.SEAMLESS.on=true;
 const residents=L.fighters(den);L.routines(den,residents,.1);const alive=residents.length,clicked=residents.find(p=>p.role==='watch');new t.ResidentFigure(den,clicked).meet();const b=t.B;
 ok(b?.world&&b.units.filter(u=>u.residentSite===den).length===alive,'a real world battle borrows exactly the camp residents, including its chief');
 ok(b.sides&&t.playerGroups().every(id=>b.groups[id].targetUnitId===b.units.find(u=>u.resident===clicked).id),'clicking a bandit resident starts combat against that exact individual with normal battle ownership');
 const actors=b.units.filter(u=>u.residentSite===den);ok(new Set(actors.map(u=>u.resident.id)).size===actors.length,'no duplicate resident actors are created');
 ok(actors.every(u=>u.residentRoamer||b.groups[u.grp].post)&&actors.some(u=>u.residentHidden),'resident defenders retain their own posts and sleeping state');
 const g=actors.find(u=>u.resident.role==='watch'),sleeper=actors.find(u=>u.resident.role!=='watch'),scale=b.world.scale;
 const e=b.hero;for(const u of b.units.filter(u=>u.team===0)){u.x=g.x+300*scale;u.y=g.y}e.x=g.x+20*scale;e.y=g.y;
 sleeper.x=g.x-20*scale;sleeper.y=g.y;sleeper.residentAwake=false;sleeper.residentHidden=true;sleeper.residentAlarm=null;delete sleeper.wakeAt;
 for(const u of actors){if(u!==g&&u!==sleeper){u.x=g.x-300*scale;u.y=g.y}u.residentAlarm=null}b.t=1;L.battle(.1);
 ok(g.residentAlarm!=null&&!sleeper.residentAwake&&sleeper.wakeAt>1,'a sentry detects locally and a nearby sleeper hears a delayed alarm');
 b.t=sleeper.wakeAt+.1;L.battle(.1);ok(sleeper.residentAwake&&!sleeper.residentHidden,'sleepers wake and become visible after hearing the alarm');
 const h=g.residentHome;ok(!L.local(g,{x:h.x+(t.SITE_LIFE.leash+5)*scale,y:h.y}),'defenders cannot pursue beyond their asset leash');
 g.hp=g.max*.3;sleeper.hp=0;const hurtId=g.resident.id,deadId=sleeper.resident.id;L.finish(b,b.world);
 ok(den.residents.people.find(p=>p.id===hurtId).hp===g.hp&&den.residents.people.find(p=>p.id===deadId).hp===0,'actual combat wounds and deaths write back to the resident records');
 Kit.world();window.eval('B=null');L.active.set(den,L.ensure(den));ok(L.figures().filter(f=>f.site===den).every(f=>f.person.hp>0),'dead camp residents are absent from world interactions');
 // Another band come close to a guard fights the camp's own people on the map: a fight you may join, or leave be.
 const defender=L.fighters(camp)[0];Kit.goTo(camp.x+60,camp.y+50);G.encCool=0;defender.x=camp.x+8;defender.y=camp.y+20;defender.mode='watch';
 const clear=(s,p,r)=>{for(let k=0;k<16;k++){const q={x:p.x+Math.cos(k*Math.PI/8)*r,y:p.y+Math.sin(k*Math.PI/8)*r};if(L.fighters(s).every(o=>Math.hypot(o.x-q.x,o.y-q.y)>t.SITE_LIFE.clash+2))return q}return null};
 const off=clear(camp,defender,t.SITE_LIFE.clash+25),intruder=t.asParty({kind:'bandits',x:off.x,y:off.y,list:['militia','militia'],t:0,a:0,idle:false,cool:0,ld:null});t.bandits.push(intruder);
 ok(L.detects(camp,defender,intruder),'(the band stands in the guard\'s sight)');L.defend(camp);
 ok(!t.B&&!t.W.fights.length&&!G.enc,'a band a guard only sees from afar starts no fight, and no battle of yours (SITE_LIFE.clash '+t.SITE_LIFE.clash+' px)');
 intruder.x=defender.x+12;intruder.y=defender.y;L.defend(camp);const fight=t.W.fights[0],campForce=L.force(camp);
 ok(!t.B&&!G.enc&&fight&&t.sideParties(fight,0)[0]===campForce&&t.sideParties(fight,1)[0]===intruder&&L.fightOf(camp)===fight,'come close, it fights the camp\'s own people on the map: still no battle of yours');
 ok(t.partyBy(campForce.uid)===campForce&&L.forceBy('site'+camp.i)===campForce&&!L.forceBy('site-1'),'the fight finds the camp\'s force by its uid');
 L.defend(camp);ok(t.W.fights.length===1,'a camp in a fight starts no second one');
 {const p=L.fighters(camp).find(p=>!L.under(camp,p)),x=p.x;L.toFight(camp,p,fight,1);ok(p.mode==='fight'&&(p.x!==x||Math.hypot(p.x-fight.x,p.y-fight.y)<30),'its people go up to the fight\'s line')}
 t.fightMeet(fight);ok(Kit.panel().includes('Join them')&&Kit.panel().includes('Watch from afar'),'met, the fight offers a side to join and to watch from afar');t.closeDialog();
 G.fg=fight;t.fightAct('fg-join','0');
 const defence=t.B;ok(defence?.world&&defence.units.some(u=>u.residentSite===camp&&t.battleEnemy(u,defence.units.find(e=>e.team===1))),'joined on the camp\'s side, its real guards fight beside you');
 ok(defence.units.filter(u=>u.residentSite===camp).length===L.fighters(camp).length&&L.inBattle(camp),'defence uses the real guards once, and their routine figures are suppressed');
 t.HPBARS.on=true;defence.paused=true;t.updateHUD(true);t.frame();ok(!t.iconLayout(0).some(i=>defence.groups[i.g].resident),'individual residents do not each add a full army banner over their health squares');
 const sentinel=defence.units.find(u=>u.residentSite===camp);t.Actor.of(sentinel).wound(100000,1,'slash',defence.units.find(u=>u.team===1),false);const population=camp.pop;
 L.finish(defence,defence.world);L.finish(defence,defence.world);ok(camp.pop===population-1&&sentinel.resident.hp===0,'a guard killed defending its camp reduces its real population exactly once');
 Kit.world();window.eval('B=null');L.active.clear();t.bandits.length=0;Kit.goTo(post.x+60,post.y+40);G.encCool=0;const sentries=L.ensure(post);sentries.forEach(p=>p.mode='watch');const realGuard=sentries.find(p=>p.hp>0);realGuard.x=post.x+8;realGuard.y=post.y+18;
 const raider=t.asParty({kind:'bandits',x:realGuard.x+8,y:realGuard.y,list:['militia'],t:0,a:0,idle:false,cool:0,ld:null});t.bandits.push(raider);L.defend(post);const fight2=L.fightOf(post);t.OutpostWatch.step(.1);
 ok(!t.B&&fight2&&t.fightParties(fight2).includes(L.force(post))&&!t.OutpostWatch.of.get(post),'an outpost fights a band come close on the map, its patrol broken off');
 {const n=post.guards,book=post.residents;L.force(post).takeLoss(1);ok(post.guards===n-1&&L.fighters(post).length===n-1&&L.force(post).troops.length===n-1,'a blow in that fight fells one of its real men: its guard one fewer');
  t.routParty(L.force(post),[raider]);const quiet=!L.fightOf(post)&&book.beaten!=null;t.W.fights.length=0;raider.fight=null;L.defend(post);ok(quiet&&!t.W.fights.length,'beaten there, its men who live keep out of the next fight for a while (SITE_LIFE.cower)');delete book.beaten;L.defend(post)}
 G.fg=L.fightOf(post);t.fightAct('fg-join',String(G.fg.sides.findIndex(S=>S.includes(L.force(post).uid))));const defence2=t.B;
 ok(defence2?.world&&defence2.units.filter(u=>u.residentSite===post).length===post.guards&&post.guards>0,'joined, an outpost defends with exactly its current garrison');
 {const men=defence2.units.filter(u=>u.residentSite===post);ok(men.every(u=>u.v===u.resident.id%6),'each of its men in the look he has on the map, by his number (not a new one for the battle)')}
 const sentry=defence2.units.find(u=>u.residentSite===post),count=post.guards;sentry.hp=0;L.finish(defence2,defence2.world);ok(post.guards===count-1&&sentry.resident.hp===0,'outpost casualties in an allied defence update the garrison count');
 t.drawBattle();ok(true,'health overlays render through the actual world battle renderer');
 info('Residents, raids, local alerts, persistent casualties and individual health verified.');
});
