'use strict';
// Going in and out of places over and over gains nothing (the owner, 2026-12-27: "Make sure that entering the buildings or structures
// are working and cannot be exploit. Like keeping enter and exit the building etc."): what a place gave you today it gave you today,
// however often you leave and come back (world/sites.js Site note, recall; world/holding.js today): your scouts' look, the hermit's
// word, the carvings, a refused surrender, the lists' bout, a haggle, the temple; a cave's level and its losses; the safe moment after
// a talk or an inn (world/conduct.js freeGrace); a day's lodging paid once; no walking out through a siege; packing put off does not
// raise tents; an estate stripped bare; a market outside a barred gate, where no one within is met. And each is kept in the save.
Kit.suite(({ok,info})=>{const t=T,P=t.P,G=t.G,W=t.W,rnd=Math.random;Kit.begin('soldier',3);Kit.world();G.quietEvents=true;t.GUIDE.on=false;P.level=6;P.gold=900;P.troops={hum_foot:30};G.clock=t.DAY*.4;
 const world=()=>{t.hidePanel();G.mode='world';G.modal=false;G.enc=null;G.town=null;G.site=null;G.est=null;G.encCool=0;G.encRest=0},site=c=>W.sites.find(s=>s instanceof c&&!s.within&&!s.cleared),
  go=s=>{world();s.enter()},scouted=s=>{Math.random=()=>0;try{s.act('site-scout',null,()=>{})}finally{Math.random=rnd}},sf=t.standingAt,town=t.TOWNS.find(z=>z.kind==='town'&&z.owner&&z.owner!=='player'&&!t.besieged(z)&&!t.ruined(z)&&!t.hostileTo(z.owner));
 try{
 // ---- a bandit camp: one look a day, and what it saw is what is there; a cave's own, the same all day
 {const h=W.sites.find(s=>s instanceof t.Hideout&&!s.within&&!s.cleared&&!s.delves)||t.camps()[0],c=site(t.Cave);go(h);scouted(h);const seen=()=>h.spied()?.list?.join(),l=seen();ok(!!l,'scouts sent to look over '+h.name+': '+h.spied()?.list?.length+' of them');
  let same=true;for(let i=0;i<8;i++){go(h);same=same&&seen()===l&&!!h.scoutDeed().why;scouted(h)}
  ok(same,'eight times out and in: the same foes, and no second look');
  const kept=JSON.parse(JSON.stringify(h));ok(kept.vis?.list?.join()===l&&kept.vis.day===G.day,'kept with the place, so in the save');
  delete c.vis;go(c);const l0=c.dayLv(),L=[];for(let i=0;i<12;i++){go(c);L.push(c.dayLv())}ok(L.every(v=>v===l0),'a cave: how fierce they are in there is rolled once a day too');
  G.day++;go(h);ok(!h.spied()&&!h.scoutDeed().why,'tomorrow, another look');delete h.vis;
  const n0=c.lair.list.length;c.lairLost({list:c.lair.list.slice(0,1)});ok(n0>1&&c.lair.list.length===1,'left with one of its '+n0+' standing: one is there when you come back');
  G.day+=t.CAMP_WORN.days;ok(c.lair.list.length===n0,'in '+t.CAMP_WORN.days+' days its lair is full again');t.clearPlace?.(c,3);c.cleared=false}
 // ---- a camp: a surrender refused is refused for the day
 {const h=site(t.Hideout);if(h){go(h);h.note({refused:true});world();h.enter();ok(G.siteSpy?.refused&&t.lairYield(h)==='','a surrender refused at '+h.name+' is refused for the day');delete h.vis;
  go(h);h.note({yielded:h.all(h.foes())});world();h.enter();ok(/They yield/.test(Kit.panel()),'and one given still waits on your word when you walk back in');delete h.vis;G.siteSpy=null}else info('no hideout')}
 // ---- ruins: the hermit and the carvings
 {const r=site(t.Ruins);r.looted=true;r.cyc=1;r.back=G.day+40;r.occ={k:'hermit'};r.seen=true;go(r);let g=P.gold;t.act('site-hermit','lore');const paid=g-P.gold;g=P.gold;let xp=P.xp;
  for(let i=0;i<4;i++){go(r);t.act('site-hermit','lore');t.act('site-hermit','rumour')}
  ok(paid===t.RUIN.hermit.lore&&P.gold===g&&P.xp===xp,'the hermit speaks once a day ('+paid+' gold), not once each time you walk in');delete r.occ;delete r.vis}
 // ---- a town: the lists, a haggle, the temple
 {t.enterTown(town);t.act('tab','tourney');const e=t.PLACES.tourney.entry;ok(!e.why(town)||/gold/.test(e.why(town)),'the lists are open');town.today().lists=1;world();t.enterTown(town);
  ok(/bout today/.test(e.why(town)),'one bout a day: '+e.why(town));town.today().haggle='lost';world();t.enterTown(town);ok(t.tradeTerms(town).lines?.length!==0&&town.today().haggle==='lost','a haggle lost is lost when you walk back in');
  const x=town.saveRec()[3].td;ok(x&&x.lists===1&&x.haggle==='lost','kept in the save');G.day++;ok(!e.why(town)&&!town.today().haggle&&!town.saveRec()[3].td,'and new the next day');world()}
 // ---- the safe moment after a talk or an inn
 {G.encCool=0;G.encRest=0;t.freeGrace(2);const a=G.encCool;G.encCool=0;for(let i=0;i<5;i++)t.freeGrace(2);ok(a===2&&G.encCool===0,'a moment\'s grace, and no more for asking again at once');G.encRest=0;t.freeGrace(2);ok(G.encCool===2,'had again later')}
 // ---- lodgings
 {window.standingAt=()=>5;P.troops={hum_foot:4};world();ok(!t.stayFree(town)&&t.startStay(town),'lodgings at '+town.name+', '+t.stayCost(town)+' gold a day');const g=P.gold,to=P.stay.paidTo;let c=0;
  for(let i=0;i<4;i++){t.leaveStay();c+=G.encCool>0;G.encCool=0;t.startStay(town)}ok(P.gold===g&&P.stay.paidTo===to,'out and back four times: the day paid once, and it ends when it would have');ok(c<=1,'and one safe moment, not four');
  t.leaveStay();P.troops={hum_foot:4,hum_bow:6};const due=t.stayDue(town);ok(due>0&&due<t.stayCost(town),'back with more men: only the difference ('+due+' of '+t.stayCost(town)+')');P.troops={hum_foot:4};t.startStay(town);
  const l=W.lords.find(o=>!o.dead&&o.fac!==town.owner);town.besiegers=()=>[l];try{t.act('sy-leave');ok(P.stay&&G.mode==='dialog'&&/Slip out/.test(Kit.panel()),'besieged, Leave asks how: defend, slip out or wait')}finally{delete town.besiegers}
  world();P.stay=null;delete P.lodged}
 // ---- a camp's packing put off
 {const o=t.CampSite.spotNear(town,10);Kit.goTo(o.x,o.y);t.CampSite.strike('you');P.camp={x:P.x,y:P.y,up:t.Clock.hours()+5,pack:{}};const up=P.camp.up;t.cancelCampPack();ok(P.camp&&P.camp.up===up,'packing put off: its tents are no nearer up');P.camp=null;t.CampSite.strike('you')}
 // ---- an estate with no one left to guard it has nothing left to take
 {const z=t.TOWNS.find(q=>q.owner&&q.owner!==P.fac&&!t.ruined(q)&&Object.keys(q.bld||{}).some(k=>t.estateGuards(q,k).length)),k=Object.keys(z.bld).find(k=>t.estateGuards(z,k).length),gar=z.gar;P.troops={hum_foot:20};
  for(let i=0;i<30&&t.estateGuards(z,k).length;i++){z.gar=0;t.guardsBeaten(z,k)}const L=t.estateDeedList(z,k);ok(!t.estateGuards(z,k).length&&['Plunder','Burn'].every(n=>L.find(d=>d.label===n).why),'its guards dead: '+L.find(d=>d.label==='Plunder').why);
  const g=P.gold;G.est={town:z.name,k,x:z.x,y:z.y};G.mode='estate';t.act('es-plunder');ok(P.gold===g&&!G.enc&&!t.B,'and the deed itself does nothing');z.gar=gar;delete z.gd;world()}
 // ---- outside a barred gate: its market, and no one within
 {const q=window.questArrive;let n=0;window.questArrive=()=>n++;try{world();t.enterTown(town,null,true);ok(G.town.outside&&G.town.tab==='trade'&&!n,'the market outside the gate: no job is handed in there');world();t.enterTown(town);ok(!G.town.outside&&n===1,'let in: it is')}finally{window.questArrive=q;world()}}
 }finally{Math.random=rnd;window.standingAt=sf;P.stay=null}
});
