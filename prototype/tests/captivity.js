'use strict';
// Captivity (world/captivity.js, doc/CAPTIVITY_DESIGN.md phase 1): beaten, you may get away or be taken; taken, you pay, persuade,
// serve, wait for your realm or refuse; freed near a holding, it costs by the way out; your scattered soldiers find you again;
// what they took is in their stash (phase 3), won back by clearing or raiding it or from a fence, sold off after a month.
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,W=t.W,C=t.Captivity,X=t.CAPTIVITY;Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;
 const rnd=Math.random,roll=v=>{window.Math.random=()=>v},panel=()=>document.getElementById('panel').innerHTML;
 const band=()=>{const b=t.asParty({kind:'bandits',troops:Array(6).fill('militia'),x:P.x+30,y:P.y,cool:0});t.bandits.push(b);return b};
 const setup=()=>{Kit.world();C.held=null;C.scattered=[];P.quests=[];P.troops={hum_foot:8};P.gold=400;P.hp=t.vitals()[0];P.fac=null;P.gear.mount=null;const gid=Object.keys(t.ITEMS).find(k=>t.ITEMS[k].slot==='weapon');t.invAdd('gear',gid,1);t.invAdd('gear',gid,1);t.invAdd('gear',gid,1)};
 const lose=e=>{t.startEncounter(e);t.concludeEncounter(false,{},0,true,[],null,{})};
 const gearN=()=>P.inv.filter(s=>s&&s.k==='gear').reduce((n,s)=>n+(s.n||1),0);
 // (the guard changes: a watch at once, as the map's hours bring it, then the talk with him; your service, or the wait for your realm's
 // money, lived to its end: world/captive.js, checked on its own in tests/heldlive.js)
 const wait=()=>{if(!C.held?.prison)return;C.watch();if(C.held?.prison)C.cell()},later=h=>{G.clock+=h*t.DAY/24;t.Captive.step(.03)};
 const serve=()=>{t.act('held-serve');const w=C.held?.work;if(!w)return 0;const h=w.until-t.Clock.hours();later(h+.01);return h};
 const off=a=>{const b=document.querySelector('[data-act="'+a+'"]');return !b||b.disabled};// (a choice you cannot take now: told with its reason, no button)
 const sells=C.sells;C.sells=()=>false;// (no sale but where it is tested: below)
 // (a band stripping you as it takes you, band.strip: off for the checks written before it, a captor's ways as they were, with a band
 // as the captor at hand; on for its own, at the end)
 const strip0=X.band.strip;X.band.strip=false;
 try{
  // ---- who takes you
  ok(t.Captivity.captor({kind:'monster',ref:{}})===null&&C.captor({kind:'party',ref:{kind:'bandits'}}).k==='band'&&C.captor({kind:'lord',ref:W.lords[0]}).k==='lord','beasts take no captives; a band and a lord do');
  // ---- left for dead by beasts: no gold taken, where you fell
  setup();{const m=t.asMonster({id:'wolf',n:2,lv:1,x:P.x+30,y:P.y,cool:0});W.monsters=[m];const x=P.x,g=P.gold;roll(.5);lose({kind:'monster',ref:m,lv:1,list:m.troops.slice(),allies:[],foes:[]});window.Math.random=rnd;
   ok(P.gold===g&&Math.hypot(P.x-x,P.y-0-P.y)<1&&P.hp<=Math.round(t.vitals()[0]*X.beast.hp)&&!C.held&&/Left for dead/.test(panel()),'beaten by beasts: left for dead where you fell, badly hurt, your gold untouched');t.act('cont')}
  // ---- the escape: better mounted and by night, worse with riders after you
  setup();{const e={list:Array(6).fill('militia')},base=C.escapeChance(e);P.gear.mount=Object.keys(t.ITEMS).find(k=>t.ITEMS[k].slot==='mount');G.clock=t.DAY*.9;const better=C.escapeChance(e);P.gear.mount=null;G.clock=t.DAY*.2;const worse=C.escapeChance({list:Array(6).fill('hum_knight')});
   ok(base>.15&&base<.4&&better>base&&worse<base,'getting away: about 1 in 4 on foot by day ('+Math.round(base*100)+'%), better mounted at night ('+Math.round(better*100)+'%), worse with riders after you ('+Math.round(worse*100)+'%)')}
  // ---- got away: a quarter of your gold, your soldiers scattered; some find you within days
  setup();{const b=band();roll(0);lose({kind:'party',ref:b,n:6,list:b.troops.slice(),band:'bandits'});window.Math.random=rnd;
   ok(!C.held&&P.gold===300&&!t.troopCount()&&C.scattered.length&&/slip away/.test(panel()),'got away in the rout: a quarter of your gold lost, your soldiers scattered ('+C.scattered.map(s=>s.n).join()+' may come back)');t.act('cont');
   const back=C.scattered.reduce((n,s)=>n+s.n,0);G.clock+=t.DAY*4;C.hour();ok(!C.scattered.length&&t.troopCount()===back&&back>0&&back<8,'within days '+back+' of the 8 find you again; the rest are lost')}
  // ---- taken: the page, after the battle's
  setup();let b=band();roll(.99);lose({kind:'party',ref:b,n:6,list:b.troops.slice(),band:'bandits'});window.Math.random=rnd;
  ok(C.held&&C.held.k==='band'&&P.gold===400&&/taken by the bandits/.test(panel()),'taken by the bandits: your gold is still on you, for now');
  t.act('cont');ok(G.mode==='dialog'&&/Taken captive/.test(panel())&&document.querySelector('[data-act="held-pay"]')&&document.querySelector('[data-act="held-persuade"]')&&document.querySelector('[data-act="held-serve"]')&&!document.querySelector('[data-act="held-realm"]')&&document.querySelector('.nav [data-act="held-refuse"]'),'their page: pay, persuade, ride with the band; no realm to pay for you; Refuse its way out');
  {const r=C.held.ransom;roll(.99);t.act('held-persuade');window.Math.random=rnd;ok(C.held&&C.held.ransom>r&&!document.querySelector('[data-act="held-persuade"]'),'your words fail: the ransom harsher ('+r+' → '+C.held.ransom+'g), and no second try')}
  {const r=C.held.ransom,g0=gearN();t.act('held-pay');ok(!C.held&&P.gold===400-r&&gearN()<g0&&!t.troopCount()&&t.Spatial.nearestHolding(P.x,P.y)&&/near/.test(panel()),'pay the ransom: free near a holding, '+r+'g and '+(g0-gearN())+' piece(s) from your bag gone, your soldiers scattered');t.act('dlg-ok')}
  // ---- now and then they do not bargain: straight into their prison, their ask on its page
  {setup();const l=W.sites.find(s=>s instanceof t.Lair&&!s.cleared&&!s.within);P.x=l.x+3*t.TILE;P.y=l.y;const b=band(),ch=C.straight({k:'band'});let k=0;const seq=[.99,0];window.Math.random=()=>seq[k++]??.99;lose({kind:'party',ref:b,n:6,list:b.troops.slice(),band:'bandits'});window.Math.random=rnd;
   ok(C.held&&C.held.prison&&/They do not bargain: straight into/.test(panel()),'taken by the bandits, who do not bargain ('+Math.round(ch*100)+'% of the time): straight into their prison');
   t.act('cont');ok(G.mode==='dialog'&&/<b>In (their cage|the pit)\.?<\/b>/i.test(panel())&&/No talk of ransom/.test(panel())&&!document.querySelector('[data-act="held-persuade"]')&&document.querySelector('[data-act="held-pay"]')&&document.querySelector('[data-act="held-break"]'),'its page: no persuading, no riding with them; pay their ask, break out, bribe, or wait');
   const lv=W.lords[0],r=t.Relations.withYou(lv);ok(C.straight({k:'lord',id:lv.id})<=X.straight.lord+.001,'a lord '+Math.round(C.straight({k:'lord',id:lv.id})*100)+'%, a realm\u2019s men '+Math.round(C.straight({k:'realm'})*100)+'%, a broker never ('+C.straight({k:'broker'})+')');C.held=null;t.hidePanel()}
  // ---- persuaded: a fine
  setup();b=band();roll(.99);lose({kind:'party',ref:b,n:6,list:b.troops.slice(),band:'bandits'});t.act('cont');roll(0);t.act('held-persuade');window.Math.random=rnd;ok(!C.held&&P.gold===400-Math.floor(400*X.persuade.fine),'persuaded: let go for a fine');t.act('dlg-ok');
  // ---- where a band keeps you: a lair of its own kind, never a goblin camp for men (the owner, 2026-11-08: "I got captured by human
  // bandit but then I was sent to goblin camp")
  {const gc=W.sites.find(x=>x instanceof t.GoblinCamp&&!x.cleared),hl=W.sites.find(x=>x instanceof t.Lair&&x.bandKind==='bandits'&&!x.cleared&&!x.within);
   if(gc&&hl){const x0=hl.x,y0=hl.y,p0=[P.x,P.y];try{P.x=gc.x+t.TILE;P.y=gc.y;hl.x=gc.x+8*t.TILE;hl.y=gc.y;
     const men=C.placeOf(C.captor({kind:'party',ref:{kind:'bandits'}})),gob=C.placeOf(C.captor({kind:'party',ref:{kind:'goblins'}})),at=C.placeOf(C.captor({kind:'camp',ref:gc}));
     ok(men&&men.i===hl.i&&gob&&gob.i===gc.i&&at&&at.i===gc.i&&C.captor({kind:'camp',ref:gc}).band==='goblins','bandits take you to their own '+hl.name+', never the goblins\' '+gc.name+' a step nearer; goblins to theirs; taken at a camp, held there')}
   finally{hl.x=x0;hl.y=y0;P.x=p0[0];P.y=p0[1]}}else ok(false,'a goblin camp and a bandits\' lair to test')}
  // ---- nor to another kind of men's (the owner, 2026-11-29: "Why i saw two bandit group figthing eachother?"; option 3: captors keep
  //  you at a lair of their own kind only): a raiders' hideout nearer than the bandits' is passed by; with none of their own kind
  //  near, no place (held where you fell)
  {const rl=W.sites.find(x=>x instanceof t.Lair&&x.bandKind==='raiders'&&!x.cleared&&!x.within),bl=W.sites.find(x=>x instanceof t.Lair&&x.bandKind==='bandits'&&!x.cleared&&!x.within);
   if(rl&&bl){const r0=[rl.x,rl.y],b0=[bl.x,bl.y],p0=[P.x,P.y],far=W.sites.filter(x=>x instanceof t.Lair&&x!==rl&&x!==bl&&!x.cleared&&!x.within),was=far.map(x=>x.within);
    try{for(const x of far)x.within=true;P.x=rl.x+t.TILE;P.y=rl.y;bl.x=rl.x+8*t.TILE;bl.y=rl.y;const cb=C.captor({kind:'party',ref:{kind:'bandits'}}),cr=C.captor({kind:'party',ref:{kind:'raiders'}}),a=C.placeOf(cb),r=C.placeOf(cr);
     bl.x=rl.x+(X.stash.near+40)*t.TILE;const none=C.placeOf(cb);
     ok(a&&a.i===bl.i&&r&&r.i===rl.i&&none===null&&t.armyRelation(t.asParty({kind:'bandits',troops:['militia'],x:0,y:0}),t.SiteLife.force(rl))<0,'bandits pass the raiders\' '+rl.name+' a step off for their own '+bl.name+' 8 tiles on; raiders keep you at theirs; no lair of their own kind within '+X.stash.near+' tiles: no place, held where you fell (the two kinds are foes in a fight)')}
    finally{far.forEach((x,i)=>x.within=was[i]);rl.x=r0[0];rl.y=r0[1];bl.x=b0[0];bl.y=b0[1];P.x=p0[0];P.y=p0[1]}}else info('no raiders\' and bandits\' lairs both in this world: not checked')}
  // ---- serving the band: hours of it, their raids are yours
  setup();b=band();roll(.99);lose({kind:'party',ref:b,n:6,list:b.troops.slice(),band:'bandits'});t.act('cont');window.Math.random=rnd;{t.addHonor(t.FIDS[0],30,true);const h0=t.honorWith(t.FIDS[0]),g0=gearN(),h=serve();
   ok(!C.held&&h>=X.serve.band[0]-.1&&h<=X.serve.band[1]&&t.honorWith(t.FIDS[0])<h0&&P.gold===400&&gearN()===g0,'riding with the band for '+Math.round(h)+' hours: honour lost with every realm, your gold and gear kept (and no wages while you are held)');t.act('dlg-ok')}
  // ---- your realm pays
  setup();{const f=t.FIDS[0],lord=W.lords.find(l=>l.fac!==f&&!t.atWar(l.fac,f));P.fac=f;t.addHonor(f,40-t.honorWith(f),true);lord.dead=false;lord.inside=null;lord.fight=null;roll(.99);lose({kind:'lord',ref:lord,list:lord.troops.slice()});window.Math.random=rnd;
   {t.act('cont');ok(document.querySelector('[data-act="held-realm"]')&&!document.querySelector('[data-act="held-serve"]'),'held by a lord: your realm may pay for you; you serve no other while you serve it');t.act('held-realm');const h=C.held.paid-t.Clock.hours();ok(C.held.prison&&h>=X.realm.hours[0]-.1&&/money is on its way/.test(panel()),'you wait for it in their cage, '+Math.round(h)+' hours');t.act('held-wait');later(h+.01);ok(!C.held&&P.gold>=400,'then your realm pays: free, none of your gold taken');t.act('dlg-ok')}
   P.fac=null}
  // ---- prisons by kind (data/prisons.js; doc/PRISONS_DESIGN.md phase 1): each its name; a lock-up easier than a dungeon, walls harder
  {const tw=['village','town','city','castle'].map(k=>t.TOWNS.find(x=>x.kind===k)).filter(Boolean),pk=x=>C.prisonOf({k:'realm',at:{k:'holding',town:x.name}}),ps=tw.map(pk);
   ok(tw.length>=2&&ps.every((p,i)=>p.name===t.PRISONS[tw[i].kind].name&&p.title==='In the '+p.name+' of '+tw[i].name),'a prison by its holding’s kind: '+ps.map(p=>p.title).join(', '));
   ok(ps[0].brk>ps[ps.length-1].brk&&C.prisonOf({k:'broker',at:{k:'holding',town:tw[0].name}})===null,'the '+ps[0].name+' easier to break out of ('+ps[0].brk.toFixed(2)+') than the '+ps[ps.length-1].name+' ('+ps[ps.length-1].brk.toFixed(2)+'); a broker keeps his own cage');
   const x=tw[0],w0=x.wall;x.wall=3;const hard=pk(x).brk;x.wall=0;const soft=pk(x).brk;x.wall=w0;ok(hard<soft,'its walls make it harder')}
  // ---- at war (PRISONS_DESIGN.md §4): held in their prison at the war price; no persuading, serving or release by time; your
  // realm's ransom from its treasury, a lord's parole, peace
  {const f=t.FIDS[0],g=t.FIDS.find(x=>x!==f),war=(s)=>{W.rel[t.rk(f,g)]={s,since:G.day}};
   const pow=(hon=40)=>{setup();war('war');P.fac=f;t.addHonor(f,hon-t.honorWith(f),true);const lord=W.lords.find(l=>l.fac===g&&!l.dead);lord.inside=null;lord.fight=null;roll(.99);lose({kind:'lord',ref:lord,list:lord.troops.slice()});window.Math.random=rnd;return lord};
   try{const lord=pow(),h=C.held,town=h&&t.townBy(h.at?.town);
    ok(h&&h.war&&h.prison&&town&&town.owner===g&&/a prisoner of war/.test(panel()),'taken by '+lord.name+' at war: a prisoner of war, to '+(town&&town.name)+' (walls '+(town&&t.wallOf(town))+')');
    ok(Math.abs(h.ransom-C.ransomOf({k:'lord'})*X.war.price)<=5,'the war price: '+h.ransom+'g, '+X.war.price+' times a lord’s ransom');
    t.act('cont');ok(/In the .+ of /.test(panel())&&/war price/.test(panel())&&!document.querySelector('[data-act="held-persuade"]')&&!document.querySelector('[data-act="held-serve"]'),'straight to the prison: no persuading, no serving; pay the war price');
    roll(.99);for(let i=0;i<X.prison.watches+10&&C.held;i++){war('war');wait()}window.Math.random=rnd;ok(C.held&&C.held.prison.offer===h.ransom,'no release by time: still held after '+(X.prison.watches+10)+' watches, the price as dear');
    const pay=window.payRealm;let paid=null;window.payRealm=(r,gold,...a)=>r===f&&gold===h.ransom?(paid=[r,gold],true):pay(r,gold,...a);try{war('war');roll(0);wait()}finally{window.payRealm=pay;window.Math.random=rnd}
    ok(!C.held&&/your war price/.test(panel())&&paid&&paid[0]===f&&paid[1]===h.ransom,'your realm pays the war price from its treasury: free');t.act('dlg-ok');
    pow(0);t.act('cont');ok(C.paroleChance(C.held)===0,'a lord who thought little of you gives no parole');C.held.rel=60;const g0=gearN(),p=C.paroleChance(C.held);war('war');roll(0);wait();window.Math.random=rnd;
    ok(!C.held&&/on your word/.test(panel())&&gearN()===g0,'a lord who thought well of you ('+Math.round(p*100)+'% a watch) lets you go on your word, your bag untouched');t.act('dlg-ok');
    pow(0);t.act('cont');war('peace');roll(.99);wait();window.Math.random=rnd;ok(!C.held&&/peace/.test(panel()),'peace: their prisoners are let go');t.act('dlg-ok')
   }finally{war('peace');P.fac=null;window.Math.random=rnd}}
  // ---- refusing: their cage, a day at a time (phase 2)
  const caged=(seq)=>{setup();const b=band();let k=0;window.Math.random=()=>seq?seq[k++]??.99:.99;lose({kind:'party',ref:b,n:6,list:b.troops.slice(),band:'bandits'});t.act('cont');t.act('held-refuse');return C.held&&C.held.prison};
  {const q=caged();ok(q&&q.n===1&&q.hidden===Math.floor(400*X.prison.hidden)&&/In their cage/i.test(panel())&&document.querySelector('.nav [data-act="held-wait"]')&&document.querySelector('[data-act="held-break"]')&&document.querySelector('[data-act="held-bribe"]')&&/Talk with the other prisoners/.test(panel()),'refused: their cage, '+q.hidden+'g hidden on you; break out, bribe, talk, pay, or wait');
   const o0=q.offer;wait();ok(q.n===2&&q.offer<o0,'the guard changes, and what they ask comes down ('+o0+' → '+q.offer+'g)');
   {const key=C.held.at&&t.Prisons.keyOf(C.held.at),alone=!C.fellows(C.held);t.act('held-talk');ok(alone&&!q.talked&&q.n===2&&off('held-talk')&&/No one else is held here/.test(panel()),'no one else held there: no one to talk with');
    if(key){t.Prisons.put(key,{k:'men',type:'militia',n:3,keep:'band'});C.cell()}}
   t.act('held-talk');const told=/A prisoner tells you of/.test(panel());t.act('held-talk');ok(told&&q.talked&&q.n===2&&off('held-talk'),'others held there: talking with them, news of a lord (he is known now), once a watch');
   P.hp=t.vitals()[0];const hp=P.hp;t.act('held-break');ok(q.guard===1&&P.hp<hp&&q.n===2&&q.tried&&off('held-break'),'caught breaking out: beaten, watched closer, and no second try till the guard changes');
   for(let i=0;i<40&&C.held;i++)wait();window.Math.random=rnd;ok(!C.held&&P.gold===q.hidden&&gearN()===0&&!t.troopCount()&&!C.scattered.length&&/turn you out/.test(panel()),'after '+X.prison.watches+' watches they turn you out: only the gold you hid, no gear in your bag, no soldiers');t.act('dlg-ok')}
  {const q=caged();window.Math.random=()=>0;t.act('held-break');window.Math.random=rnd;ok(!C.held&&P.gold===q.hidden&&/over the wall/.test(panel()),'breaking out: free, with only the gold you hid');t.act('dlg-ok')}
  {const q=caged(),cost=C.bribe(q).cost,hid=q.hidden;window.Math.random=()=>0;t.act('held-bribe');window.Math.random=rnd;ok(!C.held&&P.gold===hid-cost&&/unbarred/.test(panel()),'a bribed guard ('+cost+'g of what you hid) leaves the door unbarred');t.act('dlg-ok')}
  {const q=caged(),cost=C.bribe(q).cost,hid=q.hidden,g0=q.guard;ok(C.bribe({...q,offer:q.offer*4}).cost>cost,'a guard asks the more, the more you are worth to them');
   window.Math.random=()=>.99;t.act('held-bribe');window.Math.random=rnd;ok(C.held&&q.hidden===hid&&q.guard===g0&&/shakes his head/.test(panel()),'a guard who will not take it: you keep your coin');q.tried=false;
   let k=0;window.Math.random=()=>[.99,0][k++]??.99;t.act('held-bribe');window.Math.random=rnd;ok(C.held&&q.hidden===hid-cost&&q.guard===g0+1&&/tells his captain/.test(panel()),'one who tells his captain: your coin gone, and they watch you closer');
   for(let i=0;i<40&&C.held;i++)wait();window.Math.random=rnd;t.act('dlg-ok')}
  {const q=caged(),o=q.offer;t.act('held-pay');window.Math.random=rnd;ok(!C.held&&P.gold===400-o,'or pay what they ask, and they let you out');t.act('dlg-ok')}
  // (your companions: each tries to get away as you are taken; those who do may break you out)
  {P.comps={brann:{ap:5,role:''}};t.compInit('brann');const q=caged([.99,0]);ok(C.held.away.includes('brann'),'Brann got away as you were taken');
   window.Math.random=()=>0;wait();window.Math.random=rnd;ok(!C.held&&/come for you in the night/.test(panel())&&/who got away, finds you/.test(panel()),'and comes for you in the night: broken out');t.act('dlg-ok');P.comps={}}
  // (your realm may pay while you wait)
  {const f=t.FIDS[0];P.fac=f;t.addHonor(f,40-t.honorWith(f),true);const q=caged();P.fac=f;window.Math.random=()=>0;wait();window.Math.random=rnd;ok(!C.held&&/pay for you/.test(panel()),'your realm pays for you while you wait');t.act('dlg-ok');P.fac=null}
  // (a save made in the cage keeps the cage)
  {caged();window.Math.random=rnd;const s=JSON.stringify(C.save());C.held=null;C.load(JSON.parse(s));ok(C.held?.prison?.n===1,'a save in the cage keeps the cage');t.hidePanel();G.mode='world';G.modal=false;C.open();ok(/<b>In (their cage|the pit)\.?<\/b>/i.test(panel()),'loaded: back in their cage (a camp\'s or a hideout\'s pit, by the band\'s nearest site)');C.held=null;t.hidePanel()}
  // ---- the traits (phase 4): Slippery, Silver Tongue, Old Soldier
  setup();{const e={list:Array(6).fill('militia')},c={k:'band',name:'the bandits'},TR=X.traits,ch=C.escapeChance(e),pc=C.persuadeChance(c),rs=C.ransomOf(c),q={help:0,guard:0},bc=C.breakChance(q);
   P.perks=['slippery'];ok(Math.abs(C.escapeChance(e)-ch-TR.slippery.escape)<1e-9&&C.breakChance(q)>bc,'Slippery: +'+Math.round(TR.slippery.escape*100)+'% to get away, an easier break-out');
   P.perks=['silver'];ok(Math.abs(C.persuadeChance(c)-pc-TR.silver)<1e-9,'Silver Tongue: easier to talk round');
   P.perks=['oldsoldier'];ok(C.ransomOf(c)<rs,'Old Soldier: a smaller ransom ('+rs+' → '+C.ransomOf(c)+'g)');
   const b=band();roll(.99);lose({kind:'party',ref:b,n:6,list:b.troops.slice(),band:'bandits'});window.Math.random=rnd;t.act('cont');const g0=gearN();roll(.99);const sh=serve();window.Math.random=rnd;
   ok(sh<=Math.ceil(X.serve.band[1]*TR.oldsoldier.serve),'and half the service ('+Math.round(sh)+' hours)');t.act('dlg-ok');
   setup();P.perks=['oldsoldier'];const b2=band();roll(.99);lose({kind:'party',ref:b2,n:6,list:b2.troops.slice(),band:'bandits'});t.act('cont');const g1=gearN();t.act('held-pay');window.Math.random=rnd;
   ok(g1-gearN()===X.light[1]-1,'and a piece fewer from your bag ('+(g1-gearN())+')');t.act('dlg-ok');P.perks=[]}
  {P.perks=[];const N=['slippery','silver','oldsoldier'].map(k=>Object.values(t.TREE).find(n=>n.m&&n.m.perk===k));ok(N.every(n=>n&&n.prof&&t.PROF_TREE[n.prof]),'each trait is a node of a proficiency\'s tree: '+N.map(n=>n&&n.n+' ('+t.SKILLS[n.prof].n+')').join(', '))}
  // ---- where they keep you, and where you come out
  {caged();ok(C.held.at===null||C.held.at.k==='site','a band takes you to a camp or hideout of theirs near, if there is one')}
  {setup();const l=W.sites.find(s=>s instanceof t.Lair&&!s.cleared&&!s.within);P.x=l.x+3*t.TILE;P.y=l.y;const b=band();roll(.99);lose({kind:'party',ref:b,n:6,list:b.troops.slice(),band:'bandits'});window.Math.random=rnd;
   const d=Math.hypot(P.x-l.x,P.y-l.y)/t.TILE;ok(C.held.at?.i===l.i&&d<4&&/to (the|their) .+ at the /.test(panel()),'taken: carried to the '+l.name+' ('+d.toFixed(1)+' tiles off it)');t.act('cont');
   t.act('held-refuse');const q=C.held.prison;
   // (too hurt to try, a watch heals; in chains after two tries)
   P.hp=Math.round(t.vitals()[0]*.2);C.cell();ok(off('held-break')&&/Too hurt/.test(panel()),'too hurt to break out');const h0=P.hp;t.act('held-break');ok(!q.tried&&P.hp===h0,'and trying does nothing');
   wait();ok(P.hp>h0,'a watch in the cage heals a little ('+h0+' → '+P.hp+', food '+t.supplyNow().foodDays+'d)');
   P.hp=t.vitals()[0];roll(.99);t.act('held-break');P.hp=t.vitals()[0];q.tried=false;t.act('held-break');window.Math.random=rnd;ok(q.fails===2&&off('held-break')&&/in chains/i.test(panel()),'two tries caught: in chains, no more break-outs');
   q.fails=0;q.tried=false;P.hp=t.vitals()[0];roll(0);t.act('held-break');window.Math.random=rnd;const o=Math.hypot(P.x-l.x,P.y-l.y)/t.TILE;ok(!C.held&&o>=X.release.out-1.5,'broken out: a way off their camp, alone ('+o.toFixed(1)+' tiles)');t.act('dlg-ok')}
  {setup();const l=W.sites.find(s=>s instanceof t.Lair&&!s.cleared&&!s.within);P.x=l.x+3*t.TILE;P.y=l.y;const b=band();roll(.99);lose({kind:'party',ref:b,n:6,list:b.troops.slice(),band:'bandits'});window.Math.random=rnd;t.act('cont');
   t.act('held-pay');const o=Math.hypot(P.x-l.x,P.y-l.y)/t.TILE;ok(!C.held&&o<4,'ransomed: let go at their camp ('+o.toFixed(1)+' tiles)');t.act('dlg-ok')}
  {setup();const f=t.FIDS[0],home=t.TOWNS.find(x=>x.owner===f);C.held={k:'realm',fac:t.FIDS[1],name:'the men of the '+t.FACS[t.FIDS[1]].n,at:{k:'holding',town:t.TOWNS.find(x=>x.owner===t.FIDS[1]).name},away:[]};P.fac=f;const held=t.townBy(C.held.at.town);C.free('light','Paid.');
   const o=Math.hypot(P.x-held.x,P.y-held.y)/t.TILE;ok(o<X.release.far+6,'your realm pays: let go where they held you, by '+held.name+' ('+o.toFixed(1)+' tiles), not carried home');t.act('dlg-ok');P.fac=null}
  // ---- sold on to a ransom broker: far off, all but your hidden gold kept by the band, a dearer price, his shorter cage
  {setup();P.comps={brann:{ap:5,role:''}};t.compInit('brann');const l=W.sites.find(s=>s instanceof t.Lair&&!s.cleared&&!s.within);P.x=l.x+3*t.TILE;P.y=l.y;const b=band();
   let k=0;const seq=[.99,0];window.Math.random=()=>seq[k++]??.99;lose({kind:'party',ref:b,n:6,list:b.troops.slice(),band:'bandits'});t.act('cont');t.act('held-refuse');const q=C.held.prison,base=C.ransomOf({k:'band'});ok(C.held.away.includes('brann'),'Brann got away as you were taken');
   C.sells=()=>true;window.Math.random=()=>.99;wait();window.Math.random=rnd;C.sells=()=>false;const h=C.held,town=h&&t.townBy(h.town),far=town&&Math.hypot(town.x-l.x,town.y-l.y)/t.TILE;
   ok(h&&h.k==='broker'&&town.T.broker&&Math.hypot(P.x-town.x,P.y-town.y)<8*t.TILE&&/Sold/.test(panel()),'sold to the ransom broker of '+(town&&town.name)+', carried there ('+(far|0)+' tiles from their camp)');
   ok(P.gold===q.hidden&&!t.troopCount()&&P.quests.some(x=>x.type==='stash'&&x.holder.k==='site'&&x.holder.i===l.i),'the band keeps all but the '+q.hidden+'g you hid, in its stash (a quest marks it)');
   ok(h.ransom===Math.round(base*X.sold.price/5)*5&&!h.away.length&&/lose[s]? track/.test(panel()),'his price is dearer ('+h.ransom+'g); Brann loses track of you');
   ok(document.querySelector('[data-act="held-serve"]')?.textContent.includes('Work off')&&Math.abs(C.persuadeChance(h)-C.persuadeChance({k:'band'})*X.sold.persuade)<.2,'his page: work off your price; harder to talk round');
   t.act('held-refuse');ok(C.held.prison.hidden===q.hidden&&C.limit(C.held)===X.sold.watches&&C.breakChance(C.held.prison)<C.breakChance({help:0,guard:0})+.001,'his cage: your hidden gold still on you, '+X.sold.watches+' watches, better kept');
   P.quests=[];P.gold=2000;t.act('held-pay');ok(!C.held&&Math.hypot(P.x-town.x,P.y-town.y)<8*t.TILE&&!P.quests.some(x=>x.type==='stash'),'paid: let go at his town; no stash for what a merchant takes');t.act('dlg-ok');P.comps={}}
  {const c={k:'band',ransom:100},q={offer:100,hidden:0};let r=.11;window.Math.random=()=>r;const a=sells.call(C,c,q);q.offer=50;const b2=sells.call(C,c,q);window.Math.random=rnd;ok(!a&&b2,'more likely sold once their ask is at its floor')}
  // ---- let go by a realm (served, ransomed, fined): the score settled; broken out: not
  {const f=t.FIDS[0],town=t.TOWNS.find(x=>x.owner===f),h=t.Timed.of(P,'hostile'),wrong=()=>{h.set(f,20);town.crime={until:G.day+10,fine:50}};
   setup();wrong();C.held={k:'realm',fac:f,name:'the men of the '+t.FACS[f].n,since:G.day,ransom:100,tried:[],away:[]};C.cv=null;const hon=t.honorWith(f);serve();
   ok(!C.held&&!h.has(f)&&!t.crimeAt(town)&&/hold nothing against you/.test(panel()),'served them: the '+t.FACS[f].n+' hostile no more, your crime at '+town.name+' forgiven');ok(t.honorWith(f)===hon,'and no honour won back for it: a debt paid earns no praise');t.act('dlg-ok');
   setup();wrong();C.held={k:'realm',fac:f,name:'the men',since:G.day,ransom:100,tried:[],away:[],prison:{n:2,guard:0,hidden:0,offer:100,talked:false,help:0,event:''}};C.free('broke','Out.');
   ok(h.has(f)&&t.crimeAt(town),'broken out: they still want you');t.act('dlg-ok');h.clear(f);town.crime=null}
  // ---- let go by a realm at war with yours: far from its gate
  {const f=t.FIDS[0],g=t.FIDS.find(x=>x!==f),town=t.TOWNS.find(x=>x.owner===f),w0=t.W.rel[t.rk(f,g)];setup();P.fac=g;t.W.rel[t.rk(f,g)]={s:'war',since:G.day};
   C.held={k:'realm',fac:f,name:'the men',since:G.day,ransom:100,tried:[],away:[],at:{k:'holding',town:town.name}};C.cv=null;P.gold=500;t.act('held-pay');
   const d=Math.hypot(P.x-town.x,P.y-town.y)/t.TILE;ok(!C.held&&d>=X.release.far-3,'at war with your realm: let go far from '+town.name+' ('+d.toFixed(1)+' tiles)');t.act('dlg-ok');t.W.rel[t.rk(f,g)]=w0;P.fac=null}
  // ---- their stash (phase 3): what they took, in a camp or hideout of theirs near; a quest marks it; cleared, most of it back
  const stashOf=()=>P.quests.find(q=>q.type==='stash'),atLair=()=>{const l=W.sites.find(s=>s instanceof t.Lair&&!s.cleared&&!s.within);P.x=l.x+3*t.TILE;P.y=l.y;return l};
  const ransomed=()=>{setup();const l=atLair(),b=band();roll(.99);lose({kind:'party',ref:b,n:6,list:b.troops.slice(),band:'bandits'});window.Math.random=rnd;t.act('cont');const r=C.held.ransom;t.act('held-pay');return {l,r,q:t.Quest.as(stashOf())}};
  {const {l,r,q}=ransomed();ok(q&&q.gold===r&&q.gear.length>=1&&q.holder.k==='site'&&q.holder.i===l.i&&q.seek().x===l.x&&/a quest marks it/.test(panel()),'ransomed: the '+r+'g and '+q.gear.length+' piece(s) they took are in the '+l.name+', marked');t.act('dlg-ok');
   const g=P.gold,n=gearN();t.worldEmit('site:cleared',{site:l});ok(!stashOf()&&P.gold===g+r&&gearN()===n+q.gear.length,'their camp cleared the same day: all of it back')}
  // (less as they spend it: all of it the day it is taken, stash.back's second from stash.fade days on)
  {const [a,z]=X.stash.back,F=X.stash.fade;ok(C.stashShare(0)===a&&Math.abs(C.stashShare(F/2)-(a+z)/2)<1e-9&&C.stashShare(F)===z&&C.stashShare(F*3)===z,'a stash: '+a*100+'% the day it is taken, '+Math.round((a+z)*50)+'% after '+F/2+' days, '+z*100+'% from '+F+' on');
   const {l,r,q}=ransomed();t.act('dlg-ok');const g=P.gold,n=gearN(),d0=G.day;G.day=q.since+F;try{ok(/75% of it is there still/.test(q.todo()),'the quest tells what is left');t.worldEmit('site:cleared',{site:l})}finally{G.day=d0}
   ok(!stashOf()&&P.gold===g+Math.round(r*z)&&gearN()===n+Math.round(q.gear.length*z),'cleared '+F+' days on: '+z*100+'% of it back')}
  // (a fence in a tavern sells your gear back; the gold still waits in their stash)
  {const {q}=ransomed();t.act('dlg-ok');const town=t.TOWNS.find(x=>x.T.broker)||t.TOWNS[0];t.enterTown(town);t.act('tab','tavern');const p=C.fencePrice(q),g=P.gold,n=gearN(),k=q.gear.length;
   ok(document.querySelector('[data-act="held-fence"]')&&/A fence/.test(panel()),'a fence in the tavern has your gear');t.act('held-fence',q.id);
   ok(P.gold===g-p&&gearN()===n+k&&!q.gear.length&&stashOf()&&/A fence/.test(panel())===false,'bought back for '+p+'g: all '+k+' piece(s); the gold is still in their stash');t.toWorld();
   // (a full bag: nothing bought, nothing paid; the fence keeps it. A review of the rules, 2026-11-11: it paid the whole and lost the gear)
   {const {q}=ransomed();t.act('dlg-ok');const town=t.TOWNS.find(x=>x.T.broker)||t.TOWNS[0];t.enterTown(town);t.act('tab','tavern');while(t.invAdd('good','iron',50)>0);const g=P.gold,k=q.gear.length;t.act('held-fence',q.id);
    ok(k>0&&P.gold===g&&q.gear.length===k&&stashOf(),'a full bag at the fence: nothing bought, nothing paid, your '+k+' piece(s) still his to sell you');t.toWorld();P.inv=P.inv.map(x=>x&&x.k==='good'&&x.id==='iron'?null:x);P.quests=P.quests.filter(x=>x.type!=='stash')}
   // (a month on, sold off)
   G.day=q.due+1;q.lapse();ok(!stashOf(),'not taken back in '+X.stash.days+' days: sold off')}
  // (a lord's: in a holding of his realm; raided, won back)
  {setup();const f=t.FIDS[0];C.held={k:'realm',fac:f,name:'the men of the '+t.FACS[f].n};C.free('prison','Out.');const q=t.Quest.as(stashOf()),town=t.townBy(q.holder.town);
   ok(q&&town&&town.owner===f&&q.gold===400&&q.gear.length===gearN()+q.gear.length&&q.deed==='holding:raided','out of their prison: your 400g and all your gear in '+town.name+', a holding of theirs');t.act('dlg-ok');
   const g=P.gold;t.worldEmit('holding:raided',{town});ok(!stashOf()&&P.gold===g+400,'raided the same day: all of it back')}
  // ---- a captivity and the scattered are kept in the save
  setup();b=band();roll(.99);lose({kind:'party',ref:b,n:6,list:b.troops.slice(),band:'bandits'});window.Math.random=rnd;t.act('cont');C.scattered.push({type:'hum_foot',n:2,at:t.Clock.hours()+30});
  {const s=JSON.stringify(C.save());C.held=null;C.scattered=[];C.load(JSON.parse(s));ok(C.held&&C.held.k==='band'&&C.scattered.length===1,'held and scattered come back with a save');t.hidePanel();G.mode='world';G.modal=false;C.hour();ok(G.mode==='dialog'&&/Taken captive/.test(panel()),'loaded while held: the captor’s page opens again');t.act('held-refuse');t.act('dlg-ok')}
  // ---- a band strips you as it takes you (band.strip): your purse and your bag's gear theirs at once, but the coin you hid; so no ransom
  // to pay: talk them round, ride with them, their cage
  X.band.strip=true;
  {const hid=Math.floor(400*X.prison.hidden),taken=()=>{setup();const l=atLair(),b=band(),n=gearN();roll(.99);lose({kind:'party',ref:b,n:6,list:b.troops.slice(),band:'bandits'});window.Math.random=rnd;return{l,n}};
   {const {n}=taken(),h=C.held;ok(h&&h.took&&h.took.gold===400-hid&&h.took.gear.length===n&&P.gold===hid&&gearN()===0&&h.hidden===hid&&/They take your purse, \d+ gold/.test(panel()),'taken by the bandits: your purse ('+(400-hid)+'g) and your bag’s gear ('+n+') theirs at once; the '+hid+'g you hid stays on you');
    t.act('cont');ok(G.mode==='dialog'&&!document.querySelector('[data-act="held-pay"]')&&document.querySelector('[data-act="held-persuade"]')&&document.querySelector('[data-act="held-serve"]')&&document.querySelector('.nav [data-act="held-refuse"]')&&/ask no ransom/.test(panel()),'their page: no ransom to pay; persuade, ride with them, or refuse');
    t.act('held-pay');ok(!!C.held&&P.gold===hid,'and no paying them by another way');
    roll(.99);t.act('held-persuade');window.Math.random=rnd;ok(C.held&&!document.querySelector('[data-act="held-persuade"]')&&!/ask more/.test(panel()),'your words fail: no second try, and no ransom raised');t.act('held-refuse');
    const q=C.held.prison;ok(q&&q.hidden===hid&&!document.querySelector('[data-act="held-pay"]')&&document.querySelector('[data-act="held-bribe"]')&&/ask no ransom/.test(panel()),'their cage: no price to pay; a guard to bribe with what you hid ('+hid+'g)');
    window.Math.random=()=>0;t.act('held-break');window.Math.random=rnd;const sq=t.Quest.as(stashOf());
    ok(!C.held&&P.gold===hid&&sq&&sq.gold===400-hid&&sq.gear.length===n&&sq.since===G.day,'broken out: only what you hid; all they took in their stash, a quest marks it');t.act('dlg-ok')}
   {const {n}=taken();t.act('cont');roll(0);t.act('held-persuade');window.Math.random=rnd;const sq=t.Quest.as(stashOf());
    ok(!C.held&&P.gold===hid&&gearN()===0&&sq&&sq.gold===400-hid&&sq.gear.length===n,'talked round: let go with no fine, but what they took stays theirs (their stash)');t.act('dlg-ok')}
   {const {l,n}=taken();t.act('cont');roll(.99);serve();window.Math.random=rnd;const sq=t.Quest.as(stashOf());
    ok(!C.held&&gearN()===n&&P.gold===hid&&sq&&sq.gold===400-hid&&!sq.gear.length&&/give you back your gear/.test(panel()),'rode with them: your gear given back ('+n+'), your gold theirs still (their stash)');t.act('dlg-ok');
    const g=P.gold;t.worldEmit('site:cleared',{site:l});ok(!stashOf()&&P.gold>g&&P.gold<=g+(400-hid),'their camp cleared days later: most of your gold back ('+(P.gold-g)+' of '+(400-hid)+')')}
   // (a lord is no robber: his page as ever)
   {setup();const f=t.FIDS[0],town=t.TOWNS.find(x=>x.owner===f);C.held={k:'realm',fac:f,name:'the men',since:G.day,ransom:100,tried:[],away:[],at:{k:'holding',town:town.name}};C.cv=null;C.open();
    ok(!C.held.took&&P.gold===400&&document.querySelector('[data-act="held-pay"]'),'a realm’s men take no purse: their ransom to pay, as before');C.held=null;t.hidePanel();G.mode='world';G.modal=false}}
 // ---- freed, you can walk (the owner, 2026-11-18: "When I got captured by bandits and got released I cannot walk"): every way out
 // leaves you on ground you can walk off by the router's own rules (loose: ledges, a bridge's sides, walls, deep water), nothing of
 // before holding you (unbind: a chase, a follow, a camp), and a short walk moves you; a spot boxed in is left for open ground near
 {const walks=()=>{const x0=P.x,y0=P.y;let best=0;for(const [dx,dy] of [[60,0],[-60,0],[0,60],[0,-60]]){P.x=x0;P.y=y0;P.tx=P.ty=null;t.worldMove(x0+dx,y0+dy);for(let i=0;i<150&&G.mode==='world';i++)t.updateWorld(1/30);best=Math.max(best,Math.hypot(P.x-x0,P.y-y0))}P.x=x0;P.y=y0;P.tx=P.ty=null;return best};
  const out=how=>{setup();const b=band();roll(.99);lose({kind:'party',ref:b,n:6,list:b.troops.slice(),band:'bandits'});window.Math.random=rnd;t.act('cont');if(!C.held)return 'not taken';
   G.chase=b;G.follow={o:b,crumbs:[]};P.camp={at:0};
   if(how==='serve')serve();else{t.act('held-refuse');if(how==='time')C.held.prison.n=X.prison.watches+1;else roll(.01);let n=0;while(C.held&&n++<40){const a=[...document.querySelectorAll('#panel [data-act]')].map(e=>e.dataset.act);if(how==='time')wait();else{C.held.prison.tried=false;t.act(a.find(k=>/break/.test(k))||a[a.length-1])}}window.Math.random=rnd}
   const why=C.held?'still held':!C.loose(P.x,P.y)?'boxed in':G.chase||G.follow||P.camp||P.tx!=null?'still bound':'';t.act('dlg-ok');G.encCool=99;return why||(walks()>15?'':'does not walk')};
  for(const how of ['serve','time','broke']){const r=out(how);ok(!r,'freed ('+how+'): on open ground, nothing of before holding you, and you walk'+(r?' ('+r+')':''))}
  // (a spot boxed in, the river beside a bridge (router.js bridgeSide): left for the open ground near, which you walk off)
  {const W0=t.MW*t.MH;let k=-1;for(let i=0;i<W0&&k<0;i++)if(t.bridgeSide(i)&&t.walkTile(i))k=i;
   if(k<0)info('no tile beside a bridge to test the boxed-in spot');else{setup();P.x=(k%t.MW+.5)*t.TILE;P.y=((k/t.MW|0)+.5)*t.TILE;const x0=P.x,y0=P.y,was=C.loose(x0,y0);C.loosen();C.unbind();G.encCool=99;
    ok(!was&&C.loose(P.x,P.y)&&Math.hypot(P.x-x0,P.y-y0)<=X.release.loose.near*t.TILE*1.5&&walks()>15,'a spot boxed in (the river by a bridge): moved '+(Math.hypot(P.x-x0,P.y-y0)|0)+' px to open ground, and you walk')}}
  // (saved while held: on load their page at once, not the map to walk while you are theirs)
  {setup();const b=band();roll(.99);lose({kind:'party',ref:b,n:6,list:b.troops.slice(),band:'bandits'});window.Math.random=rnd;t.act('cont');if(C.held){const d=JSON.parse(JSON.stringify(t.saveRecord()));t.applySave(d);
    ok(C.held&&G.mode==='dialog'&&/held-/.test(panel()),'saved while held: loaded, their page at once (mode '+G.mode+')');serve();t.act('dlg-ok')}}}
 }finally{window.Math.random=rnd;C.held=null;C.scattered=[];C.sells=sells;X.band.strip=strip0}
 // ---- freed at their hideout, you can march off it (the owner, 2026-11-30: "I tapped and it seems my unit cannot move to that
 //      location", captured and released at a hideout): set down clear of its picture's footing (Captivity.offFooting; march.js
 //      siteFooting: walls to your marching men), and a tap 4 tiles off takes your band there
 {const L=t.W.sites.filter(o=>o instanceof t.Lair&&!o.cleared).slice(0,40),m=X.release.clear,SY=['march guides','march','march formations'].map(n=>t.Systems.list.find(q=>q.name===n)),fac=P.fac;let close=0,n=0,went=0,tried=0;
  P.fac=null;try{for(const o of L){o.seen=true;C.release({at:{k:'site',i:o.i,seed:o.seed},fac:null},'paid');n++;const R=t.siteFooting(o);if(R.some(r=>P.x>r.x-m&&P.x<r.x+r.w+m&&P.y>r.y-m&&P.y<r.y+r.h+m))close++;
    if(tried>=12)continue;const g={x:P.x,y:P.y+64};if(!t.walkAt(g.x,g.y))continue;t.worldMove(g.x,g.y);if(P.tx==null)continue;tried++;const d0=Math.hypot(P.tx-P.x,P.ty-P.y),gx=P.tx,gy=P.ty;
    for(let i=0;i<360&&P.tx!=null;i++)for(const z of SY)z.frame(1/30*t.WORLD_PACE*G.speed,1/30);if(P.tx==null||Math.hypot(gx-P.x,gy-P.y)<d0*.5)went++}}
  finally{P.fac=fac;P.tx=P.ty=null}
  ok(n>0&&!close,'freed at a hideout: set down clear of its picture by '+m+' px or more at all '+n+' ('+close+' within it)');
  ok(tried>5&&went>=tried-1,'and a tap 4 tiles off takes your band there: '+went+' of '+tried+' at least half way in 12 s')}
 // ---- the folk of a holding with no realm over it (the owner, 2026-12-31: "When fallen, how many scenarios can happen to my party?
 //      Because i fought the guard but not get captured"): 11 of a world's 23 holdings; you were left for dead, as by beasts
 {const z=t.TOWNS.find(z=>!z.owner&&!z.ruined()),o=W.sites.find(s=>s instanceof t.Outpost&&s.realm&&s.realm!=='player'),e={kind:'guards',mine:true,ref:{town:z.name,fac:z.owner,x:z.x,y:z.y,n:3,cool:0,men:[],postsAt:[]},list:['militia','militia','militia'],allies:[],foes:[]};
  const c=C.captor(e);ok(c?.k==='folk'&&c.town===z.name,'beaten by the guards of '+z.name+', no realm\'s: taken by '+c?.name);
  ok([{kind:'villagers',ref:{town:z.name}},{kind:'estate',ref:{town:z.name}},{kind:'siege',ref:z},{kind:'patrol',ref:{home:z.name,fac:null}}].every(e=>C.captor(e)?.k==='folk'),'and by its people, an estate\'s guards, its watch and its walls');
  ok(C.captor({kind:'party',ref:{fac:'karn',troops:[]}})?.k==='realm','a party of a realm\'s soldiers takes you for that realm, not as bandits');
  ok(t.TOWNS.every(q=>C.captor({kind:'guards',ref:{town:q.name,fac:q.owner}})),'no holding\'s guards leave you for dead');
  if(o)ok(C.captor({kind:'outpost',ref:o})?.fac===o.realm,'an outpost\'s garrison takes you for its realm');
  const take=how=>{setup();z.angry=G.day+60;z.crime=null;P.x=z.x+40;P.y=z.y+60;roll(.99);const w=C.defeat(e,null);window.Math.random=rnd;return w};
  const w=take();ok(w.how==='taken'&&C.held?.at?.town===z.name&&/taken by the folk of/.test(w.text),'held in '+z.name+' itself: '+w.text);
  C.open();ok(/in their own streets/.test(panel())&&/Work their fields/.test(panel())&&/held-pay/.test(panel()),'their page: the ransom, a word, their fields');
  ok(C.held.ransom>0&&C.held.ransom<C.ransomOf({...C.held,k:'realm'}),'they ask '+C.held.ransom+' gold, less than a realm');
  serve();ok(!C.held&&!t.foeAt(z)&&/fields of/.test(panel())&&/hold nothing against you/.test(panel()),'worked off: let go, and they are your foes no more');t.act('dlg-ok');
  take();t.act('held-refuse');C.open();ok(!!C.held.prison&&/Lock-up|Jail/.test(panel()),'refused: their '+C.prisonOf(C.held)?.name);
  const d=JSON.parse(JSON.stringify(t.saveRecord()));t.applySave(d);ok(C.held?.k==='folk'&&C.held.town===z.name,'kept in the save');C.held=null;Kit.world()}
 ok(!ERR.length,'no runtime errors');
});
