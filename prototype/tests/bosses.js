'use strict';
// The bosses (data/bosses.js BOSSES, battle/bosses.js Bosses and BossMind, gfx/bossfx.js, ui/bossbar.js; the owner, 2026-12-01: "Add
// special units for each race or factions? Or even bosses or special enemy", then "Work on all of your suggestions"): the Wolf Mother at
// her den, the Bandit King at the main bandit hideout, the Troll Chieftain in a mountain lair, each at its home's fight and nowhere
// else; their phases at their shares (her howl at half bringing wolves, broken by a stun; his rage and his guards; the troll's slam
// landing inside its ring and not outside, his rocks); the boss bar with its name and phase; its piece for sure; dead once slain,
// saved; drawn without Math.random, the telegraphs in Light too; BOSSES.on false, none of it.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,BO=t.BOSSES,on0=BO.on,lite0=t.PREFS.bfx.v;
 const B=()=>t.B,step=(s,dt=.05)=>{for(let i=0;i<Math.round(s/dt)&&t.B;i++)t.updateBattle(dt)};
 const evs=[];t.BATTLE_EARS.push((type,d)=>{if(type==='boss')evs.push(d.k+(d.m?':'+d.m.k:''))});
 const team=k=>B().units.filter(u=>u.team===k&&u.hp>0);
 // (the fight at a site begun as the panel's Fight begins it; every fighter stood still and made hard to kill but the boss)
 const fight=(start,still=true)=>{Kit.world();start();t.act('fight');const b=B();if(b&&b.ready)t.beginFight();if(b)Kit.engage();
  if(b&&still)for(const u of b.units)if(!u.boss){u.s={...u.s,spd:0};u.cd=999;u.hp=u.max=Math.max(u.max,600)}evs.length=0;return b};
 const end=()=>{if(t.B){t.B.over=true;t.B=null;t.fieldDone()}Kit.world()};
 try{
  BO.on=true;t.PREFS.bfx.v='full';Kit.begin('soldier',3);Kit.clear();Kit.world();{const r=t.partyRoster(P);r.add('archer',3);r.add('militia',4)}
  const W=t.W,caves=W.sites.filter(s=>s instanceof t.Cave&&!s.within),hides=W.sites.filter(s=>s instanceof t.Hideout&&!s.within&&s.bandKind==='bandits');
  ok(caves.length>=3&&hides.length>=1,caves.length+' caves and '+hides.length+' bandit hideouts on this world');
  // ---- their homes: found the first time asked, kept; the main hideout the one with the most people at its start
  {let den=caves[0],lair=caves[1],other=caves[2];const iDen=W.sites.indexOf(den),iLair=W.sites.indexOf(lair);den.id='wolf';lair.id='troll';other.id='wolf';W.bosses=null;
   ok(!t.Bosses.state.home.wolfmother&&t.Bosses.home('wolfmother')===den&&t.Bosses.state.home.wolfmother===W.sites.indexOf(den),'the Wolf Mother\'s den: the first wolf cave, kept ('+den.name+')');
   const n=s=>s.life?s.lifeBase():s.size0,main=hides.reduce((a,s)=>n(s)>n(a)?s:a);ok(t.Bosses.home('banditking')===main,'the Bandit King\'s: the main bandit hideout ('+main.name+', '+n(main)+' at its start)');
   const want=caves.filter(s=>s.id==='troll').find(s=>t.peaksNear(s.tx,s.ty,BO.kinds.trollchief.home.mount))||lair;ok(t.Bosses.home('trollchief')===want,'the Troll Chieftain\'s: a troll lair among the peaks first ('+want.name+')');
   W.bosses.home.trollchief=W.sites.indexOf(lair);
   const save0=t.Saves.saveOf('bosses');ok(save0.bosses&&save0.bosses.home.wolfmother===W.sites.indexOf(den),'kept in the save once found');
   // ---- the Wolf Mother at her den, not at another wolf cave; her pack's alpha is she
   Kit.goTo(den.x,den.y+30);t.caveFight(den,2);const e=G.enc;
   ok(e.boss==='wolfmother'&&e.list.filter(k=>k==='alpha_wolf').length===1&&/The Wolf Mother<\/strong> is here/.test(Kit.panel()),'her den\'s fight is hers: an alpha among the wolves, the panel says so');
   ok(/Wolf Mother bars the way out/.test(e.sealed||'')&&Kit.q('[data-act="flee"]').disabled,'the way out barred: no Leave ('+e.sealed+'; the owner, 2026-12-04: "Use only when in small room or boss")');Kit.world();
   Kit.goTo(other.x,other.y+30);t.caveFight(other,2);ok(!G.enc.boss&&!/is here/.test(Kit.panel())&&!G.enc.sealed,'another wolf cave: no boss, the way out open');Kit.world();
   {const b=fight(()=>{Kit.goTo(other.x,other.y+30);t.caveFight(other,2)});ok(b&&!b.boss&&b.units.every(u=>!u.boss),'and none in its fight');end()}
   {Kit.goTo(P.x,P.y);t.startBattle({enemies:['wolf','wolf','alpha_wolf'],tournament:false});ok(t.B&&!t.B.boss,'nor in a fight on the road');end()}
   // ---- her fight: she is the alpha made big, her bar up; at half she howls (she stands, the ring filling), and wolves come
   {const b=fight(()=>{Kit.goTo(den.x,den.y+30);t.caveFight(den,2)}),M=b&&b.boss,u=M&&M.u;
    ok(M&&u.type==='alpha_wolf'&&u.max>=t.ST.alpha_wolf.hp*BO.kinds.wolfmother.hp*.9&&u.bossK===BO.kinds.wolfmother.k,'in the fight: the alpha is the Wolf Mother ('+(u&&u.max)+' health, drawn '+(u&&u.bossK)+' x)');
    t.drawBattle();const el=Kit.q('#bBoss');ok(el&&!el.hidden&&/Wolf Mother/.test(el.textContent)&&/hunt/i.test(el.querySelector('.bb-phase').textContent)&&el.querySelectorAll('.bb-pip').length===2,'the boss bar: '+(el&&el.textContent)+', a pip at each phase');
    const art=el.querySelector('.bb-art');ok(!art.hidden&&art.getAttribute('src')===t.NamedPortraits.painted('wolfmother'),'the boss bar shows the Wolf Mother’s own portrait');
    ok(el.querySelector('.bb-crest').src===t.mapGlyphUrl(t.wuiArrow('boss',t.MAP_BOSS_COL)),'the boss bar carries the same crest as the map');
    {const g=Object.values(b.groups).find(g=>g.player&&t.grpUnits(g.id).length);g.withdraw();ok(g.order!=='withdraw'&&t.barredNow(),'no Retreat from her: the order refused')}
    const n0=team(1).length;u.hp=u.max*.49;u.s={...u.s,spd:40};step(.1);
    ok(M.ph===1&&M.move&&M.move.k==='howl'&&evs.includes('phase')&&evs.includes('begin:howl'),'at half: the howl begins ('+evs.join(', ')+')');
    const x0=u.x,y0=u.y;step(1);ok(M.move&&Math.hypot(u.x-x0,u.y-y0)<1&&team(1).length===n0,'1 s in: she stands howling, no wolves yet');
    t.drawBattle();ok(/howl/i.test(Kit.q('#bBoss .bb-phase').textContent)&&Kit.q('#bBoss .bb-pip.on'),'the bar: '+Kit.q('#bBoss .bb-phase').textContent+', its first pip lit');
    step(1.6);const fresh=team(1).filter(o=>/^boss_wolfmother/.test(o.grp));
    ok(!M.move&&fresh.length===BO.kinds.wolfmother.moves.howl.call.n&&fresh.every(o=>o.type==='wolf')&&evs.includes('land:howl'),'it lands: '+fresh.length+' fresh wolves come, a pack of their own ('+(fresh[0]&&fresh[0].grp)+')');
    const p=M.callAt;ok(p&&fresh.every(o=>Math.hypot(o.x-p.x,o.y-p.y)<60),'from her side\'s edge, furthest from your men');
    // (drawn: no Math.random; the telegraphs in Light too)
    {u.hp=u.max*.24;step(.1);const r0=Math.random;let n=0,fr=0;Math.random=()=>{n++;return r0()};const c=t.ctx,fill=c.fillRect,arc=c.arc;c.fillRect=function(...a){fr++;return fill.apply(this,a)};c.arc=function(...a){fr++;return arc.apply(this,a)};
     try{ok(M.move&&M.move.k==='howl','at a quarter: the last howl');fr=0;n=0;t.bossFxGround();t.bossFxAir();const full=fr;t.PREFS.bfx.v='light';fr=0;t.bossFxGround();t.bossFxAir();const lite=fr;
      ok(n===0&&full>10&&lite>10,'her telegraph, mark and bars drawn ('+full+' marks; Light '+lite+'), no Math.random')}finally{Math.random=r0;c.fillRect=fill;c.arc=arc;t.PREFS.bfx.v='full'}}
    end()}
   // ---- a stun breaks the howl: no wolves
   {const b=fight(()=>{Kit.goTo(den.x,den.y+30);t.caveFight(den,2)}),M=b.boss,u=M.u,n0=team(1).length;u.hp=u.max*.49;step(.3);
    ok(M.move&&M.move.k==='howl','the howl under way');t.stun(u,1);step(.1);ok(!M.move&&evs.includes('break:howl')&&b.floats.some(f=>f.t==='Interrupted'),'a stun breaks it ('+evs.join(', ')+')');
    step(3);ok(team(1).length===n0&&!M.move,'and no wolves come');end()}
   // ---- the piece: a won fight gives her pelt for sure, in the spoils; she is dead, saved; her den an ordinary cave
   {Kit.world();Kit.goTo(den.x,den.y+30);t.caveFight(den,2);const e=G.enc;t.concludeEncounter(true,{},e.list.length,true,e.list.slice());
    const txt=Kit.text();ok(/Wolf Mother<\/strong> is slain/.test(Kit.panel())&&/Wolf Mother Pelt/.test(txt),'won: in the spoils, "'+(txt.match(/The Wolf Mother is slain[^.]*\./)||[''])[0]+'"');
    const i=G.loot.pile.findIndex(s=>s.id==='motherpelt');ok(i>=0,'her pelt on the spoils\' pile');t.act('lt-take',i);
    Kit.done({cont:true,world:true});ok(t.Bosses.dead('wolfmother')&&t.playerInventory.count('gear','motherpelt')>0,'she is dead (day '+W.bosses.dead.wolfmother+'), her pelt in your bag');
    t.saveGame(true);W.bosses={home:{},dead:{}};t.loadGame();den=t.W.sites[iDen];lair=t.W.sites[iLair];ok(t.Bosses.dead('wolfmother')&&t.W.bosses.home.wolfmother===iDen&&t.W.bosses.home.trollchief===iLair,'dead once slain: saved and loaded ('+JSON.stringify(t.W.bosses)+')');
    Kit.goTo(den.x,den.y+30);t.caveFight(den,2);ok(!G.enc.boss&&!G.enc.list.includes('alpha_wolf')||!G.enc.boss,'her den now an ordinary wolf cave');Kit.world()}
   // ---- the Troll Chieftain: one of his kin beside him; his slam lands inside its ring, not outside
   {Kit.goTo(lair.x,lair.y+30);const b=fight(()=>{Kit.goTo(lair.x,lair.y+30);t.caveFight(lair,2)}),M=b&&b.boss,u=M&&M.u;
    ok(M&&M.id==='trollchief'&&u.type==='troll'&&G.enc.list.length===2,'his lair: the Troll Chieftain and '+(G.enc.list.length-1)+' troll');
    const kin=b.units.filter(o=>o.team===1&&o!==u);for(const o of kin){o.x=20;o.y=20;o.hp=1e6}
    const mine=b.units.filter(o=>o.team===0&&!o.hero).slice(0,2),[a,f]=mine,h=b.hero;h.x=u.x-200;h.y=u.y;h.hp=h.max=1e5;
    for(const o of b.units.filter(o=>o.team===0&&!o.hero&&!mine.includes(o))){o.x=u.x-180;o.y=u.y+60}
    a.x=u.x+18;a.y=u.y;f.x=u.x+100;f.y=u.y;for(const o of mine){o.hp=o.max=500;o.s={...o.s,spd:0};o.cd=999}u.s={...u.s,spd:0};M.cds={};step(.05);
    ok(M.move&&M.move.k==='slam'&&M.move.e===a,'a man close: the slam winds up at him (ring r '+(M.move&&M.move.r)+' at '+(M.move&&[M.move.x-u.x,M.move.y-u.y].map(v=>v.toFixed(0)).join(','))+' off him)');
    const ha=a.hp,hf=f.hp,R=M.move&&{x:M.move.x,y:M.move.y,r:M.move.r};a.x=u.x+18;f.x=u.x+100;step(BO.kinds.trollchief.moves.slam.wind+.05);
    ok(evs.includes('land:slam')&&a.hp<ha&&f.hp===hf&&Math.hypot(a.x-R.x,a.y-R.y)>=0,'it lands: the man in its ring struck ('+Math.round(ha-a.hp)+'), the one outside it untouched');
    ok(M.move&&M.move.rest,'then he stands a moment: the time to punish him');
    // (stepped out before it lands: unhurt)
    step(BO.kinds.trollchief.moves.slam.rest+.1);M.cds={};a.hp=a.max;a.x=u.x+18;a.y=u.y;step(.05);ok(M.move&&M.move.k==='slam','again: a slam winds up');a.x=u.x-90;a.y=u.y+60;const h2=a.hp;step(BO.kinds.trollchief.moves.slam.wind+.05);
    ok(a.hp===h2,'stepped out of the ring before it lands: unhurt');
    // ---- at half: rocks at those out of his reach, landing where their ring was laid
    step(2);M.cds={slam:99};u.hp=u.max*.49;u.x=t.BW/2;u.y=(t.fieldTop()+t.fieldBot())/2;for(const o of b.units)if(o.team===0&&o!==f){o.x=u.x-30;o.y=u.y+(o.id%5-2)*6}f.x=u.x+120;f.y=u.y;f.hp=500;step(.05);
    ok(M.ph===1&&M.move&&M.move.k==='rock'&&M.move.e===f,'at half: Rock thrower, a rock aimed at the man '+Math.round(Math.hypot(M.move.x-u.x,M.move.y-u.y))+' px off (none else out of his reach)');
    const X=BO.kinds.trollchief.moves.rock,mk={x:M.move.x,y:M.move.y};step(X.wind+.02);ok(M.rocks.length===1&&M.rocks[0].x===mk.x&&M.rocks[0].y===mk.y,'thrown: a rock in flight to its ring');
    f.x=mk.x;f.y=mk.y;const hf2=f.hp;step(X.fly+.05);ok(f.hp<hf2&&evs.includes('hit:rock'),'it comes down on him, in its ring ('+Math.round(hf2-f.hp)+')');
    step(X.rest+.1);M.cds={slam:99};f.hp=500;f.x=u.x+120;f.y=u.y;step(.05);ok(M.move&&M.move.k==='rock','another');const mk2={x:M.move.x,y:M.move.y};step(X.wind+.02);f.x=mk2.x+X.r*2.5;f.y=mk2.y;const hf3=f.hp;step(X.fly+.1);ok(f.hp===hf3,'he stepped off its mark: it misses');
    end()}
   // ---- the Bandit King: his hideout's chieftain made the boss; enraged at 40%, faster and harder, his guards called once
   {const s=t.Bosses.home('banditking');Kit.goTo(s.x,s.y+40);const b=fight(()=>{Kit.goTo(s.x,s.y+40);s.attack()},false),M=b&&b.boss,u=M&&M.u;
    ok(M&&M.id==='banditking'&&u.leader&&u.leader.ref===s.ld,'the main hideout\'s fight: its chieftain, '+(u&&u.leader.name)+', is the Bandit King ('+(u&&u.max)+' health)');
    t.drawBattle();ok(/Bandit King/.test(Kit.q('#bBoss').textContent)&&Kit.q('#bBoss .bb-name').textContent.startsWith(s.ld.name),'the boss bar: '+Kit.q('#bBoss .bb-name').textContent);
    const s0={...u.s},n0=team(1).length;u.hp=u.max*.39;step(.05);
    ok(M.rage&&u.s.spd>s0.spd*1.2&&u.s.cd<s0.cd*.8&&u.s.dmg>s0.dmg*1.2&&M.move&&M.move.k==='call','at 40%: enraged (speed '+(u.s.spd/s0.spd).toFixed(2)+'x, swings '+(u.s.cd/s0.cd).toFixed(2)+'x, blows '+(u.s.dmg/s0.dmg).toFixed(2)+'x), his call begins');
    t.drawBattle();ok(Kit.q('#bBoss').classList.contains('rage')&&t.bossGlow(u)==='rgb(255,64,40)','a red aura: on him and on his bar');
    step(BO.kinds.banditking.moves.call.wind+.1);const g=team(1).filter(o=>/^boss_banditking/.test(o.grp));ok(g.length===BO.kinds.banditking.moves.call.call.n&&g.every(o=>o.type==='band_brigand'),'his guards come: '+g.length+' brigands');
    step(10);ok(!b.groups['boss_banditking_2'],'once only');end()}
   // ---- BOSSES.on false: none of it
   {BO.on=false;W.bosses.dead={};Kit.goTo(lair.x,lair.y+30);t.caveFight(lair,2);ok(!G.enc.boss&&G.enc.list.length>2,'off: the lair an ordinary troll cave ('+G.enc.list.length+' trolls)');Kit.world();
    const b=fight(()=>{Kit.goTo(lair.x,lair.y+30);t.caveFight(lair,2)});t.drawBattle();ok(b&&!b.boss&&b.units.every(u=>!u.boss&&!u.bossK)&&(!Kit.q('#bBoss')||Kit.q('#bBoss').hidden),'no boss in its fight, no bar');end();BO.on=true}
  }
 }finally{BO.on=on0;t.PREFS.bfx.v=lite0}
});
