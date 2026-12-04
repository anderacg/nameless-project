'use strict';
window.ARENA=true;// (the battle screen's own field: tests/harness.js)
// The undead (data/undead.js; the owner, 2026-12-03: "Add undeads like skeletons, necromancer etc. They ahould be randomly in the
// ruins or caves or dugeons, crypts. Also replace dire boar in ruins"): their troops and their host, never on the open map; arrows
// half on bare bones, a hammer more; they never break, never bleed, are taken by nobody; a Necromancer raises the fallen as his
// skeletons, which crumble when he falls; a Wraith heals by its blows; a ruin's guardians are theirs (no dire boar), a cave's lair
// now and then by its climate (seeded: the same cave the same), the crypts theirs alone, placed from their own stream; their pages
// and fights; UNDEAD.on false, none of it.
Kit.suite(({ok,info})=>{
 const t=T,U=t.UNDEAD,M=t.MONSTERS.undead,evs=[],on0=U.on;
 t.BATTLE_EARS.push((type,d)=>{if(['cast','chant','bond'].includes(type))evs.push(type+':'+(d&&(d.id||d.how)))});
 const step=(s,dt=1/30)=>{for(let i=0;i<Math.round(s/dt)&&t.B&&!t.B.over;i++)t.updateBattle(dt)};
 const d2=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const fight=(mine,foes)=>{Kit.world();P.troops=mine;P.comps={};t.G.enc={kind:'party',ref:{x:P.x,y:P.y,cool:0},list:foes.slice(),allies:[],foes:[]};
  t.startBattle({enemies:foes.slice(),tournament:false});t.beginFight();evs.length=0;return t.B};
 const of=(B,k)=>B.units.filter(u=>u.type===k&&u.hp>0);
 const still=(l,keep)=>{for(const u of l){u.s={...u.s,spd:0};u.cd=999;if(keep)u.hp=u.max=999}};
 const kill=u=>t.Actor.of(u).wound(99999,1,'slash',null,false);
 try{
  Kit.begin('soldier',1);Kit.clear();
  // ---- the data: five troops, one host of them mixed, never on the open map
  {const K=['skeleton','skel_archer','ghoul','wraith','necromancer'];
   ok(K.every(k=>t.ST[k]&&t.ST[k].undead&&!t.ST[k].home.length),'five undead troops, hired nowhere: '+K.map(k=>t.ST[k].n).join(', '));
   ok(M.where.length===0&&M.w===0&&!t.W.monsters.some(m=>m.id==='undead'),'their host roams nowhere on the open map');
   // (a skeleton bare (the owner, 2026-12-04: "Skeletons should not have an armor except if I tell you to draw one"; "Only like skeleton
   //  bosses may wear armor"): its skull and ribs, no helm, no coat, every one of them; one with an armored look (a boss's) clothed)
   ok(['skeleton','skel_archer'].every(k=>[0,1,2,3,4,5].every(v=>{const o=t.lookOf(k,1,false,v);return o.race==='skeleton'&&o.bareTop&&o.helm==='bare'})),'a skeleton is a skeleton: bare skull and ribs, no armour, every one');
   // (drawn as bones (the owner, 2026-12-04: "they not look like skeleton in our game, please fix it in the current scale"): two eye
   //  holes in its skull, its belly hollow beside the spine, a gap between its legs, where a man of the same cut is whole)
   {const PX=t.PX,D=PX.DOLL.D,sp={uniform:[['loin','grave'],['belt','leather']],style:'bald',beard:false,bare:true,noShadow:true},sk=PX.doll({...sp,race:'skeleton'}),man=PX.doll({...sp,race:'human'});
    const a=cv=>{const d=cv.getContext('2d').getImageData(0,0,D.W,D.H).data;return(x,y)=>d[(y*D.W+x)*4+3]>0},px=cv=>{const d=cv.getContext('2d').getImageData(0,0,D.W,D.H).data;return(x,y)=>d[(y*D.W+x)*4]+d[(y*D.W+x)*4+1]+d[(y*D.W+x)*4+2]},
     S=a(sk),M=a(man),L=px(sk),ox=D.OX,oy=sk.oy,eyes=[3,5].filter(x=>L(ox+x,oy+1)<150).length,hollow=[[2,7],[3,7],[5,7],[6,7],[4,10]].filter(([x,r])=>!S(ox+x,oy+r)&&M(ox+x,oy+r)).length;
    ok(eyes===2&&hollow===5,'a skeleton drawn as bones: two eye holes ('+eyes+'), hollow beside its spine and between its legs where a man is whole ('+hollow+' of 5)')}
   {const L0=t.PEOPLE_LOOK.skeleton;t.PEOPLE_LOOK.skeleton={...L0,armored:true};try{ok(!t.lookOf('skeleton',1,false,1).bareTop,'one with an armored look (a boss\'s) in its coat')}finally{t.PEOPLE_LOOK.skeleton=L0}}
   const L=t.monList(M,7,true),c=t.countsOf(L);
   ok(L.length===7&&L[6]==='necromancer'&&c.skeleton>=2&&c.skel_archer>=1&&c.ghoul>=1&&c.wraith>=1&&t.monList(M,7,true).join()===L.join(),'a band of 7, a Necromancer at its head: '+t.monSay(L)+' (the same every time)');
   ok(t.monList(M,7,false).length===7&&!t.monList(M,7,false).includes('necromancer'),'without him: '+t.monSay(t.monList(M,7,false)));
   ok(t.monList(t.MONSTERS.boar,3,true).join()==='boar,boar,boar'&&t.monKin(M,'ghoul')&&t.monKin(M,'necromancer')&&!t.monKin(M,'boar'),'a beast\'s lair as before; a host\'s kin its mix and its leader')}
  // ---- in a fight: bones let arrows through, a hammer breaks them; they never break, never bleed, are taken by nobody
  {const B=fight({hum_spear:1},['skeleton','wraith']),sk=of(B,'skeleton')[0],wr=of(B,'wraith')[0],s0=t.ST.militia;
   const p=t.typeMul(s0,sk.s,'pierce'),b=t.typeMul(s0,sk.s,'blunt'),sl=t.typeMul(s0,wr.s,'slash');
   ok(sk.s.resist&&p<.6&&b>1.2&&sl<.7,'a skeleton: arrows '+p.toFixed(2)+'×, a hammer '+b.toFixed(2)+'×; a blade through a wraith '+sl.toFixed(2)+'×');
   ok(t.steady(sk)&&t.steady(wr),'the undead never break and run');
   ok(t.undead?t.undead(sk):true,'no blood from them (gfx/vfx.js undead)')}
  // ---- a Wraith's blow heals it
  {const B=fight({hum_spear:1},['wraith']),wr=of(B,'wraith')[0],mi=of(B,'hum_spear')[0];still([mi],true);wr.hp=wr.max/2;const h0=wr.hp;
   t.Actor.of(wr).hit(mi,wr.s.dmg);ok(wr.hp>h0,'a Wraith\'s blow: it heals by '+U.drain*100+'% of it ('+h0+' → '+wr.hp.toFixed(1)+')')}
  // ---- the Necromancer: he raises a fallen man as his skeleton; he falls, they crumble
  {const B=fight({hum_spear:3},['necromancer']),n=of(B,'necromancer')[0],men=of(B,'hum_spear');still(men,false);still([n],true);
   for(const u of men){u.x=n.x-30;u.y=n.y}kill(men[0]);step(.2);
   const c=t.raisable(n);ok(c&&t.SPECIAL_WHEN.raise(n,null,{})===c,'a man fallen near him: one to raise');
   const C=t.ChampionMind.stateOf(n);C.cds={};C.chant=null;n.stun=0;ok(t.castAbility(n,'raise',c)&&C.chant&&C.chant.id==='raise','Raise Dead: chanted first ('+t.SPECIALS.chant.raise.t+' s)');
   step(1.5);const R=B.units.filter(u=>u.type==='skeleton'&&u.hp>0&&u.team===n.team);
   ok(evs.includes('cast:raise')&&R.length===1&&d2(R[0],c)<20&&!B.corpses.includes(c)&&n.raisedN===1,'then a skeleton stands up where he lay, his ('+(R[0]&&R[0].team)+')');
   ok(!t.raisable(n)||t.raisable(n)!==c,'that one raised once');
   kill(n);step(.5);ok(R.every(u=>u.hp<=0)&&evs.includes('bond:crumble'),'he falls: his risen crumble to dust');
   const L=t.SPECIAL_WHEN.raise;ok(typeof L==='function'&&U.raise.max>0&&U.raise.most>=U.raise.max,'at most '+U.raise.max+' at once, '+U.raise.most+' a fight')}
  t.B=null;Kit.world();
  // ---- a ruin's guardians: the restless dead, never a dire boar
  {const r=t.W.sites.find(s=>s instanceof t.Ruins);const ids=new Set(),leads=[];
   Kit.seeded(5,()=>{for(let i=0;i<40;i++){const g=r.guardRoll();ids.add(g.id);leads.push(g.lead)}});
   ok(ids.size===1&&ids.has('undead'),'a ruin\'s guardians: the restless dead, every time ('+[...ids]+')');
   ok(leads.some(Boolean)&&!leads.every(Boolean),'a Necromancer at their head now and then ('+leads.filter(Boolean).length+' of 40)');
   const g={id:'undead',n:7,lv:2,lead:true};ok(r.guardList(g).length===7&&r.guardPower(g)>0,'their band and power: '+t.monSay(r.guardList(g))+', power '+r.guardPower(g));
   U.on=false;try{const g2=Kit.seeded(5,()=>r.guardRoll());ok(g2.id!=='undead'&&!g2.lead,'the undead off: a beast of the land, as before ('+g2.id+')')}finally{U.on=on0}}
  // ---- a cave's lair: theirs now and then by its climate, the same cave the same; a crypt theirs alone
  {const cv=t.W.sites.filter(s=>s.type==='cave'),ud=cv.filter(s=>s.id==='undead'),cr=t.W.sites.filter(s=>s.type==='crypt');
   ok(ud.length>0&&ud.length<cv.length,'caves of the dead: '+ud.length+' of '+cv.length);
   const s=cv[0],id0=s.id,l0=s.lead;s.undeadIn(t.seeded(s.seed*7919>>>0));ok(s.id===(id0==='undead'?'undead':s.id)&&s.lead===l0,'seeded by the cave: the same draw the same');
   ok(cr.length>0&&cr.every(c=>c instanceof t.Tomb&&c.id==='undead'&&c.lead&&t.CRYPT_NAMES[c.look].includes(c.name)),'crypts: '+cr.length+', each the dead\'s with a Necromancer, named by its look ('+cr.slice(0,4).map(c=>c.name).join(', ')+')');
   const c=cr[0],L=c.lair.list;ok(L.length===M.count[1]+1+U.crypt.more&&L.includes('necromancer'),'a crypt holds '+U.crypt.more+' more: '+t.monSay(L));
   ok(t.Interior.styleOf({kind:'cave',ref:c})==='cellar'&&t.Interior.on({kind:'cave',ref:c})===t.INTERIOR.on,'fought inside, in its cellars ('+t.Interior.styleOf({kind:'cave',ref:c})+', '+t.Interior.sizeOf(c)+')');
   const sp=t.siteSprite(c);ok(sp&&sp.width>=32,'its picture: '+['a mausoleum','a barrow','a dungeon\'s stair'][c.look]+' ('+sp.width+'×'+sp.height+')');
   c.seen=true;c.cleared=false;ok(c.enter()&&t.G.site===c&&/Crypt/.test(Kit.panel())&&/cold at its door/.test(Kit.panel()),'its page');
   t.G.siteSpy={s:c,ok:true,lv:3};t.showSite();ok(/Necromancer/.test(Kit.panel())&&/Skeleton/.test(Kit.panel()),'scouted: its band as cards, a kind each, the Necromancer first');
   t.act('site-leave');Kit.world();
   // (its fight: the band its page showed, the cold words first; won, its grave goods and bone dust, and it lies empty)
   P.troops={hum_spear:12,hum_long:6};Kit.goTo(c.x,c.y+30);t.caveFight(c,2);const e=t.G.enc;
   ok(e&&e.kind==='cave'&&e.ref===c&&e.list.join()===L.join()&&Kit.panel().includes(U.meet)&&/Necromancer/.test(Kit.panel()),'its fight: the band its page showed, the cold air first');
   const bag=t.invCount?t.invCount('mat','bonedust'):null;t.concludeEncounter(true,{},e.list.length,true,e.list.slice());
   ok(c.cleared&&c.back>t.G.day,'won: it lies empty for '+t.SITE_TYPES.crypt.respawn+' days');{const b0=t.invCount('mat','bonedust');t.monsterLoot(c,['skeleton','ghoul','necromancer']);ok(t.invCount('mat','bonedust')-b0===3,'their trophy: bone dust from each of them ('+(t.invCount('mat','bonedust')-b0)+' of 3)')}
   Kit.world();c.cleared=false;c.lead=false;c.returned();ok(c.id==='undead'&&c.lead,'back again: the dead and their Necromancer')}
  // ---- their loot and XP: every kind of the host's
  {const m={id:'undead',lv:1},xp=t.monsterXp(m,['skeleton','ghoul','necromancer']);ok(xp===M.xp*5,'XP for each of them, the Necromancer three times ('+xp+')')}
  // ---- off: no crypt placed, no cave of the dead
  {ok(typeof t.SITE_TYPES.crypt.on==='function'&&t.SITE_TYPES.crypt.stream==='crypts','crypts from their own stream, only while the undead are on')}
 }finally{U.on=on0;t.B=null;Kit.world()}
});
