'use strict';
/* ---------- under way (the owner, 2026-10-30: "staying should be more compact and use less space, at a corner of the screen; a
   panel that groups all the special actions"): on the world map, under the minimap, one small box of what your band is doing
   that lasts (recruiting volunteers, or the chance to; staying in a holding, in camp or making for it, following, by road, a siege or a raid of yours), each a
   line and its one way out. Each kind a row of UNDERWAY: on() its state (falsy: not shown), its icon (cls: uw-live, a pulse while it runs), line and
   button (off: why it cannot be pressed now, shown in its tooltip). ---------- */
const UNDERWAY=[
  // (held, or hours spent on the map: world/captive.js, world/bide.js)
  {k:'sneak',on:()=>Sneak.now,ico:'shoe',cls:'uw-live',line:()=>{const k=Sneak.state();return '<b'+(k==='seen'||k==='wary'?' class="bad"':'')+'>'+({seen:'Seen! Run',wary:'Careful',hidden:'Hidden'}[k]||'Unseen')+'</b>'},
   title:()=>'Sneaking out. Tap where to go. Keep off the ground they look at; bushes, trees and the dark hide you. Run for it leaves the rest to a roll',btn:['uw-sneak','Run for it']},
  {k:'held',on:()=>!Sneak.now&&Captivity.held,ico:'prisoners',cls:'uw-live',line:c=>'<b>'+(c.work?c.work.lead?'With them':'Working':'Captive')+'</b> <small>'+(c.work?hoursSay(c.work.until-Clock.hours())+' left':c.prison?'next guard '+hoursSay((c.prison.next||0)-Clock.hours()):'')+'</small>',
   title:c=>(c.work?cap1(Captivity.workSay(c)):'Held by '+c.name)+'. Time runs on while you wait; Talk shows what you can do',btn:['uw-held','Talk']},
  {k:'bide',on:()=>Bide.now,ico:'hourglass',cls:'uw-live',line:w=>'<b>'+w.label+'</b> <small>'+hoursSay(Bide.left())+' left</small>',title:w=>w.label+': the time passes on the map',btn:['uw-bide','Stop'],off:w=>w.lie&&'You cannot move yet'},
  {k:'stay',on:()=>stayTown(),ico:'house',line:t=>'<b>'+t.name+'</b>, '+(stayFree(t)?'free':stayCost()+'g/day')+(siegeLordsAt(t).length?', <span class="bad">besieged</span>':''),
   title:t=>'Staying in '+t.name+(stayFree(t)?': free, as long as you like':': '+stayCost()+'g a day; your gold lasts until Day '+stayUntil()),btn:['sy-leave','Leave']},
  {k:'recruit',on:()=>P.recruit&&townBy(P.recruit.town),ico:'recruit',cls:'uw-live',line:t=>'<b>Recruiting</b>'+(stayTown()===t?'':', '+t.name)+', +'+P.recruit.n,title:t=>P.recruit.n+' joined so far. Volunteers from '+t.name+' join your groups for free, about '+volunteerRate(t).toFixed(1)+' an hour, while you stay or camp on its lands',btn:['uw-vstop','Stop']},
  {k:'volunteers',on:()=>!P.recruit&&(P.camp||P.stay)&&volunteerTown(),ico:'recruit',line:t=>'<b>Volunteers</b>'+(stayTown()===t?'':', '+t.name),// (the town you stay in named once, on its own line above)
   title:t=>volunteerWhy(t)||'Its people would join you for free to refill your groups: about '+volunteerRate(t).toFixed(1)+' an hour',btn:['uw-vgo','Recruit'],off:t=>volunteerWhy(t)},
  {k:'camp',on:()=>P.camp&&!P.camp.pack,ico:'fire',line:()=>'<b>In camp</b>'+(campPitchLeft()>0?'<small>tents up in '+Math.ceil(campPitchLeft()*60)+' min</small>':'')+(P.recruit?' '+icon('recruit',12,'gico uw-live')+' <small>recruiting</small>':''),title:()=>'Your band rests: stamina comes back faster and the wounded mend (Z)',btn:['uw-camp','Break']},
  {k:'pack',on:()=>P.camp?.pack,ico:'fire',cls:'uw-live',line:()=>'<b>Packing</b><small>'+Math.ceil(campPackLeft()*60)+' min left</small>',title:()=>'Packing camp '+Math.round(campPackProgress()*100)+'%. Travel resumes when the camp is packed; Cancel stays here.',btn:['uw-pack','Cancel']},
  {k:'pitch',on:()=>!P.camp&&G.pitch,ico:'fire',line:()=>'<b>Making camp</b>',title:()=>'Your band makes for clear ground to camp',btn:['uw-pitch','Stop']},
  {k:'follow',on:()=>G.follow,ico:'shoe',line:f=>'<b>'+followName(f.o,true)+'</b>',title:f=>'Following '+followName(f.o)+': your band keeps after it at a distance (any other order ends it)',btn:['uw-follow','Stop']},
  // (in column: your army marching in one now, marchstyles.js TravelStyle)
  {k:'road',on:()=>P.byRoad,ico:'map',line:()=>'<b>By road</b>'+(TravelStyle.column(P)?', in column':''),title:()=>'Every way you go keeps to the roads and tracks when one is within '+ROAD_GO.near+' tiles, your band in a column on them, two abreast (B)',btn:['uw-road','Off']},
  {k:'siege',on:()=>P.siege&&townBy(P.siege.town),ico:'ladder',line:t=>'<b>'+t.name+'</b>, siege, day '+P.siege.days,title:t=>'Your band besieges '+t.name,btn:['uw-siege','Open']},
  {k:'raid',on:()=>P.raid&&townBy(P.raid.town),ico:'axe',line:t=>'<b>'+t.name+'</b>, raid '+Math.min(100,Math.round(P.raid.t/RAID_TIME*100))+'%',title:t=>'Your band plunders '+t.name,btn:['uw-siege','Open']},
];
const UW={el:null};
// (where it stands: just under the minimap's ring (UW_FRAME game px round its map), as wide as it, its
// edges the frame's (the owner, 2026-11-01: "the ui is a bit off"), never narrower than UW_MIN px; clear of a phone's notch)
const UW_FRAME=2,UW_MIN=168;
// (no narrower than UW_MIN, nor wider than 40% of a narrow screen: a phone held upright; the minimap as wide, render.js worldMiniRect)
const uwMin=()=>Math.min(UW_MIN,Math.floor(innerWidth*(innerHeight>innerWidth?.46:.4)));// (upright: a little wider, its lines and buttons in it, the owner 2026-11-25: "button inside that are too big to fit")
function uwPlace(el,host){if(!WM)return;const r=worldMiniRect(),c=cv.getBoundingClientRect(),h=host.getBoundingClientRect(),k=c.width/VW,f=UW_FRAME;
  // (in the ink look, under the day's line under the minimap, never over it: ui/inkhud.js)
  const day=window.inkHud&&!inkHud.day.hidden?inkHud.day.getBoundingClientRect():null;
  el.style.top=Math.round(Math.max(c.top-h.top+(r.y+r.h+f)*k+4,day?day.bottom-h.top+INK.gap:0))+'px';el.style.right=Math.max(safeInsets().r+4,Math.round(h.right-c.left-(r.x+r.w+f)*k))+'px';
  el.style.width=Math.max(uwMin(),Math.round((r.w+2*f)*k))+'px'}
