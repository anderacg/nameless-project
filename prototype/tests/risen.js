'use strict';
// The risen dead abroad (world/monsters.js RisenDead, data/undead.js UNDEAD.roam, MONSTERS.risen; the owner, 2026-12-04: "Is there a
// skeleton wandering around as well?", then "Yes all"): never born as a beast is; at nightfall bands of skeletons and their archers
// rise in the wilds near you and sink back at dawn (not while fighting); at dawn one wanders out of each crypt and undead cave, kept
// near it, and a rare one rises anywhere far off, up to its cap; a mixed band loses its men one by one, keeps its walk when saved, and
// meets you as the dead do; off, none.
Kit.suite(({ok})=>{
 const t=T,G=t.G,P=t.P,W=t.W,U=t.UNDEAD.roam,R0=JSON.parse(JSON.stringify(U)),risen=w=>t.RisenDead.of(w);
 const reset=()=>{W.monsters=W.monsters.filter(m=>m.id!=='risen');Object.assign(U,JSON.parse(JSON.stringify(R0)))};
 try{
  Kit.begin('soldier',5);Kit.clear();Kit.world();reset();
  const M=t.MONSTERS.risen;
  ok(M&&M.undead&&!M.where.length&&!M.w&&M.mix.map(x=>x[0]).join()==='skeleton,skel_archer'&&t.ST.skeleton.undead,'the risen dead: skeletons and their archers, undead, never born as a beast is (no ground, no weight)');
  // ---- nightfall: near you, in the wilds, mixed
  {U.night.chance=1;U.night.n=[2,2];t.RisenDead.hour(U.at.dusk);const L=risen('night');
   ok(L.length===2&&L.every(m=>{const d=Math.hypot(m.x-P.x,m.y-P.y);return d>=U.night.near[0]-1&&d<=U.night.near[1]+1&&t.lairLand(m.x,m.y,false)&&t.habitatAt(m.x,m.y).length}),'at nightfall two bands rise in the wilds near you ('+L.map(m=>Math.round(Math.hypot(m.x-P.x,m.y-P.y))+' px').join(', ')+')');
   const big=L.find(m=>m.n>=3)||L[0];if(big.n<3){big.n=4;t.asMonster(big).changed()}
   const tr=big.troops,kinds=new Set(tr);ok(tr.length===big.n&&kinds.has('skeleton')&&tr.every(k=>M.mix.some(([u])=>u===k))&&t.monPower(big)>0,'a band of them: '+Object.entries(t.countsOf(tr)).map(([k,n])=>n+' '+k).join(', ')+', its strength '+t.monPower(big));
   // ---- a mixed band's losses, its counts, its record
   {const m=t.asMonster(big),n0=m.n,out=m.removeAny(1);ok(out.length===1&&m.n===n0-1&&m.troops.length===n0-1,'one of them falls: '+out[0]+', '+m.n+' left');
    m.troops=['skeleton','skeleton','skel_archer','wolf'];ok(m.n===3&&t.countsOf(m.troops).skel_archer===1&&!m.troops.includes('wolf'),'its men set: its own kinds alone (3, one archer)');
    const back=t.asMonster(JSON.parse(JSON.stringify(m)));ok(back.walk==='night'&&back.id==='risen'&&back.n===3&&back.troops.length===3,'saved and loaded: still a night walker of 3')}
   // ---- dawn: gone, but not one in a fight
   {const keep=L[1];keep.fight={};t.RisenDead.hour(U.at.dawn);const left=risen('night');ok(left.length===1&&left[0]===keep,'at dawn they sink back into the earth, but not one still fighting');keep.fight=null;reset()}}
  // ---- haunts: by each crypt and undead cave not cleared, one of its own
  {const homes=W.sites.filter(s=>s instanceof t.Cave&&s.id==='undead'&&!s.cleared);U.haunt.chance=1;U.night.chance=0;U.roam.chance=0;t.RisenDead.hour(U.at.dawn);const H=risen('haunt');
   ok(homes.length>0&&H.length===Math.min(homes.length,U.haunt.cap)&&H.every(m=>homes.some(s=>Math.hypot(m.hx-s.x,m.hy-s.y)<=U.haunt.near[1]+1)),'at dawn a band wanders out of the crypts and undead caves ('+H.length+' of '+homes.length+': its cap), each near its own');
   t.RisenDead.hour(U.at.dawn);ok(risen('haunt').length===H.length,'and no second one while the first is about');reset()}
  // ---- roamers: far from you and the holdings, up to the cap
  {U.roam.chance=1;U.haunt.chance=0;for(let i=0;i<4;i++)t.RisenDead.hour(U.at.dawn);const L=risen('roam'),S=t.WORLD_SCALE.spawn;
   ok(L.length===U.roam.cap&&L.every(m=>Math.hypot(m.x-P.x,m.y-P.y)>=S.monster[1]&&!t.TOWNS.some(h=>Math.hypot(h.x-m.x,h.y-m.y)<S.monsterHold)),'a rare band anywhere, far from you and the holdings: '+L.length+' after four dawns (its cap)');reset()}
  // ---- meeting one: the dead's own words
  {U.night.chance=1;U.night.n=[1,1];t.RisenDead.hour(U.at.dusk);const m=risen('night')[0];t.SEAMLESS.on=false;try{t.startMonster(m)}finally{t.SEAMLESS.on=true}
   const txt=document.getElementById('panel')?.textContent||document.body.textContent;ok(G.enc&&G.enc.kind==='monster'&&G.enc.list.every(k=>t.ST[k].undead)&&txt.includes('in the open'),'met: a fight with the dead, in their own words');Kit.done({cont:true,world:true});reset()}
  // ---- the beasts' own count: the dead not among them
  {const D=t.density(t.WM),n0=W.monsters.length,cap0=D.monsterCap;U.roam.chance=1;for(let i=0;i<3;i++)t.RisenDead.hour(U.at.dawn);const beasts=W.monsters.filter(m=>m.id!=='risen').length;
   D.monsterCap=beasts+1;let made=0;const r0=t.spawnMonster;window.spawnMonster=()=>{made++};try{t.monsterDay()}finally{window.spawnMonster=r0;D.monsterCap=cap0}
   ok(risen('roam').length>0&&made>0,'the beasts still born with the dead about: they take no beast\'s place');reset()}
  // ---- off
  {U.on=false;U.night.chance=1;U.haunt.chance=1;U.roam.chance=1;t.RisenDead.hour(U.at.dusk);t.RisenDead.hour(U.at.dawn);ok(!risen().length,'UNDEAD.roam off: none');reset()}
 }finally{reset()}
});
