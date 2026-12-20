'use strict';
window.ARENA=true;// (the battle screen's own rules, on its own field: tests/harness.js)
// Snapshot baseline reviewed for schema v2: persistent IDs, homogeneous formations, new deployment lanes and source-army links.
// Behavioral assertions below are retained; old category-bucket fingerprints no longer describe this architecture.
// Fixed field fixtures characterize player command routing before extraction; no combat frames or random world actors.
// (moved 2026-11-30, on purpose, every case, on Linux Chromium: the owner, "Now rebalance all equipments and make set bonus": the
//  characters on these fields (companions, lords and their men in the game's ordinary gear by tier: world/characters.js) fight with
//  the re-tuned weapons (greatsword 2.5 a tier, warhammer 4 and 2.5, axe 1.8 and 1.6) and armour sets (three pieces of one material
//  worn: data/gear.js GEAR_SETS, core/items.js setMods); your hero's starting kit (a wooden sword) is unchanged. Not re-recorded
//  here: the recorded values are the owner's machine's; to be measured there)
// (moved 2026-12-06, on purpose, none for a battle rule, on Linux Chromium: the owner, "Now to improve the layout and variants".
//  Every holding's lots moved (a heart before each gate, three forms for its houses: world/lots.js LOT_HEART, LOT_FORMS;
//  doc/HOLDING_VARIANTS_DESIGN.md §2 "As built"), and these fights begin on that world: what begin draws before the game's number.
//  No battle file changed. Checked: with the layout rules off (the note over EXPECT in tests/worldprint.js) every case gives its
//  recorded value. NOT re-recorded: the owner's leave was for the world's fingerprints; these wait for the owner's. As measured
//  here, twice the same: attack 4f21e781, orders 4bb3799b; the rest held)
// (moved again 2026-12-07, on purpose, none for a battle rule, on Linux Chromium: the owner, "Yes, go with your recommendations and
//  build step 1". A walled holding keeps few gates, its other roads are led round the walls and its works' tracks keep clear of
//  them or come in by a postern (step 1 of doc/CASTLE_LAYOUT_DESIGN.md; world/ringroads.js, world/mapplan.js MapPlan#rule, foots),
//  and these fights begin on that world: what begin draws before the game's number. No battle rule changed: battle/worldbattle.js
//  nearestOf only readies a grid no search had readied, where it threw before (tests/nofreeze.js met it); these values are the same
//  with and without it. Checked: with the roads not led (the note over EXPECT in tests/worldprint.js) every case gives the value
//  measured on 2026-12-06, above. NOT re-recorded: the owner's leave was for the world's fingerprints; these wait for the owner's.
//  As measured here, twice the same: attack 1a6d033f, orders 6cb894b3; every other case gives its recorded value)
// (re-recorded 2026-12-07, on purpose, on Linux Chromium, none for a battle rule. Leave: the owner's "Yes go with 2 but also fix
//  the building slot to attach to the grid", their answer when step 2 was offered together with re-recording these six suites'
//  values; read as leave for both, and told to them so. Re-recorded: its 2 cases that no longer gave the recorded value, each to
//  the value it gives on this world. Two reasons. The moves noted above and not recorded then (the notes since its last record):
//  orders stands where those left it. And this batch's, which moved attack: every holding's own buildings stand in slots and its
//  roads come in as streets along the grid (world/lots.js LOT_GRID, world/streets.js TownStreets), and these fights begin on that
//  world: what begin draws before the game's number. Step 2 of the castle plans is in the same batch (world/mapplan.js
//  MapPlan#bank, step) and moves none of the world's own fingerprints. No battle rule changed: battle/ringworks.js only keeps men
//  off a gate's tower that is not drawn, at a siege on the map (the check below keeps it, and gives the old values). Checked: with
//  this batch's rules off (the note over EXPECT in tests/worldprint.js) every case gives the value measured on 2026-12-07, above.
//  Measured twice, the same. Each, old to new: attack 21ff1d99 to 325e955e; orders 5a73151e to 6cb894b3.)
// (re-recorded 2026-12-07 again, on purpose, on Linux Chromium, none for a battle rule: step 3 of doc/CASTLE_LAYOUT_DESIGN.md.
//  Leave: the owner's "Please complete 3 as well", after the last batch's report told them these six suites' values move with the
//  world (and §9's question 2, answered "Yes, go with your recommendations": the steps that move lots re-record the world's
//  fingerprints); read as leave for these too, and told to them so. Re-recorded: its 2 cases that no longer gave the recorded
//  value, each to the value it gives on this world. The reason: a fort or a castle is laid out by a plan now (world/castleplan.js
//  CastlePlan, data/castleplans.js CASTLE_PLANS): its curtain's box round its keep, its buildings in slots along its walls, its
//  works before its gate, its roads brought round to its one gatehouse; and these fights begin on that world: what begin draws
//  before the game's number. No battle rule changed. Checked: with CASTLE_PLANS.on false every case gives the value recorded
//  before. Measured twice, the same. Each, old to new: attack 325e955e to 4f21e781; orders 6cb894b3 to e8176c28.)
// (re-recorded 2026-12-08, on purpose, on Linux Chromium, none for a battle rule: steps 4 and 5 (its first half) of
//  doc/CASTLE_LAYOUT_DESIGN.md. Leave: the owner's "Ok go step 4, 5 and 6" (and section 9's question 2, answered "Yes, go with your
//  recommendations": the steps that move lots re-record the world's fingerprints), read as leave for these too, as for steps 2 and
//  3, and told to them so. Re-recorded: its 2 cases that no longer gave the recorded value, each to the value it gives on this
//  world. The reason: a castle's keep stands in its own walled ward, its way in bent through that ward's gate (world/mapplan.js
//  WardWall), and a fort or a castle takes an arrangement chosen by its land, culture, neighbour and seed (world/castleplan.js
//  CastlePlan.choose: Frosthelm a road fort, Dustfang a horde ring, Tidewatch a water castle); and these fights begin on that
//  world: what begin draws before the game's number. No battle rule changed. Checked: with CASTLE_PLANS.use A alone and inner.on
//  false every case gives the value recorded before. Measured twice, the same. Each, old to new: attack 4f21e781 to 325e955e;
//  orders e8176c28 to b3858d0d.)
// (re-recorded 2026-12-08 again, on purpose, on Linux Chromium, none for a battle rule: the mountains (doc/MOUNTAINS_DESIGN.md
//  steps 1 to 4) and steps 5 (its second half) and 6 of doc/CASTLE_LAYOUT_DESIGN.md, with their rounds for any world. Leave: the
//  owner's "Go with your recommendations" (the mountains) and "Ok go step 4, 5 and 6", as before, and "Go to the next steps skip
//  full testing for each and test only relevant": one re-record for the batch. Re-recorded: its one case that no longer gave the
//  recorded value, to the value it gives on this world. The reason: the generator lays a mountain massif with highland about it
//  (world/worldgen.js genMassif, GEN_MOUNT), so the land, its roads and holdings move; a castle's wards may join and a city takes a
//  plan (world/castleplan.js, world/cityplan.js); and these fights begin on that world: what begin draws before the game's number.
//  No battle rule changed. Checked: with battle/terrain.js and battle/worldbattle.js as at the last re-record (2801460: the flyers'
//  skip, openNear and the step off rock taken out) every case gives these same values. Measured twice, the same. rts on seeds 1, 2
//  and 44 held. Each, old to new: orders b3858d0d to 5a73151e.)
// (re-recorded 2026-12-09, on purpose, on Linux Chromium, none for a battle rule: step 5c of doc/CASTLE_LAYOUT_DESIGN.md, castles
//  and forts on strong ground with their backs to the cover. Leave: the owner's "Go with your recommendations, and for the layout
//  that has a castle at the edge, normally they have mountains cover their back" and "Go to the next steps skip full testing for
//  each and test only relevant": one re-record for the batch. Re-recorded: its 2 cases that no longer gave the recorded value, each
//  to the value it gives on this world. The reason: the generator moves a castle or fort up to 6 tiles to ground with one side
//  covered by water, rock or a drop (world/worldplace.js placeStrongAll, PLACE_FORT.cover), after the hamlets stand; its plan turns
//  its back to the cover (world/castleplan.js; data/castleplans.js CASTLE_PLANS.cover); roads through a ring are led round it
//  (world/streets.js detour). So holdings, their roads and the land claimed move, and these fights begin on that world. No battle
//  rule changed. Checked: with PLACE_FORT.cover 0 and CASTLE_PLANS.cover off every case gives its value as recorded before.
//  Measured twice, the same. rts on seeds 1, 2 and 44 held. Each, old to new: attack 325e955e to 1a6d033f; orders 5a73151e to
//  97cce015.)
// (re-recorded 2026-12-10, on purpose, on Linux Chromium, none for a battle rule: the moat as water, wider and all the way round.
//  Leave: the owner's brief of 2026-12-10, "Please check moat, consider them as water and make sure they blend well with water
//  and other tiles. Moat should be wider as well and should completely place around walls (if any)", with these re-records
//  allowed where the moat moves them. Re-recorded: its 2 cases that no longer gave the recorded value, each to the value it gives
//  on this world. The reason: a moated ring's band is 2 tiles now (TOWN_WALL.moat.width) and closed round it (world/mapplan.js
//  MapPlan#ditch, moatWays), so the roads led round it, its posterns (foots) and its works outside (world/lots.js wallBox,
//  estateSpot: a work the band leaves no room for is looked for farther out) move; the tiles, the holdings' lots and the land
//  claimed move (worldprint W1, W3, W4), and these fights begin on that world (you start at Ashford, a moated city). No battle
//  rule changed. Checked: with TOWN_WALL.moat.width 0 every case gives its value as recorded before. Measured twice, the same.
//  rts on seeds 1, 2 and 44 held.
//  Each, old to new: attack 1a6d033f to 4f21e781; orders 97cce015 to b3858d0d.)
window.RUN=()=>{const o=[],ok=(c,m)=>o.push((c?'PASS ':'FAIL ')+m),t=T,G=t.G,P=t.P,random0=Math.random,measure0=t.measureField;
  // line_drag reviewed after the ranged-facing fix: hero moveTo receives the ghost's face, not turn:false.
  // Attack/orders messages now identify the enemy formation by its safe group name.
  // move, attack, line_drag re-recorded for the AI handed per group (deploy.js): their orders under Auto take back only the groups
  // ordered (the rest stay the AI's, the log says whom), not the whole army; with the old whole-army take-back the hashes are as before.
  // line_drag: b68251ea -> 7a82a8aa (2026-10-24): hero now owns one share on the line, in selection order.
  // The hotkey-only refactor retained all 19 old hashes; only this hero-inclusive fixture changes with the new planner.
  // (all 19 re-recorded 2026-11-01, on purpose, at the sweep fix after the night of 2026-10-31. The baseline had stood through
  //  every move since, found commit by commit on the first-parent history (a worktree at each commit): 696de87 the owner's notes of
  //  2026-10-25, f8cfe32 battles open ready for Start Battle and fa23bde battles longer (all 19 at each); then the night's troop
  //  tree (data/units.js, races.js, matchups.js, world/holding.js: the kinds, their names and stats) and the AI march styles
  //  (setup.js arrangeMarch, from world/marchstyles.js). Checked: with those four files as at 803bd3a and march.js marchLayout's
  //  style null, every one is 803bd3a's again. Were pick f8ea01cb, select 870a2099, boxes 627fa3d1, control_groups 1f6e535a, move
  //  619baeb8, queue e3988d7e, attack 30a7c1a9, own_icon bca1cbbd, orders 78927b0f, flags d5c9b760, formations 740cba6b, line_drag
  //  7a82a8aa, deployment 8cf425b5, empty 3ce8e39b, pointer_select f60d232d, pointer_orders d9382130, pointer_line 1a6d2d33, touch
  //  5f816ed1, keyboard 03b1480f)
  // (own_icon re-recorded 2026-11-01, on purpose: men fill the nearest free place (the owner, 2026-11-01); core/assign.js SLOTFILL, formations.js layForm): its group's
  //  slots go to its men by the least walking in all, not front slots first, so its men's sx, sy differ. With SLOTFILL.on false it
  //  is 64453fda again and the other 18 held both ways. Was 64453fda)
  // (re-recorded 2026-12-05, on purpose, with the owner's leave ("Ok"), on Linux Chromium, none for a battle rule: the 5 of 19 cases
  //  that stood off their records, each move traced to its commit by measuring every case at the commits between (nothing moved between
  //  them; measured twice at the head, the same). They were off already by the moves written down at the head of this file and left
  //  unrecorded then (2026-11-30 the gear rebalance and your hero's speed, 2026-12-01 the skill trees; measured at 99e306e), move,
  //  own_icon, touch by those alone. Two since. The backgrounds' smaller starting bonuses (48a2daa "Reduce Ashmark background starting
  //  bonuses", in the codex merge cba7e7a, 2026-12-04; data/progression.js, core/session.js): a veteran soldier's damage bonus 0 for 1,
  //  free levels One-Handed 6 for 15 and Leadership 3 for 8, 30 gold for 60, no standing at home; your hero's numbers, in each snapshot
  //  that holds them (every case begins a soldier's game): none. Crossings kept apart (babc4ed, 2026-12-05; world/worldplace.js
  //  placeApart): the world these fights begin on moved, 74 crossings for 94 and the roads with them: attack, orders. Were move d888f4e9,
  //  attack f3d329d3, own_icon 5db3fe6e, orders 1d6414ea, touch 1e22ee24)
  // (re-recorded 2026-12-10 again, on purpose, on Linux Chromium,
  //  none for a battle rule: walls never on water. Leave: the owner's brief of 2026-12-10, "First, dont spawn holding like this,
  //  wall should never cross the rivers", with these re-records allowed where the rule moves them. Re-recorded: its 2 cases that no
  //  longer gave the recorded value, each to the value it gives on this world. The reason: a walled holding stands where its ring's
  //  room is dry (world/worldplace.js PLACE_DRY: on the classic world Ashford, Saltmere, Brinewatch, Karn Hold, Highmoor and others
  //  move a few tiles), its buildings on its centre's bank (world/lots.js lotBank) and its ring's sides where the line holds no
  //  water (world/mapplan.js dryOff, TOWN_WALL.dryOnly), a band's camp further off a walled one; so the holdings, their roads,
  //  works and the land claimed move, and these fights begin on that world. No battle rule changed. Checked: with TOWN_WALL.dryOnly
  //  and PLACE_DRY.on false every case gives its value as recorded before. Measured twice, the same. rts on seeds 1, 2 and 44 held.
  //  Each, old to new: attack 4f21e781 to 6f8a8943; orders b3858d0d to 618f46d8.)
  // (re-recorded 2026-12-11, on purpose, on Linux Chromium, none for a battle rule: the dry rings' follow-ups. Leave: the owner's
  //  "Push and fix" of 2026-12-11, of the note above's brief. Re-recorded: its 2 cases that no longer gave the recorded value, each
  //  to the value it gives on this world. The reason: on the classic world a dry-walled port's harbour stands clear of the wall box
  //  its dry box would have (world/lots.js estateSpot: Brinewatch's and Saltmere's, stranded under their walls before); a work no
  //  track reaches from its gate's roads goes where one reaches a way within its walk (trackReach all: Saltmere's lumber camp,
  //  Oakhurst's lumber camp and quarry, and its fishing port, which found no room before); and a new world's tracks are laid again
  //  once its small things and pens stand, as a load lays them (world/ringroads.js RingRoads.relay: Highmoor's). So the works, the
  //  tracks and the land claimed move, and these fights begin on that world. No battle rule changed. Checked: with world/lots.js
  //  and world/ringroads.js as at 5796f35 every case gives its value as recorded there. Measured twice, the same. rts on seeds 1, 2
  //  and 44 held. Each, old to new: attack 6f8a8943 to 745436ae; orders 618f46d8 to 6dc42f85.)
  // (re-recorded 2026-12-12, on purpose, on Linux Chromium, none for a battle rule: levels in the land (T3 of
  //  doc/CASTLE_LINES_LEVELS_DESIGN.md). Leave: the owner's answer of 2026-12-12 to that design's questions, "the holding or
  //  castles should find the best spots. Or world generation should have that kind of layer", and "Go with recommendations" for its
  //  waves, T3 the one that moves the world; read as leave for these too, and told to them so. Re-recorded: its 2 cases that no
  //  longer gave the recorded value, each to the value it gives on this world. The reason: the generator lays tiered hills in the
  //  land (world/worldgen.js labTiers, GEN_TIERS) and eases roads and fords to ramps (reliefOf, GEN_RELIEF.ramp), so the land, its
  //  rivers, roads and holdings move; castles and forts are sited and planned by the land's steps (world/worldplace.js placeTiers,
  //  world/castleplan.js CastlePlan#levels), and these fights begin on that world. No battle rule changed: battle/ringworks.js
  //  RingWorks#lowAt only keeps a garrison's block off a ring's walk, at a siege on the map. Checked: with GEN_TIERS.on false,
  //  GEN_RELIEF.rampN 0, PLACE_FORT.tier 0, PLACE_TIERS.most 0 and CASTLE_PLANS.fit high, step and spread 0 every case gives its
  //  value as recorded before. Measured twice, the same. rts on seeds 1, 2 and 44 held. Each, old to new: attack 745436ae to
  //  81dc4a30; orders 6dc42f85 to 658f711c.)
  // (re-recorded 2026-12-21, on purpose, on Linux Chromium, none for a battle rule: barracks in the holdings (the owner, 2026-12-21:
  //  "Can you add barracks buildings and make recruitment there?"). Leave: that ask, a step that lays new lots in the holdings, and the
  //  castle plans' standing answer (doc/CASTLE_LAYOUT_DESIGN.md section 9's question 2, "Yes, go with your recommendations": the steps
  //  that move lots re-record the world's fingerprints); read as leave for these too, and told to them so. Re-recorded: its 2 cases
  //  that no longer gave the recorded value, each to the value it gives on this world. The reason: every town, city, fort and castle
  //  lays out a barracks lot once its houses stand (world/lots.js LOT_BARRACKS, Layout init; within its walls where it fits, else its
  //  guardhouse, else where room is left: Ashford's north of its heart, its walls three tiles north with it), so the holdings' lots,
  //  walls, works, tracks and land move, and these fights begin on that world. No battle rule changed. Checked: with LOT_BARRACKS empty
  //  every case gives its value as recorded before. Measured twice, the same. rts on seed 1 held. Each, old to new: attack 81dc4a30 to
  //  aa8ebb9f; orders 658f711c to b52ff1dd.)
  const expected={"pick":"723f5db6","select":"2b845867","boxes":"ee514f7a","control_groups":"e621bf86","move":"6f0f21e3","queue":"bfed0aaf","attack":"aa8ebb9f","own_icon":"10e06120","orders":"b52ff1dd","flags":"9037748f","formations":"598705cc","line_drag":"10a5c3fc","deployment":"6d667ed5","empty":"b7f1987a","pointer_select":"9699bae8","pointer_orders":"2d1c35c9","pointer_line":"05c3e722","touch":"afb8f28e","keyboard":"b5056072"};
  const stable=x=>Array.isArray(x)?x.map(stable):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,stable(x[k])])):x;
  const hash=x=>{let h=2166136261;for(const c of JSON.stringify(stable(x)))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h.toString(16).padStart(8,'0')};
  const methods=['moveTo','attack','queueTo','hold','withdraw','setWalk','setFlag','setForm','setRun'],original={},calls=[];
  const cv=document.querySelector('canvas'),point=(x,y)=>{const p=t.fromField({x,y}),r=cv.getBoundingClientRect();return{clientX:r.left+p.x*r.width/cv.width,clientY:r.top+p.y*r.height/cv.height}};
  const pointer=(type,x,y,button=0,extra={})=>(type==='pointerup'?window:cv).dispatchEvent(new PointerEvent(type,{...point(x,y),button,pointerType:'mouse',bubbles:true,...extra}));
  const click=(x,y,button=0,extra={})=>{pointer('pointerdown',x,y,button,extra);pointer('pointerup',x,y,button,extra)};
  const drag=(x0,y0,x1,y1,button=0,extra={})=>{pointer('pointerdown',x0,y0,button,extra);pointer('pointermove',x1,y1,button,extra);pointer('pointerup',x1,y1,button,extra)};
  const key=(code,extra={})=>window.dispatchEvent(new KeyboardEvent('keydown',{key:code,code,bubbles:true,...extra}));
  // New facing/target identity fields are covered by formationfacing/grouptargeting; retain the legacy command projection.
  const snapshot=(B,results,randomCalls)=>({sel:B.sel,ctrl:B.ctrl,groups:Object.fromEntries(Object.entries(B.groups).map(([id,g])=>[id,{...Object.fromEntries(Object.entries(g).filter(([k,v])=>!['currentFacing','targetGroupId','targetUnitId','resolve'].includes(k)&&(k!=='shieldWall'||v!==false))),tgt:g.tgt&&g.tgt.id}])),
    units:B.units.map(u=>({id:u.id,grp:u.grp,team:u.team,hp:u.hp,x:u.x,y:u.y,sx:u.sx,sy:u.sy})),mark:B.mark,auto:B.auto,deploy:B.deploy,paused:B.paused,
    drag:[B.box||null,B.rdrag||null],lastRc:B.lastRc&&{x:B.lastRc.x,y:B.lastRc.y},camera:B.cam&&{x:B.cam.x,y:B.cam.y,z:B.cam.z,fit:B.cam.fit},
    messages:G.msgs.map(m=>({m:m.m,cls:m.cls})),buttons:[...document.querySelectorAll('[data-order],[data-flag],[data-form]')].map(b=>({order:b.dataset.order,flag:b.dataset.flag==='shieldWall'?undefined:b.dataset.flag,form:b.dataset.flag==='shieldWall'?'wall':b.dataset.form,on:b.classList.contains('on'),pressed:b.getAttribute('aria-pressed'),disabled:b.disabled})),
    results,calls:calls.slice(),randomCalls,next:[Math.random(),Math.random(),Math.random()]});
  // (keep formation off, as it was when these were recorded: move, queue, line_drag and deployment send several groups at once,
  // and on (the default since 2026-11-01) they would go as one turned block: tests/keepform.js)
  const keep0=t.PREFS.keepform.v;t.PREFS.keepform.v=false;
  try{
    Math.random=t.seeded(800);t.act('begin','soldier');G.quietEvents=true;t.W.lords=[];t.GUIDE.on=false;
    window.__commandMeasure=measure0;(0,eval)('measureField=()=>({top:40,bot:560})');
    for(const m of methods){original[m]=t.BattleControl.prototype[m];t.BattleControl.prototype[m]=function(...args){calls.push([m,this.id,args.map(a=>a&&a.unit?{unit:a.id}:a)]);return original[m].apply(this,args)}}
    const cases=['pick','select','boxes','control_groups','move','queue','attack','own_icon','orders','flags','formations','line_drag','deployment','empty','pointer_select','pointer_orders','pointer_line','touch','keyboard'];
    for(const [index,name] of cases.entries()){
      Math.random=t.seeded(900+index);P.troops={hum_foot:4,hum_bow:3,hum_mage:2,hum_knight:2};P.comps={};P.hp=40;P.morale=60;
      G.mode='world';G.modal=false;G.loot=null;G.enc={kind:'party',ref:{x:P.x+8,y:P.y,cool:0},list:['militia','archer','horse'],allies:[],foes:[]};
      t.BDEPLOY.on=name==='deployment';t.BAUTO.on=false;t.startBattle({enemies:G.enc.list,tournament:false,deploy:true});
      const B=t.B,anchors={hero:[100,300],inf:[200,180],arc:[200,380],mag:[140,490],cav:[140,90]};
      for(const g of t.playerGroups()){const gr=B.groups[g],[x,y]=anchors[B.groups[g].role];gr.placeAt(x,y);t.grpUnits(g).forEach(u=>{u.x=x+(u.sx||0);u.y=y+(u.sy||0)})}
      const inf=t.grpUnits(testGroup('inf')),arc=t.grpUnits(testGroup('arc')),enemy=B.units.find(u=>u.team===1);B.units.filter(u=>u.team===1).forEach((u,i)=>{u.x=720;u.y=220+i*80});
      t.frame();B.icons=[];B.sel=testGroup('inf');t.setOrderUI();G.msgs=[];calls.length=0;let randomCalls=0;const stream=t.seeded(1500+index);Math.random=()=>{randomCalls++;return stream()};const results={};
      if(name==='pick'){
        results.own=t.rtsUnitAt(inf[0].x,inf[0].y-6,0).id;results.wrong=t.rtsUnitAt(inf[0].x,inf[0].y-6,1);
        const hp=inf[0].hp;inf[0].hp=0;results.dead=t.rtsUnitAt(inf[0].x,inf[0].y-6,0)?.id??null;inf[0].hp=hp;
        const c=t.fromField({x:400,y:100});B.icons=[{g:testGroup('inf'),team:0,x:c.x-8,y:c.y-8,w:16,h:16,cx:200,cy:180}];results.icon=t.rtsUnitAt(400,100,0).grp;
        ok(results.own===inf[0].id&&results.wrong===null&&results.dead!==inf[0].id&&results.icon===testGroup('inf'),'picking honors team, health, soldier position and group icons');
      }else if(name==='select'){
        t.rtsSelect(arc[0].x,arc[0].y-6,arc[0].x,arc[0].y-6);results.first=B.sel;
        t.rtsSelect(inf[0].x,inf[0].y-6,inf[0].x,inf[0].y-6,true);results.add=B.sel.slice();
        t.rtsSelect(-20,-20,-20,-20,true);results.emptyShift=B.sel.slice();t.rtsSelect(-20,-20,-20,-20);results.empty=B.sel;
        const ally={...inf[0],id:99,grp:testGroup('a_inf'),x:450,y:450};B.units.push(ally);t.rtsSelect(450,444,450,444);results.ally=B.sel;
        ok(results.first===testGroup('arc')&&results.add.includes(testGroup('inf'))&&results.add.includes(testGroup('arc'))&&results.empty===null&&results.ally===null,'click, Shift-add; a click on empty ground or an ally selects none');
      }else if(name==='boxes'){
        t.rtsSelect(250,410,150,140);results.two=B.sel.slice();t.rtsSelect(500,500,550,550);results.empty=B.sel.slice();t.rtsSelect(0,0,t.BW,t.BH);
        ok(results.two.includes(testGroup('inf'))&&results.two.includes(testGroup('arc'))&&JSON.stringify(results.two)===JSON.stringify(results.empty)&&B.sel==='all','reversed boxes select groups; empty boxes keep selection; full boxes select all');
      }else if(name==='control_groups'){
        B.sel=[testGroup('inf'),testGroup('arc')];t.ctrlGroup('1',true);const saved=B.ctrl['1'];B.sel.push(testGroup('mag'));results.copied=saved.length===2;
        arc.forEach(u=>u.hp=0);t.ctrlGroup('1');results.recalled=B.sel;t.ctrlGroup('9');results.missing=B.sel;t.selectGroup(testGroup('arc'));results.dead=B.sel;
        t.selectGroup('all');t.ctrlGroup('2',true);t.selectGroup(testGroup('inf'));t.ctrlGroup('2');t.cycleGroup();results.cycled=B.sel;
        ok(results.copied&&results.recalled===testGroup('inf')&&results.missing===testGroup('inf')&&results.dead===testGroup('inf')&&B.ctrl['2']==='all'&&results.cycled==='hero','control groups copy selections, filter dead groups and retain dynamic All');
      }else if(name==='move'){
        B.sel=[testGroup('inf'),testGroup('arc')];B.auto=true;t.rtsOrder(500,300,{run:true});
        ok(!B.auto&&B.groups[testGroup('inf')].run&&B.groups[testGroup('arc')].run&&B.groups[testGroup('inf')].ax===500&&B.groups[testGroup('arc')].ay-B.groups[testGroup('inf')].ay===200&&!B.mark.foe,'move routes through group controls, preserves offsets and takes command back');
        ok(!t.aiHas(B.groups[testGroup('inf')])&&!t.aiHas(B.groups[testGroup('arc')])&&t.aiHas(B.groups[testGroup('cav')])&&t.aiHas(B.groups.hero),'only the groups ordered: the rest stay the AI’s');
      }else if(name==='queue'){
        B.sel=[testGroup('inf'),testGroup('arc')];t.rtsOrder(450,300);t.rtsOrder(550,340,{queue:true});t.rtsOrder(650,400,{queue:true,run:true});
        ok(B.groups[testGroup('inf')].queue.length===2&&B.groups[testGroup('arc')].queue.length===2&&B.groups[testGroup('arc')].queue[1].y-B.groups[testGroup('inf')].queue[1].y===200,'queued moves keep relative offsets after the final waypoint');
      }else if(name==='attack'){
        B.auto=true;B.groups[testGroup('inf')].setForm('wall');t.rtsOrder(enemy.x,enemy.y-6,{run:true,queue:true});
        ok(!B.auto&&B.groups[testGroup('inf')].tgt===enemy&&B.groups[testGroup('inf')].targetGroupId===enemy.grp&&B.groups[testGroup('inf')].form==='line'&&B.groups[testGroup('inf')].run&&!B.groups[testGroup('inf')].queue.length&&B.mark.foe,'enemy orders select the clicked formation, break walls and ignore waypoint mode');
      }else if(name==='own_icon'){
        const p=t.fromField({x:500,y:100});B.icons=[{g:testGroup('arc'),team:0,x:p.x-8,y:p.y-8,w:16,h:16,cx:200,cy:380}];t.rtsOrder(500,100);
        ok(B.groups[testGroup('inf')].ax===200&&B.groups[testGroup('inf')].ay===380&&!B.mark.foe,'an own-group icon orders movement to its field centre');
      }else if(name==='orders'){
        t.rtsOrder(enemy.x,enemy.y-6);t.setOrder('charge');results.charge=B.groups[testGroup('inf')].tgt===enemy&&!B.groups[testGroup('inf')].walk;
        t.setOrder('advance');results.advance=B.groups[testGroup('inf')].tgt===enemy&&B.groups[testGroup('inf')].walk;t.setOrder('hold');results.hold=B.groups[testGroup('inf')].tgt===null&&B.groups[testGroup('inf')].order==='hold';
        t.setOrder('withdraw');ok(results.charge&&results.advance&&results.hold&&B.groups[testGroup('inf')].order==='withdraw','pace commands preserve targets; hold and withdraw use group mechanics');
      }else if(name==='flags'){
        B.sel=[testGroup('inf'),testGroup('arc')];t.toggleFlag('cease');results.onlyShooters=!B.groups[testGroup('inf')].cease&&B.groups[testGroup('arc')].cease;t.toggleFlag('cease');t.toggleFlag('firm');
        ok(results.onlyShooters&&!B.groups[testGroup('arc')].cease&&B.groups[testGroup('inf')].firm&&B.groups[testGroup('arc')].firm,'shooter-only flags filter groups and mixed flags toggle consistently');
      }else if(name==='formations'){
        t.toggleFlag('shieldWall');results.wall=B.groups[testGroup('inf')].shieldWall;t.toggleFlag('shieldWall');results.line=B.groups[testGroup('inf')].form;
        t.selectGroup(testGroup('cav'));t.setForm('wedge');results.wedge=B.groups[testGroup('cav')].form;t.selectGroup(testGroup('arc'));t.setForm('wall');
        ok(results.wall===true&&!B.groups[testGroup('inf')].shieldWall&&results.line==='line'&&results.wedge==='wedge'&&!B.groups[testGroup('arc')].shieldWall,'shield ability filters eligibility independently of positioning formations');
      }else if(name==='line_drag'){
        B.sel=['hero',testGroup('inf'),testGroup('arc')];B.auto=true;results.short=t.formDragTo(300,200,302,202);results.line=t.formDragTo(400,100,400,450);
        ok(!results.short&&results.line&&!B.auto&&B.groups[testGroup('inf')].ax===400&&B.groups[testGroup('arc')].ay>B.groups[testGroup('inf')].ay&&B.groups.hero.ax===400&&B.groups.hero.ay<B.groups[testGroup('inf')].ay,'dragged lines share group space including the hero on the line');
        const heroMove=calls.find(c=>c[0]==='moveTo'&&c[1]==='hero');ok(heroMove&&heroMove[2][2].face===B.groups.hero.face&&heroMove[2][2].turn!==false,'hero drag forwards the preview facing instead of suppressing the turn');
      }else if(name==='deployment'){
        B.sel=[testGroup('inf'),testGroup('arc')];t.rtsOrder(enemy.x,enemy.y-6,{queue:true,run:true});results.move=B.units.filter(u=>[testGroup('inf'),testGroup('arc')].includes(u.grp)).every(u=>u.x<=t.deployZone().x1);
        results.line=t.formDragTo(180,100,180,450);ok(results.move&&results.line&&!B.groups[testGroup('inf')].tgt&&!B.groups[testGroup('inf')].run&&!B.groups[testGroup('inf')].queue.length&&B.groups[testGroup('arc')].ax<=t.deployZone().x1,'deployment clamps and snaps orders without targets, queues or running');
      }else if(name==='empty'){
        inf.forEach(u=>u.hp=0);B.auto=true;t.rtsOrder(500,300);t.selectGroup(testGroup('inf'));results.invalid=t.formDragTo(100,100,100,250);
        ok(B.auto&&!B.mark&&!results.invalid,'empty selections do not take command or issue moves');
      }else if(name==='pointer_select'){
        click(arc[0].x,arc[0].y-6);results.first=B.sel;click(inf[0].x,inf[0].y-6,0,{shiftKey:true});results.add=B.sel.slice();drag(250,410,150,140);
        ok(results.first===testGroup('arc')&&results.add.includes(testGroup('inf'))&&results.add.includes(testGroup('arc'))&&Array.isArray(B.sel),'real pointer clicks, Shift-add and box drags route selection');
      }else if(name==='pointer_orders'){
        B.lastRc=null;click(500,300,2);results.walk=!B.groups[testGroup('inf')].run;click(500,300,2);results.run=B.groups[testGroup('inf')].run;
        B.lastRc=null;click(600,350,2,{shiftKey:true});ok(results.walk&&results.run&&B.groups[testGroup('inf')].queue.length===1,'real right-click, double-click and Shift-click route move/run/queue');
      }else if(name==='pointer_line'){
        drag(400,150,400,400,2);ok(B.groups[testGroup('inf')].ax===400&&B.groups[testGroup('inf')].files>1&&!B.rdrag,'real right-drag applies formation placement and clears drag state');
      }else if(name==='touch'){
        B.sel='all';click(inf[0].x,inf[0].y-6,0,{pointerType:'touch'});results.select=B.sel;click(500,300,0,{pointerType:'touch'});
        ok(results.select===testGroup('inf')&&B.groups[testGroup('inf')].ax===500&&B.groups[testGroup('inf')].ay===300,'touch selects a group and a subsequent ground touch moves it');
      }else if(name==='keyboard'){
        // (the owner's layout, doc/UNIT_KITS_DESIGN.md §7b (unit kits step 2): the pace on R, withdraw on Backspace; Q W E the stance slots)
        key('Digit1',{ctrlKey:true});t.selectGroup(testGroup('arc'));key('Digit1');results.recalled=B.sel;key('KeyR');results.run=!B.groups[testGroup('inf')].walk;key('KeyH');key('Backspace');
        ok(results.recalled===testGroup('inf')&&results.run&&B.groups[testGroup('inf')].order==='withdraw','real keyboard control groups, flags, hold and withdrawal remain connected');
      }
      const fingerprint=hash(snapshot(B,results,randomCalls));if(expected[name])ok(fingerprint===expected[name],name+' matches '+(['attack','formations'].includes(name)?'independent-group ability':name==='line_drag'?'independent-group facing':'independent-group')+' command state ('+fingerprint+')');else o.push('SNAP '+name+' '+fingerprint);
      ok(Object.values(B.groups).every(g=>g instanceof t.BattleControl),name+': commands retain the existing group model');
    }
  }catch(e){o.push('EXC '+e.message+' '+e.stack)}finally{
    Math.random=random0;t.PREFS.keepform.v=keep0;for(const m in original)t.BattleControl.prototype[m]=original[m];if(window.__commandMeasure){(0,eval)('measureField=window.__commandMeasure');delete window.__commandMeasure}
  }
  const d=document.createElement('pre');d.id='OUT';d.textContent=o.concat(ERR.map(e=>'ERR '+e)).join('\n');document.body.appendChild(d);
};
