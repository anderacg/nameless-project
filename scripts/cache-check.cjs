'use strict';
// The game kept on the device, checked in a real browser (prototype/js/core/boot.js, sw.js): a folder served (the repository, or
// dist/site after scripts/build-web.py), the game opened with ?cache=1 (a local server is http: the cache is on for https alone).
//   node scripts/cache-check.cjs [folder] [chrome]
// 0 without ?cache=1 nothing is kept and the game starts; 1 a first visit downloads every file the page names, keeps it, and the
// page with it; 2 a second visit asks the server for the page alone; 3 with the network gone it starts, from the game's address
// and the site's; 4 a new build (a script and an asset changed): those two alone downloaded, the old ones dropped, and it starts
// with the network gone again; 5 a weak signal (the page late): the kept page starts; 6 a picture that never comes: Start anyway
// (the game starts without it, the page not kept) or Try again; a script: Try again alone, which fetches it and no other;
// 7 opened without ?cache=1 afterwards (a local server's leftover): the worker and what it kept are removed, the game starts.
const http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..')),GAME='/prototype/Ashmark.html',WAIT=120000;
let pw;
try{pw=require('playwright')}catch(e){pw=require('playwright-core')}
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.json':'application/json',
  '.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
// the server's state: down (no answer), v2 (the new build), slow (ms a page waits), lose (addresses answered 503), log (what was asked)
const S={down:false,v2:false,slow:0,lose:null,log:[]};
// the new build: the page's last tagged game script and its manifest changed (a line more), under their new stamps (as
// scripts/stamp-web.py makes them: CRC-32, carriage returns left out)
const stamp=b=>(zlib.crc32(Buffer.from([...b].filter(x=>x!==13)))>>>0).toString(16).padStart(8,'0'),more=f=>Buffer.concat([fs.readFileSync(f),Buffer.from('\n')]);
const tagAt=html=>html.lastIndexOf('?v=',html.indexOf('</template>')),PAGE=fs.readFileSync(path.join(ROOT,GAME),'utf8'),
  SRC=PAGE.slice(PAGE.lastIndexOf('"',tagAt(PAGE))+1,tagAt(PAGE)),NEW={[path.join(ROOT,'prototype',SRC)]:0,[path.join(ROOT,'prototype/manifest.webmanifest')]:0};
for(const f in NEW)NEW[f]=more(f);
const V2=stamp(NEW[path.join(ROOT,'prototype',SRC)]),M2=stamp(NEW[path.join(ROOT,'prototype/manifest.webmanifest')]);
const build2=html=>(html.slice(0,tagAt(html)+3)+V2+html.slice(html.indexOf('"',tagAt(html)))).replace(/\["manifest\.webmanifest","\w+"\]/,'["manifest.webmanifest","'+M2+'"]');
const srv=http.createServer((req,res)=>{const u=new URL(req.url,'http://x'),p=decodeURIComponent(u.pathname);
  if(S.down)return req.socket.destroy();
  S.log.push(p+u.search);
  if(S.lose&&S.lose.test(p)){res.statusCode=503;return res.end()}
  const f=path.join(ROOT,p.endsWith('/')?p+'index.html':p);
  fs.readFile(f,(e,b)=>{if(e){res.statusCode=404;return res.end()}
    res.setHeader('Content-Type',MIME[path.extname(f)]||'application/octet-stream');
    // (the remote font's link left out, as the tests' runner does: this machine may have no way to it)
    if(f.endsWith('.html')){b=b.toString().replace(/<link[^>]*https:\/\/fonts[^>]*>/g,'');if(S.v2&&f.endsWith('Ashmark.html'))b=build2(b)}
    if(S.v2&&NEW[f])b=NEW[f];
    setTimeout(()=>res.end(b),f.endsWith('.html')?S.slow:0)})});
