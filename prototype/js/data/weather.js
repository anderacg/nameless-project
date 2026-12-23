'use strict';
/* ---------- data: the weather (world/weather.js Weather keeps it, gfx/weather.js draws it; the owner, 2026-11-07: "add weather to
   the game like raining, sunny days, sandstorm etc. some events may relevant to them"). The map is cut into regions of cell x cell
   tiles, each with its climate (the most of its tiles') and its front: a kind of weather and the hour it ends. As a front ends the
   next is drawn from the stream 'weather' (core/rng.js): now and then a neighbour's (spread), if it can come there, else one by
   its climate's weights (climates). Units: tiles, game hours, multipliers.
   on: off, the old way (ambient.js ambWeather: the frost's snow, clear elsewhere; nothing drawn, nothing slowed): the test suites
   run with it off (tests/harness.js), so the fingerprints stand; tests/weather.js turns it on.
   kinds (their order is the save's: an index each):
     n its name (by day a clear sky is day's); like: what the older readers know it as (ambient.js birds, data/tracks.js): clear, rain,
     storm or snow; hours: [least, most] a front of it lasts; say: the line as it comes over you;
     speed: travel on the map x (at home in its climate only home of the loss: speedAt); sight: sight on the map x (visMulAt);
     battle: the field's, as a battle starts there (setup.js battleEnv: env.w): spd everyone's pace x, range shooters' reach x,
       spread an arc's length scatter x, aim a shot's aim off by up to so many radians, sight each man's sight x (B.sightK)
     art (gfx/weather.js): dim the sky's shade [r, g, b, a]; fall {n drops or flakes at full strength, vx, vy px/s, len a streak's
       px (0: a flake), sway px, col}; veil a haze over all [r, g, b, a] and its drifting bands (bands); flash: lightning every
       s, lasting len s ---------- */