// each HUD tick (render.js updateHUD): drawn afresh only when what it shows has changed
function underwayHUD(){
  let el=UW.el;const host=document.querySelector('.hudlayer');if(!host)return;
  if(!el){el=UW.el=document.createElement('aside');el.id='underway';el.className='underway';el.setAttribute('aria-label','Under way');host.appendChild(el);
    el.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b){e.stopPropagation();act(b.dataset.act,b.dataset.arg)}})}
  const rows=G.mode==='world'?UNDERWAY.map(R=>{const v=R.on();return v?'<div class="uw-row" data-k="'+R.k+'" title="'+htmlText(R.title(v))+'">'+icon(R.ico,14,R.cls?'gico '+R.cls:'')+'<span>'+R.line(v)+'</span><button type="button" class="btn sm" data-act="'+R.btn[0]+'"'+(R.off&&R.off(v)?' disabled':'')+'>'+R.btn[1]+'</button></div>':''}).join(''):'';
  hudSet(el,'hidden',!rows||!!G.modal);if(el.hidden){if(el.dataset.sig){el.innerHTML='';el.dataset.sig=''}return}uwPlace(el,host);
  if(el.dataset.sig!==rows){el.innerHTML=rows;el.dataset.sig=rows}
}
onAct('uw-',a=>{
  if(a==='uw-camp')breakCamp();
  else if(a==='uw-held'){if(Captivity.held&&G.mode==='world')Captivity.open()}
  else if(a==='uw-sneak')Sneak.run();
  else if(a==='uw-bide')Bide.stop();
  else if(a==='uw-pack')cancelCampPack();
  else if(a==='uw-pitch'){G.pitch=null;P.tx=P.ty=null}
  else if(a==='uw-follow'&&G.follow)followItem(G.follow.o).run();
  else if(a==='uw-road')setByRoad(false);
  else if(a==='uw-vgo')volunteerStart();
  else if(a==='uw-vstop')volunteerStop();
  if(G.mode==='town'&&(a==='uw-vgo'||a==='uw-vstop'))renderTown();
  else if(a==='uw-siege'){const t=townBy((P.siege||P.raid)?.town);if(t&&G.mode==='world')P.raid?(G.bes=t,G.mode='besiege',showRaid(t)):openSiege(t)}
  updateHUD(true);
});
