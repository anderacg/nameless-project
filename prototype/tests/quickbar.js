'use strict';
window.PHONE=true;// (run in a phone's window, 844 x 390 with touch: tests/run-tests.ps1)
// Quick access on the map (the owner, 2026-12-02: "For quest tracking make it stick on screen for a quick access icon, equipment as
// well"; "The quest panel should be the old position and new circle buttons should align bottom right"; ui/questtrack.js QuickBar,
// quickBar): two round icons pinned at the bottom right, a column over the bottom bar's buttons, as theirs. Quests opens your Quests
// (the owner, 2026-12-05: "make quest button show the quest panel instead of toggle on/off the quest tracking"), the count you track
// on it; Gear opens your equipment. The tracker where it stood; its head shows all you track, or folds them (TrackFold: "make sure
// the questracking can expand quest list that are being tracked"). A phone on its side (844 x 390).
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,ash=t.townBy('Ashford');Kit.begin('soldier',1);Kit.clear();Kit.world({encCool:1e9});Kit.goTo(ash.x+120,ash.y+90);G.mode='world';G.modal=false;
 const scr=document.getElementById('screen'),was=t.trackFold.all;scr.dataset.mode='world';
 window.requestAnimationFrame=()=>0;t.frame();const hud=()=>{t.updateHUD(true);t.questTrackHUD()},qb=()=>document.getElementById('quickbar'),btn=k=>qb()?.querySelector('[data-qb="'+k+'"]'),tr=()=>document.getElementById('qtrack'),R=e=>e.getBoundingClientRect();
 try{
  if(t.trackFold.all)t.trackFold.toggle();
  const q=Kit.seeded(5,()=>t.makeQuest('bounty',ash));Kit.seeded(6,()=>q.accept());t.QuestTrack.set('q'+q.id);hud();hud();
  // ---- pinned on the map: Quests and Gear, at the bottom right over the bottom bar's buttons, on the screen
  {const b=qb(),m=document.querySelector('.campaign-mobile-survey'),S=R(scr);
   ok(b&&!b.hidden&&btn('quests')&&btn('gear')&&btn('quests').textContent.includes('Quests')&&btn('gear').textContent.includes('Gear'),'on the map: Quests and Gear, each its name on it');
   const a=R(b),mm=m&&!m.hidden?R(m):null,dock=document.querySelector('.mwh-dock'),last=[...document.querySelectorAll('.mwh-dock>div>button')].pop(),d=dock&&dock.getClientRects().length?R(dock):null,l=last?R(last):null;
   ok(a.width>0&&a.left>=S.left&&a.right<=S.right+1&&a.top>=S.top&&a.bottom<=S.bottom&&(!mm||a.top>=mm.bottom),'pinned on the screen, under the minimap ('+[a.left,a.top,a.width,a.height].map(Math.round)+(mm?'; minimap foot '+Math.round(mm.bottom):'')+')');
   ok(d&&l&&a.bottom<=d.top&&d.top-a.bottom<=t.QUICKBAR.gap+2&&Math.abs(R(btn('gear')).right-l.right)<2,'at the bottom right: just over the bottom bar, its right edge the last button\'s ('+(d?Math.round(d.top-a.bottom):'-')+' px over it)');
   const n=btn('quests').querySelector('.qb-n');ok(n&&!n.hidden&&n.textContent==='1','the count you track on Quests ('+(n&&n.textContent)+')')}
  // ---- the tracker where it stood, at the left, clear of the icons
  {const T0=tr(),a=R(T0),b=R(qb());
   ok(!T0.hidden&&T0.querySelector('.qt-row')&&a.right<=b.left&&a.left<R(scr).left+R(scr).width/2,'the tracker shown where it stood, at the left, clear of the icons ('+[a.left,a.top,a.width].map(Math.round)+')')}
  // ---- Quests opens your Quests; closed, the map and the tracker as they were
  {btn('quests').click();ok(G.mode==='quests'&&/Quests/.test(Kit.text()),'Quests opens your Quests, not the tracker folded');t.act('quests-close');hud();
   ok(G.mode==='world'&&tr().querySelector('.qt-row'),'closed: back on the map, the tracker as it was')}
  // ---- the tracker's head: folded, the one marked and the next; All shows every one you track, Fewer folds them, the choice kept
  {const more=[7,9,11].map(s=>{const x=Kit.seeded(s,()=>t.makeQuest('bounty',ash));Kit.seeded(s+1,()=>x.accept());t.QuestTrack.set('q'+x.id);return x});t.QuestTrack.set('q'+q.id);hud();
   const n=t.QuestTrack.list().length,rows=()=>tr().querySelectorAll('.qt-quests .qt-row').length,head=()=>tr().querySelector('.qt-fold');
   ok(n>=3&&rows()===t.QTRACK.fold&&tr().querySelector('.qt-quests .qt-row.on')&&head()?.getAttribute('aria-expanded')==='false'&&/All /.test(head().textContent),'folded: '+rows()+' of the '+n+' you track, the one marked among them ("'+head()?.textContent+'")');
   head().click();hud();const L=tr().querySelector('.qt-quests'),a=L.getBoundingClientRect(),dock=document.querySelector('.mwh-dock'),d=dock&&dock.getClientRects().length?dock.getBoundingClientRect():null;
   ok(rows()===n&&head().getAttribute('aria-expanded')==='true'&&localStorage.getItem(t.QTRACK.foldKey)==='1'&&new t.TrackFold().all,'All: every one you track ('+rows()+'), the choice kept');
   ok(!d||a.bottom<=d.top+1,'all of them no lower than the bottom bar (its foot '+Math.round(a.bottom)+(d?', the bar '+Math.round(d.top):'')+')');
   head().click();hud();ok(rows()===t.QTRACK.fold&&localStorage.getItem(t.QTRACK.foldKey)==='0','Fewer: folded again');
   for(const x of more)t.QuestTrack.drop('q'+x.id);hud()}
  // ---- Gear: your equipment
  {btn('gear').click();ok(G.mode==='inv'&&document.querySelector('.slot[data-arg^="eq:"]'),'Gear opens your equipment (the Bag, its worn slots)');t.act('inv-close');hud();
   ok(G.mode==='world'&&qb()&&!qb().hidden,'closed again: back on the map, the icons there')}
  // ---- off the map: none
  {G.modal=true;hud();ok(qb().hidden,'a window over the map: no icons');G.modal=false;hud()}
 }finally{if(t.trackFold.all!==was)t.trackFold.toggle()}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
