'use strict';
// A man at a post up high in a fight on the map (battle/highpost.js HighPost; data/wallwatch.js HIGH_POST; the owner, 2026-12-27: "how
// the battle play out if the tower can stand only 1 unit? How can ground unit kill him? Should there be any mechanic for that?"): he
// keeps his place up there; no blade reaches him from the ground, his parapet halves a shot; your men go up to him, one at a time on a
// tower's top, only once no foe stands on the ground ("The unit's battle AI will prioritize the fighting first") or on your word; they
// come down again; no way up and no bow, and he slips away, or he can't be attacked at all.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W,TW=t.TownWatch,WW=t.WallWatch,GF=t.GuardFigure,GT=t.GuardTalk,H=t.HIGH_POST,TILE=t.TILE,TWL=t.TOWN_WALL,on0=TWL.on,wb0=t.WORLD_BATTLE.on,sm0=t.SEAMLESS.on;const hear0=t.GUARD_TALK.hear.on;TWL.on=true;t.GUARD_TALK.hear.on=false;try{/* (he alone: who comes to his help is tests/watchhigh.js) */
 Kit.begin('soldier',3);Kit.clear();Kit.world();t.Router.holdings();G.clock=t.DAY*.4;t.WORLD_BATTLE.on=true;t.SEAMLESS.on=true;
 t.bandits.length=0;W.fights=[];W.monsters=[];
 const world=()=>{G.mode='world';G.modal=false;t.hidePanel();G.enc=null;G.gd=null;G.aid=null},end=()=>{if(t.B)t.BattleSetup.undo();world()};
 const near=z=>{Kit.goTo(z.x+12,z.y+30);G.cam={x:P.x-t.VW/2,y:P.y-t.VH/2};TW.of.clear();WW.of.clear();for(let i=0;i<4;i++){TW.step(.1);WW.step(.1)}};
 const theirs=z=>z.lots&&!z.ruined()&&z.gar>0&&z.owner&&z.owner!=='player',find=(L,p)=>{for(const w of L){near(w);const f=GF.all().find(f=>f.t===w&&f.up()&&p(f));if(f)return f}return null};
 const up=b=>b.units.find(u=>u.perch),step=(s,f)=>{const b=t.B;for(let i=0;i<s*20&&t.B===b&&!b.over;i++){t.updateBattle(.05);if(f&&f(b))return i/20}return -1};
 // (a fight with him, your men troops, begun; hp: his health, kept up so the fight is long enough to look at)
 const fight=(f,troops,hp)=>{world();P.troops=troops;P.wounded&&Object.keys(P.wounded).forEach(k=>delete P.wounded[k]);const e=(GT.fight(f,true),G.enc),b=t.B;if(!b)return null;for(let i=0;i<400&&b.muster?.active;i++)t.updateBattle(.05);if(b.hero){b.hero.max=b.hero.hp=9999}const m=up(b);if(m&&hp)m.max=m.hp=hp;for(const g of Object.values(b.groups))if(g.player)g.charge();return b};// (your men told to attack)
 const deck=find(t.TOWNS.filter(theirs),f=>f.m.deck&&!!t.LotDoors.at(f.t,t.WatchPosts.lord(f.t)));
 ok(!!deck,'a man up on his lord\'s house: '+(deck&&deck.t.name+', '+Math.round(deck.m.z)+' px up'));
 if(deck){
  const l=t.WatchPosts.lord(deck.t),e=t.LotDoors.at(deck.t,l),beside=()=>{P.x=e.x+e.nx*16;P.y=e.y+e.ny*16};
  // ---- his post: his own place, the way up by his house's door
  {const q=GT.posts(deck)[0];ok(q.up===deck.m.z&&q.x===deck.m.x&&q.y===deck.m.y&&q.foot.x===e.x&&q.foot.y===e.y&&!q.way,'his post: where he stands, up by the door of the house, inside')}
  // ---- blades only: up he stays, no blow from the ground; one of yours at a time goes in at the door, is seen by no one on the stairs, fights him up there, he falls, and down again
  {beside();const b=fight(deck,{hum_foot:8},9999),m=b&&up(b);
   ok(!!m&&m.high&&m.z>0&&!b.over,'attacked, he keeps his place ('+(m&&m.z)+' px up in the fight), alone');
   // ---- the fog (the owner, 2026-12-29: "The fog of war should only focus on the same side visibility range not every one"): up there
   // he hides behind nothing, but your side sees him only while one of yours has his place in sight; his own side always
   if(m){const near=t.seenBy(0,m);m.hid=1;const bare=t.seenBy(0,m);m.hid=0;b.world.visible=()=>false;const far=t.seenBy(0,m),own=t.seenBy(m.team,m);delete b.world.visible;
    ok(near&&bare&&!far&&own,'up there he is seen by your side within your men\'s sight, hidden by no cover, and not beyond it; by his own side always')}
   if(m){const x0=m.x,y0=m.y,a=b.units.find(u=>u.team===0&&!u.hero),h0=m.hp;t.Actor.of(m).wound(50,1,'pierce',a,false);ok(m.hp===h0,'a blade on the ground does not reach him');
    t.Actor.of(m).wound(10,1,'pierce',a,true);ok(m.hp<h0&&b.high.cover(m,a)===H.cover&&b.high.cover(a,m)===1,'a shot does, his parapet taking half');m.hp=h0;
    let most=0,hid=false,saw=false;const at=step(40,b=>{const c=b.units.filter(u=>u.climb&&u.high);most=Math.max(most,c.length);if(c.some(u=>u.indoors)){hid=true;saw=saw||c.some(u=>u.indoors&&t.BattleSight.seen(0,u))}return c.some(u=>u.climb.st==='top')});
    ok(at>=0,'one of yours goes in at the door and is up beside him after '+at.toFixed(1)+' s');ok(hid&&!saw,'on the stairs inside he is seen by no one');
    const h1=m.hp;step(6,b=>{most=Math.max(most,b.units.filter(u=>u.climb&&u.high).length);return false});const room=b.high.perches[0].room;
    ok(m.hp<h1,'blade to blade up there: he is hurt ('+(h1-m.hp)+')');ok(most<=room,'no more up at once than his place has room for ('+most+' of '+room+')');ok(m.x===x0&&m.y===y0,'he has not moved from it');
    const c=b.units.find(u=>u.climb?.st==='top');m.max=m.hp=1;const won=step(12,()=>m.hp<=0||m.left);ok(won>=0,'he falls'+(m.left?' (or yields)':''));for(let i=0;i<4&&t.B===b;i++)t.updateBattle(.05);ok(b.over&&b.win,'and with no foe left the fight is won')}
   end()}
  // ---- a foe on the ground first: none climbs while he stands, all go for him
  {beside();const b=fight(deck,{hum_foot:8},9999),m=b&&up(b);if(m){const v=b.units.find(u=>u.team===0&&!u.hero&&u.type==='hum_foot');v.team=m.team;v.grp=m.grp;v.max=v.hp=99999;v.s={...v.s,dmg:0};b.groups[m.grp].units;
    let climbed=false,on=0,n=0;step(12,b=>{climbed=climbed||b.units.some(u=>u.climb);for(const u of b.units)if(u.team===0&&u.hp>0&&u.tgt){n++;if(u.tgt===v)on++}return false});
    ok(!climbed&&n>0&&on===n,'while a foe stands on the ground your men fight him, none climbs nor looks up ('+on+' of '+n+' looks)');v.hp=0;const at=step(40,b=>b.units.some(u=>u.climb&&u.high));ok(at>=0,'he down, one goes up after '+at.toFixed(1)+' s ')}else ok(false,'no fight');end()}
  // ---- told to hold, none goes up; set on him, they do
  {beside();const b=fight(deck,{hum_foot:8},9999),m=b&&up(b);if(m){b.auto=false;for(const g of Object.values(b.groups))if(g.player){g.aiCmd=false;g.hold&&g.hold()}
    const gs=Object.values(b.groups).filter(g=>g.player&&g.units.some(u=>u.type==='hum_foot'));let c=false;step(6,b=>{c=c||b.units.some(u=>u.climb&&!u.hero);return false});ok(!c,'held, your men stay down');
    for(const g of gs)g.attack(m,{run:true,individual:true});const at=step(40,b=>b.units.some(u=>u.climb&&u.high));ok(at>=0,'set on him, one goes up ('+at.toFixed(1)+' s)')}else ok(false,'no fight');end()}
  // ---- bows: he is shot down from below, no one climbs; he shoots back, or drops stones
  {beside();const b=fight(deck,{hum_bow:10}),m=b&&up(b);if(m){const up0=!m.left;m.max=m.hp=150;const shot=step(60,()=>m.hp<=0||m.left);ok(up0&&shot>0&&!b.units.some(u=>u.climb&&u.type==='hum_bow'),'bows below shoot him down in '+shot.toFixed(0)+' s, none of them climbs')}else ok(false,'no fight');end()}
  // ---- no way up and no bow: he slips away, not dead
  {beside();const b=fight(deck,{hum_foot:6},9999),m=b&&up(b);if(m){b.high.perches[0].foot=null;const at=step(20,()=>m.left);ok(at>=H.idle*.6&&m.left,'no one can reach him: he slips away after '+at.toFixed(0)+' s')}else ok(false,'no fight');end()}
 }
 // ---- up on a wall: up by its own stair, seen on the way
 {const f=find(t.TOWNS.filter(z=>theirs(z)&&t.wallOf(z)>0&&t.TownWall.of(z)),f=>!f.m.deck&&!!GT.posts(f)[0].way);
  if(f){const q=GT.posts(f)[0];ok(q.up===f.m.z&&q.way.length>1&&q.way.at(-1)[2]>0&&q.way[0][2]<q.up,'a '+f.m.kind+' on the walls of '+f.t.name+': his place, and the way to it by a stair of '+q.way.length+' points');
   P.x=q.foot.x;P.y=q.foot.y+6;const b=fight(f,{hum_foot:6},9999),m=b&&up(b);if(m){let zs=[];const at=step(60,b=>{const c=b.units.find(u=>u.climb?.st==='up');if(c)zs.push(c.z);return b.units.some(u=>u.climb?.st==='top')});
    ok(at>=0&&zs.length>3&&zs.at(-1)>zs[0],'one of yours climbs it ('+zs[0]?.toFixed(0)+' to '+zs.at(-1)?.toFixed(0)+' px up) and is beside him after '+at.toFixed(1)+' s')}else ok(false,'no fight');end()}else info('no man on a wall with a stair to him')}
 // ---- no way up to him and no bow of yours: he can't be attacked, and why
 {const f=find(t.TOWNS.filter(theirs),f=>!f.m.deck)||deck,p0=GT.perch;GT.perch=(...a)=>({...p0.apply(GT,a),foot:null,way:null});try{near(f.t);world();P.troops={hum_foot:5};const r0=window.heroRange;window.heroRange=()=>0;try{ok(!!GT.beyond(f),'no way up and no bow: '+GT.beyond(f));f.meet();const h=document.getElementById('panel');ok(!h.querySelector('[data-act="gd-attack"]:not([disabled])')&&/Not now: [^]*Attack/.test(h.textContent),'Attack is shut, with why')}finally{window.heroRange=r0}
   P.troops={hum_bow:2};ok(!GT.beyond(f),'with a bow in your band he can be')}finally{GT.perch=p0}world()}
 // ---- the guards at his lord's door: his bowmen up on the house over them shoot for them
 {const f=find(t.TOWNS.filter(theirs),f=>!!f.m.deck&&!!t.ST[f.m.type].range),d=f&&GF.all().find(g=>g.t===f.t&&g.m.kind==='hall');if(d){const L=GT.men(d);ok(L.length<=t.GUARD_TALK.most&&L.filter(m=>m.deck).length<=H.watch.most&&L.some(m=>m.deck),'his lord\'s door guards attacked: '+L.filter(m=>m.deck).length+' bowmen up on the house beside '+L.filter(m=>!m.deck).length+' at the door')}else info('no door guard under a bowman')}
 }finally{t.GUARD_TALK.hear.on=hear0;TWL.on=on0;t.WORLD_BATTLE.on=wb0;t.SEAMLESS.on=sm0}
});
