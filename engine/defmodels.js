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
     parapet of its wall's}; box(name, x0, x1, y0, y1, z0, z1, more): a box of the model, px about its tile's corner.
     The cultures' own (the owner's sheet, 2026-12-05): roofed, a square tower under a pointed roof (the League's, teal); round,
     a drum, its top a paved floor in a ring parapet, merlons standing on it (Karn's; model.js crownRing); spire, a slender round one under a tall leaf cone (the elves'); legs, a
     deck on four posts under a hide roof (the Horde's lookout). By a tower's place (2026-12-06): hoard, a timber tower with a
     jettied gallery under its roof (a palisade's corner); tiers, a great tower in two tiers, the upper set back (the plain great
     tower). A square one as deep as it is wide (dv 2: the plan's depth is drawn at half its px, DefenceArt.raw), its foot on its
     wall's (the owner, 2026-12-06: "fix any tower that not reach the ground"). A square top's parapet and a gatehouse's are as thick as their wall's (its row's thick, c.gap: the parapet's top between merlons that many tones deeper; the owner, 2026-12-06:
     "Redesign the buildings and structures to be more detailed and like the reference": a battlement of blocks read from the
     map's height), a drum's merlons bigger with it; the game draws them at the fine grain (model.js PX.MODEL_GRAIN).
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
  const para=(c,box,n,a,b,h)=>{const p=c.wall.thick||2;c.crown(box,n,a,b,a,a+p,h);c.crown(box,n,a,b,b-p,b,h);c.crown(box,n,a,a+p,a+p,b-p,h);c.crown(box,n,b-p,b,a+p,b-p,h)};
  const towers={
    log(c,box,parts){parts.push({k:'tower',name:'t',c:[c.T/2,c.T],w:c.T+2*c.out,dv:2,z:[0,c.z],wall:c.mat,roof:roof(c)})},
    roofed(c,box,parts,decals){parts.push({k:'tower',name:'t',c:[c.T/2,c.T],w:c.T+2*c.out,dv:2,z:[0,c.z],wall:c.mat,roof:roof(c)});if(!c.ban)decals.push({wall:'t.S',kind:'Slit',at:.5,z:slit(c,.6)})},
    round(c,box,parts){const w=c.wall,cr=w.crown||[5,3,3];parts.push({k:'tower',round:true,name:'t',c:[c.T/2,c.T],r:c.T/2+c.out,dv:2,z:[0,c.z],wall:c.mat,
      roof:{form:'crown',ph:w.para||2,t:w.thick||2,ml:cr[0],mh:cr[1],gap:cr[2],ts:c.gap|0,mat:c.walk}})},
    spire(c,box,parts){const T=c.T,r=T/2+c.out,at=[T/2,T];parts.push({k:'tower',round:true,name:'t',c:at,r,dv:2,z:[0,c.z],wall:c.mat,roof:Object.assign(roof(c),{leaf:c.row.roof[2]==='leaf',o:2})});
      if(c.row.lamp)parts.push({k:'tower',round:true,name:'tl',c:at,r:r+.6,dv:2,z:[c.z-5,c.z-2],wall:'glow'})},
    legs(c,box,parts){const T=c.T,g=c.out,z=c.z,m={wall:c.mat,topMat:c.mat};for(const x of [-g,T+g-3])for(const y of [-g,T+g-3])box('tp',x,x+3,y,y+3,0,z-7,m);
      box('td',-g-1,T+g+1,-g-1,T+g+1,z-8,z-6,{wall:'plank',topMat:'plank'});parts.push({k:'tower',name:'t',c:[T/2,T],w:T+g,dv:2,z:[z-6,z],wall:c.look.felt||'hide',roof:roof(c)})},
    hoard(c,box,parts){const T=c.T,g=c.out,z=c.z,at=[T/2,T];parts.push({k:'tower',name:'tb',c:at,w:T+2*g-4,dv:2,z:[0,z-6],wall:c.mat},{k:'tower',name:'t',c:at,w:T+2*g+2,dv:2,z:[z-6,z],wall:'plank',roof:roof(c)})},
    tiers(c,box,parts,decals){const T=c.T,g=c.out,z=c.z,z1=z-11,i=(c.wall.thick||2)+2;
      box('t',-g,T+g,-g,T+g,0,z1);para(c,box,'tm',-g,T+g,z1);box('tu',-g+i,T+g-i,-g+i,T+g-i,z1,z);para(c,box,'tn',-g+i,T+g-i,z);
      if(!c.ban)decals.push({wall:'t.S',kind:'Slit',at:.5,z:c.door?slit(c,.5):Math.round(z1*.55)},{wall:'tu.S',kind:'Slit',at:.5,z:z1+5})},
    square(c,box,parts,decals){const T=c.T,g=c.out,z=c.z;box('t',-g,T+g,-g,T+g,0,z);para(c,box,'tm',-g,T+g,z);
      if(!c.ban)decals.push({wall:'t.S',kind:'Slit',at:.5,z:slit(c,.5)})}
  };
  const gates={
    posts(c,box){const T=c.T,m={wall:c.row.mat,topMat:c.row.mat},h=c.row.horns&&{wall:c.row.horns,topMat:c.row.horns};for(const x of [-3,c.gw-1])box('g',x,x+4,T-4,T+2,0,c.z,m);box('g',-3,c.gw+3,T-3,T+1,c.z-4,c.z,m);if(c.deck)box('gd',-3,c.gw+3,0,T-3,c.deck-2,c.deck,{wall:'plank',topMat:'plank'});
      if(h){const mx=c.gw/2;box('gh',mx-2,mx+2,T-2,T+1,c.z,c.z+3,h);for(const s of [-1,1]){box('gh',mx+s*4-1,mx+s*4+1,T-2,T,c.z,c.z+2,h);box('gh',mx+s*6-1,mx+s*6+1,T-2,T,c.z+1,c.z+5,h)}}},
    house(c,box){const T=c.T,p=c.wall.thick||2;box('g',-3,c.gw+3,-3,T+2,0,c.z);c.crown(box,'gm',-3,c.gw+3,-3,p-3,c.z);c.crown(box,'gm',-3,c.gw+3,T+2-p,T+2,c.z)}
  };
  // (a breach's heap: lumps of the wall's own material, the tallest a third of the wall; [x0, x1, y0, y1, its share of that])
  const HEAP=[[1,6,2,7,1],[5,11,6,12,.6],[9,15,3,8,.8],[2,7,9,14,.5],[8,13,10,15,.9],[12,16,7,11,.35],[0,4,6,10,.3]];
  const debris=(c,box)=>{const h=Math.max(2,Math.round(c.z*.3)),n=HEAP.length;HEAP.forEach((q,i)=>box('db',q[0],q[1],q[2],q[3],0,Math.max(1,Math.round(h*HEAP[(i+2*c.v)%n][4]))))};
  PX.DEFENCE={styles:{},towers,gates,roof,debris};
  PX.registerDefenceStyle=(name,rows)=>{if(PX.DEFENCE.styles[name])throw new Error('the defences of '+name+' are registered already');PX.DEFENCE.styles[name]=rows;return rows};
  // ---- the cultures (the owner's sheet of the five cultures' holdings, 2026-12-05)
  const white={mat:'leagueStone'},pale={mat:'sylvanStone',crown:[3,6,5],thick:3},dark={crown:[11,4,5]},stakes={mat:'stakes',top:'plank',crownMat:'log',crown:[2,4,2],para:4,thick:2,kerb:2,rail:null,slit:0};
  PX.registerDefenceStyle('vale',{});
  PX.registerDefenceStyle('league',{wall:{stone:white,great:white},tower:{square:{look:'roofed',roof:['pyramid',9,'leagueTeal']},great:{look:'roofed',roof:['pyramid',17,'leagueTeal']},
    gatetower:{look:'roofed',roof:['pyramid',11,'leagueTeal']},corner:{look:'roofed',up:4,roof:['pyramid',13,'leagueTeal']},mid:{look:'roofed',roof:['pyramid',6,'leagueTeal']}}});
  PX.registerDefenceStyle('karn',{wall:{stone:dark,great:dark},tower:{square:{look:'round'},great:{look:'round'},gatetower:{look:'round'},corner:{out:7,up:1},mid:{look:'round',out:3}}});
  PX.registerDefenceStyle('sylvan',{wall:{stone:pale,great:pale},tower:{square:{look:'spire',out:2,roof:['cone',12,'leaf']},great:{look:'spire',out:5,up:12,roof:['cone',22,'leaf'],lamp:'150,230,244'},
    gatetower:{look:'spire',out:3,roof:['cone',15,'leaf']},corner:{look:'spire',out:4,up:4,roof:['cone',18,'leaf']},mid:{look:'spire',out:1,up:-2,roof:['cone',9,'leaf']}}});
  PX.registerDefenceStyle('ashgor',{wall:{stone:stakes,great:stakes},tower:{square:{look:'log',mat:'log',roof:['pyramid',10]},great:{look:'legs',mat:'log',up:10,roof:['pyramid',9]},
      gatetower:{look:'log',mat:'log',roof:['pyramid',12]},corner:{look:'legs',mat:'log',up:6,roof:['pyramid',8]},mid:{look:'log',mat:'log',roof:['pyramid',8]}},
    gate:{gatehouse:{look:'posts',rise:12,mat:'log',arch:null,horns:'bone'},greatgate:{look:'posts',rise:16,mat:'log',arch:null,horns:'bone'}}});
})(window.PX=window.PX||{});
