'use strict';
/* ---------- PX engine: a holding's defences (its walls, towers and gates) ----------
   The game cuts a holding's ring into pieces and gives each a type (prototype data/defences.js DEFENCES, world/defences.js
   Defences), and draws each as a small model (prototype gfx/scenedraw.js DefenceArt). What a type's shape is, and how each
   culture builds it, is here, as the buildings' plans and styles are in buildmodels.js and build-*.js:
   - PX.DEFENCE.towers[look](c, box, parts, decals), PX.DEFENCE.gates[look](c, box): a tower's and a gate's recipes, by their
     rows' look: each fills its model's parts. c: {T (a tile, px), row, wall: the row of the wall it stands in, z: its height
     (px), out: a tower's reach out of the wall, door: it has a door toward you at its walk's height (the game draws it; its slit goes under it), mat, walk: its own material and its wall's walk's, gw: a gate's width (px), deck: the walk's height of a wide wall its gate
     stands in (px; a timber gate's planks across from tower to tower at it, 2026-12-06: its beam alone read as a gap), ban:
     a tower with the holder's banner, look: its culture's materials (PX.MODEL_LOOK), crown(box, name, x0, x1, y0, y1, z): a
     parapet of its wall's, cut: its two front corners cut at 45 deg this many px along each side (none: square), ways: {E, W:
     [y0, y1]} the band of its wall's walk that comes into it from that side (the wall under its cut corner, as high as the walk:
     wallBand)}; box(name, x0, x1, y0, y1, z0, z1, more): a box of the model, px about its tile's corner (more.cut: its two front
     corners cut so (cutPts), a prism); box.prism(name, pts, z0, z1, more): a prism on that plan ([[x, y], ...]).
     Cut front corners (the owner, 2026-12-08: "Can you improve the door frame of wooden or other types of tower to have a door at
     east and south like the octa one? I mean all tower should have door in many variants. And the door should have the same size
     as well"; asked how to show a door east or west, "Cut front corners"): every square tower's south-east and south-west corners
     cut at 45 deg, its parapet, merlons, gallery and floor along the cut (cpara, chamfer), a pyramid roof over it as before; a
     round one's drum as it is. The game paints a door on a cut face where a walk comes in (prototype gfx/scenedraw.js
     DefenceArt.doorsOf). PX.DEFENCE.body: where a look's doors go, its head (px over the door's frame to its top: a gallery's
     floor, a lower tier, a roof's eaves) and inset (px in from its sides: the Horde's lookout, a log hut on the wall under its
     deck, 2026-12-08).
     The cultures' own (the owner's sheet, 2026-12-05): roofed, a square tower under a pointed roof (the League's, teal); round,
     a drum, its top a paved floor in a ring parapet, merlons standing on it (Karn's; model.js crownRing); spire, a slender round one under a tall leaf cone (the elves'); legs, a
     deck on four posts under a hide roof (the Horde's lookout). By a tower's place (2026-12-06): hoard, a timber tower with a
     jettied gallery under its roof (a palisade's corner); log, the same with its gallery flush (gallery: the owner, 2026-12-07,
     "Can you fix other tower and walls, battlement to have the same quality as stone one?": a box of logs under a roof read as
     a flat roof; now a gallery of boards on posts round a dark inside, a rail at its foot, the roof over it); tiers, a great tower in two tiers, the upper set back (the plain great
     tower). A square one as deep as it is wide (dv 2: the plan's depth is drawn at half its px, DefenceArt.raw), its foot on its
     wall's (the owner, 2026-12-06: "fix any tower that not reach the ground"). A square top's parapet and a gatehouse's are as thick as their wall's (its row's thick, c.gap: the parapet's top between merlons that many tones deeper; the owner, 2026-12-06:
     "Redesign the buildings and structures to be more detailed and like the reference": a battlement of blocks read from the
     map's height), a drum's merlons bigger with it; the game draws them at the fine grain (model.js PX.MODEL_GRAIN).
   - A wall's walk of boards (the material 'boards', a top: planks across, their seams and butt joints; model.js), a palisade's.
   - PX.DEFENCE.debris(c, box): what a stretch brought down leaves on its tile, a low heap of the wall's own stones or stakes
     (c: {T, z: the wall's height, v: which of its heaps}).
   - PX.registerDefenceStyle(culture, rows): a culture's own look, {wall, tower, gate: {a type: what it changes of the type's
     row}}; kept in PX.DEFENCE.styles. What it says of a type is laid over the type's row (Defences.styled), so a culture's style
     is the rows it changes; none: the plain one.
   Loaded after the cultures' style files and before model.js (its materials are theirs, or given to PX.MODEL_EXTRA here) ---------- */
