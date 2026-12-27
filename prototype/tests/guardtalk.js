'use strict';
// The guards met where they stand (world/guardtalk.js GuardFigure, GuardTalk; data/wallwatch.js GUARD_TALK; the owner, 2026-12-21: "Make
// sure that guard or garrison can be interact to attack or help defense somethings"): each man of a holding's watch out in your
// sight is on the map to click; met, he talks; Attack the guards at his post (a man up on a wall alone), his realm hostile, won the fallen
// off the garrison and the holding wanting you; Help defend while his holding has a threat: a band near it (you ride at it, and its
// guards come out beside you), a battle near it with its men in it, a siege (you ride at the besiegers); a crime's fine paid to him.
// Attacked, they are fought on the map where they stand, at once (the owner, 2026-12-22: "Attacking guards or garrison should not
// open a separated battle map"): each guard starts on his post, a man up on a wall down at its foot before you.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W,TW=t.TownWatch,WW=t.WallWatch,GF=t.GuardFigure,GT=t.GuardTalk,X=t.GUARD_TALK,TILE=t.TILE;
 const TWL=t.TOWN_WALL,on0=TWL.on,wb0=t.WORLD_BATTLE.on,sm0=t.SEAMLESS.on;TWL.on=true;try{
 Kit.begin('soldier',3);Kit.clear();Kit.world();t.Router.holdings();G.clock=t.DAY*.4;
 const panel=()=>document.getElementById('panel').innerHTML,world=()=>{G.mode='world';G.modal=false;t.hidePanel();G.enc=null;G.gd=null;G.aid=null},end=()=>{if(t.B)t.BattleSetup.undo();world()},foes=b=>b?b.units.filter(u=>u.team!==0&&u.sourceArmy?.src===G.enc?.ref):[],at=(b,u)=>b.world.world(u);
 const open=t.TOWNS.filter(z=>t.wallOf(z)<=0&&z.lots&&!z.ruined()&&z.owner&&z.owner!=='player'&&(z.gar|0)>=4),walled=t.TOWNS.filter(z=>t.wallOf(z)>0&&z.lots&&z.owner&&z.owner!=='player'&&t.TownWall.of(z));
 ok(open.length&&walled.length,'holdings with guards to meet: '+open.length+' without walls, '+walled.length+' with');
 // (near holding z: its watches stepped as the map steps them, you beside it)
 const near=z=>{Kit.goTo(z.x+12,z.y+30);G.cam={x:P.x-t.VW/2,y:P.y-t.VH/2};TW.of.clear();WW.of.clear();for(let i=0;i<4;i++){TW.step(.1);WW.step(.1)}};
 const pool=open.filter(z=>!t.hostileTo(z.owner)&&z.owner!==P.fac),z=pool.find(z=>z.kind==='town')||pool[0];ok(!!z,'one of them at peace with you: '+(z&&z.name));
 near(z);
 // ---- on the map: every man of its watch out is a world object, a guard of its realm, clicked where he stands
 {const F=GF.all().filter(f=>f.t===z),m=TW.men(z);
  ok(F.length&&F.length===m.filter(m=>!m.hid).length&&F.every(f=>f.mapKind==='guard'&&f.faction===z.owner&&t.objKind(f)==='guard'),'every guard out at '+z.name+' on the map to click, of the '+t.FACS[z.owner].n+' ('+F.length+')');
  const f=F.find(f=>t.yourSight().sees(f.x,f.y,1.3))||F[0],hit=t.pickAt(f.x,f.y-5);
  ok(hit instanceof GF,'a click on one picks a guard ('+(hit&&hit.mapKind)+')');
  ok(GF.fig(f.m,z)===f,'each man his one figure, kept');
  ok(!!f.tip()&&/talk/.test(f.tip()),'the pointer over him: who he is and what a click does')}
 // ---- met: his words, Attack; no Help with no threat
 const F0=GF.all().find(f=>f.t===z&&!f.up());
 t.bandits.length=0;W.fights=[];W.monsters=[];for(const l of W.lords)if(l.state==='siege'&&l.tgt===z.name)l.state='home';
 {world();F0.meet();const h=panel();
  ok(G.mode==='dialog'&&G.gd===F0&&/data-act="gd-attack"/.test(h)&&!/data-act="gd-help"/.test(h),'met, he talks: Attack the guards, no Help with nothing to defend');
  ok(/guard/.test(h)&&/power/.test(h),'how many stand at his post, their power against yours')}
 // ---- a band near it: Help defend rides you at it, and the guards come out beside you
 {world();const band=t.asParty({kind:'bandits',troops:Array(6).fill('militia'),x:z.x+X.threat.foe*TILE*.5,y:z.y,t:0,a:0,idle:true,cool:9,n:6});t.bandits.push(band);
  const T0=GT.threat(z);ok(T0&&T0.k==='foe'&&T0.o===band,'a band '+X.threat.foe*.5+' tiles off: '+z.name+'\'s threat');
  F0.meet();ok(/data-act="gd-help"/.test(panel()),'his Help defend');
  const g0=z.gar;t.act('gd-help');ok(G.aid&&G.aid.ref===band&&G.chase===band,'you ride at it ('+(G.chase===band?'chasing it':'not chasing')+'), its guards ready');
  world();G.aid={t:z,ref:band};t.startEncounter({kind:'party',ref:band,n:6,list:band.troops.slice(),band:'bandits',mine:true});const al=(G.enc?.allies||[]).find(a=>a.kind==='garrison'&&a.src===z);
  ok(al&&al.troops.length>0&&al.part===al.troops.length&&!G.aid,'met, the guards of '+z.name+' fight beside you ('+(al?al.troops.length:0)+' of its garrison of '+g0+'), their fallen its own');
  world();G.aid={t:z,ref:band};const other=t.asParty({kind:'bandits',troops:['militia'],x:P.x,y:P.y,n:1});t.startEncounter({kind:'party',ref:other,n:1,list:['militia'],band:'bandits',mine:true});
  ok(!(G.enc?.allies||[]).some(a=>a.src===z)&&!G.aid,'any other fight first: they stay home');
  world();t.bandits.length=0}
 // ---- a siege: Help rides you at the besiegers
 {const l=W.lords.find(l=>!l.dead&&l.fac!==z.owner&&l.fac!==P.fac);if(l){const s0=l.state,g0=l.tgt;try{l.state='siege';l.tgt=z.name;const T1=GT.threat(z);
   ok(T1&&T1.k==='siege'&&T1.o===l,'a siege of '+z.name+' by '+t.lordName(l)+': its threat');world();F0.meet();ok(/Ride against the besiegers/.test(panel()),'his Help: ride against the besiegers')}finally{l.state=s0;l.tgt=g0;world()}}else info('no lord to lay a siege')}
 // ---- a crime: his fine paid to him
 {world();z.crime={until:G.day+5,fine:40};P.gold=100;F0.meet();ok(/data-act="gd-pay"/.test(panel()),'wanted there: Pay the fine');t.act('gd-pay');ok(!z.crime&&P.gold===60,'paid, the matter closed')}
 // (from here the fights on the map, begun at once, as the game has them: WORLD_BATTLE, SEAMLESS)
 t.WORLD_BATTLE.on=true;t.SEAMLESS.on=true;
 // ---- up on a wall: he calls down; attacked, he is fought alone (the owner: "it's the same as 1 unit")
 {const w=walled.find(w=>{near(w);return GF.all().some(f=>f.t===w&&f.up()&&!f.m.deck)});if(w){const f=GF.all().find(f=>f.t===w&&f.up()&&!f.m.deck);world();f.meet();
   const h=panel();t.act('gd-attack');const e=G.enc;
   ok(/He calls down/.test(h)&&/Attack him/.test(h)&&e&&e.kind==='guards'&&e.list.length===1&&e.list[0]===f.m.type&&f.reachRadius()===X.call,'a '+f.m.kind+' up on the walls of '+w.name+' calls down to you from '+X.call+' px; attacked, he is fought alone ('+(e?e.list.join():'none')+')');
   {const b=t.B,u=foes(b)[0],q=u&&at(b,u),d=q?Math.hypot(q.x-P.x,q.y-P.y):-1;ok(!!b&&!!b.world&&G.mode==='battle'&&foes(b).length===1&&d>=0&&d<=X.down+20,'fought on the map, at once, no field of its own: he comes down to the wall\'s foot before you ('+d.toFixed(0)+' px from you, '+X.down+' and what the ground allows; '+(b?b.world?G.mode:'a field of its own':'no fight')+')')}
   end()}else info('no man up on a wall in sight')}
 // ---- up on his lord's house (the owner, 2026-12-27: "garrisoned or guarded like ... balcony or tower top"; world/lorddecks.js): the
 // same, answered from beside the house, fought before it; slain, his place stands empty a while, the garrison's number as it was
 {const w=t.TOWNS.find(w=>w.lots&&!w.ruined()&&w.gar>0&&w.owner&&w.owner!=='player'&&(near(w),GF.all().some(f=>f.t===w&&f.m.deck)));if(w){const f=GF.all().find(f=>f.t===w&&f.m.deck),l=t.WatchPosts.lord(w),k=f.m.key,g0=w.gar;world();
   P.x=t.lotMid(l).x+3;P.y=(l.y+l.n)*t.TILE+20;const far=Math.hypot(f.x-P.x,f.y-P.y);ok(far<=t.worldBattleReach(f),'one up on the '+l.type+' of '+w.name+' ('+Math.round(f.m.up)+' px) answers from beside it ('+Math.round(far)+' px off, '+Math.round(t.worldBattleReach(f))+' at most)');
   f.meet();const h=panel();t.act('gd-attack');const e=G.enc;ok(/He calls down from above/.test(h)&&/Up on the /.test(h)&&e&&e.kind==='guards'&&e.list.length===1&&!!t.B&&!!t.B.world,'calls down; attacked, he comes down and is fought alone, on the map');end()}else info('no man up on a lord\'s house')}
 // ---- Attack: the guards at his post, his realm hostile; won, the fallen off the garrison, the holding remembers
 near(z);{const f=GF.all().find(f=>f.t===z&&!f.up()),L=GT.party(f),Q=GT.posts(f),fac=z.owner;world();f.meet();t.act('gd-attack');const e=G.enc;
  ok(e&&e.kind==='guards'&&e.mine&&e.list.length===L.length&&L.length<=X.most&&e.ref.town===z.name,'Attack: a fight with the '+L.length+' guards at his post ('+L.join(', ')+')');
  ok(t.hostileTo(fac),'the '+t.FACS[fac].n+' turns hostile');
  {const b=t.B,F=foes(b),off=F.map(u=>{const q=at(b,u);return Math.min(...Q.map(p=>Math.hypot(p.x-q.x,p.y-q.y)))});
   ok(!!b&&!!b.world&&G.mode==='battle'&&F.length===L.length&&Q.length===L.length&&off.every(d=>d<=20)&&new Set(F.map(u=>u.post)).size===F.length,'fought on the map, at once, no field of its own: each guard starts where he stood ('+off.map(d=>d.toFixed(0)).join()+' px off their posts; '+(b?b.world?G.mode:'a field of its own':'no fight')+')');
   ok(t.WORLD_BATTLE_KINDS.includes('guards')&&t.seamless(e)&&!b?.world?.made,'no window before it, and none of them made away from his post')}
  const g0=z.gar,line=GT.won(e,e.list.slice(0,2));ok(z.gar===g0-e.ref.men.slice(0,2).filter(m=>!m.hall&&!m.est).length&&t.crimeAt(z)&&/garrison|dead/.test(line),'won: the fallen off its garrison ('+g0+' → '+z.gar+'), and its guards want you: '+line.trim());
  ok(t.foeFac(e)===fac,'their realm the one you fight');end()}
 // ---- a free folk's holding (no realm over it) has guards to attack too (the owner, 2026-12-24: "These guards or garrison should
 //      be able to attacked by player right?"): its folk turn hostile, every realm thinks less of you
 {const free=t.TOWNS.filter(z=>!z.owner&&z.lots&&!z.ruined()&&(z.gar|0)>=1),fz=free.find(z=>{near(z);return GF.all().some(f=>f.t===z&&!f.up())});
  if(fz){const f=GF.all().find(f=>f.t===fz&&!f.up()),h0=t.FIDS.map(g=>t.honorWith(g));world();fz.angry=0;f.meet();const h=panel();
   ok(GT.foes(fz)&&/data-act="gd-attack"/.test(h)&&/free folk turn hostile/.test(h),'the guards of '+fz.name+', no realm\'s: Attack offered, its free folk to turn hostile');
   t.act('gd-attack');const e=G.enc,b=t.B;
   ok(e&&e.kind==='guards'&&!!b&&!!b.world&&t.foeAt(fz)&&t.FIDS.every((g,i)=>t.honorWith(g)<=h0[i])&&t.FIDS.some((g,i)=>t.honorWith(g)<h0[i]),'attacked: fought on the map, '+fz.name+' your foe a while, the realms think less of you');
   end();fz.angry=0}else info('no free holding with a guard out')}
 // ---- the captain of the watch is one of its guards: his talk offers the attack
 {const w=walled.find(w=>!t.hostileTo(w.owner)&&w.owner!==P.fac&&t.GiverFigure.of(w).some(f=>f.g.role==='captain'));
  if(w){near(w);const c=t.GiverFigure.of(w).find(f=>f.g.role==='captain');world();Kit.goTo(c.x+8,c.y+14);c.meet();const h=panel();
   ok(/data-act="gvt-attack"/.test(h),'the captain of the watch of '+w.name+': Attack in his talk');
   t.act('gvt-attack');const e=G.enc;ok(e&&e.kind==='guards'&&e.ref.town===w.name&&t.hostileTo(w.owner),'attacked: a fight with the guards about him, his realm hostile');end()}else info('no captain of the watch out')}
 ok(!ERR.length,'no runtime errors');
 }finally{TWL.on=on0;t.WORLD_BATTLE.on=wb0;t.SEAMLESS.on=sm0}
});
