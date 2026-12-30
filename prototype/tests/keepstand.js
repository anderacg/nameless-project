'use strict';
// Your stand in the keep (world/keepstand.js KeepStand, KEEP_STAND; battle/interior.js e.hall, B.stormer; the owner, 2026-12-30:
// "Go", to "Defend your own keep"): you defend a walled holding from inside and its walls are lost. It does not fall with them:
// you, what is left of your band and the garrison's best fall back to its keep, and the lord storms its hall: the keep's interior
// fight with the sides turned, you in its deep rooms behind the barricade, he coming in by the door with his best. Won: the siege
// broken, you in your lodgings. Lost or abandoned: the holding falls, as it did with its walls. Too few to hold it, or the rule
// off: it falls with its walls, as before. He too weak for the stair: he sits down to starve you (its page shut in, its days,
// hunger, his coming at last, your sally, your freeing by another); the lords inside in the hall with you; the stand saved.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,W=t.W,K=t.KEEP_STAND,X=t.INTERIOR,KS=t.KeepStand,B=()=>t.B,keep=[t.TOWN_WALL.on,t.FIELD_SIZES.on,t.TERRAIN.on,t.RING_FIGHT.on,K.on,X.on,K.least,K.dare],rnd=Math.random;
 const set=([a,c,e,f,k,x,n,d])=>{t.TOWN_WALL.on=a;t.FIELD_SIZES.on=c;t.TERRAIN.on=e;t.RING_FIGHT.on=f;K.on=k;X.on=x;K.least=n;K.dare=d};
 try{
  set([true,true,true,true,true,true,keep[6],0]);Kit.begin('soldier',1);Kit.clear();Kit.world();t.Router.holdings();
  const h=t.TOWNS.find(z=>z.owner&&z.owner!=='player'&&z.walled()&&t.wallOf(z)>=2&&t.TownWall.of(z)&&t.TownWall.of(z).plan.gates.some(g=>g.side==='S')&&!t.hostileTo(z.owner)),
   p=t.TownWall.of(h).plan,gs=p.gates.find(g=>g.side==='S'),[gx,gy]=p.px(gs.x+gs.w/2,gs.y+gs.h/2),own=h.owner,
   Ls=W.lords.filter(l=>!l.dead&&l.fac!==h.owner&&l.fac!==P.fac),v=t.TOWNS.find(z=>!z.walled()),tier=k=>t.ST[k].tier||0;
  const host=(n,a)=>Array(n).fill('hum_levy').concat(Array(a).fill('archer'));
  const besiege=(l,troops,sd=5)=>Object.assign(l,{inside:null,state:'siege',tgt:h.name,x:gx,y:gy+70,troops,cool:0,fight:null,sd,dead:false});
  const band=()=>{const r=t.partyRoster(P);for(const g of r.groups.slice())r.remove(g.type,g.count,g.id);r.add('hum_foot',8);r.add('archer',6)};
  // (lodgings in it again, whatever the last assault left: its owner, its garrison, no one's captive, no other lord at its walls)
  const stay=()=>{Kit.world();h.owner=own;h.gar=14;t.Captivity.held=null;G.keepStand=null;if(W.keeps)delete W.keeps[h.name];P.gold=Math.max(P.gold,500);for(const l of W.lords)if(l.tgt===h.name&&l.state==='siege')l.state='rest';for(const k of ['sacked','turmoil'])t.Timed.of(h).clear(k);
   P.home=h.name;Kit.goTo(h.x,h.y);const why=t.stayWhy(h);if(why)info('no lodgings in '+h.name+': '+why);const k=t.startStay(h);if(P.stay)P.stay.warned=true;return k};
  // (his assault on the walls you defend, lost with no one slain)
  const lose=(l,troops=host(30,6))=>{band();const k=stay();besiege(l,troops);const c=t.WallStand.call(l,h),o=t.stayTick(.01);t.act('wall-defend');
   if(!B()&&!G.enc){info('no assault: stay '+!!k+', held '+c+', window '+o+', mode '+G.mode+', owner '+h.owner+', hostile '+t.hostileTo(h.owner)+', ring '+!!t.RingWorks.of({walls:h})+', P.stay '+JSON.stringify(P.stay));return false}
   if(!B())t.act('fight');Kit.engage();const b=B();if(b){b.win=false;b.over=true;t.finishBattle()}return !!b};
  const end=win=>{const b=B();b.win=win;b.over=true;t.finishBattle()};
  info(h.name+' ('+h.kind+', wall '+t.wallOf(h)+') of '+own+'; '+Ls.length+' lords to storm it');
  // ---- when the keep takes you in
  {const L=Ls[0],e={kind:'lord',ref:L,walls:h};band();stay();besiege(L,host(30,6));
   ok(KS.takes(e),'you inside '+h.name+', its walls lost to '+L.name+': its '+t.KeepFight.name(h)+' takes you in');
   K.on=false;ok(!KS.takes(e),'KEEP_STAND.on false: it falls with its walls');K.on=true;
   X.on=false;ok(!KS.takes(e),'no fights inside (INTERIOR.on false): the same');X.on=true;
   K.least=99;ok(!KS.takes(e),'fewer than least to hold it: the same');K.least=keep[6];
   L.state='rest';ok(!KS.takes(e),'he no longer besieging it: none');L.state='siege';
   ok(!KS.takes({kind:'party',ref:L,walls:h})&&!KS.takes({kind:'lord',ref:L})&&!KS.takes(null),'only a lord\'s assault on walls you defend');
   if(v){const s=P.stay;P.stay={town:v.name};ok(!KS.takes({kind:'lord',ref:L,walls:v}),'no walls, no keep ('+v.name+')');P.stay=s}
   const s=P.stay;P.stay=null;ok(!KS.takes(e),'you not staying inside: none');P.stay=s;L.state='rest'}
  // ---- the walls lost: you fall back
  {const L=Ls[0],m0=P.morale;ok(lose(L),'you defend the walls of '+h.name+' against '+L.name+', and lose them');const w=G.keepStand,x=Kit.text();
   ok(!!w&&w.l===L&&w.t===h&&w.fresh&&h.owner===own&&!!P.stay&&P.stay.town===h.name&&L.state==='siege'&&!t.Captivity.held,'the walls lost: '+h.name+' does not fall, you no one\'s captive, his siege goes on');
   ok(/The walls are lost/.test(x)&&/fall back to its (keep|citadel|hall)/.test(x)&&!/Defeat/.test(x)&&P.x===h.x&&P.y===h.y,'the fight\'s page: you fall back to its '+t.KeepFight.name(h));
   ok(P.morale===Math.max(0,m0+K.mood),'your band\'s morale '+K.mood+', not a defeat\'s');
   if(w){const kept=KS.kept(h),n=1+t.Interior.count(t.Interior.pick())+kept.length,want=Math.min(L.troops.length,t.clamp(Math.round(n*K.odds),K.storm[0],K.storm[1])),rest=t.KeepFight.less(L.troops,w.list);
    ok(kept.length===h.gar&&h.gar>0&&h.gar<=K.most,h.gar+' of its garrison shut themselves in with you ('+K.most+' at most): its garrison from now');
    ok(w.storm&&t.KeepHold.on(h)&&KS.at(h)===w,'his best a match for the hall: he comes at once; its keep one that holds');
    ok(w.list.length===want&&Math.min(...w.list.map(tier))>=Math.max(...rest.map(tier)),'he sends his best '+w.list.length+' of '+L.troops.length+' up the stair ('+K.odds+' for each of the '+n+' who hold it)')}
   // ---- its page
   Kit.done({cont:true});const y=Kit.text(),H=Kit.panel();
   ok(G.mode==='dialog'&&!w.fresh&&y.includes('The '+t.KeepFight.name(h)+' of '+h.name)&&/data-act="ks-hold"/.test(H)&&/data-act="ks-auto"/.test(H),'after it, the keep\'s page: Hold the hall, and by the dice');
   ok(/data-nav="[^"]*"[^>]*data-act="ks-leave"/.test(H)&&/Abandon the /.test(y)&&/data-noesc/.test(H),'Abandon it on the bottom bar, not on Esc');
   ok(!/\?\?\?/.test(y),'the lord named, not ???');
   // ---- who stands with you
   t.act('ks-hold');{const I=G.inside,n=t.Interior.count(I.k),g=Object.keys(I.k.g)[0];ok(I.stand===h&&n===X.men&&/Hold the /.test(Kit.text())&&/data-act="ks-back"/.test(Kit.panel())&&/data-act="ks-go"/.test(Kit.panel()),'Hold the hall: you and '+n+' of your band chosen; Back, and Hold the hall');
    t.act('ks-g-',g);ok(t.Interior.count(G.inside.k)===n-1,'one fewer at a tap');t.act('ks-g+',g);
    t.act('ks-back');ok(!G.inside&&/data-act="ks-hold"/.test(Kit.panel()),'Back: its page again');t.act('ks-hold')}
   // ---- the fight in its hall, the sides turned
   t.act('ks-go');const b=B(),Y=b&&b.interior,e=G.enc;
   ok(!!b&&b.inside==='hall'&&!!Y&&Y.style==='hall'&&e.kind==='lord'&&e.ref===L&&e.hall===h&&b.stormer===1&&!b.works,'fought inside, in its hall: his encounter, he the one who comes in');
   if(b&&Y){const live=u=>u.hp>0&&!u.left,mine=b.units.filter(u=>u.team===0&&b.groups[u.grp].player),gar=b.units.filter(u=>u.team===0&&!b.groups[u.grp].player),his=b.units.filter(u=>u.team===1),R=Y.rooms,
     room=u=>R.reduce((bi,m,i)=>Math.hypot((u.x-m.x)/m.rx,(u.y-m.y)/m.ry)<Math.hypot((u.x-R[bi].x)/R[bi].rx,(u.y-R[bi].y)/R[bi].ry)?i:bi,0),g=b.terrain.route.foot;
    ok(mine.length===X.men+1&&gar.length===KS.kept(h).length&&gar.every(u=>b.groups[u.grp].ally),'you and '+(mine.length-1)+' of your band, '+gar.length+' of the garrison beside you');
    ok(his.length===w.list.length+1&&his.filter(u=>u.leader).length===1&&his.find(u=>u.leader).leader.ref===L,'against his '+w.list.length+' and '+L.name+' in person, not his whole army of '+L.troops.length);
    ok(his.every(u=>room(u)===0)&&[...mine,...gar].every(u=>room(u)!==0),'they in the first chamber by the door, you and yours in the rooms behind');
    ok(R.length<3||mine.every(u=>room(u)===1)&&gar.every(u=>room(u)>1)&&gar.some(u=>room(u)===Y.deep),'you and yours in the chamber behind the barricade, the garrison in the chambers behind it, the reserve ('+R.length+' chambers)');
    ok(b.hero.face===-1&&his.every(u=>u.face===1),'you facing the door; they facing in');
    {const all=b.units,near=u=>Math.min(...all.filter(o=>o!==u).map(o=>Math.hypot(o.x-u.x,o.y-u.y)));ok(all.every(u=>near(u)>=5),'no two set down on one spot (nearest '+Math.round(Math.min(...all.map(near)))+' px)')}
    ok(b.units.every(u=>g.cost[t.routeIx(g,u.x,u.y)]>0),'no one set down in a table or the barricade');
    ok(t.insideHolds(0)&&!t.insideHolds(1)&&t.Commander.of(1).sweeps()&&!t.Commander.of(0).sweeps(),'the garrison waits in its chamber; his captain comes looking, chamber by chamber');
    ok(t.barredNow()&&/no way out/.test(b.env.text),'no way out of it: '+e.sealed);
    // (they come on: a few seconds of it)
    Kit.engage();const x0=his.reduce((a,u)=>a+u.x,0)/his.length,at=gar.map(u=>[u.x,u.y]);for(let i=0;i<120&&B()===b&&!b.over;i++)t.updateBattle(.05);
    const x1=his.filter(live).reduce((a,u)=>a+u.x,0)/Math.max(1,his.filter(live).length);
    ok(x1>x0+8,'6 s on: his men have come on into the hall ('+Math.round(x1-x0)+' px)');
    info('the garrison moved at most '+Math.round(Math.max(...gar.map((u,i)=>Math.hypot(u.x-at[i][0],u.y-at[i][1]))))+' px meanwhile; '+his.filter(u=>!live(u)).length+' of his and '+[...mine,...gar].filter(u=>!live(u)).length+' of yours down');
    // ---- won
    end(true);const z=Kit.text();
    ok(/break the siege of /.test(z)&&!G.keepStand&&!!P.stay&&P.stay.town===h.name&&P.x===h.x&&P.y===h.y&&h.owner===own&&L.state!=='siege','won: the siege of '+h.name+' is broken, you back in your lodgings, it still '+own+'\'s');
    Kit.done({cont:true,world:true})}}
  // ---- by the dice
  {const L=Ls[1%Ls.length];ok(lose(L)&&!!G.keepStand,'a second assault, by '+L.name+': the walls lost again');Kit.done({cont:true});t.partyRoster(P).add('hum_knight',8);
   Math.random=()=>.5;t.act('ks-auto');Math.random=rnd;const z=Kit.text();
   ok(!G.keepStand&&!B()&&(/break the siege of /.test(z)&&h.owner===own||/Defeat/.test(z)&&h.owner===L.fac),'held by the dice: '+(h.owner===own?'the siege broken':'the hall lost'));Kit.done({cont:true,world:true})}
  // ---- abandoned
  {const L=Ls[2%Ls.length];ok(lose(L)&&!!G.keepStand,'a third, by '+L.name);Kit.done({cont:true});const n=L.troops.length;
   Math.random=()=>0;t.act('ks-leave');Math.random=rnd;const z=Kit.text();
   ok(!G.keepStand&&h.owner===L.fac&&!P.stay&&L.state!=='siege'&&/Defeat/.test(z)&&L.troops.length===n,'abandoned: '+h.name+' falls to the '+L.fac+', your stay over, what becomes of you any defeat\'s; no more of his slain');
   info(z.slice(0,150));Kit.done({cont:true,world:true})}
  // ---- lost in the hall
  {const L=Ls[3%Ls.length];ok(lose(L)&&!!G.keepStand&&h.owner===own,'a fourth, by '+L.name);Kit.done({cont:true});t.act('ks-hold');t.act('ks-go');
   ok(!!B()&&B().stormer===1,'you hold the hall');Math.random=()=>0;end(false);Math.random=rnd;const z=Kit.text();
   ok(!G.keepStand&&h.owner===L.fac&&!P.stay&&L.state!=='siege'&&/Defeat/.test(z),'beaten in the hall: '+h.name+' falls to the '+L.fac+', your stay over');Kit.done({cont:true,world:true})}
  // ---- he will not pay the stair's price: shut in, starved, then stormed
  {const L=Ls[4%Ls.length];K.dare=99;ok(lose(L)&&!!G.keepStand&&!G.keepStand.storm,'a fifth, by '+L.name+': his best too weak for the stair (dare '+K.dare+'), he sits down');
   ok(/means to starve you out/.test(Kit.text()),'the fight\'s page says so');Kit.done({cont:true});const w=G.keepStand,H=Kit.panel(),y=Kit.text(),g0=h.gar,nm=t.KeepFight.name(h);
   ok(G.mode==='dialog'&&/Shut in, day 1/.test(y)&&/data-act="ks-sally"/.test(H)&&/data-act="ks-leave"/.test(H)&&/data-nav="[^"]*"[^>]*data-act="ks-wait"/.test(H)&&!/data-act="ks-hold"/.test(H),'its page, shut in: Sally out, Abandon it; Wait in the '+nm+' on the bottom bar; no Hold the hall yet');
   ok(y.includes('food for '+K.food+' more days'),'food in it for '+K.food+' days');
   t.act('ks-hold');ok(!G.inside&&!B(),'no holding a hall he has not come to');
   t.act('ks-wait');ok(G.mode==='world'&&G.keepStand===w&&!!P.stay&&P.stay.town===h.name,'Wait: your stay goes on, shut in');
   ok(!t.stayTick(.01)&&G.mode==='world','no window while he waits');
   t.staySiege(h);ok(/Shut in, day 1/.test(Kit.text())&&!/Slip out/.test(Kit.text()),'the holding\'s own page is the keep\'s: no slipping out of it');t.act('ks-wait');
   ok(/KeepHold\.on\(t\)\)\{KeepHold\.day\(l,t\)/.test(t.worldDay.toString()),'his siege\'s day is the keep\'s, not the walls\' again (realms.js)');
   // (its days: fed, then hungry)
   const m0=P.morale=80,sd=L.sd;for(let i=0;i<K.food;i++){G.day++;t.KeepHold.day(L,h)}
   ok(h.gar===g0&&P.morale===m0&&!w.storm&&L.sd===sd&&!G.wallStand,K.food+' days fed: no one lost, he waits yet; his walls\' days stand still');
   G.day++;t.KeepHold.day(L,h);ok(h.gar===g0-1&&P.morale===m0-K.hungry&&!w.storm,'day '+(K.food+1)+': hunger, one of the garrison gone, your band\'s morale -'+K.hungry);
   t.staySiege(h);ok(/The stores are gone/.test(Kit.text()),'its page: the stores are gone');t.act('ks-wait');
   // (another lord of theirs before the walls: not his to storm while the first holds them)
   {const O=Ls[5%Ls.length],o0={...O};besiege(O,host(12,2));O.x+=30;G.day++;const g1=h.gar;t.KeepHold.day(O,h);ok(G.keepStand===w&&w.l===L&&h.owner===own,'a second besieger\'s day: the keep is the first\'s to storm, no dice');Object.assign(O,o0);h.gar=g1;G.day--}
   // (he comes at last)
   for(let d=G.day-w.day;d<K.days;d++){G.day++;t.KeepHold.day(L,h)}
   ok(w.storm&&w.fresh&&w.list.length>0,'day '+K.days+': he comes whatever the odds');
   ok(t.stayTick(.01)&&G.mode==='dialog'&&!w.fresh&&/data-act="ks-hold"/.test(Kit.panel())&&!/data-act="ks-wait"/.test(Kit.panel()),'your stay\'s next moment: its page, Hold the hall');
   // ---- saved and loaded there
   {const v=JSON.parse(JSON.stringify(KS.save()));G.keepStand=null;t.hidePanel();G.mode='world';KS.load(v);const z=G.keepStand;
    ok(!!z&&z.l===L&&z.t===h&&z.storm&&z.day===w.day&&z.list.join()===w.list.join()&&z.fresh,'saved and loaded: the same stand, his stormers the same');
    ok(t.Saves.part('keepStand')&&t.Saves.part('keeps')&&t.KeepHold.save()[h.name].day===w.day,'both kept in the save (keepStand, keeps)');
    ok(t.stayTick(.01)&&G.mode==='dialog'&&/data-act="ks-hold"/.test(Kit.panel()),'a game loaded there: its page opens again');
    KS.load({l:'no such lord',t:h.name});ok(!G.keepStand,'a lord of another game: none');KS.load(v);G.keepStand.fresh=false}
   // ---- the lords inside stand with you
   {const A=W.lords.find(l=>!l.dead&&l.fac===own&&!Ls.includes(l)),a0=A&&{...A};
    if(!A)info('no lord of '+own+' to stand inside');
    else{Object.assign(A,{inside:h.name,state:'rest',tgt:h.name,troops:['hum_knight','hum_knight','archer','hum_levy','hum_levy','hum_levy'],fight:null,dead:false});const n0=A.troops.length;
     ok(KS.lords(h).includes(A)&&KS.house(A).length===K.house&&KS.house(A).every(k=>tier(k)>=tier('hum_levy')),A.name+' inside: he and his best '+K.house+' stand with you');
     KS.show();ok(Kit.text().includes(A.name)&&t.lordName(A)===A.name&&/of (his|her|their) household/.test(Kit.text()),'its page names him: shut in with him, you know him');
     t.act('ks-hold');t.act('ks-go');const b=B(),e=G.enc,f=e&&e.allies.find(x=>x.kind==='household');
     ok(!!b&&!!f&&f.src===A&&f.troops.length===K.house,'in the hall: his household a force of '+K.house);
     if(b&&f){const lead=b.units.find(u=>u.leader&&u.leader.ref===A),men=b.units.filter(u=>u.lord===f);
      ok(!!lead&&lead.team===0&&b.groups[lead.grp].ally&&men.length===K.house&&b.units.filter(u=>u.sourceArmy===A||u.lord===A).length<=1,A.name+' in person beside you with '+men.length+', not his army of '+n0);
      ok(lead&&men.every(u=>u.grp.split('_')[0]===lead.grp.split('_')[0]),'he leads his own few');
      // (one of his few falls: only that one comes off his army)
      f.remove(f.troops[f.troops.length-1],1);t.syncForces([f]);ok(A.troops.length===n0-1&&f.sent.length===K.house-1,'one of them fallen: '+(n0-1)+' of his '+n0+' left, the rest of his army untouched');
      Math.random=()=>.99;end(true);Math.random=rnd;ok(!A.dead&&A.inside===h.name&&A.troops.length>=n0-1-K.house&&!G.keepStand&&h.owner===own,'won: he in '+h.name+' yet, his army his own');Kit.done({cont:true,world:true})}
     Object.assign(A,a0)}}
   K.dare=0}
  // ---- he waits, and you sally out
  {const L=Ls[0];K.dare=99;ok(lose(L)&&!!G.keepStand&&!G.keepStand.storm,'a sixth, by '+L.name+': he sits down again');Kit.done({cont:true});
   t.act('ks-sally');const e=G.enc;
   ok(!G.keepStand&&!P.stay&&!!e&&e.kind==='lord'&&e.ref===L&&!e.hall&&!e.walls&&e.mine===false&&e.sealed===K.out&&e.list.length===L.troops.length,'Sally out: his whole army before the gate, no calling it off');
   ok(t.KeepHold.on(h)&&h.owner===own,'its keep holds on behind you, its garrison\'s to hold');
   if(B()){B().over=true;t.B=null}G.enc=null;G.mode='world';hidePanel();L.state='rest';K.dare=0}
  // ---- freed by another
  {const L=Ls[1%Ls.length];K.dare=99;ok(lose(L)&&!!G.keepStand,'a seventh, by '+L.name);Kit.done({cont:true});t.act('ks-wait');
   L.state='rest';ok(!t.stayTick(.01)&&!G.keepStand&&!!P.stay&&h.owner===own&&!t.KeepHold.on(h),'he beaten at the walls by another: the siege broken, you come out of its keep');K.dare=0}
  // ---- the keep you storm is as it was
  ok(!t.Interior.on({kind:'lord',ref:Ls[0]})&&t.Interior.on({kind:'keep',ref:h})&&t.Interior.styleOf({kind:'keep',ref:h})==='hall'&&t.Interior.seedOf({kind:'keep',ref:h})===t.Interior.seedOf({kind:'lord',ref:Ls[0],hall:h}),'a keep you storm and one you hold: the same hall of '+h.name+'; no lord\'s fight inside without one');
 }finally{Math.random=rnd;set(keep);G.keepStand=null;G.inside=null;if(t.B){t.B.over=true;t.B=null}}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