(function(PX){
  // (a roofed tower's roof: its row's form and rise, in its own material, else its culture's)
  const roof=c=>({form:c.row.roof[0],rise:c.row.roof[1],mat:c.row.roof[2]||c.look.roof||'thatch'});
  // (a square top's parapet round its four edges, a to b each way at h, as thick as its wall's)
  // (an arrow slit's height on its face: under its walk's door where it has one)
  const slit=(c,k)=>Math.round((c.door?c.wall.z:c.z)*k);
  /* (a timber tower's gallery: its body of logs, over it a floor of boards jutting jut px each way, a post at each corner. Roofed
     (its row's roof): a rail round it, a post at the middle of its front too, the dark of its inside between them, its roof on top;
     else open, as the owner's board of an oak tower: a deck of boards in its wall's parapet (of stakes), its posts over it) */
  const gallery=(c,box,parts,decals,jut)=>{const T=c.T,g=c.out,z=c.z,at=[T/2,T],w=T+2*g,G=w+2*jut,a=(T-G)/2,b=a+G,k=c.cut|0,kf=grow(k,jut),pl={wall:'plank',topMat:c.walk},lg={wall:c.mat,topMat:'logend'},rf=!!c.row.roof;
    box('tb',-g,T+g,-g,T+g,0,z-9,{wall:c.mat,topMat:c.mat,cut:k});box('tf',a,b,a,b,z-9,z-7,{...pl,cut:kf});wallBand(c,box);if(!c.ban)decals.push({wall:front('tb',c),kind:'Slit',at:.5,z:Math.round((z-9)*.5)});
    // (its posts: at its back corners, and at its front's two corners or, cut, at each end of each cut)
    const posts=k?[[a,a],[b-2,a],[a+kf,b-2],[b-kf-2,b-2],[a,b-kf-2],[b-2,b-kf-2]]:[[a,a],[b-2,a],[a,b-2],[b-2,b-2]];
    if(!rf){cpara(c,box,'tm',a,b,z-7,kf);const cr=c.wall.crown||[2,3,2],h=z-7+(c.wall.para||2)+cr[1]+2;for(const [x,y] of posts)box('tp',x,x+2,y,y+2,z-7,h,lg);return}
    box('tc',2-g,T+g-2,2-g,T+g-2,z-8,z-2,{wall:'dark',topMat:'dark',cut:grow(k,-2)});
    box('tr',a+kf,b-kf,b-1,b,z-7,z-5,pl);box('tr',a,b,a,a+1,z-7,z-5,pl);box('tr',a,a+1,a+1,b-1-kf,z-7,z-5,pl);box('tr',b-1,b,a+1,b-1-kf,z-7,z-5,pl);if(k)chamfer(box,'tr',a,b,kf,1,z-7,z-5,pl);
    for(const [x,y] of posts)box('tp',x,x+2,y,y+2,z-7,z-2,lg);box('tp',T/2-1,T/2+1,b-2,b,z-7,z-2,lg);
    parts.push({k:'tower',name:'t',c:at,w:G+2,dv:2,z:[z-2,z],wall:'plank',roof:roof(c)})};
  // (a cut square's outline (x0..x1 by y0..y1, its south corners cut k px): faces 0 N, 1 E, 2 south-east, 3 S, 4 south-west, 5 W)
  const cutPts=(x0,x1,y0,y1,k)=>[[x0,y0],[x1,y0],[x1,y1-k],[x1-k,y1],[x0+k,y1],[x0,y1-k]];
  // (its cut grown d px out each way (in: d < 0), its faces moved out along their own normals)
  const grow=(k,d)=>k>0?Math.max(1,Math.round(k+d*(2-Math.SQRT2))):0;
  /* (a band p px thick along both cut corners of a..b, in from its outer edge, z0 to z1; t0..t1 its share along the cut (a
     merlon's)) */
  const chamfer=(box,n,a,b,k,p,z0,z1,more,t0=0,t1=1)=>{const q=p*(Math.SQRT2-1),L=(A,B,t)=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t];
    for(const s of [1,-1]){const P=[[b-k,b],[b,b-k],[b-p,b-k-q],[b-k-q,b-p]].map(([x,y])=>[s>0?x:a+b-x,y]);box.prism(n,[L(P[0],P[1],t0),L(P[0],P[1],t1),L(P[3],P[2],t1),L(P[3],P[2],t0)],z0,z1,more)}};
  /* (a cut square top's parapet: its straight edges as para's, along each cut a parapet as thick, a merlon on its middle a block
     square to the map (as a wall's aslant, prototype gfx/scenedraw.js DefenceArt.aslant: one along it read as a slab)) */
  const cpara=(c,box,n,a,b,h,k)=>{if(!k)return para(c,box,n,a,b,h);const w=c.wall,p=w.thick||2,ph=w.para||2,mh=(w.crown||[2,3,2])[1],cm=w.crownMat?{wall:w.crownMat,topMat:w.crownMat}:{};
    c.crown(box,n,a,b,a,a+p,h);c.crown(box,n,a+k,b-k,b-p,b,h);c.crown(box,n,a,a+p,a+p,b-k,h);c.crown(box,n,b-p,b,a+p,b-k,h);
    chamfer(box,n,a,b,k,p,h,h+ph,{topShade:c.gap|0,...cm});const m=b-k/2-p*.35;for(const x of [m,a+b-m])box(n,x-p/2-.5,x+p/2+.5,m-1,m+1,h+ph,h+ph+mh,cm)};
  /* (the walk that comes into a cut tower from its east or west (c.ways): its wall's band under the cut corner, as high as its
     walk, from the tower's middle out (inside it but where the cut is): the wall stands before the cut face's foot there, its
     walk runs up to it, as on the octa's) */
  const wallBand=(c,box)=>{const T=c.T,g=c.out;for(const [s,y] of Object.entries(c.ways||{}))box('tw',s==='E'?T/2:-g,s==='E'?T+g:T/2,Math.max(y[0],T/2),y[1],0,c.wall.z)};
  // (the front's face of a cut box: its slit's)
  const front=(n,c)=>n+(c.cut?'.3':'.S');
  // (a gate's horns over its middle, a Horde's: their material's)
  const horns=(c,box,y)=>{const h={wall:c.row.horns,topMat:c.row.horns},mx=c.gw/2;box('gh',mx-2,mx+2,y-2,y+1,c.z,c.z+3,h);for(const s of [-1,1]){box('gh',mx+s*4-1,mx+s*4+1,y-2,y,c.z,c.z+2,h);box('gh',mx+s*6-1,mx+s*6+1,y-2,y,c.z+1,c.z+5,h)}};
  const para=(c,box,n,a,b,h)=>{const p=c.wall.thick||2;c.crown(box,n,a,b,a,a+p,h);c.crown(box,n,a,b,b-p,b,h);c.crown(box,n,a,a+p,a+p,b-p,h);c.crown(box,n,b-p,b,a+p,b-p,h)};
  const towers={
    log(c,box,parts,decals){gallery(c,box,parts,decals,0)},
    // (cut: its body a prism to its eaves, the roof on a px of the square over it)
    roofed(c,box,parts,decals){const k=c.cut|0;if(k){box('t',-c.out,c.T+c.out,-c.out,c.T+c.out,0,c.z-1,{wall:c.mat,cut:k});wallBand(c,box)}
      parts.push({k:'tower',name:k?'tq':'t',c:[c.T/2,c.T],w:c.T+2*c.out,dv:2,z:[k?c.z-1:0,c.z],wall:c.mat,roof:roof(c)});if(!c.ban)decals.push({wall:front('t',c),kind:'Slit',at:.5,z:slit(c,.6)})},
    round(c,box,parts){const w=c.wall,cr=w.crown||[5,3,3];parts.push({k:'tower',round:true,name:'t',c:[c.T/2,c.T],r:c.T/2+c.out,dv:2,z:[0,c.z],wall:c.mat,
      roof:{form:'crown',ph:w.para||2,t:w.thick||2,ml:cr[0],mh:cr[1],gap:cr[2],ts:c.gap|0,mat:c.walk}});wallBand(c,box)},
    spire(c,box,parts){const T=c.T,r=T/2+c.out,at=[T/2,T];parts.push({k:'tower',round:true,name:'t',c:at,r,dv:2,z:[0,c.z],wall:c.mat,roof:Object.assign(roof(c),{leaf:c.row.roof[2]==='leaf',o:2})});
      if(c.row.lamp)parts.push({k:'tower',round:true,name:'tl',c:at,r:r+.6,dv:2,z:[c.z-5,c.z-2],wall:'glow'});wallBand(c,box)},
    /* (cut: its front posts at each end of each cut, and a hut of logs on its wall under its deck (body.legs.inset px in from
       its posts), its doors in it) */
    legs(c,box,parts){const T=c.T,g=c.out,z=c.z,k=c.cut|0,m={wall:c.mat,topMat:c.mat},d=body.legs.inset,ps=k?[[-g,-g],[T+g-3,-g],[-g+k,T+g-3],[T+g-k-3,T+g-3],[-g,T+g-k-3],[T+g-3,T+g-k-3]]:[[-g,-g],[T+g-3,-g],[-g,T+g-3],[T+g-3,T+g-3]];
      for(const [x,y] of ps)box('tp',x,x+3,y,y+3,0,z-7,m);if(k)box('th',-g+d,T+g-d,-g+d,T+g-d,c.wall.z,z-8,{...m,cut:grow(k,-d)});
      box('td',-g-1,T+g+1,-g-1,T+g+1,z-8,z-6,{wall:'plank',topMat:'plank',cut:grow(k,1)});parts.push({k:'tower',name:'t',c:[T/2,T],w:T+g,dv:2,z:[z-6,z],wall:c.look.felt||'hide',roof:roof(c)})},
    hoard(c,box,parts,decals){gallery(c,box,parts,decals,2)},
    tiers(c,box,parts,decals){const T=c.T,g=c.out,z=c.z,z1=z-11,i=(c.wall.thick||2)+2,k=c.cut|0,ku=grow(k,-i);
      box('t',-g,T+g,-g,T+g,0,z1,{cut:k});cpara(c,box,'tm',-g,T+g,z1,k);box('tu',-g+i,T+g-i,-g+i,T+g-i,z1,z,{cut:ku});cpara(c,box,'tn',-g+i,T+g-i,z,ku);wallBand(c,box);
      if(!c.ban)decals.push({wall:front('t',c),kind:'Slit',at:.5,z:c.door?slit(c,.5):Math.round(z1*.55)},{wall:front('tu',c),kind:'Slit',at:.5,z:z1+5})},
    square(c,box,parts,decals){const T=c.T,g=c.out,z=c.z,k=c.cut|0;box('t',-g,T+g,-g,T+g,0,z,{...(c.row.mat&&{wall:c.mat}),cut:k});cpara(c,box,'tm',-g,T+g,z,k);wallBand(c,box);
      if(!c.ban)decals.push({wall:front('t',c),kind:'Slit',at:.5,z:slit(c,.5)})}
  };
  /* (where each look's doors go: head, px from the top of its door's frame to its own top at least (a gallery's floor, a lower
     tier, a roof's eaves; none: its parapet's foot); inset, its door's face px in from its sides (the Horde's hut under its deck);
     round, its door on its drum) */
  const body={log:{head:9},hoard:{head:9},legs:{head:8,inset:2},tiers:{head:11},roofed:{head:1},round:{round:true},spire:{round:true},square:{}};
  const gates={
    posts(c,box){const T=c.T,m={wall:c.row.mat,topMat:c.row.mat};for(const x of [-3,c.gw-1])box('g',x,x+4,T-4,T+2,0,c.z,m);box('g',-3,c.gw+3,T-3,T+1,c.z-4,c.z,m);if(c.deck)box('gd',-3,c.gw+3,0,T-3,c.deck-2,c.deck,{wall:'plank',topMat:'plank'});
      if(c.row.horns)horns(c,box,T+1)},
    house(c,box){const T=c.T,p=c.wall.thick||2;box('g',-3,c.gw+3,-3,T+2,0,c.z);c.crown(box,'gm',-3,c.gw+3,-3,p-3,c.z);c.crown(box,'gm',-3,c.gw+3,T+2-p,T+2,c.z);if(c.row.horns)horns(c,box,T+2)}
  };
  // (a breach's heap: lumps of the wall's own material, the tallest a third of the wall; [x0, x1, y0, y1, its share of that])
  const HEAP=[[1,6,2,7,1],[5,11,6,12,.6],[9,15,3,8,.8],[2,7,9,14,.5],[8,13,10,15,.9],[12,16,7,11,.35],[0,4,6,10,.3]];
  const debris=(c,box)=>{const h=Math.max(2,Math.round(c.z*.3)),n=HEAP.length;HEAP.forEach((q,i)=>box('db',q[0],q[1],q[2],q[3],0,Math.max(1,Math.round(h*HEAP[(i+2*c.v)%n][4]))))};
  PX.DEFENCE={styles:{},towers,gates,roof,debris,body,cutPts,grow};
  // (a walk's boards: a plank's colours (model.js), a top's texture of its own)
  PX.MODEL_EXTRA.materials.boards=PX.ramp?PX.ramp('#8f6c49'):['#ad8a5c','#8f6c49','#6c5040','#52403a'];
  PX.registerDefenceStyle=(name,rows)=>{if(PX.DEFENCE.styles[name])throw new Error('the defences of '+name+' are registered already');PX.DEFENCE.styles[name]=rows;return rows};
  // ---- the cultures (the owner's sheet of the five cultures' holdings, 2026-12-05; the Horde's roofs steeper, 2026-12-07: a low
  // pyramid as wide as its tower read from above as a flat square)
  const white={mat:'leagueStone'},pale={mat:'sylvanStone',crown:[3,6,5],thick:3},dark={crown:[11,4,5]},stakes={mat:'stakes',top:'boards',crownMat:'log',crown:[3,6,0,2],para:4,thick:3,kerb:2,rail:[2,3,4],slit:0,bind:[.3,.72]};
  PX.registerDefenceStyle('vale',{});
  PX.registerDefenceStyle('league',{wall:{stone:white,great:white},tower:{square:{look:'roofed',roof:['pyramid',9,'leagueTeal']},great:{look:'roofed',roof:['pyramid',17,'leagueTeal']},
    gatetower:{look:'roofed',roof:['pyramid',11,'leagueTeal']},corner:{look:'roofed',up:4,roof:['pyramid',13,'leagueTeal']},mid:{look:'roofed',roof:['pyramid',6,'leagueTeal']}}});
  PX.registerDefenceStyle('karn',{wall:{stone:dark,great:dark},tower:{square:{look:'round'},great:{look:'round'},gatetower:{look:'round'},corner:{out:7,up:1},mid:{look:'round',out:3}}});
  PX.registerDefenceStyle('sylvan',{wall:{stone:pale,great:pale},tower:{square:{look:'spire',out:2,roof:['cone',12,'leaf']},great:{look:'spire',out:5,up:12,roof:['cone',22,'leaf'],lamp:'150,230,244'},
    gatetower:{look:'spire',out:3,roof:['cone',15,'leaf']},corner:{look:'spire',out:4,up:4,roof:['cone',18,'leaf']},mid:{look:'spire',out:1,up:-2,roof:['cone',9,'leaf']}}});
  PX.registerDefenceStyle('ashgor',{wall:{stone:stakes,great:stakes},tower:{square:{look:'log',mat:'log',roof:['pyramid',16]},great:{look:'legs',mat:'log',up:10,roof:['pyramid',16]},
      gatetower:{look:'log',mat:'log',roof:['pyramid',18]},corner:{look:'legs',mat:'log',up:6,roof:['pyramid',14]},mid:{look:'log',mat:'log',roof:['pyramid',12]}},
    gate:{gatehouse:{look:'house',rise:16,arch:[22,26,'sq'],horns:'bone'},greatgate:{look:'house',rise:20,arch:[24,30,'sq'],horns:'bone'}}});
})(window.PX=window.PX||{});
