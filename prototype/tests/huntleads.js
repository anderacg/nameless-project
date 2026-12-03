'use strict';
// Hunting leads (world/huntleads.js HuntLeads, data/tracks.js HUNT_LEADS; the owner, 2026-12-03: "Make hunting more fun, add tracks
// tracking so the game use track as a leads (currently only show in gold when hunting begins)"): a trail of wild game still roaming,
// fresh enough (by your Hunting and your pets), is a lead: gold on the map, its card says so; Follow the trail (the action ring, the
// Nearby page) walks your band along it toward its animals, stalking (they notice you within HUNT_LEADS.stalk of their reach); found
// once they are in your sight; your own order, a camp, or the herd gone ends it; nothing saved
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,W=t.W,H=t.HuntLeads,L=t.HUNT_LEADS;window.requestAnimationFrame=()=>0;
 Kit.begin('soldier',62);Kit.clear();Kit.world({encCool:1e9});t.GUIDE.on=false;G.paused=false;G.encCool=1e9;
 const home=Kit.goHome('Ashford'),[fx,fy]=Kit.field(home,40,12);Kit.goTo(fx-160,fy);
 const tx0=Math.floor(P.x/t.TILE),ty0=Math.floor(P.y/t.TILE);for(let y=ty0-12;y<=ty0+12;y++)for(let x=tx0-12;x<=tx0+60;x++){const i=y*t.MW+x;t.tiles[i]=t.T_OPEN;t.WM.edge[i]=0}
 let seen=false;const c=t.asHerd({crit:true,id:'deer',n:3,x:P.x+700,y:P.y,hx:P.x+700,hy:P.y,dir:1,t:5,a:0,cool:0,idle:true});c.inView=()=>seen;W.critters=[c];
 t.Tracks.reset();W.tracks=W.tracks||[];
 const lay=(age)=>{W.tracks.length=0;const tr=t.Tracks.start(c,'crit:deer'),now=t.trackNow()-age*10;for(let x=P.x+30;x<=P.x+660;x+=t.TRACKS.sample)tr.add(x,P.y,now);return tr};
 let tr=lay(0);
 ok(H.lit(tr)&&H.hours()>=L.fresh&&H.hours()<=L.most+t.Pets.lead(),'a fresh trail of wild game still roaming is a lead ('+H.hours().toFixed(1)+' hours by your Hunting)');
 tr=lay(H.hours()+1);ok(!H.lit(tr),'one older than that is not');
 tr=lay(0);const old=W.critters;W.critters=[];ok(!H.lit(tr),'nor one whose animals are gone');W.critters=old;
 const leads=H.seen();ok(leads.length===1&&leads[0].tr===tr&&leads[0].c===c,'you see it: one lead, nearest first');
 const at=tr.p[0],ring=t.mapRingItems(at,P.y,null,0,0);ok(ring.some(i=>i.label==='Follow the trail')&&t.trackTip(at,P.y).includes('A lead'),'on the map ring: Follow the trail; its card says it is a lead');
 // (follow: along it, quietly)
 const r0=t.travelDetection(c)?.range;
 ok(H.follow(tr)&&H.tr===tr&&P.tx>P.x,'Follow the trail: your band sets off along it');
 const r1=t.travelDetection(c)?.range;ok(H.notice(c)===L.stalk&&H.notice({})===1&&(r0==null||r1==null||r1<r0),'while you follow, that herd notices you later, no other ('+(r0&&r0.toFixed(0))+' → '+(r1&&r1.toFixed(0))+' px)');
 ok(t.mapRingItems(P.x+40,P.y,null,0,0).some(i=>i.label==='Leave the trail'),'the ring offers Leave the trail while you follow');
 G.mode='inv';H.frame(5);ok(H.tr===tr,'a window over the map only pauses it');G.mode='world';
 const x0=P.x;Kit.frames(400,.05,null,()=>P.x>x0+250||!H.tr);ok(H.tr===tr&&P.x>x0+250,'it walks on along the trail, aiming again as it goes ('+Math.round(P.x-x0)+' px)');
 seen=true;const xp=P.sk.hunt.xp;Kit.frames(2);ok(!H.tr&&P.tx==null&&H.quiet>0&&H.notice(c)===L.stalk&&P.sk.hunt.xp>xp,'its animals in sight: found, your band stops, Hunting trained, still stalking a while');
 const n=Kit.frames(20000,.05,null,()=>H.quiet===0);ok(H.quiet===0&&H.notice(c)===1,'the quiet runs out: they notice you as before ('+n+' steps)');
 // (ends: your order; the herd gone; a camp)
 ok(!H.follow(tr)&&!H.at(tr.p[0],P.y)&&!H.seen().length,'its herd in sight: no lead to follow, nothing on the ring or the Nearby page (click them)');
 {seen=false;tr=lay(0);H.follow(tr);seen=true;const xp=P.sk.hunt.xp;Kit.frames(2);ok(!H.tr&&P.sk.hunt.xp===xp,'found again: no more Hunting for the same herd');}
 seen=false;tr=lay(0);ok(H.follow(tr),'take it up again');P.tx=P.x-200;P.ty=P.y;Kit.frames(1);ok(!H.tr,'your own order ends it');
 H.follow(tr);W.critters=[];Kit.frames(1);ok(!H.tr,'its animals gone: the trail goes cold');W.critters=[c];
 P.camp={x:P.x,y:P.y};ok(!H.follow(tr)&&!H.tr,'in camp: break camp first');P.camp=null;
 {const d0=window.dangerInSight;try{window.dangerInSight=()=>'bandits in sight';H.follow(tr);Kit.frames(20,.05,null,()=>!H.tr);ok(!H.tr&&P.tx==null,'a danger in sight: you leave the trail and stop')}finally{window.dangerInSight=d0}}
 {const o0=t.Router.open;try{t.Router.open=()=>({x:P.x,y:P.y});H.follow(tr);const n=Kit.frames(400,.05,null,()=>!H.tr);ok(!H.tr,'your band cannot get on along it: the trail is lost ('+n+' steps)')}finally{t.Router.open=o0}}
 // (a trail that runs out where its herd's newer one begins: on along that)
 {tr=lay(2);const now=t.trackNow(),tr2=t.Tracks.start(c,'crit:deer'),y=P.y+40,last=tr.p[tr.p.length-3];for(let x=last;x<=last+200;x+=t.TRACKS.sample)tr2.add(x,y,now);
  Kit.goTo(last-10,P.y);H.follow(tr);H.aim();ok(H.tr===tr2&&P.ty>P.y+20,'its prints run out where its newer trail begins: on along that one');H.stop();P.tx=P.ty=null;tr=lay(0)}
 // (the Nearby page: Follow the trail)
 P.tx=P.ty=null;G.mode='world';G.modal=false;t.openRoadGuide();ok(t.panel.textContent.includes('Fresh tracks')&&t.panel.querySelector('[data-act="road-trail"]'),'the Nearby page lists the lead');
 t.act('road-trail',0);ok(G.mode==='world'&&H.tr===tr,'and Follow the trail there sets off');H.stop();P.tx=P.ty=null;
 // (its pets' lead)
 t.Pets.reset([{id:1,sp:'raven',name:'Ink',out:true,day:0}]);ok(H.hours()===Math.min(L.most,L.fresh+L.hunt*t.skill('hunt'))+t.PETS.raven.lead,'a raven flying with you keeps trails leads '+t.PETS.raven.lead+' hours longer');t.Pets.reset();
 // (drawn gold: the drawing runs with it)
 t.frame();ok(!ERR.length,'hunting leads produce no runtime errors');
});
