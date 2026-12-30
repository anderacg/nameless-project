'use strict';
// One rule of whose man anyone is and whether he is your foe (world/living.js Living faction, ofHolding, isFoe), guards as armies, and one
// door for what turning on a realm costs (world/realms.js Realm.provoke, wrath, avenge; data/factions.js HOSTILITY; the owner,
// 2026-12-30: "make sure that each unit in cluding guards use the same class and link to the same faction logics and game logic"): every
// one on the map says his realm and agrees with hostileTo and foeAt, an angry free folk's too; each deed turns its realm as the table
// has it, never for fewer days than before; each guard slain makes it longer, to a most; its end told; the Journal shows who is hostile.
Kit.suite(({ok})=>{
 const t=T,G=t.G,P=t.P,W=t.W,H=t.HOSTILITY,GF=t.GuardFigure,GT=t.GuardTalk,TW=t.TownWatch,L=t.Living,Per=t.Person;
 const wb0=t.WORLD_BATTLE.on,sm0=t.SEAMLESS.on,log0=window.log;let said=[];window.log=(m,...a)=>{said.push(String(m));return log0(m,...a)};
 try{
 Kit.begin('soldier',3);Kit.clear();Kit.world();t.Router.holdings();G.clock=t.DAY*.4;t.WORLD_BATTLE.on=true;t.SEAMLESS.on=true;
 const world=()=>{G.mode='world';G.modal=false;t.hidePanel();G.enc=null;G.gd=null;G.pt=null;G.cv=null;G.encCool=0;G.paused=false;if(t.B)t.BattleSetup.undo()};
 const calm=()=>{world();t.GuardRun.out=[];P.hostile={};P.honor={};P.fac=null;said=[];for(const z of t.TOWNS){delete z.gp;z.crime=null;z.angry=0}};
 const go=(x,y)=>{Kit.goTo(x,y);P.tx=null;G.cam={x:P.x-t.VW/2,y:P.y-t.VH/2}};
 const open=z=>t.wallOf(z)<=0&&z.lots&&!z.ruined()&&z.owner!=='player',watch=z=>{TW.of.clear();go(z.x+12,z.y+40);TW.step(.1);return TW.men(z)};
 const z=t.TOWNS.find(z=>open(z)&&z.owner&&(z.gar|0)>=5&&watch(z).some(m=>m.kind==='hall'));ok(!!z,'an open holding with guards: '+z?.name);if(!z)return;const f=z.owner;
 // ---- one class: each kind of person and band says whose he is, and agrees with his realm
 const kinds=()=>{const o={};const add=(k,x)=>{if(x)o[k]=x};const m=watch(z)[0];add('guard on his round',m);add('guard as met',GF.fig(m,z));add('barracks\' sentry',GF.man(z,'barracks',1));add('captain',new GF(GF.man(z,'captain',1),z));
  add('wall guard',Object.assign(new t.WallMan('w0','guard','militia',1),{w:{t:z,o:t.watchArmy(z)}}));add('runner',new t.GuardRun(z,{key:'x',type:'militia',id:1,kind:'guard'},{x:z.x,y:z.y},{told:false}));
  add('worker',t.asWorker({home:z.name,x:z.x,y:z.y}));add('townsman',Object.assign(new t.TownDweller(),{holding:z}));add('giver',new t.GiverFigure({key:'k'},z,z.x,z.y));add('hunter',Object.assign(new t.HunterBand(),{home:z.name}));
  add('garrison',Object.setPrototypeOf({gar:z.name},t.GarrisonParty.prototype));add('patrol',Object.setPrototypeOf({fac:f,home:z.name},t.PatrolParty.prototype));add('lord',W.lords.find(l=>l.fac===f&&!l.dead));return o};
 calm();{const K=kinds(),bad=Object.entries(K).filter(([,o])=>!(o instanceof L)||o.faction!==f||o.isFoe!==false).map(([k,o])=>k+' '+o.faction+' '+o.isFoe);
  ok(!bad.length,Object.keys(K).length+' kinds are Living, all of '+t.FACS[f].n+', none a foe in peace'+(bad.length?' (not: '+bad.join('; ')+')':''));
  ok(['guard on his round','guard as met','barracks\' sentry','captain','wall guard','runner','worker','townsman','giver'].every(k=>K[k] instanceof Per||k==='guard as met'&&K[k] instanceof Per),'guards are the same class of person as a worker or a townsman');
  P.hostile[f]=G.day+5;const no=Object.entries(K).filter(([,o])=>o.isFoe!==true).map(([k])=>k);ok(!no.length,'their realm hostile: every one of them your foe'+(no.length?' (not: '+no.join(', ')+')':''));
  ok(t.wuiKind(K['guard as met'])==='foe'&&t.wuiKind(K.lord)==='foe','and marked so')}
 // (a lord's man at rest in another's holding: his lord's)
 {calm();const l=W.lords.find(l=>l.fac!==f&&!l.dead),m=Object.assign(new t.WallMan('w1','guard','militia',1),{w:{t:z,o:t.watchArmy(z)},src:l});P.hostile[l.fac]=G.day+5;ok(m.faction===l.fac&&m.isFoe&&!GF.man(z,'barracks',1).isFoe,'a guest lord\'s guard is his lord\'s man, not the holding\'s')}
 ok(t.BandParty.prototype.isFoe===true&&t.Monster.prototype.isFoe===true,'bands and beasts always');
 // (a free folk's)
 {calm();const w=t.TOWNS.find(w=>!w.owner&&open(w)&&watch(w).length)||z,own=w.owner;w.owner=null;try{const m=watch(w)[0],k=GF.fig(m,w);ok(m.faction===null&&!m.isFoe&&t.wuiKind(k)==='neutral','a free holding\'s guard is no realm\'s, neither friend nor foe');
  w.angry=G.day+9;ok(m.isFoe&&t.wuiKind(k)==='foe'&&/hostile/.test(t.volunteerWhy(w))&&/attack it/.test(w.tip()),'its folk angry: their guard your foe, no volunteers, the holding to attack');
  w.angry=G.day+10;ok(/until day/.test(t.avengeGuards(w,3))&&w.angry===G.day+10+3*H.slain,'three of its guards slain: '+(3*H.slain)+' days more');w.angry=0}finally{w.owner=own}}
 // ---- each deed by the table, once; never fewer days than before
 {const R=t.realmOf(f),bad=[],deeds=Object.keys(H).filter(k=>typeof H[k]==='object');for(const k of deeds){calm();const a=R.provoke(k),d=P.hostile[f]-G.day,h=t.honorWith(f),b=R.provoke(k);if(!a||b||d!==H[k].days||h!==-H[k].honor||t.honorWith(f)!==h)bad.push(k)}
  ok(!bad.length,deeds.length+' deeds, each its days and honour, once'+(bad.length?' (not: '+bad.join(', ')+')':''));calm();P.hostile[f]=G.day+50;R.wrath('lord');ok(P.hostile[f]===G.day+50&&t.honorWith(f)===-H.lord.honor,'hostile 50 days already: his lord attacked shortens nothing')}
 // (through the game's own doors)
 {calm();const l=W.lords.find(l=>l.fac===f&&!l.dead&&!l.inside);if(l){go(l.x+6,l.y);P.troops={hum_foot:4};G.enc={kind:'lord',ref:l};P.hostile[f]=G.day+45;document.getElementById('panel').innerHTML='<button data-act="lord-attack"></button>';t.act('lord-attack');ok(P.hostile[f]===G.day+45,'the Attack button on a lord: '+(P.hostile[f]-G.day)+' days, not cut to '+H.lord.days);P.troops={}}
  calm();G.pt={fac:f,home:z.name,troops:['militia'],x:P.x,y:P.y};const s0=window.startEncounter;window.startEncounter=()=>true;try{t.Watches.act('pt-attack');ok(P.hostile[f]===G.day+H.watch.days&&t.honorWith(f)===-H.watch.honor,'its patrol attacked');
   calm();G.pt={fac:f,home:z.name,troops:['militia'],x:P.x,y:P.y};t.Watches.act('pt-fight');ok(P.hostile[f]===G.day+H.fine.days&&t.honorWith(f)===-H.fine.honor,'its fine refused')}finally{window.startEncounter=s0}world()}
 // ---- longer for each guard slain, to the most (the owner, 2026-12-30)
 {const fight=(dead,win=true)=>{const m=watch(z).find(m=>m.kind==='hall');P.troops={hum_knight:10};P.x=m.x;P.y=m.y+20;GT.attack(GF.fig(m,z));const b=t.B,U=b.units.filter(u=>u.post).slice(0,dead);for(const u of U){u.hp=0;b.kills++;b.slain.push(u.type)}b.over=true;b.win=win;if(!win)b.retreat=true;t.finishBattle();world();P.troops={};return U.length};
  calm();z.gar=20;const n0=fight(0),d0=P.hostile[f]-G.day;ok(!n0&&d0===H.guards.days,'its guards attacked, none slain: '+d0+' days');
  calm();z.gar=20;const n1=fight(1),d1=P.hostile[f]-G.day;ok(n1===1&&d1===H.guards.days+H.slain,'one slain: '+d1+' days');ok(said.some(m=>m.includes('hostile to you until day '+P.hostile[f])),'told till when');
  calm();z.gar=20;const n2=fight(1,false),d2=P.hostile[f]-G.day;ok(n2===1&&d2===H.guards.days+H.slain,'withdrawn, one slain all the same: '+d2+' days');
  calm();const R=t.realmOf(f);P.hostile[f]=G.day+20;R.avenge(100);ok(P.hostile[f]===G.day+H.most,'a hundred slain: '+H.most+' days, no more');P.hostile[f]=G.day+90;R.avenge(3);ok(P.hostile[f]===G.day+90,'nor fewer than it was');
  calm();ok(R.avenge(5)===''&&!P.hostile[f],'not hostile for a deed of yours (a war you serve in): nothing held');
  P.hostile[f]=G.day+20;t.Watches.lost({ref:{fac:f}},['militia','militia']);ok(P.hostile[f]===G.day+20+2*H.slain,'a patrol\'s men the same');const o=Object.assign(Object.create(t.Outpost.prototype),{owner:f,guards:6});const h0=P.hostile[f];o.held(['militia']);ok(P.hostile[f]===h0+H.slain,'an outpost\'s the same')}
 // ---- its end told, once
 {calm();const g=t.FIDS.find(x=>x!==f&&!W.dead[x]);P.hostile[f]=G.day;P.hostile[g]=G.day+1;t.Realm.forgive();ok(said.length===1&&said[0].includes(t.FACS[f].n)&&/no longer hostile/.test(said[0]),'the day it ends: "'+said[0]+'"');
  calm();const r0=W.rel[t.rk(f,g)];P.fac=g;W.rel[t.rk(f,g)]={s:'war',since:0};P.hostile[f]=G.day;t.Realm.forgive();ok(!said.length,'not while it is at war with the realm you serve');
  // ---- the Journal, whoever you serve
  P.hostile[f]=G.day+7;let p=t.hostileRows();ok(p.includes(t.FACS[f].n)&&p.includes('until day '+(G.day+7)+' (7 days left)')&&/whom you serve/.test(p),'under contract the Journal names it, till when, and the war');
  P.fac=null;P.hostile={};if(r0)W.rel[t.rk(f,g)]=r0;else delete W.rel[t.rk(f,g)];ok(t.hostileRows()==='','no one hostile: nothing shown');P.hostile[f]=G.day+1;ok(t.realmsPage().includes('(1 day left)'),'on its page');
  {const q=t.TOWNS.find(q=>q!==z&&q.owner),own=q.owner;q.owner=null;t.KNOWLEDGE.holding(q);const p=t.realmsPage();ok(p.includes(q.name)&&p.includes('the free folk, local'),'a holding of the free folk known: the page drawn, and it named so');q.owner=own;t.KNOWLEDGE.holding(q)}}
 calm();
 }finally{window.log=log0;t.WORLD_BATTLE.on=wb0;t.SEAMLESS.on=sm0;TW.of.clear()}
});
