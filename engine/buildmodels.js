'use strict';
/* ---------- PX engine: every building as a model (the world-map building redesign, stages 2 and 3) ---------- */
// Each of PX.BUILDING_TYPES (buildings.js) made again as a model (model.js: walls, roofs, towers, drawn by our own renderer in the
// people figures' style), at the owner's scale (2026-10-22): the world tile 16 px, a figure about a tile tall; 16 px objects (a well,
// a tent, a wagon, a stall...), 32 the smallest building, 64 the big ones, groups and centres, 128 a city's citadel or capital and a
// town quarter (PX.MODEL_SIZES, one table, with the households each building holds). The game still draws the old PX.building.
//   PX.buildingModel({type, culture, people, seed, yaw, env, snow, lv, fort, stilts, glow, capital}) -> PX.model's result (img,
//     ground, groundKey, shadow, snow, flag, door, windows, buildings (each with its dwellings: the households it holds),
//     households, marks ...) and type, people, culture, facing, gateX. Cached by its spec (the snow overlay a third of an amount at
//     a time inside it).
//   PX.objectModel(spec): the same for the 16 px objects (PX.MODEL_OBJECTS): alone (a well in a square) or as a cluster's dressing.
//   PX.clusterModel({kind, culture, people, seed, yaw, env, snow, tents}) -> the same for a cell of several buildings and objects
//     (tents: a hideout's, by how many live there, 1-6; a camp's 1 or 2)
//     (PX.CLUSTER_MODELS): a town row, a hamlet's yard, a farmstead, a smithy yard, an inn with its stable, a chapel and its
//     graveyard, a market, a mill, a lumber camp, a mine, a quarry, a fishery, a pasture, a brewery, a granary yard, a workshop
//     yard (64), a town quarter (128); the camps: a bandits' camp and travellers (32), a hideout (64), tents and wagons round a fire
//     (marks.fire).
//   PX.buildingModelSpec / PX.clusterModelSpec: the spec alone (for tests and the gallery).
// One model a building, simply turned: its plan never depends on its facing (PX.MODEL_YAWS: 0 its front to the camera (south), 2
//   west, 4 north, 6 east), so all four come from the same parts, sizes, materials and features; a cluster turns whole. The castle
//   centres (keep, citadel, gatehouse, village: PX.MODEL_FRONT) stand straight on, their gate on the cell's middle column (gateX).
// Proportions (PX.MODEL_RULE): a storey's walls, a roof's rise by its span; with the camera's pitch (model.js PX.MODEL_CAMERA) the
//   walls fill about 40% of a building's front view; doors and windows at the figures' scale (model.js's capitalised decals). W4:
//   plans about square, so a building's sides show about as wide as its front (PX.MODEL_LONG: the long and thin, whose side is
//   their gable); nothing a 1 px stick (finials, crosses, poles 2 px); every sprite of several materials.
// Cultures (the owner's doc/references/assets/REALM_STRUCTURE_ART_DESIGN.md: the culture chooses the architecture, the owner the
//   banners): spec.culture (vale, karn, sylvan, ashgor, league), else its people's own (PX.CULTURE_OF: human vale, dwarf karn, elf
//   sylvan, orc ashgor). Each culture's style lives in its own file (build-vale.js, with the Salt League's; build-karn.js;
//   build-ashgor.js; build-sylvan.js), registered by PX.registerBuildStyle: its style table (LOOK0's shape: materials, roof forms,
//   decals, ornaments, the generic plans' say, its climates' overrides), its own types (any culture can build them), and its plans
//   for the shared types, clusters and centres, which wrap or replace the generic ones here. Today a culture changes materials and
//   the say its table gives the generic plans; the shapes are shared. Climates (env): the desert's walls sun-baked adobe, sand
//   under it; the frost's snow the overlay (spec.snow, 0-1; true or the frost: 1); the swamp's mud, and stilts (spec.stilts) under
//   houses. Seeded, never Math.random: the same spec, the same pixels.
//   PX.centreModel({tier, culture, people, seed, ...}): a holding's centre by its tier (camp, hamlet, village, town, city, castle):
//     the culture's (its centres table) or the generic one (PX.MODEL_CENTRES).
//   PX.planKit: what a style file builds with (Plan, house, the common pieces, the generic plans, the cluster helpers).
(function(PX){
  // (the building types the old hand-drawn PX.building drew, in its order, which PX.MODEL_TYPES keeps: buildings.js was retired at
  // stage 3, 2026-10-23)
  if(!PX.BUILDING_TYPES)PX.BUILDING_TYPES=['cottage','townhouse','fisherhut','chapel','stall','tower','yurt','longhouse','tavern','smithy','church','barn','granary','windmill','watermill','warehouse',
    'gatehouse','hidehall','watchtower','treehouse','elfhall','spire','stonehall','forge','keep','citadel','well','tent','wagon','minehead','lumbershed','crane','village'];
  const kit=()=>PX.modelKit;
  /* the cultures: a people's own, when a spec names none */
  const CULTURE_OF={human:'vale',dwarf:'karn',elf:'sylvan',orc:'ashgor'};PX.CULTURE_OF=CULTURE_OF;
  /* the style table: its shape and the generic defaults, every culture's own laid over it (one level deep: a nested table, such as
     village, is merged key by key). Plain data */
  const LOOK0={people:'human',// the people a spec naming only the culture is of
    // materials: the roof (the country's on the RURAL types, if any), the light walls (one by the seed) or one wall for all (wall),
    // framing on daub and whitewash, the civic stone (chapels, churches), the walls of towers, castles and smithies (fort), a well's,
    // a shrine's and ruins' stone (fieldstone), a lookout's planks (wood), a round granary's walls (silo), a yurt's (felt; null its
    // first wall); trim, accent and ground: the culture's trim and accent (its own plans), its yards' ground (null: the type's own)
    roof:'tile',rural:null,walls:['whitewash'],wall:null,frame:null,stone:'stone',fort:'stone',fieldstone:'stone',wood:'plank',silo:'stone',felt:null,
    // how its plank walls are boarded, one way a building (model.js WOODS: lap, flush, batten, ledge, slant)
    boards:['lap','batten','ledge','flush'],
    trim:null,accent:null,ground:null,
    // forms: a house's roof (one by the seed), towers' cones (castles' towers by chance; false flat), its hall (a type)
    forms:['gable','gable','front','hip'],cones:true,hall:'longhouse',
    // decals: a house's door and window
    door:'Door',win:'Win',
    // ornaments: finials
    finial:'timber',
    // the generic plans' say: the townhouse's upper and lower walls (null: its wall; below, stone under daub); the village centre's
    // hall (form, rise, wall, door, finial, chimney, and foot, pick, win, vmat as house() takes them; lamp a decal by its door
    // [kind, at, z]) and its goods
    townhouse:{upper:null,lower:null},
    village:{form:'gable',rise:10,wall:null,door:'Door2',fmat:null,chim:[8,-16],lamp:null,goods:['hay','barrel']},
    // the types it builds in place of others in its clusters ({smithy:'forge'})
    swap:{},
    // the climates: laid over the rest there (the desert: flat roofs, awnings, palms to come, the cultures' own)
    // the detail kit's say (PX.detailKit; null: none of it): roofs [by rank] {material: its alts}, win {from, prefix}, door [from, to],
    // signs {type: decal}, fence ('hedge' or the fence's material)
    detail:null,
    desert:{wall:'adobe'},swamp:{},frost:{}};
  // the types whose roof is the country's (humans thatch there), and those that stand on cobbles
  const RURAL=['cottage','fisherhut','longhouse','barn','granary','windmill','watermill','lumbershed','well','haystack'],TOWN=['townhouse','tavern','stall','warehouse','citadel'];

  /* the sizes, one table (the owner's scale, 2026-10-22): each type's cell (px) and the households (dwellings) its building holds.
     16: objects, not buildings. 32: the smallest building. 64: the big ones and the groups, the centres of villages, castles and
     towns. 80: a stable's yard, its riding field in it (stableYard); a barracks' drill ground, 80, 64 or 48 (drillGround); an arena, 128 or 96 (listsRound), and a tilt yard (tiltYard). 128: a city's citadel or a capital (citadel with spec.capital),
     a town quarter. A building may rise above its plan into
     its cell (roof, chimney, spire); its picture never leaves its cell. A culture's own types bring theirs (registerBuildStyle) */
  const SIZE={types:{
      well:[16,0],firepit:[16,0],signpost:[16,0],shrine:[16,0],tent:[16,1],wagon:[16,0],cart:[16,0],stall:[16,0],haystack:[16,0],woodpile:[16,0],fence:[16,0],crates:[16,0],barrels:[16,0],
      cottage:[32,2],townhouse:[32,3],fisherhut:[32,2],chapel:[32,0],tower:[64,0],posttower:[32,0],
      smithy:[32,0],barn:[32,0],granary:[32,0],watermill:[32,0],warehouse:[32,0],lumbershed:[32,0],minehead:[32,0],lairhole:[32,0],
      crane:[32,0],cave:[32,0],crypt:[32,0],
      ruins:[64,0],windmill:[64,0],tavern:[64,0],church:[64,0],longhouse:[64,4],keep:[64,0],gatehouse:[64,0],village:[64,0],citadel:[64,0]},
    clusters:{row:64,stable:80,drillfield:80,drillyard:64,drillpen:48,arena:128,arenaring:96,tiltyard:128,tiltring:96,yard:64,farmstead:64,smithy:64,inn:64,chapel:64,market:64,mill:64,lumber:64,mine:64,quarry:64,fishery:64,pasture:64,brewery:64,granary:64,workshop:64,
      quarter:128,camp:32,travelers:32,hideout:64,townhall:64,fort:64,banditlook:32,banditpen:32,banditcage:32,banditstash:32,banditgate:32}};
  /* the shared proportions (W4): a storey's walls (px: the door's 9 and its lintel's 3, then 7 a storey up), a roof's rise by its
     span (about 45°: never taller than the walls but on a church or in the frost); plans about square, their depth at least three
     quarters of their width (the side views as wide as the front), but for the long and thin (PX.MODEL_LONG: the side its gable) */
  const RULE={storey:[0,12,19,26],rise:span=>Math.max(4,Math.round(span*.5))};PX.MODEL_RULE=RULE;
  PX.MODEL_LONG={longhouse:'a hall long and low, its gable the side',church:'the nave long, the tower and gable the side',windmill:'its sails face the wind: edge-on from the side',
    wagon:'a wagon is long',cart:'a cart is long',fence:'a fence is a line',signpost:'its boards point along it',stall:'a counter is long',woodpile:'a stack is long'};

  /* a plan being built: its parts, decals and buildings, in the type's own ground plan (px, the cell's middle at 0; v toward its
     front). lift raises what it builds (stilts) */
  class Plan{
    constructor(o,cell){this.o=o;this.cell=cell;this.parts=[];this.decals=[];this.dwellings=[];this.lift=0;this.marks={};this.role=null;this.ground=null;this.flag=false}
    box(name,u,v,z,wall,x){this.parts.push(Object.assign({k:'box',name,u,v,z:[z[0]+this.lift,z[1]+this.lift],wall},x));return this}
    roof(on,form,axis,rise,mat,x){this.parts.push(Object.assign({k:'roof',on,form,axis,rise,mat},x));return this}
    round(name,c,r,z,wall,roof,x){this.parts.push(Object.assign({k:'tower',name,round:true,c,r,z:[z[0]+this.lift,z[1]+this.lift],wall,roof},x));return this}
    square(name,c,w,z,wall,roof,x){this.parts.push(Object.assign({k:'tower',name,c,w,z:[z[0]+this.lift,z[1]+this.lift],wall,roof},x));return this}
    chim(at,z0,z1,w,x){this.parts.push(Object.assign({k:'chimney',name:'ch'+this.parts.length,at,w:w||3,z:[z0+this.lift,z1+this.lift]},x));return this}
    // (a prop at the figures' scale: s 2 unless said)
    prop(type,at,face,s,lift){this.parts.push({k:'prop',name:'p'+this.parts.length,type,at,face:face|0,s:s||2,lift:(lift|0)+this.lift});return this}
    dec(wall,kind,at,z,gable){this.decals.push(Object.assign({wall,kind,at,z:z||0},gable?{gable:true}:{}));return this}
    fence(pts,gates,h,mat){this.parts.push({k:'fence',name:'f'+this.parts.length,pts,gates,h:h||4,mat});return this}
    bed(u,v,mat){this.parts.push({k:'bed',name:'b'+this.parts.length,u,v,topMat:mat});return this}
    home(kind,role,storeys,dwellings){this.dwellings.push({kind,role:role||'home',storeys:storeys||1,dwellings});return this.dwellings.length-1}
    // a rotor: a mill's sails or its wheel round (u, z) in the plane v..v+dv (mats: its materials), drawn apart by the game turning
    // (model.js m.rotors, PX.rotorFrame); in the model only its ghost, so its building keeps its size. side: it stands in the plane
    // u..u+dv instead, round (v, z): on a side wall
    rotor(kind,at,z,r,mats,dv,side){this.parts.push({k:'rotor',name:'rt'+this.parts.length,kind,at,z:z+this.lift,r,mats,dv:dv||1,face:side?1:0});return this}
    // a watermill's wheel: a rotor while PX.ROTORS is on, else drawn into the model as any wheel. It hangs on its mill's wall, in the
    // race along it (the owner, 2026-12-26: "Ok" to "fix the watermill's wheel so it hangs on the mill's wall"; it stood before the
    // mill's corner, its axle past the wall): side, its plane along the wall, a px or two off it (its axle runs in: rotors3d.js shaft).
    // A watermill's stands at its cell's east edge, its race out to it: its lot's water side in the world (world/lots.js MILL_LOT)
    millWheel(name,u,v,z,r,mat,dv,side){return PX.ROTORS.on?this.rotor('wheel',[u,v],z,r,{rim:mat||'plank',spoke:'timber',hub:'iron'},dv,side):this.wheel(name,u,v,z,r,mat,dv,side)}
    // a cut-out standing in the plane v..v+dv (a wheel, sails, a sign, a ladder; dv 1 unless said): rows top to bottom, a material a
    // letter, each run of a row one thin box (u0 its left, z0 its foot); x.alongV stands it in the plane u..u+dv instead, its rows along v;
    // x.top false leaves the runs' tops off (a wheel: its spokes' tops would fill its gaps from above); x.sm: what its boxes stand
    // for ({k, mat}), which the 3D view lays as itself: a wheel, a beam (gfx/rounds3d.js), a horn, a skull, a barrel (gfx/yard3d.js)
    cut(name,u0,v,z0,rows,mats,x){const dv=x&&x.dv||1,av=x&&x.alongV,top=!(x&&x.top===false);rows.forEach((r,i)=>{const z=z0+rows.length-1-i;for(let c=0;c<r.length;){const ch=r[c];if(!mats[ch]){c++;continue}let e=c;while(e<r.length&&r[e]===ch)e++;
      this.box(name+i+'_'+c,av?[v,v+dv]:[u0+c,u0+e],av?[u0+c,u0+e]:[v,v+dv],[z,z+1],mats[ch],Object.assign({thin:true,fine:true,top},x&&x.sm&&{sm:x.sm}));c=e}});return this}
    // a beam from a to b ([u, v, z] each), t px square (2 unless said): a box a step along it (a vertical or level run one box), so it
    // reads from every side (a headframe's legs, a crane's jib, braces); own: what else it is part of (sm)
    beam(name,a,b,mat,t,own){t=t||2;const h=t/2,sm=own||{k:'beam',mat},d=[0,1,2].map(k=>b[k]-a[k]),n=Math.max(1,Math.ceil(Math.max(...d.map(Math.abs)))),level=d.filter(x=>Math.abs(x)>.01).length<=1,pt=i=>[0,1,2].map(k=>Math.round(a[k]+d[k]*i/n)),bx=(p,q)=>
        this.box(name+'_'+this.parts.length,[Math.min(p[0],q[0])-h,Math.max(p[0],q[0])+h],[Math.min(p[1],q[1])-h,Math.max(p[1],q[1])+h],[Math.min(p[2],q[2]),Math.max(p[2],q[2])+t],mat,Object.assign({top:true,fine:true},level&&!own?null:{sm}));
      if(level)return bx(pt(0),pt(n));
      let s=pt(0),l=s;for(let i=1;i<=n;i++){const p=pt(i);if(p[0]===s[0]&&p[1]===s[1]){l=p;continue}bx(s,l);s=l=p}bx(s,l);return this}
    // a wheel standing in the plane v..v+dv round (u, z): its rim (mat), dark spokes and an iron hub (side: in u..u+dv round (v, z))
    wheel(name,u,v,z,r,mat,dv,side){const n=Math.ceil(r),rows=[];for(let j=n;j>=-n;j--){let s='';for(let i=-n;i<=n;i++){const d=Math.hypot(i,j);s+=d<.8?'i':Math.abs(d-r)<(r>=4?.6:.75)?'w':d<r&&(i===0||j===0||(r>=6&&Math.abs(Math.abs(i)-Math.abs(j))<.5))?'s':'.'}rows.push(s)}
      return this.cut(name,(side?v:u)-n-.5,side?u:v,z-n,rows,{w:mat||'timber',s:'timber',i:'iron'},{dv:dv||1,alongV:!!side,top:dv>1?false:true,sm:{k:'wheel',mat:mat||'timber'}})}
    // rails on timber sleepers, flat on the ground, from a to b along u (or v), centred on c across
    rails(n,a,b,c,au){for(let k=a;k<b;k+=3)this.box(n+'s'+k,au?[k,k+1]:[c-3,c+3],au?[c-3,c+3]:[k,k+1],[0,1],'timber',{thin:true,flat:true,top:true});
      for(const s of [-2,2])this.box(n+'r'+s,au?[a,b]:[c+s-.5,c+s+.5],au?[c+s-.5,c+s+.5]:[a,b],[0,1],'iron',{thin:true,flat:true,top:true});return this}
    spec(){const o=this.o;return{cell:this.cell,parts:this.parts,decals:this.decals,dwellings:this.dwellings,role:this.role,ground:this.ground||(TOWN.includes(o.type)?'cobble':o.look.ground),
      env:o.env,seed:o.seed,flag:this.flag,marks:this.marks,yaw:o.yaw}}
  }

  /* the common pieces */
  // a house: its walls, roof, chimney, a door and windows on every wall (a row a storey), on a stone footing unless of stone or
  // adobe. s: {n, c, w, d, st (storeys) or z, form ('gable' along its front, 'front' its gable to the front, 'hip', 'shed', 'vault'),
  // rise, wall, roof, frame, dw, door (at), doorKind, chim (true, false or [u, v]), lip, finial, fmat, back ('door'), wins, pick, win
  // (the ends' and the back's window), vmat (a leaf roof's verges), prof (its line: model.js LEAF_PROF)}; the door and windows the culture's (look.door, look.win)
  // unless said
  function house(Q,s){const o=Q.o,n=s.n||'h',[cu,cv]=s.c||[0,0],w=s.w,d=s.d,st=s.st||1,z=s.z||RULE.storey[st],wall=s.wall||o.wall,roof=s.roof||o.roofMat,form=s.form||'gable',
      rise=s.rise||RULE.rise(form==='front'?w:d),u=[cu-w/2,cu+w/2],v=[cv-d/2,cv+d/2];
    const frame=s.frame!==undefined?s.frame:(wall==='daub'||wall==='whitewash')?o.look.frame:null;
    Q.box(n,u,v,[0,z],wall,{dw:s.dw,frame,foot:wall==='stone'||wall==='adobe'||s.foot===false?null:'stone',rail:st>=2});
    Q.roof(n,form==='front'?'gable':form,form==='front'||(form==='hip'&&d>w)?'v':'u',rise,roof,Object.assign({lip:s.lip||(roof==='thatch'||roof==='hide'?2:1),finial:s.finial,fmat:s.fmat,o:s.o,ov:s.ov!=null?s.ov:1,hi:s.hi},s.vmat?{vmat:s.vmat}:null,s.prof?{prof:s.prof,needle:'b'}:null));
    if(s.chim!==false&&(s.chim||o.d.chance(.6))){const at=Array.isArray(s.chim)?s.chim:form==='front'?[cu+w/2-3,cv-d/2+3]:[cu+w/2-4,cv-1];Q.chim(at,z-1,z+rise+2,3)}
    // the front: the door, windows either side clear of it, a row more a storey up; the back a door or a window; the ends a window a storey
    const at=s.door==null?.5:s.door,dk=s.doorKind||o.look.door,nw=s.wins!=null?s.wins:w>=40?4:w>=24?3:2,xs=[[],[at<.5?.78:.22],[.2,.8],[.15,.5,.85],[.12,.36,.64,.88]][nw];
    const clear=x=>Math.abs(x-at)*w>=(kit().DECAL[dk][0].length+6)/2+1,pick=()=>s.pick?o.d.pick(s.pick):o.look.win;
    Q.dec(n+'.S',dk,at);for(const x of xs)if(clear(x))Q.dec(n+'.S',pick(),x,3);
    for(let k=2;k<=st;k++)for(const x of nw===1?[.3,.7]:xs)Q.dec(n+'.S',o.d.pick(['WinS','Win']),x,RULE.storey[k-1]+1);
    const wk=s.win||o.look.win;if(s.back==='door'){Q.dec(n+'.N','Door',.3);Q.dec(n+'.N',wk,.75,3)}else if(nw)Q.dec(n+'.N',wk,.5,3);
    // (an end wall as deep as the front is wide: two windows, else one)
    for(const k of ['E','W'])for(let i=1;i<=st&&nw;i++)for(const x of d>=14?[.3,.7]:[.5])Q.dec(n+'.'+k,wk,x,i===1?3:RULE.storey[i-1]+1);
    return{u,v,z,rise}}
  // a dormer on a house's front slope (its ridge along u): a little gabled window standing out of the roof
  const dormer=(Q,n,u,v,z,c)=>{Q.box(n,[c-3,c+3],[(v[0]+v[1])/2,v[1]-1],[z-1,z+6],Q.o.wall,{frame:null});Q.roof(n,'gable','v',3,Q.o.roofMat,{o:0,ov:0});Q.dec(n+'.S','Win',.5,1)};
  // a lean-to against a wall (an annex)
  const lean=(Q,n,u,v,z,mat)=>{Q.box(n,u,v,[0,z],'plank',{foot:'stone',keep:1});Q.roof(n,'shed','u',3,mat,{o:1,ov:0});Q.dec(n+'.S','Door',.5)};
  // stilts (spec.stilts, a swamp's houses): posts under the corners of the plan, a deck at their top
  function stilts(Q,u,v){const h=Q.lift;if(!h)return;const [u0,u1]=u,[v0,v1]=v;
    for(const [a,b] of [[u0,v0],[u1-2,v0],[u0,v1-2],[u1-2,v1-2]])Q.parts.push({k:'box',name:'post'+a+b,u:[a,a+2],v:[b,b+2],z:[0,h],wall:'log',top:true});
    Q.parts.push({k:'box',name:'deck',u:[u0-1,u1+1],v:[v0,v1+2],z:[h-1,h],wall:'plank',top:true,thin:true})}
  // the holy symbol: a gold cross standing on a roof's peak, 2 px thick, its arms both ways, so it reads as a cross from every side
  const cross=(Q,n,u,v,z)=>{Q.box(n+'p',[u-1,u+1],[v-1,v+1],[z,z+6],'gold',{top:true,fine:true});for(const [a,b] of [[3,1],[1,3]])Q.box(n+a,[u-a,u+a],[v-b,v+b],[z+3,z+4],'gold',{top:true,fine:true,thin:true})};
  // a windmill's four sails: an X of spars round the hub (u, z), a cloth to one side of each in a lattice, 3 px deep in the plane v
  // (while PX.ROTORS is on a rotor, drawn apart and turning)
  function sails(Q,u,v,z,L){if(PX.ROTORS.on){Q.rotor('sails',[u,v],z,L,{spar:'timber',lath:'plank',cloth:'canvas'},3);return}const rows=[];for(let j=L;j>=-L;j--){let s='';for(let i=-L;i<=L;i++){let ch='.';
      for(let k=0;k<4;k++){const a=Math.PI/4+k*Math.PI/2,al=i*Math.cos(a)+j*Math.sin(a),ac=-i*Math.sin(a)+j*Math.cos(a);if(al<1.5||al>L+.5)continue;
        if(Math.abs(ac)<.7){ch='w';break}if(ac>0&&ac<4.6&&al>3.5)ch=ac>3.7||Math.round(al)%3===0?'b':'c'}s+=ch}rows.push(s)}
    Q.cut('sl',u-L-.5,v,z-L,rows,{w:'timber',b:'plank',c:'canvas'},{dv:3,top:false})}
  // a crag: lumps of rough rock (rough cones, never a dome), their crowns grassed but in the desert; scree at their foot
  const crag=(Q,n,c,r,z,rise,rk,moss,rs)=>Q.round(n,c,r,[0,z],rk,{form:'cone',rise,mat:rk,o:0,lip:0,moss},{rough:.7,rs});
  // (a stone column (the owner, 2026-11-08: "stone pillars look not like stone pillar"): a square plinth, a round shaft, a square
  // capital; broken, its shaft snapped short and mossed, no capital. r: the shaft's radius)
  const column=(Q,n,c,h,st,broken,r=1.4,ms='moss')=>{const [x,y]=c,p=r+.9;Q.box(n+'b',[x-p,x+p],[y-p,y+p],[0,1.5],st,{top:true});
    if(broken){Q.round(n+'s',c,r,[1.5,h],st,{form:'lid',mat:ms});return}
    Q.round(n+'s',c,r,[1.5,h-1.5],st,{form:'lid',mat:st});Q.box(n+'c',[x-p,x+p],[y-p,y+p],[h-1.5,h],st,{top:true,topMat:ms})};
  // castle walls round the plan u0..u1, v0..v1 at fort 1 (a palisade of stakes, log towers at the corners), 2 (stone walls, round
  // towers) or 3 (taller, a tower halfway along each side); the gate on the middle of the front, its gatehouse; towers' roofs cones of
  // the culture's roof or flat; k the scale (2 a capital's)
  function curtain(Q,u0,u1,v0,v1,fort,cone,k){const o=Q.o,st=o.look.fort,pal=fort===1,wz=(pal?8:fort===3?15:12)*k,t=pal?2:4,gw=pal?10:12,tz=wz+(pal?4:7),R=pal?4:5*k;
    const wallBox=(n,u,v)=>Q.box(n,u,v,[0,wz],pal?'stakes':st,{top:true,topMat:pal?'log':st});
    wallBox('cwN',[u0,u1],[v0,v0+t]);wallBox('cwW',[u0,u0+t],[v0,v1]);wallBox('cwE',[u1-t,u1],[v0,v1]);wallBox('cwS0',[u0,-gw/2],[v1-t,v1]);wallBox('cwS1',[gw/2,u1],[v1-t,v1]);
    // (the merlons along each wall's outer edge, every third pixel)
    if(!pal){const mer=(n,u,v,au)=>{const [a0,a1]=au?u:v;for(let q=a0+1;q<a1-1;q+=3){const r=[q,q+1.5];Q.box(n+q,au?r:u,au?v:r,[wz,wz+2],st,{top:true})}};
      mer('mN',[u0,u1],[v0,v0+1],true);mer('mS0',[u0,-gw/2],[v1-1,v1],true);mer('mS1',[gw/2,u1],[v1-1,v1],true);mer('mW',[u0,u0+1],[v0,v1],false);mer('mE',[u1-1,u1],[v0,v1],false)}
    const tower=(n,c)=>pal?Q.square(n,c,7,[0,tz],'log',{form:'pyramid',rise:4,mat:o.roofMat}):cone?Q.round(n,c,R,[0,tz],st,{form:'cone',rise:8*k,mat:o.roofMat}):Q.square(n,c,R*2,[0,tz],st,{form:'battlements'});
    tower('tNW',[u0+2,v0+2]);tower('tNE',[u1-2,v0+2]);tower('tSW',[u0+2,v1-2]);tower('tSE',[u1-2,v1-2]);
    if(fort===3){tower('tW',[u0+2,(v0+v1)/2]);tower('tE',[u1-2,(v0+v1)/2]);tower('tN',[(u0+u1)/2,v0+2])}
    // the gatehouse: a block over the gate between two towers (a palisade's: a gap between two posts)
    if(pal){Q.box('gp0',[-gw/2-2,-gw/2],[v1-3,v1],[0,wz+3],'log',{top:true});Q.box('gp1',[gw/2,gw/2+2],[v1-3,v1],[0,wz+3],'log',{top:true})}
    else{Q.box('gate',[-gw/2-1,gw/2+1],[v1-8,v1+1],[0,wz+5],st);Q.roof('gate','flat',null,0,st,{parapet:2,merlons:true});Q.dec('gate.S','Gate',.5);
      for(const s of [-1,1]){Q.round('gt'+s,[s*(gw/2+3),v1-3],4,[0,wz+8],st,cone?{form:'cone',rise:7,mat:o.roofMat}:{form:'lid',mat:st});Q.dec('gt'+s+'.S','Slit',.5,wz)}}
    for(const n of ['tSW','tSE'])Q.dec(n+'.S','Slit',.5,Math.round(tz*.55));Q.marks.gate=[0,v1,0]}
  // a shed of planks under a single slope, its door (a yard's store, a winch house, a stable's)
  const shed=(Q,n,c,w,d,z,mat,dw)=>{Q.box(n,[c[0]-w/2,c[0]+w/2],[c[1]-d/2,c[1]+d/2],[0,z],'plank',{foot:'stone',keep:1,dw});Q.roof(n,'shed','u',3,mat,{o:1,ov:0});Q.dec(n+'.S','Door',.35)};

  /* the types, the generic plans every culture falls back to: each fills its plan Q from its options o: {type, people, culture,
     look (its culture's style table in its climate), wall, roofMat, env, seed, d (its dice), lv, fort, stilts, glow, capital}; never
     from its facing, never from its people (the style table says what differs). W4: each plan about square (its sides as wide as its front, PX.MODEL_LONG aside), its
     storeys, doors, windows and roof by PX.MODEL_RULE, every face it shows with its door or windows, two materials or more */
  const T={
    // --- the 16 px objects ---
    // a well (one a holding, at its heart: lots.js LOT_HEART and the castle and city plans' nooks; the owner, 2026-12-13: "fix the
    // well to not spawn too much"): a ring of stones round dark water, two posts and a little roof of the people's over its windlass, a bucket on the rim
    well(Q,o){Q.round('w',[0,1],4.5,[0,4],o.look.fieldstone,{form:'water'});
      for(const s of [-1,1])Q.box('wp'+s,[s*4.5-1,s*4.5+1],[0,2],[0,7],'timber',{top:true});
      Q.box('wr',[-5.5,5.5],[-1.5,3.5],[7,8],'timber',{thin:true});Q.roof('wr','gable','u',2,o.roofMat,{o:0,ov:0});Q.box('wx',[-3.5,3.5],[.5,1.5],[5,6],'log',{top:true});Q.box('bk',[2,4],[3.5,5.5],[3,5],'iron',{top:true,topMat:'water'})},
    // a firepit (a horde ring's court: prototype/js/data/castleplans.js nooks): a ring of stones round its embers, split logs laid
    // by it, a stone to sit on
    firepit(Q,o){Q.prop('firepit',[0,0],0,2.2);Q.prop('logs',[-4.5,4],0,.9);Q.prop('logs',[4.5,4],0,.9);Q.prop('boulder',[0,-5],0,1)},
    // a signpost: its post, two boards pointing ways, stones at its foot
    signpost(Q,o){Q.box('p',[-1,1],[-1,1],[0,11],'timber',{top:true});Q.cut('a',-5.5,1,5,['.bbbbbb....','bbbbbbb....','...........','....bbbbbb.','....bbbbbbb'],{b:'plank'},{dv:2});Q.prop('boulder',[2,2],0,1)},
    // a shrine (a site's marker), one of four by its seed: a ring of rough standing stones round a glowing altar; an obelisk on a stepped plinth; a gate
    // of two stone columns under a lintel, a stele glowing between them; a cairn of boulders round a glowing stone
    shrine(Q,o){const d=o.d,st=o.look.fieldstone,rk={desert:'sandrock',swamp:'darkrock'}[o.env]||'rock',v=d.int(0,3);Q.role='shrine';
      if(v===0){for(const [a,b,h] of [[-5.5,-1,8],[0,-5,11],[5.5,-1,9],[-3.5,4,5],[3.5,4.5,4]])Q.round('s'+a+b,[a,b],1.4,[0,h-1.5],rk,{form:'cone',rise:2,mat:o.env==='desert'?rk:'moss',o:0,lip:0},{rough:.6,rs:o.seed+Math.round(a*7+b)});
        Q.box('al',[-2,2],[-1,2],[0,3],st,{top:true,topMat:o.glow})}
      else if(v===1){Q.box('al',[-6.5,6.5],[-5.5,5.5],[0,1],st,{top:true,topMat:'moss'});Q.box('a2',[-4.5,4.5],[-3.5,3.5],[1,2],st,{top:true});Q.square('ob',[0,0],4,[2,11],st,{form:'pyramid',rise:2,mat:o.glow,o:0})}
      else if(v===2){column(Q,'l',[-5,-1],11,st,false,.8);column(Q,'r',[5,-1],11,st,d.chance(.3),.8);Q.box('ln',[-6.5,6.5],[-2,0],[11,12],st,{top:true,topMat:'moss'});
        Q.box('al',[-1.5,1.5],[-2,0],[0,6],st,{top:true,topMat:o.glow})}
      else{for(const [a,b,k] of [[-4,-2,1.6],[4,-2,1.5],[-3,3,1.3],[3,3,1.4],[0,-4,1.7],[-5,1,1.1],[5,1,1.2]])Q.prop('boulder',[a,b],0,k);
        Q.round('al',[0,0],2,[0,4],st,{form:'cone',rise:2,mat:o.glow,o:0,lip:0},{rough:.5,rs:o.seed})}},
    // a tent: a ridge tent of cloth (plain, red or blue), its gable and flap to the front, its poles' heads
    tent(Q,o){const d=o.d,c=d.pick(['canvas','canvas','canvasR','canvasB']),dw=Q.home('tent','home');
      Q.box('t',[-5.5,5.5],[-4.5,4.5],[0,2],c,{dw,keep:1});Q.roof('t','gable','v',7,c,{o:0,ov:0,lip:1,finial:1});Q.dec('t.S','Flap',.5,2,true);Q.prop('crate',[5.5,4.5],0,1)},
    // a covered wagon on its wheels, its shaft out in front
    wagon(Q,o){const d=o.d,c=d.pick(['canvas','canvas','linen']),dw=Q.home('wagon','store');
      Q.box('b',[-5,4],[-2.5,2.5],[2,5],'plank',{dw,top:true});Q.box('cv',[-4.5,3.5],[-2.5,2.5],[5,6],c,{keep:1,thin:true});Q.roof('cv','vault','u',4,c,{o:0,ov:0,lip:1});
      Q.wheel('wf',-3,2.5,2.5,2.5);Q.wheel('wr',2,2.5,2.5,2.5);Q.box('sh',[4,7],[-.5,.5],[2,3],'timber',{top:true});Q.dec('b.W','hatch',.5,0)},
    // a cart: an open bed on one wheel, its shafts, a load (sacks, crates, hay or logs)
    cart(Q,o){const d=o.d;Q.box('b',[-4,3],[-2.5,2.5],[2,4],'plank',{top:true});Q.wheel('w',-.5,2.5,2,2.5);Q.box('sh',[3,7],[-.5,.5],[2,3],'timber',{top:true});
      const g=d.pick(['sacks','crate','hay','logs']);Q.prop(g,[-.5,-.5],0,g==='logs'?1:1.5,4)},
    // a market stall: a counter of goods under a striped awning on posts, crates or sacks behind
    stall(Q,o){const d=o.d,aw=d.pick(['awning','awningB','awningG']),dw=Q.home('stall','trade');Q.ground='cobble';
      Q.box('ct',[-5,5],[0,3],[0,3],'plank',{dw,top:true,topMat:d.pick(['crop','linen','gold']),keep:1});
      for(const [a,b] of [[-6,-3],[5,-3],[-6,3],[5,3]])Q.box('po'+a+b,[a,a+1],[b,b+1],[0,6],'timber',{top:true});
      Q.box('aw',[-6,6],[-3.5,4],[6,7],aw,{thin:true,keep:1});Q.roof('aw',d.chance(.5)?'gable':'shed','u',2,aw,{o:1,ov:0,hi:'b0'});Q.dec('ct.S','Goods',.5,0);
      Q.prop(d.pick(['crate','sacks','barrel']),[-3,-1],0,1)},
    // a haystack, round under its own cone on a base of logs, a little stook beside it
    haystack(Q,o){Q.round('h',[0,0],5,[0,4],'thatch',{form:'cone',rise:6,mat:'thatch',o:0});Q.round('hb',[0,0],5.3,[0,1],'log',{form:'lid',mat:'log'});Q.prop('hay',[4.5,3],0,1)},
    // a woodpile: split logs stacked lengthwise, a chopping block with its axe (no ends to the front: at the map's size they read as a
    // chequer)
    woodpile(Q,o){Q.box('w',[-5,5],[-2.5,2.5],[0,5],'log',{top:true,topMat:'logend',sm:{k:'logs'}});Q.prop('stump',[3,4.5],0,1);Q.box('ax',[2.5,4.5],[4,6],[2,3],'iron',{top:true})},
    // a fence piece: posts and rails, straight, a corner or with a gate
    fence(Q,o){const k=o.d.int(0,2);Q.fence(k===1?[[-7,-4],[6,-4],[6,5]]:[[-7,1],[7,1]],k===2?[[-2,2,0]]:null,5,'plank')},
    // crates stacked, a sack on them
    crates(Q,o){Q.box('c0',[-5,-1],[-2,2],[0,4],'plank',{top:true});Q.box('c1',[0,4],[-1,3],[0,4],'plank',{top:true});Q.box('c2',[-3,1],[-2,1],[4,8],'plank',{top:true});for(const n of ['c0','c1','c2'])Q.dec(n+'.S','Crate',.5,0);Q.prop('sacks',[1.5,1],0,1,4)},
    // barrels, hooped in iron
    barrels(Q,o){for(const [n,c] of [['b0',[-2.5,-1.5]],['b1',[2.5,-1.5]],['b2',[0,2]]]){Q.round(n,c,2.4,[0,6],'plank',{form:'lid',mat:'plank'},{sm:{k:'barrel'}});Q.dec(n+'.S','Hoop',.5,1);Q.dec(n+'.S','Hoop',.5,4)}},

    // --- 32 px: the smallest buildings ---
    // a cottage: a side gable, a gable to the front or a hip; a chimney; a barrel, a woodpile or a crate by it; better levels a
    // chimney and flower boxes, then an attic (a dormer, or a window in the gable)
    cottage(Q,o){const d=o.d,lv=o.lv,w=d.pick([18,20]),dd=16,form=d.pick(o.look.forms),dw=Q.home('cottage','home',lv>=3?2:1);
      Q.lift=o.stilts?4:0;const door=d.pick([.3,.5,.7]),h=house(Q,{w,d:dd,form,dw,door,chim:lv>=2?true:undefined,pick:lv>=2?['WinF','WinS']:['Win','WinS']});
      if(lv>=3){if(form==='gable')dormer(Q,'dm',h.u,h.v,h.z,d.pick([-4,4]));else if(form==='front')Q.dec('h.S','Win',.5,h.z+2,true)}stilts(Q,h.u,h.v);
      const p=d.pick(['barrel','woodpile','crate','barrel','']),at=door;if(p)Q.prop(p,[(at>.5?-1:1)*(w/2-2.5),dd/2+2.5],p==='woodpile'?0:1);Q.lift=0},
    // a townhouse: two storeys, the upper jettied out over the lower front and back alike (a timber frame; one side only read as a
    // storey shifted a pixel when it stood side on, the owner 2026-11-06), its gable to the street or along it; deep
    townhouse(Q,o){const d=o.d,w=16,dd=14,dw=Q.home('townhouse','home',2),K=o.look.townhouse,wall=K.upper||o.wall,front=d.chance(.6),lo=K.lower||(wall==='daub'?'stone':wall);
      Q.box('lo',[-w/2,w/2],[-dd/2,dd/2],[0,11],lo,{dw});Q.box('h',[-w/2,w/2],[-dd/2-1,dd/2+1],[11,17],wall,{dw,frame:o.look.frame});
      Q.roof('h','gable',front?'v':'u',front?7:6,o.roofMat,{lip:1,ov:1});Q.chim([w/2-3,-dd/2+3],15,front?24:23,3);
      const da=d.pick([.28,.72]);Q.dec('lo.S','Door',da);Q.dec('lo.S',d.pick(['Win','WinF']),1-da,2);Q.dec('h.S','WinS',.25,1);Q.dec('h.S','WinS',.75,1);if(front)Q.dec('h.S','Win',.5,8,true);
      Q.dec('lo.N','Door',.5);Q.dec('h.N','Win',.5,1);for(const k of ['E','W'])for(const a of [.3,.7]){Q.dec('h.'+k,'Win',a,1);Q.dec('lo.'+k,'Win',a,3)}},
    // a fisher's hut: planks under a low gable, its net hung on a rack at its side, a barrel; on stilts over a bog
    fisherhut(Q,o){const w=14,dd=16,dw=Q.home('fisherhut');Q.lift=o.stilts?4:0;
      const h=house(Q,{w,d:dd,z:10,wall:'plank',rise:6,dw,door:.3,chim:false,wins:1});stilts(Q,h.u,h.v);Q.lift=0;
      for(const b of [-4,4])Q.beam('np'+b,[w/2+3,b,0],[w/2+3,b,8],'timber');Q.cut('nt',-3,w/2+2.5,1,['nnnnnnn','n.n.n.n','nnnnnnn','n.n.n.n','nnnnnnn','n.n.n.n','.nnnnn.'],{n:'net'},{alongV:true});Q.prop('barrel',[-w/2+2,dd/2+2.5],1)},
    // a chapel: its nave's gable and door to the front, a bellcote over it with its bell, the cross on top, lancets, small headstones
    // (2026-11-08, the owner: as the sites, in more looks: or a little square tower over its door under a pyramid, the cross on it; or
    // its bellcote and a rounded apse at its back, a fenced yard of headstones before it; ivy on its stone)
    chapel(Q,o){const st=o.look.stone,dw=Q.home('chapel','worship'),v=o.d.int(0,2);
      if(v===1){Q.box('n',[-7,7],[-9,5],[0,11],st,{dw});Q.roof('n','gable','v',7,o.roofMat,{ov:1});Q.square('tw',[0,6],8,[0,21],st,{form:'pyramid',rise:5,mat:o.roofMat,o:1},{dw});cross(Q,'x',0,6,26);
        Q.dec('tw.S','Door2',.5);Q.dec('tw.S','Lancet',.5,12);Q.dec('tw.E','Bell',.5,14);Q.dec('tw.W','Bell',.5,14);Q.dec('n.N','Lancet',.5,3);for(const k of ['E','W'])for(const a of [.3,.7])Q.dec('n.'+k,'Lancet',a,3);Q.dec('n.W','Ivy',.12,0);
        Q.prop('headstone',[-9,9],0,1.3);Q.prop('headstone',[9,10],0,1.3);return}
      if(v===2){Q.box('n',[-7,7],[-6,8],[0,11],st,{dw});Q.roof('n','gable','v',7,o.roofMat,{ov:1});Q.round('ap',[0,-6],5,[0,9],st,{form:'cone',rise:5,mat:o.roofMat,o:1},{dw});
        Q.box('bc',[-2.5,2.5],[5,8],[13,18],st,{dw});Q.roof('bc','gable','v',2,o.roofMat,{o:0,ov:0});Q.dec('bc.S','Bell',.5,0);cross(Q,'x',0,6.5,19);
        Q.dec('n.S','Door2',.5);Q.dec('n.S','Rose',.5,6,true);for(const k of ['E','W'])for(const a of [.25,.75])Q.dec('n.'+k,'Lancet',a,3);Q.dec('ap.N','Lancet',.5,3);Q.dec('n.E','Ivy',.85,0);
        Q.fence([[-9,10],[-3,10]],null,2,'stone');Q.fence([[3,10],[9,10]],null,2,'stone');for(const u of [-11,11])Q.prop('headstone',[u,4],0,1.3);return}
      Q.box('n',[-7,7],[-8,8],[0,11],st,{dw});Q.roof('n','gable','v',7,o.roofMat,{ov:1});
      Q.box('bc',[-2.5,2.5],[2,5],[13,18],st,{dw});Q.roof('bc','gable','v',2,o.roofMat,{o:0,ov:0});Q.dec('bc.S','Bell',.5,0);cross(Q,'x',0,3.5,19);
      Q.dec('n.S','Door2',.5);Q.dec('n.S','Lancet',.15,3);Q.dec('n.S','Lancet',.85,3);Q.dec('n.N','Lancet',.5,3);for(const k of ['E','W'])for(const a of [.22,.5,.78])Q.dec('n.'+k,'Lancet',a,3);
      },
    // a tower (the owner, 2026-12-26: "roughly twice as tall, with a clear base, a middle and a fighting top"): a broad foot with the
    // door, the shaft with slits up it, and a fighting top wider than its body: round, a timber gallery under a cone of the culture's
    // roof; or square, its top stood out on a course behind battlements (o.low: a storey shorter, a fort yard's, which shares its cell)
    tower(Q,o){const d=o.d,st=o.look.fort,dw=Q.home('tower','defence'),H=o.low?26:32;Q.flag=true;
      if(d.chance(.6)){Q.round('tf',[0,0],7.5,[0,9],st,{form:'lid',mat:st},{dw});Q.round('tw',[0,0],6,[9,H],st,null,{dw});Q.round('tc',[0,0],6.8,[H-2,H],st,{form:'lid',mat:st},{dw});
        Q.round('hd',[0,0],8,[H,H+5],o.look.wood,{form:'cone',rise:10,mat:o.roofMat,o:1},{dw});for(const k of ['S','E','W','N'])Q.dec('hd.'+k,'Slit',.5,1);
        Q.dec('tf.S','Door',.5);Q.dec('tw.S','Slit',.5,5);Q.dec('tw.S','Slit',.5,15);Q.dec('tw.N','Slit',.5,10);Q.dec('tw.E','Slit',.5,7);Q.dec('tw.W','Slit',.5,14)}
      else{Q.box('tf',[-7,7],[-7,7],[0,9],st,{dw,top:true});Q.box('tw',[-6,6],[-6,6],[9,H+1],st,{dw});Q.box('tc',[-6.7,6.7],[-6.7,6.7],[H-1,H+1],st,{dw,top:true});
        Q.square('tt',[0,0],15,[H+1,H+6],st,{form:'battlements'},{dw});for(const k of ['S','E','W','N'])Q.dec('tt.'+k,'Slit',.5,1);
        Q.dec('tf.S','Door',.5);for(const a of [.3,.7])Q.dec('tw.S','Slit',a,13);Q.dec('tw.S','Slit',.5,4);for(const k of ['E','W','N'])Q.dec('tw.'+k,'Slit',.5,9)}},
    // an outpost's stone tower (prototype world/outposts.js, level 3): low and stout, as a tower was before it grew (2026-12-26), for
    // an outpost's footing, its fight's deck and its picture's place are measured from this cell: round under a gallery and a cone of
    // the culture's roof, or square with battlements
    posttower(Q,o){const d=o.d,st=o.look.fort,dw=Q.home('posttower','defence');Q.flag=true;
      if(d.chance(.6)){Q.round('tw',[0,0],6,[0,15],st,null,{dw});Q.round('hd',[0,0],7.5,[15,19],o.look.wood,{form:'cone',rise:8,mat:o.roofMat,o:1},{dw});
        Q.dec('hd.S','Slit',.5,0);Q.dec('hd.E','Slit',.5,0);Q.dec('hd.W','Slit',.5,0);Q.dec('tw.S','Door',.5);Q.dec('tw.S','Slit',.5,11);Q.dec('tw.N','Slit',.5,10);Q.dec('tw.E','Slit',.5,7);Q.dec('tw.W','Slit',.5,7)}
      else{Q.square('tw',[0,0],12,[0,20],st,{form:'battlements'},{dw});Q.dec('tw.S','Door',.5);Q.dec('tw.S','Slit',.3,12);Q.dec('tw.S','Slit',.7,12);for(const k of ['E','W','N'])Q.dec('tw.'+k,'Slit',.5,12)}},
    // a smithy: its forge open to the street under a lean-to on posts, the hearth glowing inside, the anvil, a great stone chimney
    smithy(Q,o){const st=o.look.fort,dw=Q.home('smithy','work');
      Q.box('f',[-11,4],[-8,4],[0,11],st,{dw});Q.roof('f','gable','u',6,o.roofMat,{ov:1});Q.dec('f.S','Forge',.45);Q.dec('f.N','Door',.5);Q.dec('f.W','Win',.3,3);Q.dec('f.W','Win',.7,3);
      Q.chim([6.5,-2],0,20,5);Q.box('aw',[-11,4],[4,9],[10,11],'timber',{thin:true});Q.roof('aw','shed','u',1,o.roofMat,{o:1,ov:0,hi:'b0'});
      for(const a of [-11,3])Q.box('po'+a,[a,a+1.5],[7.5,9],[0,10],'timber',{top:true});Q.prop('anvil',[-8,6.5]);Q.prop('barrel',[1,6.5]);Q.prop('coal',[7,7])},
    // a barn: planks on a stone footing, its great braced doors under a big gable to the front, a loft hatch above them, hay by it
    // (o.big: px wider, a steading's great barn, taller and deeper by it: so every culture's; o.plain: no pens or ricks of its own about it)
    barn(Q,o){const g=(o.big|0)/2,z=11+(g?2:0),dw=Q.home('barn','store');Q.box('b',[-9-g,9+g],[-8-g/2,8+g/2],[0,z],'plank',{dw,foot:'stone'});Q.roof('b','gable','v',8+g,o.roofMat,{lip:2,ov:1});
      Q.dec('b.S','Barn',.5);Q.dec('b.S','Hatch',.5,z+1,true);Q.dec('b.N','Door',.5);for(const k of ['E','W']){Q.dec('b.'+k,'Hatch',.3,4);Q.dec('b.'+k,'Win',.7,4)}Q.prop('hay',[-8.5,10],0,1.2)},
    // a granary: a timber store raised on staddle stones, steps to its door; or a round store under a cone
    granary(Q,o){const d=o.d,dw=Q.home('granary','store');
      if(d.chance(.5)){for(const [a,b] of [[-6,-5],[6,-5],[-6,5],[6,5]]){Q.round('ss'+a+b,[a,b],1,[0,3],'stone',{form:'lid',mat:'stone'});Q.round('sc'+a+b,[a,b],2.2,[3,4],'stone',{form:'lid',mat:'stone'})}
        Q.lift=4;house(Q,{n:'g',w:16,d:14,z:9,wall:'plank',dw,door:.5,chim:false,wins:0,rise:6,lip:1});Q.dec('g.E','Hatch',.5,3);Q.dec('g.W','Hatch',.5,3);Q.dec('g.N','Hatch',.5,3);Q.lift=0;
        Q.box('stp',[-2,2],[7,10],[0,3],'plank',{top:true});Q.prop('sacks',[7,9])}
      else{const st=o.look.silo;Q.round('g',[0,-1],7.5,[0,11],st,{form:'cone',rise:9,mat:o.roofMat,o:1},{dw});Q.round('gb',[0,-1],7.9,[0,1],'stone',null);
        Q.dec('g.S','Door',.5);Q.dec('g.E','Win',.5,5);Q.dec('g.W','Win',.5,5);Q.dec('g.N','Win',.5,5);Q.prop('sacks',[8,6])}},
    // a windmill (64 px; the owner, 2026-12-26: its body stood a man and a half): its round tower four men tall under a cap, the
    // door at its foot, its four great sails on the front round the hub, cloth on a lattice (in three looks: the round tower mill
    // on its foot; a post mill, its planked body turning on a great post braced on four legs, its ladder and tail pole at the
    // back; or a smock mill, a stone footing under a tall timber body and its cap, a gallery round it)
    windmill(Q,o){const d=o.d,dw=Q.home('windmill','work'),v=d.int(0,2);
      if(v===1){Q.box('pp',[-1.5,1.5],[-1.5,1.5],[0,12],'timber',{top:true});for(const [a,b] of [[-8,-8],[8,-8],[-8,8],[8,8]])Q.beam('lg'+a+b,[a,b,0],[a*.2,b*.2,9],'timber');
        Q.box('m',[-8,8],[-8,6],[12,27],'plank',{dw,frame:'timber'});Q.roof('m','gable','v',8,o.roofMat,{ov:1,lip:1});Q.dec('m.S','Door',.5);Q.dec('m.E','Hatch',.5,5);Q.dec('m.W','Hatch',.5,5);Q.dec('m.N','Door',.5);
        for(const a of [-2,2])Q.beam('ld'+a,[a,-8,12],[a,-15,0],'timber');Q.beam('tp',[0,-8,14],[0,-19,1],'timber');Q.box('hub',[-1.5,1.5],[6,9],[20.5,23.5],'timber',{top:true});sails(Q,0,7.5,22,18);
        Q.prop('sacks',[-13,-4]);Q.prop('cart',[14,8],1);return}
      if(v===2){Q.square('ft',[0,0],20,[0,6],'stone',{form:'flat',mat:'stone'},{dw});Q.round('m',[0,0],8,[6,26],'plank',{form:'cone',rise:8,mat:o.roofMat,o:1},{dw});
        Q.round('gl',[0,0],11,[6,7],'timber',{form:'lid',mat:'plank'});Q.dec('ft.S','Door',.5);for(const k of ['N','E','W']){Q.dec('m.'+k,'Win',.5,4);Q.dec('m.'+k,'Win',.5,12)}
        Q.box('hub',[-1.5,1.5],[7,10],[21,24],'timber',{top:true});sails(Q,0,8.5,22.5,18);Q.prop('sacks',[-13,6]);Q.prop('cart',[15,8],1);return}
      const wall=d.pick(['stone','whitewash','plank']);Q.round('mb',[0,0],9.5,[0,3],'stone',{form:'lid',mat:'stone'},{dw});
      Q.round('m',[0,0],8,[0,26],wall,{form:'cone',rise:9,mat:o.roofMat,o:1},{dw});Q.dec('m.S','Door',.5,3);for(const k of ['N','E','W']){Q.dec('m.'+k,'Win',.5,9);Q.dec('m.'+k,'Win',.5,17)}
      Q.box('st',[-3,3],[9,12],[0,2],'stone',{top:true});Q.box('hub',[-1.5,1.5],[7,10],[22,25],'timber',{top:true});sails(Q,0,8.5,23.5,19);Q.prop('sacks',[-13,4]);Q.prop('cart',[15,8],1)},
    // a watermill: stone under the people's roof, its paddle wheel turning in the race before it
    // (or its other look: a framed mill under its gable to the race, the wheel at its end in a timber-lined race, a sluice board and
    // sacks at its door)
    watermill(Q,o){const dw=Q.home('watermill','work');
      if(o.d.int(0,1)){house(Q,{w:16,d:16,c:[1,-3],z:12,form:'front',rise:7,wall:'daub',dw,door:.5,wins:1,chim:false});Q.bed([10,16],[-15,15],'water');
        Q.millWheel('wh',11,-3,5,5,'plank',3,true);Q.box('sl',[10,16],[-14,-12],[0,4],'plank',{top:true});
        Q.prop('sacks',[-10,8]);Q.prop('barrel',[-11,0],0,1.4);return}
      house(Q,{w:14,d:18,c:[3,-2],z:11,rise:6,wall:'stone',dw,door:.25,wins:1,chim:[-1,-6]});
      Q.bed([11,16],[-15,15],'water');Q.millWheel('wh',12,-2,5,5,'plank',2,true);Q.prop('sacks',[-10,6])},
    // a warehouse: long planks on a stone footing, its great doors, a loft over them with its hatch and a hoist, a crate on the rope
    warehouse(Q,o){const dw=Q.home('warehouse','store');Q.box('w',[-11,11],[-8,8],[0,12],'plank',{dw,foot:'stone'});Q.roof('w','gable','u',7,o.roofMat,{ov:1});
      Q.dec('w.S','Door2',.3);Q.dec('w.S','Win',.88,3);Q.dec('w.N','Door',.5);for(const k of ['E','W'])for(const a of [.3,.7])Q.dec('w.'+k,a<.5?'Hatch':'Win',a,4);
      Q.box('lf',[2,8],[1,8],[11,17],'plank',{});Q.roof('lf','gable','v',3,o.roofMat,{o:0,ov:1});Q.dec('lf.S','Hatch',.5,1);
      Q.box('ho',[4,6],[7,11],[16,18],'timber',{top:true});Q.box('rp',[4.5,5.5],[9.5,10.5],[10,16],'rope',{thin:true});Q.box('hc',[3.5,6.5],[8.5,11.5],[7,10],'plank',{top:true});
      Q.prop('crate',[-9,10]);Q.prop('barrel',[10,10])},

    // --- 64 px: the big buildings and the centres ---
    // a church: its west tower and steeple at the front over the door, the cross on top, a belfry; the long nave behind, lancets down
    // its sides, a chancel at the east end; headstones
    church(Q,o){const st=o.look.stone,dw=Q.home('church','worship');
      Q.box('n',[-9,14],[-9,9],[0,14],st,{dw});Q.roof('n','gable','u',9,o.roofMat,{ov:0});Q.round('ap',[14,0],6.5,[0,11],st,{form:'cone',rise:6,mat:o.roofMat,o:1},{dw});
      Q.square('tw',[-16,0],14,[0,22],st,{form:'battlements'},{dw});Q.round('sp',[-16,0],4.5,[22,24],st,{form:'cone',rise:11,mat:o.roofMat,o:1},{dw});cross(Q,'x',-16,0,33);
      Q.dec('tw.S','Door2',.5);Q.dec('tw.S','Rose',.5,12);for(const k of ['S','E','W','N'])Q.dec('tw.'+k,'Bell',.5,16);Q.dec('tw.W','Lancet',.5,9);Q.dec('tw.N','Lancet',.5,9);
      for(const k of ['S','N'])for(const a of [.12,.36,.64,.88])Q.dec('n.'+k,'Lancet2',a,4);Q.dec('n.E','Rose',.5,6);Q.dec('ap.S','Lancet',.5,3);Q.dec('ap.E','Lancet',.5,3);
      for(const [u,v] of [[-4,13],[3,14],[10,13],[20,10],[-24,10]])Q.prop('headstone',[u,v],0,1.5)},
    // a tavern: two storeys, a gable or a hip with dormers, two chimneys, its sign hanging by the door and a lantern; a back wing; a
    // yard beside it in a fence (benches and barrels, a cart) with a shed at its back
    tavern(Q,o){const d=o.d,dw=Q.home('tavern','inn',2),hip=d.chance(.5);
      const h=house(Q,{w:32,d:18,c:[-12,9],st:2,form:hip?'hip':'gable',rise:9,dw,door:.5,doorKind:'Door2',wins:4,chim:[-24,8],pick:['WinF','WinS']});Q.chim([0,8],18,30,3);
      Q.dec('h.S','Sign',.62,11);Q.dec('h.S','Lamp',.38,8);if(!hip){dormer(Q,'d1',h.u,h.v,h.z,-19);dormer(Q,'d2',h.u,h.v,h.z,-5)}
      house(Q,{n:'bw',w:16,d:14,c:[-20,-8],z:12,dw,door:.5,wins:1,chim:false});
      Q.fence([[8,18],[28,18],[28,-14]],[[14,20,0]],3);shed(Q,'sh',[18,-19],16,10,9,o.roofMat);
      Q.prop('bench',[14,6]);Q.prop('bench',[21,11]);Q.prop('trough',[22,-3]);Q.prop('barrel',[25,4]);Q.prop('barrel',[11,-6])},
    // a longhouse: long and low under a steep roof (the country's), its door in the middle, finials; an annex, a shed behind,
    // woodpile and hay
    longhouse(Q,o){const d=o.d,dw=Q.home('longhouse','home');house(Q,{w:44,d:18,c:[-2,7],z:12,rise:9,dw,finial:1,fmat:o.look.finial,door:.5,doorKind:'Door2',wins:4,chim:[-2,5],back:'door'});
      lean(Q,'an',[20,27],[1,15],9,o.roofMat);shed(Q,'sh',[-14,-19],14,9,9,o.roofMat);Q.prop('woodpile',[12,-17],0);Q.prop('hay',[24,-14]);Q.prop('cart',[-24,22],1)},
    /* a keep (straight on; the owner, 2026-12-26: "Redesign the castles buildings and structure since current castle looks so flat": it
       was one square tower and a cottage beside it on an empty lawn): the great tower on its sloped foot, ledges at its floors, a turret
       at each corner over its battlements, its door in a crenellated forebuilding before it; the great hall beside it, buttressed
       between its tall windows, and the chapel's gable coming forward at its end, a stair turret where they meet. Its towers under
       cones, the great tower too is roofed: a steep roof rising inside its battlements (the owner, 2026-11-10: "the castle building
       looks a bit odd for the balcony vs tower roof"). Walls by its fortification. Every seat here near as deep as it is wide (the owner,
       2026-12-27: "the some castles or lord house buildings are only wide but depth is too short"): the keep's hall 14 deep before, 22
       now, a village's 16 and 22, a capital's palace 28 and 38, a fort's 16 and 26 (tests/buildmodels.js: a seat's depth) */
    keep(Q,o){const d=o.d,st=o.look.fort,cone=o.look.cones&&d.chance(.7),f=o.fort|0,dw=Q.home('keep','hall',3),L=d.chance(.5)?-1:1,U=(a,b)=>L>0?[a,b]:[-b,-a],at=t=>L>0?t:1-t,cap=r=>cone?{form:'cone',rise:r,mat:o.roofMat}:Object.assign({mat:st},TURRET);Q.flag=true;Q.ground='cobble';
      Q.box('df',U(-.5,22.5),[-28.5,-4.5],[0,4],st,{top:true});Q.square('dj',[L*11,-16.5],22,[0,33],st,{form:'battlements'},{dw});for(const z of [13,24])Q.box('dl'+z,U(-.8,22.8),[-28.3,-4.7],[z,z+1.5],st,{thin:true,top:true});
      if(cone)Q.square('djr',[L*11,-16.5],16,[31,35],st,{form:'pyramid',rise:11,mat:o.roofMat},{dw});
      for(const a of [-1,1]){Q.round('dt'+a,[L*11+a*11,-5.5],3,[0,cone?39:37],st,cap(8),{dw});Q.round('du'+a,[L*11+a*11,-27.5],3,[0,cone?38:36],st,cap(7),{dw})}
      Q.box('fb',U(5,17),[-6,5],[0,13],st,{dw});Q.roof('fb','flat',null,0,st,{parapet:1.5,merlons:true});Q.dec('fb.S','Door2',.5);
      Q.dec('dj.S','Lancet2',.5,17);Q.dec('dj.S','Lancet',.5,27);for(const k of ['E','W','N'])for(const z of [16,26])Q.dec('dj.'+k,'Lancet',.5,z);
      Q.box('hl',U(-23,1),[-29,-7],[0,16],st,{dw});Q.roof('hl','gable','u',13,o.roofMat,{finial:1});for(const t of [.55,.92])Q.dec('hl.S','Lancet2',at(t),5);Q.dec('hl.S','Door',at(.73));for(const t of [.2,.5,.8])Q.dec('hl.N','Lancet2',t,5);
      for(const u of [-8,-2.6])Q.box('hb'+u,U(u-.8,u+.8),[-7,-5.4],[0,12],st,{top:true});for(const u of [-22,-15,-8,-2])Q.box('hc'+u,U(u-.8,u+.8),[-30.4,-29],[0,12],st,{top:true});Q.chim([L*-17,-23],16,32);
      Q.box('ch',U(-24,-13),[-9,13],[0,12],st,{dw});Q.roof('ch','gable','v',9,o.roofMat,{finial:1});Q.dec('ch.S','Lancet2',.5,3);Q.dec('ch.S','Lancet',.5,12,true);
      {const e=L>0?'W':'E',q=L>0?'E':'W';for(const t of [.2,.5,.8]){Q.dec('ch.'+e,'Lancet',t,4)}Q.dec('ch.'+q,'Lancet',.7,4)}for(const u of [-24,-13])for(const v of [12.2,5.5,-1.5])Q.box('cb'+u+v,U(u-1.4,u+1.4),[v-1,v+1],[0,9],st,{top:true});
      Q.round('sr',[L*-12.5,-6.5],3,[0,22],st,cap(8),{dw});Q.dec('sr.S','Slit',.5,14);
      if(f)curtain(Q,-27,27,-30,26,f,cone,1);else Q.prop('barrel',[L*21,2])},
    // a gatehouse (straight on): a gate arch with its portcullis in a block between two great towers, battlements, walls either side
    gatehouse(Q,o){const d=o.d,st=o.look.fort,cone=o.look.cones&&d.chance(.7),dw=Q.home('gatehouse','defence');Q.flag=true;
      Q.box('g',[-9,9],[-8,8],[0,24],st,{dw});Q.roof('g','flat',null,0,st,{parapet:2,merlons:true});Q.dec('g.S','Gate',.5);Q.dec('g.S','Slit',.25,18);Q.dec('g.S','Slit',.75,18);
      for(const s of [-1,1]){Q.round('t'+s,[s*16,0],8,[0,30],st,cone?{form:'cone',rise:11,mat:o.roofMat}:{form:'lid',mat:st},{dw});Q.dec('t'+s+'.S','Slit',.5,10);Q.dec('t'+s+'.S','Slit',.5,20);
        Q.box('w'+s,s<0?[-30,-23]:[23,30],[-4,4],[0,18],st,{top:true});for(let k=0;k<3;k++){const a=s*(24+k*2.5);Q.box('m'+s+k,[a-.75,a+.75],[3,4],[18,20],st,{top:true})}}Q.marks.gate=[0,8,0]},
    // a village's centre (straight on): its culture's hall at the back (look.village), the green with the village's
    // goods; fortified, a palisade of stakes round it all, its gate at the front
    village(Q,o){const f=(o.fort|0)>0,V=o.look.village,dw=Q.home('village','hall',1);Q.flag=true;
      house(Q,{n:'hl',w:32,d:22,c:[0,-15.5],z:12,rise:V.rise&&V.rise+3,form:V.form,dw,finial:1,fmat:V.fmat||o.look.finial,door:.5,doorKind:V.door,wins:4,wall:V.wall||o.wall,
        chim:Array.isArray(V.chim)?V.chim.slice():V.chim,foot:V.foot,pick:V.pick,win:V.win,vmat:V.vmat,prof:V.prof});hallDeck(Q,'hd',0,-4.5,{wall:V.wall||o.wall,post:V.post});
      if(V.lamp)Q.dec('hl.S',...V.lamp);

      const g=V.goods;Q.prop(g[0],[12,8]);Q.prop(g[1],[16,14]);
      if(f){const e=29,b=27;for(const [n,u,v] of [['pN',[-e,e],[-b-3,-b-1]],['pW',[-e,-e+2],[-b-3,b]],['pE',[e-2,e],[-b-3,b]],['pS0',[-e,-5],[b-2,b]],['pS1',[5,e],[b-2,b]]])Q.box(n,u,v,[0,8],'stakes',{top:true,topMat:'log'});
        for(const s of [-1,1])Q.box('gp'+s,s<0?[-7,-5]:[5,7],[b-3,b],[0,11],'log',{top:true});Q.marks.gate=[0,b,0]}else Q.marks.gate=[0,28,0]},
    /* a citadel (straight on; a capital's at 128, spec.capital): a palace across the back between two great round towers, a gabled
       porch with its great door and window in its middle, two wings coming forward round a court with its fountain, a turret at each
       wing's front corner, ledges and buttresses down its walls, the great tower rising behind it all (a capital's under four
       turrets); walls by its fortification. (2026-12-26, as the keep: it was one long house between two bare drums) */
    citadel(Q,o){const d=o.d,k=o.capital?2:1,kz=o.capital?1.6:1,st=o.look.fort,cone=o.look.cones&&d.chance(.7),f=o.fort|0,dw=Q.home('citadel','hall',3),cap=r=>cone?{form:'cone',rise:r,mat:o.roofMat}:Object.assign({mat:st},TURRET);Q.flag=true;Q.ground='cobble';
      const Z=z=>Math.round(z*kz),hip=d.chance(.5),v0=-26.5*k,v1=-7.5*k;Q.box('pf',[-16.8*k,16.8*k],[v0-1,v1+1],[0,3],st,{top:true});Q.box('pl',[-16*k,16*k],[v0,v1],[0,Z(17)],st,{dw});Q.roof('pl',hip?'hip':'gable','u',Z(12),o.roofMat,{finial:1});
      Q.box('pll',[-16*k-.8,16*k+.8],[v0-.8,v1+.8],[Z(10),Z(10)+1.5],st,{thin:true,top:true});
      Q.box('pc',[-5*k,5*k],[v1,v1+5*k],[0,Z(15)],st,{dw});Q.roof('pc','gable','v',Z(8),o.roofMat,{finial:1});Q.dec('pc.S','Door2',.5);Q.dec('pc.S','Lancet2',.5,Z(15)+1,true);
      for(const s of [-1,1]){Q.box('pb'+s,s<0?[-5*k-1,-5*k+1.4]:[5*k-1.4,5*k+1],[v1+5*k-1,v1+5*k+1.4],[0,Z(12)],st,{top:true});for(const a of k>1?[.24,.31]:[.28])Q.dec('pl.S','Lancet2',s<0?a:1-a,Z(3));
        const u=s<0?[-20*k,-10*k]:[10*k,20*k],n='wg'+s;Q.box(n,u,[v1-2*k,v1+15*k],[0,Z(12)],st,{dw});Q.roof(n,'gable','v',Z(8),o.roofMat,{finial:1});
        Q.dec(n+'.S','Lancet2',.5,Z(4));Q.dec(n+'.S','Lancet',.5,Z(12)+1,true);for(const e of ['E','W'])for(const a of k>1?[.3,.47,.64,.81]:[.4,.75])Q.dec(n+'.'+e,'Lancet2',a,Z(3));
        for(const a of k>1?[-1,4,9,13]:[4,9])Q.box(n+'b'+a,s<0?[-20*k-1.4,-20*k]:[20*k,20*k+1.4],[v1+a*k-1,v1+a*k+1],[0,Z(9)],st,{top:true});
        Q.round('wt'+s,[s*20*k,v1+15*k],2.4*k,[0,Z(16)],st,cap(Z(6)),{dw});Q.dec('wt'+s+'.S','Slit',.5,Z(9));
        Q.round('pg'+s,[s*19*k,-20*k],5*k+1,[0,Z(4)],st,{form:'lid',mat:st});Q.round('pt'+s,[s*19*k,-20*k],5*k,[0,Z(29)],st,cap(Z(11)),{dw});Q.round('pr'+s,[s*19*k,-20*k],5*k+.8,[Z(20),Z(20)+1.5],st,{form:'lid',mat:st});Q.dec('pt'+s+'.S','Lancet',.5,Z(22))}
      for(const a of k>1?[.1,.3,.5,.7,.9]:[.2,.5,.8])Q.dec('pl.N','Lancet2',a,Z(4));
      if(o.capital){Q.square('dj',[0,-40],26,[0,Z(36)],st,{form:'battlements'},{dw});for(const z of [20,30])Q.box('dl'+z,[-14,14],[-54,-26],[Z(z)-2,Z(z)],st,{thin:true,top:true});if(cone)Q.square('djr',[0,-40],18,[Z(36)-2,Z(36)+2],st,{form:'pyramid',rise:14,mat:o.roofMat},{dw});
        for(const s of [-1,1]){Q.round('dt'+s,[s*13,-28],4,[0,Z(cone?43:41)],st,cap(12),{dw});Q.round('du'+s,[s*13,-52],4,[0,Z(cone?42:40)],st,cap(11),{dw})}Q.dec('dj.S','Lancet2',.5,Z(31));for(const e of ['E','W','N'])for(const z of [16,25])Q.dec('dj.'+e,'Lancet2',.5,Z(z))}
      else{Q.square('dj',[0,-21],13,[0,30],st,{form:'battlements'},{dw});if(cone)Q.square('djr',[0,-21],9,[28,31],st,{form:'pyramid',rise:9,mat:o.roofMat},{dw});for(const e of ['E','W','N'])Q.dec('dj.'+e,'Lancet',.5,21)}
      Q.round('ft',[0,11*k],3.5*k,[0,2],'stone',{form:'water'});Q.round('fp',[0,11*k],1.2,[0,6],'stone',{form:'lid',mat:'stone'});
      if(f||o.capital&&!o.ring)curtain(Q,-27*k,27*k,(o.capital?-56:-30),27*k,f||3,cone,k)},

    // --- 32 px: work places ---
    // a mine head: a tall timber headframe (two A-frames of 2 px legs, braced) with its winch wheel on top over the shaft's collar and
    // its winch house; or a timbered adit (posts, a lintel and a little roof) into a rocky hill; rails out of it with a cart of ore, a
    // spoil heap, a lantern
    minehead(Q,o){const d=o.d,rk={desert:'sandrock',swamp:'darkrock'}[o.env]||'rock',moss=o.env==='desert'?0:.35,dw=Q.home('minehead','work');
      if(d.chance(.5)){Q.box('col',[-4,4],[-3,3],[0,2],'stone',{top:true,topMat:'iron',dw});
        for(const s of [-1,1]){for(const b of [-2,2])Q.beam('p'+s+b,[s*5,b,0],[s*5,b,11],'timber');Q.beam('k'+s,[s*5,-2,10],[s*5,-8,0],'timber');Q.beam('x'+s,[s*5,-2,5],[s*5,2,5],'timber')}
        Q.box('ax',[-6,6],[-2,2],[12,13],'timber',{top:true});Q.wheel('ww',0,-1.5,17,5,'iron',3);Q.box('rope',[-.5,.5],[-.5,.5],[2,12],'rope',{thin:true});Q.box('bk',[-1,1],[-1,1],[4,6],'iron',{top:true});
        shed(Q,'wh',[10,-3],8,9,9,o.roofMat,dw);Q.dec('wh.S','Win',.8,3);Q.beam('rw',[4,0,17],[8,-3,10],'rope',1);Q.rails('r',4,11,0,false);Q.prop('minecart',[0,8.5],0,2)}
      else{crag(Q,'h',[0,-6],10,4,9,rk,moss,o.seed);crag(Q,'h2',[-9,-2],6,3,6,rk,moss,o.seed+1);Q.box('a',[-5,5],[-2,4],[0,12],rk,{dw,top:true});crag(Q,'h3',[0,0],6,11,4,rk,moss,o.seed+2);Q.dec('a.S','Adit',.5,0);
        for(const s of [-1,1])Q.beam('po'+s,[s*4.5,5,0],[s*4.5,5,10],'timber');Q.box('lt',[-6.5,6.5],[3.5,6.5],[11,13],'timber',{top:true});Q.box('pr',[-6.5,6.5],[2,7],[13,14],'plank',{thin:true});Q.roof('pr','gable','u',3,o.roofMat,{o:0,ov:0,lip:1});
        Q.rails('r',6,13,0,false);Q.prop('minecart',[0,12],0,1.5);Q.prop('lantern',[7,7],0,1.5)}
      Q.prop('spoil',[-10,8],0,2);Q.prop('boulder',[9,10],0,1.5)},
    /* a bandits' dugout (the owner, 2026-12-19, of a bandit lair on open ground: "Some bandit lair looks like a mine or production
       building"; it was the mine's head, headframe and winch wheel or an adit with its rails and cart): a low hump of earth grassed
       over, its hole dug low in its face and propped with rough logs, brush heaped on the log across it to hide it, a short fence of
       sharpened stakes either side of the way in, a fire before it and what they took (sacks, a barrel, a crate). No rails, no cart,
       no spoil heap: nothing a miner leaves. Sand in the desert, mud in the swamp */
    lairhole(Q,o){const d=o.d,s=o.seed,earth={desert:'sandrock',swamp:'mud'}[o.env]||'soil',grass=o.env==='desert'?0:o.env==='swamp'?.6:.9,L=d.chance(.5)?-1:1;
      crag(Q,'h',[0,-8],10,4,6,earth,grass,s);crag(Q,'h2',[L*-9,-5],6,3,4,earth,grass,s+1);
      Q.box('a',[-4,4],[-1,3],[0,7],earth,{top:true,topMat:earth});Q.dec('a.S','Cave2',.5,0);crag(Q,'h3',[L*6,-5],5,7,3,earth,grass,s+2);
      for(const x of [-5,3.5])Q.box('po'+x,[x,x+1.5],[3,4.5],[0,7],'log',{top:true,topMat:'logend'});Q.box('lt',[-6,6],[3,4.5],[7,8.5],'log',{top:true,topMat:'logend'});
      Q.round('br',[L*-1,1],4.5,[8,9],'bark',{form:'cone',rise:2,mat:'bark',o:0},{rough:.8,rs:s+3});
      for(const [n,u,v] of [['sW',[-14,-9],[7,8]],['sE',[9,14],[7,8]]])Q.box(n,u,v,[0,4],'stakes',{top:true,topMat:'log'});
      Q.prop('firepit',[L*-6,12],0,1.2);Q.prop('logs',[L*-10,13],0,.7);Q.prop('sacks',[L*9,10],0,1.2);Q.prop('barrel',[L*12,9],0,1.2);Q.prop('crate',[L*7,13],0,1)},
    // a lumber shed: an open shed on posts under a single slope, logs stacked inside, its door at the back, a stump with its axe, a pile
    lumbershed(Q,o){const dw=Q.home('lumbershed','work');Q.box('bk',[-10,10],[-8,-6],[0,11],'plank',{dw,foot:'stone'});Q.dec('bk.S','Door',.85);Q.dec('bk.N','Door',.5);
      for(const a of [-10,-1,8.5])Q.box('po'+a,[a,a+1.5],[6,7.5],[0,10],'timber',{top:true});for(const s of [-1,1])Q.box('sw'+s,s<0?[-10,-8.5]:[8.5,10],[-6,6],[0,6],'plank',{top:true});
      Q.box('rf',[-10,10],[-8,7.5],[10,11],'log',{thin:true});Q.roof('rf','shed','u',4,o.roofMat,{o:1,hi:'b0'});
      Q.prop('logs',[-5,-3],0,1.5);Q.prop('logs',[1,-3],0,1.5);Q.prop('logs',[-2,-3],0,1.5,4.5);Q.prop('stump',[-7,11]);Q.box('ax',[-6,-4],[10,12],[4,5],'iron',{top:true});Q.prop('logs',[6,11],0,1)},
    // a crane: a stone plinth, an upright mast of dark timber braced, its jib of lighter timber angled up and out (slewed half round, so
    // it reaches out in every view), a rope of light fibre to an iron block and hook, a cut stone hanging; its winch hut, blocks below
    crane(Q,o){const d=o.d,dw=Q.home('crane','work');shed(Q,'hs',[-6,-3],8,10,8,o.roofMat,dw);Q.dec('hs.E','Win',.5,3);
      Q.box('pl',[0,4],[-2,2],[0,3],'stone',{top:true});Q.box('ms',[1,3],[-1,1],[3,18],'timber',{top:true});
      Q.beam('b0',[-.5,0,3],[1,0,10],'timber');Q.beam('b1',[4.5,0,3],[3,0,10],'timber');Q.beam('b2',[2,-2.5,3],[2,-1,10],'timber');Q.beam('b3',[2,2.5,3],[2,1,10],'timber');
      Q.beam('jb',[3,1,14],[8,7,20],'plank');Q.beam('st',[3,1,8],[5.5,4,16],'plank');Q.box('rp',[7.5,8.5],[6.5,7.5],[12,20],'rope',{thin:true});
      Q.box('hk',[7,9],[6,8],[10,12],'iron',{top:true});Q.box('ld',[5.5,10.5],[4.5,9.5],[5,9],'stone',{top:true});
      Q.prop('block',[0,7],1,2);Q.prop('block',[-3.5,9.5],0,1.5);if(d.chance(.5))Q.prop('block',[4,11.5],0,1.2);Q.box('wn',[-1,3],[3,5],[0,3],'plank',{top:true});Q.box('wh',[0,2],[5,6],[1,4],'iron',{top:true})},

    // --- sites ---
    /* ruins (the owner, 2026-12-26: "Go for ruins"; a named Old Watchfort was one broken arch two men tall): 64 px, a place a band
       can stand in, in the form its name asks (o.form, RUIN_FORMS; by its dice without one). A fort: a round tower's stump three
       men tall in the corner of its broken curtain wall, the gate's arch standing in the front wall, an old hall's footing in the
       court. A gate: its arch between two broken towers, the wall running off both ways and a return of it back. A hall: roofless, its tall gable end and
       its window, the stumps of its arcade inside, its door's arch. A temple: its stepped platform, a row of columns under what is
       left of their lintel, an altar. A barrow: a grassed mound, its portal of great stones, standing stones round it. Ivy, moss,
       fallen blocks. Its parts' names are the map's 3D details' (gfx/sites3d.js stonework): tw, a, bp, s0-s2, ln, the walls b c e w */
    ruins(Q,o){const CORE=8,d=o.d,st=o.look.fieldstone,rk={desert:'sandrock',swamp:'darkrock'}[o.env]||'rock',form=RUIN_FORMS.includes(o.form)?o.form:d.pick(RUIN_FORMS),L=d.chance(.5)?-1:1,ms=o.env==='desert'?rk:'moss';Q.role='ruins';
      const U=(a,b)=>L>0?[a,b]:[-b,-a],mo={top:true,topMat:ms},ivy=(on,at,z)=>{if(o.env!=='desert'&&d.chance(.6))Q.dec(on,'Ivy',at,z)};
      // (a broken wall: pieces along it, each its own height, every other one mossed, a low stump its rough core with the facing
      // gone; i0 its first piece's number)
      const wall=(n,u,v,hs,i0=0)=>{const A=u[1]-u[0]>v[1]-v[0],a0=A?u[0]:v[0],a1=A?u[1]:v[1],k=hs.length;hs.forEach((h,i)=>{const s=[a0+(a1-a0)*i/k,a0+(a1-a0)*(i+1)/k];Q.box(n+(i0+i),A?s:u,A?v:s,[0,h],h<=CORE?rk:st,{top:true,topMat:i%2?ms:h<=CORE?rk:st})})};
      // (fallen stones; in the desert no boulder, which is mossed)
      const rubble=pts=>{for(const [x,y,k,t] of pts)Q.prop(t&&o.env!=='desert'?t:'block',[L*x,y],k>1.4?1:0,k)};
      if(form==='fort'){const h=d.int(24,29);Q.round('tw',[L*-13,-12],9,[0,h],st,{form:'lid',mat:ms});Q.dec('tw.S','Arch',.5,0);ivy('tw.S',.8,6);
        wall('e',U(-5,22),[-23,-20],L>0?[d.int(11,14),d.int(6,9),d.int(3,5),d.int(7,10)]:[d.int(7,10),d.int(3,5),d.int(6,9),d.int(11,14)]);wall('c',U(19,22),[-20,18],[d.int(8,11),d.int(4,6),2,d.int(6,9),d.int(10,12)]);
        Q.box('a',U(-8,12),[18,21],[0,d.int(15,17)],st,mo);Q.dec('a.S','Arch',.5,0);Q.dec('a.N','Arch',.5,0);ivy('a.S',.15,3);
        wall('b',U(12,22),[18,21],L>0?[d.int(9,12),d.int(5,8)]:[d.int(5,8),d.int(9,12)]);wall('w',U(-22,-8),[18,21],L>0?[d.int(3,5),d.int(7,10)]:[d.int(7,10),d.int(3,5)]);wall('w',U(-22,-19),[-4,18],[d.int(8,11),3,d.int(5,8)],2);
        Q.box('k',U(4,16),[-16,-6],[0,d.int(2,4)],rk,mo);rubble([[2,4,1.6],[10,8,1.3],[-12,8,1.5],[-4,25,1.2],[14,26,1.4,'boulder']]);return}
      if(form==='gate'){const h=d.int(20,23);Q.box('a',[-9,9],[4,10],[0,h],st,mo);Q.dec('a.S','Arch',.5,0);Q.dec('a.N','Arch',.5,0);ivy('a.S',.12,8);
        Q.box('c8',U(-18,-9),[2,12],[0,h+d.int(4,7)],st,mo);Q.dec('c8.S','Slit',.5,h-8);Q.box('c9',U(9,18),[2,12],[0,d.int(9,13)],st,mo);
        wall('b',U(18,26),[5,9],L>0?[d.int(10,13),d.int(5,8),3]:[3,d.int(5,8),d.int(10,13)]);wall('w',U(-26,-18),[5,9],L>0?[d.int(4,6),d.int(9,12)]:[d.int(9,12),d.int(4,6)]);
        wall('e',U(-26,-22),[-21,5],[d.int(6,9),d.int(2,4),d.int(5,8)]);rubble([[13,16,1.7],[16,21,1.3],[-6,18,1.4],[7,-4,1.5],[-14,-8,1.3],[20,-12,1.5,'boulder'],[-21,21,1.3,'boulder']]);return}
      if(form==='hall'){const g=d.int(25,29),hs=[[d.int(13,15),d.int(9,12),d.int(4,6),d.int(8,11),d.int(11,13)],[d.int(10,13),d.int(3,5),d.int(6,9),2,d.int(7,10)]];
        Q.box('g0',[-13,13],[-23,-20],[0,14],st,{top:true});Q.box('g1',[-9,9],[-23,-20],[14,g-5],st,mo);Q.box('g2',[-4.5,4.5],[-23,-20],[g-5,g],st,mo);Q.dec('g0.S','Arch',.5,5);Q.dec('g0.N','Arch',.5,5);
        ivy('g0.S',.85,2);wall('b',[-16,-13],[-23,19],hs[L>0?0:1]);wall('c',[13,16],[-23,19],hs[L>0?1:0]);
        Q.box('a',[-9,9],[19,22],[0,d.int(13,15)],st,mo);Q.dec('a.S','Arch',.5,0);Q.dec('a.N','Arch',.5,0);wall('e',[9,16],[19,22],[d.int(5,9)]);wall('w',[-16,-9],[19,22],[d.int(7,11)]);
        for(const [i,x] of [-6,6].entries())for(const [j,y] of [-12,-1,10].entries()){const br=d.chance(.7);column(Q,'c'+i+j,[x,y],br?d.int(3,8):13,st,br,1.4,ms)}
        rubble([[0,4,1.5],[2,-8,1.3],[-20,22,1.4],[21,14,1.3,'boulder']]);return}
      if(form==='temple'){Q.box('s0',[-24,24],[-20,20],[0,2],rk,{top:true});Q.box('s1',[-20,20],[-18,13],[2,4],rk,{top:true});Q.box('s2',[-16,16],[-16,6],[4,6],rk,{top:true});
        Q.lift=6;const full=[];for(const [i,x] of [-12,-4,4,12].entries()){const br=(i===0||i===3)&&d.chance(.6);if(!br)full.push(x);column(Q,'c'+i+'0',[x,2],br?d.int(5,10):17,st,br,1.7,ms)}
        Q.box('ln',[full[0]-3,full[full.length-1]+3],[.3,3.7],[17,19],st,mo);for(const [i,x] of [-12,-4,4,12].entries())column(Q,'c'+i+'1',[x,-12],d.int(3,9),st,true,1.7,ms);
        Q.box('alt',[-3.5,3.5],[-8,-4],[0,3],st,mo);Q.lift=0;ivy('s0.S',.82,0);rubble([[-21,24,1.5],[18,24,1.3],[26,10,1.4,'boulder'],[-27,-6,1.3,'boulder']]);return}
      // (a barrow; a desert's a cairn of its rock)
      const turf=o.env==='desert'?'sandrock':'moss';Q.round('md',[0,-6],19,[0,3],o.env==='desert'?'sandrock':'soil',{form:'cone',rise:9,mat:turf,o:0,lip:0},{rough:.25,rs:o.seed});
      Q.box('bp',[-6.5,6.5],[9,15],[0,11],st,mo);Q.dec('bp.S','Arch',.5,0);
      for(let k=0;k<11;k++){const t=(k+.5)/11*Math.PI*2,x=Math.sin(t)*25,y=-5-Math.cos(t)*23;if(Math.abs(x)<9&&y>0)continue;const fallen=d.chance(.2),h=fallen?1.5:d.int(5,9);
        Q.box('ks'+k,[x-(fallen?3:1.5),x+(fallen?3:1.5)],[y-1.2,y+1.2],[0,h],rk,mo)}
      rubble([[11,19,1.3],[-13,21,1.4,'boulder']])},
    // a cave: a natural outcrop, rough lumps of rock (never a dome, an arch or symmetry), its uneven dark mouth in a jagged face, grass
    // and moss on its crown, scree at its foot; sandstone in the desert, dark rock in the swamp, grey granite (the frost's snow on it)
    // (one of four by its seed: an outcrop; a tall cliff face hung with ivy, a crag jutting over its mouth; a low wide mound, its mouth
    // a long dark slot; a mouth between twin crags, bones before it)
    cave(Q,o){const d=o.d,rk={desert:'sandrock',swamp:'darkrock'}[o.env]||'rock',moss=o.env==='desert'||o.env==='frost'?0:o.env==='swamp'?.5:.35,s=o.seed,L=d.chance(.5)?-1:1,v=d.int(0,3);Q.role='cave';
      const scree=pts=>{for(const [a,b,k] of pts)Q.prop('boulder',[a*L,b],0,k);if(o.env==='swamp')Q.bed([-6,6],[10,14],'water')};
      // (its mouth, low in the rock's face (the owner, 2026-12-03: "make a caves not look like a man-made"): a dark opening, rough
      // lumps of rock either side of it and a lip of rock over it, so no straight edge nor flat top shows round it)
      const mouth=(x,y,w,h)=>{Q.box('f0',[x-w,x+w],[y,y+2],[0,h],rk,{top:true,topMat:rk});Q.dec('f0.S','Cave2',.5,0);
        crag(Q,'jl',[x-w-3.2,y-.4],3.2,h,3,rk,moss,s+5);crag(Q,'jr',[x+w+3,y-.2],3,h-1,3,rk,moss,s+6);crag(Q,'lip',[x,y-w-.2],w+1.6,h-1,4,rk,moss,s+7)};
      if(v===1){crag(Q,'m',[0,-9.5],12,12,6,rk,moss,s);crag(Q,'m2',[L*10,-5],6,7,5,rk,moss,s+1);mouth(0,5.5,5,6);
        scree([[-10,7,1.3],[9,8,1.2],[-5,9,.8],[4,10,.7]]);return}
      if(v===2){crag(Q,'m',[L*-2,-5.5],10,4,5,rk,moss,s);crag(Q,'m2',[L*8,-2],7,3,4,rk,moss,s+1);crag(Q,'m3',[-L*10,0],5,2,3,rk,moss,s+2);mouth(L*-1,7.5,3.5,4);
        if(o.env!=='desert')Q.prop('stump',[L*9,6],0,1.2);scree([[-10,11,1],[8,11,1.2],[12,6,.9]]);return}
      if(v===3){crag(Q,'l',[-8,-4],7,9,8,rk,moss,s);crag(Q,'r',[8,-5],7.5,10,9,rk,moss,s+1);crag(Q,'b',[0,-9],7,8,6,rk,moss,s+2);mouth(0,2.5,3.5,6);
        scree([[-11,7,1.3],[11,8,1.2],[-6,10,.7],[5,10,.6]]);return}
      crag(Q,'m',[L*2,-6],10,7,10,rk,moss,s);crag(Q,'m2',[-L*8,-7],6,5,6,rk,moss,s+1);crag(Q,'m3',[L*9,-2],5.5,3,5,rk,moss,s+2);mouth(0,3.5,4,6);
      scree([[-9,7,1.2],[7,8,1.5],[-4,9,.8],[10,4,.9],[3,10,.7]])},
    /* a crypt (the owner, 2026-12-03: undead "in the ruins or caves or dungeons, crypts"), one of three by its seed (seed % 3, as the
       site names it: prototype/js/world/sites.js CRYPT_NAMES): a mausoleum, a
       stone house of the dead on a plinth under a stone gable, its dark door, headstones before it; a barrow, a long grassed mound,
       standing stones flanking its stone-framed mouth; a dungeon's sunken stair, a block of old masonry round a dark way down, broken
       columns either side. Sandstone in the desert, dark rock in the swamp; moss, ivy and bones */
    crypt(Q,o){const d=o.d,st=o.look.fieldstone,rk={desert:'sandrock',swamp:'darkrock'}[o.env]||'rock',moss=o.env==='desert'?rk:'moss',v=((o.seed|0)%3+3)%3;Q.role='crypt';
      if(v===0){Q.box('pl',[-9,9],[-8,6],[0,1.5],rk,{top:true,topMat:moss});Q.box('h',[-6,6],[-7,3],[1.5,11],st,{top:true});Q.roof('h','gable','v',4,st,{ov:1});
        Q.dec('h.S','Arch',.5,1.5);if(d.chance(.7))Q.dec('h.E','Ivy',.4,3);
        for(const [a,b] of [[-10,9],[-5,10],[5,10],[10,8]])if(d.chance(.8))Q.prop('headstone',[a,b],d.int(0,1),1.2);Q.prop('tusk',[d.int(-3,3),9],0,.9);return}
      if(v===1){crag(Q,'m',[0,-5],9,5,3,o.env==='desert'?rk:'moss',0,o.seed);Q.box('f',[-4.5,4.5],[3,7],[0,8],st,{top:true,topMat:moss});Q.dec('f.S','Cave',.5,0);
        for(const [a,h] of [[-7.5,8],[7.5,7]])Q.round('s'+a,[a,7],1.3,[0,h-1.5],rk,{form:'cone',rise:2,mat:rk,o:0,lip:0},{rough:.6,rs:o.seed+a});
        Q.prop('tusk',[-3,9],1,1);Q.prop('boulder',[9,9],0,1);return}
      Q.box('pl',[-10,10],[-7,7],[0,2],rk,{top:true,topMat:moss});Q.box('f',[-6,6],[-3,4],[2,12],st,{top:true,topMat:moss});Q.dec('f.S','Arch',.5,0);Q.box('st',[-3,3],[4,7],[0,2],st,{top:true});
      column(Q,'l',[-8,2],d.int(7,10),st,true,1.1);column(Q,'r',[8,2],d.int(9,12),st,d.chance(.5),1.1);
      Q.prop('block',[-6,9],1,1.3);Q.prop('headstone',[6,9],0,1.2);Q.prop('tusk',[1,10],0,.9)}
  };
  // the centres stand straight on; the rest have 4 facings
  const FRONT=['keep','citadel','gatehouse','village'];PX.MODEL_FRONT=FRONT;const SITES=['ruins','shrine','cave','crypt','lairhole'];PX.MODEL_SITES=SITES;
  // (the forms a ruin takes: spec.form, a ruin's name's in the game (world/sites.js RUIN_FORM))
  // an open turret's top: a floor inside a ring parapet with its merlons (model.js crownRing)
  const TURRET={form:'crown',ph:1.5,t:1.2,ml:2,mh:2,gap:2,ts:1,o:1};
  const RUIN_FORMS=['fort','gate','hall','temple','barrow'];PX.RUIN_FORMS=RUIN_FORMS;

  /* the cultures' styles (PX.registerBuildStyle, at the end): a culture's style table is LOOK0 with the cultures it builds on (from)
     and then its own laid over it, and in a climate that climate's overrides over that; its plans its own, else its from's, else
     the generic ones here. A culture with no style registered builds the generic */
  const STYLES={},LOOKS=new Map();
  const over=(a,b)=>{const r=Object.assign({},a);for(const k in b){const x=b[k],y=a[k],obj=v=>v&&typeof v==='object'&&!Array.isArray(v);r[k]=obj(x)&&obj(y)?Object.assign({},y,x):x}return r};
  // a culture's line: itself, then the culture it builds on, and so on
  const line=c=>{const r=[];for(let s=STYLES[c];s&&!r.includes(s);s=STYLES[s.from])r.push(s);return r};
  function lookOf(c,env){const id=c+'/'+(env||'');let l=LOOKS.get(id);if(l)return l;
    if(env){const b=lookOf(c);l=b[env]&&typeof b[env]==='object'?over(b,b[env]):b}else l=line(c).reverse().reduce((a,s)=>over(a,s.look||{}),LOOK0);LOOKS.set(id,l);return l}
  // a culture's own plan for a type, a cluster or a centre (k 'types', 'clusters' or 'centres'), else its from's, else null
  const ownOf=(c,k,n)=>{for(const s of line(c))if(s[k]&&s[k][n])return s[k][n];return null};
  // a spec's people (as given, else its culture's people, else human) and its culture (as given, else its people's own)
  const peopleOf=spec=>CULTURE_OF[spec.people]?spec.people:CULTURE_OF[spec.style]?spec.style:STYLES[spec.culture]?lookOf(spec.culture).people:'human';
  const cultureOf=spec=>STYLES[spec.culture]?spec.culture:CULTURE_OF[peopleOf(spec)];
  /* each type's dice salt: its place in this list (the types as they stood on 2026-10-22: never reorder it), else (a type added since)
     a number from its name, so one culture's new type never moves another's dice; the clusters' the same */
  const SALT=('well,signpost,shrine,tent,wagon,cart,stall,haystack,woodpile,fence,crates,barrels,cottage,townhouse,fisherhut,chapel,tower,yurt,hidehall,smithy,forge,barn,granary,windmill,watermill,warehouse,watchtower,treehouse,elfhall,'+
      'spire,stonehall,church,tavern,longhouse,keep,gatehouse,village,citadel,minehead,lumbershed,crane,ruins,cave').split(','),
    SALT_CL='row,yard,farmstead,smithy,inn,chapel,market,mill,lumber,mine,quarry,fishery,pasture,brewery,granary,workshop,quarter,camp,hideout,travelers'.split(',');
  const saltOf=(list,k)=>{const i=list.indexOf(k);if(i>=0)return i;let h=0;for(let j=0;j<k.length;j++)h=(h*31+k.charCodeAt(j))%8999;return 1000+h};

  /* the options a type is planned from */
  function opts(spec,type,salt){const people=peopleOf(spec),culture=STYLES[spec.culture]?spec.culture:CULTURE_OF[people],seed=spec.seed|0,yaw=FRONT.includes(type)?0:((spec.yaw|0)%8+8)%8&6,
      d=PX.dice(PX.rng(seed*7919+salt*131+3)),env=spec.env||(spec.snow===true?'frost':'grass');
    const look=lookOf(culture,env),wall=look.wall||look.walls[seed%look.walls.length],roofMat=RURAL.includes(type)&&look.rural?look.rural:look.roof,glow=/e8c0|d8a0|gold/.test(spec.glow||'')?'gold':'glow';
    return{type,people,culture,look,seed,yaw,d,env,wall,roofMat,vary:spec.vary,rank:spec.rank,lv:spec.lv|0||1,fort:spec.ring?0:spec.fort,stilts:!!spec.stilts,glow,capital:!!spec.capital,ring:!!spec.ring,form:spec.form||null}}
  const SNOW=spec=>spec.snow===true?1:spec.snow!=null?+spec.snow:spec.env==='frost'?1:0;
  let TYPES=[];const cellOf=(type,o)=>type==='citadel'&&o.capital?128:SIZE.types[type][0];
  // a type's plan (its culture's, else the generic): its building's households from the table
  function planOf(type,o){const Q=new Plan(o,cellOf(type,o)),f=ownOf(o.culture,'types',type);if(f)f(Q,o,T[type]);else T[type](Q,o);
    if(Q.dwellings[0]&&Q.dwellings[0].dwellings==null)Q.dwellings[0].dwellings=SIZE.types[type][1];for(const w of Q.dwellings)w.dwellings=w.dwellings|0;return Q}
  PX.buildingModelSpec=spec=>{const type=spec.type;if(!T[type])throw new Error('no model for '+type);const o=opts(spec,type,saltOf(SALT,type)),Q=planOf(type,o);
    const s=Q.spec();s.yaw=o.yaw;s.fitYaws=FRONT.includes(type)?[0]:[0,2,4,6];s.snow=SNOW(spec);s.role=s.role||(Q.dwellings[0]&&Q.dwellings[0].role)||null;return s};
  // the cache: a model a spec (its snow overlay a third of an amount at a time inside it)
  // (detail: drawn that many times finer, the same building (model.js PX.model); a model of its own in the cache)
  // (kept up to PX.KEPT.models MB: a model's pictures and what each of its pixels is, some 56 bytes a px, and its faces; its id: its key,
  // the same building's whenever it is made again)
  const CACHE=new PX.Kept('models',m=>m.cell*m.cell*56+2e5),key=(k,s)=>k+JSON.stringify([s.type||s.kind,s.people||s.style,s.culture||'',s.seed|0,s.yaw|0,s.env||'',s.lv|0,s.fort==null?-1:s.fort,!!s.stilts,s.glow||'',!!s.capital,s.detail>1?s.detail|0:1,s.tents|0].concat(s.ring?['ring']:[],s.form?['f'+s.form]:[],s.vary!=null||s.rank!=null?['v'+s.vary+'r'+s.rank]:[]));
  const fine=(s,spec)=>{if(spec.detail>1)s.detail=spec.detail|0;s.boards=lookOf(cultureOf(spec)).boards;return s};// (boards: how its people lay theirs, engine/model.js WOOD)
  // (made a step at a time (model.js PX.modelSteps): one being made is kept (JOBS), so whoever asks for it meanwhile takes its next
  //  steps, each in turn, and none is made twice; cached runs it to its end)
  const JOBS=new Map();
  function* cachedSteps(k,spec,make){const id=key(k,spec);let m=CACHE.get(id);
    if(!m){let j=JOBS.get(id);if(!j)JOBS.set(id,j={gen:make()});
      while(!j.m){if(j.err)throw j.err;let r;try{r=j.gen.next()}catch(e){JOBS.delete(id);throw j.err=e}if(r.done){j.m=r.value;r.value.id=id;JOBS.delete(id);CACHE.set(id,r.value)}else yield}
      m=j.m;yield}
    const a=SNOW(spec);return a?Object.assign({},m,{snow:PX.modelSeason(m,'snow',a)}):Object.assign({},m,{snow:null})}
  const FACING=['front','left','back','right'];
  function yardParts(m,s){
    if(!(s.detail>1))return;
    const parts=s.parts.filter(p=>p.name&&!p.stand&&!p.free&&(
      p.k==='fence'&&(!p.mat||p.mat==='plank'||p.mat==='timber')||
      p.k==='prop'&&['woodpile','logs','stump','minecart','spoil','block','hay','bench','trough','barrel','crate'].includes(p.type)));
    if(parts.length){m.yardParts=parts;m.detail=s.detail}
  }
  PX.buildingModelSteps=spec=>cachedSteps('b',spec,function*(){const s=fine(PX.buildingModelSpec(Object.assign({},spec,{snow:0})),spec),m=yield* PX.modelSteps(s);
    yardParts(m,s);
    return Object.assign(m,{type:spec.type,people:peopleOf(spec),culture:cultureOf(spec),facing:FACING[s.yaw/2],gateX:FRONT.includes(spec.type)?m.cell/2:null})});
  PX.buildingModel=spec=>PX.runSteps(PX.buildingModelSteps(spec));
  PX.objectModel=spec=>PX.buildingModel(Object.assign({},spec,{type:spec.type||spec.kind}));

  /* clusters: several buildings and objects to a cell, each one of the types above at its own size, set down at a point and a
     facing (face 0 its front to the layout's south, 1 west, 2 north, 3 east), with props, fences, beds and paths about them; laid
     out for a south street and turned whole to the cluster's yaw (one layout, simply turned). A piece is of the cluster's culture,
     its plan that culture's; the culture may build another type in its place (look.swap) */
  function piece(C,t,at,face,x){const type=C.o.look.swap[t]||t,salt=saltOf(SALT,type),o=Object.assign(opts(Object.assign({},C.spec,{type,seed:(C.spec.seed|0)*31+C.n*17+salt},C.spec.vary!=null?{vary:(C.spec.vary|0)+C.n+1}:null,x||{}),type,salt),{yaw:0},
      SIZE.types[type][0]>16?{roofMat:C.o.roofMat}:{},x||{});
    if(C.spec.detail>1&&SIZE.types[type][0]===16)(C.Q.placements??=[]).push({type,at,face:face|0,id:'q'+C.n,seed:o.seed});
    const Q=planOf(type,o);if(x&&x.cut)for(const k of x.cut)Q.parts=Q.parts.filter(p=>p.k!==k);kit().place(C.Q,{parts:Q.parts,decals:Q.decals,dwellings:Q.dwellings},at,face|0,'q'+(C.n++)+'.')}
  /* where a lord's men stand up on his house (the owner, 2026-12-27: "make sure the building portions is realistic and can be
     garrisoned ... or multi layer floor or structure like balcony or tower top"): a balcony over a hall's door, and a watch turret in
     a seat's yard. The game finds a deck by its shape alone (world/lorddecks.js): flat, open to the sky, a man's room on it */
  // a balcony over a hall's door, its front wall at v, its middle at u: the deck H up on two posts, a rail round it, the door on to it in a
  // dormer of the hall's own wall and roof. x: {w, d: its size, wall, post, door}
  function hallDeck(Q,n,u,v,x){const o=Q.o,w=x.w||14,d=x.d||7,H=x.H||13,p=x.post||'timber',a=u-w/2,b=u+w/2,e=v+d;
    for(const s of [a,b-1.4])Q.box(n+'p'+s,[s,s+1.4],[e-1.4,e],[0,H-1],p,{top:true});Q.box(n,[a,b],[v,e],[H-1,H],p==='timber'||p==='bark'?'plank':p,{top:true});
    for(const [k,U,W] of [['s',[a,b],[e-.6,e]],['w',[a,a+.6],[v,e]],['e',[b-.6,b],[v,e]]])Q.box(n+'r'+k,U,W,[H+2,H+2.8],p,{top:true,thin:true});
    for(let i=0;i<=6;i++){const q=a+.3+(w-.6)*i/6;Q.box(n+'b'+i,[q-.3,q+.3],[e-.6,e],[H,H+2],p,{thin:true})}for(const s of [a,b-.6])for(const q of [v+1.5,v+3.5])Q.box(n+'c'+s+q,[s,s+.6],[q,q+.6],[H,H+2],p,{thin:true});
    Q.box(n+'d',[u-4,u+4],[v-7,v+.2],[H-1,H+9],x.wall||o.wall);Q.roof(n+'d','gable','v',4,o.roofMat,{o:1,ov:1,lip:1});Q.dec(n+'d.S',x.door||'Door',.5,1)}
  // a watch turret at c, its floor H up: of the culture's stone, square behind battlements (round: a drum in a ring of merlons), its door at its
  // foot, slits up it; of logs (the Horde's), an open deck on four braced posts behind sharpened stakes, a ladder up its front
  function watchTurret(Q,n,c,H,x){const o=Q.o,st=o.look.fort,[u,v]=c,w=x&&x.w||9,h=w/2;
    if(st==='log'){for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])Q.box(n+'p'+a+b,[u+a*(h-1)-.8,u+a*(h-1)+.8],[v+b*(h-1)-.8,v+b*(h-1)+.8],[0,H-1],'log',{top:true});
      Q.beam(n+'xs',[u-h+1,v+h-1,2],[u+h-1,v+h-1,H-3],'timber');Q.beam(n+'xn',[u+h-1,v-h+1,2],[u-h+1,v-h+1,H-3],'timber');Q.box(n,[u-h,u+h],[v-h,v+h],[H-1,H],'plank',{top:true});
      for(const [k,U,W] of [['w',[u-h,u-h+.8],[v-h,v+h]],['e',[u+h-.8,u+h],[v-h,v+h]],['n',[u-h,u+h],[v-h,v-h+.8]],['s0',[u-h,u-1.8],[v+h-.8,v+h]],['s1',[u+1.8,u+h],[v+h-.8,v+h]]])Q.box(n+'r'+k,U,W,[H,H+2.6],'stakes',{top:true,topMat:'log'});
      Q.cut(n+'l',u-1.5,v+h,0,Array.from({length:H},(_,i)=>i%2?'t.t':'ttt'),{t:'timber'},{dv:1});return}
    const dk=o.look.door,slit=x&&x.slit||'Slit';Q.box(n+'f',[u-h-.6,u+h+.6],[v-h-.6,v+h+.6],[0,2],st,{top:true});
    if(x&&x.round){Q.round(n,c,h,[0,H],st,Object.assign({mat:st},TURRET));Q.round(n+'c',c,h+.6,[H-2,H-1],st,{form:'lid',mat:st})}
    else{Q.square(n,c,w,[0,H],st,{form:'battlements'});Q.box(n+'c',[u-h-.6,u+h+.6],[v-h-.6,v+h+.6],[H-2,H-1],st,{top:true,thin:true})}
    Q.dec(n+'.S',dk,.5,1);Q.dec(n+'.S',slit,.5,H-7);for(const k of ['E','W','N'])Q.dec(n+'.'+k,slit,.5,Math.round(H*.55))}
  // a plan made in place (a house of a row, a stable, an inn): built by f into a Plan of the cluster's look, then set down
  function made(C,at,face,f,x){const P=new Plan(Object.assign({},C.o,x||{}),C.Q.cell);f(P);kit().place(C.Q,{parts:P.parts,decals:P.decals,dwellings:P.dwellings},at,face|0,'m'+(C.n++)+'.')}
  const P=(C,type,at,face,s)=>C.Q.parts.push({k:'prop',name:'x'+C.Q.parts.length,type,at,face:face|0,s:s||2});
  // a row of houses wall to wall along the street (+v) from u0 to u1, their fronts at v1: their own widths, storeys and roofs
  function row(C,u0,u1,v1,face){const R=C.d;let u=u0;while(u1-u>=14){const w=u1-u<34?u1-u:R.pick([16,18,20]),st=R.pick([1,2,2]),d=R.pick([14,16]),front=R.chance(.5),wall=C.o.look.wall?C.o.wall:C.o.look.walls[R.int(0,C.o.look.walls.length-1)];
      made(C,[u+w/2,v1-d/2],face,Q=>{const dw=Q.home(st>=2?'townhouse':'house','home',st,st>=2?3:2);house(Q,{w,d,st,form:front?'front':'gable',rise:front?Math.min(9,RULE.rise(w)):6,dw,door:R.pick([.3,.5,.7]),wins:w>=18?2:1,ov:front?1:0,chim:R.chance(.5),pick:['Win','WinS','WinF']})},{wall});u+=w}}
  // a stable: planks under a single slope, a stall open to the yard each 8 px, a trough (w, d: its plan; a horse is 11 px long)
  const stallsAt=w=>w===24?[.18,.5,.82]:Array.from({length:Math.round(w/8)},(_,i)=>(i+.5)/Math.round(w/8));
  const stable=(C,at,face,w=24,d=10)=>made(C,at,face,Q=>{const dw=Q.home('stable','stable'),z=w>24?11:10;Q.box('s',[-w/2,w/2],[-d/2,d/2],[0,z],'plank',{dw,foot:'stone',keep:1});Q.roof('s','shed','u',w>24?6:4,C.o.roofMat,{o:1,ov:0});
    for(const a of stallsAt(w))Q.dec('s.S','Barn',a);if(w===24)Q.prop('trough',[0,8])});
  /* what stands about a stable, a farm or a pasture (the owner, 2026-12-25: "have realistic portions and props used in stables. Same
     goes for farm or pasture"), each at [u, v] on a plan Q, n its parts' name, at a man's scale (8.5 px tall): a rack of hay on crossed
     legs, a trough of a log, pails, a churn, a muck heap with its fork, saddles on a rail, a plough, a farrier's corner (the saddles'
     rail and the farrier's things lie along v: up a lane's edge) */
  const YARD={
    rack(Q,n,[u,v],w=8){const h=w/2;for(const s of [-1,1])for(const t of [-1,1])Q.beam(n+s+t,[u+s*h,v-t*2,0],[u+s*h,v+t*2,6],'timber',1);
      Q.box(n+'h',[u-h+1,u+h-1],[v-1.5,v+1.5],[3,6],'thatch',{top:true,fine:true});for(const t of [-1,1])Q.box(n+'r'+t,[u-h,u+h],[v+t*2-.5,v+t*2+.5],[5,6],'timber',{top:true,thin:true})},
    trough(Q,n,[u,v],w=9,wall='plank'){Q.box(n,[u-w/2,u+w/2],[v-1.5,v+1.5],[1,3],wall,{top:true,topMat:'water',fine:true});for(const s of [-1,1])Q.box(n+s,[u+s*(w/2-1)-.5,u+s*(w/2-1)+.5],[v-2,v+2],[0,3],'timber',{top:true,thin:true})},
    pail(Q,n,[u,v],full=true){Q.round(n,[u,v],1,[0,2],'plank',{form:'lid',mat:full?'water':'timber'})},
    churn(Q,n,[u,v]){Q.round(n,[u,v],1.4,[0,4],'plank',{form:'lid',mat:'timber'});Q.box(n+'s',[u-.5,u+.5],[v-.5,v+.5],[4,7],'timber',{top:true,thin:true})},
    fork(Q,n,[u,v]){Q.beam(n,[u,v,2],[u+1,v-1,8],'timber',1);Q.box(n+'b',[u-1.5,u+1.5],[v-.5,v+.5],[2,3],'iron',{top:true,thin:true});for(const a of [-1.5,0,1.5])Q.box(n+a,[u+a-.4,u+a+.4],[v-.4,v+.4],[0,2],'iron',{thin:true})},
    muck(Q,n,[u,v],r=3.5){Q.round(n,[u,v],r,[0,1],'mud',{form:'cone',rise:2,mat:'mud',o:0});YARD.fork(Q,n+'f',[u+r-1,v+1])},
    saddles(Q,n,[u,v],k=2){const h=k*2.5;Q.box(n,[u-.5,u+.5],[v-h,v+h],[4,5],'log',{top:true,thin:true});for(const s of [-1,1])Q.box(n+s,[u-1,u+1],[v+s*(h-1)-.5,v+s*(h-1)+.5],[0,4],'timber',{top:true});
      for(let i=0;i<k;i++){const c=v-h+2.5+i*5;Q.box(n+'c'+i,[u-1.5,u+1.5],[c-1.5,c+1.5],[3,6],'hide',{top:true,fine:true});Q.box(n+'p'+i,[u-1,u+1],[c-1.5,c-.5],[6,7],'hide',{top:true,thin:true})}},
    plough(Q,n,[u,v]){Q.box(n,[u-5,u+4],[v-.5,v+.5],[2,3],'timber',{top:true,thin:true});Q.beam(n+'h0',[u-4,v-1,2],[u-8,v-2,6],'timber',1);Q.beam(n+'h1',[u-4,v+1,2],[u-8,v+2,6],'timber',1);
      Q.box(n+'s',[u-3,u],[v-1,v+1],[0,2],'iron',{top:true,fine:true});Q.wheel(n+'w',u+4,v+1,2,2)},
    farrier(Q,n,[u,v]){Q.prop('anvil',[u,v],0,1.6);YARD.pail(Q,n+'p',[u,v+4.4]);Q.box(n+'s',[u-1,u+1],[v-5.5,v-2.5],[0,2],'log',{top:true,topMat:'iron'})}
  };
  /* a stable's own yard (80; the owner, 2026-12-29: "Stables field or tracks is too small right?"): its range of stalls along the
     back, C's culture's range(C, at, w, d); the muck's bay and its hay barn beside it, the great doors on the lane that runs up
     from the street; the forecourt before the stalls, a cart of hay at its far end; the riding field railed off before it
     (pen(C, pts, gates)), its gate on the lane, the hay and the water in it; along the lane's outer edge the hay, the saddles
     and the farrier's anvil. gfx/stableyard3d.js StableYard3D lays the same yard in the 3D view, its numbers the same */
  function stableYard(C,range,pen){piece(C,'barn',[28.5,-29],0,{cut:['prop','bed','fence'],plain:true});range(C,[-41/3,-30],140/3,14);
    pen(C,[[-38.5,-3.5],[22.5,-3.5],[22.5,38.5],[-38.5,38.5],[-38.5,-3.5]],[[3,17,1]]);
    made(C,[0,0],0,Q=>{YARD.trough(Q,'tr',[-32.4,35.5],10);YARD.rack(Q,'hr',[-32.4,0]);YARD.saddles(Q,'sd',[38,4.4]);YARD.farrier(Q,'fa',[38,18]);YARD.muck(Q,'mk',[14.8,-31],3);YARD.pail(Q,'p0',[-23.4,-21]);YARD.pail(Q,'p1',[-10,-21],false);
      for(const u of [-18,2])Q.box('pj'+u,[u-.5,u+.5],[13,22],[1,2],'timber',{top:true,thin:true})});
    piece(C,'cart',[-34.5,-14],1);P(C,'hay',[38,-8],0,1.3)}
  /* a barracks' drill ground (the owner, 2027-01-02: "Make sure barracks or military buildings have more area. For example drill area
     with dummy target etc."): h px from its middle to its rails, open at the gate; an open armoury at the back (shed: its box), pikes
     on racks, butts at their lanes' ends, straw men down one side, the ring. gfx/drillground3d.js DrillGround3D lays the same in
     the 3D view, its numbers the same */
  const DRILL_PLAN={drillfield:{h:38.5,gate:[-19,-3],shed:[-22,-32.5,28,10],racks:[[-2.5,-35]],butts:[[12,-32.5],[26,-32.5]],men:[[-33.5,-3],[-33.5,8],[-33.5,19],[-33.5,30]],ring:[14,18,10]},
    drillyard:{h:30.5,gate:[-17,-1],shed:[-18.2,-25,20,9],racks:[[-3,-27.5]],butts:[[5,-24.5],[19,-24.5]],men:[[-25.6,3],[-25.6,13],[-25.6,23]],ring:[10,15,8.5]},
    drillpen:{h:22.5,gate:[-13,3],racks:[[-14,-19]],butts:[[11.5,-17]],men:[[-18,1],[-18,12]],ring:[9.5,12.5,6.5]}};
  function drillGround(C,K){const {h,gate}=K;if(K.shed){const [u,v,w,d]=K.shed;made(C,[u,v],0,Q=>shed(Q,'s',[0,0],w,d,10,Q.o.roofMat,Q.home('armoury','store')))}
    railPen(C,[[-h,h],[-h,-h],[h,-h],[h,h],[-h,h]],[[gate[0],gate[1],0]]);
    made(C,[0,0],0,Q=>{K.racks.forEach(([u,v],i)=>{Q.box('rk'+i,[u-4,u+4],[v-.5,v+.5],[4,5],'timber',{top:true,thin:true});for(const s of [-3,-1,1,3])Q.beam('pk'+i+s,[u+s,v+1,0],[u+s,v,9],'timber',1)});
      K.butts.forEach(([u,v],i)=>{Q.box('bt'+i,[u-3,u+3],[v-1,v+1],[2,8],'thatch',{top:true,fine:true});for(const s of [-1,1])Q.box('bl'+i+s,[u+s*2-.5,u+s*2+.5],[v-1,v+1],[0,2],'timber',{thin:true})});
      K.men.forEach(([u,v],i)=>{Q.box('dp'+i,[u-.5,u+.5],[v-.5,v+.5],[0,3],'timber',{thin:true});Q.box('dm'+i,[u-1.5,u+1.5],[v-1.5,v+1.5],[3,8],'thatch',{top:true,fine:true});Q.box('da'+i,[u-3,u+3],[v-.5,v+.5],[5,6],'timber',{top:true,thin:true})});
      const [x,y,r]=K.ring;for(let i=0;i<12;i++){const a=i*Math.PI/6;Q.box('rg'+i,[x+r*Math.cos(a)-1,x+r*Math.cos(a)+1],[y+r*Math.sin(a)-1,y+r*Math.sin(a)+1],[0,1],'log',{top:true,thin:true})}})}
  // (an arena: its outer wall and the boards round its sand, rounds of pales open at its gate, and the benches between them)
  const LISTS_PLAN={arena:{r:38,out:58,rows:4},arenaring:{r:27,out:42.5,rows:3}};
  function listsRound(C,{r,out,rows}){const n=20,at=(R,i)=>{const a=Math.PI/2+(i+.5)*2*Math.PI/n;return[R*Math.cos(a),R*Math.sin(a)]};
    for(const [name,R,h] of [['lo',out,14],['li',r,5]])C.Q.parts.push({k:'fence',name,pts:Array.from({length:n},(_,i)=>at(R,i)),h,mat:'plank'});
    made(C,[0,0],0,Q=>{for(let k=0;k<rows;k++)for(let i=1;i<n-1;i++){const [u,v]=at(r+3+k*4,i);Q.box('ls'+k+'_'+i,[u-2,u+2],[v-1.5,v+1.5],[0,5+k*3],'plank',{top:true,thin:true})}})}
  // (a tilt yard (the owner, 2027-01-02: "Add jousting arena"): its rails, the tilt down its middle, the stand along the back, a tent
  // for each rider. gfx/tiltyard3d.js TiltYard3D lays the same in the 3D view, its numbers the same)
  const TILT_PLAN={tiltyard:{h:62.5,gate:[-10,10],tilt:[41,-21],stand:[43,-38.6,4],tents:[[-44,27,9],[44,27,9]]},tiltring:{h:46.5,gate:[-9,9],tilt:[29,-14.5],stand:[30,-30,3],tents:[[-32,25,7],[32,25,7]]}};
  function tiltYard(C,{h,gate,tilt:[x,y],stand:[L,b,rows],tents}){railPen(C,[[-h,h],[-h,-h],[h,-h],[h,h],[-h,h]],[[gate[0],gate[1],0]]);
    made(C,[0,0],0,Q=>{for(let k=0;k<rows;k++)Q.box('ts'+k,[-L,L],[b-5-k*4,b-1-k*4],[0,5+k*3],'plank',{top:true});Q.box('tl',[-x,x],[y-1,y+1],[0,5],'timber',{top:true,thin:true});
      tents.forEach(([u,v,r],i)=>{for(const [j,w,z] of [[0,r,8],[1,r*.66,12],[2,r*.3,16]])Q.box('tt'+i+j,[u-w,u+w],[v-w,v+w],[j?z-4:0,z],'canvas',{top:true})})})}
  // (a pasture's things: its byre's paddock's hay and water, the milking's corner, the muck)
  const herdYard=C=>made(C,[0,0],0,Q=>{YARD.trough(Q,'tr',[20,22],11);YARD.rack(Q,'hr',[19,2],10);for(let i=0;i<3;i++)YARD.churn(Q,'cn'+i,[-9+i*3.5,-1]);YARD.pail(Q,'p0',[-11,3]);YARD.pail(Q,'p1',[-7,3.5],false);YARD.muck(Q,'mk',[-6,23],3.5)});
  const railPen=(C,pts,gates)=>C.Q.parts.push({k:'fence',name:'pd',pts,gates,h:5,mat:'plank'});
  // the fire of a camp (the game's flame stands on marks.fire); in the camps below set in the open before the tents, a flame's height
  // clear of their fronts (the owner, 2026-11-17: the campfire sat at the tent)
  const fire=(C,at)=>{P(C,'firepit',at,0,1.5);C.Q.marks.fire=[at[0],at[1],2]};
  const CL={
    // a town's row: three or four houses wall to wall along the street, the yards behind with a shed, a garden and a washing line
    row:{role:'housing',ground:'cobble',make:C=>{row(C,-30,30,26,0);const R=C.d;made(C,[R.pick([-16,14]),-18],0,Q=>shed(Q,'s',[0,0],14,8,9,C.o.roofMat,Q.home('shed','store')));
      C.Q.parts.push({k:'fence',name:'yf',pts:[[-30,-4],[30,-4]],h:4},{k:'bed',name:'g',u:[R.pick([2,-28]),R.pick([2,-28])+14],v:[-28,-20]});P(C,'washing',[R.pick([-6,4]),-12]);piece(C,'woodpile',[22,-28],0)}},
    // a hamlet's yard: two cottages in a fenced garden, beds, a woodpile
    yard:{role:'housing',make:C=>{piece(C,'cottage',[-12,-14],0,{lv:1,cut:['prop']});piece(C,'cottage',[14,8],3,{lv:C.d.chance(.5)?2:1,cut:['prop']});piece(C,'woodpile',[-14,14],0);
      C.Q.parts.push({k:'bed',name:'b1',u:[-6,4],v:[8,22]},{k:'bed',name:'b2',u:[-28,-22],v:[2,10]},{k:'fence',name:'yf',pts:[[-30,28],[30,28],[30,-29],[-30,-29],[-30,28]],h:4,gates:[[-4,4,0]]})}},
    // a farmstead: the farmhouse, its barn across the yard, a haystack, a cart, a trough, a field's beds, a fence
    farmstead:{role:'farm',make:C=>{piece(C,'cottage',[-12,-16],0,{lv:2,cut:['prop']});piece(C,'barn',[16,-6],1,{cut:['prop'],big:6});piece(C,'haystack',[-22,14],0);piece(C,'cart',[0,18],0);
      P(C,'trough',[-2,0]);C.Q.parts.push({k:'bed',name:'f1',u:[-30,-14],v:[20,29]},{k:'fence',name:'yf',pts:[[-30,6],[-30,28],[-12,28]],h:4})}},
    // a smithy yard: the forge to the street (the culture's swap: the dwarves' forge), its glow; the smith's cottage behind, a
    // woodpile, barrels
    smithy:{role:'smithy',make:C=>{piece(C,'smithy',[-12,16],0);piece(C,'cottage',[16,-16],0,{lv:2,cut:['prop']});piece(C,'woodpile',[20,14],0);piece(C,'barrels',[-22,-18],0)}},
    // an inn: its house of two storeys on the street, the sign and lantern by the door; the stable across the yard, barrels, a cart
    inn:{role:'inn',ground:'cobble',make:C=>{made(C,[-6,18],0,Q=>{const dw=Q.home('inn','inn',2);house(Q,{w:30,d:14,st:2,form:'hip',rise:8,dw,door:.5,doorKind:'Door2',wins:3,chim:[10,-2],pick:['WinF','WinS']});Q.dec('h.S','Sign',.68,10);Q.dec('h.S','Lamp',.34,7)});
      stable(C,[12,-18],0);piece(C,'barrels',[-22,-14],0);piece(C,'cart',[22,4],0)}},
    // a chapel, its graveyard of headstones in a fence, the priest's cottage
    chapel:{role:'chapel',make:C=>{piece(C,'chapel',[-14,4],0,{cut:['prop']});piece(C,'cottage',[16,-18],0,{lv:1,cut:['prop']});
      C.Q.parts.push({k:'fence',name:'gf',pts:[[2,28],[28,28],[28,4],[2,4],[2,28]],h:4,gates:[[12,18,0]]});for(const [u,v] of [[7,10],[13,10],[19,10],[7,19],[19,19],[24,14]])P(C,'headstone',[u,v])}},
    // a market: stalls round a square, carts, crates and barrels
    // a town's heart (the owner, 2026-11-06: one citadel a realm, its capital's): its hall at the back, flying its lord's flag, market
    // stalls and a cart on the cobbles before it
    // (a fort's heart: its tower, a barracks, a cart, its stores and firewood)
    fort:{role:'centre',ground:'cobble',flag:true,make:C=>{piece(C,'tower',[-10,-15],0,{low:1});made(C,[13,6],0,Q=>house(Q,{w:20,d:26,z:14,rise:12,form:'front',wall:Q.o.look.fort,dw:Q.home('fort','hall',2),finial:1,fmat:Q.o.look.finial,door:.5,wins:2,ov:0,chim:[7,-8]}));piece(C,'cart',[-21,2],0);piece(C,'crates',[-20,14],0);piece(C,'barrels',[-4,14],0);piece(C,'woodpile',[14,-20],0)}},
    townhall:{role:'centre',ground:'cobble',flag:true,make:C=>{made(C,[0,-15],0,Q=>house(Q,{w:26,d:24,st:2,rise:12,form:Q.o.d.pick(['hip','gable']),dw:Q.home('townhall','hall',2),finial:1,fmat:Q.o.look.finial,door:.5,wins:2,chim:[8,-6]}));piece(C,'stall',[-20,8],0);piece(C,'stall',[20,8],0);piece(C,'cart',[0,14],0);piece(C,'barrels',[-12,22],0);piece(C,'crates',[12,22],0);made(C,[23,-26],0,Q=>watchTurret(Q,'wt',[0,0],22,Q.o.look.turret))}},
    market:{role:'market',ground:'cobble',make:C=>{piece(C,'stall',[-18,-18],0);piece(C,'stall',[0,-22],0);piece(C,'stall',[18,-18],0);piece(C,'stall',[-22,4],3);piece(C,'stall',[22,4],1);
      piece(C,'barrels',[0,2],0);piece(C,'cart',[-14,22],0);piece(C,'crates',[14,22],0);piece(C,'barrels',[2,24],0)}},
    // a mill: the watermill on its race, a granary, sacks and a cart
    mill:{role:'mill',make:C=>{piece(C,'watermill',[-12,12],0);piece(C,'granary',[16,-16],0,{cut:['prop']});P(C,'sacks',[14,4]);piece(C,'cart',[-20,-18],0)}},
    // a lumber camp: the shed of stacked logs, the woodcutter's cottage, stumps, a woodpile, a cart
    lumber:{role:'lumber',make:C=>{piece(C,'lumbershed',[-12,14],0);piece(C,'cottage',[16,-18],0,{lv:1,cut:['prop']});P(C,'stump',[-22,-14]);P(C,'stump',[-14,-24]);piece(C,'woodpile',[22,10],0);piece(C,'cart',[-20,-4],0)}},
    // a mine: the mine head, the miners' hut, spoil, barrels
    mine:{role:'mine',make:C=>{piece(C,'minehead',[-10,8],0);piece(C,'cottage',[16,-18],0,{lv:1,cut:['prop']});P(C,'spoil',[22,14]);piece(C,'barrels',[-24,-20],0)}},
    // a quarry: the crane over cut blocks before a face of rock, a hut, a cart of stone
    quarry:{role:'quarry',make:C=>{C.Q.parts.push({k:'tower',name:'rk',round:true,c:[-12,-20],r:12,z:[0,10],wall:'rock',roof:{form:'cone',rise:8,mat:'rock',o:0,lip:0,moss:C.o.env==='desert'?0:.3},rough:.6,rs:C.spec.seed|0});piece(C,'crane',[-4,8],0);
      piece(C,'cottage',[18,-16],0,{lv:1,cut:['prop']});P(C,'block',[-22,18]);P(C,'block',[-16,24],1);piece(C,'cart',[18,18],0)}},
    // a fishery: two fishers' huts, nets on their racks, barrels
    fishery:{role:'port',make:C=>{piece(C,'fisherhut',[-14,-14],0,{cut:['prop']});piece(C,'fisherhut',[12,12],0,{cut:['prop']});P(C,'nets',[-14,10]);P(C,'nets',[16,-16],1);piece(C,'barrels',[-22,24],0)}},
    // a stable's yard (stableYard)
    stable:{role:'stable',make:C=>stableYard(C,(C,at,w,d)=>stable(C,at,0,w,d),railPen)},
    // a barracks' drill ground (drillGround)
    ...Object.fromEntries(Object.entries(DRILL_PLAN).map(([k,K])=>[k,{role:'drill',make:C=>drillGround(C,K)}])),
    // an arena (listsRound)
    ...Object.fromEntries(Object.entries(LISTS_PLAN).map(([k,K])=>[k,{role:'lists',make:C=>listsRound(C,K)}])),
    // a tilt yard (tiltYard)
    ...Object.fromEntries(Object.entries(TILT_PLAN).map(([k,K])=>[k,{role:'lists',make:C=>tiltYard(C,K)}])),
    // a pasture's steading: the great barn, the byre's stalls beside it, their paddock with its hay and its water; the churns and pails
    // of the milking before the barn, a haystack, the muck heap
    pasture:{role:'pasture',make:C=>{piece(C,'barn',[-15,-17],0,{cut:['prop'],plain:true,big:8});stable(C,[15,-22],0,26,11);railPen(C,[[0,28],[30,28],[30,-9],[0,-9],[0,28]],[[6,13,3]]);herdYard(C);piece(C,'haystack',[-20,15],0)}},
    // a brewery: the brewhouse of two storeys, its granary, barrels stacked
    brewery:{role:'brewery',make:C=>{made(C,[-8,16],0,Q=>{const dw=Q.home('brewery','work',2);house(Q,{w:26,d:14,st:2,rise:8,dw,door:.4,doorKind:'Door2',wins:3,chim:[8,-2]})});piece(C,'granary',[16,-16],0,{cut:['prop']});piece(C,'barrels',[18,14],0);piece(C,'barrels',[-20,-16],0)}},
    // a granary yard: two granaries, sacks, a cart
    granary:{role:'granary',make:C=>{piece(C,'granary',[-16,-18],0);piece(C,'granary',[16,8],0,{cut:['prop']});piece(C,'cart',[-14,18],0);P(C,'sacks',[2,22])}},
    // a workshop yard: the warehouse, a cottage, crates, a cart
    workshop:{role:'workshop',ground:'cobble',make:C=>{piece(C,'warehouse',[-12,14],0);piece(C,'cottage',[16,-18],0,{lv:1,cut:['prop']});piece(C,'crates',[-22,-16],0);piece(C,'cart',[22,12],0)}},
    // a town quarter (128): rows of houses both sides of two lanes, a square with crates in the middle, gardens and sheds behind
    quarter:{role:'housing',ground:'cobble',make:C=>{row(C,-62,-8,60,0);row(C,8,62,60,0);row(C,-62,-8,-4,0);row(C,8,62,-4,0);row(C,-62,-8,-40,0);row(C,8,62,-40,0);
      piece(C,'crates',[0,14],0);piece(C,'cart',[-18,24],0);piece(C,'barrels',[20,24],0);P(C,'bench',[-6,30],1);C.Q.parts.push({k:'bed',name:'g1',u:[-60,-40],v:[-28,-18]},{k:'bed',name:'g2',u:[30,58],v:[-28,-18]})}},
    // camps: a bandits' camp (32: one or two tents round a fire, crates or a barrel, a log to sit on), a hideout (64: three tents and
    // their gear round the fire in a ring of spiked stakes, its way in at the front) and travellers (32: a tent, their wagon, the fire)
    camp:{role:'camp',make:C=>{const two=C.spec.tents?C.spec.tents>1:C.d.chance(.5);// (its tents: spec.tents (1 or 2: a bandit camp's by its people), else by chance)
      piece(C,'tent',[two?-8:0,two?-10:-11],0);if(two)piece(C,'tent',[8,0],0);fire(C,[two?-5:0,two?9:8]);P(C,C.d.pick(['crate','barrel','sacks']),two?[-14,3]:[10,7]);P(C,'logs',two?[-12,12]:[-8,12],0,1)}},
    // (its tents by how many live there (spec.tents, 1-6; three when not said): HIDE_TENTS, their places inside the stakes)
    hideout:{role:'camp',flag:true,make:C=>{for(const at of HIDE_TENTS[Math.max(1,Math.min(6,C.spec.tents||3))])piece(C,'tent',at,0);fire(C,[0,9]);piece(C,'crates',[-18,10],0);piece(C,'barrels',[18,8],0);P(C,'logs',[6,14],0,1);
      const e=29,b=27;for(const [n,u,v] of [['pN',[-e,e],[-b-3,-b-1]],['pW',[-e,-e+2],[-b-3,b]],['pE',[e-2,e],[-b-3,b]],['pS0',[-e,-6],[b-2,b]],['pS1',[6,e],[b-2,b]]])C.Q.parts.push({k:'box',name:n,u,v,z:[0,8],wall:'stakes',top:true,topMat:'log'})}},
    travelers:{role:'camp',flag:true,make:C=>{piece(C,'tent',[-6,-12],0);piece(C,'wagon',[8,5],0);fire(C,[-7,10])}},
    // a hideout's places round it (the owner, 2026-11-25: a hideout spread "like a mini holding for bandit factions"; prototype
    // world/sites.js Hideout layout): its lookout (a plank platform on log posts, a rail of stakes round it, its flag), its pen (a
    // fence of stakes, a haystack, a trough), its cage (a roofed cage of stakes) and its stash (a wagon, crates, barrels, sacks)
    banditlook:{role:'camp',flag:true,make:C=>{const Q=C.Q;for(const [a,b] of [[-6,-5],[4,-5],[-6,3],[4,3]])Q.parts.push({k:'box',name:'p'+a+b,u:[a,a+2],v:[b,b+2],z:[0,13],wall:'log',top:true,topMat:'logend'});
      for(let z=2;z<12;z+=3)Q.parts.push({k:'box',name:'ld'+z,u:[-1,1],v:[5,6],z:[z,z+1],wall:'log',top:true,topMat:'logend'});
      Q.parts.push({k:'box',name:'pl',u:[-7,7],v:[-6,6],z:[13,14],wall:'plank',top:true});
      for(const [n,u,v] of [['rN',[-7,7],[-6,-5]],['rW',[-7,-6],[-6,6]],['rE',[6,7],[-6,6]]])Q.parts.push({k:'box',name:n,u,v,z:[14,17],wall:'stakes',top:true,topMat:'log'});P(C,'logs',[-10,10])}},
    banditpen:{role:'camp',make:C=>{const Q=C.Q;for(const [n,u,v] of [['fN',[-13,13],[-10,-9]],['fW',[-13,-12],[-10,9]],['fE',[12,13],[-10,9]],['fS0',[-13,-3],[8,9]],['fS1',[3,13],[8,9]]])Q.parts.push({k:'box',name:n,u,v,z:[0,5],wall:'stakes',top:true,topMat:'log'});
      piece(C,'haystack',[-5,-3],0);P(C,'trough',[5,2])}},
    banditcage:{role:'camp',make:C=>{const Q=C.Q;Q.parts.push({k:'box',name:'fl',u:[-7,7],v:[-5,5],z:[0,1],wall:'plank',top:true});
      for(let u=-7;u<7;u+=2)for(const v of [-5,4])Q.parts.push({k:'box',name:'b'+u+v,u:[u,u+1],v:[v,v+1],z:[1,10],wall:'log',top:true,topMat:'logend'});
      for(let v=-3;v<4;v+=2)for(const u of [-7,6])Q.parts.push({k:'box',name:'c'+u+v,u:[u,u+1],v:[v,v+1],z:[1,10],wall:'log',top:true,topMat:'logend'});
      Q.parts.push({k:'box',name:'rf',u:[-8,8],v:[-6,6],z:[10,11],wall:'plank',top:true});P(C,'logs',[9,9])}},
    // a stronghold's gate over its stockade's way in: two log posts, a beam across, a plank platform on it, a rail of stakes, its flag
    banditgate:{role:'camp',flag:true,make:C=>{const Q=C.Q;for(const a of [-9,7])Q.parts.push({k:'box',name:'g'+a,u:[a,a+2],v:[-1,1],z:[0,16],wall:'log',top:true,topMat:'logend'});
      Q.parts.push({k:'box',name:'gb',u:[-9,9],v:[-1,1],z:[13,15],wall:'log',top:true,topMat:'logend'});Q.parts.push({k:'box',name:'gp',u:[-9,9],v:[-3,3],z:[15,16],wall:'plank',top:true});
      for(const [n,u,v] of [['gN',[-9,9],[-3,-2]],['gS',[-9,9],[2,3]]])Q.parts.push({k:'box',name:n,u,v,z:[16,18],wall:'stakes',top:true,topMat:'log'})}},
    banditstash:{role:'camp',make:C=>{piece(C,'wagon',[-4,-3],0);piece(C,'crates',[9,6],0);piece(C,'barrels',[-11,8],0);P(C,'sacks',[4,10])}}
  };
  // (a hideout's tents by their number: three as it always stood; more, a second row between them and the fire, six four along the back)
  const HIDE_TENTS={1:[[0,-14]],2:[[-12,-18],[12,-18]],3:[[-16,-20],[16,-20],[0,-12]],4:[[-17,-20],[0,-21],[17,-20],[-12,-5]],5:[[-17,-20],[0,-21],[17,-20],[-12,-5],[12,-5]],6:[[-21,-20],[-7,-21],[7,-21],[21,-20],[-12,-5],[12,-5]]};
  // the clusters whose look is the country's
  const RURAL_CL=['yard','farmstead','mill','lumber','mine','quarry','fishery','pasture','granary'];
  // a cluster's layout: its culture's (clusters: (C, base)), else the generic
  PX.clusterModelSpec=spec=>{const L=CL[spec.kind];if(!L)throw new Error('no cluster '+spec.kind);const yaw=((spec.yaw|0)%8+8)%8&6,o=opts(spec,RURAL_CL.includes(spec.kind)?'cottage':'townhouse',97+saltOf(SALT_CL,spec.kind));
    const Q={cell:SIZE.clusters[spec.kind],role:L.role,ground:L.ground||o.look.ground,parts:[],decals:[],dwellings:[],marks:{},flag:!!L.flag,env:o.env,seed:o.seed,yaw,fitYaws:[0,2,4,6]},C={Q,o,d:o.d,n:0,spec};
    const f=ownOf(o.culture,'clusters',spec.kind);if(f)f(C,L.make);else L.make(C);for(const w of Q.dwellings)w.dwellings=w.dwellings|0;Q.snow=SNOW(spec);return Q};
  PX.modelCacheClear=()=>{CACHE.clear();JOBS.clear();if(PX.modelFitClear)PX.modelFitClear()};
  PX.clusterModelSteps=spec=>cachedSteps('c',spec,function*(){
    // Keep the small pieces' placement for 3D outside the model fit cache key.
    const {placements,...s}=fine(PX.clusterModelSpec(Object.assign({},spec,{snow:0})),spec),m=yield* PX.modelSteps(s);
    yardParts(m,s);
    if(placements){m.placements=placements;m.detail=s.detail}
    return Object.assign(m,{kind:spec.kind,people:peopleOf(spec),culture:cultureOf(spec),facing:FACING[s.yaw/2]})});
  PX.clusterModel=spec=>PX.runSteps(PX.clusterModelSteps(spec));

  /* a holding's centre by its tier (camp 0 ... city or castle): the generic (PX.MODEL_CENTRES: a type or a cluster kind, and options
     for its spec), else its culture's (centres) */
  const CENTRES={camp:{kind:'camp'},hamlet:{kind:'yard'},village:{type:'village'},fort:{kind:'fort'},town:{kind:'townhall'},city:{type:'citadel',capital:true},castle:{type:'keep'}};PX.MODEL_CENTRES=CENTRES;
  PX.centreModelSteps=spec=>{const c=ownOf(cultureOf(spec),'centres',spec.tier)||CENTRES[spec.tier];if(!c)throw new Error('no centre for '+spec.tier);
    const s=Object.assign({},spec,c);return c.kind?PX.clusterModelSteps(s):PX.buildingModelSteps(s)};
  PX.centreModel=spec=>PX.runSteps(PX.centreModelSteps(spec));

  /* a culture's building style, one call a culture in its own file: PX.registerBuildStyle(name, {
       from: the culture it builds on (its look, plans, clusters and centres where this one gives none; the League builds on the Vale),
       look: its style table (LOOK0's shape; what it gives laid over LOOK0's, one level deep),
       own: {types: {name: {cell, dwellings, plan(Q, o), look (this type's say in every style table, its defaults: LOOK0[name]), front,
         long (why), rural, town}}, clusters: {kind: {cell, role, ground, flag, rural, make(C)}}}: new kinds, which every culture can
         then build (the generic plan theirs),
       types: {type: (Q, o, base) => ...}: its plans for types (base(Q, o) the generic one: call it and add, or build anew),
       clusters: {kind: (C, base) => ...}: its layouts (base(C) the generic one),
       centres: {tier: {type} or {kind}, with options for its spec}: what stands at its holdings' heart, by tier,
       materials: {name: [4 colours, lightest first]}, letters: {ch: [material, tone 0-3]}, decals: {Name: rows}, textures: {material: a built-in
         material whose texture it takes (its own colours kept), e.g. karnGranite: 'stone'}: its own, for model.js
         (PX.MODEL_EXTRA: given before model.js loads; a door's decal named Door...; a name or letter another has taken is an error)}) */
  const EXTRA={materials:{},letters:{},decals:{},textures:{},fine:{},alts:{}};PX.MODEL_EXTRA=EXTRA;
  PX.registerBuildStyle=(name,def)=>{const own=def.own||{};
    for(const k in EXTRA)for(const [n,v] of Object.entries(def[k]||{})){if(PX.model)throw new Error(name+': its '+k+' must be registered before model.js loads');if(EXTRA[k][n])throw new Error('the '+k+' '+n+' is taken');EXTRA[k][n]=v}
    STYLES[name]=Object.assign({name},def);
    for(const [k,t] of Object.entries(own.types||{})){if(T[k])throw new Error('a type '+k+' is already built');T[k]=t.plan;SIZE.types[k]=[t.cell,t.dwellings|0];
      if(t.look)LOOK0[k]=t.look;if(t.front)FRONT.push(k);if(t.long)PX.MODEL_LONG[k]=t.long;if(t.rural)RURAL.push(k);if(t.town)TOWN.push(k)}
    for(const [k,c] of Object.entries(own.clusters||{})){if(CL[k])throw new Error('a cluster '+k+' is already laid out');CL[k]=c;SIZE.clusters[k]=c.cell;if(c.rural)RURAL_CL.push(k)}
    index();return STYLES[name]};
  // the lists, again after each registration (a culture's own kinds join them; PX.MODEL_OWN each culture's own types, its from's too)
  function index(){TYPES=SALT.filter(k=>T[k]).concat(Object.keys(T).filter(k=>!SALT.includes(k)));
    PX.MODEL_SIZES={types:Object.fromEntries(Object.entries(SIZE.types).map(([k,[cell,dwellings]])=>[k,{cell,dwellings}])),clusters:SIZE.clusters};
    PX.MODEL_OBJECTS=TYPES.filter(k=>SIZE.types[k][0]===16&&k!=='shrine');
    PX.MODEL_TYPES=PX.BUILDING_TYPES.filter(k=>T[k]).concat(TYPES.filter(k=>!PX.BUILDING_TYPES.includes(k)&&!SITES.includes(k)));
    PX.CLUSTER_MODELS=Object.keys(CL);LOOKS.clear();CACHE.clear();PX.MODEL_CULTURES=Object.keys(STYLES).filter(k=>!STYLES[k].set);
    PX.MODEL_LOOK=Object.fromEntries(PX.MODEL_CULTURES.map(c=>[c,lookOf(c)]));PX.MODEL_OWN=Object.fromEntries(PX.MODEL_CULTURES.map(c=>[c,line(c).flatMap(s=>Object.keys(s.own&&s.own.types||{}))]))}
  index();
  // what a style file builds with: the plan, the shared proportions, the common pieces, the generic plans and the cluster helpers
  /* ---- the rotors (the owner, 2026-11-08: "for mills or any buildings please draw mills separately from the building to animate
     it"): a windmill's sails and a watermill's wheel are drawn apart from the building (PX.ROTORS.on), the game turning them (spin:
     turns a second; frames: pictures a symmetric turn, a quarter for sails, an eighth for a wheel). PX.rotorFrame(rot, a): the rotor
     at angle a (radians) as {img, ox, oy} (its corner from the model's corner), in its plane foreshortened as its building is turned
     (rot.ex, rot.ez: model.js), its materials' colours, an outline a shade of its own; kept a frame. PX.withRotors(m, a): the
     model with its rotors at a, one picture (a still: the menu) ---- */
  PX.ROTORS={on:true,spin:{sails:.12,wheel:.22},frames:{sails:8,wheel:6}};
  const ROT_FR=new Map();
  PX.rotorFrame=(rot,a)=>{const R=PX.ROTORS,sym=rot.kind==='wheel'?Math.PI/4:Math.PI/2,n=R.frames[rot.kind]||8,i=((Math.floor(((a%sym)+sym)%sym/sym*n))%n+n)%n,
      key=rot.kind+JSON.stringify(rot.mats)+rot.ex.map(x=>x.toFixed(2))+rot.ez.map(x=>x.toFixed(2))+i;if(ROT_FR.has(key))return ROT_FR.get(key);
    const ang=i/n*sym,[ex0,ex1]=rot.ex,[ez0,ez1]=rot.ez,rx=Math.ceil(Math.abs(ex0)+Math.abs(ez0))+3,ry=Math.ceil(Math.abs(ex1)+Math.abs(ez1))+3,W=rx*2+1,H=ry*2+1,
      P=(t,s,th)=>{const c=Math.cos(th),sn=Math.sin(th),x=t*c-s*sn,y=t*sn+s*c;return[rx+.5+ex0*x+ez0*y,ry+.5+ex1*x+ez1*y]},col=(m,k)=>(PX.MAT[m]||PX.MAT.timber)[k];
    const img=PX.canvas(W,H,g=>{const quad=(pts,c)=>{g.fillStyle=c;g.beginPath();pts.forEach((q,j)=>j?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill()},
      bar=(t0,t1,s0,s1,th,c)=>quad([P(t0,s0,th),P(t1,s0,th),P(t1,s1,th),P(t0,s1,th)],c),M=rot.mats,w=1.1/Math.max(4,rot.r),
        // (a spar or a spoke stroked too, so seen edge-on it still shows)
        line=(t0,t1,th,c)=>{const a=P(t0,0,th),b=P(t1,0,th);g.strokeStyle=c;g.lineWidth=1.3;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()};
      if(rot.kind==='wheel'){for(let k=0;k<8;k++){const th=ang+k*Math.PI/4;bar(.12,.8,-w,w,th,col(M.spoke||'timber',1));line(.12,1.05,th,col(M.spoke||'timber',1));bar(.72,1.08,-.09,.09,th,col(M.rim||'plank',2))}
        for(let k=0;k<48;k++){const th=k/48*Math.PI*2;bar(.74,.86,-.07,.07,th,col(M.rim||'plank',k%2))}quad([P(-.14,-.14,0),P(.14,-.14,0),P(.14,.14,0),P(-.14,.14,0)],col(M.hub||'iron',1))}
      else{for(let k=0;k<4;k++){const th=ang+Math.PI/4+k*Math.PI/2;bar(.3,1,0,.36,th,col(M.cloth||'canvas',k%2?1:0));for(const t of [.45,.6,.75,.9])bar(t-.025,t+.025,0,.36,th,col(M.lath||'plank',2));
          bar(.3,1,.33,.38,th,col(M.lath||'plank',2));bar(.08,1.04,-w,w,th,col(M.spar||'timber',1));line(.08,1.04,th,col(M.spar||'timber',1))}
        quad([P(-.1,-.1,0),P(.1,-.1,0),P(.1,.1,0),P(-.1,.1,0)],col(M.spar||'timber',2))}
      // (crisp: each pixel all or nothing, then an outline a shade of its neighbour)
      const im=g.getImageData(0,0,W,H),d=im.data,on=new Uint8Array(W*H);for(let q=0;q<W*H;q++){on[q]=d[q*4+3]>110?1:0;d[q*4+3]=on[q]?255:0}
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){const q=y*W+x;if(on[q])continue;const nb=[q-1,q+1,q-W,q+W].find(j=>j>=0&&j<W*H&&on[j]&&Math.abs((j%W)-x)<=1);if(nb==null)continue;
        d[q*4]=d[nb*4]*.5;d[q*4+1]=d[nb*4+1]*.5;d[q*4+2]=d[nb*4+2]*.5;d[q*4+3]=255}g.putImageData(im,0,0)});
    const out={img,ox:Math.round(rot.c[0])-rx,oy:Math.round(rot.c[1])-ry};if(ROT_FR.size>600)ROT_FR.clear();ROT_FR.set(key,out);return out};
  PX.withRotors=(m,a)=>{if(!m.rotors||!m.rotors.length)return m.img;return PX.canvas(m.img.width,m.img.height,g=>{g.drawImage(m.img,0,0);for(const r of m.rotors){const f=PX.rotorFrame(r,a||0);g.drawImage(f.img,f.ox,f.oy)}})};

  /* ---- the detail kit (the owner, 2026-12-09: "Can you improve the holding building styles and details?", to their reference
     picture; doc/BUILDINGS_DESIGN.md): what a culture's style file dresses its buildings with, without touching this core. Its numbers
     in one table, PX.BUILD_DETAIL; a culture's own say in its look's detail (null: none of it, as before). Every choice from a
     building's own dice (Detail: its seed, its look number spec.vary and its rank), never o.d nor Math.random, so the plans' dice,
     sizes and households stay as they were. BUILD_DETAIL.on false: every model as before ---- */
  const BUILD_DETAIL={on:true,
    vary:8,                       // the looks a culture's houses go through (spec.vary; the game gives neighbours different ones)
    jetty:1,                      // px a framed house's upper floor juts over its ground floor, front and back (look.detail.jetty)
    eave:2,                       // px of shade under the eaves, its upper half a tone deeper still
    gable:[.35,.6,.8],            // a cross-gable's chance, by rank (0 the country, 1 a town, 2 a city or a castle)
    dormer:[.25,.4,.6],           // a dormer's
    porch:[.3,.4,.5],             // a hood over the door's
    box:.3,                       // a ground-floor window's chance of a flower box under its shutters (an accent; the shutters the culture's colour)
    rises:[1,1.15,.85],           // a house's roofs' rise by its look: neighbours of different heights
    top:{span:8,rise:4},          // the least span and rise of a roof that takes another shape (look.detail.tops)
    chimney:.85,                  // a house's chance of a chimney where its plan gave none (look.detail.chimneys)
    dress:{bed:.5,goods:.5,hedge:.5},// beside a house: a plot's rows flowers (else crops); a shop's barrels and crates (else a plot); a hedge round the plot (else a fence)
    pats:['post','cross','chevron','close','square'],// timber framing, after the roof's colour and the walls' (model.js FRAME_PAT)
    // a roof's and a wall's other colours (model.js: its material's texture, this ramp; part.alt): red tile, the reference's slate
    // blue (grey, so the Clans' navy slate still tells them apart), the League's pale clay, brown thatch; plaster cream, ochre, rose
    alts:{tile:{red:['#e8806a','#c24c3c','#8e3230','#5c2228'],slate:['#a4b0c2','#76869e','#56627a','#3a4256'],clay:['#f8c286','#e09a5c','#b07040','#74482e']},
      thatch:{brown:['#d2ac72','#a88050','#7e5c3a','#553e28']},
      whitewash:{cream:['#fdf4d8','#efe0b8','#cbb890','#928264'],ochre:['#fbe6b4','#efce8c','#c8a46a','#8c704c'],rose:['#fde8de','#f0cdbe','#c9a496','#8e6e66']},
      daub:{ochre:['#f6dca4','#e6c07e','#be9a62','#86684a'],white:['#fbf6ea','#ebe3cf','#c4b9a2','#8a8072']}}};
  PX.BUILD_DETAIL=BUILD_DETAIL;
  /* its decals, from patterns in a culture's colours (A its lit letter, B its shade), each with its own fine picture (model.js
     fineRows, PX.MODEL_EXTRA.fine): a window with open slatted shutters in the culture's colour, the same over a flower box (6 x 5,
     fine 12 x 10: a mullion and transom, four lights of glass the game lights at night, its lintel and sill); a plank door with iron
     straps and a little light in a stone surround on its step (5 x 9, fine 10 x 18); a shop's hanging sign, its picture by its kind
     (KitSign...: 6 x 5, fine 12 x 10); joists' ends under a jetty (KitJoists, 15 x 1) */
  const sub=(rows,A,B)=>rows.map(r=>r.replace(/A/g,A).replace(/B/g,B));
  const KIT_ROWS={
    winS:[['.llll.','AtGgtB','BtggtA','AtggtB','.llll.'],['.llllllllll.','ABttttttttAB','BAtGgttGgtBA','ABtggttggtAB','BAttttttttBA','ABtggttggtAB','BAtggttggtBA','ABttttttttAB','.llllllllll.','..l......l..']],
    winB:[['.llll.','AtGgtB','BtggtA','rcrrcr','.bbbb.'],['.llllllllll.','ABttttttttAB','BAtGgttGgtBA','ABtggttggtAB','BAttttttttBA','ABtggttggtAB','.rcrrcrcrrc.','crcrcrrcrcrc','.bbbbbbbbbb.','..b......b..']],
    door:[['.lll.','ltttl','lAgAl','lABAl','liiil','lABkl','lABAl','liiil','ppppp'],
      ['..llllll..','.llttttll.','lltttttttl','ltABggBAtl','ltABggBAtl','ltABAABAtl','ltiiiiiitl','ltABAABAtl','ltABAABAtl','ltABAAkAtl','ltABAABAtl','ltABAABAtl','ltiiiiiitl','ltABAABAtl','ltABAABAtl','llllllllll','pppppppppp','pppppppppp']]};
  /* the kit's other openings (the owner, 2026-12-26: "Can you add more variations of roof windows, doors etc to the structures for each
     theme, races, cultures? So it can be used for combinations"), fine pictures alone (their coarse rows halved from them: half): an
     arched window in a stone surround (Win<name>A), a wide casement of six lights in a painted frame (Win<name>L); an arched plank
     door, strapped, a ring on it (Door<name>A), a ledged and braced one in a timber frame (Door<name>Z). A culture's look.detail.kinds
     says which of a building's openings go through them */
  const KIT_MORE={
    WinA:['...llllll...','..lttttttl..','.ltGgttGgtl.','.ltggttggtl.','.ltggttggtl.','.lttttttttl.','.ltggttggtl.','.ltggttggtl.','.llllllllll.','..l......l..'],
    WinL:['.llllllllll.','.AAAAAAAAAA.','.AGgBGgBGgA.','.AggBggBggA.','.ABBBBBBBBA.','.AggBggBggA.','.AggBggBggA.','.AAAAAAAAAA.','.llllllllll.','..l......l..'],
    DoorA:['...llll...','..lttttl..','.ltABBAtl.','ltABAABAtl','ltABAABAtl','ltiiiiiitl','ltABAABAtl','ltABAABAtl','ltABAABAtl','ltABAAkAtl','ltABAAkAtl','ltABAABAtl','ltiiiiiitl','ltABAABAtl','ltABAABAtl','llllllllll','pppppppppp','pppppppppp'],
    DoorZ:['tttttttttt','tttttttttt','ttBBBBBBtt','ttABAABAtt','ttAAAABBtt','ttAAABBAtt','ttAABBAAtt','ttABBAAAtt','ttBBBBBBtt','ttABAAkAtt','ttAAAABBtt','ttAAABBAtt','ttAABBAAtt','ttABBAAAtt','ttBBBBBBtt','ttABAABAtt','pppppppppp','pppppppppp']};
  // (a fine picture's coarse rows: of each 2 x 2 its commonest letter, a solid one before an empty one, the earlier on a tie)
  const half=rows=>Array.from({length:rows.length>>1},(_,r)=>Array.from({length:rows[0].length>>1},(_,c)=>{const q=[...rows[2*r].slice(2*c,2*c+2),...rows[2*r+1].slice(2*c,2*c+2)],n=ch=>q.filter(x=>x===ch).length-(ch==='.'?.5:0);
    return q.reduce((a,ch)=>n(ch)>n(a)?ch:a)}).join(''));
  const SIGN_ICON={Mug:['.yyy..','.yyyy.','.yyy..'],Anvil:['hhhhh.','.hhh..','hhhhh.'],Sheaf:['y.y.y.','.yyy..','.y.y..'],Crate:['tttt..','t..t..','tttt..'],
    Barrel:['.ddd..','iiiii.','.ddd..'],Bread:['.yyy..','yyyyy.','......']};
  const KIT={decals:{KitJoists:['t.t.t.t.t.t.t.t']},fine:{KitJoists:['tt..'.repeat(7)+'tt','tt..'.repeat(7)+'tt']},alts:BUILD_DETAIL.alts};
  for(const [k,ic] of Object.entries(SIGN_ICON)){KIT.decals['KitSign'+k]=['tttt..','..t.t.','.tttt.','.tyyt.','.tttt.'];
    KIT.fine['KitSign'+k]=['tttttttt....','tttttttt....','.....t..t...','.....t..t...','..tttttttttt',...ic.map(r=>'..tb'+r.replace(/\./g,'b')+'t.'),'..tbbbbbbbbt','..tttttttttt']}
  // (a culture's own windows and door from the patterns, for its registerBuildStyle's decals and fine: Win<name>S, Win<name>B,
  // Door<name>K, and the others (KIT_MORE); A, B its letters, lit and shade)
  const kitDecals=(name,A,B)=>{const out={decals:{},fine:{}},put=(n,[c,f])=>{out.decals[n]=sub(c,A,B);out.fine[n]=sub(f,A,B)};
    put('Win'+name+'S',KIT_ROWS.winS);put('Win'+name+'B',KIT_ROWS.winB);put('Door'+name+'K',KIT_ROWS.door);
    for(const [k,f] of Object.entries(KIT_MORE))put(k.replace(/^(Win|Door)/,'$1'+name),[half(f),f]);return out};
  for(const k in KIT)for(const [n,v] of Object.entries(KIT[k]))EXTRA[k][n]=v;

  /* a building's details (in a cluster each building's: its part names' prefix), from its own dice: its look number v (spec.vary,
     else from its seed), its rank (spec.rank, else a town type's 1, else 0). From v: its roof's colour by its material (look.detail.
     roofs[rank][material]: the alts it goes through, '' its own), then (s, v over the roofs' count) its walls' colour (look.detail.
     walls[material]), its framing (BUILD_DETAIL.pats) and its roofs' rise (rises): two of different v differ in their roof or in their
     walls or framing (sig). From its seed (pick): which of its people's windows and doors it has (kind) and its roofs' shape (top),
     so these combine with the rest. on false (BUILD_DETAIL.on off, or a look without detail): nothing */
  class Detail{
    // (green: hedges grow here; none in the desert, the owner, 2026-12-13: "Dont let them spawn in desert". Its chance still rolled,
    // so the rest of a building's dressing is as it was)
    constructor(o,k){const D=BUILD_DETAIL,L=o.look.detail;this.o=o;this.L=L||{};this.on=!!(D.on&&L);this.green=o.env!=='desert';
      const v0=o.vary!=null?o.vary|0:Math.floor(PX.hash(o.seed|0,7,57)*D.vary);this.v=(v0+(k|0))%D.vary;this.k=k|0;
      this.rank=Math.max(0,Math.min(2,o.rank!=null?o.rank|0:TOWN.includes(o.type)?1:0));this.d=PX.dice(PX.rng((o.seed|0)*7907+this.v*613+(k|0)*97+4051));
      this.R=(this.L.roofs||[])[this.rank]||{};const n=Math.max(1,(this.R.tile||this.R.thatch||[]).length),s=Math.floor(this.v/n),
        tl=Math.max(1,...Object.values(this.L.walls||{}).map(a=>a.length));this.s=s;
      this.pat=D.pats[Math.floor(s/tl)%D.pats.length];this.rise=D.rises[this.v%D.rises.length];this.sig=this.v%n+'/'+s}
    // (its roof's alt on a material, its walls' on theirs: '' none)
    alt(mat){const a=this.R[mat];return a&&a.length?a[this.v%a.length]:''}
    tint(mat){const a=(this.L.walls||{})[mat];return a&&a.length?a[this.s%a.length]:''}
    // (one of n by the building's own dice, salt apart from its other choices: its openings' and its roof's shape, so they combine)
    pick(n,salt){return Math.floor(PX.hash((this.o.seed|0)+this.k*131,this.v,salt)*n)%n}
    // (another kind for a decal's: look.detail.kinds {kind: its others, '' its own}; a building's doors all one, its windows all one)
    kind(kind){const a=(this.L.kinds||{})[kind];return a&&a[this.pick(a.length,/^Door/.test(kind)?71:73)]||kind}
    /* another shape for a ridged roof p on its box b (look.detail.tops[rank][form]: fields laid over the roof, {} its own: a half
       hip's clip, a gablet, a stepped gable's step, a leaf roof's prof; walls: only over walls of these): on a roof wide and high
       enough for it (BUILD_DETAIL.top), a half hip never over a gable with a window in it (gabled: it would be cut) */
    top(p,b,gabled){const a=((this.L.tops||[])[this.rank]||{})[p.form],K=BUILD_DETAIL.top;if(!a||!a.length||p.rise<K.rise||((p.axis||'u')==='u'?b.v[1]-b.v[0]:b.u[1]-b.u[0])<K.span)return;
      const {walls,...t}=a[this.pick(a.length,79)];if(!(t.clip&&gabled)&&!(walls&&!walls.includes(b.wall)))Object.assign(p,t)}
    // (a chance by rank: BUILD_DETAIL[k][rank])
    may(k){return this.on&&this.d.chance(BUILD_DETAIL[k][this.rank])}
    /* finish a plan (the style's last word on each type and cluster; each part and decal once, p.kd): its framed houses of two
       storeys jettied (look.detail.jetty: the upper floor out over the ground floor front and back, the joists' ends under it); a
       chimney on a house without one (look.detail.chimneys); its pitched roofs the building's colour and rise (its wings' and dormers' with
       it), an eave's shade under each; its walls their colour; its framed walls in its pattern; its windows and door the culture's kit ones (look.detail.win:
       {from: the kinds it swaps, prefix}, a flower box under some of the ground floor's; door: [from, to]), then the building's own
       of each (look.detail.kinds); its ridged roofs another shape (look.detail.tops); a shop's sign by its type (look.detail.signs) */
    static finish(Q,o){if(!BUILD_DETAIL.on||!o.look.detail)return Q;const L=o.look.detail,boxes={},by=new Map(),S1=RULE.storey[1],
        grp=n=>{const i=n.indexOf('.');return i<0?'':n.slice(0,i)},wg=w=>grp(w.slice(0,w.lastIndexOf('.'))),of=g=>{if(!by.has(g))by.set(g,new Detail(o,by.size));return by.get(g)},
        dec=(wall,kind,at,z)=>Q.decals.push({wall,kind,at,z});// (a cluster's Q is its plain plan, not a Plan: pushed as Plan#dec and #chim do, its parts' z already lifted)
      if(L.jetty)for(let i=0;i<Q.parts.length;i++){const p=Q.parts[i];if(p.kd||p.jt||p.k!=='box'||!p.rail||!p.frame||p.thin||p.keep||p.z[1]-p.z[0]<RULE.storey[2])continue;
        const J=BUILD_DETAIL.jetty,z1=p.z[0]+S1,lo=Object.assign({},p,{name:p.name+'j',z:[p.z[0],z1],rail:false,jt:1});Object.assign(p,{z:[z1,p.z[1]],v:[p.v[0]-J,p.v[1]+J],foot:null,jt:1});Q.parts.splice(i+1,0,lo);
        for(const dc of Q.decals){const m=!dc.gable&&dc.wall.slice(0,dc.wall.lastIndexOf('.'))===p.name;if(!m)continue;if(dc.z<S1)dc.wall=lo.name+dc.wall.slice(p.name.length);else dc.z-=S1}
        if(p.u[1]-p.u[0]>=16)dec(lo.name+'.S','KitJoists',.5,S1-1)}
      for(const p of Q.parts)if(p.k==='box')boxes[p.name]=p;
      if(L.chimneys){const has=new Set(Q.parts.filter(p=>p.k==='chimney').map(p=>grp(p.name))),main={};
        for(const p of Q.parts){if(p.kd||p.k!=='roof'||p.keep||!/^(gable|hip)$/.test(p.form))continue;const b=boxes[p.on],g=grp(p.on),w=b&&Q.dwellings[b.dw];if(!w||!/^(home|inn)$/.test(w.role)||b.thin||b.keep||has.has(g))continue;
          const a=(b.u[1]-b.u[0])*(b.v[1]-b.v[0]);if(!main[g]||a>main[g].a)main[g]={a,b,r:p}}
        for(const [g,{b,r}] of Object.entries(main)){if(!of(g).d.chance(BUILD_DETAIL.chimney))continue;const au=(r.axis||'u')==='u',at=au?[b.u[1]-4,(b.v[0]+b.v[1])/2-1]:[b.u[1]-3,b.v[0]+3];
          Q.parts.push({k:'chimney',name:(g?g+'.':'')+'kc'+Q.parts.length,at,w:3,z:[b.z[1]-1,b.z[1]+Math.round(r.rise*of(g).rise)+2],mat:o.look.chimney||'stone'})}}
      const gabled=new Set(Q.decals.filter(d=>d.gable).map(d=>d.wall.slice(0,d.wall.lastIndexOf('.'))));
      for(const p of Q.parts){if(p.kd)continue;p.kd=1;const D=of(grp(p.name||p.on||''));
        if(p.k==='roof'&&!p.keep&&/^(gable|hip)$/.test(p.form)){const b=boxes[p.on];if(!b||b.thin||b.keep)continue;const a=D.alt(p.mat);if(a)p.alt=a;p.es=BUILD_DETAIL.eave;
          p.rise=Math.max(3,Math.round(p.rise*D.rise));D.top(p,b,gabled.has(p.on))}
        else if(p.k==='roof'&&!p.keep&&boxes[p.on]&&!boxes[p.on].thin&&!boxes[p.on].keep)D.top(p,boxes[p.on])
        else if(p.k==='box'&&!p.thin&&!p.keep){const t=D.tint(p.wall);if(t)p.alt=t;if(p.frame&&p.wall!=='plank')p.fpat=D.pat}}
      const W=L.win||{},dr=L.door||[];
      Q.decals.forEach((dc,i)=>{if(dc.kd)return;dc.kd=1;if(W.from&&W.from.includes(dc.kind))dc.kind=W.prefix+(dc.z<=3&&PX.hash(o.seed|0,i,13)<BUILD_DETAIL.box?'B':'S');else if(dc.kind===dr[0])dc.kind=dr[1];
        if(L.kinds)dc.kind=of(wg(dc.wall)).kind(dc.kind)});
      // (no sign of its own: one beside its front door, where the wall is tall enough and nothing else is there)
      const sg=L.signs&&L.signs[o.type];if(sg&&!Q.decals.some(d=>/^KitSign/.test(d.kind))){const s=Q.decals.find(d=>/^Sign/.test(d.kind)&&!d.gable);if(s)s.kind=sg;
        else{const dc=Q.decals.find(d=>/^Door/.test(d.kind)&&/\.S$/.test(d.wall)&&!wg(d.wall)),b=dc&&boxes[dc.wall.slice(0,-2)];
          if(b){const H=b.z[1]-b.z[0],W=b.u[1]-b.u[0],at=dc.at>.5?dc.at-.25:dc.at+.25,z=H-7;
            if(H>=9&&!Q.decals.some(d=>d.wall===dc.wall&&d!==dc&&Math.abs(d.at-at)*W<8&&d.z<z+5&&d.z+5>z))dec(dc.wall,sg,at,z)}}}
      return Q}}
  /* the kit's pieces for a style's plans (h: house()'s result {u, v, z, rise}; n names the parts) */
  const DK={Detail,BUILD_DETAIL,decals:kitDecals,half,
    // a cross-gable: a wing w wide at c along the front, its gable to the street, jutting a px (x.jut, 1 unless said), its ridge under
    // the house's; the front's windows behind it moved onto it, a window in its gable (x: on the house's name, wall, frame, z0 its
    // foot: an upper floor's wing on a jetty)
    crossGable(Q,n,h,c,w,x){x=x||{};const o=Q.o,j=x.jut==null?1:x.jut,v1=h.v[1]+j,d=Math.min(h.v[1]-h.v[0],w+2),rise=Math.min(h.rise-1,Math.round(w*.6)),base=x.on||'h',W=h.u[1]-h.u[0],z0=x.z0|0;
      Q.box(n,[c-w/2,c+w/2],[v1-d,v1],[z0,h.z],x.wall||o.wall,{frame:x.frame!==undefined?x.frame:o.look.frame,foot:z0?null:'stone',rail:x.rail});
      Q.roof(n,'gable','v',rise,x.roof||o.roofMat,{lip:1,ov:1});
      const bz=((Q.parts.find(p=>p.name===base)||{}).z||[0])[0]-(Q.lift|0);
      for(const dc of Q.decals)if(dc.wall===base+'.S'&&!dc.gable&&dc.z+bz>=z0&&!/^Door/.test(dc.kind)){const u=h.u[0]+dc.at*W;if(Math.abs(u-c)<w/2+1){dc.wall=n+'.S';dc.at=Math.max(.2,Math.min(.8,(u-c)/w+.5));dc.z+=bz-z0}}
      Q.dec(n+'.S',x.win||o.look.win,.5,Math.max(1,rise-6),true);return{u:[c-w/2,c+w/2],v:[v1-d,v1],z:h.z,rise}},
    // a dormer on the front slope (the generic's, at c along it)
    dormer:(Q,n,h,c)=>dormer(Q,n,h.u,h.v,h.z,c),
    // a hood over a door at u (its wall's front at v, z the door's head), on the wall
    porch(Q,n,u,v,z){Q.box(n,[u-3.5,u+3.5],[v,v+2],[z,z+1],'timber',{thin:true});Q.roof(n,'gable','u',1,Q.o.roofMat,{o:0,ov:0})},
    // (the dressing below free (model.js): drawn, never in the fit, so the building its size without it; dropped where out of the cell)
    // a garden plot beside a house (u0..u1, v0..v1): its rows of crops or flowers on the ground (the ground layer), round it a low
    // fence of the culture's or a hedge of round clipped bushes, open toward the street
    garden(Q,D,n,u0,u1,v0,v1){const k0=Q.parts.length,fl=D.d.chance(BUILD_DETAIL.dress.bed);for(let v=v0+1,k=0;v+2<=v1;v+=3,k++)Q.bed([u0+1,u1-1],[v,v+2],fl&&k%2===0?'flower':'crop');
      const pts=[[u0,v1],[u0,v0],[u1,v0],[u1,v1]];if(D.L.hedges&&D.d.chance(BUILD_DETAIL.dress.hedge)&&D.green)DK.hedge(Q,n,pts,(Q.o.seed|0)+u0);else Q.fence(pts,null,3,D.L.fence||'plank');DK.free(Q,k0,n)},
    // a hedge of round clipped bushes along points (each run straight along u or v), its top lit, its foot in shade, ragged
    hedge(Q,n,pts,rs){for(let i=0;i+1<pts.length;i++){const a=pts[i],b=pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(1,Math.round(L/2.6));
      for(let j=0;j<=k;j++){const t=j/k;Q.round(n+i+'_'+j,[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],1.5,[0,1.5],'canopy',{form:'cone',rise:1.5,mat:'canopy',o:0,lip:0},{rough:.6,rs:(rs|0)+i*7+j})}}},
    // a shop's goods beside it: barrels, crates and sacks (k of them, from at along v), a bench now and then
    goods(Q,D,at,k){const k0=Q.parts.length,T=['barrel','crate','sacks','barrel'];for(let i=0;i<(k||2);i++)Q.prop(T[(D.v+i)%T.length],[at[0]+(i%2)*2,at[1]+i*2.4],i%2,1.4);DK.free(Q,k0,'gs')},
    // (the parts from k0 on a free group, n)
    free(Q,k0,n){for(let i=k0;i<Q.parts.length;i++)Q.parts[i].free=Q.parts[i].free||n},
    // joists' ends along a jettied floor's foot (wall: the lower wall's name, z its top)
    joists:(Q,wall,z)=>Q.dec(wall,'KitJoists',.5,z-1)};
  PX.detailKit=DK;
  PX.planKit={Plan,RULE,house,dormer,lean,stilts,cross,sails,crag,curtain,shed,plans:T,piece,made,prop:P,row,stable,fire,hallDeck,watchTurret,clusters:CL,detail:DK,yard:YARD,stableYard,railPen,herdYard,stallsAt};
})(window.PX=window.PX||{});
