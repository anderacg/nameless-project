'use strict';
/* ---------- how the last run of the page ended (the owner, 2026-12-31: "Game still keep refresh itself") ----------
   A phone that closes the page for what it holds (core/letgo.js) or in the background loads it again and says nothing. So:
   - the game is saved (the autosave) as the page goes out of view, where it may be saved at all and no fight is on;
   - every LASTRUN.every ms of a game in view it notes that it runs (this browser's storage: how long, the day); the page left as
     pages are left (pagehide) or gone out of view clears the note. One still there as the page opens is a page closed under you:
     the main menu says so, and that Continue takes the game up (ui/mainmenu.js main), till a game starts.
   Nothing leaves the device */
const LASTRUN={on:true,key:SAVE+'.run',every:5000,old:86400000};
const LastRun={
  at:0,t0:0,ended:null,
  read(){try{const r=JSON.parse(localStorage.getItem(LASTRUN.key));return r&&r.at>0?r:null}catch(_){return null}},
  clear(){this.at=0;try{localStorage.removeItem(LASTRUN.key)}catch(_){}},
  begin(){const r=this.read();this.ended=r&&Date.now()-r.at<LASTRUN.old?r:null;this.clear()},
  // (each frame's idle part of a game in play: main.js)
  step(now){if(!LASTRUN.on||this.at&&now-this.at<LASTRUN.every||document.hidden)return;if(!this.t0)this.t0=now;this.at=now;this.ended=null;
    try{localStorage.setItem(LASTRUN.key,JSON.stringify({at:Date.now(),min:Math.round((now-this.t0)/60000),day:G.day}))}catch(_){}},
  // (what the main menu says of it; '' nothing)
  note(){const r=this.ended;return r?'Closed by your device'+(r.min>0?' after '+r.min+' min':'')+', likely to free memory.'+(latestSlot()?' Continue has your last save.':''):''},
  hidden(){this.clear();if(LASTRUN.on&&WM&&!B&&ESC_SAVE.includes(G.mode))saveGame(true,'auto',true)}
};
if(!/[?&]test=/.test(location.search)){
  LastRun.begin();
  addEventListener('pagehide',()=>LastRun.clear());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)LastRun.hidden()})
}
