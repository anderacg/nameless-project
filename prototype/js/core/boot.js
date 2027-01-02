/* ---------- the launch screen: every game file downloaded first, then run (the owner, 2026-12-22: "Can we just make a download
   screen and loading all resource required for the game when launching?"), and kept on the device (the owner, 2026-12-22: "recheck
   and make pre-load assets available and store in cahce") ----------
   The game's scripts stand in Ashmark.html's <template id="gamefiles">, in their order, not run. Its other files (pictures, the
   painting workers, the 3D library: all it asks for while it runs) stand in <script id="gameassets">, each with its stamp (written
   by scripts/stamp-web.py). bootFiles: the whole list, the stylesheets and this file with them.
   Launch: each file fetched (BOOT.at at a time), one lost on the way tried again (BOOT.tries, BOOT.wait ms between, doubled each
   time; no byte for BOOT.slow ms ends a try), the bar and the count on the launch screen (#boot, the loading overlay's look:
   style.css 4b). One that never came: Try again, for those alone, no reload of the page; only pictures lost: Start anyway too.
   Scripts that do not run for BOOT.late ms (not kept, the network gone since): a Reload button.
   Kept (bootKeeps: served over https by a browser with a service worker and a cache; ?cache=1 asks for it elsewhere, ?cache=0
   forgets it all, the worker too): each file goes into the cache BOOT.files under the address the game asks for, and ../sw.js
   (the worker) answers the game from there. A file there already counts at once and is not downloaded: a script's or
   stylesheet's address names its content (?v=); an asset is kept under its bare name, its stamp beside it (x-v), and fetched
   anew (?stamp=, past every cache) when the page names another. Only a file whose bytes are its stamp's is kept (bootCrc;
   a network's own page in its place, a site half deployed: used this time, fetched again the next). When all are in, the page itself is kept (BOOT.pages: what
   sw.js gives when the network does not) and what the cache holds that the page no longer names is dropped (bootStale;
   BOOT.settled once that is done). Nothing here reloads the page by itself.
   Not kept (http, a test page, a browser without the parts): the scripts alone are fetched first, as before.
   Then they are put in the page as script tags, in order, each run as a tag of the page's own would be (from the cache, or the
   browser's: no second download); then the fonts (and the painted portraits, where those are shown: PortraitArtwork.ready) read, BOOT.art ms at most, and the screen goes.
   GAME_READY: once main.js has run and the page has loaded (it stands for the page's load, which now comes before the files:
   gfx/world3d.js boots the 3D view on it). From disk (file://, where fetch is refused) the files are put in at once.
   A test page (?test=) does the same but does not wait for the portraits. Its own tag goes first: the page's scripts are the game's
   alone, as the map's painting workers load them (gfx/worldart.js, gfx/artkeep.js: document.scripts) */
const BOOT={at:8,tries:4,wait:600,slow:20000,late:60000,art:30000,claim:3000,files:'ashmark-files-1',pages:'ashmark-pages-1',sw:'../sw.js',list:[],kept:false,settled:false};
// whether the files are kept on this device (loc: the page's address; nav: the navigator; store: the browser's caches)
function bootKeeps(loc,nav,store){const q=loc.search||'';
  return !/[?&](test=|cache=0)/.test(q)&&(loc.protocol==='https:'||/[?&]cache=1/.test(q))&&!!(nav&&nav.serviceWorker)&&!!store}
// a file's stamp as scripts/stamp-web.py makes it (CRC-32, carriage returns left out), a piece of the file at a time (c: -1 at first)
const BOOT_CRC=new Int32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^(n>>>1):n>>>1;return n});
function bootCrc(c,bytes){for(let i=0;i<bytes.length;i++){const b=bytes[i];if(b!==13)c=BOOT_CRC[(c^b)&255]^(c>>>8)}return c}
// a page's files, in the order they are downloaded: [{u: the address it is kept under (the game's own), from: where it is fetched
// (with its stamp), v: an asset's stamp, sum: the stamp its bytes must have to be kept (none: a joined file, named by its
// content), need: the game cannot start without it, run: a game script}]
function bootFiles(doc){const at=s=>[...doc.querySelectorAll(s)].map(e=>e.getAttribute(e.tagName==='LINK'?'href':'src')).filter(u=>u&&!/^[a-z]+:/i.test(u)),
    file=(u,run)=>({u,from:u,v:'',sum:(/\?v=([0-9a-f]{8})$/.exec(u)||[])[1]||'',need:true,run}),as=doc.getElementById('gameassets'),tp=doc.getElementById('gamefiles');
  return [...at('link[rel="stylesheet"]'),...at('script[src*="core/boot.js"]')].map(u=>file(u,false))
    .concat([...(tp?tp.content.querySelectorAll('script'):[])].map(s=>file(s.getAttribute('src'),true)),
      (as?JSON.parse(as.textContent):[]).map(([u,v])=>({u,from:u+'?stamp='+v,v,sum:v,need:false,run:false})))}