const WEATHER={on:true,
  // a region's side in tiles; how often a new front takes a neighbour's; the share of the loss a race at home in the climate feels
  cell:24,spread:.35,home:.5,
  // seconds (real) the drawing eases from one weather to the next, the old fading out as the new fades in; the share of the particles
  // drawn with reducedMotion, and their pace; the size (px) of a haze band's soft cloud, drawn up over the view (gfx/weather.js band);
  // game hours a new front takes to build to its full strength (drawn: a shower before the rain, a haze before the fog)
  // At least eight dry game hours after precipitation; screen-space effect budget and sizes.
  ease:5,calm:.35,slow:.3,band:[64,32],build:1,rest:8,
  visual:{area:230400,max:420,spacing:28,haze:80,alpha:.38,width:.7},
  // the sky a new game opens under where you stand, for its kind's hours (the owner, 2026-11-08: "why always start with raining?": the
  // first fronts are drawn by chance alone, so in spring on the grass a third of games began in rain or a storm and two in three under
  // a grey sky); then the weather turns as ever. null: as drawn
  start:'clear',
  // the seasons (the owner, 2026-11-08: "make it into a seasons"), in the year's order, CLOCK.year days shared between them (a game
  // begins in spring): n its name; mul each kind's chance x there; add more chance of a kind in a climate (winter's snow on the
  // grass and in the swamps, summer's rain in the frost, winter's in the desert)
  seasons:[
    {k:'spring',n:'Spring',mul:{rain:1.15,storm:1,fog:1.2,clear:.9,snow:.6,blizzard:.4,heat:.5}},
    {k:'summer',n:'Summer',mul:{clear:1.3,heat:2.2,storm:1.4,sandstorm:1.4,rain:.7,fog:.4,snow:.4,blizzard:.2},add:{frost:{rain:1.2}}},
    {k:'autumn',n:'Autumn',mul:{rain:1.2,fog:1.8,cloudy:1.3,storm:1.1,clear:.8,heat:.3}},
    {k:'winter',n:'Winter',mul:{snow:1.8,blizzard:1.8,fog:1.3,cloudy:1.2,clear:.8,rain:.5,storm:.4,heat:0,sandstorm:.7},add:{grass:{snow:1.6},swamp:{snow:.8,fog:.6},desert:{rain:.6}}}],
  // the skills a field's weather touches (the owner, 2026-11-08: "make weather effect battle and some of the skill such as rain
  // affect fire arrow which cannot be used"; world/weather.js skillBan, skillMul): no, the weathers it cannot be used in and why
  // (a troop's skill: unitabilities.js abilityWhyNot; a hero's or a champion's: abilities.js); mul, its damage there x (a spell's:
  // abilities.js kitOf). Ids: a troop's skill (fire: Fire arrows) or a character's (fireball, nova)
  skills:{
    fire:{no:{rain:'Too wet: the pitch will not light',storm:'Too wet: the pitch will not light',snow:'The snow puts out the pitch',blizzard:'The blizzard puts out the pitch'}},
    fireball:{mul:{rain:.7,storm:.6,snow:.85,blizzard:.7,heat:1.15}},
    nova:{mul:{snow:1.2,blizzard:1.3,heat:.75}}},
  // each climate's weights (a kind missing never comes there: no sandstorm in the frost, no blizzard in the desert); rain and storms
  // uncommon, clear skies longer and showers shorter (the owner, 2026-11-16: "reduce the weather happen on the world, i still find raining is
  // too much on spring")
  climates:{
    grass:{clear:7,cloudy:3,rain:.65,storm:.12,fog:.8},
    frost:{clear:4,cloudy:3,fog:1,snow:2.5,blizzard:.45},
    desert:{clear:6,cloudy:1,heat:2,sandstorm:.45,storm:.08},
    swamp:{clear:4,cloudy:3,rain:1,storm:.2,fog:1.8}},
  kinds:{
    clear:{n:'Clear',day:'Sunny',like:'clear',hours:[12,30],say:'The sky clears.',speed:1,sight:1},
    cloudy:{n:'Overcast',like:'clear',hours:[8,16],say:'Clouds roll in.',speed:1,sight:.95,
      art:{dim:[40,46,60,.12]}},
    rain:{n:'Rain',like:'rain',hours:[2,3],say:'Rain begins to fall.',speed:.85,sight:.8,
      battle:{spd:.95,range:.9,spread:2,aim:.04,sight:.85},
      art:{dim:[30,38,56,.18],fall:{n:48,vx:-28,vy:210,len:6,col:'#aebfda'}}},
    storm:{n:'Storm',like:'storm',hours:[1,2],say:'A storm breaks over you.',speed:.7,sight:.65,
      battle:{spd:.9,range:.8,spread:3,aim:.08,sight:.7},
      art:{dim:[16,20,36,.34],fall:{n:85,vx:-65,vy:280,len:9,col:'#b8c6e0'},flash:{every:43,len:.12}}},
    fog:{n:'Fog',like:'clear',hours:[3,7],say:'A thick fog rises.',speed:.9,sight:.5,
      battle:{sight:.5},
      art:{veil:[206,210,216,.34],bands:5}},
    snow:{n:'Snow',like:'snow',hours:[4,10],say:'Snow starts to fall.',speed:.85,sight:.8,
      battle:{spd:.92,range:.95,sight:.8},
      art:{dim:[60,68,84,.08],fall:{n:90,vx:8,vy:22,len:0,sway:6,col:'#ffffff'}}},
    blizzard:{n:'Blizzard',like:'snow',hours:[2,6],say:'A blizzard howls in.',speed:.55,sight:.4,
      battle:{spd:.8,range:.75,spread:2.5,aim:.06,sight:.45},
      art:{veil:[232,238,246,.3],bands:3,fall:{n:120,vx:-120,vy:70,len:0,sway:10,col:'#ffffff'}}},
    sandstorm:{n:'Sandstorm',like:'storm',hours:[2,6],say:'A sandstorm sweeps in.',speed:.55,sight:.4,
      battle:{spd:.85,range:.8,spread:2.5,aim:.06,sight:.45},
      art:{veil:[196,158,96,.36],bands:4,fall:{n:90,vx:220,vy:24,len:3,col:'#dcbc80'}}},
    heat:{n:'Heat wave',like:'clear',hours:[6,12],say:'The heat grows fierce.',speed:.9,sight:1,
      battle:{spd:.95},
      art:{dim:[255,196,110,.07]}}},
};
/* the night on the map (gfx/render.js WorldFrame night; the owner, 2026-11-30: "The night seems not dark enough"): the scene
   multiplied toward tint, deep of the way at the darkest (a light px keeps tint's share of its colour: 26% of its red, 31% of its
   green, 55% of its blue), then a thin veil of veil's colour, its last its strength at the darkest; both by the clock's darkness
   (core/clock.js). It was the veil alone, 34% strong: a px kept two thirds of its light. The fires' glow and the fireflies after it.
   map (the owner, 2026-12-03: "In the night time it should be dark and the light from light source should be actually a thing"): the
   dark is a light map multiplied over the scene (gfx/nightlights.js NightMap), in place of tint and veil: amb the dark's own light at
   its darkest (a px keeps 15% of its red, 19% of its green, 38% of its blue), white by day; each light (LIGHTQ) adds itself to it,
   its colour from heart to rim, its strength falling off as (1 - d²)^fall, reach its reach (L.r) times, lift its strength; its pool
   (L.g) flattened by flat on the ground under it, pool times its reach; a lit building's (its windows': L.w) room's reach and pool
   instead, its light out of its door and windows, not over its walls (a castle's reach is a lot's); so a light shows the true colours round it and the dark
   keeps the rest. cell: game px a light map px. Then over it, light only: a halo at each light (halo its strength, haloR its reach
   of the fire's old glow), the windows, the fireflies. shade: the share of the day's shadows gone at the darkest (no sun). on
   false: tint and veil as before. field: the share of the tint's depth a fight on a field of its own takes by night (render.js
   fieldNight; in the 3D view WORLD3D.light.night.field) */
