'use strict';
// Pixels: what the map shows is true to the pixel and nothing clips. Every building the PX engine draws (its models,
// engine/buildmodels.js, the owner's scale) fits its own cell exactly and is never cut off at its canvas's edge (sites too); every
// pixel of it is fully there or not at all; estates, piers, boats and sites keep off holdings, each other and the trees painted on the map;
// the world is drawn without scaling, at whole pixels; and the screen shows each game pixel as whole device pixels.
window.RUN=()=>{const o=[],ok=(c,m)=>o.push((c?'PASS ':'FAIL ')+m);
try{
 // (a seeded game: the sites, camps and herds are drawn from Math.random, so a failing one fails again)
 const t=T,G=t.G,P=t.P,W=t.W,TILE=t.TILE;Kit.begin('soldier',1);
 const solid=c=>{const a=c.getContext('2d', { willReadFrequently: true }).getImageData(0,0,c.width,c.height).data;for(let i=3;i<a.length;i+=4)if(a[i]!==0&&a[i]!==255)return false;return true};
 // ---- every building type and site and cluster, for every culture, two facings (their sizes: PX.MODEL_SIZES)
 let n=0;const clip=[],wide=[],soft=[],SZ=PX.MODEL_SIZES;
 for(const culture of PX.MODEL_CULTURES)for(const type of PX.MODEL_TYPES.concat(PX.MODEL_SITES,PX.CLUSTER_MODELS))for(const yaw of [0,2]){
   const b=SZ.types[type]?PX.buildingModel({type,culture,seed:7,yaw}):PX.clusterModel({kind:type,culture,seed:7,yaw}),N=SZ.types[type]?SZ.types[type].cell:SZ.clusters[type],id=culture+'/'+type+'/'+yaw;n++;
   if(b.clipped)clip.push(id);if(b.img.width!==N||b.img.height!==N||b.ax!==0||b.ay!==N)wide.push(id+' '+b.img.width+'px');if(!solid(b.img))soft.push(id)}
 ok(!clip.length,n+' buildings, sites and clusters: none is cut off or spills past its cell'+(clip.length?': '+clip.slice(0,8).join(', '):''));
 ok(!wide.length,'each exactly its cell at the owner\'s scale (16, 32, 64 or 128 px: PX.MODEL_SIZES), standing on its footprint'+(wide.length?': '+wide.slice(0,8).join(', '):''));
 ok(!soft.length,'every pixel of every building is fully drawn or not at all (no blending, no half-transparent outline)'+(soft.length?': '+soft.slice(0,8).join(', '):''));
 // ---- placed buildings: each its own cell, none sharing a tile with another, on its holding's land, the grid true to them
 const bad=[],seenT=new Map();
 for(const tw of t.TOWNS)for(const l of tw.lots){const b=t.lotModel(tw,l),s=t.lotSprite(tw,l);
   if(b.clipped||b.cell!==l.n*TILE||s.width!==l.n*TILE||s.height!==l.n*TILE)bad.push(tw.name+': '+l.type+' is not its '+l.n+'x'+l.n+' cell');
   const tiles=[];for(let j=0;j<l.n;j++)for(let i=0;i<l.n;i++)tiles.push([l.x+i,l.y+j]);for(const [x,y] of tiles.concat(l.plots||[])){const k=x+','+y;if(seenT.has(k))bad.push(tw.name+' '+l.type+' shares '+k+' with '+seenT.get(k));seenT.set(k,tw.name+' '+l.type);if(t.occAt(x,y)!==l.id)bad.push(tw.name+' '+l.type+': the grid says '+t.occAt(x,y)+' at '+k)}}
 ok(!bad.length,t.TOWNS.reduce((a,z)=>a+z.lots.length,0)+' placed buildings: each exactly its cell, none sharing a tile (fields included), and the grid agrees'+(bad.length?': '+bad.slice(0,6).join('; '):''));
 const cen=t.TOWNS.filter(z=>{const c=t.lotCentre(z);return!c||c.y+c.n!==z.ty+1||z.tx<c.x||z.tx>=c.x+c.n});ok(!cen.length,'every holding has one centre, standing on its own tile (where its roads end and parties arrive)'+(cen.length?': '+cen.map(z=>z.name).join(', '):''));
 // ---- estates: their boats float clear of their piers
 // (moored boats are the sailing ships' sprites, moored: power-of-two cells (16 and 32 since Phase 1's smaller figures), waterline on the bottom row, the hull on water)
 const eb=[];let nb=0,ncog=0;for(const tw of t.TOWNS){if(tw.lots.some(l=>l.k==='port')&&t.pierOf(tw))for(const lv of [1,2,3])for(const bt of t.estateBoats(tw,lv)){const pr=t.pierOf(tw),[l,tp,r,bm]=bt.box,v=pr.dir==='n'||pr.dir==='s',n=bt.b.img.width;nb++;if(bt.big)ncog++;
   if(v?(l<=pr.x+5&&r>=pr.x-5):(tp<=pr.y+6&&bm>=pr.y-5))eb.push(tw.name+' boat on the pier');
   if(n!==bt.b.img.height||![16,32].includes(n)||bt.b.ay!==n-1)eb.push(tw.name+' boat not in its power-of-two cell');
   for(const [x,y] of [[l,bm],[r,bm],[(l+r)>>1,bm],[l,tp],[r,tp]])if(x<0||y<0||x>=t.MW*TILE||y>=t.MH*TILE||t.tAt(Math.floor(x/TILE),Math.floor(y/TILE))!==t.T_WATER)eb.push(tw.name+' boat aground at '+x+','+y)}}
 ok(nb&&ncog&&!eb.length,nb+' boats moored at the ports’ piers (levels 1 to 3, '+ncog+' of them cogs): in power-of-two cells, afloat and clear of their piers'+(eb.length?': '+eb.slice(0,8).join('; '):''));
 // ---- sites: on open ground, nothing painted on the map inside or over them
 const sb=W.sites.filter(s=>s.type!=='camp'&&s.type!==t.OUTPOST_TYPE&&!t.SITE_CLASS[s.type].clear(s.tx,s.ty));/* (the camps: their own check below; the outposts after it) */ok(!sb.length,W.sites.length+' sites, all on open ground clear of trees, hills and peaks (a cave: in the face of its hill or mountain)'+(sb.length?': '+sb.map(s=>s.type+'@'+s.tx+','+s.ty).slice(0,6).join(', '):''));
 // (an outpost stands by a road crossing, a ford, a pass or a deposit (world/outposts.js Outposts.stand; doc/OUTPOSTS_DESIGN.md §2,
 //  2026-11-10), its tiles kept for it (-3, Outposts.reserve), so not on a site's 3 x 3 of open ground: on open ground of its own, the
 //  tile before it passable, off the road under its picture, no building on its plinth's tiles or round it)
 {const ob=t.Outposts,po=W.sites.filter(s=>s.type===t.OUTPOST_TYPE),own=(x,y)=>{const v=t.occAt(x,y);return !v||v===-3};
  const bo=po.filter(s=>t.tAt(s.tx,s.ty)!==t.T_OPEN||!t.passable(t.tAt(s.tx,s.ty+1))||ob.onRoad(s.tx,s.ty)||ob.built(s.tx,s.ty)||!own(s.tx,s.ty)||!own(s.tx,s.ty+1)||!own(s.tx-1,s.ty));
  ok(po.length&&!bo.length,po.length+' outposts, each on open ground of its own by its spot, off the road, nothing built on or round it'+(bo.length?': '+bo.map(s=>s.tx+','+s.ty).slice(0,6).join(' '):''))}
 {const on=[],foot=(o,sp)=>{const x0=Math.floor((o.x-sp.ax)/TILE),y0=Math.floor((o.y+8-sp.ay)/TILE);for(let j=0;j<sp.height/TILE;j++)for(let i=0;i<sp.width/TILE;i++)if(t.tAt(x0+i,y0+j)===t.T_ROAD)return true;return false};
  t.camps().forEach((c,i)=>{const sp=t.siteSprite(c);if(foot(c,sp))on.push('bandit camp '+i);if(sp.width!==2*TILE||sp.height!==2*TILE||(c.x-sp.ax)%TILE)on.push('bandit camp '+i+' is not its 2 x 2 tiles')});
  // (a hideout that is a lair (its mouth a cave in the hillside or a tunnel: sites.js Hideout lairLook, the owner, 2026-11-06) stands as a
  //  cave does: its picture's middle over its tile, its foot on the tile's foot)
  W.sites.filter(s=>s.type==='hideout'||s.type==='travelers').forEach(s=>{const sp=t.siteSprite(s);if(foot(s,sp))on.push(s.type+'@'+s.tx+','+s.ty);
   const x0=s.x-sp.ax,y0=s.y+8-sp.ay,mouth=s.type==='hideout'&&s.lairLook;if(mouth?x0!==s.tx*TILE-TILE/2||y0+sp.height!==(s.ty+1)*TILE:x0%TILE||y0%TILE)on.push(s.type+(mouth?' ('+s.lairLook+')':'')+' off the grid')});
  ok(!on.length,t.camps().length+' bandit camps (2 x 2 tiles), hideouts and travellers\u2019 camps: on their own tiles, none over a road'+(on.length?': '+on.slice(0,6).join('; '):''))}
 {const cs=W.sites.filter(s=>s.type==='cave'),off=cs.filter(s=>![t.T_HILL,t.T_MOUNT].includes(t.tAt(s.tx,s.ty))||!t.passable(t.tAt(s.tx,s.ty+1)));
  ok(cs.length&&!off.length,cs.length+' caves, each cut into a hill or mountain, its mouth on ground parties can reach'+(off.length?': '+off.map(s=>s.tx+','+s.ty).join(' '):''));
  const c=cs[0],sp=t.siteSprite(c),x0=c.x-sp.ax,y0=c.y+8-sp.ay,rx=c.tx*TILE,ry=c.ty*TILE;c.seen=true;P.x=c.x;P.y=c.y+30;
  ok(y0+sp.height===(c.ty+1)*TILE&&sp.width===2*TILE&&[rx-TILE/2,rx,rx-TILE].includes(x0),'a cave (its outcrop, 32 px) stands on its rock tile, its foot on the tile’s, its middle over it (or on whole tiles beside a road)');
  ok(t.pickAt(rx+2,ry+2)===c&&t.pickAt(rx+13,ry+13)===c&&t.pickAt(rx-14,ry+8)!==c&&t.pickAt(rx+8,ry-14)!==c&&t.pickAt(rx+30,ry+8)!==c,'a click picks a cave on its rock tile, and not beside it')}
 // ---- the world drawn at whole pixels and its own size, with everything in view
 const tw=t.townBy('Ashford');P.x=tw.x+40;P.y=tw.y+30;G.mode='world';G.modal=false;t.hidePanel();W.sites.forEach(s=>s.seen=true);
 if(W.monsters[0]){W.monsters[0].x=P.x+60;W.monsters[0].y=P.y}const dm=t.mythicOf('dragon')||t.spawnMythic('dragon');if(dm){dm.x=P.x-60;dm.y=P.y-20}
 // (drawn as a frame draws it (render.js frame): the map's canvas VS device px a game px (setRes), the scene at sceneRes fine px a game
 //  px (render.js memCv; doc/OPEN_WORLD_DESIGN.md phase 1). Each picture laid at a whole number of device px to its own px, the same
 //  both ways: VS for the map's own art, VS / sceneRes for the fine art (the scene, the grass, what is drawn over a man), 1 for art
 //  made at the screen's density (the minimap, the awareness eyes: 251e298, aa3ed8d); at whole device px, never skewed)
 const ctx=t.ctx,orig=ctx.drawImage,off=[],unmarch=Kit.watchMarch(),raf=window.requestAnimationFrame;let rec=false;window.requestAnimationFrame=()=>0;
 ctx.drawImage=function(img,...a){if(!rec||img===((t.WFOGV||{}).edge||{}).comp||Kit.marching)return orig.call(ctx,img,...a);// (the marching armies: drawn smaller on purpose, Kit.watchMarch)// (the fog: a soft overlay drawn up smooth, as the battle's: fog.js drawWorldFog)
   const m=ctx.getTransform(),whole=v=>Math.abs(v-Math.round(v))<1e-6,[dx,dy]=a.length===8?[a[4],a[5]]:[a[0],a[1]];
   const sw=a.length===8?a[2]:img.width,sh=a.length===8?a[3]:img.height,dw=a.length>=4?(a.length===8?a[6]:a[2]):sw,dh=a.length>=4?(a.length===8?a[7]:a[3]):sh;
   const k=Math.abs(m.a)*dw/sw,kh=Math.abs(m.d)*dh/sh,V=t.VS,K=[V,V/t.sceneRes(),1];
   if(m.b||m.c||Math.abs(k-kh)>1e-6||!K.some(q=>Math.abs(k-q)<1e-6))off.push('scaled '+img.width+'x'+img.height+' by '+k.toFixed(3)+' ('+(new Error().stack.split('\n')[2]||'').trim().split('/').pop());
   else if(!whole(m.a*dx+m.e)||!whole(m.d*dy+m.f))off.push('at '+(m.a*dx+m.e).toFixed(2)+','+(m.d*dy+m.f).toFixed(2)+' ('+img.width+'x'+img.height+') '+(new Error().stack.split('\n')[2]||'').trim().split('/').pop());
   return orig.call(ctx,img,...a)};
 try{for(const at of ['Ashford','Saltmere','Highmoor','Sunreach']){const z=t.townBy(at);P.x=z.x+30;P.y=z.y+20;rec=true;try{t.frame()}finally{rec=false}}}
 finally{ctx.drawImage=orig;unmarch();window.requestAnimationFrame=raf}
 ok(!off.length,'the world map draws every picture at a whole number of device pixels to its own, at whole device pixels'+(off.length?': '+[...new Set(off)].slice(0,6).join('; '):''));
 // ---- sprite cells: every figure sits in an 8, 16, 32 or 64 pixel square, feet on its bottom row, never cut off
 {const pow=c=>c.width===c.height&&[8,16,32,64].includes(c.width)&&c.cw<=c.width&&c.ch<=c.height,list=[];
  const add=(n,c)=>list.push([n,c]);add('follower',t.figFollower('#3d74d6',0,'human',false,0));
  add('caravan',t.caravanSprite('#3d74d6'));add('refugee',t.figRefugee(0,'human',0));[0,1,2].forEach(v=>{add('ship trade',t.shipSprite({seed:v,big:true,col:'#3d74d6'}));add('ship fishing',t.shipSprite({seed:v,big:false}))});[0,1,2].forEach(v=>{add('ship trade',t.shipSprite({seed:v,big:true,col:'#3d74d6'}));add('ship fishing',t.shipSprite({seed:v,big:false}))});Object.keys(t.JOBS).forEach(j=>add('worker '+j,t.figWorker(j,'human',1,0)));Object.keys(t.CRITTERS).forEach(c=>add('critter '+c,t.critterSprite(c)));
  Object.keys(t.ST).forEach(u=>{for(const pose of [0,3,7,10,13])add(u+' pose '+pose,t.unitSprite(u,0,false,0,pose))});add('hero',t.unitSprite('hero',0,true,0,7));
  Object.keys(t.MONSTERS).forEach(m=>add('monster '+m,t.unitSprite(t.MONSTERS[m].unit,1,false)));add('townsfolk',t.personSprite('folk','human',1,0));
  const bad=list.filter(([,c])=>!pow(c)).map(([n,c])=>n+' '+c.width+'x'+c.height),by={};list.forEach(([n,c])=>{(by[c.width]=by[c.width]||new Set()).add(n.split(' ')[0])});
  ok(!bad.length,list.length+' sprites, each in a power-of-two cell: '+Object.keys(by).map(k=>k+'x'+k+' '+[...by[k]].slice(0,6).join('/')).join(', ')+(bad.length?' — not: '+bad.slice(0,6).join(', '):''));
  {const f=t.opaqueBox(t.figFollower('#3d74d6',1,'human',false,0)),u=t.opaqueBox(t.unitSprite('hum_spear',0,false,1,0));ok(Math.abs((f[3]-f[1])-(u[3]-u[1]))<=2,'army followers stand as tall as the soldiers (the battle\'s figures: '+(f[3]-f[1]+1)+' rows)')}}
 // ---- the tile grid: off by default; on, a line runs down every tile edge and nowhere else (all the land known, and the clock
 // held, so neither the fog's dark nor its drifting mist stands in the way)
 t.setGrid(false);
 {const z=t.townBy('Ashford');P.x=z.x+30;P.y=z.y+20;G.paused=true;const col=x=>{const a=ctx.getImageData(x,0,1,t.VH).data;return a};
  const S0=W.seen,pn=performance.now,now=pn.call(performance);W.seen=new Uint8Array(S0.length).fill(1);performance.now=()=>now;let ex,a0,m0,a1,m1;try{
  t.drawWorld();ex=((16-G.cam.x%16)%16)+64;a0=col(ex);m0=col(ex+8);t.setGrid(true);t.drawWorld();a1=col(ex);m1=col(ex+8);t.setGrid(false)}finally{W.seen=S0;performance.now=pn}
  let de=0,dm=0;for(let i=0;i<a0.length;i+=4){if(a0[i]!==a1[i])de++;if(m0[i]!==m1[i])dm++}const rows=t.VH;
  ok(de>rows*.9&&dm<rows*.15,'the tile grid (Settings, or G on the map) draws a line down every tile edge ('+de+' of '+rows+' pixels changed) and leaves the tiles themselves alone ('+dm+')')}
 // ---- the screen
 const dpr=devicePixelRatio||1,k=parseFloat(t.cv.style.width)*dpr/t.VW;ok(Math.abs(k-Math.round(k))<1e-6&&k>=1,'the screen shows each game pixel as '+Math.round(k)+'x'+Math.round(k)+' device pixels, a whole number');
}catch(e){o.push('EXC '+e.message+' '+e.stack)}
const d=document.createElement('pre');d.id='OUT';d.textContent=o.concat(ERR.map(e=>'ERR '+e)).join('\n');document.body.appendChild(d)};
