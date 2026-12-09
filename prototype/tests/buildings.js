'use strict';
// The holdings' buildings dressed by the detail kit (engine/buildmodels.js PX.detailKit, PX.BUILD_DETAIL; doc/BUILDINGS_DESIGN.md;
// the owner, 2026-12-09: "Can you improve the holding building styles and details?"): every building kind of the Vale and the Salt
// League has its kit parts (the eaves' shade under its pitched roofs, the kit's windows and doors, its framing's pattern, cross-gables,
// dormers, porches, signs, jetties, chimneys, wall tints, garden plots, goods and hedges of bushes among them), the culture's shutters
// still the windows' main read (round 2: flower boxes only an accent), most houses dressed beside, its households and its scale as
// without the kit; neighbours in a holding never alike (lotVary); the kit's windows lit only at night; the dressing inside its
// building's cell, so inside its lot, off the roads; the other cultures untouched; and a big holding's first paint within a quarter of
// its cost without the kit.
Kit.suite(({ok,info})=>{
 const t=T,PX=t.PX,BD=PX.BUILD_DETAIL,DK=PX.detailKit;Kit.begin('soldier',1);Kit.clear();Kit.world();
 const TYPES=['cottage','townhouse','fisherhut','longhouse','smithy','barn','granary','warehouse','tavern','stall'],KINDS=['row','quarter','inn','market','farmstead','fishery'];
 const spec=(c,k,seed,v,r)=>Object.assign({culture:c,seed,vary:v,rank:r,yaw:0},PX.MODEL_SIZES.types[k]?{type:k}:{kind:k}),
   plan=s=>s.type?PX.buildingModelSpec(s):PX.clusterModelSpec(s),model=s=>s.type?PX.buildingModel(s):PX.clusterModel(s);
 // (the same with the kit off; the caches emptied either side, so neither keeps the other's pictures or scale)
 const off=f=>{const k=BD.on;BD.on=false;PX.modelCacheClear();try{return f()}finally{BD.on=k;PX.modelCacheClear()}};
 // (with the kit, its roofs' rise by the look level: the rise alone may move the fit's height, the rest of the kit never moves the fit)
 const level=f=>{const k=BD.rises;BD.rises=[1];PX.modelCacheClear();try{return f()}finally{BD.rises=k;PX.modelCacheClear()}};
 const pitched=Q=>{const B={};for(const p of Q.parts)if(p.k==='box')B[p.name]=p;return Q.parts.filter(p=>p.k==='roof'&&!p.keep&&/^(gable|hip)$/.test(p.form)&&B[p.on]&&!B[p.on].thin&&!B[p.on].keep)};
 try{
  // ---- every kind has its kit parts
  for(const c of ['vale','league']){const L=PX.MODEL_LOOK[c].detail,from=L.win.from,seen={},sb={};let bad=[];
   ok(!!L,c+': its look has the kit\'s say (roofs by rank, windows, door, signs)');
   for(const k of TYPES.concat(KINDS))for(let seed=1;seed<=6;seed++)for(const r of [0,2]){const Q=plan(spec(c,k,seed,seed%BD.vary,r)),d=Q.decals.map(x=>x.kind);
    const e=[];if(pitched(Q).some(p=>!p.es))e.push('an eave without its shade');if(d.some(x=>from.includes(x)||x===L.door[0]))e.push('an old window or door left');
    const fr={};for(const p of Q.parts)if(p.k==='box'&&p.frame&&!p.thin){const gk=(p.name.match(/^[^.]*\./)||[''])[0];(fr[gk]=fr[gk]||new Set()).add(p.fpat||'post')}
    if(Object.values(fr).some(x=>x.size>1))e.push('a building\'s framing in two patterns');
    for(const x of d)if(/^(Win(Vale|League)[SB]|Door(Vale|League)K|KitSign|KitJoists)/.test(x)){seen[x.replace(/^(Win\w+?)[SB]$/,'$1?')]=1;sb[x.slice(-1)]=(sb[x.slice(-1)]||0)+/^Win/.test(x);if(/^KitSign/.test(x))seen.KitSign=1}
    for(const p of Q.parts){if(p.alt)seen.alt=1;if(p.fpat)seen['frame '+p.fpat]=1;if(/^(q\d+\.|m\d+\.)?xg$/.test(p.name))seen.crossGable=1;if(/^(q\d+\.)?dk$/.test(p.name))seen.dormer=1;
     if(/^(q\d+\.)?pr$/.test(p.name))seen.porch=1;if(p.k==='bed')seen[p.topMat==='flower'?'flowers':'crops']=1;
     if(p.k==='tower'&&p.wall==='canopy'&&/(hg|hh|gd)\d+_\d+$/.test(p.name))seen.hedge=1;if(p.jt)seen.jetty=1;if(/kc\d+$/.test(p.name))seen.chimney=1;if(p.k==='fence')seen.fence=1}
    if(e.length)bad.push(k+' '+seed+'/'+r+': '+e.join(', '))}
   ok(!bad.length,c+': every building kind (of '+TYPES.length+' types and '+KINDS.length+' clusters, seeds 1-6, the country and a city) has its eaves shaded, the kit\'s windows and door, its framing in one pattern'+(bad.length?': '+bad.slice(0,4).join(' | '):''));
   const want=c==='vale'?['WinVale?','DoorValeK','KitSignMug','KitJoists','alt','crossGable','dormer','porch','flowers','crops','hedge','fence','frame cross','jetty','chimney']:['WinLeague?','DoorLeagueK','KitSign','alt','porch','crops','fence','chimney'];
   ok(want.every(x=>seen[x]),c+': the kit\'s parts all seen among them: '+want.filter(x=>!seen[x]).join(', ')+' missing; seen '+Object.keys(seen).join(', '));
   ok(sb.S>=sb.B*2&&sb.B>0,c+': the culture\'s shutters the windows\' main read, a flower box only an accent ('+(sb.S|0)+' windows with shutters alone, '+(sb.B|0)+' with a box too)')}
  // ---- most houses dressed beside (a plot's rows in a fence or a hedge, else a shop's goods): none on bare grass
  {const dress=Q=>Q.parts.filter(p=>p.k==='bed'||p.k==='fence'||p.k==='prop'||p.wall==='canopy').length;let n=0,y=0;
   for(const c of ['vale','league'])for(const k of ['cottage','townhouse'])for(let seed=1;seed<=8;seed++)for(const r of [0,1,2]){const s=spec(c,k,seed,seed,r);n++;if(dress(plan(s))>off(()=>dress(plan(s))))y++}
   ok(y>=n*.7,'most Vale and League houses dressed beside, by the kit ('+y+' of '+n+')')}
  // ---- the plans' own dice, households and scale as without the kit
  {let bad=[];for(const c of ['vale','league'])for(const k of TYPES.concat(KINDS))for(let seed=1;seed<=4;seed++){const s=spec(c,k,seed,seed,1),hh=Q=>JSON.stringify(Q.dwellings);
    const a=plan(s),b=off(()=>plan(s));if(hh(a)!==hh(b))bad.push(c+' '+k+' '+seed+' households');
    const fa=level(()=>model(s).fit),fb=off(()=>model(s).fit);if(JSON.stringify(fa)!==JSON.stringify(fb))bad.push(c+' '+k+' '+seed+' scale '+JSON.stringify(fa)+' vs '+JSON.stringify(fb))}
   ok(!bad.length,'every Vale and League building holds the households it held and is drawn at the scale it was without the kit (its roofs\' rise by its look aside: a steeper roof drawn in a lower fit)'+(bad.length?': '+bad.length+' '+bad.map(x=>x.split(' scale')[0]).join(', '):''))}
  // ---- the dressing (free parts) drawn but never a building's footing: its faces in the model's px.F without their points
  {let n=0,bad=0;for(const c of ['vale','league'])for(const k of ['cottage','townhouse'])for(let seed=1;seed<=8;seed++){const m=model(spec(c,k,seed,seed,1)),F=m.px.F.filter(f=>f.free);n+=F.length;bad+=F.filter(f=>f.P.length).length}
   ok(n>0&&!bad,'the dressing\'s faces ('+n+') never in a building\'s footing (march.js modelFooting reads px.F\'s points): '+bad+' with points')}
  // ---- the other cultures untouched: their plans as without the kit
  {let bad=[];for(const c of ['karn','ashgor','sylvan'])for(const k of ['cottage','townhouse','tavern','row'])for(let seed=1;seed<=3;seed++){const s=spec(c,k,seed,seed,2);
    if(JSON.stringify(plan(s))!==JSON.stringify(off(()=>plan(s))))bad.push(c+' '+k+' '+seed)}
   ok(!bad.length,'the Clans\', the Horde\'s and the elves\' buildings exactly as without the kit (their looks have none of it yet)'+(bad.length?': '+bad.join(', '):''))}
  // ---- the dressing inside its cell (so its lot), and the lots off the roads
  {let bad=[];for(const c of ['vale','league'])for(const k of TYPES.concat(KINDS))for(let seed=1;seed<=6;seed++){const Q=plan(spec(c,k,seed,seed,2)),h=Q.cell/2;
    for(const p of Q.parts){if(!p.free&&!/(^|\.)(xg|dk|pr|kc)/.test(p.name||''))continue;const pts=p.u?[[p.u[0],p.v[0]],[p.u[1],p.v[1]]]:p.c?[[p.c[0]-p.r,p.c[1]-p.r],[p.c[0]+p.r,p.c[1]+p.r]]:p.pts||(p.at?[p.at]:[]);
     if(pts.some(([u,v])=>u<-h||u>h||v<-h||v>h))bad.push(c+' '+k+' '+seed+' '+p.name)}}
   ok(!bad.length,'every part, the kit\'s dressing with them (cross-gables, dormers, porches, chimneys, garden plots, fences, hedges, goods), inside its building\'s cell'+(bad.length?': '+bad.slice(0,5).join(', '):''))}
  // ---- a holding of the Vale: neighbours never alike, its lots off the roads
  const H=t.TOWNS.filter(z=>t.holdingCulture(z)==='vale'&&z.lots&&z.lots.length>8).sort((a,b)=>b.lots.length-a.lots.length)[0];ok(!!H,'a Vale holding with its lots ('+(H&&H.name+', '+H.kind)+')');if(!H)return;
  {const ls=H.lots.filter(l=>l.k!=='centre'&&l.type),r=t.LOT_VARY.near,near=(a,b)=>a.x<=b.x+b.n+r&&a.x+a.n>=b.x-r&&a.y<=b.y+b.n+r&&a.y+a.n>=b.y-r;let pairs=0,same=[],sig=[];
   const det=l=>{const s=t.lotSpec(H,l);return new DK.Detail(Object.assign({look:PX.MODEL_LOOK.vale,type:s.type},s))};
   for(let i=0;i<ls.length;i++)for(let j=i+1;j<ls.length;j++){const a=ls[i],b=ls[j];if(!near(a,b))continue;pairs++;if(t.lotVary(H,a)===t.lotVary(H,b))same.push(a.id+'/'+b.id);if(det(a).sig===det(b).sig)sig.push(a.id+'/'+b.id)}
   ok(pairs>4&&!same.length&&!sig.length,'neighbouring lots (of '+pairs+' pairs '+r+' tile or less apart) never the same look: their look numbers differ, so their roof or their framing and windows'+(same.length||sig.length?': '+same.concat(sig).slice(0,5).join(', '):''));
   const v1=ls.map(l=>t.lotVary(H,l));for(const l of ls)delete l._vary;const v2=ls.slice().reverse().map(l=>t.lotVary(H,l)).reverse();
   ok(v1.join()===v2.join(),'a lot\'s look the same however late it is asked (asked from the last lot back)');
   const road=ls.filter(l=>{for(let y=l.y;y<l.y+l.n;y++)for(let x=l.x;x<l.x+l.n;x++)if(t.tAt(x,y)===t.T_ROAD)return true;return false});
   ok(!road.length,'no lot of '+H.name+' (so none of its dressing) on a road tile'+(road.length?': '+road.map(l=>l.id).join(','):''))}
  // ---- the kit's windows: glass the night lights, dark by day
  {const m=PX.buildingModel(spec('vale','tavern',1,1,1)),N=m.cell,cv=document.createElement('canvas');cv.width=cv.height=N;cv.getContext('2d').drawImage(m.img,0,0);
   const g=t.nightGlass(cv,m),lum=c=>.299*c[0]+.587*c[1]+.114*c[2],lit=lum(t.NIGHT_LIGHTS.col[0]);
   ok(g&&g.w.length>=3,'a Vale tavern\'s kit windows found as glass for the night ('+(g?g.w.length:0)+' windows)');
   const D=cv.getContext('2d').getImageData(0,0,N,N).data,ch=m.px.ch,G=new Set(Object.keys(t.NIGHT_LIGHTS.glass).map(k=>k.charCodeAt(0)));let sum=0,n=0;
   for(let i=0;i<N*N;i++)if(G.has(ch[i])){n++;sum+=lum([D[i*4],D[i*4+1],D[i*4+2]])}
   ok(n>0&&sum/n<lit*.7,'by day its glass is dark: its '+n+' glass pixels\' mean light '+Math.round(sum/Math.max(1,n))+', the night\'s window light '+Math.round(lit));
   let asked=0;const keep=window.nightGlass;window.nightGlass=function(){asked++;return keep.apply(this,arguments)};
   try{const l=H.lots.find(z=>z.k==='house'&&z.st==='built')||H.lots[0],s=t.lotSprite(H,l);t.G.clock=t.DAY*.3;t.nightLot(H,l,s,0,0,s.width);const day=asked;
    t.G.clock=t.DAY*(t.NIGHT_AT+(1-t.NIGHT_AT)*.4);t.nightLot(H,l,s,0,0,s.width);ok(day===0&&asked>0,'its windows lit only at night: by day the night lights never look at them ('+day+'), at night they do ('+asked+')')}
   finally{window.nightGlass=keep;t.G.clock=t.DAY*.3}}
  // ---- the first paint of a big holding: within a quarter of its cost without the kit (each way twice, the faster kept)
  {const ls=H.lots.filter(l=>l.type),run=()=>{PX.modelCacheClear();const a=performance.now();for(const l of ls){t.lotModel(H,l);t.lotModel(H,l,2)}return performance.now()-a};
   const ms={on:1e9,off:1e9};for(let i=0;i<2;i++){ms.off=Math.min(ms.off,off(run));ms.on=Math.min(ms.on,run())}PX.modelCacheClear();
   info('first paint of '+H.name+' ('+ls.length+' lots, both details): '+Math.round(ms.off)+' ms without the kit, '+Math.round(ms.on)+' ms with it');
   ok(ms.on<=ms.off*1.25,'the first paint with the kit within +25% of without ('+(ms.on/ms.off).toFixed(2)+'x)')}
 }finally{BD.on=true;PX.modelCacheClear()}
});