const NIGHT_SKY={tint:'rgb(64,78,140)',deep:.8,veil:[10,14,50,.12],field:.8,
  map:{on:true,amb:[38,48,96],cell:2,reach:2.6,pool:3,flat:.55,heart:[255,232,190],rim:[255,138,58],fall:2.2,lift:1.15,room:{reach:.9,pool:1.6},halo:.25,haloR:.55,shade:.65}};
/* the world's lights at night (gfx/nightlights.js; the owner, 2026-11-30: "Make night lighting across the world"). on: false (or
   FLAMES off), none: the world as before. A building's windows: its model's glass pixels by their letter (glass: its colour's index
   in col), added over the dark glow strong; each window comes on as the darkness (Clock.darkness) passes its own between dusk[0] and
   dusk[1] (a hash of its id), over fade of it, and goes out so at dawn; share of the windows lit at all; flick: now and then one
   dips (its noise at rate a second past over: by up to dip). pool: a lit building's light before its door, its reach by the lot's
   tiles (r), its heart up px over the ground, s its strength (a fire's 1). lantern: by the door of share of the houses of the
   tiers' holdings (off px aside, up px over the door's foot: its top), reach r, its glass down px over the ground, lit between
   dusk; its iron and its glass. brazier: either side of the gate of the tiers' holdings' centres (apart px aside, down px before
   it), reach r, lit between dusk; its iron, lit and shaded. most: such lights a frame; keep: the room left in the light queue
   (FLAMES.lights) for the fires. torch: on the walls and towers of a holding walled to lv or more (gfx/walltorches.js; the
   owner, 2026-12-23: "Add wall torches to castle walls and towers"): tower, roofed (under its slit), wall: how far up its
   face one hangs; run: a wall's half tiles a torch (none on a shorter stretch); out px from its face (the 3D view's) and
   back px behind a north face's foot; reach r and strength s; flame: its flame's size in the 3D view; lit between dusk */
const NIGHT_LIGHTS={on:true,glass:{g:0,G:0,a:0},col:[[255,188,92]],glow:.85,dusk:[.1,.6],fade:.15,share:.8,flick:{rate:.4,over:.78,dip:.5},
  pool:{r:{1:10,2:15,4:24,8:34},up:3,s:.55},
  lantern:{tiers:['town','city','castle','fort'],share:.5,off:4,up:9,r:11,down:6,dusk:[.2,.4],iron:'#2a2422',glow:'#ffd27a'},
  brazier:{tiers:['village','fort','town','city','castle'],apart:9,down:3,r:22,dusk:[.15,.3],iron:['#3a3434','#24201f']},
  torch:{on:true,lv:1,tower:.6,roofed:.36,wall:.7,run:10,out:1.5,back:12,r:14,s:.8,flame:.45,dusk:[.15,.35],wood:'#6b4426',iron:'#2a2422'},most:56,keep:24};
