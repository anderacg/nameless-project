'use strict';
window.PHONE=true;// (run in a phone's window, 844 x 390 with touch: tests/run-tests.ps1)
// The map's panels never on one another (the owner, 2026-12-02: "Why quest panel collide with other panel? Make sure all panel show
// in the menu ir screen are not colliding"): the band's card, the tracker, the quick bar, the minimap and its dial, the day, the
// bottom bar, and the drawers and details it opens. Each placed by its measure (ui/inkhud.js InkHud#place, ui/questtrack.js
// QuickBar#place), measured again when it changes size: a card measured while hidden stood 0 px tall, and the tracker rose under it.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,ash=t.townBy('Ashford');Kit.begin('soldier',1);Kit.clear();Kit.world({encCool:1e9});Kit.goTo(ash.x+120,ash.y+90);G.mode='world';G.modal=false;
 const scr=document.getElementById('screen'),was=t.quickBar.open;scr.dataset.mode='world';
 window.requestAnimationFrame=()=>0;t.frame();const hud=()=>{t.updateHUD(true);t.questTrackHUD();t.inkHud?.place();t.quickBar.place()},R=e=>e.getBoundingClientRect();
 const SEL='.ink-hero,.ink-day,.ink-dial,.campaign-mobile-survey,#qtrack .qt-list,#qtrack .qt-pop,#qtrack .qt-survival,#quickbar .qb-btn,.mwh-dock>div,#worldSpeedChoices,#worldMapChoices,#stats,.lgroup';
 // (the dial is laid over the minimap's rim on purpose)
 const MEANT=[['ink-dial','campaign-mobile-survey']],has=(e,c)=>e.classList.contains(c);
 const seen=e=>{if(!e.getClientRects().length)return false;const r=R(e),cs=getComputedStyle(e);return r.width>1&&r.height>1&&cs.visibility!=='hidden'&&+cs.opacity>.05};
 const name=e=>(e.id?'#'+e.id:'')+'.'+[...e.classList].join('.');
 const clashes=()=>{const L=[...document.querySelectorAll(SEL)].filter(seen),out=[];
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.contains(b)||b.contains(a))continue;
   if(MEANT.some(([x,y])=>has(a,x)&&has(b,y)||has(a,y)&&has(b,x)))continue;
   const p=R(a),q=R(b),w=Math.min(p.right,q.right)-Math.max(p.left,q.left),h=Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top);
   if(w>.5&&h>.5)out.push(name(a)+' x '+name(b)+' ('+Math.round(w)+'x'+Math.round(h)+')')}
  return {n:L.length,out}};
 const check=what=>{const c=clashes();ok(c.n>=5&&!c.out.length,what+': '+c.n+' panels, none on another'+(c.out.length?' ('+c.out.join('; ')+')':''))};
 const click=id=>{document.getElementById(id).click();hud()};
 try{
  if(!t.quickBar.open)t.quickBar.toggle();
  const q=Kit.seeded(5,()=>t.makeQuest('bounty',ash));Kit.seeded(6,()=>q.accept());t.QuestTrack.set('q'+q.id);hud();hud();
  check('on the map, a quest tracked and its note up');
  // ---- measured while hidden: 0 px tall; placed again, the tracker under the card again
  {const h=document.querySelector('.ink-hero');scr.style.setProperty('--ink-hero-h','0px');t.inkHud.place();
   const l=document.querySelector('#qtrack .qt-list');ok(h&&scr.style.getPropertyValue('--ink-hero-h')===h.offsetHeight+'px'&&(!l||R(l).top>=R(h).bottom),'a stale card height measured again: the tracker under the card ('+scr.style.getPropertyValue('--ink-hero-h')+')')}
  // ---- the quick bar over the bottom bar, not on it
  {const b=document.getElementById('quickbar');b.style.bottom='0px';t.quickBar.place();const d=document.querySelector('.mwh-dock');
   ok(d&&R(b).bottom<=R(d).top,'the quick bar placed over the bottom bar again ('+Math.round(R(d).top-R(b).bottom)+' px over it)')}
  click('speedToggle');check('the speed drawer open');window.mobileWorldHud.close();hud();
  click('mapToggle');check('the map drawer open');window.mobileWorldHud.close();hud();
  document.querySelector('.ink-hero').click();hud();ok(scr.classList.contains('party-open'),'the card opens the party\'s details');check('the party\'s details open');
  document.querySelector('.ink-hero').click();hud();check('closed again');
 }finally{if(t.quickBar.open!==was)t.quickBar.toggle()}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
