'use strict';
// Lone ones (data/world.js LONE; the owner, 2026-12-03: "Make enemy or monster can be a group of one unit as well. Same goes for
// wildlife"): a pack of beasts, an outlaw band and a wild herd may be one alone, told by the spot's hash (never a draw: the same
// spot the same); a lone outlaw has no chieftain, a lone beast of the wild never regrows into a herd, and it stays lone over a save.
Kit.suite(({ok})=>{
 const t=T,L=t.LONE,W=t.W,lone0=window.loneAt;
 try{
  Kit.begin('soldier',1);
  // ---- the table and its hash: the same spot the same, about its share
  {let n=0;for(let i=0;i<2000;i++)if(t.loneAt('game',i*37,i*53))n++;
   ok(L.beast>0&&L.outlaw>0&&L.game>0&&t.loneAt('beast',120,340)===t.loneAt('beast',120,340),'the same spot, the same answer');
   ok(Math.abs(n/2000-L.game)<.05,'about its share alone: '+(n/20).toFixed(1)+'% of game ('+L.game*100+'%)')}
  // ---- a beast alone: a pack of one, "Lone wolf"
  {const land=W.monsters.find(m=>m.id==='wolf')||W.monsters[0];
   window.loneAt=k=>k==='beast';const m=t.MonsterRegions.birth(land.id,land.x,land.y,t.monRng());window.loneAt=lone0;
   ok(m.n===1&&/Lone /.test(m.tip()),'a beast alone: '+m.n+' ('+m.tip().replace(/<[^>]+>/g,' ').trim().slice(0,30)+')');
   W.monsters.splice(W.monsters.indexOf(m),1);
   const r=t.monRng(),m2=t.MonsterRegions.birth(land.id,land.x,land.y,r);ok(m2.n>=1,'else its pack as before ('+m2.n+')');W.monsters.splice(W.monsters.indexOf(m2),1)}
  // ---- an outlaw alone: one man, no chieftain; one coming back with his chieftain is never alone
  {const b0=t.bandits.length;window.loneAt=k=>k==='outlaw';t.spawnBandit(true);const b=t.bandits[t.bandits.length-1];
   ok(t.bandits.length===b0+1&&b.n===1&&b.fighters===1&&!b.ld&&/>1 fighter\b(?!s)/.test(b.tip()),'an outlaw alone: '+JSON.stringify(b.troops)+', no chieftain, "1 fighter"');
   const ld=t.newChief('bandits',2);t.spawnBandit(true,ld);const c=t.bandits[t.bandits.length-1];window.loneAt=lone0;
   ok(c.ld===ld&&c.n>1,'a chieftain back with a new band: never alone ('+c.n+')')}
  // ---- game alone: one, it never regrows, and it stays lone over a save
  {window.loneAt=k=>k==='game';const W0=W.critters.slice();let c=null;
   for(let i=0;i<60&&!c;i++){W.critters=[];t.spawnCritter(false);const x=W.critters[0];if(x&&x.lone)c=x}window.loneAt=lone0;
   ok(c&&c.n===1&&!/×/.test(c.tip()),'game alone: one '+(c&&t.CRITTERS[c.id].one)+' ('+(c&&c.tip().replace(/<[^>]+>/g,' ').trim().slice(0,24))+')');
   if(c){for(let d=0;d<40;d++)t.critterDay();ok(c.n===1,'it never regrows into a herd ('+c.n+' after 40 days)');
    const back=t.herdRec(JSON.parse(JSON.stringify(c)));ok(back.lone&&back.n===1,'saved and loaded: still alone')}
   W.critters=W0}
 }finally{window.loneAt=lone0}
});
