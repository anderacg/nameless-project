'use strict';
// The built site loads (the Site workflow, after scripts/build-web.py --bundle): dist/site served, each game page opened in a
// browser; it fails on an error while a page loads, a game page that never reaches its title or its painted portraits unread. node scripts/site-smoke.cjs [chrome]
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','dist','site'),PAGES=['prototype/Ashmark.html','prototype/wiki.html'],WAIT=60000,LOAD=120000;// (LOAD: ms a page may take to load: the wiki makes its world as it loads, 25 s here, over the browser's own 30 on the runner)
let pw;
try{pw=require('playwright')}catch(e){pw=require('playwright-core')}
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.json':'application/json',
  '.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((req,res)=>{const f=path.join(ROOT,decodeURIComponent(new URL(req.url,'http://x').pathname));
  fs.readFile(f,(e,b)=>{if(e){res.statusCode=404;return res.end()}res.setHeader('Content-Type',MIME[path.extname(f)]||'application/octet-stream');res.end(b)})});
srv.listen(0,'127.0.0.1',async()=>{
  const b=await pw.chromium.launch(process.argv[2]?{executablePath:process.argv[2]}:{});let bad=0;
  try{
    for(const page of PAGES){
      const p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
      await p.goto('http://127.0.0.1:'+srv.address().port+'/'+page,{timeout:LOAD});
      const ok=page.endsWith('Ashmark.html')?await p.waitForFunction(()=>typeof G!=='undefined'&&G.mode==='title',null,{timeout:WAIT}).then(()=>true,()=>false)
        :(await p.waitForTimeout(3000),true);
      if(!ok)errs.push('never reached the title');
      // (the painted portraits' PNG atlases loaded and read: engine/face arts/painted/painted-engine.js)
      else if(page.endsWith('Ashmark.html')&&!await p.evaluate(()=>typeof PortraitArtwork!=='undefined'&&PortraitArtwork.ready.then(()=>PortraitArtwork.loaded)))errs.push('painted portraits did not load: '+await p.evaluate(()=>PortraitArtwork.error));
      console.log(page+': '+(errs.length?'FAIL '+errs.join(' | '):'ok'));bad+=errs.length;await p.close();
    }
  }finally{await b.close();srv.close()}
  process.exit(bad?1:0)});
