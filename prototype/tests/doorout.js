'use strict';
// Out of the door (battle/worldbattle.js DoorOut; the owner, 2026-12-04: "for a surprised attack on player when searching, scouting,
// it should be on the world map and the unit should come out from building, caves, etc."): your scouts seen at a cave, its fight on
// the map, not inside (a cave's, by caveFight's out: nobody scouts one any more, battle/delve.js), its beasts held unseen at its mouth and out one after another; the fight not over while one waits, the
// next at once with none fighting; withdrawn with some still at the door, they are back unhurt; a ruin's guardians on your heels as you
// left it (Ruins#comeOut); a tunnel lair's people, under the ground, out of its mouth awake; off, formed up at the start.
Kit.suite(({ok})=>{
 const t=T,G=t.G,P=t.P,W=t.W,X=t.DOOR_OUT,sm0=t.SEAMLESS.on,in0=t.INTERIOR.on,rnd=Math.random;
 const end=()=>{if(t.B&&!t.B.over){t.B.over=true;t.B.endT=0}if(t.B)t.finishBattle();Kit.done({cont:true,world:true})};
 try{
  t.SEAMLESS.on=true;t.INTERIOR.on=true;Kit.begin('soldier',5);Kit.clear();Kit.world();{const r=t.partyRoster(P);r.add('archer',8)}
  const foes=()=>t.B.units.filter(u=>u.team===1),out=()=>foes().filter(u=>!u.waiting);
  // ---- a cave's, come out at you
  {const c=W.sites.find(s=>s instanceof t.Cave&&!(s instanceof t.Tomb)&&!s.within&&!s.cleared);Kit.world({encCool:0});Kit.goTo(c.x,c.y+24);Kit.world();
   c.id='wolf';c.lead=false;t.caveFight(c,null,null,true);const b=t.B,d=b&&b.doorOut,e=G.enc;
   ok(b&&b.world&&!b.inside&&e.door&&e.door.x===c.x&&e.door.y===c.y,'out of a cave at you: its fight on the map at once, not inside, from its mouth');
   ok(d&&d.men.length===foes().length&&foes().every(u=>u.waiting&&u.left&&u.hp===0&&u.x===d.at.x&&u.y===d.at.y),'its '+foes().length+' beasts held unseen at the mouth');
   const n=foes().length,f=b.world.field(c);ok(Math.hypot(d.at.x-f.x,d.at.y-f.y)<=60,'the door the cave’s mouth on the field');
   const at=new Map();for(let i=0;i<Math.round((X.first+X.gap*1.5)/.05);i++){t.updateBattle(.05);for(const u of out())if(!at.has(u))at.set(u,Math.hypot(u.x-d.at.x,u.y-d.at.y))}
   ok(out().length>=2&&out().length<n&&[...at.values()].every(r=>r<12),'out of it one after another ('+out().length+' of '+n+' after '+b.t.toFixed(1)+' s), each at its mouth (within '+Math.max(...at.values()).toFixed(1)+' px)');
   for(const u of out())u.hp=0;t.updateBattle(.05);
   ok(!b.over&&out().some(u=>u.hp>0),'none of them fighting but some still at the mouth: not over, the next out at once');
   const held=d.men.slice(),hp=held.map(u=>u.hpLeft);ok(held.length>0,'(some still held: '+held.length+')');
   t.retreatNow();t.finishBattle();
   ok(held.every((u,i)=>u.hp===hp[i]&&!u.waiting&&!u.left),'withdrawn with '+held.length+' still at the mouth: they are back unhurt, not counted slain');
   Kit.done({cont:true,world:true})}
  // ---- a ruin: its guardians woken as you search
  {const ru=W.sites.find(s=>s instanceof t.Ruins&&!s.looted);if(ru){Kit.world({encCool:0});Kit.goTo(ru.x,ru.y+24);Kit.world();const m=ru.comeOut(ru.guardRoll()),e=t.doorOutOf(ru);ok(W.monsters.includes(m)&&m.ruin===ru.name&&m.cool>0&&Math.hypot(m.x-e.x,m.y-e.y)<1,'a ruin’s guardians on your heels as you left: out of its door onto the map, a moment behind you');
    m.cool=0;m.meet();const b=t.B;ok(b&&b.world&&!b.inside&&G.enc.ref===m&&!G.enc.sealed,'met there: a fight on the map as any beasts’');W.monsters=W.monsters.filter(x=>x!==m);end()}}
  // ---- a tunnel lair: those under the ground out of its mouth, awake
  {const h=W.sites.find(s=>s instanceof t.Hideout&&!(s instanceof t.GoblinCamp)&&s.tunnel&&!s.within&&!s.cleared);if(h){Kit.world({encCool:0});Kit.goTo(h.x,h.y+24);Kit.world();h.alarm();const b=t.B,d=b&&b.doorOut;
    ok(b&&b.world&&!b.inside&&d&&foes().filter(u=>u.resident).every(u=>d.men.includes(u)!==(u.resident.role==='watch')),'a bandit lair, your scouts seen: its watch out where it stands, its people under the ground held at its mouth ('+(d?d.men.length:0)+')');
    for(let i=0;i<Math.round((X.first+X.gap*(foes().length+2))/.05)&&!b.over;i++)t.updateBattle(.05);
    ok(foes().filter(u=>u.resident&&u.hp>0).every(u=>u.residentAwake&&!u.residentHidden),'out of it awake');end()}}
  // ---- off: formed up at the start, as any fight on the map
  {X.on=false;try{const c=W.sites.find(s=>s instanceof t.Cave&&!(s instanceof t.Tomb)&&!s.within&&!s.cleared);Kit.world({encCool:0});Kit.goTo(c.x,c.y+24);Kit.world();t.caveFight(c,null,null,true);
    ok(t.B&&t.B.world&&!t.B.doorOut&&foes().every(u=>!u.waiting&&u.hp>0),'DOOR_OUT off: on the map, formed up at the start');end()}finally{X.on=true}}
 }finally{Math.random=rnd;t.SEAMLESS.on=sm0;t.INTERIOR.on=in0;X.on=true}
});
