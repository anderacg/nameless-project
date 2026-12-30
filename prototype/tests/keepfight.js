'use strict';
// The fight inside the keep (world/keepfight.js, battle/interior.js INTERIOR.hall; the owner, 2026-12-30: "Go commander mode"): as you
// storm a besieged holding's walls its garrison keeps its best back; the walls won, they shut themselves in its keep and the siege
// goes on against it: stormed by you and a few of yours in its hall (tables that block, a barricade, hearths), called on to yield,
// or starved. Won, the holding is yours to decide; beaten inside, no one's captive and the siege goes on.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,K=t.KEEP_FIGHT,X=t.INTERIOR,KF=t.KeepFight,was=[K.on,X.on,t.SUPPLY_LINES.on],rnd=Math.random,sb=window.startBattle;
 const text=()=>document.getElementById('panel').textContent,tier=k=>t.ST[k].tier||0;
 const end=win=>{const b=t.B;if(b&&!b.over){b.over=true;b.win=!!win;b.endT=0}if(t.B)t.updateBattle(.01);if(t.B&&G.mode==='battle')t.finishBattle()};
 try{
  K.on=true;X.on=true;t.SUPPLY_LINES.on=false;Kit.begin('soldier',5);Kit.clear();Kit.world();t.partyRoster(P).add('hum_foot',20);
  const h=t.TOWNS.find(z=>z.owner&&z.kind==='castle'&&!t.lordsInside(z).length)||t.TOWNS.find(z=>z.owner&&z.walled()&&!t.lordsInside(z).length);
  t.Timed.of(P,'hostile').extend(h.owner,60);Kit.goTo(h.x+24,h.y+60);
  const lay=n=>{G.capture=null;h.gar=n;P.siege={town:h.name,days:9};G.bes=h;G.mode='besiege'},assault=()=>{let e=null;window.startBattle=()=>{e=G.enc};try{t.startAssault(h,'siege',false)}finally{window.startBattle=sb}return e};
  // ---- the walls stormed: its best kept back
  lay(20);{const def=t.siegeDefenders(h).list,kept=KF.reserve(h,def),want=Math.min(K.most,Math.round(def.length*K.share)),e=assault();
   ok(kept.length===want&&want>=K.least&&Math.min(...kept.map(tier))>=Math.max(...KF.less(def,kept).map(tier)),'a garrison of '+def.length+' keeps its best '+kept.length+' back in the keep');
   ok(e&&e.kind==='siege'&&e.list.length===def.length-kept.length&&e.kept.length===kept.length,'the walls are held by the other '+(e&&e.list.length));
   K.on=false;const off=assault();K.on=true;ok(off.list.length===def.length&&!off.kept,'the rule off: every defender on the walls, as before');
   P.siege=null;ok(!KF.reserve(h,def).length,'no siege of your own: none kept back');lay(20)}
  // ---- too few left: it falls with its walls, as before
  lay(5);{const e=assault();e.felled=e.list.slice();const say=t.siegeWon(e,e.felled);ok(G.capture===h&&h.gar===0&&!P.siege.keep&&/Decide its fate/.test(say),'5 defenders, the walls\' men slain: the one kept back yields, the holding falls');
   ok(KF.holders({kind:'siege',ref:h,list:[],kept:[e.list[0]||'hum_foot'],lords:[{dead:false}]},[])!==null,'but a lord inside holds his keep with one man')}
  // ---- the walls won: they shut themselves in
  lay(20);{const e=assault(),n0=e.kept.length;e.felled=e.list.slice(2);const say=t.siegeWon(e,e.felled),k=P.siege.keep;
   ok(k&&k.list.length===n0+2&&h.gar===n0+2&&!G.capture&&KF.due(),'the walls won, 2 of their men alive: '+(k&&k.list.length)+' shut themselves in, the holding not yet yours');
   ok(/shut themselves in the (keep|citadel|hall)/.test(say),'the victory says so: "'+say.trim().slice(0,90)+'…"');
   KF.open();const x=text();ok(G.mode==='besiege'&&!k.fresh&&x.includes('The '+KF.name(h)+' of '+h.name)&&/Storm the/.test(x)&&/Call on them to yield/.test(x)&&/Wait in camp/.test(x)&&/Lift the siege/.test(x),'its page after the victory: storm, storm by the dice, call on them, wait, lift');
   // ---- hunger and the day
   h.gar--;KF.day(h);ok(k.list.length===h.gar,'a day of hunger: one fewer hold it ('+k.list.length+')');
   // ---- called on to yield
   const o0=KF.odds(h);k.day-=3;const o3=KF.odds(h);const l=t.W.lords.find(q=>!q.dead),in0=l.inside;l.inside=h.name;const ol=KF.odds(h);l.inside=in0;k.day+=3;
   ok(o3>o0&&Math.abs(ol-o3*K.yield.lord)<1e-9,'the odds they yield: '+Math.round(o0*100)+'% the first day, '+Math.round(o3*100)+'% three days on, '+Math.round(ol*100)+'% with a lord inside');
   Math.random=()=>.999;t.act('kp-yield');Math.random=rnd;ok(P.siege.keep===k&&k.asked===G.day&&!G.capture&&/will not yield today/.test(text())&&/Asked today/.test(text()),'refused: asked once a day');
   // ---- who goes in
   t.act('kp-storm');{const I=G.inside,n=t.Interior.count(I.k),g=Object.keys(I.k.g)[0];ok(I.keep===h&&n===Math.min(X.men,20)&&/Into the/.test(text())&&/Back/.test(text()),'storm it: you and '+n+' of your band chosen to go in');
    t.act('kp-g-',g);ok(t.Interior.count(G.inside.k)===n-1,'one fewer at a tap');t.act('kp-g+',g)}
   // ---- the fight in its hall
   t.act('kp-go');const b=t.B,L=b&&b.interior,cs=t.TERRAIN.cs,g=b&&b.terrain.route.foot,TR=b&&b.terrain;
   ok(b&&b.inside==='hall'&&G.enc.kind==='keep'&&L&&L.style==='hall','fought inside, in its hall');
   if(b&&L){const mine=b.units.filter(u=>u.team===0),foes=b.units.filter(u=>u.team===1),F=L.furn,kinds=[...new Set(F.map(f=>f.k))];
    ok(mine.length===X.men+1&&foes.length===k.list.length,'you and '+(mine.length-1)+' against the '+foes.length+' who hold it');
    ok(L.joined(cs)&&F.length>=5&&['table','hearth','barrel'].every(q=>kinds.includes(q))&&L.bars.length>0&&L.hung.length>=2,'its hall: '+L.rooms.length+' rooms, '+F.length+' things ('+kinds.join(', ')+'), a barricade of '+L.bars.length+', '+L.hung.length+' banners; every room reached');
    const cell=(c,r)=>r*TR.C+c,solid=F.every(f=>{const [c0,r0,w,hh]=f.cells;for(let c=c0;c<c0+w;c++)for(let r=r0;r<r0+hh;r++)if(!TR.solid[cell(c,r)]||g.cost[cell(c,r)]>0)return false;return true});
    ok(solid&&F.every(f=>TR.kind[cell(f.cells[0],f.cells[1])]!==t.TKIND.rock),'every table, seat and barrel blocks its cells, and is no rock (it stops no arrow)');
    ok(L.bars.every(q=>!(g.cost[t.routeIx(g,q.x,q.y)]>0)),'the barricade bars its cells');
    ok(b.units.every(u=>g.cost[t.routeIx(g,u.x,u.y)]>0),'no one set down in a table or the barricade');
    ok(b.obs.length===F.filter(f=>f.k!=='hearth').length+L.bars.length&&b.obs.every(o=>o.kind==='fur'&&t.obstacleLook(o).s.width>1),'each drawn in the depth order, its own picture');
    const S=L.stands(),col=t.FACS[h.owner].col;ok(S.length===F.length+L.bars.length+L.hung.length&&S.filter(q=>q.k==='banner').every(q=>q.col===col),'each a model in the 3D view; the banners in its realm\'s colour');
    ok(b.lights.length===L.fires.length&&L.fires.length>=1,'its hearths light it ('+L.fires.length+')');
    ok(t.fleeOdds(G.enc).leave,'you may walk out of it');
    // (beaten inside: no one's captive, the siege goes on, the slain gone from it)
    const slain=k.list.slice(0,2),fate=t.Captivity.defeat(G.enc,b);KF.held(G.enc,slain);
    ok(fate.how==='keep'&&!t.Captivity.held&&P.siege&&P.siege.keep===k&&k.list.length===foes.length-2&&h.gar===k.list.length,'beaten inside: dragged out, no one\'s captive; the siege goes on against '+k.list.length);
    // (won)
    end(true);info('after the win: mode '+G.mode+', battle '+!!t.B+', capture '+(G.capture&&G.capture.name)+', keep '+!!(P.siege&&P.siege.keep)+', gar '+h.gar);ok(G.capture===h&&h.gar===0&&!P.siege.keep,'won: the keep is taken, the holding yours to decide');Kit.done({cont:true});ok(G.mode==='capture','and its fate asked of you')}}
  // ---- they yield
  lay(20);{const e=assault();e.felled=e.list.slice();t.siegeWon(e,e.felled);KF.open();Math.random=()=>0;t.act('kp-yield');Math.random=rnd;ok(G.capture===h&&h.gar===0&&!P.siege.keep&&G.mode==='capture','called on, they yield: the holding yours to decide')}
  // ---- by the dice
  lay(20);{const e=assault();e.felled=e.list.slice();t.siegeWon(e,e.felled);KF.open();const n=P.siege.keep.list.length;t.partyRoster(P).add('hum_knight',8);Math.random=()=>.5;t.act('kp-auto');Math.random=rnd;
   ok(G.capture===h&&!P.siege.keep||P.siege.keep.list.length<=n&&!t.Captivity.held,'stormed by the dice: '+(G.capture===h?'taken':'held'))}
 }finally{Math.random=rnd;window.startBattle=sb;[K.on,X.on,t.SUPPLY_LINES.on]=was;G.capture=null;P.siege=null;if(t.B){t.B.over=true;t.B=null}}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
