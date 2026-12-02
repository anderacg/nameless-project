'use strict';
window.PHONE=true;// (run in a phone's window, 844 x 390 with touch: tests/run-tests.ps1)
// Quick access on the map (the owner, 2026-12-02: "For quest tracking make it stick on screen for a quick access icon, equipment as
// well"; "The quest panel should be the old position and new circle buttons should align bottom right"; ui/questtrack.js QuickBar,
// quickBar): two round icons pinned at the bottom right, a column over the bottom bar's buttons, as theirs. Quests shows or folds the
// tracker (the choice kept), the count you track on it; Gear opens your equipment. The tracker where it stood. A phone on its side
// (844 x 390).
Kit.suite(({ok,info})=>{
 const t=T,P=t.P,G=t.G,ash=t.townBy('Ashford');Kit.begin('soldier',1);Kit.clear();Kit.world({encCool:1e9});Kit.goTo(ash.x+120,ash.y+90);G.mode='world';G.modal=false;
 const scr=document.getElementById('screen'),was=t.quickBar.open;scr.dataset.mode='world';
 window.requestAnimationFrame=()=>0;t.frame();const hud=()=>{t.updateHUD(true);t.questTrackHUD()},qb=()=>document.getElementById('quickbar'),btn=k=>qb()?.querySelector('[data-qb="'+k+'"]'),tr=()=>document.getElementById('qtrack'),R=e=>e.getBoundingClientRect();
 try{
  if(!t.quickBar.open)t.quickBar.toggle();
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
  // ---- Quests folds the tracker and opens it again, the choice kept
  {btn('quests').click();hud();const folded=!tr().querySelector('.qt-row')&&btn('quests').getAttribute('aria-expanded')==='false'&&localStorage.getItem(t.QUICKBAR.key)==='0';
   btn('quests').click();hud();ok(folded&&tr().querySelector('.qt-row')&&btn('quests').getAttribute('aria-expanded')==='true'&&localStorage.getItem(t.QUICKBAR.key)==='1'&&new t.QuickBar().open,'Quests folds the tracker and opens it again; the choice kept')}
  // ---- a new quest's note shows folded or not
  {btn('quests').click();const q2=Kit.seeded(9,()=>t.makeQuest('bounty',ash));Kit.seeded(10,()=>q2.accept());hud();
   ok(tr().querySelector('.qt-pop')&&!tr().querySelector('.qt-row'),'folded: a quest just taken still shows its note');btn('quests').click();hud()}
  // ---- Gear: your equipment
  {btn('gear').click();ok(G.mode==='inv'&&document.querySelector('.slot[data-arg^="eq:"]'),'Gear opens your equipment (the Bag, its worn slots)');t.act('inv-close');hud();
   ok(G.mode==='world'&&qb()&&!qb().hidden,'closed again: back on the map, the icons there')}
  // ---- off the map: none
  {G.modal=true;hud();ok(qb().hidden,'a window over the map: no icons');G.modal=false;hud()}
 }finally{if(t.quickBar.open!==was)t.quickBar.toggle()}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
