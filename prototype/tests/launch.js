'use strict';
// The launch screen's files and their keeping (js/core/boot.js, ../sw.js; the owner, 2026-12-22: "recheck and make pre-load assets
// available and store in cahce"; README "The launch screen").
// The list (bootFiles): the page's stylesheets, the loader, every game script in its order, and the asset list (Ashmark.html
// <script id="gameassets">, written by scripts/stamp-web.py): each with its stamp (the assets' stamps their files' own:
// tests/structure.js), and every file the game's own tables name (icon sheets, portraits, atlases, the painting workers, the 3D library, the stylesheets'
// pictures, the home-screen manifest and its icons) and every file this page has asked for so far in it.
// The rules, without a browser's cache: when the files are kept (bootKeeps), what is dropped (bootStale), and the download
// (Launch) against a cache and a network made here: a kept file is not fetched, an asset with another stamp is, a lost one is
// tried again and then asked about, a silent one is given up, bytes that are not the stamp's are not kept, a full device does
// not stop the game.
// This page (a test page) keeps nothing and starts as before; the worker (../sw.js) agrees with the loader and reloads nothing.
// The real thing (a worker in charge, a second visit, the network gone, a new build): scripts/cache-check.cjs, by hand.
window.RUN=async()=>{const o=[],ok=(c,m)=>o.push((c?'PASS ':'FAIL ')+m),t=T,B=t.BOOT,keep0={wait:B.wait,slow:B.slow,tries:B.tries};
const get=u=>{const x=new XMLHttpRequest();x.open('GET',u,false);x.send();return x.responseText},
  href=u=>new URL(u,location.href).href,bare=u=>u.replace(/\?.*$/,'');
try{
 // ---- the list
 const L=B.list,run=L.filter(f=>f.run),as=L.filter(f=>f.v),css=L.filter(f=>!f.run&&!f.v),names=new Set(L.map(f=>href(f.u))),has=u=>names.has(href(bare(u)))||names.has(href(u));
 {const put=[...document.scripts].map(s=>s.getAttribute('src')).filter(s=>s&&!/^tests\//.test(s)),links=[...document.querySelectorAll('link[rel="stylesheet"]')].map(l=>l.getAttribute('href')).filter(h=>!/^https?:/.test(h));
  ok(run.length>=400&&run.map(f=>f.u).join()===put.join()&&run.every(f=>f.need&&f.from===f.u),'every game script of the page is in the list, in its order, needed to start ('+run.length+')');
  ok(links.length>=5&&links.every(h=>css.some(f=>f.u===h&&f.need))&&css.some(f=>/^js\/core\/boot\.js\?v=\w{8}$/.test(f.u)),'the page\'s '+links.length+' stylesheets and the loader itself with them');
  ok(as.length>=150&&as.every(f=>!f.need&&!f.run&&f.from===f.u+'?stamp='+f.v&&!/\?/.test(f.u)),as.length+' assets, none needed to start, each kept under its bare name and fetched by its stamp');
  ok(L.every(f=>/\?(v|stamp)=[0-9a-f]{8}$/.test(f.from))&&names.size===L.length,'every one of the '+L.length+' files is fetched from an address that names its content, none listed twice');
  ok(!document.getElementById('gameassets')&&![...document.scripts].some(s=>s.type==='application/json'),'the asset list is read and gone: the page\'s scripts are the game\'s alone')}
 // ---- every file the game's tables name
 {const want={},add=(k,u)=>(want[k]||(want[k]=[])).push(u),P='art/portrait/game/';
  for(const s of t.UI_ICON_SHEETS)add('icon sheets',s[0]);
  for(const k in t.UNIT_PORTRAITS)add('troop portraits',P+t.UNIT_PORTRAITS[k]);
  for(const k in t.NAMED_PORTRAITS)add('named portraits',P+t.NAMED_PORTRAITS[k]);
  for(const k in t.PAINTED_CHARACTERS)add('painted characters',t.NamedPortraits.path(t.PAINTED_CHARACTERS[k]));
  for(const k in t.PAINTED_HEROES)add('painted heroes',t.NamedPortraits.path(t.PAINTED_HEROES[k][2]));
  for(const r in t.CIVILIAN_PORTRAITS)for(const g in t.CIVILIAN_PORTRAITS[r])for(const k in t.CIVILIAN_PORTRAITS[r][g])add('townsfolk',t.NamedPortraits.path(t.CIVILIAN_PORTRAITS[r][g][k]));
  add('townsfolk',t.NamedPortraits.path('salt-league-merchant'));
  for(const k in t.BGS)for(const r in t.RACES)add('pasts',/src="([^"]*)"/.exec(t.originArt(k,r))[1]);
  for(const A of window.PAINTED_PORTRAIT_ASSETS)add('portrait atlases',new URL(A.web+'?v='+A.webSha.slice(0,8),window.PAINTED_PORTRAIT_BASE).href);
  add('painting workers',t.ArtKeep.url());add('painting workers',t.ArtKeep.url().replace('artkeepworker','paintworker'));add('the 3D library',t.WORLD3D.lib);
  add('the manifest',document.querySelector('link[rel="manifest"]')?.getAttribute('href')||'manifest.webmanifest');
  for(const i of JSON.parse(get('manifest.webmanifest')).icons)add('the manifest',i.src);
  for(const l of document.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]'))add('the manifest',l.getAttribute('href'));
  for(const f of css.filter(f=>/\.css\?/.test(f.u)))for(const m of get(f.u).matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^'"()\s]+))\s*\)/g)){const u=m[1]||m[2]||m[3];if(!/^(data:|#)/.test(u))add('stylesheet pictures',new URL(u,href(f.u)).href)}
  for(const k in want){const miss=[...new Set(want[k])].filter(u=>!has(u));ok(want[k].length&&!miss.length,k+': all '+new Set(want[k]).size+' in the list'+(miss.length?'; missing: '+miss.slice(0,6).join(', '):''))}
  // (and whatever this page has fetched so far: a file asked for that the list does not name would be missing with the network gone)
  const asked=performance.getEntriesByType('resource').map(e=>e.name).filter(u=>u.startsWith(location.origin)&&!/\/tests\//.test(u)),miss=asked.filter(u=>!has(u));
  ok(asked.length>=100&&!miss.length,'every file this page is known to have asked for ('+asked.length+': the browser\'s record, its first 250) is in the list'+(miss.length?'; not: '+miss.slice(0,6).join(', '):''))}
 // ---- a page's list read from its text (how the kept page is checked against the site's: boot.js settle)
 {const d=new DOMParser().parseFromString(get('Ashmark.html'),'text/html'),F=t.bootFiles(d);
  ok(L.every(f=>f.sum===(f.v||f.u.slice(-8))),'each one\'s bytes are checked against its stamp before it is kept');
  ok(F.length===L.length&&F.map(f=>f.from).join()===L.map(f=>f.from).join(),'the page\'s text names the same files in the same order ('+F.length+'): the kept page is this build\'s');
  const e=t.bootFiles(new DOMParser().parseFromString('<link rel="stylesheet" href="https://x/y.css"><link rel="stylesheet" href="a.css?v=1"><template id="gamefiles"><script src="b.js?v=2"></script></template><script src="js/core/boot.js?v=3"></script>','text/html'));
  ok(e.map(f=>f.u+(f.run?'!':'')).join()==='a.css?v=1,js/core/boot.js?v=3,b.js?v=2!','a page without an asset list: its stylesheets (another site\'s left out), the loader, its scripts')}
 // ---- when the files are kept
 {const K=(href,nav={serviceWorker:{}},store={})=>{const u=new URL(href);return t.bootKeeps({search:u.search,protocol:u.protocol},nav,store)};
  ok(K('https://a.io/g/prototype/Ashmark.html')&&K('https://a.io/g/prototype/Ashmark.html?view=3d&menu'),'kept over https, by a browser with a service worker and a cache');
  ok(!K('http://192.168.1.5:8000/prototype/Ashmark.html')&&!K('file:///F:/Ashmark.html')&&K('http://127.0.0.1:8000/prototype/Ashmark.html?cache=1'),'not over http or from disk, unless asked (?cache=1)');
  ok(!K('https://a.io/Ashmark.html?test=launch')&&!K('http://127.0.0.1/Ashmark.html?test=launch&cache=1')&&!K('https://a.io/Ashmark.html?cache=0'),'never a test page, nor with ?cache=0');
  ok(!K('https://a.io/Ashmark.html',{})&&!K('https://a.io/Ashmark.html',null)&&!K('https://a.io/Ashmark.html',{serviceWorker:{}},null),'nor by a browser without a service worker or without a cache')}
 // ---- what is dropped
 {const root='https://a.io/g/',keep=new Set([root+'prototype/js/main.js?v=2',root+'prototype/art/a.png',root+'engine/pixel.js?v=1']),
    held=[root+'prototype/js/main.js?v=1',root+'prototype/js/main.js?v=2',root+'prototype/art/a.png',root+'prototype/art/old.png',root+'prototype/js/ashmark-0123.js',root+'engine/pixel.js?v=1','https://a.io/other/x.js?v=1','https://a.io/g2/prototype/js/main.js?v=1'];
  ok(t.bootStale(held,keep,root).join()===[root+'prototype/js/main.js?v=1',root+'prototype/art/old.png',root+'prototype/js/ashmark-0123.js'].join(),'dropped: an older stamp of a script, a picture no longer named, an older joined file; kept: what the page names, and another site\'s files');
  ok(!t.bootStale([...keep],keep,root).length&&!t.bootStale([],keep,root).length,'nothing dropped when the cache holds what the page names and no more')}
 // ---- the download, against a cache and a network made here
 {B.wait=1;B.slow=60;
  const sum=s=>((t.bootCrc(-1,new TextEncoder().encode(s))^-1)>>>0).toString(16).padStart(8,'0'),S=sum('12345'),
    store=()=>({m:new Map(),full:false,async match(u){const r=this.m.get(u);return r&&r.clone()},async put(u,r){if(this.full)throw new Error('full');this.m.set(u,r)}}),
    net=rules=>{const f=(u,o)=>{f.log.push(u);const r=rules(u,f.log.filter(x=>x===u).length);
      return r==='hang'?new Promise((_,no)=>o.signal.addEventListener('abort',()=>no(new Error('aborted')))):r==='down'?Promise.reject(new Error('down')):Promise.resolve(new Response(r==null?'12345':r,{status:r===503?503:200,headers:{'content-type':/^<html/.test(r)?'text/html':'text/x'}}))};f.log=[];return f},
    files=(v=S)=>[{u:'a.js?v='+S,from:'a.js?v='+S,v:'',sum:S,need:true,run:true},{u:'b.js',from:'b.js',v:'',sum:'',need:true,run:true},{u:'p.png',from:'p.png?stamp='+v,v,sum:v,need:false,run:false}],
    was=(v,body)=>new Response(body||'old',{headers:{'x-v':v}}),A='a.js?v='+S,P='p.png?stamp='+S;
  ok(sum('123456789')==='cbf43926'&&sum('a\r\nb')===sum('a\nb')&&sum('a\nb')!==sum('ab'),'a file\'s stamp is read as scripts/stamp-web.py writes it: CRC-32, carriage returns left out');
  // (nothing kept yet: all fetched, all put in under the game's own addresses)
  {const s=store(),n=net(()=>null),shown=[],X=new t.Launch(files(),{store:s,fetch:n,show:(m,f)=>shown.push([m,f])}),done=await X.all();
   ok(done&&X.got===3&&!X.loose&&n.log.join()===[A,'b.js',P].join()&&[...s.m.keys()].join()===[A,'b.js','p.png'].join(),'a first visit: every file fetched and kept, the asset fetched by its stamp and kept under its bare name');
   ok(s.m.get('p.png').headers.get('x-v')===S&&s.m.get('p.png').headers.get('content-type')==='text/x'&&await s.m.get(A).clone().text()==='12345','each kept with its kind and its bytes, the asset with its stamp');
   const last=shown[shown.length-1];ok(/3 of 3 files/.test(last[0])&&Math.abs(last[1]-.9)<1e-9&&shown.every((x,i)=>!i||x[1]==null||shown[i-1][1]==null||x[1]>=shown[i-1][1]),'the count and the bar follow, never back: "'+last[0]+'"')}
  // (all kept: nothing fetched, counted at once; an asset under another stamp: that one alone)
  {const s=store();s.m.set(A,was(''));s.m.set('b.js',was(''));s.m.set('p.png',was(S));
   const n=net(()=>null),X=new t.Launch(files(),{store:s,fetch:n}),done=await X.all();
   ok(done&&X.got===3&&!n.log.length&&X.mb===0,'a second visit: every file counts at once, none fetched');
   const N=sum('new'),n2=net(()=>'new'),Y=new t.Launch(files(N),{store:s,fetch:n2});await Y.all();
   ok(n2.log.join()==='p.png?stamp='+N&&s.m.get('p.png').headers.get('x-v')===N&&await s.m.get('p.png').clone().text()==='new','an asset the page names by another stamp: fetched anew, the kept one replaced')}
  // (bytes that are not the stamp's (the site half deployed, a network's own page in a file's place): used this time, never kept)
  {const s=store();s.m.set('p.png',was('99','older'));const n=net(u=>u===P?'other bytes':u==='b.js'?'<html>sign in</html>':null),X=new t.Launch(files(),{store:s,fetch:n}),done=await X.all();
   ok(done&&X.got===3&&X.loose===2&&[...s.m.keys()].sort().join()===[A,'p.png'].sort().join()&&await s.m.get('p.png').clone().text()==='older','a file whose bytes are not its stamp\'s, or a page where a joined script should be: the game starts with what came, neither is kept ('+X.loose+' loose: the page is not kept either)')}
  // (a file lost on the way: tried again; one that never comes: lost, the rest kept; Try again asks for it alone)
  {const s=store(),n=net((u,k)=>u===A&&k<3?503:u==='b.js'?'down':null),X=new t.Launch(files(),{store:s,fetch:n}),done=await X.all();
   ok(!done&&n.log.filter(u=>u===A).length===3&&n.log.filter(u=>u==='b.js').length===B.tries&&X.got===2&&[...X.lost].map(f=>f.u).join()==='b.js','a file lost twice comes the third time; one that never comes is tried '+B.tries+' times, then lost: the others kept');
   const n2=net(()=>null);X.fetch=n2;const again=await X.all();
   ok(again&&n2.log.join()==='b.js'&&X.got===3&&!X.lost.size&&s.m.size===3,'Try again fetches the lost one alone, what came before kept')}
  // (a file that says nothing for BOOT.slow ms: given up, not waited for)
  {B.tries=2;const n=net(u=>u===A?'hang':null),X=new t.Launch(files(),{store:store(),fetch:n}),t0=performance.now(),done=await X.all(),ms=performance.now()-t0;B.tries=keep0.tries;
   ok(!done&&X.lost.size===1&&ms>=2*B.slow-5&&ms<2000,'a file that sends nothing is given up after its time, each try ('+Math.round(ms)+' ms for 2 tries of '+B.slow+'), the rest downloaded')}
  // (the device full, or no cache at all: the game starts all the same)
  {const s=store();s.full=true;const X=new t.Launch(files(),{store:s,fetch:net(()=>null)}),done=await X.all();
   ok(done&&X.got===3&&X.store===null,'a cache that takes no more: the files are fetched all the same, nothing more kept');
   const n=net(()=>'not stamped'),Y=new t.Launch(files().filter(f=>f.run),{fetch:n}),d2=await Y.all();
   ok(d2&&Y.got===2&&n.log.length===2&&Y.store===null&&!Y.loose,'no cache (a page not kept): the scripts fetched first, as before, their bytes not looked at (a file changed and not yet stamped runs)')}}
 // ---- this page, a test page: nothing kept, started as before
 {const regs=navigator.serviceWorker?await navigator.serviceWorker.getRegistrations():[],held=self.caches?await caches.keys():[];
  ok(B.kept===false&&!regs.length&&!held.length&&!B.settled,'a test page keeps nothing: no worker, no cache');
  ok(t.G.mode==='title'&&!document.getElementById('boot')&&Array.isArray(self.LOAD_FAULTS)&&!self.LOAD_FAULTS.length&&typeof self.GAME_READY==='object','and the game started as before: the title, the launch screen gone, no file lost')}
 // ---- the worker and the loader agree, and neither reloads the page by itself
 {const code=s=>s.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm,''),sw=code(get(B.sw)),boot=code(get('js/core/boot.js')),name=k=>(sw.match(new RegExp(k+":'([^']+)'"))||[])[1];
  ok(name('files')===B.files&&name('pages')===B.pages&&href(B.sw)===href('../sw.js'),'the worker reads the caches the loader fills ('+B.files+', '+B.pages+'), from the site\'s top: all of it in its reach');
  ok(!/reload|navigate\(|location\s*=/.test(sw)&&(boot.match(/location\.reload\(\)/g)||[]).length===1&&/\['Reload',\(\)=>location\.reload\(\)\]/.test(boot)&&!/controllerchange[^;]*reload/.test(boot),'the worker reloads nothing; the loader only by its Reload button, never when a worker takes over');
  ok((sw.match(/\.put\(/g)||[]).length===1&&/font\(r\)/.test(sw)&&/skipWaiting\(\)/.test(sw)&&/clients\.claim\(\)/.test(sw),'the worker only reads the game\'s files (the remote font alone it keeps itself), and takes over at once');
  ok(/"sw\.js"/.test(get('../scripts/build-web.py')),'the built site carries the worker (scripts/build-web.py)')}
}catch(e){o.push('EXC '+e.message+' '+e.stack)}
finally{Object.assign(B,keep0)}
const d=document.createElement('pre');d.id='OUT';d.textContent=o.concat(ERR.map(e=>'ERR '+e)).join('\n');document.body.appendChild(d)};
