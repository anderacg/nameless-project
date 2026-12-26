'use strict';
// What stands blocks what it draws, and nothing else (world/march.js modelFooting, footLay, footCut, picFooting; the owner,
// 2026-12-22: "make sure buildings obstacle is correctly apply to the models. The same goes for small objects"). Each kind of lot,
// site and the map's dressing, in both views: what is drawn there (cut across at a man's height: march.js MARCH_FOOT.cuts; the
// 2D map's model faces laid on its picture, the 3D view's own meshes) against what the march and the map's fights cannot walk
// (lotFooting, siteFooting, marchFootings). Through: drawn and walked through; ghost: blocked and nothing there. Before (seed 1): the
// 3D view's lots walked through 72% of what they drew, its sites 87%, its holdings' centres 32%; the dressing blocked nothing.
Kit.suite(({ok,info})=>{
 const t=T,TL=t.TILE;Kit.begin('soldier',1);Kit.clear();Kit.world();
 if(!window.THREE){const req=new XMLHttpRequest();req.open('GET',t.WORLD3D.lib,false);req.send();(0,eval)(req.responseText)}
 const R=2,in3D=fn=>{const on=t.WORLD3D.on,st=t.World3D.state;t.WORLD3D.on=true;t.World3D.state='ready';try{return fn()}finally{t.WORLD3D.on=on;t.World3D.state=st}};
 // (rects on a grid of R cells a px over the box b [x0, y0, W, H], what they shut in filled: a ring of walls' feet is no way in)
 const grid=(rs,b)=>{const C=b[2]*R,H=b[3]*R,M=new Uint8Array(C*H),seen=new Uint8Array(C*H),st=[];for(const r of rs)for(let j=Math.max(0,Math.round((r.y-b[1])*R));j<Math.min(H,Math.round((r.y+r.h-b[1])*R));j++)
   for(let c=Math.max(0,Math.round((r.x-b[0])*R));c<Math.min(C,Math.round((r.x+r.w-b[0])*R));c++)M[j*C+c]=1;
  for(let c=0;c<C;c++)st.push(c,(H-1)*C+c);for(let j=0;j<H;j++)st.push(j*C,j*C+C-1);
  while(st.length){const i=st.pop();if(seen[i]||M[i])continue;seen[i]=1;const c=i%C;if(c>0)st.push(i-1);if(c<C-1)st.push(i+1);if(i>=C)st.push(i-C);if(i<C*(H-1))st.push(i+C)}
  for(let i=0;i<C*H;i++)if(!seen[i])M[i]=1;return M};
 const sum={},add=(k,D,F)=>{const s=sum[k]||(sum[k]={drawn:0,thr:0,ghost:0});for(let i=0;i<D.length;i++){if(D[i])s.drawn++;if(D[i]&&!F[i])s.thr++;if(F[i]&&!D[i])s.ghost++}};
 // (a face's triangles [x, y, up], world px)
 const tris=(F,at)=>F.flatMap(f=>{if(!f.P||f.P.length<3)return[];const P=f.P.map(at);return P.slice(2).map((p,i)=>[P[0],P[i+1],p])});
 const meshTris=scene=>{const out=[],v=new THREE.Vector3(),m=new THREE.Matrix4(),mi=new THREE.Matrix4();scene.updateMatrixWorld(true);
  scene.traverse(o=>{if(!o.isMesh||!o.visible)return;const g=o.geometry,p=g.attributes.position,ix=g.index,n=ix?ix.count:p.count;
   for(let k=0;k<(o.isInstancedMesh?o.count:1);k++){m.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(k,mi);m.multiply(mi)}
    for(let i=0;i+2<n;i+=3){const T3=[];for(let j=0;j<3;j++){v.fromBufferAttribute(p,ix?ix.getX(i+j):i+j).applyMatrix4(m);T3.push([v.x,v.z,v.y])}out.push(T3)}}});return out};
 const view=()=>({scene:new THREE.Scene(),tex:c=>new THREE.CanvasTexture(c),veiled:x=>x}),drop=V=>V.scene.traverse(o=>{if(o.geometry)o.geometry.dispose()});
 // the lots: two of each kind, type and size
 const by=new Map();for(const town of t.TOWNS)for(const l of town.lots||[]){if(l.st!=='built')continue;const k=l.k+':'+l.type+':'+l.n,a=by.get(k)||[];if(a.length<2)a.push([town,l]);by.set(k,a)}
 for(const L of by.values())for(const [town,l] of L){const N=l.n*TL,b=[l.x*TL-N,l.y*TL-2*N,3*N,4*N],own=in3D(()=>t.Lots3D.own(town,l)),g=l.k==='centre'?'centre':own||'lot';
  const s=t.lotSprite(town,l),m=t.lotModel(town,l),off=t.modelOffset(m),k=t.lotK(l),ox=l.x*TL+s.width*(1-k)/2,oy=l.y*TL+s.width*(1-k);
  if(off)add(g+'2',grid(t.footCut(tris(m.px.F.concat(m.px.D||[]),q=>[ox+(q[0]+off[0])*k,oy+(q[1]+off[1])*k,q[2]*k])),b),grid(t.lotFooting(town,l),b));
  const V=view(),L3=new t.Lots3D(V);L3.market.begin();
  if(own==='nook')L3.market.lot(l,l.x*TL+N/2,l.y*TL+N/2,N,()=>0);else{const o=L3.make(town,l,'k',0,own,true);if(o&&o.mesh&&o.mesh.userData.market)L3.market.yard(o.mesh)}
  L3.market.end();add(g+'3',grid(t.footCut(meshTris(V.scene)),b),grid(in3D(()=>t.lotFooting(town,l)),b));drop(V)}
 // the sites: two of each kind (2D: the picture's model; 3D: its model as Stood3D stands it, Site3D's faces)
 const sk=new Map();for(const st of t.W.sites||[]){if(st.footing!==t.Site.prototype.footing)continue;/* (its own footing: tests/obstacles.js) */const k=st instanceof t.BanditCamp?'bandit':st.type,a=sk.get(k)||[];if(a.length<2)a.push(st);sk.set(k,a)}
 for(const L of sk.values())for(const st of L){const sp=t.siteSprite(st),k=t.siteK(st),X=st.x-sp.ax*k,Y=st.y+8-sp.ay*k,N=sp.width*k,b=[Math.floor(X-N),Math.floor(Y-2*N),Math.ceil(3*N),Math.ceil(4*N)];
  const m=t.siteModel(st),off=t.modelOffset(m);if(off)add('site2',grid(t.footCut(tris(m.px.F.concat(m.px.D||[]),q=>[X+(q[0]+off[0])*k,Y+(q[1]+off[1])*k,q[2]*k])),b),grid(t.siteFooting(st),b));
  if(!sp.mk)continue;const V=view(),M=t.modelMesh(V,sp.mk(2),0,0,sp.width,undefined,t.Site3D);if(!M)continue;M.scale.setScalar(k);M.position.set(X+M.position.x*k,0,Y+M.position.z*k);V.scene.add(M);
  add('site3',grid(t.footCut(meshTris(V.scene)),b),grid(in3D(()=>t.siteFooting(st)),b));drop(V)}
 const pc=(k,f)=>{const s=sum[k];return s&&s.drawn?Math.round(100*s[f]/s.drawn):0};
 info(Object.keys(sum).sort().map(k=>k+': drawn '+Math.round(sum[k].drawn/R/R)+' px², through '+pc(k,'thr')+'%, ghost '+pc(k,'ghost')+'%').join('; '));
 // (the 2D map's picture shows its model at half its depth, and the footings ride its faces; the 3D view's models their true depth)
 ok(pc('lot2','thr')<=20&&pc('lot2','ghost')<=10,'the 2D map\'s buildings block what they draw: '+pc('lot2','thr')+'% walked through (was 31%), '+pc('lot2','ghost')+'% blocked with nothing there');
 // (ghost: a kerb or a bed 2 px up stands 2.4 at the buildings' one scale (WORLD3D.tall): over MARCH_FOOT.low, so it blocks, and
 //  under the lowest height this check cuts the drawn model at (cuts 2.5), so it counts as nothing there. 5% at the old 1.7)
 ok(pc('lot3','thr')<=15&&pc('lot3','ghost')<=15,'the 3D view\'s buildings block what they draw: '+pc('lot3','thr')+'% walked through (was 72%), '+pc('lot3','ghost')+'% blocked with nothing there');
 ok(['nook3','recruit3','stable3'].every(k=>!sum[k]||pc(k,'thr')<=3&&pc(k,'ghost')<=3),'the 3D view\'s own models (a market\'s stalls and carts, the barracks, the stables) block what they draw: '+['nook3','recruit3','stable3'].map(k=>k+' '+pc(k,'thr')+'/'+pc(k,'ghost')+'%').join(', '));
 ok(pc('centre3','ghost')<=25,'and blocks '+pc('centre3','ghost')+'% more with nothing there (its hull drawn round its fountain and its carts walled in its whole square)');
 ok(pc('centre3','thr')<=6,'a holding\'s centre in the 3D view walked through '+pc('centre3','thr')+'% of what it draws (was 32%)');
 // (30, was 25, 2026-12-26: the two of each kind this samples are the world's first two, and with the mills laid (lots.js MILL_LOT)
 //  they are others: two wide shrines (46% and 49% of 240 px² each) where a wide one and a small one stood (48% of 240, 37% of 70),
 //  a ruin of another form. Each model's own share is what it was (bandit 13-19%, cave 12-13%, ruins 24-25%, crypt 15-28%): 27% for 24%)
 ok(pc('site2','thr')<=30&&pc('site3','thr')<=25,'sites block what they draw: 2D '+pc('site2','thr')+'%, 3D '+pc('site3','thr')+'% walked through (were 59%, 87%)');
 // the 3D view's ground: a model's footing as deep again as the 2D map's, from the same foot
 {const R2=[{x:2,y:20,w:6,h:4}],a=t.footLay(R2,100,200,1,32,2)[0],c=t.footLay(R2,100,200,1,32,3)[0],d=t.PX.MODEL_CAMERA.depth;
  ok(c.h===a.h/d&&c.y+c.h===200+32-(32-24)/d&&a.y+a.h===224&&c.x===a.x,'a footing laid at its model\'s true depth in the 3D view ('+a.h+' px deep on the 2D map, '+c.h+' in 3D)')}
 // the map's dressing (gardens, goods, benches by the houses): each blocks what stands in it, each view (in 3D, its goods' models
 // that stand over a man's step: a bench, a hide on its rack, a pile of blocks are stepped over, as a cut at a man's height finds)
 {const tall=p=>{const S=t.StreetModel3D.types.has(p.kind)&&t.Market3D.shape(p.kind);return !S||Math.max(...S.flat().map(q=>q[1]))*(p.k??.74)>=t.MARCH_FOOT.cuts[0]};let n=0,no2=0,no3=0,out=0;for(const town of t.TOWNS){if(!town.lots)continue;for(const d of t.lotDress(town)){n++;const f2=t.dressFooting(d),f3=in3D(()=>t.dressFooting(d));if(!f2.length)no2++;if(!f3.length&&(d.cv.fence||(d.cv.goods||[]).some(tall)))no3++;
   for(const r of f2.concat(f3))if(r.x<d.x-1||r.y<d.y-1||r.x+r.w>d.x+d.w+1||r.y+r.h>d.y+d.h+1)out++}}
  ok(n>0&&!no2&&!no3&&!out,'the dressing by the houses blocks what stands in it ('+n+' pieces; '+no2+' with no footing on the 2D map, '+no3+' in 3D, '+out+' rects off its ground)')}
 // a grid made in one view is stale in the other (MarchGround fresh)
 {const x=t.P.x,y=t.P.y,a=t.marchBlocksSig(x-200,y-200,x+200,y+200),b=in3D(()=>t.marchBlocksSig(x-200,y-200,x+200,y+200));ok(a.length===b.length&&a[0]!==b[0],'the march\'s grid made again when the view changes')}
 info('centres: 2D ghost '+pc('centre2','ghost')+'%, through '+pc('centre2','thr')+'%; 3D ghost '+pc('centre3','ghost')+'%');
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
