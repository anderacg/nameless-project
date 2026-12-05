'use strict';
// The quest tracker (ui/questtrack.js; world/quests.js QuestTrack.list/set; the owner, 2026-10-30: "a quest tracking tab at the
// left-hand side for quick access like RPG games; the popup below that tracking tab, disappearing automatically in 5 secs with an
// animation"): a quest taken shows its note under the tracker with Track and ×, its bar running QTRACK.show s, gone after; Track
// adds it to the tracker (under the band card, its title, what to do, the way) and marks it on the map; several can be tracked,
// the newest first; a click opens it in your Quests; it leaves the tracker when it ends; a save keeps the list.
Kit.suite(({ok})=>{
 const t=T,P=t.P,G=t.G,ash=t.townBy('Ashford');Kit.begin('soldier',1);Kit.clear();Kit.world();Kit.goTo(ash.x+60,ash.y+40);
 const tr=()=>document.getElementById('qtrack'),pop=()=>tr()?.querySelector('.qt-pop'),rows=()=>[...(tr()?.querySelectorAll('.qt-list:not(.qt-road) .qt-row')||[])];
 const take=s=>{const q=Kit.seeded(s,()=>t.makeQuest('bounty',ash));Kit.seeded(s+1,()=>q.accept());t.updateHUD(true);return q};
 t.updateHUD(true);ok(!rows().length&&!pop(),'nothing tracked, nothing taken: no quest in the tracker (its Nearby entry aside)');
 const q1=take(5);ok(pop()&&pop().textContent.includes(q1.title)&&pop().querySelector('[data-act="qt-track"]')&&pop().querySelector('[data-act="qt-hide"]'),'a quest taken: its note under the tracker, with Track and ×');
 {const x=pop().querySelector('.qt-x'),r=x&&x.getBoundingClientRect(),pr=pop().getBoundingClientRect();ok(t.QTRACK.show===10&&x&&x.dataset.act==='qt-hide'&&(!pr.width||r.width<=24&&r.right>pr.right-12&&r.top<pr.top+12),'its × small, in its top corner; shown '+t.QTRACK.show+' s (the owner, 2026-11-04: 5 more)')}
 {const bar=pop().querySelector('.qt-bar i'),cs=getComputedStyle(bar);ok(cs.animationName==='qt-run'&&parseFloat(cs.animationDuration)===t.QTRACK.show,'its bar runs down over '+t.QTRACK.show+' s')}
 {t.frame();/* (the page's mode is set as a frame is drawn: off the map the tracker is not shown at all, style.css) */const r=tr().getBoundingClientRect();
  if(window.campaignHud?.desktop){const m=t.worldMiniRect(),k=t.cv.clientWidth/t.VW,c=t.cv.getBoundingClientRect();ok(r.width>0&&r.top>=c.top+(m.y+m.h)*k&&Math.abs(r.right-(c.left+(m.x+m.w)*k))<16,'on a desktop: under the map at the top right, at its right edge (ui/questtrack.js qtPlace)')}
  else{const s=document.getElementById('stats').getBoundingClientRect();ok(r.width>0&&r.top>=s.bottom&&Math.abs(r.left-s.left)<2,'under your band card, at its left edge')}}
 {const pn=performance.now;let now=pn.call(performance)+(t.QTRACK.show+.5)*1000;performance.now=()=>now;try{t.updateHUD(true)}finally{performance.now=pn}ok(!pop()&&!rows().length,'after '+t.QTRACK.show+' s it is gone by itself; nothing tracked: no tracker')}
 const q2=take(9);pop().querySelector('[data-act="qt-track"]').click();
 ok(!pop()&&rows().length===1&&rows()[0].textContent.includes(q2.title)&&P.track==='q'+q2.id&&rows()[0].classList.contains('on'),'Track: in the tracker, marked on the map');
 ok(rows()[0].querySelector('small').textContent.length>3&&/tiles|here/.test(rows()[0].textContent),'its line: what to do, and which way ('+rows()[0].querySelector('em')?.textContent+')');
 const q3=take(13);pop().querySelector('[data-act="qt-hide"]').click();ok(!pop()&&rows().length===1,'×: let go, not tracked');
 t.QuestTrack.set('q'+q3.id);t.updateHUD(true);ok(rows().length===2&&rows()[0].textContent.includes(q3.title)&&P.track==='q'+q3.id,'tracked from your Quests too: two in the tracker, the newest first and marked');
 rows()[1].click();ok(G.mode==='quests'&&document.getElementById('panel').textContent.includes(q2.title),'a click opens it in your Quests');t.act('quests-close');Kit.world();
 t.saveGame(true,'1');t.loadGame('1');t.updateHUD(true);ok(rows().length===2&&P.track==='q'+q3.id,'a save keeps them');
 t.QuestTrack.set(null);t.updateHUD(true);ok(rows().length===1&&!P.track,'untracked in your Quests: gone from the tracker, none marked');
 t.QuestTrack.set('q'+q3.id);t.QuestTrack.drop('q'+q3.id);t.updateHUD(true);ok(rows().length===1&&P.track==='q'+q2.id,'a marked quest over: the next tracked one is marked')
 // ======== several taken at once: their notes stacked
 {const pops=()=>[...(tr()?.querySelectorAll('.qt-pop')||[])],qs=[21,25,29].map(take);
  ok(pops().length===3&&qs.every((q,i)=>pops()[i].textContent.includes(q.title)),'three quests taken at once: three notes, stacked, the first on top');
  const keep=pops()[2];pops()[1].querySelector('[data-act="qt-hide"]').click();ok(pops().length===2&&pops()[1]===keep&&pops()[0].textContent.includes(qs[0].title),'× on one: only it goes, the others\' notes (their bars) as they were');
  pops()[0].querySelector('[data-act="qt-track"]').click();ok(pops().length===1&&rows().some(r=>r.textContent.includes(qs[0].title)),'Track on one: it joins the tracker, the other note stays');
  [33,37,41].map(take);ok(pops().length===t.QTRACK.stack,'at most '+t.QTRACK.stack+' at once, the newest');
  const pn=performance.now;let now=pn.call(performance)+(t.QTRACK.show+.5)*1000;performance.now=()=>now;try{t.updateHUD(true)}finally{performance.now=pn}ok(!pops().length,'their time up, all gone')}
 // ======== a note's time and its bar (the owner, 2026-12-05: "the quest track cooldown seems bug": drawn afresh its bar stood full
 // again, and a window's time was taken off a note not seen)
 {const pn=performance.now,QT=t.QT,S=t.QTRACK.show;let now=pn.call(performance);const tick=s=>{now+=s*1000;t.updateHUD(true)};performance.now=()=>now;
  try{const q=take(45),p=QT.pops.find(p=>p.k==='q'+q.id),bar=()=>-parseFloat(pop().querySelector('.qt-bar i').style.animationDelay);
   tick(3);const kept=pop();QT.el.dataset.sig='';t.updateHUD(true);ok(pop()===kept&&Math.abs(p.left-(S-3))<.01&&Math.abs(bar()-3)<.01,'drawn afresh 3 s on: its bar 3 s down ('+bar().toFixed(2)+'), not full again');
   G.modal=true;tick(.1);tick(4);ok(tr().hidden&&Math.abs(p.left-(S-3))<.01,'a window open for 4 s: its time does not run under it ('+p.left.toFixed(2)+' s left)');
   G.modal=false;tick(.1);ok(pop()&&pop()!==kept&&Math.abs(bar()-3)<.01,'the window shut: the note is back, its bar where it stood');
   tick(S-3.2);ok(pop()&&pop().classList.contains('going')&&Math.abs(p.left-.2)<.01,'its last moment: going');tick(.3);ok(!pop(),'its '+S+' s on screen up: gone')}
  finally{performance.now=pn;G.modal=false}}
 G.mode='battle';t.updateHUD(true);ok(tr().hidden,'not in battle');Kit.world();t.updateHUD(true);
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