srv.listen(0,'127.0.0.1',async()=>{
  const base='http://127.0.0.1:'+srv.address().port,b=await pw.chromium.launch(process.argv[3]?{executablePath:process.argv[3]}:{});
  let bad=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)bad++};
  const open=async(ctx,url)=>{const p=await ctx.newPage(),errs=[],lost=[];p.on('pageerror',e=>errs.push(e.message));p.errs=errs;
    p.on('requestfailed',r=>lost.push(r.url().replace(base,'')));p.lost=lost;
    await p.goto(base+url,{waitUntil:'domcontentloaded',timeout:WAIT});return p};
  const title=p=>p.waitForFunction(()=>typeof G!=='undefined'&&G.mode==='title'&&!document.getElementById('boot'),null,{timeout:WAIT}).then(()=>true,()=>false);
  // (what is kept: the files' addresses, the pages', whether the worker is in charge)
  const state=p=>p.evaluate(async()=>{const c=await caches.open(BOOT.files),g=await caches.open(BOOT.pages),m=await c.match('manifest.webmanifest');
    return {files:(await c.keys()).map(k=>k.url),pages:(await g.keys()).map(k=>k.url),ctl:!!navigator.serviceWorker.controller,
      list:BOOT.list.map(f=>new URL(f.u,location.href).href),kept:BOOT.kept,mv:m&&m.headers.get('x-v'),faults:self.LOAD_FAULTS.length}});
  const settled=p=>p.waitForFunction(()=>BOOT.settled,null,{timeout:WAIT}).then(()=>true,()=>false);
  const fetched=()=>S.log.filter(x=>!/^\/(sw\.js|prototype\/Ashmark\.html(\?cache=1)?)?$/.test(x));
  try{
    // 0 ---- not asked for: as before
    {const ctx=await b.newContext(),p=await open(ctx,GAME),up=await title(p),
       s=await p.evaluate(async()=>({kept:BOOT.kept,regs:(await navigator.serviceWorker.getRegistrations()).length,caches:(await caches.keys()).length,list:BOOT.list.length}));
     ok(up&&!s.kept&&!s.regs&&!s.caches&&!p.errs.length,'over http without ?cache=1 the game starts, no worker, nothing kept ('+s.list+' files named)'+(p.errs.length?': '+p.errs[0]:''));await ctx.close()}
    const ctx=await b.newContext();
    // 1 ---- a first visit
    {S.log=[];const p=await open(ctx,GAME+'?cache=1'),up=await title(p),done=up&&await settled(p),s=await state(p),miss=s.list.filter(u=>!s.files.includes(u));
     ok(up&&s.kept&&s.ctl&&!p.errs.length&&!s.faults,'a first visit: the game starts, the worker in charge of the page'+(p.errs.length?': '+p.errs[0]:''));
     ok(s.list.length>200&&!miss.length&&s.files.length===s.list.length,'every file the page names is kept, and nothing else: '+s.files.length+' of '+s.list.length+(miss.length?'; not kept: '+miss.slice(0,5).join(', '):''));
     ok(done&&s.pages.includes(base+GAME)&&s.pages.includes(base+'/'),'the page is kept once they are all in, and the site\'s way in: '+s.pages.join(', '));
     const asked=S.log.map(x=>x.replace(/\?.*$/,'')),twice=asked.filter((x,i)=>asked.indexOf(x)!==i&&!/\.(html|css|webmanifest)$|^\/$|sw\.js|core\/boot\.js|icon-\d+\.png/.test(x));
     ok(!twice.length,'no file was downloaded twice (the scripts ran, the portraits and icons were read, from the cache)'+(twice.length?': '+twice.slice(0,5).join(', '):''));await p.close()}
    // 2 ---- a second visit
    {S.log=[];const t0=Date.now(),p=await open(ctx,GAME+'?cache=1'),up=await title(p),ms=Date.now()-t0;await settled(p);
     ok(up&&!fetched().length&&!p.errs.length,'a second visit asks the server for the page alone ('+ms+' ms to the title)'+(fetched().length?': also '+fetched().slice(0,5).join(', '):''));await p.close()}
    // 3 ---- the network gone
    {S.down=true;const p=await open(ctx,GAME+'?cache=1'),up=await title(p),s=await state(p),
       got=up&&await p.evaluate(async()=>{const im=new Image();im.src=UI_ICON_SHEETS[0][0];await im.decode();
         return im.naturalWidth>0&&(await fetch(WORLD3D.lib)).ok&&(await fetch('js/gfx/paintworker.js')).ok&&(await fetch('art/portrait/game/'+UNIT_PORTRAITS.militia)).ok
           &&await PortraitArtwork.ready.then(()=>PortraitArtwork.loaded)});
     ok(up&&!p.errs.length&&!s.faults,'with the network gone the game starts from what is kept'+(p.errs.length?': '+p.errs[0]:''));
     const lost=p.lost.filter(x=>!/^\/(prototype\/Ashmark\.html)?$/.test(x));
     ok(up&&!lost.length,'and asks for nothing that is not kept, up to its title'+(lost.length?': '+lost.slice(0,6).join(', '):''));
     ok(got===true,'and its pictures (a troop\'s, asked for with the game\'s own tag, too), the 3D library, a painting worker and the painted portraits come from there');await p.close();
     const q=await open(ctx,'/?cache=1').catch(()=>null),in2=q&&await title(q);ok(in2,'and from the site\'s own address (its way in kept too)');if(q)await q.close();S.down=false}
    // 4 ---- a new build
    {S.v2=true;S.log=[];const p=await open(ctx,GAME+'?cache=1'),up=await title(p)&&await settled(p);
     const s=await state(p),got=fetched().filter(x=>x!=='/'),old=s.files.filter(u=>!s.list.includes(u));
     ok(up&&got.length===2&&got[0].endsWith(SRC+'?v='+V2)&&got[1].endsWith('?stamp='+M2)&&!p.errs.length,'a new build: the changed script and asset alone are downloaded: '+got.join(', '));
     ok(s.mv===M2&&!old.length&&s.files.length===s.list.length,'the asset kept under its bare name is the new one, and the old script is dropped ('+s.files.length+' kept)');await p.close();
     S.down=true;const q=await open(ctx,GAME+'?cache=1'),up2=await title(q),l=await q.evaluate(v=>BOOT.list.some(f=>f.run&&f.u.endsWith('?v='+v)),V2);
     ok(up2&&l,'and with the network gone it is the new build that starts');await q.close();S.down=false}
    // 5 ---- a weak signal
    {S.slow=12000;const t0=Date.now(),p=await open(ctx,GAME+'?cache=1'),up=await title(p),ms=Date.now()-t0;S.slow=0;
     ok(up&&ms<10000,'the page 12 s late: the kept page starts instead ('+ms+' ms)');await p.close()}
    // 7 ---- the leftover on a local server
    {const p=await open(ctx,GAME),up=await title(p);await p.waitForTimeout(500);
     const s=await p.evaluate(async()=>({regs:(await navigator.serviceWorker.getRegistrations()).length,caches:(await caches.keys()).length,kept:BOOT.kept}));
     ok(up&&!s.kept&&!s.regs&&!s.caches&&!p.errs.length,'opened without ?cache=1 afterwards: the worker and what it kept are removed, the game starts'+(up&&!s.regs&&!s.caches?'':' '+JSON.stringify(s)+' '+p.errs.join('|')));await p.close()}
    await ctx.close();S.v2=false;
    // 6 ---- a file that never comes
    for(const [what,lose,want,press] of [['a picture',/hud-icons\.png/,'Start anyway|Try again','button:not(.primary)'],['a script',/core\/time\.js|js\/ashmark-/,'Try again','button.primary']]){
      const c2=await b.newContext();S.lose=lose;const p=await open(c2,GAME+'?cache=1');
      const asked=await p.waitForFunction(()=>document.querySelectorAll('#boot .nav button').length>0,null,{timeout:WAIT}).then(()=>true,()=>false),
        btns=asked?await p.evaluate(()=>[...document.querySelectorAll('#boot .nav button')].map(x=>x.textContent).join('|')):'',text=asked?await p.evaluate(()=>document.querySelector('#boot .lstep').textContent):'';
      S.log=[];if(asked)await p.click('#boot .nav '+press);if(want==='Try again')S.lose=null;
      const up=await title(p);await p.waitForTimeout(1500);const again=fetched(),s=await state(p),whole=s.pages.includes(base+GAME);S.lose=null;
      ok(asked&&btns===want&&/did not arrive/.test(text)&&up&&!p.errs.length,what+' that never comes: "'+text+'" ['+btns+']');
      if(want==='Try again')ok(up&&again.length>=1&&again.length<=2,'Try again fetches what was lost alone ('+again.length+' asked) and the game starts');
      else ok(up&&!whole&&s.files.length===s.list.length-1,'Start anyway: the game starts without it, the rest kept ('+s.files.length+' of '+s.list.length+'), the page not kept till all are in');
      await c2.close()}
  }catch(e){ok(false,'the check itself: '+e.message)}
  finally{await b.close();srv.close()}
  process.exit(bad?1:0)});
