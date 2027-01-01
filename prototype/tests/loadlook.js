'use strict';
// A loaded game looks as the saved one did (save.js, lots.js, gfx/structures.js lotSprite). A holding's centre stands with its
// holding's walls (wallOf), read from the holding each time it is drawn: the lot keeps no copy of them, which a save would leave
// out (before, a loaded town's citadel, a castle's keep or a walled village's hall stood with no walls until its walls next
// changed). A game is saved, loaded in the game (at once,
// LOADING.sync), then loaded from the title screen, as Continue does (its steps over the page's frames, the world held still
// meanwhile): each time the picture of every building of every holding (its make, which the 3D models take too) and the painted
// world (worldCv) are the same. (The 2D view itself is no longer compared pixel for pixel: paused, the owner, 2027-01-01,
// "completely pause 2d support from now on and focus in 3d".)
window.RUN=async()=>{const o=[],ok=(c,m)=>{o.push((c?'PASS ':'FAIL ')+m);Kit.progress((c?'PASS ':'FAIL ')+m.slice(0,90))},info=m=>o.push('INFO '+m),t=T,G=t.G,P=t.P,W=t.W,LD=t.LOADING;
const r0=Math.random,pn=performance.now,t0=pn.call(performance),uw=t.updateWorld;let now=1e7;
const fnv=a=>{let h=2166136261;for(let i=0;i<a.length;i++)h=Math.imul(h^a[i],16777619)>>>0;return h.toString(16).padStart(8,'0')};
const pix=c=>fnv(new Uint32Array(c.getContext('2d', { willReadFrequently: true }).getImageData(0,0,c.width,c.height).data.buffer));
try{
 try{localStorage.clear()}catch(e){}
 Math.random=t.seeded(9001);t.act('begin','soldier');Math.random=r0;G.quietEvents=true;G.mode='world';G.modal=false;t.hidePanel();
 performance.now=()=>now;const TW=t.TOWNS;
 // every building's picture of every holding (each lot's: its kind, people, level, state and, the centre, its walls)
 const pics=()=>TW.map((z,i)=>(i%8||Kit.progress('pictures '+i+' of '+TW.length),z.name)+':'+(z.lots||[]).map(l=>pix(t.lotSprite(z,l))).join(','));
 const samePics=(A,B,what)=>{const d=A.filter((s,i)=>s!==B[i]).map(s=>s.split(':')[0]);
   ok(!d.length,what+': every building of every holding drawn as before ('+TW.length+' holdings, '+TW.reduce((a,z)=>a+(z.lots||[]).length,0)+' buildings)'+(d.length?'; differ at '+d.join(', '):''))};
 const walls=()=>TW.map(z=>{const c=t.lotCentre(z);t.lotSprite(z,c);return c._fort===t.wallOf(z)}).every(Boolean);
 const p0=pics(),w0=pix(t.worldCv());
 ok(walls()&&TW.some(z=>t.wallOf(z)>1),'every centre stands with its holding\'s walls (stone walls or more at '+TW.filter(z=>t.wallOf(z)>1).length+' holdings)');
 // ---- loaded in the game, at once
 G.mode='world';t.saveGame(true,'quick');t.loadGame('quick');
 ok(walls(),'after a load every centre still stands with its holding\'s walls');
 samePics(p0,pics(),'loaded in the game');
 ok(pix(t.worldCv())===w0,'loaded in the game: the painted world is as before');
 // ---- loaded from the title screen, as Continue does: the overlay's steps over the page's frames (the world held still)
 {t.showTitle();t.frame();ok(G.mode==='title','the title screen, the world drawn behind it');
  const hold=(0,eval)('f=>{updateWorld=f}');hold(()=>{});LD.sync=false;performance.now=pn;
  try{t.loadGame('quick');await LD.task}finally{LD.sync=true;hold(uw);performance.now=()=>now}
  ok(G.mode==='world','Continue loads the game');
  samePics(p0,pics(),'loaded from the title');
  ok(pix(t.worldCv())===w0,'loaded from the title: the painted world is as before')}
}catch(e){o.push('EXC '+e.message+' '+e.stack)}
finally{Math.random=r0;performance.now=pn;LD.sync=true}
info('took '+((pn.call(performance)-t0)/1000).toFixed(1)+' s');
const d=document.createElement('pre');d.id='OUT';d.textContent=o.concat(ERR.map(e=>'ERR '+e)).join('\n');document.body.appendChild(d)};
