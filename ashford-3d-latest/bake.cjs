// Bakes Ashford out of the running game into assets.js: its buildings as meshes (their own pixel faces in one atlas), the ground as the
// map paints it (trees left off, stood up again as sprites), where one may walk, and the people as the game draws them.
// From ashford-3d-latest: node bake.cjs  (needs Playwright's Chromium)
const fs=require('fs'),path=require('path'),http=require('http'),{chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..'),SEED=+(process.argv[2]||1),TOWN=process.argv[3]||'Ashford';
// the map window round the town, in tiles (pad round its lots), and the atlas's size
const BAKE={pad:[8,5,9,11],atlas:2048,cell:4,figs:{hero:['hero'],brann:['brann'],elske:['elske'],tavi:['tavi'],spear:['hum_spear',0,1],spear2:['hum_spear',1,1],levy:['hum_levy',0,1],archer:['archer',0,1],militia:['militia',2,1]},
  folk:{farmer:2,woodcutter:1,builder:1,fisher:1},
  // the game's phone HUD for the page (ui/inkhud.js): its icons, cut from their sheets (px across), and its dial (px across)
  icons:['map','eye','zoomin','zoomout','tower','crown','full','sun','moon','people','garrison','crest','scroll','menu'],icon:64,dial:248};
const TYPES={'.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png','.json':'application/json','.woff2':'font/woff2','.svg':'image/svg+xml'};
const server=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
  let body=fs.readFileSync(f);const rel=path.relative(ROOT,f).replace(/\\/g,'/');
  // (the faces of each model built, and their texels: PX.faces, PX.sample)
  if(rel==='engine/model.js')body=patch(body,'const I={F:free?',['PX.faces=F;PX.sample=(f,u,v)=>{',
    'const b=Math.min(3,toneOf(f.cls==="lip"?"roof":f.cls,dot(litN(f),L))+(f.sh|0));let mat,t;',
    'for(const dc of f.dec||[]){const du=Math.floor(u)-dc.u0,dv=Math.floor(v)-dc.v0;if(du>=0&&du<dc.w&&dv>=0&&dv<dc.h){const ch=dc.rows[dc.h-1-dv][du];if(ch!=="."){[mat,t]=DCOL[ch];break}}}',
    'if(!mat)[mat,t]=texel(f,u,f.vo?v+f.vo:v,b,sd,2);if(mat==="glass"||mat==="fire")return [23,35,49,254];',
    'return (f.alt&&mat===f.mat&&ALTR(mat,f.alt)||ramps()[mat])[Math.min(3,Math.max(0,t))]};','const I={F:free?'].join('\n'));
  r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});r.end(body)});
function patch(buf,a,b){const s=buf.toString('utf8'),n=s.split(a).length-1;if(n!==1)throw Error('patch site found '+n+' times: '+a);return s.replace(a,b)}

