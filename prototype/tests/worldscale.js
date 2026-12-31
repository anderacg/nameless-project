'use strict';
// World scale (data/world.js): the named distances, the one movement lever (moveStep) and the caps per size of map hold the base
// numbers exactly; every cap and site count reads the table (MAP_DENS, which grew them from the map's area, is gone); and none of
// the moved numbers is left written out in the files that now read the table. Phase 1 (doc/WORLD_DESIGN.md §10.2, D9, D25): a
// realistic pace: the day 180 s at a world pace of .4 (so every timer counted per game day lasts as it did), the
// lever at .68 (a band on foot some 9 px a second on open ground, 25 km a day), the grace after a fight 1.47 times as long (the
// gap you open in it as before), the AI on the same lever, and the walk cycles by the distance walked.
// Since then campaign travel goes at twice that (WORLD_SCALE.travel, moveStep's third argument); a world battle keeps the base.
// (2026-10-31, the owner: "drop campaign speed about 20%": 1.6 times the base)
// (2026-11-14, the owner: "reduce world moving speed for all": 1.28 times the base)
window.RUN=()=>{const o=[],ok=(c,m)=>o.push((c?'PASS ':'FAIL ')+m);
try{
 const t=T,get=u=>{const x=new XMLHttpRequest();x.open('GET',u,false);x.send();return x.responseText};
 const S=t.WORLD_SCALE,D=t.DENSITY;
 // ---- the table: every moved number, at today's value
 const want={move:1.11,travel:1.28,sight:{lord:90,band:95,monster:70,caravan:80,refugee:70},
  ai:{graceGap:24,grace:1.47,dread:70,bandCamp:220,refugeAt:24,refugeLane:24,lairHunt:140,lairLeash:60,mythicRoam:[120,90],mythicScorch:200,gameLeash:50,herdLeash:24,penLeash:99,
   compFoes:90,compFlee:70,compBeat:[80,60],compTake:60,compDraft:120,folkNear:520,folkForget:120,folkBandit:70,folkFear:90,slipAway:40},
  spawn:{bandit:[220,260],monster:[180,240],monsterHold:352,mythic:200,rare:1.2,rareK:2,critter:[120,200],critterHold:56,away:120,rim:3},
  econ:{caravanNear:10,caravanFar:90,caravanCost:150,refuge:70,resRange:10,homeRange:24},
  law:{repNear:15,eventNear:15,siegeOutrage:20},land:{shelter:48,healNear:80,estateGuard:7,friendly:50,pacify:35},war:{front:60,raidLeash:80,siegeLeash:80},battle:{elfR:10,bridge:2}};
 // (spawn.monsterHold 352, was 256, 2026-11-14: the owner, "Caves, monster lair should be more far away as well": beasts' homes 22 tiles from
 //  every holding, were 16)
 ok(JSON.stringify(S)===JSON.stringify(want),'WORLD_SCALE holds every moved distance at today\'s value, the lever the lab\'s walk (1.11, the owner, 2026-11-15), the grace Phase 1\'s, campaign travel 1.28 times the base (twice at 696de87; 20% less, the owner, 2026-10-31; 20% less again, 2026-11-14) ('+Object.keys(S).join(', ')+')');
 const classic={bandits:30,camps:12,monsterStart:48,monsterCap:60,critterStart:96,critterCap:120,caravans:72,refugees:42,ships:30,sites:{cave:30,hideout:24,ruins:21,shrine:18,goblins:12,crypt:14},daily:{bandits:1,monsters:3,critters:3}};
 ok(JSON.stringify(D.classic)===JSON.stringify(classic)&&t.density()===D.classic,'DENSITY.classic holds today\'s caps, and it is the one in use (the classic world: the classic seed)');
 // ---- every cap reads the table; the site kinds scattered at random are the table's, and none keeps a count of its own
 const C=D.classic,K=Object.keys(t.SITE_TYPES);
 ok(t.CARAVAN_CAP===C.caravans&&t.REFUGEE_CAP===C.refugees&&t.CRITTER_CAP===C.critterCap&&t.CRITTER_START===C.critterStart,'caravan, refugee and critter caps read the table');
 ok(C.bandits===t.BANDITS&&C.monsterCap===t.MONSTER_CAP&&C.monsterStart===t.MONSTER_START&&C.ships===t.SHIP_CAP&&t.density(t.WM).camps===t.CAMP_SPOTS.length,'bandits, monsters and ships read the table, and the world\'s camps are the map\'s spots ('+t.CAMP_SPOTS.length+')');
 // ---- a bigger world (DENSITY.grow): the base numbers x (its land / the base's)^pow, caravans and refugees by its holdings,
 // ships by its ports; the bands at a pow of .8; the hideouts by the wild land (a world not in: the base's, tests/hideouts.js);
 // caves, ruins and shrines at .35 (the owner's "ok 1.5" on the classic seed); the travellers by the road (a great road's tile
 // 1, a track's grow.track, an estate's track none: road and track, a and b tiles); the classic seed grown as any world; the land
 // and the road counted once, off every list
 {const g=D.grow,by=JSON.stringify(g.by),seq=(a,n)=>Array.from({length:n},(_,k)=>a+k),fake=(land,hold,cl,a,b)=>{const k=new Uint8Array(land+900).fill(t.T_OPEN);k.fill(t.T_WATER,land,land+600);k.fill(t.T_FORD,land+600);
    return{kind:k,settings:{holdings:hold},classic:!!cl,roads:[{kind:'road',path:seq(0,a|0)},{kind:'track',path:seq(0,(a|0)+(b|0))},{kind:'track',est:'x',path:seq(1e6,500)}]}};
  const J=JSON.stringify,today=fake(g.land,g.holdings,false,g.roads/2,g.roads),big=fake(g.land*4,g.holdings*2,false,g.roads,g.roads*2),d4=t.density(big);
  {const L=t.worldLand(t.WM),N=t.density(t.WM);
   ok(N.monsterStart===Math.round(C.monsterStart*L/g.land)&&N.monsterStart>C.monsterStart,
    'the classic seed grows as any world: '+L+' tiles of land, '+(L/g.land).toFixed(2)+' times the base: '+N.bandits+' bands, '+N.monsterStart+' / '+N.monsterCap+' beasts, '+N.critterStart+' / '+N.critterCap+' game')
   // (the owner's play-test, 2026-10-22: caves, ruins and shrines "ok 1.5" on the classic seed; the camps where people live by kind,
   // each its count x the land's growth^.5, one at least (data/encampments.js; the owner, 2026-11-14: "i dont want it to be too
   // crowded", near the 21 travellers' camps it had)
   const x=k=>N.sites[k]/C.sites[k],ks=['cave','ruins','shrine'],E=t.ENCAMP_KINDS.map((K,i)=>t.Encampment.count(i,t.WM)),nE=E.reduce((a,b)=>a+b,0);
   ok(ks.every(k=>x(k)>=1.4&&x(k)<=1.6)&&E.every((n,i)=>n===Math.max(1,Math.round(t.ENCAMP_KINDS[i].count*Math.sqrt(L/g.land))))&&nE>=t.ENCAMP_KINDS.length&&nE<=30,'on the classic seed caves, ruins and shrines about 1.5 times the base ('+ks.map(k=>N.sites[k]+' '+k+', '+x(k).toFixed(2)).join('; ')+'), '+nE+' camps where people live ('+E.join(', ')+')')}
  ok(J(t.density(today))===J(C)&&t.worldLand(today)===g.land&&t.worldRoads(today)===g.roads&&!Object.keys(today).includes('_land')&&!J(today).includes('_dens')&&!J(today).includes('_roads'),'a world with today\'s land, holdings and road holds today\'s numbers (water and fords not land; the counts kept off its keys)');
  {const z=t.density(fake(g.land,g.holdings,false,0,0));
   ok(t.worldRoads(fake(10,1,false,100,40))===100+40*g.track&&z.sites.cave===C.sites.cave,'the road: a great road\'s tiles 1 each, a track\'s '+g.track+', a tile on both once (the greater), an estate\'s track none; no road, the rest as the land')}
  ok(d4.bandits===Math.round(30*Math.pow(4,.8))&&d4.daily.bandits===Math.round(Math.pow(4,.8))&&d4.camps===48&&d4.monsterStart===192&&d4.monsterCap===240&&d4.critterStart===384&&d4.critterCap===480&&d4.sites.cave===Math.round(30*Math.pow(4,.35))&&d4.sites.shrine===Math.round(18*Math.pow(4,.35))&&d4.sites.hideout===24&&t.ENCAMP_KINDS.every((K,i)=>t.Encampment.count(i,big)===Math.max(1,Math.round(K.count*2)))&&d4.daily.monsters===12&&d4.daily.critters===12,
   'four times the land: four times the camps, beasts, game and the tries a day to bring them back; the bands and their tries 4^.8 times, the hideouts as the base (their wild land a world in\'s); caves, ruins and shrines 4^.35; the camps where people live 4^.5, twice ('+d4.monsterStart+' / '+d4.monsterCap+' beasts, '+d4.critterStart+' / '+d4.critterCap+' game, '+d4.bandits+' bands, '+d4.sites.hideout+' hideouts, '+d4.sites.cave+' caves, '+t.ENCAMP_KINDS.reduce((n,K,i)=>n+t.Encampment.count(i,big),0)+' camps where people live)');
  ok(d4.caravans===144&&d4.refugees===84&&d4.ships===30&&t.density(big)===d4,'twice the holdings: twice the caravans and refugees; the ships by the ports of the world in (another\'s: today\'s); kept on the map');
  try{g.by.monsterCap=['land',1.1];const a=t.density(fake(g.land,g.holdings)).monsterCap,b=t.density(fake(g.land*4,g.holdings)).monsterCap;
   ok(a===60&&b===Math.round(60*Math.pow(4,1.1)),'a pow above 1 makes a bigger world busier (cap '+b+' at four times the land, not 240), the base as ever ('+a+')');
   g.by.monsterCap=['land',1];ok(t.density(fake(g.land*4,g.holdings,true)).monsterStart===192,'a classic world grows as any world');
  }finally{g.by=JSON.parse(by)}}
 ok(JSON.stringify(K.filter(k=>!t.SITE_TYPES[k].spots&&!t.SITE_TYPES[k].place&&!t.SITE_TYPES[k].made))===JSON.stringify(Object.keys(C.sites))&&K.every(k=>!('count' in t.SITE_TYPES[k])),'the table counts every kind of site but the bandit camps, the camps where people live (data/encampments.js) and those made in play, and SITE_TYPES keeps no counts');
 {const core=get('js/core/core.js'),left=['js/core/core.js','js/world/sites.js','wiki.html','tests/sites.js'].filter(f=>/MAP_DENS|MAP_AREA/.test(get(f)));
  ok(!left.length&&!/BANDITS|MONSTER_CAP|MONSTER_START/.test(core)&&(0,eval)('typeof MAP_DENS')==='undefined','MAP_DENS is retired: core.js grows no caps and nothing reads it'+(left.length?': '+left.join(', '):''))}
 ok(t.GRACE_GAP===S.ai.graceGap&&t.RES_RANGE===S.econ.resRange&&t.HOME_RANGE===S.econ.homeRange,'the old names (GRACE_GAP, RES_RANGE, HOME_RANGE) read the table');
 // ---- one movement lever: at move 1 a step is exactly pace x d
 const R=t.seeded(5);let same=true;for(let i=0;i<2000;i++){const px=R()*90,d=R()*.2;same=same&&t.moveStep(px,d)===px*d*S.move*S.travel&&t.moveStep(px,d,false)===px*d*S.move}
 ok(S.move===1.11&&S.travel===1.28&&same,'moveStep(pace, d) is exactly pace x d x move x travel on the campaign map, pace x d x move in a world battle (2000 samples)');
 // ---- no moved number left written out (the old expressions are gone; every step goes through moveStep)
 const gone={
  'world/brains.js':['const GRACE_GAP=24','this.sight(90)','this.sight(95)','this.sight(80)','o.y-l.y)<70','26*mul*d','16*d','12*d','.9*d','.75*d','dd<90','[1]<70','rint(-80,80)','rint(-60,60)','*d)'],
  'world/caravans.js':['MAP_DENS','>10&&','<90;','/150'],
  'world/sites.js':['MAP_DENS','count:'],
  'world/monsters.js':['initial?180:240','<64)','<140','70*hide','*d,hunt','>60)','<200)','rint(-120,120)','rint(-90,90)','*d)'],
  'data/critters.js':['MAP_DENS'],
  'world/critters.js':['initial?120:200','<56)','*d;walk','99:24):50','*d,ok'],
  'world/refugees.js':['MAP_DENS','d<70','70*hide','*d)'],
  'world/patrols.js':['/l,40)'],
  'world/folk.js':['FOLK_R','<70)','<90;','*d)'],
  'world/estates.js':['<60)','7*TILE'],
  'world/reputation.js':['15*TILE'],
  'core/spatial.js':['15*TILE'],
  'world/siege.js':['>80)','20*TILE'],
  'world/world.js':['initial?220:260','bd=220','<48)','>80)','<80)','travelMul()*d'],
  'data/economy.js':['RES_RANGE=10','HOME_RANGE=24']};
 const left=[];let reads=0;
 for(const f in gone){const src=get('js/'+f).replace(/^\s*\/\/.*$/gm,'');if(/WORLD_SCALE|moveStep|density\(/.test(src))reads++;for(const s of gone[f])if(src.includes(s))left.push(f+': '+s)}
 ok(!left.length&&reads===Object.keys(gone).length,'the '+Object.keys(gone).length+' files read the table, with none of the moved numbers left in them'+(left.length?': '+left.join('; '):''));
 // (a step is pace * d: none left outside moveStep; critters.js keeps three, a herd's spot round its holding at distance d and the frames of a way that long; monsters.js two, a place to rise at distance d)
 const steps=Object.keys(gone).map(f=>[f,(get('js/'+f).match(/\*d\b/g)||[]).length]).filter(([f,n])=>n!==({'world/critters.js':3,'world/monsters.js':2}[f]||0));
 ok(!steps.length,'no step on the map is written as pace*d outside moveStep'+(steps.length?': '+steps.map(s=>s.join(' ')).join(', '):''));
 // ---- the pace: Phase 1's (D9: a day of 180 s at .4, the lever .68), then the lab's walk (the owner, 2026-11-15: "the lab's walking
 // speed"): the lever 1.11 and a day of 293 s, 117.2 units of the world's time (72 before)
 {const t=T,G=t.G,P=t.P,W=t.W,info=m=>o.push('INFO '+m);
  ok(t.DAY_SECONDS===293&&t.WORLD_PACE===.4&&Math.abs(293/180-S.move/.68)<.01,'a day lasts 293 s at a world pace of .4: '+(t.DAY_SECONDS*t.WORLD_PACE).toFixed(1)+' units of world time a day, longer by as much as the walk is faster (x'+(S.move/.68).toFixed(2)+')');
  t.act('begin','soldier');G.quietEvents=true;G.mode='world';G.modal=false;t.hidePanel();t.setSpeed(1);
  const park=()=>{t.bandits.length=0;W.lords.forEach(l=>{l.x=-9999;l.y=-9999});W.patrols=[];W.monsters=[];W.critters=[];W.caravans=[];W.refugees=[];W.fights=[];W.folk=[];G.encCool=0;G.chase=null};park();
  // every timer counted in the world's time lasts the same share of a day: a day of frames at 8x adds up to a day's units of d
  {let sum=0,f=0;const d0=G.day,c0=G.clock;P.x=-999;P.y=-999;P.tx=null;t.setSpeed(8);
   for(;f<5000;f++){const before=G.clock;t.updateWorld(.05);sum+=.05*G.speed*t.WORLD_PACE;if(G.clock<before)break}
   ok(Math.abs(sum-(t.DAY-c0)/t.DAY*t.DAY_SECONDS*t.WORLD_PACE)<.25,'a day of play runs '+sum.toFixed(1)+' units of world time (the clock from '+(c0/t.DAY).toFixed(2)+' of a day to the next): every per-day timer is unchanged ('+f+' frames at 8x)');t.setSpeed(1)}
  // ---- on screen at 1x (a 16-px tile, 1 tile some 250 m): a band on foot (you and ten levies), an all-mounted band (you on a riding
  // horse, ten knights), on each ground; each exactly its pace x (.4 / .6) x the lever, and near the lab's walk (the doc's targets, §10.2, x 1.63; a wood crossed near the open's pace since the lab's ground: a people
  // with no ground of its own here, a dwarf off his hills; a human is 10% faster on roads and open grass, so 10% over them)
  // (a road's spot on a straight run of great road, seven tiles east and west, a track to a hamlet aside; every spot 200 px clear of the holdings, a hamlet's among them)
  const great=new Set();for(const r of t.WM.roads)if(r.kind==='road'&&!r.est)for(const i of r.path)great.add(i);
  const spot=(tt,cl,k=0)=>{let n=0;for(let ty=12;ty<t.MH-12;ty++)for(let tx=12;tx<t.MW-12;tx++){if(t.tAt(tx,ty)!==tt||t.tAt(tx+1,ty)!==tt||t.climAt((tx+.5)*16,(ty+.5)*16)!==cl||t.climAt((tx+1.5)*16,(ty+.5)*16)!==cl)continue;
    if(tt===t.T_ROAD&&![-2,-1,0,1,2,3,4].every(a=>great.has(ty*t.MW+tx+a)))continue;
    if(t.TOWNS.some(h=>Math.hypot(h.x-(tx+.5)*16,h.y-(ty+.5)*16)<(h.owner?60:200)))continue;if(n++===k)return [(tx+.5)*16,(ty+.5)*16]}return null};
  const grounds={open:spot(t.T_OPEN,'grass'),road:spot(t.T_ROAD,'grass'),forest:spot(t.T_FOREST,'grass'),hills:spot(t.T_HILL,'grass'),swamp:spot(t.T_OPEN,'swamp')};
  // (the pace's formula, exact, a moment after a teleport (a step there first, so the band's ground is the spot's, not the last spot's): with world battles off, the army's position its own step; on, it is its men's
  // middle (march.js menCentre), the teleport's snap in that moment: the march's own pace below, steady, march)
  const speed=([x,y])=>{const wb=t.WORLD_BATTLE.on;t.WORLD_BATTLE.on=false;try{for(let k=0;k<2;k++){P.x=x;P.y=y;P.dir=1;P.tx=x+60;P.ty=y;G.chase=null;if(!k)t.updateWorld(.05)}const x0=P.x,y0=P.y;t.updateWorld(.05);const px=Math.hypot(P.x-x0,P.y-y0)/.05;P.tx=null;return px}finally{t.WORLD_BATTLE.on=wb}};
  // (the march's own pace: your men marching on open ground, 2 s to form and gather speed, then 2 s measured)
  const march=([x,y])=>{P.x=x;P.y=y;P.dir=1;G.chase=null;t.MarchArmy.of(P).sync();P.tx=x+400;P.ty=y;for(let i=0;i<40;i++)t.updateWorld(.05);const x0=P.x,y0=P.y;for(let i=0;i<40;i++)t.updateWorld(.05);const px=Math.hypot(P.x-x0,P.y-y0)/2;P.tx=null;return px};
  P.gear.mount=null;P.sk.ride.lv=0;P.sk.athl.lv=0;P.perks=[];P.comps={};P.wounded={};P.morale=60;P.hp=t.vitals()[0];(0,eval)('BAND=freshBand()');P.bsta=100;// (the pace by ground alone: fresh, not Parched or Tired after the day above, world/supply.js)
  const rows=[],bad=[],kmDay=v=>v*t.DAY_SECONDS/t.TILE*.25,want={foot:{open:[14.5,.05],road:[18.4,.05],forest:[12.6,.05]},horse:{open:[21.7,.08],road:[28.2,.08]}},race0=P.race;
  for(const [who,setup] of [['foot',()=>{P.race='dwarf';P.gear.mount=null;P.troops={hum_levy:10}}],['horse',()=>{P.race='dwarf';P.gear.mount='m_horse';P.troops={hum_knight:10}}],['human foot',()=>{P.race='human';P.gear.mount=null;P.troops={hum_levy:10}}]]){setup();
   // (the road's speed is a column's: By road on there, the owner, 2026-11-01, marchstyles.js TravelStyle; a ring across it gets
   // a share, tests/roadcolumn.js)
   for(const g in grounds){if(!grounds[g])continue;t.setByRoad(g==='road');P.x=grounds[g][0];P.y=grounds[g][1];const v=speed(grounds[g]),tm=(P.x=grounds[g][0],P.y=grounds[g][1],t.travelMul()),today=t.MAP_BASE*tm*.6,now=t.MAP_BASE*tm*t.WORLD_PACE*S.move*S.travel;
    if(Math.abs(v-now)>1e-6||Math.abs(v/today-.4/.6*S.move*S.travel)>1e-6)bad.push(who+' '+g+' '+v.toFixed(2)+' (want '+now.toFixed(2)+')');
    const w=(want[who]||{})[g];if(w&&Math.abs(v/S.travel/w[0]-1)>w[1])bad.push(who+' '+g+' '+(v/S.travel).toFixed(2)+' px/s at the base, off the doc\'s '+w[0]+' by '+Math.round((v/S.travel/w[0]-1)*100)+'%');
    if(who==='human foot'&&g!=='open'&&g!=='road')continue;rows.push(who+' '+g+' '+v.toFixed(1)+' px/s ('+today.toFixed(1)+' before), '+kmDay(v).toFixed(0)+' km a day')}}
  // (the owner, 2026-11-01: the army is where its men are) its men marching keep its pace on open ground
  // (its spot open grass 30 tiles east, 2 either side: the 4 s of its march on that ground alone)
  const runOpen=(()=>{for(let ty=12;ty<t.MH-12;ty++)for(let tx=12;tx<t.MW-44;tx++){let ok=true;for(let b=-2;b<=2&&ok;b++)for(let a=0;a<=30&&ok;a++)if(t.tAt(tx+a,ty+b)!==t.T_OPEN||t.climAt((tx+a+.5)*16,(ty+b+.5)*16)!=='grass')ok=false;
    if(ok&&!t.TOWNS.some(h=>Math.hypot(h.x-(tx+15)*16,h.y-(ty+.5)*16)<15*16+200))return [(tx+.5)*16,(ty+.5)*16]}return grounds.open})();
  if(t.WORLD_BATTLE.on&&runOpen){P.race='dwarf';P.gear.mount=null;P.troops={hum_levy:10};P.x=runOpen[0];P.y=runOpen[1];const want=t.MAP_BASE*t.travelMul()*t.WORLD_PACE*S.move*S.travel,v=march(runOpen);ok(Math.abs(v/want-1)<=.06,'your men marching on open ground keep the pace: '+v.toFixed(2)+' px/s (the formula '+want.toFixed(2)+')')}
  P.gear.mount=null;P.troops={};
  info('on screen at 1x: '+rows.join('; '));
  ok(!bad.length&&rows.length>=12,'every ground, on foot and mounted: its pace x .4/.6 x '+S.move+' x travel exactly, the base near the lab\'s walk (on foot within 5% of 14.5 open, 18.4 road, 12.6 forest; mounted within 8% of 21.7 and 28.2)'+(bad.length?': '+bad.join('; '):''));
  {P.race='dwarf';P.troops={hum_levy:10};P.x=grounds.open[0];P.y=grounds.open[1];const km=kmDay(speed(grounds.open));ok(Math.abs(km/87-1)<.06,'a band on foot covers some 87 km a day on open ground (32 before the lab\'s walk: the walk and the day each 1.63 times longer: '+km.toFixed(1)+' km, '+(km*4).toFixed(0)+' tiles)');P.race=race0}
  // ---- the AI on the same lever: a caravan's step on open ground, a lord's on the march
  {park();const [x,y]=grounds.open,to=t.TOWNS.reduce((a,h)=>Math.hypot(h.x-x,h.y-y)>Math.hypot(a.x-x,a.y-y)?h:a);
   const c=t.asParty({cv:true,fac:to.owner,from:to.name,to:to.name,x,y,goods:{grain:5},guards:3,cool:0,dir:1});W.caravans.push(c);
   P.x=-999;P.y=-999;const d=.02,x0=c.x,y0=c.y;c.brain.think(c,d);const step=Math.hypot(c.x-x0,c.y-y0),wantS=t.CARAVAN_SPD*Math.max(.5,t.speedAt(x0,y0)||1)*d*S.move*S.travel;
   ok(Math.abs(step-wantS)<1e-6,'a caravan steps by the same lever: '+step.toFixed(4)+' px in '+d+' (pace '+t.CARAVAN_SPD+' x '+S.move+' x '+S.travel+')');W.caravans=[]}
  // ---- the grace after a fight: 1.47 times as long in world time: at Phase 1's lever the gap you open in it was what it had been, at the
  // lab's walk 1.63 times that
  {park();P.troops={hum_levy:10};const [x,y]=grounds.open;P.x=x;P.y=y;const tm=t.travelMul();G.encCool=3;let f=0;for(;f<4000&&G.encCool>0;f++){P.x=x;P.y=y;P.tx=null;t.updateWorld(.05)}
   const secs=f*.05,gap=secs*t.MAP_BASE*tm*t.WORLD_PACE*S.move,before=3*t.MAP_BASE*tm;
   ok(Math.abs(gap/before/(S.ai.grace*S.move)-1)<.02&&gap>before,'the grace (G.encCool 3) lasts '+secs.toFixed(1)+' s at 1x: you walk '+gap.toFixed(0)+' px in it ('+before.toFixed(0)+' px in '+(3/.6).toFixed(1)+' s before Phase 1)');P.troops={}}
  // ---- a caravan's wheel by its frame (the walk cycles by distance, R13: render.js)
  {const A=t.CARAVAN_ART,cv=t.caravanSprite('#c74453',0),cv1=t.caravanSprite('#c74453',1),cv2=t.caravanSprite('#c74453',1,1);ok(cv!==cv1&&cv1!==cv2&&cv.width===64,'a caravan\'s ox and drover step by its frame ('+A.steps+' of them, at the march\'s cadence) and its wheel turns by the way it rolls ('+A.turns+' frames to a spoke, one each '+t.caravanRoll().toFixed(2)+' px)');}
  park()}
}catch(e){o.push('EXC '+e.message+' '+e.stack)}
const d=document.createElement('pre');d.id='OUT';d.textContent=o.concat(ERR.map(e=>'ERR '+e)).join('\n');document.body.appendChild(d)};
