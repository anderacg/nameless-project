'use strict';
/* ---------- PX engine: a holding's defences (its walls, towers and gates) ----------
   The game cuts a holding's ring into pieces and gives each a type (prototype data/defences.js DEFENCES, world/defences.js
   Defences), and draws each as a small model (prototype gfx/scenedraw.js DefenceArt). What a type's shape is, and how each
   culture builds it, is here, as the buildings' plans and styles are in buildmodels.js and build-*.js:
   - PX.DEFENCE.towers[look](c, box, parts, decals), PX.DEFENCE.gates[look](c, box): a tower's and a gate's recipes, by their
     rows' look: each fills its model's parts. c: {T (a tile, px), row, wall: the row of the wall it stands in, z: its height
     (px), out: a tower's reach out of the wall, mat, walk: its own material and its wall's walk's, gw: a gate's width (px), ban:
     a tower with the holder's banner, look: its culture's materials (PX.MODEL_LOOK), crown(box, name, x0, x1, y0, y1, z): a
     parapet of its wall's}; box(name, x0, x1, y0, y1, z0, z1, more): a box of the model, px about its tile's corner.
     The cultures' own (the owner's sheet, 2026-12-05): roofed, a square tower under a pointed roof (the League's, teal); round,
     a drum with its merlons round its rim (Karn's); spire, a slender round one under a tall leaf cone (the elves'); legs, a
     deck on four posts under a hide roof (the Horde's lookout).
   - PX.registerDefenceStyle(culture, rows): a culture's own look, {wall, tower, gate: {a type: what it changes of the type's
     row}}; kept in PX.DEFENCE.styles. What it says of a type is laid over the type's row (Defences.styled), so a culture's style
     is the rows it changes; none: the plain one.
   Loaded after the cultures' style files and before model.js (its materials are theirs, or given to PX.MODEL_EXTRA here) ---------- */