(async()=>{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const port=server.address().port;
  const b=await chromium.launch();
  try{
    const p=await b.newPage({viewport:{width:900,height:600}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
    await p.goto(`http://127.0.0.1:${port}/prototype/Ashmark.html?seed=${SEED}`);
    await p.waitForFunction(()=>typeof G!=='undefined'&&G.mode!=='loading',null,{timeout:240000});
    await p.evaluate(()=>{Math.random=seeded(1);act('begin','soldier')});await p.waitForTimeout(500);
    await p.waitForFunction(()=>G.mode!=='loading'&&TOWNS.length>0,null,{timeout:300000});
    const out=await p.evaluate(({BAKE,TOWN})=>{
      const z=TOWNS.find(t=>t.name===TOWN);if(!z)throw Error('no town '+TOWN);
      const lots=z.lots.filter(l=>l.st==='built');
      const tx0=Math.min(...lots.map(l=>l.x))-BAKE.pad[0],ty0=Math.min(...lots.map(l=>l.y))-BAKE.pad[1],tx1=Math.max(...lots.map(l=>l.x+l.n))+BAKE.pad[2],ty1=Math.max(...lots.map(l=>l.y+l.n))+BAKE.pad[3];
      const X0=tx0*TILE,Y0=ty0*TILE,W=(tx1-tx0)*TILE,H=(ty1-ty0)*TILE,A={town:TOWN,X0,Y0,W,H,models:[],sprites:{},trees:[],figs:{},log:[]};
      const url=c=>c.toDataURL('image/png');
      /* buildings: each lot's model at the finer detail, its faces in the atlas, its points on the map (lotDrawBox, modelOffset) */
      const S=BAKE.atlas,cv=PX.canvas(S,S),g=cv.getContext('2d'),im=g.createImageData(S,S);let ax=1,ay=1,line=0;
      for(const l of lots){
        const N=l.n*TILE,[bx,by,bn]=lotDrawBox(l,l.x*TILE,(l.y+l.n)*TILE,N);
        PX.modelCacheClear();PX.faces=null;const m=lotModel(z,l,2),F=PX.faces;if(!F){A.log.push('no faces '+l.k);continue}
        const off=modelOffset(m);if(!off){A.log.push('no offset '+l.k);continue}
        const [ex,ey]=off,q=bn/m.cell,faces=F.filter(f=>!f.ghost&&f.P&&f.P.length>=3),verts=[],uv=[],idx=[];
        for(const f of faces){
          const loc=f.P.map(P=>{const d=P.map((v,i)=>v-f.O[i]),dt=a=>a.reduce((s,n,i)=>s+n*d[i],0);return [dt(f.eu)*f.su+(f.uo||0),dt(f.ev)]});
          const us=loc.map(t=>t[0]),vs=loc.map(t=>t[1]),u0=Math.floor(Math.min(...us)),v0=Math.floor(Math.min(...vs)),w=Math.max(1,Math.ceil(Math.max(...us))-u0),h=Math.max(1,Math.ceil(Math.max(...vs))-v0);
          if(ax+w+2>S){ax=1;ay+=line+2;line=0}line=Math.max(line,h);if(ay+h+1>=S)throw Error('atlas full');
          for(let j=-1;j<=h;j++)for(let i=-1;i<=w;i++){const c=PX.sample(f,u0+.5+Math.max(0,Math.min(i,w-1)),v0+.5+Math.max(0,Math.min(j,h-1)));im.data.set(c.length===4?c:[...c,255],((ay+j)*S+ax+i)*4)}
          const first=verts.length/3;
          f.P.forEach(([x,gs,zz],i)=>{verts.push(+(bx+(x+ex)*q-X0).toFixed(3),+((zz+(f.prio||0)*.002)*q).toFixed(3),+(2*(by+(gs+ey)*q-Y0)).toFixed(3));
            uv.push(+(ax+us[i]-u0).toFixed(2),+(ay+vs[i]-v0).toFixed(2));if(i>=2)idx.push(first,first+i-1,first+i)});
          ax+=w+2}
        A.models.push({k:l.k,type:l.type||l.kind||'',x:l.x,y:l.y,n:l.n,verts,uv,idx});
        // (its footing as the game walks round it: the detail-1 model's, in its picture's px)
        const m1=lotModel(z,l),q1=bn/m1.cell,ft=WAY_FOOT_LOT.open.includes(l.k)?[]:modelFooting(m1)||[];
        A.models[A.models.length-1].foot=ft.map(r=>[bx+r.x*q1-X0,by+r.y*q1-Y0,r.w*q1,r.h*q1].map(v=>+v.toFixed(2)))}
      A.atlasH=ay+line+2;
      const mask=PX.canvas(S,S),mg=mask.getContext('2d'),md=mg.createImageData(S,S);
      for(let i=3;i<im.data.length;i+=4){if(im.data[i]===254){md.data.set([255,180,80,255],i-3);im.data[i]=255}else md.data[i]=255}
      g.putImageData(im,0,0);mg.putImageData(md,0,0);
      const crop=c=>{const o=PX.canvas(S,Math.min(S,A.atlasH));o.getContext('2d').drawImage(c,0,0);return o};
      A.atlas=url(crop(cv));A.windows=url(crop(mask));
      /* the ground: the map's chunks painted again at the scene's finer scale (fcv, fr px a game px); what stands on it (props: trees,
         bushes, stones, flowers) is drawn apart in the game, so here too: each on its foot, its picture once */
      WorldArt.chunks.clear();let gr=null,gg=null,R=1;const pics=new Map(),seen=new Set();
      for(let cy=Math.floor(Y0/CHUNK);cy<=Math.floor((Y0+H-1)/CHUNK);cy++)for(let cx=Math.floor(X0/CHUNK);cx<=Math.floor((X0+W-1)/CHUNK);cx++){
        WorldArt.chunk(cx,cy);const rec=WorldArt.chunks.get(cy*WorldArt.cols+cx),[X,Y,w,h]=WorldArt.rect(cx,cy),c=rec.fcv||rec.cv;
        if(!gr){R=rec.fcv?rec.fr:1;gr=PX.canvas(W*R,H*R);gg=gr.getContext('2d');gg.imageSmoothingEnabled=false}
        gg.drawImage(c,0,0,w*R,h*R,(X-X0)*R,(Y-Y0)*R,w*R,h*R);
        for(const o of rec.props||[]){if(o.x<X0||o.y<Y0||o.x>=X0+W||o.y>=Y0+H)continue;const id=o.x+','+o.y+','+o.kind;if(seen.has(id))continue;seen.add(id);
          let k=pics.get(o.s);if(k==null){k=pics.size;pics.set(o.s,k);A.sprites[k]=[url(o.s),o.s.width,o.s.height,o.ax,o.ay,o.kind]}
          A.trees.push([k,+(o.x-X0).toFixed(1),+(o.y-Y0).toFixed(1),o.low?1:0])}}
      A.ground=gr.toDataURL('image/webp',1);A.groundRes=R;// (lossless WebP: the same pixels, a third smaller than PNG)
      /* where one may walk: BAKE.cell px a cell, shut on ground one may not cross or a building's footing */
      const C=BAKE.cell,cw=W/C,ch=H/C,walk=new Uint8Array(cw*ch);
      for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){const x=X0+(i+.5)*C,y=Y0+(j+.5)*C;walk[j*cw+i]=passable(terrAt(x,y))?1:0}
      for(const m of A.models)for(const [x,y,w,h] of m.foot)for(let j=Math.floor(y/C);j<Math.ceil((y+h)/C);j++)for(let i=Math.floor(x/C);i<Math.ceil((x+w)/C);i++)if(i>=0&&j>=0&&i<cw&&j<ch)walk[j*cw+i]=0;
      A.walk={cell:C,w:cw,h:ch,bits:Array.from(walk).join('')};
      /* the people: each look's frames (pose 0 standing, 2-5 walking), as the game draws them on the map (figK) */
      A.figK=figK();
      const frames=L=>[0,2,3,4,5].map(pose=>{const c=peopleSprite(L,pose);return [url(c),c.width,c.height]});
      // (the town's men in its lord's colour, as the game tints a lord's: spriteLook's tint)
      const fac=FACS[z.owner]||{},tint=fac.col;A.fac={n:fac.n||'',col:tint||'#888'};A.kind=z.kind||'';A.owner=z.owner;A.pop=z.pop;A.gar=z.gar;A.pros=z.pros;A.names={};A.log.push('faction '+z.owner+' '+tint);
      for(const [key,[type,v,town]] of Object.entries(BAKE.figs)){try{A.figs[key]=frames(spriteLook(type,0,type==='hero',v===true?0:v||0,town?tint:undefined));A.names[key]=type==='hero'?'You':COMPS[type]?.n||ST[type]?.n||type}catch(e){A.log.push('fig '+key+': '+e.message)}}
      for(const [job,n] of Object.entries(BAKE.folk))for(let v=0;v<n;v++){try{A.figs[job+v]=frames(workerLook(job,'human',v));A.names[job+v]=job[0].toUpperCase()+job.slice(1)}catch(e){A.log.push('folk '+job+': '+e.message)}}
      A.lots=z.lots.map(l=>({k:l.k,x:l.x,y:l.y,n:l.n,st:l.st}));A.at={x:z.x-X0,y:z.y-Y0};
      return A},{BAKE,TOWN});
    // (the HUD's gold as the game makes it: InkHud's frame, ring and the minimap's rim; its dial; the town's flag; the icons)
    out.hud=await p.evaluate(async({BAKE,owner})=>{
      const css=k=>/url\(["']?([^"')]+)/.exec(getComputedStyle(document.documentElement).getPropertyValue(k))[1];
      const H={frame:css('--ink-frame'),ring:css('--ink-ring'),rim:css('--ink-rim'),flag:flagUrl({k:'banner',col:FACS[owner].col,dev:facDev(owner)}),icons:{}};
      const d=document.createElement('canvas');Object.defineProperty(window,'devicePixelRatio',{value:1,configurable:true});
      InkHud.prototype.dialDraw.call({dial:d,sky:t=>inkHud.sky(t)},BAKE.dial);H.dial=d.toDataURL();
      const img=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
      for(const n of BAKE.icons){const svg=new DOMParser().parseFromString(icon(n,BAKE.icon),'image/svg+xml').documentElement,im=svg.querySelector('image');
        const [x,y,w,h]=svg.getAttribute('viewBox').split(' ').map(Number),k=BAKE.icon/Math.max(w,h),c=document.createElement('canvas');
        c.width=Math.round(w*k);c.height=Math.round(h*k);const i=await img(im.getAttribute('href'));
        c.getContext('2d').drawImage(i,x,y,w,h,0,0,c.width,c.height);H.icons[n]=c.toDataURL()}
      return H},{BAKE,owner:out.owner});delete out.owner;
    for(const s of out.log)console.log(s);delete out.log;
    console.log('models',out.models.length,'trees',out.trees.length,'sprites',Object.keys(out.sprites).length,'figs',Object.keys(out.figs).join(','),'window',out.W,out.H,'atlas h',out.atlasH);
    if(errs.length)console.log('page errors:',errs.slice(0,5));
    fs.writeFileSync(path.join(__dirname,'assets.js'),'// baked from the game by bake.cjs (seed '+SEED+'): do not edit\nconst ASHFORD='+JSON.stringify(out)+';\n');
    console.log('assets.js',fs.statSync(path.join(__dirname,'assets.js')).size,'bytes');
  }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
