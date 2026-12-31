// How the last run of the page ended (js/core/lastrun.js; the owner, 2026-12-31: "Game still keep refresh itself"): a page closed under
// you is told on the main menu, one you left is not, and going out of view saves the game, but never in a fight
Kit.suite(({ok})=>{const t=T,L=t.LastRun,K=t.LASTRUN.key,keep=localStorage.getItem(K),b=t.B,mode=t.G.mode,save=window.saveGame;let saved=0;
  try{L.clear();L.begin();ok(!L.ended&&L.note()==='','a first run: nothing to say');
    t.G.mode='world';L.t0=0;L.step(1000);L.step(2000);const a=L.read();ok(a&&a.day===t.G.day,'in play it notes that it runs');
    L.step(1000+14*60000);ok(L.read().min===14,'and how long');
    L.begin();ok(L.ended&&/^Closed by your device after 14 min/.test(L.note()),'the page gone with the note still there: "'+L.note()+'"');
    ok(!L.read(),'told once: the note is used up');
    L.step(1e7);ok(L.note()==='','a game in play again: no more said');
    L.clear();L.begin();ok(L.note()==='','a page left as pages are left: nothing');
    localStorage.setItem(K,JSON.stringify({at:Date.now()-2*t.LASTRUN.old,min:3}));L.begin();ok(!L.ended,'one of days ago: nothing');
    localStorage.setItem(K,'{broken');L.begin();ok(!L.ended,'one that cannot be read: nothing');
    window.saveGame=q=>{saved+=q?1:9};(0,eval)('B=null');L.step(2e7);L.hidden();ok(saved===1&&!L.read(),'out of view: saved quietly, and no note left');
    {const sk=t.slotKey('auto'),was=localStorage.getItem(sk),sync=t.LOADING.sync;try{window.saveGame=save;localStorage.removeItem(sk);t.LOADING.sync=false;L.hidden();const d=t.readSlot('auto');ok(d&&!d.z&&d.P.army&&d.day===t.G.day,'and it is written before the page can go, whole')}
     finally{t.LOADING.sync=sync;window.saveGame=q=>{saved+=q?1:9};if(was===null)localStorage.removeItem(sk);else localStorage.setItem(sk,was)}}
    (0,eval)('B={}');L.hidden();ok(saved===1,'in a fight: not saved');(0,eval)('B=null');t.G.mode='title';L.hidden();ok(saved===1,'on the title: not saved')
  }finally{window.saveGame=save;window.__b=b;(0,eval)('B=window.__b');t.G.mode=mode;L.ended=null;if(keep===null)localStorage.removeItem(K);else localStorage.setItem(K,keep)}
});