// what the cache holds of this site (root: its address) that the page no longer names (keep: the addresses it does)
function bootStale(urls,keep,root){return urls.filter(u=>u.startsWith(root)&&!keep.has(u))}
// the download. env: {store: the cache the files go in (none: fetched only), fetch, show(text, how far 0-1)}
class Launch{
  constructor(files,env){Object.assign(this,{files,store:env.store||null,fetch:env.fetch,show:env.show||(()=>{}),got:0,mb:0,loose:0,lost:new Set()})}
  count(){this.show('Downloading the game: '+this.got+' of '+this.files.length+' files ('+this.mb.toFixed(1)+' MB)',.9*this.got/this.files.length)}
  async held(f){try{const r=this.store&&await this.store.match(f.u);return !!r&&(!f.v||r.headers.get('x-v')===f.v)}catch(_){return false}}
  // (one try: its bytes, or nothing; the clock starts again with every piece that comes)
  async pull(u){const ac=new AbortController(),parts=[];let t=0,c=-1;const tick=()=>{clearTimeout(t);t=setTimeout(()=>ac.abort(),BOOT.slow)};
    try{tick();const r=await this.fetch(u,{signal:ac.signal});if(!r.ok)return null;const rd=r.body&&r.body.getReader?r.body.getReader():null;
      for(;;){const x=rd?await rd.read():(clearTimeout(t),{value:new Uint8Array(await r.arrayBuffer())});if(x.done)break;
        parts.push(x.value);this.mb+=x.value.length/1048576;if(this.store)c=bootCrc(c,x.value);this.count();if(!rd)break;tick()}
      return Object.assign(new Blob(parts,{type:r.headers.get('content-type')||''}),{sum:((c^-1)>>>0).toString(16).padStart(8,'0')})}
    catch(_){return null}finally{clearTimeout(t)}}
  // (into the cache, if its bytes are its stamp's (one without a stamp: if it is no page), else used and not kept: loose; one that
  // will not go in, the device full: nothing more is kept, the game starts all the same)
  async keep(f,b){if(!this.store)return;if(f.sum?b.sum!==f.sum:/html/.test(b.type)){this.loose++;return}
    try{await this.store.put(f.u,new Response(b,{headers:{'content-type':b.type,'x-v':f.v}}))}catch(_){this.store=null}}
  async get(f){if(await this.held(f))return true;
    for(let i=0,w=BOOT.wait;i<BOOT.tries;i++,w*=2){const b=await this.pull(f.from);if(b){await this.keep(f,b);return true}
      if(i<BOOT.tries-1){this.show('Weak signal: trying again…');await new Promise(r=>setTimeout(r,w))}}
    return false}
  // (every file, or those lost the last time alone: true when none is lost)
  async all(){const list=this.lost.size?[...this.lost]:this.files;let i=0;
    await Promise.all(Array.from({length:BOOT.at},async()=>{while(i<list.length){const f=list[i++];
      if(await this.get(f)){this.got++;this.lost.delete(f)}else this.lost.add(f);this.count()}}));
    return !this.lost.size}
}
BOOT.list=bootFiles(document);try{BOOT.kept=bootKeeps(location,navigator,self.caches)}catch(_){}
document.currentScript.remove();document.getElementById('gameassets')?.remove();
self.GAME_READY=new Promise(ready=>{
  const el=document.getElementById('boot'),bar=el.querySelector('.lbar i'),step=el.querySelector('.lstep'),btns=el.querySelector('.nav'),
    all=BOOT.list,files=all.filter(f=>f.run).map(f=>f.u),kept=BOOT.kept,S=navigator.serviceWorker,
    root=new URL('.',new URL(BOOT.sw,location.href)).href,
    test=/[?&]test=/.test(location.search),sleep=ms=>new Promise(r=>setTimeout(r,ms)),
    loaded=new Promise(r=>document.readyState==='complete'?r():addEventListener('load',r,{once:true}));
  const show=(text,f)=>{step.textContent=text;if(f!=null)bar.style.width=(100*Math.min(1,f)).toFixed(1)+'%'},
    L=new Launch(kept?all:all.filter(f=>f.run),{fetch:(u,o)=>fetch(u,o),show});
  // (the bottom bar: the way on at the right, another at the left)
  function ask(on,other){btns.innerHTML=(other?'<button class="btn" type="button"></button><span class="grow"></span>':'')+'<button class="btn primary" type="button"></button>';
    [other,on].filter(Boolean).forEach(([label,fn],i)=>{const b=btns.querySelectorAll('button')[i];b.textContent=label;b.onclick=()=>{btns.innerHTML='';fn()}})}
  // (kept: the worker that answers from the cache, and the cache; either refused: the game starts without)
  const sw=kept?S.register(BOOT.sw).catch(()=>null):Promise.resolve(null);
  // (?cache=0, or a local server's page not kept that a worker still answers (it was once opened with ?cache=1): this site's worker
  // and what it kept, gone)
  if(!kept&&(S&&S.controller&&location.protocol!=='https:'||/[?&]cache=0/.test(location.search)))try{
    S&&S.getRegistrations().then(rs=>rs.forEach(r=>r.scope===root&&r.unregister()),()=>{});
    for(const k of [BOOT.files,BOOT.pages])self.caches&&caches.delete(k).catch(()=>{})}catch(_){}
  async function fetchAll(){
    if(await L.all())return run();
    const n=L.lost.size,soft=![...L.lost].some(f=>f.need);
    show(n+(n>1?' files':' file')+' did not arrive. Check the connection, then try again.'+(soft?' The game can start without: a few pictures would be missing.':''));
    ask(['Try again',()=>{L.count();fetchAll()}],soft&&['Start anyway',run])}
  // (the worker in charge of this page before its files run, so they come from the cache: a first visit waits for it, BOOT.claim ms at most)
  async function control(){const reg=await sw;if(!reg||S.controller||reg.active)return;
    await Promise.race([new Promise(r=>S.addEventListener('controllerchange',r,{once:true})),sleep(BOOT.claim)])}
  // (the files run in order: async=false keeps a script tag's order; main.js, the last, ends it. None for BOOT.late ms: Reload)
  async function run(){let n=0,t=0;show('Starting the game…',.9);await control();
    const stuck=()=>{show('The game did not start. Check the connection, then reload.');ask(['Reload',()=>location.reload()])};
    for(const src of files){const s=document.createElement('script');s.async=false;s.setAttribute('src',src);
      s.onload=s.onerror=()=>{clearTimeout(t);if(++n===files.length)ran();else{t=setTimeout(stuck,BOOT.late);if(!(n%20))bar.style.width=(90+5*n/files.length).toFixed(1)+'%'}};
      document.body.appendChild(s)}
    t=setTimeout(stuck,BOOT.late)}
  async function ran(){btns.innerHTML='';await loaded;ready();
    // (the painted portraits' sheets read only if they are what is shown: they hold 54 MB, and every portrait is a picture of its 3D
    // model now; asked for otherwise, they are read then (ui/faces.js))
    if(!test){const art=!Busts.on();show(art?'Painting the portraits…':'Nearly ready…',.95);await Promise.race([Promise.all([art&&self.PortraitArtwork?.ready,document.fonts?.ready]),sleep(BOOT.art)])}
    el.remove();if(L.store&&!L.lost.size&&!L.loose)settle()}
  // (all in and kept: this page kept for a start without the network, if the site's page still names these very files (a deploy since, or
  // no network: as it was, and nothing dropped), and the site's way in (../) with it; then what the cache holds of this site that
  // the page no longer names, dropped)
  async function settle(){try{const P=await caches.open(BOOT.pages),me=location.origin+location.pathname,names=l=>l.map(f=>f.from).join(),
      html=u=>fetch(u,{cache:'no-cache'}).then(r=>r.ok?r.text():'',()=>''),put=(u,t)=>P.put(u,new Response(t,{headers:{'content-type':'text/html; charset=utf-8'}})),t=await html(me);
    if(t&&names(bootFiles(new DOMParser().parseFromString(t,'text/html')))===names(all)){await put(me,t);const way=await html(root);if(way)await put(root,way);
      const keep=new Set(all.map(f=>new URL(f.u,location.href).href));
      for(const u of bootStale((await L.store.keys()).map(k=>k.url),keep,root))await L.store.delete(u)}}catch(_){}BOOT.settled=true}
  async function begin(){if(kept)try{L.store=await caches.open(BOOT.files)}catch(_){}L.count();fetchAll()}
  if(location.protocol==='file:')run();else begin();
});
