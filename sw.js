'use strict';
/* ---------- the game kept on the device: the worker that answers it from the cache (the owner, 2026-12-22: "make pre-load assets
   available and store in cahce") ----------
   The launch screen (prototype/js/core/boot.js) puts every game file in the cache SW.files, and the page in SW.pages once they are
   all in; this worker, set over the whole site by that page, only reads them:
   a file of this site: the kept copy when there is one, else the network, as without a worker. A script's address names its
     content (?v=); an asset is kept under its bare name and kept up to date by the launch screen, and is given to the game's own
     tags too (art/x.webp?v=...: data/unitportraits.js, the painted portraits' atlases), never to another query;
   a page: the network first, so a new build is seen at once; the kept page when the network fails, answers with an error, or has
     not answered in SW.wait ms (a weak signal), and it names files that are all kept;
   the pixel font (SW.fonts, another site's): kept as it passes, then given from here.
   It takes over at once (skipWaiting, claim) and never reloads a page: it holds nothing of its own, so a new one changes nothing
   under a game that runs. Deleted from the site, the browser drops it on its next check. */
const SW={files:'ashmark-files-1',pages:'ashmark-pages-1',wait:4000,fonts:/^https:\/\/fonts\.(googleapis|gstatic)\.com\//};
self.addEventListener('install',()=>self.skipWaiting());
// (caches of an older make, should their names ever change: gone)
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>/^ashmark-(files|pages)-/.test(k)&&k!==SW.files&&k!==SW.pages).map(k=>caches.delete(k))))
  .then(()=>self.clients.claim())));
const kept=(name,key)=>caches.match(key,{cacheName:name}).catch(()=>undefined);
const file=(r,u)=>kept(SW.files,r).then(hit=>hit||(/^\?v=\w+$/.test(u.search)?kept(SW.files,u.origin+u.pathname):hit));
async function page(r,u){const old=await kept(SW.pages,(u.origin+u.pathname).replace(/index\.html$/,'')),net=fetch(r);
  if(!old)return net;
  return Promise.race([net.then(res=>res.ok||res.type==='opaqueredirect'?res:old,()=>old),new Promise(ok=>setTimeout(()=>ok(old),SW.wait))])}
async function font(r){const hit=await kept(SW.pages,r);if(hit)return hit;
  const res=await fetch(r);if(res.ok)await caches.open(SW.pages).then(c=>c.put(r,res.clone())).catch(()=>{});return res}
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url),own=u.origin===location.origin;
  if(r.method!=='GET'||r.headers.has('range')||r.cache==='only-if-cached')return;
  if(r.mode==='navigate'){if(own)e.respondWith(page(r,u))}
  else if(SW.fonts.test(r.url))e.respondWith(font(r));
  else if(own)e.respondWith(file(r,u).then(hit=>hit||fetch(r)))});
