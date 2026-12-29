'use strict';
// The mountains (doc/MOUNTAINS_DESIGN.md §2.1, step 1; worldgen.js GEN_MOUNT, genMassif, genMassifTidy): on Normal seeds 7 and 3 and
// a Rugged one, the massif stands on the ranges' own ground as a share of the land; it is rock (no road, ford or holding on it,
// none within GEN_MOUNT.clear of a holding or hamlet); every holding and camp reachable from every capital; a pass at least every 60
// tiles of each range (the generator's own check), and passes stand open through it; no walkable pocket it cut off; Rugged has more
// of it than Normal. With GEN_MOUNT.on false, no massif: the rock what cliffs alone make. It makes its own worlds.
// The rules (§2.3, §3 steps 2 and 4), on the world you play, by the generator's mark (worldgen.js genMountMark, bit 128 of m.high: the
// massif's rock; walkable range ground GEN_MOUNT.band levels under its line, the highland): the hills walked at x0.8 of open ground and the
// highland at x0.65 (map.js SLOPE: speedAt's ground, the router's, your band's), each ±0.05; a climber climbs a lone cliff, never the
// massif; a flyer (your winged mount, a winged beast on the wing) crosses it; no lair on it, each one reachable; a fight beside it has
// its rock solid to all but a flyer on the wing, and no one stands on it.
// The mark (§2.1 point 3, step 2; genMountMark, bit 128 of the map's high): on every massif tile and no lone cliff, the highland on
// the ranges' walkable land under the line, world/map.js massifAt and highlandAt reading it; none with the switch off. The painter
// (step 3; gfx/tileatlas.js taMount, worldterrain.js terrainProps): Normal 7 installed, its chunks with the most massif painted,
// nothing (tree, bush, stone, grass) stands on the massif.
window.RUN=()=>{const o=[],ok=(c,m)=>o.push((c?'PASS ':'FAIL ')+m),info=m=>o.push('INFO '+m),t=T,GM=t.GEN_MOUNT,was=GM.on;
const ev=s=>(0,eval)(s),wthr=t.Weather.speed,hc=window.heroClimbs;
try{
 // ======== the rules, on the world you play
 {Kit.begin('soldier',1);Kit.clear();Kit.world();const P=t.P,G=t.G,m=t.WM,W=m.w,H=m.h,N=W*H,K=m.kind,TL=t.TILE,mid=i=>[(i%W+.5)*TL,((i/W|0)+.5)*TL];
  const mas=i=>t.massifAt(i),hl=i=>t.highlandAt(i),walk4=i=>{const x=i%W,y=i/W|0;return [[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>x+a>=0&&y+b>=0&&x+a<W&&y+b<H&&t.walkTile((y+b)*W+x+a))};
  let nm=0,nh=0;for(let i=0;i<N;i++){if(mas(i))nm++;else if(hl(i))nh++}info('marked: the massif '+nm+' tiles, the highland '+nh);
  // ---- speeds: each tile's against open ground of its climate, the harmonic mean (the time a tile takes) over the hills (not the
  // highland's) and over the highland (but its roads and fords); your band's each tile's going up and down (east and west) alike
  {t.Weather.speed=()=>1;const race=P.race;P.race=null;const SM=t.SPEEDMUL,CM=t.CLIMMUL,CL=t.CLIMS,ref=i=>Math.max(.35,CM[CL[m.clim[i]]]);
   try{const hill=i=>K[i]===t.T_HILL&&!hl(i),high=i=>hl(i)&&K[i]!==t.T_ROAD&&K[i]!==t.T_FORD,
     map=i=>Math.max(.25,Math.max(.35,SM[K[i]]*CM[CL[m.clim[i]]])*t.slopeMulAt(i))/ref(i),way=i=>t.wayStep(t.T_OPEN,m.clim[i])/(t.wayStepAt(i)/t.slopeMulAt(i)),
     hero=i=>{const [x,y]=mid(i);if(t.RoadBand.at(x,y))return null;P.tx=x+40;P.ty=y;const a=t.heroGround(x,y);P.tx=x-40;const b=t.heroGround(x,y);P.tx=P.ty=null;return (a+b)/2/ref(i)},
     hm=(f,g)=>{let n=0,s=0;for(let i=0;i<N;i++){if(!f(i))continue;const v=g(i);if(v==null)continue;n++;s+=1/v}return n?n/s:NaN};
    t.travelMul();
    for(const [nm2,g] of [['the router’s steps (slopeMulAt)',map],['the ways’ (wayStep, the graph)',way]]){const a=hm(hill,g),b=hm(high,g);
     ok(Math.abs(a-.8)<=.05&&Math.abs(b-.65)<=.05,nm2+': the hills x'+a.toFixed(3)+' of open ground (0.8 ±0.05), the highland x'+b.toFixed(3)+' (0.65 ±0.05)')}
    // (the owner, 2026-12-22: "Make movement slow only when going up hills in incline but once it stabilizes then the speed should back
    // to normal": a walker's pace is by the drawn land's rise under him, map.js GRADE; the hills' and the highland's level ground at
    // open ground's pace, but the snow's on the heights. Were x0.8 and x0.65, the tile's slope class and the highland's factor)
    {const cold=i=>t.snowMulAt(i)<1,a=hm(i=>hill(i)&&!cold(i),hero),b=hm(i=>high(i)&&!cold(i),hero),c=hm(i=>high(i)&&cold(i),hero);
     ok(a>=.93&&a<=1.03&&b>=.93&&b<=1.03,'your band’s (heroGround): the hills x'+a.toFixed(3)+' of open ground, the highland x'+b.toFixed(3)+' below its snow (each 0.93 to 1.03: only their faces slow it)');
     if(c===c)ok(Math.abs(c-t.SLOPE.cold)<=.06,'the highland’s snow x'+c.toFixed(3)+' ('+t.SLOPE.cold+' ±0.06)');else info('no snow on the highland here')}}
   finally{t.Weather.speed=wthr;P.race=race}}
  // ---- a massif tile, a lone cliff, each beside walkable land; a row across the massif: walkable at both ends, 3-10 massif tiles between
  const M0=[...K.keys()].find(i=>mas(i)&&walk4(i)),C0=[...K.keys()].find(i=>K[i]===t.T_MOUNT&&!mas(i)&&walk4(i));
  let A=-1,B=-1;for(let y=4;y<H-4&&A<0;y+=3)for(let x=4;x<W-14&&A<0;x++){const i=y*W+x;if(!t.walkTile(i)||!mas(i+1))continue;let k=1;while(k<12&&mas(i+k))k++;if(k>=4&&k<=11&&t.walkTile(i+k)&&t.Router.reach({x:mid(i)[0],y:mid(i)[1]},{x:mid(i+k)[0],y:mid(i+k)[1]})){A=i;B=i+k}}
  info('a massif tile at '+(M0%W)+','+(M0/W|0)+', a lone cliff at '+(C0%W)+','+(C0/W|0)+'; across the massif from '+(A%W)+','+(A/W|0)+' to '+(B%W)+','+(B/W|0));
  ok(M0>=0&&C0>=0&&!t.rockOk(M0,false,true)&&t.rockOk(C0,false,true)&&t.rockOk(M0,true,false)&&!t.rockOk(M0,false,false),'a climber may cross a lone cliff, never the massif; a flyer any rock; no one else');
  // (the way from A to B: none on the massif but the flyer's, over it and shorter)
  const path=(climb,fly)=>{ev('WAY_CLIMB='+climb+';WAY_FLY='+fly);try{const [x0,y0]=mid(A),[x1,y1]=mid(B);return t.findPath(x0,y0,x1,y1,40)}finally{ev('WAY_CLIMB=false;WAY_FLY=false')}};
  {const p0=path(false,false),pc=path(true,false),pf=path(false,true),on=p=>p?p.filter(mas).length:-1;
   ok(A>=0&&p0&&pc&&pf&&on(p0)===0&&on(pc)===0&&on(pf)>0&&pf.length<p0.length,'the router: no way over the massif on foot ('+(p0&&p0.length)+' tiles) nor climbing ('+(pc&&pc.length)+'); flying, over it ('+(pf&&pf.length)+' tiles, '+on(pf)+' on it)');
   {const [x,y]=mid(M0),w=[M0-1,M0+1,M0-W,M0+W].find(j=>t.walkTile(j)),[wx,wy]=mid(w);ev('WAY_CLIMB=true');let p;try{p=t.findPath(wx,wy,x,y,8)}finally{ev('WAY_CLIMB=false')}
    ev('WAY_FLY=true');let q;try{q=t.findPath(wx,wy,x,y,8)}finally{ev('WAY_FLY=false')}ok(p===null&&q&&q.length>0,'a climber’s way never goes onto the massif; a flyer’s does')}}
  // (your band walking from A toward B: climbing, never on it; on a griffin, over it; the march's ground alike)
  const trip=n=>{const [x0,y0]=mid(A),[x1,y1]=mid(B);P.x=x0;P.y=y0;P.troops={};let on=0,best=1e9;for(let k=0;k<n;k++){t.heroWay(P,x1,y1,2);const i=Math.floor(P.y/TL)*W+Math.floor(P.x/TL);if(mas(i))on++;best=Math.min(best,Math.hypot(P.x-x1,P.y-y1))}return{on,best}};
  try{window.heroClimbs=()=>true;const c=trip(400),g0=t.MarchGround.over(P);window.heroClimbs=hc;P.gear.mount='m_griffin';const f=trip(400),g1=t.MarchGround.over(P);P.gear.mount=null;
   ok(c.on===0&&f.on>0&&f.best<4&&g0===1&&g1===2,'your band climbing never stands on the massif ('+c.on+' steps on it); on a griffin it flies over it ('+f.on+' steps on it, '+f.best.toFixed(1)+' px from the far side; the march’s ground '+g0+', '+g1+')')}
  finally{window.heroClimbs=hc;P.gear.mount=null}
  {const [x,y]=mid(M0),box=[{x:x-40,y:y-40},{x:x+40,y:y+40}],g=()=>new t.MarchGround(P,box).stand({x,y}),a=g();let s,f;
   window.heroClimbs=()=>true;try{s=g()}finally{window.heroClimbs=hc}P.gear.mount='m_griffin';try{f=g()}finally{P.gear.mount=null}
   ok(!a&&!s&&f,'the march’s ground: no man of yours stands on the massif, climbing or not; flying, he may')}
  // (a winged beast: on the wing it walks over the massif, wandering it keeps off)
  {const [x0,y0]=mid(A),[x1,y1]=mid(B),b=t.asMonster({id:'griffin',x:x0,y:y0,hx:x0,hy:y0,tx:x0,ty:y0,lv:1,n:1,t:9,a:0,cool:0,dir:1});
   const go=w=>{b.x=x0;b.y=y0;t.MapFlight.wing(b,w);let on=0;for(let k=0;k<200;k++){t.walk(b,x1-b.x,y1-b.y,2);if(mas(Math.floor(b.y/TL)*W+Math.floor(b.x/TL)))on++}return on};
   const fl=go(true),wd=go(false);ok(fl>0&&wd===0,'a griffin on the wing crosses the massif ('+fl+' steps on it); wandering it does not ('+wd+')')}
  // ---- lairs: the dragon's at the mountains' foot or on the highland (else a hill), never on rock, each reachable; a cave never in the massif
  {const home=t.TOWNS[0],L=[];for(let k=0;k<12;k++){t.W.monsters=t.W.monsters.filter(z=>z.id!=='dragon');const d=t.spawnMythic('dragon');if(d)L.push(d)}
   const tile=d=>Math.floor(d.y/TL)*W+Math.floor(d.x/TL),foot=L.filter(d=>t.mountFootAt(tile(d)%W,tile(d)/W|0)).length,bad=L.filter(d=>K[tile(d)]===t.T_MOUNT||!t.Router.reach(home,d));
   ok(L.length>=8&&!bad.length&&foot>=L.length/2,'the dragon’s lair: '+L.length+' made, '+foot+' at the mountains’ foot or on the highland, none on rock and each reachable from '+home.name+(bad.length?': not '+bad.map(d=>tile(d)%W+','+(tile(d)/W|0)).join(' '):''));
   t.W.monsters=t.W.monsters.filter(z=>z.id!=='dragon');
   ok(!t.Cave.ground(M0%W,M0/W|0)&&t.Cave.ground(C0%W,C0/W|0)&&!t.habitatAt(...mid(M0)).length&&!t.ENCAMP_GROUND.hills(M0%W,M0/W|0),'no cave in the massif (a lone cliff’s may), no beast’s habitat on it, no camp')}
  // ---- a fight beside the massif, on the map: its rock solid; a flyer on the wing passes over it, one come down on it steps off it
  {let at=-1;for(let i=0;i<N&&at<0;i++){if(!t.walkTile(i)||K[i]===t.T_ROAD)continue;const x=i%W,y=i/W|0;if(x<12||y<12||x>W-12||y>H-12)continue;let n=0,w=0;for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++){const j=(y+b)*W+x+a;if(mas(j))n++;if(K[j]===t.T_WATER)w++}if(n>=8&&n<=20&&!w&&t.Router.reach(t.TOWNS[0],{x:mid(i)[0],y:mid(i)[1]}))at=i}
   const [x,y]=mid(at);t.WORLD_BATTLE.on=true;Kit.goTo(x,y);P.troops={hum_foot:6,hum_bow:4};t.frame();
   const e=t.asParty({kind:'bandits',troops:['militia','militia','militia','archer'],x:P.x+50,y:P.y+10,cool:0,n:4});t.bandits.push(e);G.enc={kind:'party',ref:e,list:e.troops.slice(),allies:[],foes:[],mine:true};t.startBattle({enemies:G.enc.list,tournament:false});const b=t.B;
   for(let i=0;i<4000&&b.muster?.active;i++)t.updateBattle(.05);t.beginFight();t.setAuto(true,true);
   const T0=b.terrain,rocks=()=>T0?[...T0.kind.keys()].filter(c=>T0.kind[c]===t.TKIND.rock):[],onRock=()=>b.units.filter(u=>u.hp>0&&!u.aloft&&!u.left&&T0.kind[t.tIx(T0,u.x,u.y)]===t.TKIND.rock).length;let worst=T0?onRock():-1;
   for(let f=0;f<900&&t.B===b&&T0;f++){t.updateBattle(1/30);if(t.B===b)worst=Math.max(worst,onRock())}
   const rock=rocks();// (the ground's cells as it lies now: it is made again as the fight moves, fightground.js)
   info('a fight at '+(at%W)+','+(at/W|0)+': '+rock.length+' rock cells of '+(T0?T0.kind.length:0));
   ok(b.world&&rock.length>20&&T0.solid[rock[0]]===1&&worst===0,'a fight on the map beside the massif: its rock solid ('+rock.length+' cells), no one ever on it ('+worst+')');
   // (the hold, man by man: a flyer on the wing moved onto the rock stays; one on foot is held off; a flyer come down on it steps off)
   if(t.B===b&&rock.length){const u=b.units.find(z=>z.hp>0),c=rock[Math.floor(rock.length/2)],cx=t.routeX(T0,c),cy=t.routeY(T0,c),o=T0.routes.openNear(cx,cy),FL=ev('FLIGHTS');
    const hold=(air,fl)=>{const was=new Map([[u,[o[0],o[1]]]]);u.x=cx;u.y=cy;u.aloft=air;if(fl)FL.set(u,{ph:'ground',t:1});else FL.delete(u);t.terrainHold(was);const r=T0.kind[t.tIx(T0,u.x,u.y)]===t.TKIND.rock;u.aloft=false;FL.delete(u);u.x=o[0];u.y=o[1];return r};
    ok(o&&hold(true,true)&&!hold(false,false)&&!hold(false,true),'the hold: a flyer on the wing over the rock stays there; one on foot is held off it; a flyer come down on it steps off')}
   if(t.B===b){b.over=true;ev('B=null')}G.enc=null;t.WORLD_BATTLE.on=false;Kit.world()}}
 const gen=s=>{const S=t.genWorldSteps(s);let r;for(const st of S){const it=st.run();let v;while(!(v=it.next()).done);r=v.value}return r};
 // (a world's measures: its land, its rock, the massif (the generator's mask, m.lab.MS: 1 the massif), its tiles)
 const measure=r=>{const m=r.map,W=m.w,H=m.h,N=W*H,K=m.kind,MS=m.lab.MS;let land=0,rock=0,mass=0;const M=new Uint8Array(N);
  for(let i=0;i<N;i++){if(K[i]===t.T_WATER)continue;land++;if(K[i]!==t.T_MOUNT)continue;rock++;if(MS&&MS[i]===1){mass++;M[i]=1}}return{m,W,H,N,K,land,rock,mass,M}};
 const worlds=[['Normal 7',{preset:'normal',seed:'7'}],['Normal 3',{preset:'normal',seed:'3'}],['Rugged 7',{preset:'normal',seed:'7',mountains:'rugged'}]],R={};
 GM.on=true;for(const [k,s] of worlds)R[k]=gen(s);
 for(const [name] of worlds){const r=R[name],q=measure(r),{m,W,H,K,M}=q,Hd=r.holdings,ti=h=>h.ty*W+h.tx;
  info(name+': land '+q.land+', rock '+q.rock+', massif '+q.mass+' ('+(q.mass/q.land*100).toFixed(1)+'%), tries elev '+r.tries.elev+'; relaxed: '+(r.relaxed.join('; ')||'nothing'));
  ok(q.mass>=q.land*.015&&q.mass<=q.land*.09,name+': the massif holds '+(q.mass/q.land*100).toFixed(1)+'% of the land (1.5% to 9%)');
  ok(!r.relaxed.some(x=>/^elev/.test(x)),name+': every range has a pass at least every 60 tiles (the generator’s check passed, '+r.tries.elev+' tries)');
  ok(t.genPassCheck({map:m,work:{spines:m.lab.spines}})===null,name+': the pass check holds on the finished world');
  // (a pass: its spine's cross-section through it holds no rock)
  {let n=0,open=0;for(const s of m.lab.spines)for(const p of s.passes){n++;const P=s.pts,j=P.indexOf(p),a=P[Math.max(0,j-2)],b=P[Math.min(P.length-1,j+2)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,ux=-dy/l,uy=dx/l;let shut=false;
    for(let u=-s.w*.7;u<=s.w*.7&&!shut;u+=1){const x=Math.round(p[0]+ux*u),y=Math.round(p[1]+uy*u);shut=x>=0&&y>=0&&x<W&&y<H&&K[y*W+x]===t.T_MOUNT}if(!shut)open++}
   ok(n>0&&open===n,name+': each of the '+n+' passes stands open across its range ('+open+' open)')}
  {const bad=[];for(let i=0;i<q.N;i++)if(M[i]&&(K[i]===t.T_ROAD||K[i]===t.T_FORD))bad.push(i%W+','+((i/W)|0));for(const rd of m.roads||[])for(const v of (rd.gen?rd.gen.path:rd.path)||[])if(K[v]===t.T_MOUNT)bad.push(rd.a+'-'+rd.b);
   ok(!bad.length,name+': no road or ford on the rock'+(bad.length?': '+bad.slice(0,4).join(' '):''))}
  {const near=[];for(const h of Hd){let d=99;for(let b=-GM.clear;b<=GM.clear;b++)for(let a=-GM.clear;a<=GM.clear;a++){const x=h.tx+a,y=h.ty+b;if(x>=0&&y>=0&&x<W&&y<H&&M[y*W+x])d=Math.min(d,Math.max(Math.abs(a),Math.abs(b)))}if(d<=GM.clear)near.push(h.name+' '+d)}
   ok(!near.length,name+': no holding or hamlet within '+GM.clear+' tiles of the massif'+(near.length?': '+near.join(', '):''))}
  {const caps=Hd.filter(h=>h.realm&&h.kind==='city'),miss=[];for(const c of caps){const Rd=t.placeReach(m,ti(c),false);for(const p of [...Hd,...r.camps])if(!Rd[p.ty*W+p.tx])miss.push(c.name+'>'+(p.name||p.tx+','+p.ty))}
   ok(caps.length&&!miss.length,name+': every holding and camp reachable from every capital'+(miss.length?': '+miss.slice(0,4).join(', '):''))}
  // (no pocket: of the land the massif parts (rivers crossed), every part but the greatest under GEN_MOUNT.hole... none left at all)
  {const Rv=m.river,walk=i=>K[i]!==t.T_MOUNT&&(K[i]!==t.T_WATER||(Rv[i]&3)>0),A=t.genLabel(W,H,i=>walk(i)||M[i]===1),B=t.genLabel(W,H,walk),best=new Map(),cut=new Map();
   for(let i=0;i<q.N;i++){const b=B.L[i];if(b<0)continue;const a=A.L[i],c=best.get(a);if(c===undefined||B.size[b]>B.size[c])best.set(a,b)}
   for(let i=0;i<q.N;i++){const b=B.L[i];if(b<0||best.get(A.L[i])===b)continue;cut.set(b,B.size[b])}
   ok(!cut.size,name+': no walkable pocket cut off by the massif'+(cut.size?': '+[...cut.values()].slice(0,6).join(', ')+' tiles':''))}
  // (the mark: bit 128 on the massif (the mask's 1 on rock), on no lone cliff; the highland on walkable land of the ranges' ground
  //  (the lab's RM over GEN_MOUNT.rm); the helpers as the bit)
  {const Hi=m.high,RM=m.lab.RM;let mb=0,lone=0,hl=0,off=0,odd=0;for(let i=0;i<q.N;i++){const b=(Hi[i]&128)>0;if(M[i]){if(b)mb++}else if(K[i]===t.T_MOUNT){if(b)lone++}
    else if(b){hl++;if(K[i]===t.T_WATER||!(RM[i]>GM.rm))off++}if(t.massifAt(i,m)!==(M[i]===1)||t.highlandAt(i,m)!==(b&&K[i]!==t.T_MOUNT))odd++}
   info(name+': the highland '+hl+' tiles ('+(hl/q.land*100).toFixed(1)+'% of the land)');
   ok(mb===q.mass&&!lone,name+': the mark on every massif tile ('+mb+' of '+q.mass+') and on no lone cliff ('+lone+')');
   ok(hl>0&&!off,name+': the highland marked on the ranges’ walkable land only ('+hl+' tiles, '+off+' off it)');
   ok(!odd,name+': massifAt and highlandAt read the mark ('+odd+' tiles otherwise)')}}
 {const n=measure(R['Normal 7']).mass,g=measure(R['Rugged 7']).mass;ok(g>n,'Rugged makes more massif than Normal ('+g+' to '+n+' tiles)')}
 // ---- the switch: off, no massif (the rock cliffs alone make, under 1.5% of the land) and the generator as it was
 GM.on=false;{const r=gen({preset:'normal',seed:'7'}),q=measure(r),a=measure(R['Normal 7']);
  ok(q.rock<q.land*.015&&q.rock<a.rock/2,'GEN_MOUNT.on false: no massif ('+q.rock+' rock tiles, '+(q.rock/q.land*100).toFixed(1)+'% of the land; on: '+a.rock+')')
  {let n=0;for(let i=0;i<q.N;i++)if(r.map.high[i]&128)n++;ok(!n,'GEN_MOUNT.on false: no tile marked massif or highland ('+n+')')}}
 // ---- the painter: Normal 7 installed, its two chunks with the most massif painted; nothing stands on the massif, the highland's
 //  nature thinner but there
 GM.on=true;{const raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;
  try{t.forgeInstall(t.genWorld({preset:'normal',seed:'7'}));t.startGame('soldier',t.BGS.soldier);t.G.quietEvents=true;
   const WA=t.WorldArt,MW=t.MW,cs=[];for(let cy=0;cy<WA.rows;cy++)for(let cx=0;cx<WA.cols;cx++){const [X,Y,w,h]=WA.rect(cx,cy);let n=0;
    for(let ty=Y>>4;ty<(Y+h)>>4;ty++)for(let tx=X>>4;tx<(X+w)>>4;tx++)if(t.massifAt(ty*MW+tx))n++;if(n)cs.push([n,X,Y,w,h])}
   cs.sort((a,b)=>b[0]-a[0]);let all=0,on=0,hl=0;const kinds={};
   for(const [n,X,Y,w,h] of cs.slice(0,2)){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const rec={fine:2};t.runGen(t.paintSteps(WA.ensure(),X,Y,w,h,cv.getContext('2d'),0,0,rec));
    for(const p of rec.props){const i=(Math.floor(p.y)>>4)*MW+(Math.floor(p.x)>>4);all++;if(t.massifAt(i)){on++;kinds[p.kind]=(kinds[p.kind]||0)+1}else if(t.highlandAt(i))hl++}}
   ok(cs.length>=2&&all>0&&!on,'painted, the '+Math.min(2,cs.length)+' chunks with the most massif ('+cs.slice(0,2).map(c=>c[0]).join(', ')+' tiles) have nothing on it ('+on+' of '+all+' things'+(on?': '+JSON.stringify(kinds):'')+')');
   ok(hl>0,'the highland in them keeps its nature ('+hl+' things)')}
  finally{window.requestAnimationFrame=raf}}
}catch(e){o.push('EXC '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' | '))}
t.Weather.speed=wthr;window.heroClimbs=hc;GM.on=was;const d=document.createElement('pre');d.id='OUT';d.textContent=o.join('\n');document.body.appendChild(d)};
