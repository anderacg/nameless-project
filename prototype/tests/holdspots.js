'use strict';
// A holding's places on the map (the owner, 2026-11-24: "Make holding have the same mechanic as camp where the shop and market should be
// interact at estate or certain buildings"; world/holdspots.js, data/holdings.js HOLD_SPOTS): as a camp's services, a badge for each
// of its shops over the building that keeps it (its market and smithy estates where they stand, else the houses nearest its centre)
// and one for its centre (the rest of its places); a badge walked to opens that place alone, the centre the rest; its gate asks first.
Kit.suite(({ok,info})=>{const t=T,G=t.G,P=t.P,H=t.HoldSpots,S=t.HOLD_SPOTS;window.requestAnimationFrame=()=>0;Kit.begin('soldier',1);t.GATES.on=false;
 const town=t.TOWNS.filter(h=>h.kind==='town'&&!t.foeAt(h)).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];
 ok(!!town,'a town to visit ('+(town&&town.name)+')');if(!town)return;
 const places=H.places(town),shops=H.shops(town),rest=H.rest(town);
 ok(shops.length&&rest.length&&[...shops,...rest].sort().join()===places.slice().sort().join(),'its places split: the shops ('+shops+') and its centre\'s ('+rest+')');
 // (where they stand: the market and the smith in their estates' buildings where built, the rest each in its own house)
 const at=k=>H.anchor(town,k),mid=l=>t.lotMid(l),same=(a,b)=>Math.abs(a.x-b.x)<1&&Math.abs(a.y-b.y)<1;
 for(const [k,e] of Object.entries(S.at)){const l=t.lotAt(town,e);if(l&&shops.includes(k))ok(same(at(k),mid(l)),'the '+k+'\'s badge over its '+e+' building')}
 const hall=H.barracks(town);
 ok(hall&&same(at('recruit'),mid(hall)),'the barracks and recruitment badge share a lot');
 const pts=H.keys(town).map(at),uniq=new Set(pts.map(p=>Math.round(p.x)+','+Math.round(p.y)));ok(uniq.size===pts.length,'each badge over a building of its own ('+uniq.size+' of '+pts.length+')');
 ok(same(at('keep'),mid(t.lotCentre(town))),'its centre\'s badge over its centre');
 // (a shop's badge walked to: that place alone, no way Back to the whole town)
 const spot=k=>H.list(town).find(o=>o.k===k),leave=()=>{t.hidePanel();G.mode='world';G.modal=false;G.town=null};
 t.houseMeet(t.housePick(town,hall));
 ok(!!document.querySelector('#panel [data-act="house-recruit"]'),'the barracks can be entered from the building');
 t.act('house-recruit');ok(G.mode==='town'&&G.town.tab==='recruit'&&t.townPlaces(town).join()==='recruit','the building opens its own hiring desk');leave();
 const stable=H.stable(town);
 ok(stable&&stable!==hall&&same(at('stable'),mid(stable)),'the stable has its own horseshoe badge');
 t.houseMeet(t.housePick(town,stable));
 ok(!!document.querySelector('#panel [data-act="house-stable"]'),'the stablemaster can be reached from the house');
 t.act('house-stable');ok(G.mode==='town'&&G.town.tab==='stable'&&t.townPlaces(town).join()==='stable','the building opens its own stable');leave();
 spot('trade').meet();ok(G.mode==='town'&&G.town.tab==='trade'&&t.townPlaces(town).join()==='trade','the market\'s badge: its market alone');
 ok(!document.querySelector('#panel [data-nav][data-act="tab"][data-arg="home"]'),'no Back to the whole town from it');
 t.act('tab','home');ok(G.town.tab==='trade','its header keeps it there');leave();
 // (the centre's: the rest; arriving at the centre: the same)
 spot('keep').meet();ok(G.mode==='town'&&t.townPlaces(town).join()===rest.join()&&!shops.some(k=>t.townPlaces(town).includes(k)),'its centre\'s badge: the rest of its places ('+t.townPlaces(town)+')');leave();
 t.approachHolding(town);ok(G.mode==='town'&&t.townPlaces(town).join()===rest.join(),'arriving at its centre: the same');leave();
 // (its gate asks first, at a building as at its centre)
 t.GATES.on=true;const g=t.Gates.admits(town);if(!g.ok){spot('trade').meet();ok(G.mode==='gate','a gate that will not have you yet stops you at a building too');leave()}else info('the town admits you: no gate to see');t.GATES.on=false;
 // ---- quest pointers at the badges (the owner, 2026-12-21: "Recheck quest pointer to invalid buildings or structures. Such as quest
 //  givers at boards"): a holding's centre at its castle badge, a step to an estate at the badge it is reached by, a job to report at
 //  the notices' (the board's where it stands, else the centre's); the arrow over the badge while that is drawn, not on the building
 {const W3=t.World3D,at0=W3.boardAt,B=S.board,q0=P.quests,c=mid(t.lotCentre(town)),foot={x:c.x-20,y:c.y+14},ready=window.uiMarkerReady,over=window.questOverBadge,arrow=window.wuiDrawArrow;
  try{P.quests=[];const v=(to,ttl)=>{const q=t.Quest.make('visit',town,null,{to,title:ttl,text:'Go.'});q.accept();return q};
   const hq=v({town:town.name},'See the hall'),hg=hq.goal();ok(hg.spot===town.name+':keep'&&same(hg,at('keep')),'a step to the holding: its castle badge');
   for(const [s,e] of Object.entries(S.at)){if(!t.lotAt(town,e)||!shops.includes(s))continue;const g=v({town:town.name,lot:e},'At the '+e).goal();ok(g.spot===town.name+':'+s&&same(g,mid(t.lotAt(town,e))),'a step to its '+e+': the '+s+'\'s badge over it ('+g.spot+')')}
   {const e=H.estates(town)[0];if(e){const g=v({town:town.name,lot:e},'At the '+e).goal();ok(g.spot===town.name+':'+e&&same(g,mid(t.lotAt(town,e))),'a step to its '+e+': that estate\'s own badge')}else info('no estate with a badge of its own at '+town.name)}
   hq.done=true;{const gg=hq.goal(),to=t.QuestTalk.to(hq,town);ok(gg.giver===to.key&&!gg.spot,'to report, its givers out: at '+to.name+' the '+to.n+' where they stand (world/giverfigure.js)')}t.GIVER_FIG.on=false;const rg=hq.goal();ok(rg.spot===town.name+':keep'&&same(rg,at('keep')),'to report, no board standing: the centre\'s badge (its notices are there)');
   W3.boardAt=h=>h===town?foot:null;const bg=hq.goal();ok(bg.spot===town.name+':'+B&&same(bg,foot),'to report, a board standing: the board\'s badge, at the board');
   P.quests=[hq];window.uiMarkerReady=()=>true;let n=0,a=0;window.questOverBadge=()=>{n++};P.x=c.x+20;P.y=c.y+30;Kit.world();t.frame();
   ok(H.drawn(bg.spot)&&n>0,'its badge drawn: the arrow over the badge ('+H.shown(town)+' '+H.list(town).map(o=>o.k+(o.box?'+':'-')).join()+' n'+n+' '+bg.spot+')');window.wuiDrawArrow=()=>{a++};t.drawQuestMarks(G.cam);ok(a===0,'and none on the building under it')}
  finally{t.GIVER_FIG.on=true;W3.boardAt=at0;P.quests=q0;window.uiMarkerReady=ready;window.questOverBadge=over;window.wuiDrawArrow=arrow}}
 // (the look off: arriving opens all its places, as before; entering from elsewhere opens all of them)
 S.on=false;t.approachHolding(town);ok(t.townPlaces(town).join()===places.join(),'with the badges off, arriving opens all its places');leave();S.on=true;
 t.enterTown(town);ok(t.townPlaces(town).join()===places.join(),'entered any other way: all of them');leave();
 // (shown near it, picked before what lies under them)
 P.x=mid(t.lotCentre(town)).x+20;P.y=mid(t.lotCentre(town)).y+30;Kit.world();t.frame();
 ok(H.shown(town),'shown while you are near it');const o=H.list(town).find(q=>q.box);
 if(o){const b=o.box;ok(t.pickAt((b[0]+b[2])/2,(b[1]+b[3])/2)===o,'a tap on a badge picks it')}else info('no badge drawn yet (its pictures still loading)');
 // ---- on a PC the mouse lights a badge (the owner, 2026-12-21: "In pc, make buttons more focus than the building ... remove square
 //  grid"): on it or on its building, grown, glowing, the rest dimmed; no brackets round the building, no square on open ground
 {const rm=window.reducedMotion,ready=window.uiMarkerReady,M=G.mouse,m0={...M},MB=t.MapBadges,WUI=t.WUI,
   point=(x,y)=>{M.x=x-G.cam.x;M.y=y-t.liftAt(x,y)-G.cam.y;M.in=true;M.type='mouse';WUI.hp.t=-1e9;t.frame();t.frame()};
  try{window.reducedMotion=()=>true;window.uiMarkerReady=()=>true;t.frame();
   const L=H.list(town).filter(q=>q.box),o=L.find(q=>q.k!=='keep'&&H.lotOf(town,q.k))||L[0],b0=o.box.slice(),w0=b0[2]-b0[0];
   point((b0[0]+b0[2])/2,(b0[1]+b0[3])/2);const w1=o.box[2]-o.box[0];
   ok(MB.hot===o&&!WUI.hov&&w1>w0*1.2&&L.filter(q=>q!==o).every(q=>q.dk>.99),'the mouse on a badge ('+o.k+') lights it: grown ('+w0.toFixed(1)+' to '+w1.toFixed(1)+' px), no brackets, the rest dimmed');
   const l=H.lotOf(town,o.k);let g=null;for(let y=l.y*16-24;y<(l.y+l.n)*16&&!g;y+=2)for(let x=l.x*16;x<(l.x+l.n)*16&&!g;x+=2){const b=o.box;if(t.lotPicHit(town,l,x,y)&&!(x>=b[0]&&x<b[2]&&y>=b[1]&&y<b[3])&&t.pickAt(x,y)===o)g=[x,y]}
   if(g){point(g[0],g[1]);ok(MB.hot===o&&!WUI.hov,'on its building: its badge lit instead (a click there is a click on it), no brackets round the building')}else info('no bare point on its building');
   let e=null;for(let r=3;r<12&&!e;r++)for(const [dx,dy] of [[0,1],[1,0],[-1,0],[0,-1]]){const x=P.x+dx*r*16,y=P.y+dy*r*16;if(t.seenAt(x,y)&&!t.pickAt(x,y)){e=[x,y];break}}
   if(e){point(e[0],e[1]);ok(!MB.hot&&!WUI.hov,'on open ground: none lit, no square round its tile')}
   M.type='touch';t.frame();ok(!MB.hot,'a finger lights none')}
  finally{window.reducedMotion=rm;window.uiMarkerReady=ready;Object.assign(M,m0);t.frame()}}
 // ---- a badge glides with the map (the owner, 2026-11-28: "These icons around buildings are shaking"): on a phone (3 device px a CSS
 //  px) the map moves a device px at a time; a badge is put to the device px too, a step for each of the map's, not three at once
 {const dp=Object.getOwnPropertyDescriptor(window,'devicePixelRatio'),cap=t.RENDER.cap,ready=window.uiMarkerReady,badge=window.campBadge,c=t.ctx,tr=c.translate,xs=[];
  try{Object.defineProperty(window,'devicePixelRatio',{value:3,configurable:true});t.RENDER.cap=3;window.uiMarkerReady=()=>true;window.campBadge=()=>{};
   const cam={x:Math.floor(P.x-100),y:Math.floor(P.y-100)},it=[{o:{},a:{x:P.x,y:P.y+4,up:10}}];
   for(let k=0;k<12;k++){c.save();c.setTransform(6,0,0,6,-k,0);let got=null;c.translate=function(x,y){if(got==null)got=x;return tr.call(this,x,y)};try{t.MapBadges.draw(it,cam,S,()=>'x')}finally{c.translate=tr;c.restore()}xs.push(got*3)}
   const whole=xs.every(v=>Math.abs(v-Math.round(v))<1e-6),steps=xs.slice(1).map((v,i)=>Math.round(xs[i]-v));
   ok(whole&&steps.every(d=>d===1),'the map moved a device px at a time, a badge moves with it a device px at a time (steps '+steps.join(' ')+'; snapped to CSS px it stood two frames and jumped three)')}
  finally{if(dp)Object.defineProperty(window,'devicePixelRatio',dp);else delete window.devicePixelRatio;t.RENDER.cap=cap;window.uiMarkerReady=ready;window.campBadge=badge}}
 // ---- in the 3D view, over its spot whatever part of a px the camera is at (the owner, 2026-12-19: "they have a jiggle/moving with
 //  camera"): the view's point is the camera's own to a part of a px and what is drawn over the map is shifted back by that part;
 //  given it over, a badge lands where the view has its spot (counted twice, it stepped 0, 4 or back a CSS px a frame)
 {const W3=t.World3D,scr=W3.scr,c0={x:G.cam.x,y:G.cam.y},X=P.x+7,Y=P.y-5,off=[];
  try{W3.scr=(x,y)=>({x:x-G.cam.x,y:y-G.cam.y});
   for(const f of [0,.25,.5,.75]){G.cam.x=Math.floor(c0.x)+f;G.cam.y=Math.floor(c0.y)+f/2;const cam={x:Math.floor(G.cam.x),y:Math.floor(G.cam.y)},[x,y]=t.wuiSeen(X-cam.x,Y-cam.y,cam);
    off.push(Math.hypot(x-(G.cam.x-cam.x)-(X-G.cam.x),y-(G.cam.y-cam.y)-(Y-G.cam.y)))}
   ok(off.every(d=>d<1e-9),'in 3D a badge drawn where the view has its spot, the camera at any part of a px ('+off.map(d=>d.toFixed(2)).join(' ')+' px off)')}
  finally{W3.scr=scr;G.cam.x=c0.x;G.cam.y=c0.y}}
 // ---- each only near what it stands over (the owner, 2026-12-19: "Can you make these icon shown when near buildings?"), fading in
 {const M=t.MAP_BADGES,B=t.MapBadges,at=d=>B.seen({x:P.x+d,y:P.y});
  ok(at(M.near)===1&&Math.abs(at(M.near+M.fade/2)-.5)<1e-9&&at(M.near+M.fade)===0&&at(S.near)===0,'a badge whole within '+M.near+' px of you, half '+M.fade/2+' px past, none from '+(M.near+M.fade)+' px (a holding is looked at from '+S.near+')');
  const c=mid(t.lotCentre(town));P.x=c.x;P.y=c.y+(M.near+M.fade+40);Kit.world();t.frame();
  const far=H.list(town).filter(o=>Math.hypot(o.x-P.x,o.y-P.y)>M.near+M.fade);ok(H.shown(town)&&far.length&&far.every(o=>!o.box),'by the holding but far from some of its buildings: their badges not drawn nor picked ('+far.length+')')}
 P.x=town.x+H.reach(town)+10;P.y=town.y;ok(!H.shown(town),'none from afar ('+Math.round(H.reach(town))+' px: its farthest estate\'s badge\'s reach)');
 // ---- its notices at their board (the owner, 2026-12-17: "Can you make town board icon at the actual board object position?"): where
 //  the 3D view stands a notice board before its hall, a badge of their own at it; with none (2D, its hall not drawn), its centre's
 {const W3=t.World3D,at0=W3.boardAt,B=S.board,c=mid(t.lotCentre(town)),foot={x:c.x-20,y:c.y+14},was=shops.map(k=>at(k)),q0=P.quests;
  ok(W3.boardAt(town)===null&&!shops.includes(B)&&rest.includes(B)&&same(at(B),at('keep')),'no board standing: its notices are its centre\'s');
  try{W3.boardAt=h=>h===town?foot:null;const a=at(B);
   ok(H.shops(town).join()===[...shops,B].join()&&!H.rest(town).includes(B)&&H.keys(town).includes(B),'a board standing: its notices have a badge of their own ('+H.keys(town)+')');
   ok(same(a,foot)&&a.up===S.up.board&&S.ico[B]==='noticeboard','that badge at the board\'s foot, as high as the board, the notice board\'s picture');
   ok(shops.every((k,i)=>same(at(k),was[i])),'the shops\' badges where they were');
   spot(B).meet();ok(G.mode==='town'&&G.town.tab===B&&t.townPlaces(town).join()===B,'the board\'s badge: its notices alone');leave();
   spot('keep').meet();ok(G.mode==='town'&&!t.townPlaces(town).includes(B)&&t.townPlaces(town).length===rest.length-1,'its centre\'s badge: the rest, without the notices ('+t.townPlaces(town)+')');leave();
   // (a quest to report here opens the Notices wherever you come in: they stay in its centre's window then)
   P.quests=[];t.ensureEcon(town);let job=null;
   for(let k=0;k<40&&!job;k++){const L=t.jobsAt(town),q=L.find(x=>t.Quest.as(x).state==='available'&&!t.Quest.as(x).handsOver&&x.type!=='message');if(!q){delete P.jobs[town.name];continue}
    if(t.acceptQuest(q)){L.splice(L.indexOf(q),1);if(t.canReportAt(q,town))job=q}}
   if(job){job.done=true;spot('keep').meet();
    ok(G.mode==='town'&&G.town.tab===B&&t.townPlaces(town).includes(B),'a quest to report: its centre opens at the Notices all the same');leave()}
   else info('no job to report at '+town.name+': the centre with a quest to report not tried')}
  finally{W3.boardAt=at0;P.quests=q0;leave()}
  ok(!H.keys(town).includes(B),'the board gone: its centre\'s again')}
 // ---- its centre's badge a castle (the owner, 2026-12-20: "Can you add castle icon to interact with the holding?"): at every holding
 //  near you, even with all its places housed; at your foe's alone, the way to its walls (a siege)
 {const rs=H.rest,own=town.owner,ang=town.angry;
  ok(S.ico.keep==='castle'&&t.UI_ILLUSTRATIONS.castle&&t.icon('castle',20).includes('building-menu.svg'),'its centre\'s badge: the castle picture ('+S.ico.keep+')');
  try{H.rest=()=>[];ok(H.keys(town).join()===[...H.shops(town),...H.estates(town),'keep'].join(),'all its places housed: the castle all the same ('+H.keys(town)+')')}finally{H.rest=rs}
  try{town.owner=null;town.angry=G.day+5;P.x=town.x;P.y=town.y;ok(t.foeAt(town),'made your foe (its folk angry)');
   const es=H.estates(town);ok(H.shown(town)&&H.keys(town).join()===[...es,'keep'].join()&&!H.shops(town).some(k=>H.keys(town).includes(k)),'your foe\'s: no shops, its estates and its castle ('+H.keys(town)+')');
   ok(es.length===t.Object.keys(t.ESTATES).filter(k=>t.lotAt(town,k)&&t.bldLv(town,k)).length,'every estate built, its market and smithy too (the way to raid or wreck them)');
   ok(/walls/.test(spot('keep').tip()),'its tip: go to its walls');
   spot('keep').meet();ok(G.mode==='besiege'&&G.bes===town,'a tap on it: its siege ('+G.mode+')')}
  finally{town.owner=own;town.angry=ang;t.hidePanel();G.mode='world';G.modal=false;G.bes=null}
  ok(H.keys(town).includes('trade')||!shops.includes('trade'),'your foe no more: its shops again')}
 // ---- each estate built a badge over its building (the owner, 2026-12-21: "Make icons for all other building to indicate the access
 //  and interaction"): a tap on it as on the building, its window; the market and smithy only where no shop's badge stands there
 {const E=S.est,es=H.estates(town),built=Object.keys(t.ESTATES).filter(k=>t.lotAt(town,k)&&t.bldLv(town,k)),cov=shops.map(k=>S.at[k]).filter(e=>e&&t.lotAt(town,e));
  ok(Object.keys(t.ESTATES).every(k=>E[k]&&t.UI_ILLUSTRATIONS[E[k]]),'a picture for every estate ('+Object.values(E)+')');
  ok(es.length&&es.slice().sort().join()===built.filter(k=>!cov.includes(k)).sort().join(),'its estates built have a badge each ('+es+'), but under a shop\'s ('+cov+')');
  ok(H.keys(town).join()===[...H.shops(town),...es,'keep'].join(),'after its shops, before its castle');
  ok(es.every(k=>same(at(k),mid(t.lotAt(town,k)))&&at(k).up===S.up.lot),'each over its own building');
  ok(es.every(k=>H.name(town,k)===t.ESTATES[k].n),'named as the estate ('+es.map(k=>H.name(town,k))+')');
  const k=es[0],o=spot(k),e=o.picks();ok(e===t.estatePick(town,k)&&e.mapKind==='estate','a tap on its badge picks the estate itself, walked to as its building is');
  e.meet();ok(G.mode==='dialog'&&G.est===e&&/Estate of/.test(document.querySelector('#panel')?.textContent||''),'and met: its window ('+t.ESTATES[k].n+')');leave();G.est=null;
  ok(spot('keep').picks()===spot('keep'),'the other badges pick themselves');
  // (shown by the holding: every estate's building near enough to it that its badge comes up with the holding's)
  let far=0,fh=null,fk='';for(const h of t.TOWNS)for(const q of H.estates(h)){const m=mid(t.lotAt(h,q)),d=Math.hypot(m.x-h.x,m.y-h.y);if(d>far){far=d;fh=h;fk=q}}
  const m=mid(t.lotAt(fh,fk));P.x=m.x;P.y=m.y+20;
  ok(H.shown(fh)&&far>S.near,'stood by the farthest estate building, '+Math.round(far)+' px from its holding ('+fh.name+' '+fk+'): its holding\'s badges looked at')}
 // ---- the arena's, the tilt yard's and every other badge shown where its building stands, however far out (the owner, 2027-01-02: "How
 //  can i access to jousting and arena? Do we have icon for access?": beside a far tilt yard none showed), and a way there from the centre
 {const bad=[];let n=0,out=0;for(const h of t.TOWNS)for(const k of S.shops){const l=H.lotOf(h,k);if(!l)continue;const m=mid(l);n++;if(Math.hypot(m.x-h.x,m.y-h.y)+t.MAP_BADGES.near>H.reach(h)+.01)bad.push(h.name+' '+k)}
  ok(n>0&&!bad.length,'stood beside any of its '+n+' places, a holding\'s badges are looked at ('+bad.slice(0,4)+')');
  ok(['tourney','joust'].every(k=>H.sight(k)>t.MAP_BADGES.near)&&H.sight('smith')===t.MAP_BADGES.near,'the arena\'s and the tilt yard\'s seen from farther off ('+H.sight('joust')+' px)');
  const h=t.TOWNS.find(h=>H.lotOf(h,'joust')&&H.housed(h).includes('joust')&&!t.foeAt(h)&&h.owner!=='player');
  if(h){const st=P.stay;P.stay=null;P.x=h.x;P.y=h.y+30;t.enterTown(h);const q=document.querySelector('#panel [data-act="spot-go"][data-arg="joust"]');ok(!!q,'the centre\'s window names its tilt yard, with Go there');
   const x=P.x,y=P.y;t.act('spot-go','joust');ok(G.mode==='world'&&!G.town&&P.x===x&&P.y===y&&G.chase?.k==='joust'&&G.chase.t===h,'which shuts it and walks you there, never puts you there');
   G.chase=null;P.tx=P.ty=null;P.stay=st;out++}
  info('a way there from a centre: '+out)}
 ok(!ERR.length,'no runtime errors');
});
