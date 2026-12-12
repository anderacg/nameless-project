'use strict';
// A castle on heights (doc/CASTLE_LINES_LEVELS_DESIGN.md §3, step T3; the owner, 2026-12-12: "the holding or castles should find
// the best spots. Or world generation should have that kind of layer"): the generator lays tiered hills (GEN_TIERS: benches flat,
// each face a rise of whole levels, steep but never a cliff) from a stream of its own; a castle's siting counts the steps the land
// rises to it (placeTiers), so a site with tiers beats a flat one of the same cover; a plan's fit counts its keep's ward over its
// ring, its walls on the land's steps and its wards' spread (CastlePlan#levels), and moves no tile's level; a road comes up to the
// keep with no step; a step under a stone wall is drawn as its revetment (TownWall.revets, TileSet.faceOf kind 4). Step T4: the
// walked town stands on the land (SCENE_LIFT, MapLayout#liftAt), no way on foot up a step but by a street (sceneEdge), its stairs
// meeting their walk on it.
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
   const L2=[{kind:'castle',realm:'r',i}];ok(!t.placeStrong(flat,L2,()=>true).length,'on flat land with no cover it stays')}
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
  // ---- the walked town on the land's heights (§3.3, step T4: SCENE_LIFT; scene/maplayout.js MapLayout#liftAt)
  {const G=t.G,TL=t.TILE,X=t.SCENE_LIFT,walk=z=>{G.mode='world';G.modal=false;t.hidePanel();G.lastTown=null;t.P.x=z.x;t.P.y=z.y;t.enterTown(z);t.enterScene(z);t.sceneCv(G.scene);return G.scene},
     z=t.townBy('Karn Hold'),S=walk(z),L=S.lay,g=L.gate,gz=L.liftAt((g.x+g.w/2)*TL,(g.y+g.h/2)*TL);let lo=1e9,hi=-1e9;
   for(const [x,y] of S.walk){const v=L.liftOf(x,y);lo=Math.min(lo,v);hi=Math.max(hi,v)}
   ok(X.on&&L.lifts&&Math.abs(gz)<.5&&hi-lo>=2*X.px,'Karn Hold is walked on its land: its gate at 0, its streets and yards from '+(lo/X.px).toFixed(1)+' to '+(hi/X.px).toFixed(1)+' levels over it ('+X.px+' px a level)');
   ok(S.cv.height===S.H*TL+S.cvTop&&S.cvTop>=Math.ceil(hi),'its ground is drawn up by its heights: '+S.cvTop+' px more canvas over its top');
   // (a step: no way on foot but street to street; a ramp's every walk tile and stair still reached from the gate)
   const W=S.W,O=(x,y)=>t.sceneOpen(S,x,y),way=(x,y)=>{const v=t.sceneAt(S,x,y);return v===t.S_PATH||v===t.S_PIER};let cut=null,ramp=null;
   for(let y=0;y<S.H;y++)for(let x=0;x+1<W;x++)for(const [bx,by] of [[x+1,y],[x,y+1]]){if(!O(x,y)||!O(bx,by)||Math.abs(L.liftOf(x,y)-L.liftOf(bx,by))<=X.climb)continue;
     if(way(x,y)&&way(bx,by))ramp=ramp||[x,y,bx,by];else if(!way(x,y)||!way(bx,by))cut=cut||[x,y,bx,by]}
   ok(cut&&!t.sceneEdge(S,...cut),'a step of the land over '+X.climb+' px between two tiles\' middles is no way on foot ('+(cut?cut.join(','):'none')+')');
   ok(!ramp||t.sceneEdge(S,...ramp),'from street to street it is the road\'s ramp'+(ramp?' ('+ramp.join(',')+')':' (none so steep here)'));
   const a=S.start,fx=Math.floor(a.x/TL),fy=Math.floor((a.y-1)/TL),far=S.walk.filter(([x,y])=>!t.scenePath(S,fx,fy,x,y)),st=S.walls?S.walls.stairs:[],lost=st.filter(c=>!t.scenePath(S,fx,fy,Math.floor(c.foot.x/TL),Math.floor((c.foot.y-1)/TL)));
   ok(far.length<=S.walk.length*.05&&!lost.length,'from its gate you reach '+(S.walk.length-far.length)+' of its '+S.walk.length+' walk tiles and all '+st.length+' stairs up its walls');
   // (you walk up it: your height runs from ward to ward, never a jump)
   const top=S.walk.filter(([x,y])=>t.scenePath(S,fx,fy,x,y)).sort((u,v)=>L.liftOf(v[0],v[1])-L.liftOf(u[0],u[1]))[0],p=S.p;p.x=a.x;p.y=a.y;p.path=t.scenePath(S,fx,fy,top[0],top[1]);p.goal=null;
   let jump=0,was=t.sceneLift(S,p.x,p.y),n=0;const z0=was;for(;n<1200&&p.path&&p.path.length&&G.scene===S;n++){t.updateScene(1/30);const v=t.sceneLift(S,p.x,p.y);jump=Math.max(jump,Math.abs(v-was));was=v}
   ok(G.scene===S&&(!p.path||!p.path.length)&&was-z0>=X.px&&jump<2,'walking from its gate to its highest yard you go up '+((was-z0)/X.px).toFixed(1)+' levels, at most '+jump.toFixed(2)+' px a frame');
   t.exitScene();
   // (its walls ride the land: every walled holding's stairs up by its walk's lift at their head, so they meet it, their feet on the land)
   {let n=0,off=0,bad=[];for(const q of t.TOWNS.filter(q=>t.wallOf(q)>0)){const S2=walk(q),W2=S2.walls;if(W2&&S2.lay.lifts)for(const c of W2.stairs){n++;off=Math.max(off,Math.abs(c.lf-S2.lay.liftAt((c.xa+c.xb)/2,c.key)));if(Math.abs(W2.pos(c.b,c.s).z-c.z-c.lf)>=1)bad.push(q.name)}t.exitScene()}
    ok(n&&!bad.length&&off<=X.px,'on the heights a stair meets its walk, its foot on the land under it ('+n+' stairs, '+off.toFixed(1)+' px off at most)'+(bad.length?': '+bad.join(', '):''))}
   // (flat ground, or heights off: drawn as before)
   const flat=t.TOWNS.find(q=>q.kind!=='castle'&&t.townBy(q.name)&&(()=>{try{const S2=walk(q),f=!S2.lay||!S2.lay.lifts;t.exitScene();return f}catch(e){return false}})());
   if(flat){const S2=walk(flat);ok(S2.cvTop===0&&t.sceneLift(S2,40,40)===0,flat.name+' on flat ground: its ground drawn as it was');t.exitScene()}else info('no holding on flat ground in this world');
   const fresh=()=>{L.lifts=undefined;L.tileLift=null};X.on=false;fresh();try{const S3=walk(z);ok(S3.cvTop===0&&!t.sceneLift(S3,S3.p.x,S3.p.y),'with heights off Karn Hold is walked flat');t.exitScene()}finally{X.on=true;fresh()}}
 }catch(e){ok(false,'EXC '+e.message+' '+(e.stack||'').split('\n').slice(0,3).join(' | '))}
});
