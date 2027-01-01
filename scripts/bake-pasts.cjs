'use strict';
// New Game's pasts as ready pictures (the owner, 2027-01-01, of their blank frames: "Why this slow load?"): the game opened in a browser,
// each past's 3D scene (prototype/js/gfx/pastscenes.js) with the hero of each race taken once, as the game itself took it until then, and
// kept as prototype/art/portrait/game/pasts/<race>-<past>.webp. Run it again after changing a scene, a race's look or a past's gear:
// node scripts/bake-pasts.cjs [chrome]; then python3 scripts/stamp-web.py.
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),OUT=path.join(ROOT,'prototype/art/portrait/game/pasts'),Q=.86;
let pw;
try{pw=require('playwright')}catch(e){pw=require('playwright-core')}
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((req,res)=>{const f=path.join(ROOT,decodeURIComponent(new URL(req.url,'http://x').pathname));
  fs.readFile(f,(e,b)=>{if(e){res.statusCode=404;return res.end()}res.setHeader('Content-Type',MIME[path.extname(f)]||'application/octet-stream');res.end(b)})});
srv.listen(0,'127.0.0.1',async()=>{
  const b=await pw.chromium.launch(process.argv[2]?{executablePath:process.argv[2]}:{});let bad=0,n=0,size=0;
  try{
    const p=await b.newPage();await p.goto('http://127.0.0.1:'+srv.address().port+'/prototype/Ashmark.html',{timeout:120000});
    await p.waitForFunction(()=>typeof PastScene!=='undefined'&&typeof G!=='undefined'&&G.mode==='title'&&typeof MainMenu!=='undefined',null,{timeout:120000});
    const all=await p.evaluate(()=>Object.keys(RACES).flatMap(r=>Object.keys(BGS).map(k=>[r,k])));fs.mkdirSync(OUT,{recursive:true});
    for(const [race,id] of all){
      const url=await p.evaluate(async([race,id,q])=>{
        const src=PastScene.pic(id,race),x=src&&Busts.urls.get(src);if(!x)return null;
        for(let i=0;!x.url&&x.fall==null&&i<3000;i++){SpriteBake.step(50);await new Promise(r=>setTimeout(r,5))}if(!x.url)return null;
        const im=new Image();im.src=x.url;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);return c.toDataURL('image/webp',q)},[race,id,Q]);
      if(!url||!url.startsWith('data:image/webp')){bad++;console.log('FAIL '+race+' '+id);continue}
      const f=Buffer.from(url.slice(url.indexOf(',')+1),'base64');fs.writeFileSync(path.join(OUT,race+'-'+id+'.webp'),f);n++;size+=f.length}
  }finally{await b.close();srv.close()}
  console.log(n+' pictures, '+Math.round(size/1024)+' KB'+(bad?', '+bad+' failed':''));process.exit(bad?1:0)});
