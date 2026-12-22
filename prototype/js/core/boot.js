/* ---------- the launch screen: every game file downloaded first, then run (the owner, 2026-12-22: "Can we just make a download
   screen and loading all resource required for the game when launching?") ----------
   The game's scripts stand in Ashmark.html's <template id="gamefiles">, in their order, not run. Here each is fetched (BOOT.at at a
   time), one lost on the way tried again (BOOT.tries, BOOT.wait ms between, doubled each time), the bar and the count on the launch
   screen (#boot, the loading overlay's look: style.css 4b). One that never came: Try again, for those alone, no reload of the page.
   Then they are put in the page as script tags, in order, each run as a tag of the page's own would be (from the browser's cache
   now: no second download); then the painted portraits read (PortraitArtwork.ready, BOOT.art ms at most) and the screen goes.
   GAME_READY: once main.js has run and the page has loaded (it stands for the page's load, which now comes before the files:
   gfx/world3d.js boots the 3D view on it). From disk (file://, where fetch is refused) the files are put in at once.
   A test page (?test=) does the same but does not wait for the portraits. Its own tag goes first: the page's scripts are the game's
   alone, as the map's painting workers load them (gfx/worldart.js, gfx/artkeep.js: document.scripts) */
const BOOT={at:8,tries:4,wait:600,art:30000};
document.currentScript.remove();
self.GAME_READY=new Promise(ready=>{
  const el=document.getElementById('boot'),bar=el.querySelector('.lbar i'),step=el.querySelector('.lstep'),btns=el.querySelector('.nav'),
    files=[...document.getElementById('gamefiles').content.querySelectorAll('script')].map(s=>s.getAttribute('src')),
    test=/[?&]test=/.test(location.search),lost=new Set(),sleep=ms=>new Promise(r=>setTimeout(r,ms)),
    loaded=new Promise(r=>document.readyState==='complete'?r():addEventListener('load',r,{once:true}));
  let got=0,mb=0;
  const show=(text,f)=>{step.textContent=text;if(f!=null)bar.style.width=(100*Math.min(1,f)).toFixed(1)+'%'},
    count=()=>show('Downloading the game: '+got+' of '+files.length+' files ('+mb.toFixed(1)+' MB)',.9*got/files.length);
  // (one file, tried again while it does not come)
  async function get(u){for(let i=0,w=BOOT.wait;i<BOOT.tries;i++,w*=2){
    try{const r=await fetch(u);if(r.ok){mb+=(await r.arrayBuffer()).byteLength/1048576;return true}}catch(_){}
    if(i<BOOT.tries-1){show('Weak signal: trying again…');await sleep(w)}}return false}
  async function fetchAll(){const list=lost.size?[...lost]:files;let i=0;
    await Promise.all(Array.from({length:BOOT.at},async()=>{while(i<list.length){const u=list[i++];
      if(await get(u)){got++;lost.delete(u)}else lost.add(u);count()}}));
    if(!lost.size)return run();
    show(lost.size+(lost.size>1?' files':' file')+' did not arrive. Check the connection, then try again.');
    btns.innerHTML='<button class="btn primary" type="button">Try again</button>';btns.firstChild.onclick=()=>{btns.innerHTML='';count();fetchAll()}}
  // (the files run in order: async=false keeps a script tag's order; main.js, the last, ends it)
  function run(){let n=0;show('Starting the game…',.9);
    for(const src of files){const s=document.createElement('script');s.async=false;s.setAttribute('src',src);
      s.onload=s.onerror=()=>{if(++n===files.length)ran();else if(!(n%20))bar.style.width=(90+5*n/files.length).toFixed(1)+'%'};
      document.body.appendChild(s)}}
  async function ran(){await loaded;ready();
    if(!test){show('Painting the portraits…',.95);await Promise.race([self.PortraitArtwork?.ready,sleep(BOOT.art)]);await document.fonts?.ready}
    el.remove()}
  if(location.protocol==='file:')run();else{count();fetchAll()}
});
