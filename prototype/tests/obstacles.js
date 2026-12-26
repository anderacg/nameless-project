'use strict';
// Everything that stands on the map blocks by one system (world/march.js Footings; the owner, 2026-12-25: "Recheck all obstacles of
// buildings and object. Make sure all using the same framework"): one list of what stands, each kind its own footing read off its
// model, what is walked through on purpose named with why (MARCH_FOOT.free). What stood and was walked through before: a pasture's
// barn, a hideout's lookouts, pen, cage and stash, a travellers' camp's tents and wagons, an outpost's stake fences and shelter in
// the 3D view. tests/footings.js measures how well a footing fits what is drawn; this one that nothing standing is left out.
Kit.suite(({ok,info})=>{const t=T,TL=t.TILE,W=t.W,F=t.Footings,P=t.P;Kit.begin('soldier',1);Kit.clear();Kit.world();
 if(!window.THREE){const req=new XMLHttpRequest();req.open('GET',t.WORLD3D.lib,false);req.send();(0,eval)(req.responseText)}
 const in3D=fn=>{const on=t.WORLD3D.on,st=t.World3D.state;t.WORLD3D.on=true;t.World3D.state='ready';try{return fn()}finally{t.WORLD3D.on=on;t.World3D.state=st}};
 const good=r=>r.w>0&&r.h>0&&[r.x,r.y,r.w,r.h].every(Number.isFinite),hit=(r,x,y)=>x>r.x&&x<r.x+r.w&&y>r.y&&y<r.y+r.h,all=fn=>[fn(),in3D(fn)];
 const cs=t.MARCH_MOVE.cell,lay=(F,m)=>{let a=1/0,b=1/0,c=-1/0,d=-1/0;for(const r of F){a=Math.min(a,r.x);b=Math.min(b,r.y);c=Math.max(c,r.x+r.w);d=Math.max(d,r.y+r.h)}const x0=(Math.floor(a/cs)-m)*cs,y0=(Math.floor(b/cs)-m)*cs,C=Math.ceil((c-x0)/cs)+m,R=Math.ceil((d-y0)/cs)+m;return{x0,y0,C,R,sh:t.layFootings(F,x0,y0,C,R,cs,new Uint8Array(C*R))}};
 const line=(g,i,di,n)=>{let s='';for(let k=0;k<n;k++)s+=g.sh[i+k*di]?'#':'.';return s},gaps=s=>(s.match(/\.+/g)||[]).map(m=>m.length),hamlet=h=>(h.lots||[]).find(l=>l.k==='centre'&&l.type==='yard'&&l.st==='built');
 // ---- one list
 {const names=F.kinds.map(k=>k.name),h=t.TOWNS[0],b=[h.x-300,h.y-300,h.x+300,h.y+300],A=t.marchFootings(...b),sum=F.kinds.reduce((n,k)=>n+k.boxes(...b).length,0);let twice=false;try{F.add({name:'lots'})}catch(e){twice=true}
  ok(['lots','dressing','pens','sites'].every(n=>names.includes(n))&&A.length>0&&A.length===sum&&twice,'one list of what stands ('+names.join(', ')+'): the march reads them all ('+A.length+' footings round '+h.name+'), a name taken once');
  ok(JSON.stringify(t.marchBlocks(...b))===JSON.stringify(A),'the blocks a grid is laid with are that list');
  const pf=t.PATHS.footing;t.PATHS.footing=false;try{ok(JSON.stringify(t.marchBlocks(...b))===JSON.stringify(t.marchFootprints(...b)),'footing off: the buildings\' pictures\' feet, as before')}finally{t.PATHS.footing=pf}}
 // ---- every lot standing has a footing, each view; a ruin none, and named
 {const by={},none=[];let n=0;for(const h of t.TOWNS)for(const l of h.lots||[]){const k=l.k+':'+l.type;if(l.st!=='built'||by[k]>=2)continue;by[k]=(by[k]||0)+1;n++;for(const f of all(()=>t.lotFooting(h,l)))if(!f.length||!f.every(good))none.push(k)}
  ok(n>30&&!none.length,Object.keys(by).length+' kinds of building, each with its footing on the 2D map and in 3D'+(none.length?': none for '+[...new Set(none)].join(', '):''));
  const pas=[];for(const h of t.TOWNS)for(const l of h.lots||[])if(l.k==='pasture'&&l.st==='built')pas.push([h,l]);
  const inList=pas.filter(([h,l])=>{const f=t.lotFooting(h,l),B=t.marchFootings(l.x*TL,l.y*TL,(l.x+l.n)*TL,(l.y+l.n)*TL);return f.length&&f.every(r=>B.some(b=>b.x===r.x&&b.y===r.y&&b.w===r.w&&b.h===r.h))}).length;
  ok(pas.length>5&&inList===pas.length,'a pasture\'s barn stands in the way as a farm\'s does: '+inList+' of '+pas.length+' pastures in the march\'s list (were none)');
  const [h,l]=pas[0],st=l.st;l.st='ruined';try{const B=t.marchFootings(l.x*TL,l.y*TL,(l.x+l.n)*TL,(l.y+l.n)*TL),f=t.lotFooting(h,l);ok(!f.some(r=>B.includes(r))&&!!t.MARCH_FOOT.free.ruin,'a ruin is stepped over, and said so')}finally{l.st=st;delete l._ft}}
 // ---- every place in the wilds: its own footing, each view, within its reach; a resting place none, and named
 {const seen=new Map(W.sites.map(s=>[s,s.seen]));try{const by={},bad=[];for(const s of W.sites){s.seen=true;const k=s.constructor.name;by[k]=(by[k]||0)+1;const r=s.footReach();
    for(const f of all(()=>s.footing())){if(!f.length||!f.every(good))bad.push(k+' none');if(f.some(b=>b.x<s.x-r||b.x+b.w>s.x+r||b.y<s.y-r||b.y+b.h>s.y+r))bad.push(k+' past its reach')}}
   ok(W.sites.length>100&&!bad.length,Object.keys(by).map(k=>by[k]+' '+k).join(', ')+': each with its footing in both views, none past its reach'+(bad.length?': '+[...new Set(bad)].join('; '):''));
   ok(!t.RestSite.prototype.footing.call({}).length&&!!t.MARCH_FOOT.free.rest,'a resting place\'s graves are walked among, and said so');
   // a hideout's outworks
   const H=W.sites.filter(s=>s instanceof t.Hideout&&s.layout().length);let places=0,solid=0,shut=0;const k0=H.length?t.siteK(H[0]):1;
   for(const s of H){const f=s.footing(),e=s.entry&&s.entry();if(e&&f.some(r=>hit(r,e.x,e.y)))shut++;for(const q of s.layout()){if(q.k==='gate')continue;places++;const sp=t.lairPlaceSprite(s,q.k),X=q.x-sp.ax*k0,Y=q.y+8-sp.ay*k0;if(f.some(r=>r.x>=X-1&&r.x+r.w<=X+sp.width*k0+1&&r.y>=Y-1&&r.y+r.h<=Y+sp.height*k0+1))solid++}}
   ok(H.length>5&&solid===places&&!shut,'a hideout\'s lookouts, pen, cage and stash stand in the way ('+solid+' of '+places+' at '+H.length+' hideouts; were walked through), its way in open');
   {const s=H[0],b=[s.x-200,s.y-200,s.x+200,s.y+200],a=t.marchBlocksSig(...b),L=t.LAIR_LAYOUT.get(s);t.LAIR_LAYOUT.set(s,L.slice(1));try{const c=t.marchBlocksSig(...b);ok(a.some((v,i)=>v!==c[i]),'its grid made again when its outworks change')}finally{t.LAIR_LAYOUT.set(s,L)}}
   // a travellers' camp
   const C=W.sites.filter(s=>s instanceof t.Encampment);let tents=0,st=0,ppl=0,inside=0;
   for(const c of C){const f=c.footing();for(const q of c.layout()){tents++;if(f.some(r=>Math.abs(r.x+r.w/2-q.x)<14&&r.y+r.h<=q.y+3&&r.y>=q.y-24))st++}
    const K=t.CampFolk.of&&t.CampFolk.of.get(c);for(const p of K&&K.ppl||[]){ppl++;if(f.some(r=>hit(r,p.x,p.y)))inside++}}
   ok(C.length>5&&tents>20&&st===tents,'a travellers\' camp\'s tents stand in the way as a bandit camp\'s do: '+st+' of '+tents+' (were walked through)');
   info('camp people standing in a footing: '+inside+' of '+ppl);
   {const c=C[0],b=[c.x-150,c.y-150,c.x+150,c.y+150],a=t.marchBlocksSig(...b);c.x+=TL;try{const d=t.marchBlocksSig(...b);ok(a.some((v,i)=>v!==d[i]),'its grid made again when the camp moves')}finally{c.x-=TL}}
   // an outpost: its sizes its table's, its yard the 3D view's
   const O=W.sites.filter(s=>s instanceof t.Outpost),X=t.OUTPOST.foot;let two=0,yard=0,n3=0;
   for(const s of O){const a=s.footing(),b=in3D(()=>s.footing()),tw=s.towerBox();if(a.length===(tw?2:1)&&a[0].w===X.plinth[2]&&JSON.stringify(a[0])===JSON.stringify(s.plinthBox()))two++;
    if(!tw)continue;n3++;const want=2+(s.lv>=X.yard.shelter.lv?1:0)+(s.broken?0:2),Y=b.slice(2),cx=tw.x+tw.w/2,cz=tw.y+tw.h/2;
    if(Y.length===want&&Y.every(good)&&Math.abs(Y[0].x+Y[0].w/2-(cx-X.yard.fence.x))<1e-6&&Math.abs(Y[1].x+Y[1].w/2-(cx+X.yard.fence.x))<1e-6&&Math.abs(Y[0].y+Y[0].h/2-(cz+X.yard.fence.z))<1e-6)yard++}
   ok(O.length>5&&two===O.length&&n3>0&&yard===n3,'an outpost: its plinth and tower on the 2D map ('+two+' of '+O.length+'), its stake fences, shelter and the two stretches of fence by its gate besides where the 3D view stands them ('+yard+' of '+n3+' with a tower)')
  }finally{for(const [s,v] of seen)s.seen=v}}
 // ---- fences (the owner, 2026-12-26: "Make sure that fences or other blockers are blocked path"): a fence with a gate in it blocks
 //  but for its gate (the whole run was left open), a pasture's pens are shut all round (their rails were stepped over)
 {let yards=0,shutY=0,wide=0;const G=[];
  for(const h of t.TOWNS){const l=hamlet(h);if(!l)continue;for(const F of all(()=>t.lotFooting(h,l))){yards++;const g=lay(F,0),S=gaps(line(g,(g.R-1)*g.C,1,g.C));G.push(S.join('/'));
    if(!gaps(line(g,0,1,g.C)).length&&!gaps(line(g,0,g.C,g.R)).length&&!gaps(line(g,g.C-1,g.C,g.R)).length&&S.length===1&&S[0]>=2&&S[0]<=5)shutY++;if(S[0]>=3)wide++}}
  ok(yards>8&&shutY===yards&&wide>0,'a hamlet\'s yard is fenced all round but for its one gate, both views: '+shutY+' of '+yards+' (gates, squares wide: '+G.join(' ')+'; a fence with a gate in it was open whole)');
  ok(t.MARCH_FOOT.way>=(Math.floor(t.MARCH_MOVE.slit/cs)+2)*cs,'a fence\'s gate is left wide enough that the march never shuts it as a slit ('+t.MARCH_FOOT.way+' px)');
  let pens=0,ring=0,inList=0,mask=0,tl=0,stray=0;const FM=t.footMask();
  for(const h of t.TOWNS){const Pl=t.penPlots(h),F=t.penFooting(h);if(!Pl.length){if(F.length)stray++;continue}pens++;const g=lay(F,2),seen=new Uint8Array(g.C*g.R),Q=[0];seen[0]=1;
   while(Q.length){const i=Q.pop(),x=i%g.C,y=(i-x)/g.C;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy,j=Y*g.C+X;if(X<0||Y<0||X>=g.C||Y>=g.R||seen[j]||g.sh[j])continue;seen[j]=1;Q.push(j)}}
   if(Pl.every(([x,y])=>!seen[Math.floor((y*TL+TL/2-g.y0)/cs)*g.C+Math.floor((x*TL+TL/2-g.x0)/cs)]))ring++;
   const M=new Set(t.marchBlocks(g.x0,g.y0,g.x0+g.C*cs,g.y0+g.R*cs).map(r=>r.x+','+r.y+','+r.w+','+r.h));if(F.every(r=>M.has(r.x+','+r.y+','+r.w+','+r.h)))inList++;
   for(const [x,y] of Pl){tl++;if(FM[y*t.MW+x])mask++}}
  ok(pens>2&&ring===pens&&inList===pens&&!stray,'a pasture\'s pens are shut all round, no way in from outside: '+ring+' of '+pens+' pastures, '+inList+' in the march\'s list (their rails blocked nothing)');
  ok(tl>0&&mask===tl,'your way is led round a pen: '+mask+' of '+tl+' pen tiles in the router\'s mask')}
 // ---- what is walked through on purpose is named, each with why
 {const Fr=t.MARCH_FOOT.free,want=['ruin','rest','pitched','encounter','small'];ok(want.every(k=>typeof Fr[k]==='string'&&Fr[k].length>20),'what blocks nothing on purpose is named with why: '+Object.keys(Fr).join(', '))}
 // ---- a holding's shut tiles are the view's own
 {const h=t.TOWNS.find(x=>x.lots&&x.lots.some(l=>l.k==='centre'&&l.st!=='ruined'));t.holdShut(true);const a=t.HOLD_SHUT.at.get(h);in3D(()=>t.holdShut(true));const b=t.HOLD_SHUT.at.get(h);t.holdShut(true);const c=t.HOLD_SHUT.at.get(h);
  ok(a&&b&&c&&a.v===2&&b.v===3&&c.v===2&&a!==b,'a holding\'s shut tiles read again when the view changes')}
 // ---- a door as footLay lays it
 {let n=0,same=0;for(const h of t.TOWNS.slice(0,6))for(const l of h.lots||[]){if(l.st!=='built'||l.k==='centre')continue;for(const w of [[0,1],[1,0],[-1,0],[0,-1]])for(const v of [2,3]){const d=v===3?in3D(()=>t.LotDoors.model(h,l,w)):t.LotDoors.model(h,l,w);if(!d||d.nx!==undefined)continue;n++;
    const s=t.lotSprite(h,l),N=s.width,k=t.lotK(l),m=t.lotModel(h,l,v===3?2:1),p=t.LotDoors.decal(m,w),q=k*N/m.cell,dp=v===3?t.PX.MODEL_CAMERA.depth:1;if(Math.abs(d.x-(l.x*TL+N*(1-k)/2+p[0]*q))<1e-9&&Math.abs(d.y-(l.y*TL+N*(1-k)+(m.cell-(m.cell-p[1])/dp)*q))<1e-9)same++}}
  ok(n>20&&same===n,'a building\'s door on the map where it was ('+same+' of '+n+', both views)')}
 // ---- marched: your men walk round what now stands in their way, none through it
 {Kit.world({encCool:1e9});const through=(boxes,cx,y0,y1,each)=>{Kit.goTo(cx,y0);P.troops={hum_foot:8};delete P.army.march;const a=t.MarchArmy.of(P);a.ground=null;let inside=0;const dir=Math.sign(y1-y0);
   for(let i=0;i<Math.abs(y1-y0)/.4+240;i++){if(Math.abs(P.y-y1)>.4)P.y+=dir*.4;a.step(1/30);const ax=P.x-a.x,ay=P.y-a.y;for(const u of a.units){if(u.dead)continue;const x=u.x+ax,y=u.y+ay;if(each)each(u,x,y);if(boxes.some(r=>x>r.x+.75&&x<r.x+r.w-.75&&y>r.y+.75&&y<r.y+r.h-.75))inside++}}return inside};
  const big=f=>f.slice().sort((a,b)=>b.w*b.h-a.w*a.h)[0];let barn=null;for(const h of t.TOWNS){const l=(h.lots||[]).find(l=>l.k==='pasture'&&l.type==='barn'&&l.st==='built');if(l){barn=t.lotFooting(h,l);break}}
  const r=big(barn),nb=through(barn,r.x+r.w/2,r.y+r.h+40,r.y-40);
  const s=W.sites.find(s=>s instanceof t.Hideout&&s.layout().some(q=>q.k==='stash')),c=W.sites.find(s=>s instanceof t.Encampment&&s.layout().length>2),was=[s.seen,c.seen];s.seen=c.seen=true;
  try{const q=s.layout().find(q=>q.k==='stash'),ns=through(s.footing(),q.x,q.y+40,q.y-50),e=c.layout()[0],nt=through(c.footing(),e.x,e.y+40,e.y-50);
   ok(nb===0&&ns===0&&nt===0,'eight men led straight through a pasture\'s barn, a hideout\'s stash and a travellers\' tent walk round each: man-steps inside '+nb+', '+ns+', '+nt)}finally{s.seen=was[0];c.seen=was[1]}
  // a pen and a hamlet's front fence (2026-12-26): none of them in the pen, none over the fence but by its gate
  const ph=t.TOWNS.find(h=>t.penPlots(h).length),pp=t.penPlots(ph),p0=pp[0],np=through(pp.map(([x,y])=>({x:x*TL,y:y*TL,w:TL,h:TL})),p0[0]*TL+TL/2,p0[1]*TL+TL+40,p0[1]*TL-40);
  let fen=null;for(const h of t.TOWNS){const l=hamlet(h);if(!l)continue;const g=lay(t.lotFooting(h,l),0),S=line(g,(g.R-1)*g.C,1,g.C),i=S.indexOf('.'),n=S.lastIndexOf('.')-i+1;if(i>0&&n>=3){fen={x0:g.x0,x1:g.x0+g.C*cs,gx0:g.x0+i*cs,gx1:g.x0+(i+n)*cs,y:g.y0+(g.R-.5)*cs};break}}
  const last=new Map();let over=0,gate=0;through([],fen.x0+10,fen.y+44,fen.y-12,(u,x,y)=>{const was=last.get(u);last.set(u,y);if(was===undefined||(was>fen.y)===(y>fen.y)||x<fen.x0||x>fen.x1)return;if(x>fen.gx0-1&&x<fen.gx1+1)gate++;else over++});
  ok(np===0&&over===0,'eight men led straight across a pasture\'s pen and at a hamlet\'s front fence beside its gate: man-steps in the pen '+np+', over the fence '+over+' (through its gate '+gate+')')}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
