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
 const pts=H.keys(town).map(at),uniq=new Set(pts.map(p=>Math.round(p.x)+','+Math.round(p.y)));ok(uniq.size===pts.length,'each badge over a building of its own ('+uniq.size+' of '+pts.length+')');
 ok(same(at('keep'),mid(t.lotCentre(town))),'its centre\'s badge over its centre');
 // (a shop's badge walked to: that place alone, no way Back to the whole town)
 const spot=k=>H.list(town).find(o=>o.k===k),leave=()=>{t.hidePanel();G.mode='world';G.modal=false;G.town=null};
 spot('trade').meet();ok(G.mode==='town'&&G.town.tab==='trade'&&t.townPlaces(town).join()==='trade','the market\'s badge: its market alone');
 ok(!document.querySelector('#panel [data-nav][data-act="tab"][data-arg="home"]'),'no Back to the whole town from it');
 t.act('tab','home');ok(G.town.tab==='trade','its header keeps it there');leave();
 // (the centre's: the rest; arriving at the centre: the same)
 spot('keep').meet();ok(G.mode==='town'&&t.townPlaces(town).join()===rest.join()&&!shops.some(k=>t.townPlaces(town).includes(k)),'its centre\'s badge: the rest of its places ('+t.townPlaces(town)+')');leave();
 t.approachHolding(town);ok(G.mode==='town'&&t.townPlaces(town).join()===rest.join(),'arriving at its centre: the same');leave();
 // (its gate asks first, at a building as at its centre)
 t.GATES.on=true;const g=t.Gates.admits(town);if(!g.ok){spot('trade').meet();ok(G.mode==='gate','a gate that will not have you yet stops you at a building too');leave()}else info('the town admits you: no gate to see');t.GATES.on=false;
 // (the look off: arriving opens all its places, as before; entering from elsewhere opens all of them)
 S.on=false;t.approachHolding(town);ok(t.townPlaces(town).join()===places.join(),'with the badges off, arriving opens all its places');leave();S.on=true;
 t.enterTown(town);ok(t.townPlaces(town).join()===places.join(),'entered any other way: all of them');leave();
 // (shown near it, picked before what lies under them)
 P.x=mid(t.lotCentre(town)).x+20;P.y=mid(t.lotCentre(town)).y+30;Kit.world();t.frame();
 ok(H.shown(town),'shown while you are near it');const o=H.list(town).find(q=>q.box);
 if(o){const b=o.box;ok(t.pickAt((b[0]+b[2])/2,(b[1]+b[3])/2)===o,'a tap on a badge picks it')}else info('no badge drawn yet (its pictures still loading)');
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
 P.x=town.x+S.near*3;P.y=town.y;ok(!H.shown(town),'none from afar');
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
  try{H.rest=()=>[];ok(H.keys(town).join()===[...H.shops(town),'keep'].join(),'all its places housed: the castle all the same ('+H.keys(town)+')')}finally{H.rest=rs}
  try{town.owner=null;town.angry=G.day+5;P.x=town.x;P.y=town.y;ok(t.foeAt(town),'made your foe (its folk angry)');
   ok(H.shown(town)&&H.keys(town).join()==='keep'&&H.list(town).length===1,'your foe\'s: its castle alone ('+H.keys(town)+')');
   ok(/walls/.test(spot('keep').tip()),'its tip: go to its walls');
   spot('keep').meet();ok(G.mode==='besiege'&&G.bes===town,'a tap on it: its siege ('+G.mode+')')}
  finally{town.owner=own;town.angry=ang;t.hidePanel();G.mode='world';G.modal=false;G.bes=null}
  ok(H.keys(town).includes('trade')||!shops.includes('trade'),'your foe no more: its shops again')}
 // ---- a barracks (the owner, 2026-12-21: "Can you add barracks buildings and make recruitment there?", world/lots.js LOT_BARRACKS):
 //  every town, city, fort and castle has one inside its walls (its guardhouse where a barracks finds no room; the Horde's war camp or
 //  watch platform), and its recruiting badge stands over it, a tap on it the barracks alone
 {const B=t.TOWNS.filter(z=>!z.gone&&t.LOT_BARRACKS.includes(z.kind)),none=[],out=[],ty=new Set(),M=t.PX.MODEL_LOOK;
  for(const z of B){const l=t.lotAt(z,'barracks');if(!l){none.push(z.name);continue}ty.add(l.type);const wb=t.wallBox(z);
   if(wb&&!(l.x>=wb.x0&&l.y>=wb.y0&&l.x+l.n-1<=wb.x1&&l.y+l.n-1<=wb.y1))out.push(z.name)}
  ok(B.length&&!none.length,'every town, city, fort and castle has its barracks ('+B.length+'; '+[...ty].join(', ')+')'+(none.length?': none at '+none.join(', '):''));
  ok(!out.length,'each inside its walls'+(out.length?': outside at '+out.join(', '):''));
  ok(t.TOWNS.filter(z=>!t.LOT_BARRACKS.includes(z.kind)).every(z=>!t.lotAt(z,'barracks')),'a hamlet or a village has none: it recruits at a house');
  ok([...ty].every(k=>['barracks','guardhouse',M.ashgor.swap.barracks,M.ashgor.swap.guardhouse].includes(k)),'a barracks, a guardhouse, or the Horde\'s war camp or watch platform');
  const z=B.find(z=>t.lotAt(z,'barracks')&&H.shops(z).includes('recruit'));
  if(z){const l=t.lotAt(z,'barracks');ok(same(H.anchor(z,'recruit'),mid(l)),z.name+': the recruiting badge over its '+l.type);
   H.list(z).find(o=>o.k==='recruit').meet();ok(G.mode==='town'&&G.town.tab==='recruit'&&t.townPlaces(z).join()==='recruit','a tap on it: the barracks alone');
   t.hidePanel();G.mode='world';G.modal=false;G.town=null}}
 ok(!ERR.length,'no runtime errors');
});
