'use strict';
// The holdings' buildings dressed by the detail kit (engine/buildmodels.js PX.detailKit, PX.BUILD_DETAIL; doc/BUILDINGS_DESIGN.md;
// the owner, 2026-12-09: "Can you improve the holding building styles and details?"): every building kind of the Vale and the Salt
// League has its kit parts (the eaves' shade under its pitched roofs, the kit's windows and doors, its framing's pattern, cross-gables,
// dormers, porches, signs, jetties, chimneys, wall tints, garden plots, goods and hedges of bushes among them), the culture's shutters
// still the windows' main read (round 2: flower boxes only an accent), most houses dressed beside, its households and its scale as
// without the kit; neighbours in a holding never alike (lotVary); the kit's windows lit only at night; the dressing inside its
// building's cell, so inside its lot, off the roads; and a big holding's first paint within a quarter of its cost without the kit.
// (B2, 2026-12-09) The Clans', the Horde's and the elves' too, each in its own way: their own windows, doors and bands kept, their
// roofs and walls by look, the Clans' cross-gables, vents, chimneys of granite and woodpiles under a lean-to, the Horde's felts and
// hides, porches, store yurts and drying racks, the elves' leaf roofs by look, wings, young trees, living hedges and planters; and
// with the kit off every culture's plans carry none of it (BUILD_DETAIL.on false: the models as before).
Kit.suite(({ok,info})=>{
 const t=T,PX=t.PX,BD=PX.BUILD_DETAIL,DK=PX.detailKit;Kit.begin('soldier',1);Kit.clear();Kit.world();
 const TYPES=['cottage','townhouse','fisherhut','longhouse','smithy','barn','granary','warehouse','tavern','stall'],KINDS=['row','quarter','inn','market','farmstead','fishery'];
 const spec=(c,k,seed,v,r)=>Object.assign({culture:c,seed,vary:v,rank:r,yaw:0},PX.MODEL_SIZES.types[k]?{type:k}:{kind:k}),
   plan=s=>s.type?PX.buildingModelSpec(s):PX.clusterModelSpec(s),model=s=>s.type?PX.buildingModel(s):PX.clusterModel(s);
 // (the same with the kit off; the caches emptied either side, so neither keeps the other's pictures or scale)
 const off=f=>{const k=BD.on;BD.on=false;PX.modelCacheClear();try{return f()}finally{BD.on=k;PX.modelCacheClear()}};
 // (with the kit, its roofs' rise by the look level: the rise alone may move the fit's height, the rest of the kit never moves the fit)
 const level=f=>{const k=BD.rises;BD.rises=[1];PX.modelCacheClear();try{return f()}finally{BD.rises=k;PX.modelCacheClear()}};
 // (its roofs on walls of their own: pitched (gable, hip; the Horde's wagon vaults, the elves' leaf roofs too: forms))
 const pitched=(Q,forms)=>{const B={},F=forms||/^(gable|hip)$/;for(const p of Q.parts)if(p.k==='box')B[p.name]=p;return Q.parts.filter(p=>p.k==='roof'&&!p.keep&&F.test(p.form)&&B[p.on]&&!B[p.on].thin&&!B[p.on].keep)};
 const CULTS=['vale','league','karn','ashgor','sylvan'],OWN={karn:['stonehall','forge'],ashgor:['yurt','hidehall'],sylvan:['elfhall','treehouse']},
    HOUSE={vale:['cottage','townhouse'],league:['cottage','townhouse'],karn:['cottage','townhouse','stonehall'],ashgor:['cottage','townhouse','yurt'],sylvan:['cottage','townhouse','elfhall']},
    kinds=c=>TYPES.concat(KINDS,OWN[c]||[]);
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
  // ---- the Clans', the Horde's and the elves' kit parts, each its own; their own windows, doors and bands kept (no other's kit)
  {const SIGN={karn:/^WinKarn/,ashgor:/^(DoorAsh|WinAsh|BandAsh)/,sylvan:/^(WinLeaf|DoorLeaf)/},FORMS={karn:/^(gable|hip)$/,ashgor:/^(gable|hip|vault)$/,sylvan:/^(gable|hip|leaf)$/},
     PART={karn:{crossGable:/(^|\.)xg$/,vent:/(^|\.)kv$/,leanTo:/(^|\.)ws$/},ashgor:{porch:/(^|\.)kp$/,store:/(^|\.)yw$/,rack:/(^|\.)kd/,trophy:/(^|\.)kt$/},
       sylvan:{wing:/(^|\.)xw$/,hedge:/(^|\.)kh\d+_\d+$/,tree:/(^|\.)ktt0$/,planter:/(^|\.)kp-?1$/,lantern:/(^|\.)kl$/}};
   for(const c of ['karn','ashgor','sylvan']){const seen={},bad=[];let own=0,n=0;
    for(const k of kinds(c))for(let seed=1;seed<=6;seed++)for(const r of [0,2]){const Q=plan(spec(c,k,seed,seed%BD.vary,r)),d=Q.decals.map(x=>x.kind);n++;
     if(pitched(Q,FORMS[c]).some(p=>!p.es))bad.push(k+' '+seed+'/'+r+': an eave without its shade');if(d.some(x=>/^(Win(Vale|League)[SB]|Door(Vale|League)K)$/.test(x)))bad.push(k+' '+seed+'/'+r+': another culture\'s kit window');
     if(d.some(x=>SIGN[c].test(x)))own++;
     for(const p of Q.parts){if(p.alt)seen.alt=1;if(/^ash_/.test(p.wall||'')||/^ash_/.test((p.roof||{}).mat||''))seen.felt=1;if(p.k==='prop'&&p.free)seen.goods=1;for(const [x,re] of Object.entries(PART[c]))if(re.test(p.name||''))seen[x]=1}}
    const want=['alt'].concat(Object.keys(PART[c]),c==='ashgor'?['felt']:[],c==='karn'?['goods']:[]);
    ok(!bad.length,c+': every building kind (of '+kinds(c).length+', seeds 1-6, the country and a city) has its eaves shaded, no other culture\'s kit windows'+(bad.length?': '+bad.slice(0,4).join(' | '):''));
    ok(want.every(x=>seen[x]),c+': its kit\'s parts all seen among them: '+want.filter(x=>!seen[x]).join(', ')+' missing; seen '+Object.keys(seen).join(', '));
    ok(own>=n*.6,c+': its own windows, doors and bands kept ('+own+' of '+n+' plans show them)')}}
  // ---- most houses dressed beside (a plot's rows in a fence or a hedge, else a shop's goods): none on bare grass
  {const dress=Q=>Q.parts.filter(p=>p.k==='bed'||p.k==='fence'||p.k==='prop'||p.wall==='canopy').length;let n=0,y=0;
   for(const c of ['vale','league'])for(const k of ['cottage','townhouse'])for(let seed=1;seed<=8;seed++)for(const r of [0,1,2]){const s=spec(c,k,seed,seed,r);n++;if(dress(plan(s))>off(()=>dress(plan(s))))y++}
   ok(y>=n*.7,'most Vale and League houses dressed beside, by the kit ('+y+' of '+n+')')}
  // ---- the Clans', the Horde's and the elves' houses: most changed by the kit (a roof's or a wall's colour, a wing, the dressing)
  {for(const c of ['karn','ashgor','sylvan']){let n=0,y=0;for(const k of HOUSE[c])for(let seed=1;seed<=8;seed++)for(const r of [0,1,2]){const s=spec(c,k,seed,seed,r);n++;
     if(JSON.stringify(model(s).px.F.map(f=>[f.mat,f.alt]))!==off(()=>JSON.stringify(model(s).px.F.map(f=>[f.mat,f.alt]))))y++}
   ok(y>=n*.6,c+': most of its houses ('+HOUSE[c].join(', ')+') changed by the kit ('+y+' of '+n+')')}}
  // ---- the plans' own dice, households and scale as without the kit
  {let bad=[];for(const c of CULTS)for(const k of kinds(c))for(let seed=1;seed<=4;seed++){const s=spec(c,k,seed,seed,1),hh=Q=>JSON.stringify(Q.dwellings);
    const a=plan(s),b=off(()=>plan(s));if(hh(a)!==hh(b))bad.push(c+' '+k+' '+seed+' households');
    const fa=level(()=>model(s).fit),fb=off(()=>model(s).fit);if(JSON.stringify(fa)!==JSON.stringify(fb))bad.push(c+' '+k+' '+seed+' scale '+JSON.stringify(fa)+' vs '+JSON.stringify(fb))}
   ok(!bad.length,'every building of every culture holds the households it held and is drawn at the scale it was without the kit (its roofs\' rise by its look aside: a steeper roof drawn in a lower fit)'+(bad.length?': '+bad.length+' '+bad.map(x=>x.split(' scale')[0]).join(', '):''))}
  // ---- the dressing (free parts) drawn but never a building's footing: its faces in the model's px.F without their points
  {let n=0,bad=0;for(const c of CULTS)for(const k of HOUSE[c])for(let seed=1;seed<=8;seed++){const m=model(spec(c,k,seed,seed,1)),F=m.px.F.filter(f=>f.free);n+=F.length;bad+=F.filter(f=>f.P.length).length}
   ok(n>0&&!bad,'the dressing\'s faces ('+n+') never in a building\'s footing (march.js modelFooting reads px.F\'s points): '+bad+' with points')}
  // ---- the switch: with the kit off, no culture's plan carries any of it (no colours by look, eave shades, dressing, kit decals or
  // the Horde's other felts)
  {let bad=[];for(const c of CULTS)for(const k of kinds(c))for(let seed=1;seed<=3;seed++){const Q=off(()=>plan(spec(c,k,seed,seed,2)));
    if(Q.parts.some(p=>p.alt||p.es||p.free||/^ash_/.test(p.wall||'')||/^ash_/.test((p.roof||{}).mat||''))||Q.decals.some(d=>/^Kit/.test(d.kind)))bad.push(c+' '+k+' '+seed)}
   ok(!bad.length,'with the kit off every culture\'s buildings carry none of it'+(bad.length?': '+bad.slice(0,6).join(', '):''))}
  // ---- the dressing inside its cell (so its lot), and the lots off the roads
  {let bad=[];for(const c of CULTS)for(const k of kinds(c))for(let seed=1;seed<=6;seed++){const Q=plan(spec(c,k,seed,seed,2)),h=Q.cell/2;
    for(const p of Q.parts){if(!p.free&&!/(^|\.)(xg|dk|pr|kc|kv|yw|xw)/.test(p.name||''))continue;const pts=p.u?[[p.u[0],p.v[0]],[p.u[1],p.v[1]]]:p.c?[[p.c[0]-p.r,p.c[1]-p.r],[p.c[0]+p.r,p.c[1]+p.r]]:p.pts||(p.at?[p.at]:[]);
     if(pts.some(([u,v])=>u<-h||u>h||v<-h||v>h))bad.push(c+' '+k+' '+seed+' '+p.name)}}
   ok(!bad.length,'every part, the kit\'s dressing with them (cross-gables, dormers, porches, chimneys, vents, wings, store yurts, garden plots, fences, hedges, trees, goods), every culture\'s, inside its building\'s cell'+(bad.length?': '+bad.slice(0,5).join(', '):''))}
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
  // ---- the first paint of a big holding of each culture (its buildings and its ground's dressing): within a quarter of its cost without
  // the kit (each way twice, the faster kept)
  for(const c of ['vale','karn','ashgor','sylvan']){const Hc=c==='vale'?H:t.TOWNS.filter(z=>t.holdingCulture(z)===c&&z.lots&&z.lots.length).sort((a,b)=>b.lots.length-a.lots.length)[0];if(!Hc)continue;
   const ls=Hc.lots.filter(l=>l.type),run=()=>{PX.modelCacheClear();t.DRESSED.delete(Hc);const a=performance.now();for(const l of ls){t.lotModel(Hc,l);t.lotModel(Hc,l,2)}t.lotDress(Hc);return performance.now()-a};
   const ms={on:1e9,off:1e9};for(let i=0;i<2;i++){ms.off=Math.min(ms.off,off(run));ms.on=Math.min(ms.on,run())}PX.modelCacheClear();t.DRESSED.delete(Hc);
   info('first paint of '+Hc.name+' ('+c+', '+ls.length+' lots, both details, its dressing): '+Math.round(ms.off)+' ms without the kit, '+Math.round(ms.on)+' ms with it');
   ok(ms.on<=ms.off*1.25,c+': the first paint with the kit within +25% of without ('+(ms.on/ms.off).toFixed(2)+'x)')}
 }finally{BD.on=true;PX.modelCacheClear()}
});