(function(PX){
  // (a roofed tower's roof: its row's form and rise, in its own material, else its culture's)
  const roof=c=>({form:c.row.roof[0],rise:c.row.roof[1],mat:c.row.roof[2]||c.look.roof||'thatch'});
  const towers={
    log(c,box,parts){parts.push({k:'tower',name:'t',c:[c.T/2,c.T],w:c.T+2*c.out,z:[0,c.z],wall:c.mat,roof:roof(c)})},
    roofed(c,box,parts,decals){parts.push({k:'tower',name:'t',c:[c.T/2,c.T],w:c.T+2*c.out,z:[0,c.z],wall:c.mat,roof:roof(c)});if(!c.ban)decals.push({wall:'t.S',kind:'Slit',at:.5,z:Math.round(c.z*.6)})},
    round(c,box,parts){const T=c.T,r=T/2+c.out,z=c.z,at=[T/2,T];parts.push({k:'tower',round:true,name:'t',c:at,r,z:[0,z],wall:c.mat},{k:'tower',round:true,name:'tc',c:at,r:r+1,z:[z,z+2],wall:c.mat,roof:{form:'lid',mat:c.walk}});
      for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8,x=T/2+Math.cos(a)*r,y=T/2+Math.sin(a)*r/2;box('tm',x-1.5,x+1.5,y-1,y+1,z+2,z+5,{wall:c.mat,topMat:c.mat})}},
    spire(c,box,parts){const T=c.T,r=T/2+c.out,at=[T/2,T];parts.push({k:'tower',round:true,name:'t',c:at,r,z:[0,c.z],wall:c.mat,roof:Object.assign(roof(c),{leaf:c.row.roof[2]==='leaf',o:2})});
      if(c.row.lamp)parts.push({k:'tower',round:true,name:'tl',c:at,r:r+.6,z:[c.z-5,c.z-2],wall:'glow'})},
    legs(c,box,parts){const T=c.T,g=c.out,z=c.z,m={wall:c.mat,topMat:c.mat};for(const [x,y] of [[-g,-g/2],[T+g-3,-g/2],[-g,T/2+g/2],[T+g-3,T/2+g/2]])box('tp',x,x+3,T/4+y/2,T/4+y/2+1.5,0,z-7,m);
      box('td',-g-1,T+g+1,T/4-g/2,T*3/4+g/2,z-8,z-6,{wall:'plank',topMat:'plank'});parts.push({k:'tower',name:'t',c:[T/2,T],w:T+g,z:[z-6,z],wall:c.look.felt||'hide',roof:roof(c)})},
    square(c,box,parts,decals){const T=c.T,g=c.out,z=c.z;box('t',-g,T+g,-g,T+g,0,z);c.crown(box,'tm',-g,T+g,-g,2-g,z);c.crown(box,'tm',-g,T+g,T+g-2,T+g,z);c.crown(box,'tm',-g,2-g,2-g,T+g-2,z);c.crown(box,'tm',T+g-2,T+g,2-g,T+g-2,z);
      if(!c.ban)decals.push({wall:'t.S',kind:'Slit',at:.5,z:Math.round(z*.5)})}
  };
  const gates={
    posts(c,box){const T=c.T,m={wall:c.row.mat,topMat:c.row.mat},h=c.row.horns&&{wall:c.row.horns,topMat:c.row.horns};for(const x of [-3,c.gw-1])box('g',x,x+4,T-4,T+2,0,c.z,m);box('g',-3,c.gw+3,T-3,T+1,c.z-4,c.z,m);
      if(h){const mx=c.gw/2;box('gh',mx-2,mx+2,T-2,T+1,c.z,c.z+3,h);for(const s of [-1,1]){box('gh',mx+s*4-1,mx+s*4+1,T-2,T,c.z,c.z+2,h);box('gh',mx+s*6-1,mx+s*6+1,T-2,T,c.z+1,c.z+5,h)}}},
    house(c,box){const T=c.T;box('g',-3,c.gw+3,-3,T+2,0,c.z);c.crown(box,'gm',-3,c.gw+3,-3,-1,c.z);c.crown(box,'gm',-3,c.gw+3,T,T+2,c.z)}
  };
  PX.DEFENCE={styles:{},towers,gates,roof};
  PX.registerDefenceStyle=(name,rows)=>{if(PX.DEFENCE.styles[name])throw new Error('the defences of '+name+' are registered already');PX.DEFENCE.styles[name]=rows;return rows};
  // ---- the cultures (the owner's sheet of the five cultures' holdings, 2026-12-05)
  const white={mat:'leagueStone'},pale={mat:'sylvanStone',crown:[2,4,3]},dark={crown:[7,3,2]},stakes={mat:'stakes',top:'plank',crownMat:'log',crown:[2,4,2]};
  PX.registerDefenceStyle('vale',{});
  PX.registerDefenceStyle('league',{wall:{stone:white,great:white},tower:{square:{look:'roofed',roof:['pyramid',9,'leagueTeal']},great:{look:'roofed',roof:['pyramid',17,'leagueTeal']}}});
  PX.registerDefenceStyle('karn',{wall:{stone:dark,great:dark},tower:{square:{look:'round'},great:{look:'round'}}});
  PX.registerDefenceStyle('sylvan',{wall:{stone:pale,great:pale},tower:{square:{look:'spire',out:2,roof:['cone',12,'leaf']},great:{look:'spire',out:5,up:12,roof:['cone',22,'leaf'],lamp:'150,230,244'}}});
  PX.registerDefenceStyle('ashgor',{wall:{stone:stakes,great:stakes},tower:{square:{look:'log',mat:'log',roof:['pyramid',10]},great:{look:'legs',mat:'log',up:10,roof:['pyramid',9]}},
    gate:{gatehouse:{look:'posts',rise:12,mat:'log',arch:null,horns:'bone'}}});
})(window.PX=window.PX||{});
