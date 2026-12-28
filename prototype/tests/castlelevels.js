'use strict';
// A castle on heights (doc/CASTLE_LINES_LEVELS_DESIGN.md §3, step T3; the owner, 2026-12-12: "the holding or castles should find
// the best spots. Or world generation should have that kind of layer"): the generator lays tiered hills (GEN_TIERS: benches flat,
// each face a rise of whole levels, steep but never a cliff) from a stream of its own; a castle's siting counts the steps the land
// rises to it (placeTiers), so a site with tiers beats a flat one of the same cover; a plan's fit counts its keep's ward over its
// ring, its walls on the land's steps and its wards' spread (CastlePlan#levels), and moves no tile's level; a road comes up to the
// keep with no step; a step under a stone wall is drawn as its revetment (TownWall.revets, TileSet.faceOf kind 4).
Kit.suite(({ok,info})=>{const t=T,TI=t.GEN_TIERS,P=t.GEN_RELIEF.per;
 try{
  t.TOWN_WALL.on=true;t.GATES.on=true;Kit.begin('soldier',1);Kit.clear();Kit.world();const m=t.WM,L=m.lab,W=m.w,K=m.kind;
  const tiers=L.tiers||[];info(tiers.length+' tiered hills on world 1 ('+W+' x '+m.h+')');
  // ---- the generator
  {const want=Math.round([...K].filter(k=>k!==t.T_WATER).length/TI.every);
   ok(TI.on&&tiers.length>=want*.6&&tiers.length<=want,'tiered hills are laid with the land, about one for every '+TI.every+' land tiles ('+tiers.length+', at most '+want+')')}
  // (a bench count's land: whole benches flat, each face rising over its share, never falling)
  {const bad=[];for(const sh of [.3,.6])for(let c=0;c<3;c+=.01){const v=t.labTier(c,sh),f=Math.floor(c);if(v<f-1e-9||v>f+1+1e-9||t.labTier(c+.01,sh)<v-1e-9)bad.push(sh+'@'+c.toFixed(2));if(c-f>=sh&&Math.abs(v-f-1)>1e-9)bad.push('not flat '+sh+'@'+c.toFixed(2))}
   ok(!bad.length,'a hill\'s land rises bench by bench: each face over its share, the rest of the bench flat (labTier)'+(bad.length?': '+bad.slice(0,4).join(', '):''))}
  {const bad=[];for(const q of tiers){const i=Math.floor(q.y)*W+Math.floor(q.x);if(K[i]===t.T_WATER)continue;
     if(Math.abs(L.TH[i]-q.n)>.6||L.TR[i]!==q.rise||q.rise<TI.rise[0]||q.rise>TI.rise[1]||q.n<TI.steps[0]||q.n>TI.steps[1])bad.push(Math.round(q.x)+','+Math.round(q.y)+' TH '+L.TH[i].toFixed(2)+' n '+q.n+' rise '+L.TR[i])}
   ok(!bad.length,'each stands '+TI.steps.join(' or ')+' benches high on its top, each bench '+TI.rise.join(' or ')+' levels'+(bad.length?': '+bad.slice(0,4).join('; '):''))}
  // (the land as drawn along each hill's long way: from its top to its foot it falls by its benches' rise in all, and flat runs hold most of it)
  {const hf=t.landHeight(m),bad=[];let flat=0,all=0;
   for(const q of tiers){const far=q.r*(1+TI.lean)*32,pr=[];let wet=false;for(let d=0;d<=far;d+=4){const x=q.x*32+q.ux*d,y=q.y*32+q.uy*d,i=Math.floor(y/32)*W+Math.floor(x/32);if(K[i]===t.T_WATER||m.river[i]&3)wet=true;pr.push(hf(x,y))}
    if(wet)continue;for(let k=1;k<pr.length;k++){all++;if(Math.abs(pr[k]-pr[k-1])<.04)flat++}}
   ok(all>0&&flat/all>=.45,'along a dry hill\'s long way its benches lie flat ('+(100*flat/Math.max(1,all)).toFixed(0)+'% of its steps of 4 lab px rise under .04 levels)')}
  {let n=0,c3=0;for(const q of tiers){const R=q.r*(1+TI.lean)+1;for(let y=Math.floor(q.y-R);y<=q.y+R;y++)for(let x=Math.floor(q.x-R);x<=q.x+R;x++){if(!m.has(x,y)||(x+.5-q.x)**2+(y+.5-q.y)**2>R*R)continue;const i=y*W+x;if(K[i]===t.T_WATER)continue;n++;if(m.slope[i]===3)c3++}}
   ok(n>0&&c3/n<.01,'its faces are steep ground, never a cliff: '+c3+' cliff tiles of '+n+' on them')}
  // (seeded only: the same stream lays the same hills; another lays others)
  {const run=s=>{const Q={M:L.M};return JSON.stringify(t.labTiers(Q,t.genRng(m.seedNum,'tiers',s),W,m.h,K,new Uint16Array(W*m.h).fill(99)))};
   const a=run(0),b=run(0),c=run(1);ok(a===b&&a!==c,'the hills come from a stream of their own: the same draw lays the same hills, another lays others')}
  // ---- siting (§3.2 rule 1), on a made land: flat, an even slope, and a hill stepped a level each two tiles
  {const N=40,mk=f=>{const E=new Uint8Array(N*N),Kd=new Uint8Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++)E[y*N+x]=f(x,y);return{w:N,h:N,elev:E,kind:Kd,has:(x,y)=>x>=0&&y>=0&&x<N&&y<N}},
     flat=mk(()=>100),even=mk((x,y)=>100+Math.round((N-y)*2)),step=mk((x,y)=>100+P*Math.min(3,Math.floor(Math.max(0,24-y)/2))),i=20*N+20,top=18*N+20;
   const a=t.placeTiers(flat,i),b=t.placeTiers(even,i),c=t.placeTiers(step,top);
   ok(a===0&&b===0&&c>=2&&c<=t.PLACE_TIERS.most,'a site\'s tiers: none on flat land ('+a+') nor an even slope ('+b+'), '+c+' where the land rises to it in steps (three at most)');
   const L1=[{kind:'castle',realm:'r',i:22*N+20}],mv=t.placeStrong(step,L1,()=>true);
   ok(mv.length===1&&t.placeTiers(step,L1[0].i)>0,'a castle by stepped ground moves onto it: a site with tiers beats a flat one of the same cover (to '+(L1[0].i%N)+','+Math.floor(L1[0].i/N)+', tiers '+t.placeTiers(step,L1[0].i)+')');
   const L2=[{kind:'castle',realm:'r',i}];ok(!t.placeStrong(flat,L2,()=>true).length,'on flat land with no cover it stays');
   // (a castle on a hill in every world (the owner, 2026-12-28: "Do we even have a castle above the hills? The one without moat?",
   // "Make them mixed varieties"; worldplace.js placeHill): on a land of two smooth hills a castle on the flat between them climbs
   // one; with another on a hill already it stays low; a kept one stays. Its measure is the plans' own (CastlePlan.LAND hill)
   const H=t.PLACE_HILL,LD=t.CASTLE_PLANS.land,cone=(x,y,a,b)=>Math.max(0,45-3*Math.sqrt((x-a)*(x-a)+(y-b)*(y-b))),hills=mk((x,y)=>100+Math.round(Math.max(cone(x,y,30,8),cone(x,y,8,30)))),
     at=18+20*N,cr=j=>t.placeCrest(hills,j,H.r),L3=[{kind:'castle',realm:'r',i:at}],m3=t.placeStrong(hills,L3,()=>true),
     L4=[{kind:'castle',realm:'r',i:30+8*N},{kind:'castle',realm:'r',i:at}],m4=t.placeStrong(hills,L4,()=>true),L5=[{kind:'castle',realm:'r',i:at,fixed:true}];
   ok(H.on&&H.rise===LD.rise[1]&&H.r===LD.r&&cr(at)<LD.rise[0],'a hill to the generator is a hill to the plans (rise '+H.rise+' over '+H.r+' tiles); the flat between the hills is none ('+cr(at).toFixed(1)+')');
   ok(m3.length===1&&cr(L3[0].i)>=H.rise,'with no castle on a hill, one climbs the hill near it (to '+(L3[0].i%N)+','+Math.floor(L3[0].i/N)+', '+cr(L3[0].i).toFixed(1)+' over the land round it)');
   ok(cr(L4[0].i)>=H.rise&&cr(L4[1].i)<H.rise,'with one on a hill already the other stays low ('+cr(L4[1].i).toFixed(1)+')');
   ok(!t.placeStrong(hills,L5,()=>true).length&&L5[0].i===at,'a castle kept by a hint stays')}
  // ---- the plans
  const plans=t.TOWNS.filter(z=>z.kind==='castle'||z.kind==='fort').map(z=>[z,t.CastlePlan.fit(z)]).filter(([,p])=>p);
  {const E=m.elev.slice(),lv=(m.lv||t.reliefOf(m)).slice();for(const [,p] of plans)p.levels();
   ok(E.every((v,i)=>v===m.elev[i])&&lv.every((v,i)=>v===(m.lv||lv)[i]),'no plan moves a tile\'s level ('+plans.length+' castles and forts)')}
  {const rows=[],low=[];const lvl=(x,y)=>{const q=t.tiles[y*t.MW+x];return q===t.T_WATER||q===t.T_FORD?NaN:(m.elev[y*t.MW+x]-64)/P},mean=b=>{let s=0,n=0;for(let y=b.y0;y<=b.y1;y++)for(let x=b.x0;x<=b.x1;x++){const l=lvl(x,y);if(l===l){s+=l;n++}}return s/n};
   const hill=b=>tiers.find(q=>q.x>=b.x0&&q.x<=b.x1+1&&q.y>=b.y0&&q.y<=b.y1+1);let on=0;
   for(const [z,p] of plans){const k=p.keep,kw=p.wards[0]||{x0:k.x,y0:k.y,x1:k.x+k.n-1,y1:k.y+k.n-1},d=mean(kw)-mean(p.box),h=hill(p.box);rows.push(z.name+' '+p.key+' '+p.levels()+' ('+d.toFixed(1)+(h?', on a tiered hill':'')+')');if(h){on++;if(d<0)low.push(z.name+' '+d.toFixed(1))}}
   info('levels by plan (what they take off its cost; its keep\'s ward over its ring\'s mean): '+rows.join(', '));
   ok(!low.length,'a keep\'s ward on a tiered hill stands at or over its ring\'s mean ('+on+' on one)'+(low.length?': '+low.join(', '):''))}
  // (a castle's roads come up to its gate with no step: the relief's ways smoothed into the land and eased as ramps (reliefOf, on
  // the map as it stands: its roads led to its gate at layout, after the generator's relief))
  {const lv=t.reliefOf(m),bad=[];let n=0;for(const [z] of plans)for(const r of m.roads.filter(r=>!r.est&&(r.a===z.name||r.b===z.name))){const Pp=r.path;
     for(let k=1;k<Pp.length;k++){const a=Pp[k-1],b=Pp[k];if(K[a]===t.T_WATER||K[b]===t.T_WATER||m.river[a]&3||m.river[b]&3)continue;n++;if(Math.abs(lv[a]-lv[b])>=1)bad.push(z.name+' '+r.kind+' '+(b%W)+','+Math.floor(b/W)+' '+Math.abs(lv[a]-lv[b]).toFixed(2)+' k'+K[a]+K[b])}}
   ok(n>0&&!bad.length,'a castle\'s roads climb to it as ramps, no step of a level ('+n+' steps of them)'+(bad.length?': '+bad.slice(0,5).join('; '):''))}
  // ---- the revetment
  {const RV=t.TownWall.revets(),stone=[],wood=[];
   for(const z of t.TOWNS){const r=t.TownWall.of(z);if(!r)continue;const w=r.plan.def.wallRow({k:'tower'}),on=r.plan.shut.every(v=>RV[v]);(w.mat==='stakes'||w.mat==='log'?wood:stone).push([z.name,on])}
   ok(stone.length&&stone.every(([,o])=>o)&&wood.every(([,o])=>!o),'a step under a stone curtain or ward\'s wall is a revetment ('+stone.length+' stone rings marked whole'+(wood.length?', '+wood.length+' timber':'')+')');
   const F=t.TILES.faceOf(0,4),PS=t.TILES.P,V=t.WORLD_TERRAIN.face.revet,px=(z,x)=>{const o=(z*PS+x)*3;return F[o]+F[o+1]+F[o+2]};let jd=0,n=0;
   for(let x=1;x<PS;x++)if((x)%V.block!==0){n++;if(px(V.course-1,x)<px(1,x))jd++}
   ok(n&&jd/n>.9,'it is laid in courses: each course\'s joint darker than its stone ('+jd+' of '+n+' columns)')}
 }catch(e){ok(false,'EXC '+e.message+' '+(e.stack||'').split('\n').slice(0,3).join(' | '))}
});
