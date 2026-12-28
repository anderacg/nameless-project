'use strict';
// No horse up a stair or a ladder, on a wall or a tower, nor inside (battle/dismount.js Dismount.outside, off, foot; the owner,
// 2026-12-27: "Make sure horse cannot access buildings or structure such as steep stair"): soldiers, lords, companions and your hero
// alike; those who ride into an assault late; a rider at an outpost's ladder; a wall's stair shut to all in any other fight.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W,D=t.Dismount,keep=[t.TOWN_WALL.on,t.FIELD_SIZES.on,t.TERRAIN.on,t.RING_FIGHT.on,t.WORLD_BATTLE.on],B=()=>t.B;
 const rode=L=>L.filter(u=>u.s.mounted),drawn=L=>L.filter(u=>t.unitLook(u).mount),names=L=>L.map(u=>u.type+(u.leader?' (a lord)':'')).join(', ');
 try{
  t.TOWN_WALL.on=t.FIELD_SIZES.on=t.TERRAIN.on=t.RING_FIGHT.on=t.WORLD_BATTLE.on=true;
  Kit.begin('soldier',1);Kit.clear();Kit.world({encCool:0});t.bandits.length=0;W.fights=[];W.monsters=[];t.Router.holdings();
  const done=()=>{if(t.B)t.B.over=true;t.B=null;t.fieldDone();P.siege=null;G.enc=null;Kit.world({encCool:0})};
  const lords=W.lords.filter(l=>!l.dead),riding=lords.filter(l=>t.ST[t.lordUnit(l)]?.mounted);info(riding.length+' of '+lords.length+' lords ride');
  // ---- an assault on walls: your riders, a lord come to its walls, and one who rides in late, all on foot
  const h=t.TOWNS.find(z=>z.owner&&z.owner!=='player'&&z.walled()&&t.wallOf(z)>=2&&t.TownWall.of(z)&&riding.some(l=>l.fac===z.owner));
  if(!h)ok(false,'no walled holding of a riding lord\'s realm');else{
   const L=riding.filter(l=>l.fac===h.owner),inn=L[0],late=L[1]||riding.find(l=>l!==inn);
   for(const l of W.lords)if(l!==inn&&l!==late){l.x=l.y=8;l.troops=l.troops.slice(0,1)}
   {const r=t.partyRoster(P);r.add('hum_knight',4);r.add('hum_foot',8)}
   inn.inside=null;inn.state='rest';inn.troops=['hum_knight','hum_knight','hum_foot'];t.Timed.of(P,'hostile').extend(h.owner,60);
   const g=t.gateSpot(h);Kit.goTo(g.x,g.y+30);inn.x=P.x+50;inn.y=P.y;P.siege={town:h.name,days:9};G.bes=h;G.mode='besiege';t.startAssault(h,'siege');Kit.engage();const b=B();
   ok(b?.works&&b.units.some(u=>u.type==='hum_knight'&&!u.team),'the assault on '+h.name+', your knights in it');
   if(b?.works){const lord=b.units.find(u=>u.leader?.ref===inn);ok(!!lord,'the lord '+inn.name+' come to its walls'+(lord?' ('+lord.type+')':''));
    ok(!rode(b.units).length&&!drawn(b.units).length,'none of '+b.units.length+' rides or is drawn on a horse: '+(names(rode(b.units))||'none'));
    ok(!(b.horses||[]).length,'their horses left outside the fight');
    late.troops=['hum_knight','hum_knight','hum_knight'];late.x=P.x+40;late.y=P.y+40;const n=b.units.length;b.world.join(late,late.fac===h.owner?1:0);const more=b.units.slice(n);
    ok(more.length>=4&&more.some(u=>u.leader?.ref===late)&&!rode(more).length&&!drawn(more).length,'a lord who rides in late, and his '+(more.length-1)+' knights: on foot too ('+(names(rode(more))||'none rides')+')');
    ok(more.every(u=>u.s.spd>0&&!u.s.charge)&&more.every(u=>!t.UNIT_ABILITIES.mount.who(u)),'a man\'s pace, no charge, no horse to mount again')}
   done()}
  // ---- one who rides at an outpost's tower climbs its ladder on foot, his horse left at its foot
  {const s=t.Outposts.all().find(x=>t.FACS[x.realm]&&x.realm!=='player'&&!x.choose&&!x.taking);
   if(!s)ok(false,'no outpost');else{const lv0=s.lv;s.lv=3;s.broken=false;s.guards=t.OUTPOST.guards[3];s.seen=true;P.troops={hum_knight:6};Kit.goTo(s.x+30,s.y+24);G.site=s;G.mode='site';t.showSite();t.act('site-attack');
    G.enc.list=G.enc.list.map((k,i)=>i<4?'elf_hartbow':k);t.startBattle({enemies:G.enc.list,tournament:false});const b=B(),T0=b.terrain,w=(T0.towers||[]).find(x=>x.s===s),up=b.units.filter(u=>/_tower$/.test(u.grp));
    ok(!!w&&up.length>0&&!rode(up).length,'its archers up on it, '+up.map(u=>u.type).join(', ')+': none mounted');
    const k=b.units.find(u=>u.type==='hum_knight'),cs=T0.cs,mid={x:(w.c0+w.c1+1)/2*cs,y:(w.r0+w.r1+1)/2*cs};ok(k.s.mounted,'your knights ride on the ground');
    k.x=mid.x;k.y=mid.y;T0.update();t.OutpostTower.step(b);const on=k.horse&&{c:Math.floor(k.horse.x/cs),r:Math.floor(k.horse.y/cs)},f=t.OutpostTower.foot(w,cs);
    ok(!k.s.mounted&&k.afoot&&!!on&&!(on.c>=w.c0&&on.c<=w.c1&&on.r>=w.r0&&on.r<=w.r1)&&Math.hypot(k.horse.x-f.x,k.horse.y-f.y)<=cs+1,'one come up on its top is on foot, his horse on the ground at the ladder\'s foot');
    s.lv=lv0;done()}}
  // ---- any fight but an assault on that ring: a wall's stairs are shut, to a horse above all
  {const z=t.TOWNS.find(z=>z.walled()&&t.TownWall.of(z)&&t.WallStairs.of(t.TownWall.of(z).plan).flights.length);
   if(!z)info('no wall stair in this world');else{const F=t.WallStairs.of(t.TownWall.of(z).plan).flights[0].box;P.troops={hum_knight:4};Kit.goTo(F.x+F.w/2,F.y+F.h/2+30);t.frame();
    const e=t.asParty({kind:'bandits',troops:['militia','militia','militia'],x:P.x+50,y:P.y,cool:0,n:3});t.bandits.push(e);G.enc={kind:'party',ref:e,list:e.troops.slice(),allies:[],foes:[],mine:true};t.startBattle({enemies:G.enc.list,tournament:false});const b=B(),T0=b?.terrain;
    if(!b?.world)info('no fight on the map there');else{const p=b.world.field({x:F.x+F.w/2,y:F.y+F.h/2}),i=t.tIx(T0,p.x,p.y);ok(T0.built[i]===1&&!T0.route.mounted.cost[i],'a fight by the walls of '+z.name+': its stair is solid, no way up it for a horse')}
    done()}}
 }finally{[t.TOWN_WALL.on,t.FIELD_SIZES.on,t.TERRAIN.on,t.RING_FIGHT.on,t.WORLD_BATTLE.on]=keep}
});