/* the wind (gfx/wind.js; the owner, 2026-11-29: "make the wind system so the grass not always sway, it should sway based on wind,
   same goes for trees with leaf falling and flow with the wind (but not too much)"). Drawn only.
   Its strength, 0 (still air) to 1 (a gale): by the weather where you look (kinds: each kind's base; fronts blended as the sky is),
   times its gusts: two slow waves in time (gust.slow, gust.quick s; gust.far px a wave across the land) between its lull and 1 (lull:
   in still weather, in a gale: the calmer the day the deeper its lulls), so on a clear day the air stands still about half the time,
   between breezes, and a storm never drops under half its strength. Under calm nothing moves.
   Its way, west or east: the falling weather's own slant (a kind's art.fall.vx), else the day's and the region's (turn: days it holds).
   grass: a clump's lean (worldterrain.js terrainEnts; the crops' too, worldart.js CropWind), always downwind (the owner, 2026-11-29:
     "make sure grass sway with the wind directions, and less sway when there no wind"): as a gust's wave comes over it it bends
     sway px that way at the wave's crest (at a breeze, at a gale; gust: how sharp the crest, 1 a plain wave, more a shorter
     crest and more of the grass upright between), and a strong wind holds it lean px down besides at a gale. So a breeze ticks a
     clump in six or so a px downwind as each gust passes, and in a gale all of it lies over, one to three px, rolling.
   tree: what stands sways by its kind's share (kinds), from strength from up: its crown moved lean fine px downwind at a gale and
     sway (at from, at a gale) fine px more as a gust passes, downwind only as the grass, most at most; its trunk still (split: the crown's share of its picture; its
     middle half as far).
   leaf: leaves let go by the trees in view, from strength from: rate a second a tree at a gale, times the season's and the climate's
     share (season, clims: none from the frost's firs or the desert), most at once. In the air (the owner, 2026-11-29: "Leaf fall out
     from trees looks weird fix it, make it flow with the wind more"): it rides the wind where it is (the gusts' waves over the land),
     air px a second in still air and wind more at a gale, times its own share; its speed comes to that over catch s; it falls fall px
     a second, swinging sway px a second side to side swing radians a second, falling slow of that at its swing's ends, and a gale
     holds it up (lift: its fall less by lift x the strength squared); it turns over a quarter at a time, its underside (its colour
     times under) showing, spin radians a second faster at a gale. Landed, it keeps stop of its speed, and a wind over skid skitters it on (roll of the wind's speed
     at a gale, slowing over rub s), it lies rest s, then fades; out px past the view's side, gone. Drawn as shapes (one a quarter turn: flat, tipped, on its edge,
     tipped the other way; L its upper side, D its underside, the two changing over each half turn; its point downwind), px fine px
     each of their px, its tree's leaf colour times lit, its shadow (shadow strong) under it while it is up.
   streak: the wind seen (the owner, 2026-11-29: "Can you add the wind effect?"): from strength from, thin pale streaks sweep downwind
     across the view, rate a second (at from, at a gale), most at once: each len px long and thick px thick, curling curl px, running speed px a second
     (times the wind's strength), there life s, faint (alpha at its middle, less toward its ends and as it comes and goes) ---------- */
const WIND={on:true,calm:.12,
  kinds:{clear:.22,cloudy:.42,rain:.6,storm:1,fog:.04,snow:.35,blizzard:1,sandstorm:1,heat:.1},
  gust:{slow:37,quick:13,far:900,lull:[0,.5]},turn:2,
  grass:{sway:[.6,2.6],lean:1.1,gust:2},
  tree:{from:.2,sway:[.4,1.4],lean:.8,most:2,split:.36,kinds:{tree:1,bush:.6,reeds:1,fern:.5}},
  leaf:{on:true,from:.2,rate:.22,most:48,fall:[7,13],air:5,wind:46,share:[.75,1.2],catch:.6,swing:[2.4,4.2],sway:9,slow:.35,lift:.5,spin:6,skid:.45,roll:.3,rub:.35,stop:.3,rest:2.5,out:60,
    season:{spring:.5,summer:.5,autumn:2.5,winter:.25},clims:{grass:1,swamp:.7},px:1,lit:1.3,under:.72,shadow:.18,
    shapes:[['.LL..','LLLLD','..DD.'],['..LL','.LLD','LDD.'],['....','DDDD'],['LL..','DLL.','.DDL']]},
  streak:{on:true,from:.3,rate:[1,7],most:14,len:[40,90],speed:[80,160],life:[.9,1.6],curl:3,thick:1,alpha:.5,col:'255,255,255'}};
// (the kinds in their order: the save's indices)
const WEATHER_KINDS=Object.keys(WEATHER.kinds);
