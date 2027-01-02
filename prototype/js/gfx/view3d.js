'use strict';
const WORLD3D={
  // the game's one view (the owner, 2027-01-01: "completely pause 2d support from now on and focus in 3d"): on for everyone, no
  // setting. The 2D map's painters are left as they are, for ?view=2d (to look at them) and the tests (?test=), and where a
  // browser has no 3D at all (World3D fail). asked: ?view=3d (it begins the small world)
  on:typeof location!=='undefined'&&(/[?&]view=3d\b/.test(location.search)||!/[?&](view=2d\b|test=)/.test(location.search)),
  asked:typeof location!=='undefined'&&/[?&]view=3d\b/.test(location.search),lib:'vendor/three/three.min.js',
  // the view's context lost (a phone short of memory, the page put away: the browser takes the graphics chip back): a dark screen that
  // says so (World3D holds; hold: its ground, its ink, its words, after how many ms they show) till the browser gives it back, then the
  // view made again; if it has not after wait ms of the page in view, made again on a new one
  lost:{wait:3000},hold:{bg:'#0b0d14',ink:'#b9ad8f',say:'Drawing the land…',after:400},
  // the view: its own pitch (rad: the 2D map's picture, facing north) and how far it tilts, from that down (lower, the ground is
  // drawn less deep, tan pitch px a px, and more of it is seen: View3D aim); it turns all the way round (the owner, 2026-12-14, "Let
  // the camera turn 360 angle except underground"; yawIn); the step of a key, a tilt's this share of it; the margin round the 2D
  // window kept made (px: the painter's chunks, the ground's, the buildings and walls, made ahead of the view as it moves)
  // tilt: no higher than the view opens at (the owner, 2026-12-17, of the men 1.41 times as tall beside a door as the models have
  // them, seen from the highest tilt: "Limit it to not let too much top down to keep ratio"; it was up to the own pitch): 1.26 at most
  pitch:Math.PI/4,tilt:[.54,.65],key:Math.PI/24,tiltKey:.5,margin:192,
  // how much of the tilt's stretch is taken off what is modelled (the owner, 2026-12-17, of the models drawn as tall at every tilt:
  // "Fix only for 3d models, 2d sprite keep the same"): 1, a height shows cos pitch px a px, as a camera at that tilt sees it; 0,
  // a px at any tilt, as before. The ground keeps its depth and the pictures stood on it their size (View3D aim, tall)
  real:1,
  // what is drawn again and again only as far as the camera sees it (View3D seen; the owner, 2026-12-14: "Can you check drawing
  // distance to optimize the game?"): the flat sheet, the veil, the ground's rows. Seen: the ground under the screen's corners, and
  // south of it as far as a thing flat px tall (the flat sheet's grass, crops and trees, ground lifted that high) or reach/fine px
  // (anyone standing; the veil and the ground's rows) can show, grown by pad px (at least flat.move) and snapped to snap px.
  // Measured at a phone's size zoomed in (2026-12-14): the old margin made 595 x 482 px for a view that saw 7 to 14% of it
  seen:{pad:32,snap:32,flat:96},
  // the small things on the land, a bush and a stump (the owner, 2026-12-16: "use simpler low poly", "remove objects from far away
  // and only redraw when camera is near"). Out of your sight a bush is its simpler model (your sight's place read by cells of cell
  // px). The map zoomed out, they are drawn only as far from the camera's middle as its closest zoom shows (k of that), grown
  // in over soft px as the camera nears. on: false, all of them, as they were
  brush:{on:true,cell:16,k:1,soft:24},
  // how the view opens: facing north (the owner, 2026-12-17: "Set the default camera to North"; it opened turned .35 rad, so it
  // read as 3D at once: 2026-12-13, "I cant see 3d why?"), tilted; a view let go this near north snaps there; two fingers: twisted
  // this far (rad) or slid this far (px) before they turn or tilt, and the tilt a px
  start:{yaw:0,pitch:.65},snap:.07,twist:.06,slide:10,tiltPx:.006,
  // fine px a game px of the sheets; the sheets' width; a picture's reach from its foot at most (px); how many buildings are laid a frame
  // what stands with a model of its own off the lots (Stood3D): its pictures' models made a frame, its frames kept undrawn
  stood:{make:1,keep:600},
  // its foot on a step of the ground (buildings3d.js footDown): what of it stands this near its own ground is its foot (px), a
  // ground this much lower under it hangs it, its foot goes down to that, no further than most
  foot:{flat:.6,gap:1.2,most:24},
  fine:2,sheet:2048,reach:360,lots:2,
  // the figures' sheets (Sheet3D): a picture's slot its size up to the next slot px, so one that grows or shrinks a px keeps its
  // place; the pictures drawn again sent on their own while they are most at most and under part of the sheet, else the sheet
  // whole; the sheet made again whole every fresh ms while any of it changes; slot sizes kept for sending at most
  sheets:{slot:8,part:.35,most:16,fresh:1000,sizes:64},
  // Roof rise and eave projection as fractions of span. Turret width is relative to the keep.
  fort:{hip:.8,spire:1.05,eave:.09,turret:.42,maxWidth:1.55,merlonPitch:1.5},
  // the ground's heights: a vertex each step px of the land, as high as its lift (relief)
  step:4,
  // New ground meshes per live frame after a jump or cache load.
  terrainBuilds:1,
  // the land as it stands (the owner, 2026-12-14, of hills and mountains: "Go with 1", real ground from the heights): a px of the
  // painted picture laid where its ground is when that ground shows in it (its lift within tol px of the picture's there), else the
  // nearest that shows (behind a ridge); shade: how much of a slope's own lean the sun reads (1 all of it, 0 none: the picture is shaded);
  // that hidden land in rock from the normal's up rock[0] (all rock) to rock[1] (none), rockDark times its grey, in ledges ledge[0] px
  // along by ledge[1] px high, each ledge's foot and joints crack times darker, and patches patch px across, each lighter or darker by
  // up to vary (HIDDEN_GLSL)
  relief:{tol:5,shade:.6,rock:[.55,.92],ledge:[7,3],patch:3,rockDark:.85,vary:.16,crack:.72},
  // the water's bed (the owner, 2026-12-15: "the river should have its depth?"): the water lies deep px under its banks, from
  // ramp[0] px off the drawn bank down to all of it at ramp[1] (bed3), that slope darker by dark at its middle. A bridge
  // (Bridges3D): its rail's height over its deck (px), and how far under its true height it is laid (who walks it stands clear of it)
  // Clearance includes the cog's stern crew and its bob. The ramp uses the road's existing cart grade.
  bed:{deep:3,ramp:[1,5],dark:.4},
  bridge:{rail:2.5,under:.25,clear:12,channel:20,arch:26,pile:14,approach:14,cog:7.5},
  // your band and your companions' (their entries' own, marchdraw.js) where the land hides them (the owner, 2026-12-14, "check pathfindings and camera on those hills and mountains": turned
  // south, a cliff hid you): drawn over it in tint, a of its px (dithered), only where more than near px of land or a model stand
  // before them, never where another figure does (drawn before the figures: Sheet3D xray). A fight on the map's men too, yours in
  // tint, the foes you see in foe (the owner, 2026-12-21, a fight by a bandit camp in a wood seen from low: "it seems like battle
  // sprites are gone": the trees stood before them all). dim: by night no darker than this of its tint (it glowed in the dark:
  // "Lighting is weird when dark")
  // heights beside a man's (he stands 8 px, a house's door 9; the owner, 2026-12-23: "recheck trees and building portion comparing
  // to units", then "redesign the 3d building to have a proper structures and portions"): a holding's building stands low times as
  // high up to floor px and high times above (one scale now: the ground floor was 1.7 and the rest 1.15, which made doors and
  // windows tall and thin and roofs flat); a tree tree times as high, crown times as wide. Drawn only: their ground, ways and
  // collision the same. The barracks and the stable (shops3d.js) are to a man's scale as they are
  tall:{floor:6,low:1.2,high:1.2,tree:1.6,crown:1.2},
  // your hero beside his men (the owner, 2026-12-23: "Why hero seems to smaller than most of units?": as tall as they, but dark, slim
  // and bareheaded among helms and shields): this much larger
  hero:1.1,
  // everyone but your hero a model (gfx/unit3d.js): on false, the cards they were; mounts, beasts (gfx/beast3d.js): false, the riders
  // and the horses, or the wild ones, cards again. plain: under this many px of the screen
  // tall, their plain bodies (fewer faces), however far off (the owner, 2027-01-01: no "2d sprites or units display" in the world);
  // pace: plain on the pace's last step; make: new looks
  // made a frame at most (till his is, another's like him: UnitStore standIn); keep: a look unseen this many frames may give up its room; bodies, stances: the rows
  // of 1024 texels kept for each; corners: the most a body has; turn: how fast a man turns in a fight (rad a second)
  units:{on:true,atlas:true,glints:true,mounts:true,beasts:true,birds:true,critters:true,plain:22,pace:true,make:4,keep:240,bodies:512,stances:256,corners:6144,turn:11},
  // the water about a man in it (sprites3d.js washed): drawn this many px nearer than he is
  wash:6,
  // wash: how much of a model's own colours that tint covers, so he reads as himself and not as one flat block (the owner, 2027-01-02)
  xray:{tint:[.98,.86,.52],foe:[.95,.42,.34],loot:[1,.68,.14],a:.7,near:10,dim:.4,wash:.22},
  // the flat sheet: its kept part (the realms' tint, tracks, fields) made again when the view has moved this far (px) or this long
  // ago (ms); the ground's life over it (grass, glints, ripples) drawn again as often as the pace says (pace life: 20 a second; every
  //  frame cost 37 ms of a 60 ms frame, 2026-12-13). The veil (fog and night): game px a px of its sheets; made again as often as
  //  the ground's life, and at once when the view has moved move px from it
  flat:{move:24,ms:300,live:{pad:8,most:.6,cut:.5}},
  // the water moving (gfx/water3d.js): px of it a map px (2: the art's own); its clock's speed, and where it wraps (s); bank: how far
  // off the bank (px) the waves begin and are whole; warp: how far they bend, px; waves: [its length px, its way x, y, how high, its
  // speed]; steep: how much a wave tips the light; crest: [from which height a crest is, how lit it is, how dark a trough];
  // glint: streaks len px long, rate a second, that share of them lit, a their strength, sun: how
  // much of the sun's light in them; shine: the sun's own mirror on the waves [how tight, how strong]; steps: its and the sky's shades, no smooth wash; sky: how much of it you see
  // looking low (pow, a); foam: at px off the bank, in and out by lap px, rate, a its strength, the
  // line behind it back px off, b its strength; bits: what floats on it (a biome's: look), each px across, a its strength, bank
  // times as thick at the bank
  /* look: the water by its biome (the owner, 2026-12-22: "based on biomes and their characteristics. Shader color can be
     different"): light: its crests' and its foam's colour; sky: the sky's colour in it by the hour's light, skyA times as much of
     it; tint: over the water as painted; swell, ripple: how high its swell (still water) and its ripples (running) of the
     grassland's; glint: how much it glints of it; foam: its bank's foam of it; fleck, bits: the colour of what floats on it and
     the share of its px with a bit (the frost's ice, the swamp's scum). The grassland's as the water was before.
     run: running water. top: px a second the tiles' picture holds at most; speed: px a second a brook's, then a river's by its
     width 1 to 3 (the painted streaks' own pace: WORLD_WAYS.river.flow); rapid: on its rapids; delta: times that in a delta's
     channel; fall: a brook quicker by [that share a level it drops to its next tile, at most that much], white by its third a
     level; big: how big a water a brook, then each width is (0 to 1, in thirds: a step of fineness each), lake, pond: a lake and what lies on the land (a pool, a
     moat; the sea 1); calm: a still water of no size's swell of the sea's; reach: tiles of land beside it that are its water
     too; cyc: s a ripple is carried before it starts again; scale: its ripples' fineness, the smallest water's and the
     biggest's, across the current; long: times that along it (a ripple so much longer than wide); bank: px off the bank they begin and are whole; crest: [from
     which height a ripple's crest is, how lit, under which its trough, how dark]; white: the same crest on white water
     [from, how lit], its ripples that many steps finer; spark: times the glints on the smallest; foam: its bank's foam of still water's
     rain: the rain on it (the owner, 2026-12-23: "Check the water at night and in rain"). kinds: how hard each kind of weather
     rains (0 to 1); a drop's mark: a lit px, then a ring of four; cell: one drop at a time in each square that many of its px a side;
     rate: marks a second in a square; share: of the squares marked in the hardest rain; a: how lit; dull: the share of the sun's and
     the moon's glints gone under each kind of weather that hides them (the owner, 2026-12-23: "Check snow blizzard and
     sandstorm": a sandstorm's water glinted as under a clear sky); a lamp's stay */
  water:{on:true,px:2,speed:1,wrap:3600,bank:[1,9],warp:7,waves:[[11,.35,1,.42,1.3],[7.5,-.6,1,.3,1.7],[5,.9,.7,.18,2.2],[21,-.2,1,.3,.8]],steep:.8,crest:[.5,.16,.12],
    glint:{len:3,rate:.45,share:.05,a:.5,sun:.35},shine:[60,.4],steps:7,sky:{pow:2.2,a:.38},foam:{at:1.2,lap:1.1,rate:1.1,a:.45,back:3.5,b:.14},bits:{px:1,a:.8,bank:2.2},
    look:{grass:{light:[.78,.9,.93],sky:[.6,.76,.9],skyA:1,tint:[1,1,1],swell:1,ripple:1,glint:1,foam:1,fleck:[0,0,0],bits:0},
      frost:{light:[.9,.95,1],sky:[.76,.84,.94],skyA:1.2,tint:[.93,.98,1.05],swell:.6,ripple:.75,glint:.6,foam:.8,fleck:[.86,.93,1],bits:.022},
      desert:{light:[.98,.93,.76],sky:[.58,.84,.82],skyA:.85,tint:[1.06,1.02,.9],swell:.8,ripple:1,glint:1.9,foam:.6,fleck:[0,0,0],bits:0},
      swamp:{light:[.6,.66,.46],sky:[.4,.5,.38],skyA:.6,tint:[.86,.95,.8],swell:.25,ripple:.4,glint:.3,foam:.2,fleck:[.34,.44,.2],bits:.09}},
    run:{top:14,speed:[7,6.5,5.2,4],rapid:11,delta:.6,fall:[.08,.6,.1],big:[0,.3333,.6667,1],lake:.55,pond:.3,calm:.5,reach:1,cyc:2.6,scale:[.9,.5],long:.22,bank:[.3,1.8],
      crest:[.13,.2,.13,.1],white:[.03,.5,3],spark:2.5,foam:.5},
    rain:{kinds:{rain:.6,storm:1},cell:7,rate:1.4,share:.55,a:.4,dull:{cloudy:.25,fog:.5,rain:.5,snow:.4,storm:.8,blizzard:.85,sandstorm:.85}}},
  waterline:{wash:2.5,period:3.6,spread:3.5,eddy:2.7,foam:.54,ripple:.38},
  // (a fight on the map's ground marks, the rings under the selected and the order paths (terrain3d.js Marks3D; the owner,
  //  2026-12-16: "Make unit highlight below characters"): res texels a map px (2: a px of its men), up px over the fight's box,
  //  as far as its ground may lift what is drawn; on the map, no fight: the rings under what you chase and what the pointer is on
  //  (worldui.js wuiFeet), pad px round each's box
  //  quick: ms between two drawings while a reach spreads, where the ground's life is kept at life ms or less
  marks:{on:true,res:2,up:72,pad:16,life:60,quick:33},veil:{res:.5,move:16},
  // what is drawn by your sight (the owner, 2026-12-14: "Can you optimize the render object on the screen? Like fading the draw objects
  // based on visions etc."): a picture standing on land you never saw fades out as the fog's dark over it (fog.js, as the veil lays
  // it) goes from known[0] to known[1], dithered, and is not drawn at all past it (Known3D); the flat sheet's life uploaded only where
  // your sight is, pad game px round it, unless that is over most of the sheet (Flat3D part)
  known:[.3,.8],
  // what lies under the land (the owner, 2026-12-15: "make the render edge black so it blend with the fog"; Under3D): a sheet in the
  // minimap's colours under all the camera sees, pad px round it, under the fog as the land is; a chunk with no land known is drawn
  // all the same when known land lies within soft px of it (the fog's soft edge reaches over it). last: its place in the frame's
  // order, after all that is not see-through (so it is drawn only where nothing was)
  under:{pad:64,soft:64,last:1000},
  // what stands in the fields and by the houses (Stand3D): its sheet's size (px), its stretches of a row and its bands (fine px)
  stand:{atlas:1024,cut:8},
  // a fight on a field of its own: its ground's sheet at most this many px across, what lies flat at most this many, drawn this share
  // of the view farther round it
  // a cave's rock (Field3D relief): a cell of it caveStep px, its walls cave.high px tall (a man is 16 to 20), its pictures' square tile px;
  // rock with floor within cave.thin px on your side of it (a spur, a pillar) is not cut away
  // its hills (FieldHills): a terrace's level hill.up px high, the ground's grid hill.step px, its rise hill.foot of a level wide;
  // beside a cliff hill.sheer of one (within a step of the grid: a face), in rock (hill.rock: its picture's px, [across, a level])
  fieldTex:4096,fieldFlat:1600,fieldWide:.6,caveStep:4,cave:{high:24,tile:64,thin:24},hill:{up:8,step:4,foot:.5,sheer:.06,rock:[64,8]},
  // its pace (Pace3D; no phone to measure on, 2026-12-14): the time between frames smoothed; over budget (ms) for hold (ms), a step
  // (budget: the ms a frame at at frames a second asked, as much shorter as the rate asked is over that (Pace3D budget: 21 ms at
  //  60; Adaptive's (RENDER.hold) at, the 30 it accepts, so a step down's own Time.retry does not halve it). The owner, 2026-12-19: "Can you make movement smooth and not look
  //  lagging?": it was 42 ms whatever was asked, so a phone asked for 60 and giving 35 was never over it, climbed back to the whole
  //  picture after 30 calm seconds, and never settled)
  // down the ladder (its last step remembered for the frame timings: last, when, where and the ms a frame then): the ground's life drawn less often (life, ms) and the shadows' edges
  // read at one px of their map (smooth: shade.smooth), the scene drawn at fewer
  // px (scale of the canvas's), fewer lamps lit (lamps: light.lamps) and a coarser map of what stops their light (stop: light.stop),
  // a coarser map of the people's own shadows (men: shade.men.map), then nothing stopping a lamp and the people's shadows the flat
  // ones of before; none counted in its first grace ms (the land still being painted). It no longer takes the shadows away (the
  // owner, 2026-12-17, of a phone on its last step: "Why building dont have shadows": the buildings had none and the people flat
  // ones): the sun's map stays, kept between frames as it is, and the shadows are off only by the setting (World3D shadows)
  // And up again (rise; the owner, 2026-12-17, of a phone left on its last step with frames to spare: "Restore quality gradually when
  // performance stabilizes"; it never came back up while the page was open). Frames within room of the budget for calm ms: a step up,
  // on trial for prove ms, in which it may take no more than worse of the ms a frame it took before (a phone at 60 is not left at 30
  // for the finer picture). A trial that fails steps down again and the next waits grow times as long, most ms at most; a step down
  // that was no trial's, calm again. A pace to each scene (World3D paces: the map, a fight: a slow fight no longer leaves the
  // open map on its last step), and its grace again when it has not been drawn for away ms (the scene entered, a save loaded).
  // the 3D picture's px a px of the screen's canvas, by the setting (Settings → Graphics "3D resolution", PREFS res3d; the owner,
  // 2026-12-16: "Can we pixelated the 3d? By reducing resolution?", "add that graphic options so I can test"). 0: the art's own,
  // fine px a game px at any zoom, a px of the picture a px of the sheets (World3D scale; scaled up as squares: style.css canvas)
  res:{full:1,half:.5,pixel:0},
  pace:{budget:42,at:30,hold:2500,grace:6000,away:1500,rise:{on:true,calm:30000,room:.9,prove:20000,worse:1.3,grow:3,most:600000},base:{life:50,water:true,rays:true,scale:1,smooth:true,lamps:24,shade:1024,stop:512,men:512},steps:[{life:120,smooth:false},{scale:.75,rays:false,lamps:12,shade:512,stop:256,men:384},{scale:.5,lamps:6,stop:0,men:0,water:false}]},
  // the shadows (the owner, 2026-12-16: "implement shadow with optimizations"). on: false, none; and none with the setting off
  // (Settings → Graphics "Shadows", PREFS shadows3d; the owner, 2026-12-17: "add ability to disable shadow in settings"; World3D
  // shadows). The sun's and the moon's (View3D
  // sunAt): the map of what stands kept and not drawn again each frame, while the view is within move px of where it was drawn
  // for, the sun within turn rad of where it stood, and the map no older than every ms (what stands may have changed); its side
  // the pace's (shade px). hard: its edge a px of the map, read once a px of the screen (false: three's soft edge, 17 readings).
  // idle: a scene not drawn for this long (ms) gives its map back. A picture (a card, the flat sheet) reads it itself (SHADE_GLSL):
  // bias, how far nearer the sun (of the map's depth), and a card lift px over its foot, so it does not shade itself. A model
  // reads it off its face by out px of the map (a hard edge shows every px of it on a face turned along the light: speckles)
  // men: a picture that walks (a man, a beast, a banner: the movers' sheets) lays its own on the ground under it (castMat): its
  // picture leaned over, tall of what its height truly throws (the owner, 2026-12-17: "Can you also make shadow smaller?": at the
  // day's ends a man's was over twice his height; View3D manLong, the flat ones and the people's map alike) and long px a px of
  // its height at most; up px over the ground; by night away from the lamps that light
  // its foot where they outshine the moon, lamp: [shortest, longest], the least height a lamp is taken to stand over it,
  // how near (px) a lamp is its own, and how many times the moon's their light is
  // where it is as dark as it gets; own: a lamp of its own (the torch in its hand) lays a short one away from that hand (the
  // owner, 2026-12-23: "why player character dont cast shadow?": by night in the wilds, his torch his only light, he threw none
  // and stood on a lit ground like a cutout): none under own[0] px to the side of its foot (a card's, whose light is at its
  // middle: its way would be chance), whole from own[1], as long as a lamp own[2] px off would lay, and
  // own[3] of its weight against the other lamps' (a brazier's or another man's torch beside him still lays his, the long one); foot: only a picture that comes within this
  // many px of its foot lays one (Sheet3D end); small: and none a picture under this many px a side (a butterfly, a bird, a hare); least: the darkest it makes the ground (of what was there);
  // hue: how much of the colour its light took it keeps (the rest as dark, its own colour left: the owner, 2026-12-20: a lamp's
  // shadow by night took the fire's warm light and left the ground olive);
  // mark: how solid a mark over a man (a badge, a bar, a ring) is left on the sheet, which lays none (Sheet3D unmark)
  // (the owner, 2026-12-16, of what was left: "Fix those not done") The land casts its own (hill: a piece of it that rises this
  // many px or more; level land casts none, and is not drawn into the map); deep: how far (px) past the view's box, toward the
  // sun and away, the map reaches. A man's lies on the ground as it leans under him (lean: [how far off (px) its height is read
  // to each side, the steepest lean followed, a step this high within that reach an edge]: groundTilt); at an edge, or standing
  // off the ground (a wall's deck, a bridge), only its first deck px from his foot: none hangs in the air past the deck
  // (the owner, 2026-12-16, of what was still left: "Fix all not done") men.map: the people's own shadows from the sun and the
  // moon are a map of their own, drawn every frame (View3D men: the movers' cards alone, turned to the sun, one draw call): what
  // the land, the flat sheet and the models read with the sun's, so a man's shadow falls on a slope, over an edge onto the ground
  // below, up a wall it meets, and from a wall's top (a sentry's). Its side the pace's (men px), over what the view sees (fit: menBox) and pad px,
  // box of the view's long side at most;
  // on false, or the pace's last step: the flat ones laid at the foot, as before. A lamp's are still laid flat (castMat)
  // men.round: the people's shadows set to Static (PREFS men3d; the owner, 2026-12-27: "Can we then have a quality settings for long
  // shadow and a static one?"): no map of their own and none by a lamp, but a round dark under each, your hero's as everyone's
  // (unit3d.js dark), the same whatever the light. man: its reach along and across him, figure px; beast: of a beast's own length and
  // breadth; k the light left at its middle, clear at its rim, whole from full of the way in; up px over the ground; high: gone by
  // this many px off it; sides: how round
  // men.deep: the share of the sky's light a man's shadow takes too ("Fix all still not right": on lit ground it was a quarter
  // darker and hard to see on grass; no small thing's shadow is as soft as a house's)
  // fade: when the sun's way is taken anew (turn, every), the map drawn before is kept and read with the new one, less and less over
  // this many ms (0: at once): shadows glide from where they lay to where they lie (the owner, 2027-01-01: "can we just optimize and
  // reduce shadow update for sun light ... i see the shadow update": each redraw was a jump of a few px, every 1.2 s). One drawn again
  // because the view moved keeps the way of the last: no shadow moves as the camera does
  // (the owner, 2026-12-16: "Shadow flickering when zoom out") a map's px are squares of the ground, east and south, whatever the
  // sun's way (groundMap): they turned with the sun, so every shadow's edge jumped a px of the map each time it was drawn again
  // (about once a second as the sun goes round). level: the height they lie at, the view's middle's by whole steps of this many
  // px. grow: the map's reach by whole steps of this ratio, so a pinch does not draw it again, another size, every frame
  // fit: the map's box over what the view sees of the ground (sunNeed: lo px under its middle to hi over it, pad px more and the
  // move slack), square and laid where it falls, not a square 1.4 times the screen's long side about its middle (the owner,
  // 2026-12-20: "Shall we enhance and optimize them?": a sixth of the map's px fell on the screen, and a phone's 512 lost thin
  // shadows); kept while what the view sees stays in it, a step of grow larger at most. on false: as before
  // men.shaded: that share again where the sun does not reach (the owner, 2026-12-31: "Why mills shadow show when the sun is on the
  // right?": in a building's own shade the people's map laid a second, darker shadow: a mill's wheel stood drawn in its mill's shade;
  // a little is left, so no one in the shade stands on nothing)
  shade:{on:true,sight:[.52,.72],keep:true,move:48,turn:.05,every:3000,fade:1000,level:16,grow:1.15,hard:true,smooth:true,soft:true,idle:3000,bias:.001,lift:3,out:1.8,hill:3,deep:300,men:{on:true,tall:.55,short:.62,long:1.1,up:.5,foot:3,small:6,shaded:.3,least:.42,hue:.25,mark:.8,lamp:[.3,1,10,7,2],own:[.5,1.2,6,.4],lean:[6,1,5],deck:5,deep:.4,map:{on:true,box:.8,pad:16,fit:true},round:{man:[8,6.8],beast:[1,2.1],k:.4,full:.75,up:.4,high:14,sides:20}},fit:{on:true,lo:24,hi:64,pad:16}},
  // the light: sky and ground, the sun and its way; how dark night makes each; the windows' glow
  light:{sky:0xfff3dc,ground:0xa9b9dc,hemi:2.1,sun:0xffe7bd,sunI:1.7,way:[-260,380,300],dusk:[1.55,1.45],glow:1.4,
    // the day's light from its sources (the owner, 2026-12-16: "build the lighting and day and night using lightsources"; skyAt).
    // real: false, the fixed sun and the night as a veil over the picture, as before. The sun's way over the day (Clock.frac to
    // NIGHT_AT): from the east round by the south to the west, swing rad either side of south, el[0] rad up at the day's ends and
    // el[1] at noon, far px off; its light in after dawn and out before dusk over edge of the daylight; low: its colour near the
    // horizon. The moon the same way by night, its colour and its strength (by the darkness). night: the sky's and the ground's
    // light in the dark, k of the day's strength.
    // top: the most the hour's light gives a picture standing or lying flat (the cards, the flat sheet: painted for the light on
    // level ground under the fixed sun, way). hour: the sky's and the sun's strengths by the hour's light: more of it the sun's
    // than the fixed light's (hemi, sunI; about as bright on open ground), so what is out of the sun is clearly darker (the owner,
    // 2026-12-16, of shadows: they were there and too faint to see, a tenth to a fifth darker of a morning).
    // The sky's share cut again (1.5 and 2.5 were; the night's k raised to match, as dark as it was) (the owner, 2026-12-20: "Shall
    // we enhance and optimize them?": a shadow was still .72 of the light beside it on screen, now about two thirds).
    // noon: how quickly it crosses the south (smaller, quicker; 0 off: a steady turn): due south its shadows fall north, behind
    // what casts them as the view first faces, so it is kept to one side for most of the day (the owner, 2026-12-16).
    // side: [the least it stands to one side of south, a share of swing; how much of the half day either side of noon it takes
    // to cross from one side to the other]: but for that crossing no shadow falls straight behind ("Fix all not done"; sunTurn).
    // (the owner, 2026-12-16: "Lighting is weird when dark") the night as bright on open ground as it was, but two thirds of it the
    // sky's and a third the moon's (it was a fifth and four fifths: whatever the moon did not reach, a tree's far side, the ground
    // behind a man, was black)
    // night.field: a fight's own field's night this share as deep (its men to be seen); cave: the even light inside a cave or a
    // cellar, of the day's on level ground: no sun there, its fires its lamps (scenes3d.js Field3D lit)
    real:true,far:550,swing:1.2,noon:.35,side:[.45,.02],el:[.38,.9],edge:.06,low:0xff9a52,moon:0xa8bcff,moonI:.18,night:{sky:0x788dda,ground:0x222c5c,k:.31,field:.2},cave:.6,fire:1.8,top:1.05,hour:{hemi:1.2,sun:2.8},
    // the night's lights (LIGHTQ: fire.js, nightlights.js) as lamps standing in the scene (LAMP_GLSL):
    // n of them at most (the strongest near the view's middle), each reaching reach times its light's r,
    // up px over the ground where it does not say, those within merge px one lamp (most: its strength at most); col its heart's
    // colour and rim its colour at its reach; gain its strength; face: how much of its light a face turned from it loses; cap:
    // the most light a picture standing takes
    lamps:{n:24,reach:3,up:6,merge:8,most:1.5,col:[1,.8,.52],rim:[1,.42,.14],gain:1.5,face:.55,cap:1.2,fade:{in:.4,keep:1.5,near:12}},
    // a structure's windows as lamps (the owner, 2026-12-16: "make light source from structure windows as well"; buildings3d.js
    // windowsOf, windowLamps): each window of a model (its glass that touches) a lamp out px before its wall, shining out and down
    // (dip) and not behind it (cone: the cosine from its way where its light begins and where it is whole); reach px far (those within
    // near px of the view's middle), s strong for a window of full texels or more, col its colour; a wall's windows within join px one
    // lamp, most a building (its largest). on false: a lit building's one light before its door, as before
    win:{on:true,reach:30,near:420,out:2,dip:.6,cone:[-.15,.5],s:.6,full:16,join:9,most:5,col:[1,.74,.4]},
    // what stops a lamp's light (the owner, 2026-12-16: "Fix those not done": a lamp lit the ground behind a house; View3D
    // stops): the buildings and walls (those on layer) seen from high over the view's middle, each px its roof's height: a
    // map the pace's stop px a side over box of the view and pad px (a lamp's reach past it), drawn again when the view has
    // moved move px or after every ms. From it each lamp's own row: in bins ways round it, how far its light gets before a
    // roof more than over px higher than it stands (steps along its reach, then halved to the edge); a lamp standing under a
    // roof shines out of it. Its light whole to soft[0] px past that (the wall's own face), gone by soft[1]. on false: none
    // ("Fix all not done") The land is in the map too (land: its layer), and the trees (trees: theirs), each as low says below. Land stops a lamp past a crest: where it lies under px or more below the lamp's line
    // of sight over the highest it has stood (a slope facing the lamp is lit to its top; lower ground stops nothing; its height
    // read between the map's px, so a steep slope is no stair). A gateway is cut
    // out of the map (stops' holes: its tiles at their ground's height, hole px wider each way: the gate's face stands a little
    // proud of its tile), so light goes through an open gate
    // ("Fix all still not right", the owner, 2026-12-16) A tree stops a lamp by what of it stands within low px of its foot,
    // as wide as that is and as tall as the tree: an oak its trunk, a fir its skirt, and a lamp shines under a high crown. A
    // gateway is open only under its arch: a hole keeps its opening's top and its gatehouse's (holes' sixth and seventh), and
    // stops a lamp that stands over the arch and under the gatehouse's top, as the wall beside it does
    stop:{on:true,layer:1,land:2,trees:3,low:9,under:2,hole:3,box:.75,pad:160,move:96,every:4000,high:3000,bins:64,steps:32,over:1,soft:[3,8]}},
  // the small world with every feature on it (the smallest the game makes: worldsettings.js WORLD_LIMITS): begun at once with
  // ?view=3d (not with &menu). Seed show1 has cities, castles, forts, villages and hamlets; bridges and fords; hideouts, bandit and
  // goblin camps, ruins, caves, crypts, shrines and outposts (checked 2026-12-13)
  small:{preset:'custom',w:320,h:224,holdings:12,sites:'many',mountains:'rugged',rivers:'wet',seed:'show1'},bg:'soldier'};

// (a turn of the view brought within half a turn of north, either way: it goes all the way round)
const yawIn=a=>Math.atan2(Math.sin(a),Math.cos(a));

/* (land the picture hides (behind a ridge, a cliff's far face): the nearest shown land's colour, in rock where it is steep (WORLD3D.
   relief.rock: its steepness from, to; vUp: its normal's up), in ledges by its height and patches along it so a face is not one smear;
   the owner, 2026-12-14, "Ok" to "giving those hidden slopes their own simple rock-and-snow shading") */
const HIDDEN_GLSL=(()=>{const R=WORLD3D.relief,f=v=>v.toFixed(3);return 'float hn(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}'+
  'vec3 hidden(vec3 c){float st=1.-smoothstep('+f(R.rock[0])+','+f(R.rock[1])+',vUp),a=hn(floor(vec2((vG.x+vG.y)/'+f(R.ledge[0])+',vG.z/'+f(R.ledge[1])+'))),b=hn(floor(vG.xy/'+f(R.patch)+'));'+
  'float e=fract(vG.z/'+f(R.ledge[1])+'),j=fract((vG.x+vG.y)/'+f(R.ledge[0])+'+a*.5),k=mix(1.,(e<.3?'+f(R.crack)+':1.)*(j<.12?'+f((1+R.crack)/2)+':1.),st);'+
  'vec3 g=vec3(dot(c,vec3(.3,.59,.11)))*vec3(.84,.82,.8);return mix(c,g*'+f(R.rockDark)+',st)*k*('+f(1-R.vary)+'+'+f(2*R.vary)+'*mix(b,a,st));}'})();

// (the veil laid on a colour as shown: times M ((grey - black) * 2) plus A (black); Veil3D)
// (what fades goes px by px, each px its own step, 1/32 to 31/32, by a hash: a 4 x 4 grid of holes read as a checkerboard at the pixel
//  art resolution; the owner, 2027-01-02: "Also fix the square look terrain, textures")
const DITHER_GLSL='float dith(vec2 p){vec3 q=fract(vec3(floor(p).xyx)*.1031);q+=dot(q,q.yzx+33.33);return .03125+.9375*fract((q.x+q.y)*q.z);}';
// (a figure behind what hides it: its own colours (c), lit from above (up: its face's), under tint t, in the hour's light l)
const XRAY_GLSL=()=>{const X=WORLD3D.xray,f=v=>v.toFixed(4);return 'vec3 xrayed(vec3 c,float up,vec3 t,vec3 l){return mix(c*1.15+.05,t,'+f(X.wash)+')*(.8+.2*up)*clamp(l,vec3('+f(X.dim)+'),vec3(1.));}'};
// (a fight's ground marks over the px under them, as drawn: one picture laid over the other, neither's alpha lost; read at the
//  ground point p (x, z), the sheet a plan of it: terrain3d.js Marks3D)
const marksGlsl=p=>'if(markR.z>0.){vec2 mu=vec2(('+p+'.x-markR.x)/markR.z,('+p+'.y-markR.y)/markR.w);if(mu.x>=0.&&mu.x<=1.&&mu.y>=0.&&mu.y<=1.){vec4 mk=texture2D(marks,mu);float ma=mk.a+gl_FragColor.a*(1.-mk.a);if(ma>0.)gl_FragColor=vec4((mk.rgb*mk.a+gl_FragColor.rgb*gl_FragColor.a*(1.-mk.a))/ma,ma);}}';
const MARKS_GLSL=marksGlsl('vG');
const VEIL_GLSL='{vec3 va=texture2D(veilA,vVeil).rgb,vg=texture2D(veilG,vVeil).rgb;gl_FragColor.rgb=gl_FragColor.rgb*clamp((vg-va)*2.,0.,1.)+va;}';
/* (a veiled material's own: the veil read once, as its main begins (va_, vg_), and from it see_: how far the point is in your sight,
   1 in it, 0 on land you only remember, between at its rim: the veil's M there (1 in your sight, 1 less the fog's dim, FOG.dark,
   out of it) between WORLD3D.shade.sight. Out of your sight no shadow is read (the owner, 2026-12-16, of the explored land:
   "go with optimization reduce shadow"): half of what a px of the land and of the flat sheet read) */
const SEEN_GLSL='va_=texture2D(veilA,vVeil).rgb;vg_=texture2D(veilG,vVeil).rgb;see_=smoothstep('+WORLD3D.shade.sight.map(v=>v.toFixed(3)).join()+',(vg_.g-va_.g)*2.);\n',
  VEILED_GLSL='gl_FragColor.rgb=gl_FragColor.rgb*clamp((vg_-va_)*2.,0.,1.)+va_;';
// (how a veil is read, where a scene's own uniforms say nothing: View3D veiled)
const VEIL_UP={value:1};

/* (the lamps' light at point p of the scene, its face's normal n (face 0: none): each lamp (lampP: where it stands and its reach,
   lampC: its colour by its strength) falls off to nothing at its reach, redder toward it, and lights a face by how it is turned
   to it; one with a way (lampD: a window's, out from its wall) lights only what lies that way; lampN of them lit. lampOpen: 1
   where lamp i's light gets to (d from the point to it, w its reach), 0 behind what stops it: lampMap, a row a lamp, across it
   the ways round it (a square's corners, no sine), how far of its reach its light gets that way (View3D stops))
   (lampBoth: both sums of one walk of the lamps, a: on the face (lampSum's), b: on what lies on it and has no face of its own (the
   land's flat sheet: lampSum's with no face), for the land, which shows both) */
const [LAMP_GLSL,LAMP_BOTH_GLSL]=(()=>{const L=WORLD3D.light.lamps,C=WORLD3D.light.win.cone,f=v=>v.toFixed(3),lit='lampC[i]*mix(vec3('+L.rim.map(f).join()+'),vec3(1.),g)*g',on='mix(1.,max(dot(n,d)*iv,0.),face)',
    each=sum=>'for(int i=0;i<LAMPS;i++){if(i>=lampN)break;vec3 d=lampP[i].xyz-p;float dd=dot(d,d),q=dd/(lampP[i].w*lampP[i].w);if(q>=1.)continue;'+
  'float g=(1.-q)*(1.-q),iv=inversesqrt(dd+.0001);vec3 D=lampD[i];if(dot(D,D)>.5)g*=smoothstep('+C.map(f).join()+',-dot(D,d)*iv);'+
  'g*=lampOpen(i,d,lampP[i].w);'+sum+'}';
  return['\n#define LAMPS '+L.n+'\nuniform vec4 lampP[LAMPS];uniform vec3 lampC[LAMPS],lampD[LAMPS];uniform int lampN;uniform sampler2D lampMap;\n'+
  'float lampOpen(int i,vec3 d,float w){vec2 a=-d.xz;float t=abs(a.x)+abs(a.y);if(t<.01)return 1.;float q=a.y/t,u=((a.x<0.?2.-q:q)+1.)*.25;'+
  'return 1.-smoothstep('+WORLD3D.light.stop.soft.map(f).join()+',length(a)-texture2D(lampMap,vec2(u,(float(i)+.5)/float(LAMPS))).r*w);}\n'+
  'vec3 lampSum(vec3 p,vec3 n,float face){vec3 s=vec3(0.);'+each('s+='+lit+'*'+on+';')+'return s;}\n',
  'void lampBoth(vec3 p,vec3 n,float face,out vec3 a,out vec3 b){a=vec3(0.);b=vec3(0.);'+each('vec3 c='+lit+';b+=c;a+=c*'+on+';')+'}\n']})();
/* (the sun's shadow, read by what three's own lights do not light (a card, the flat sheet): c, a point in the sun's map (sunM times
   where it stands); 1 in the sun, 0 in shadow (its depth farther than the map's there, as three packs it); shade: the hour's
   light on level ground out of the sun). menLit: the same of the people's own map (menMap: View3D men), read by the land, the
   flat sheet and the models: c, menM times the point) */
// (a shadow's edge between those four px: a soft one, a px of the map wide (the owner, 2026-12-28: "soft edge shadow"), no read more; soft
//  false: cut at the half)
const SOFT_EDGE=WORLD3D.shade.soft?'smoothstep(0.,1.,':'step(.5,';
const SHADE_GLSL='uniform sampler2D sunMap,sunOld,menMap;uniform mat4 sunB;uniform vec3 shade;uniform float sunN,sunWas;float tapLit(sampler2D m,vec2 u,float z){return step(z-'+WORLD3D.shade.bias.toFixed(5)+',dot(texture2D(m,u),vec4(255./256./(256.*256.*256.),255./256./(256.*256.),255./256./256.,255./256.)));}'+
  'float mapLit(sampler2D m,vec3 c){if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;return tapLit(m,c.xy,c.z);}'+
  // (sunSmooth: the sun's between its map's four px about the point, cut at the half: WORLD3D.shade.smooth; sunN: its map's side,
  //  0 the one read)
  'float softLit(sampler2D m,vec3 c){'+(WORLD3D.shade.smooth?'if(sunN<1.)return mapLit(m,c);if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;vec2 t=c.xy*sunN-.5,b=floor(t),f=t-b;b=(b+.5)/sunN;float o=1./sunN;'+
    'return '+SOFT_EDGE+'mix(mix(tapLit(m,b,c.z),tapLit(m,b+vec2(o,0.),c.z),f.x),mix(tapLit(m,b+vec2(0.,o),c.z),tapLit(m,b+vec2(o,o),c.z),f.x),f.y));}':'return mapLit(m,c);}')+
  // (sunFade: what the sun's map now says of c, and the one before it while that fades (shade.fade: sunWas, its share; sunB, the one's place to the other's))
  'float sunFade(vec3 c,float now){if(sunWas<=0.)return now;vec3 b=(sunB*vec4(c,1.)).xyz;if(b.x<0.||b.x>1.||b.y<0.||b.y>1.)return now;return mix(now,softLit(sunOld,b),sunWas);}'+
  'float sunLit(vec3 c){return sunFade(c,mapLit(sunMap,c));}float sunSmooth(vec3 c){return sunFade(c,softLit(sunMap,c));}'+
  'float menLit(vec3 c){return mapLit(menMap,c);}\n';
// (three's own read of the sun's map, for what its lights light (the land, the models), the same way: its one px's read made the
//  four about the point, cut at the half; three's own where it has no such chunk)
const SUN_TAP='shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );',
  SUN_TAPS='if(sunN<1.)'+SUN_TAP+'else{vec2 st_=shadowCoord.xy*shadowMapSize-.5,sb_=floor(st_),sf_=st_-sb_,so_=1./shadowMapSize;sb_=(sb_+.5)*so_;shadow='+SOFT_EDGE+'mix(mix(texture2DCompare(shadowMap,sb_,shadowCoord.z),texture2DCompare(shadowMap,sb_+vec2(so_.x,0.),shadowCoord.z),sf_.x),mix(texture2DCompare(shadowMap,sb_+vec2(0.,so_.y),shadowCoord.z),texture2DCompare(shadowMap,sb_+so_,shadowCoord.z),sf_.x),sf_.y));}',
  SEEN_TEST='if ( frustumTest ) {',SEEN_SUN='shadow=mix(1.,shadow,see_);sun_=shadow;',
  sunPars=()=>{const C=THREE.ShaderChunk&&THREE.ShaderChunk.shadowmap_pars_fragment;return C&&C.includes(SUN_TAP)&&C.includes(SEEN_TEST)?C.replace(SUN_TAP,(WORLD3D.shade.smooth?SUN_TAPS:SUN_TAP)+'shadow=sunFade(vec3(shadowCoord.xy,shadowCoord.z-shadowBias),shadow);'+SEEN_SUN).replace(SEEN_TEST,'if ( frustumTest && see_>0. ) {'):'#include <shadowmap_pars_fragment>'};
// (where a point is looked up in the sun's map: set off its face towards the sun whichever way the face was laid; three's own sets
//  one laid looking inward, a round tower's, into its own shade by day: the owner, 2026-12-24, "Why this tower is not the same
//  material or color with wall". three's own where it has no such line)
const SUN_OFF='directionalLightShadows[ i ].shadowNormalBias, 0 );',
  sunVert=()=>{const C=THREE.ShaderChunk&&THREE.ShaderChunk.shadowmap_vertex;return C&&C.includes(SUN_OFF)?C.replace(SUN_OFF,'directionalLightShadows[ i ].shadowNormalBias * ( dot( shadowWorldNormal, vec3( directionalShadowMatrix[ i ][ 0 ].z, directionalShadowMatrix[ i ][ 1 ].z, directionalShadowMatrix[ i ][ 2 ].z ) ) > 0. ? -1. : 1. ), 0 );'):'#include <shadowmap_vertex>'};
// (how much of the sky's light a shadow of the people's takes there: shade.men.deep in the sun, shaded of it out of it, sun_)
const MEN_DARK='('+WORLD3D.shade.men.deep.toFixed(3)+'*mix('+WORLD3D.shade.men.shaded.toFixed(3)+',1.,sun_))';
// (a map with nothing in it: all in the sun)
const farTex=()=>farTex.t||(farTex.t=Object.assign(new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1),{needsUpdate:true}));
// (a scene's lamps, the hour's light on what is not lit by the scene's own (light: a THREE.Color) and out of the sun (shade), and
//  the sun's map and its matrix for what reads them itself; none lit, nothing shaded)
// (lampP, lampC, lampD: a lamp's four, three and three numbers in a row (x, y, z and its reach; its colour; its way), each list
//  one flat array, sent as it is: as a list of vectors three laid all 72 out again for every material it drew, by day too)
const lampU=(light,shade=light)=>{const T=THREE,n=WORLD3D.light.lamps.n,P=new Float32Array(n*4);for(let i=3;i<P.length;i+=4)P[i]=1;return{shade:{value:shade},sunMap:{value:farTex()},sunM:{value:new T.Matrix4()},sunOld:{value:farTex()},sunB:{value:new T.Matrix4()},sunWas:{value:0},sunW:{value:new T.Vector4(0,-1,1,0)},sunN:{value:0},lampP:{value:P},lampC:{value:new Float32Array(n*3)},lampD:{value:new Float32Array(n*3)},lampN:{value:0},lampMap:{value:farTex()},menMap:{value:farTex()},menM:{value:new T.Matrix4()},menOn:{value:0},amb:{value:light}}};
/* (the hour's light: t the share of the day gone (Clock.frac), a the darkness (Clock.darkness). way: from the point lit to the sun,
   or the moon by night, far px off; I its strength and col its colour ([from, to, how far]: hex); hemi: the sky's strength.
   Pure: no THREE) */
/* (how far round from south the sun stands, of its swing: x from 1 (dawn, east) by 0 (noon) to -1 (dusk, west). A steady turn
   bent by noon (quick near south), and kept side[0] to one side but for the side[1] of x either way of noon, where it crosses. Pure) */
function sunTurn(x){const L=WORLD3D.light,n=L.noon,S=L.side,bend=v=>n?v*(1+n)/(Math.abs(v)+n):v;if(!S||!S[0])return bend(x);
  const [k,c]=S,a=Math.abs(x);return a<c?k*x/c:Math.sign(x)*(k+(1-k)*bend((a-c)/(1-c)))}
function skyAt(t,a){const L=WORLD3D.light,day=t<NIGHT_AT,u=Math.max(0,Math.min(1,day?t/NIGHT_AT:(t-NIGHT_AT)/(1-NIGHT_AT))),h=Math.sin(Math.PI*u),el=L.el[0]+(L.el[1]-L.el[0])*h,x=1-2*u,az=L.swing*sunTurn(x),c=Math.cos(el),
    e=Math.max(0,Math.min(1,u/L.edge,(1-u)/L.edge));
  return{day,up:Math.sin(el),way:[Math.sin(az)*c*L.far,Math.sin(el)*L.far,Math.cos(az)*c*L.far],I:day?L.hour.sun*e*e*(3-2*e):L.moonI*a,col:day?[L.low,L.sun,Math.min(1,h/.6)]:[L.moon,L.moon,0],hemi:L.hour.hemi*(1-a*(1-L.night.k))}}
// (a model that stops a lamp's light: a building, a wall (light.stop's layer, View3D stops))
const stopsLight=m=>{if(m.layers)m.layers.enable(WORLD3D.light.stop.layer);return m};
// (a gate's opening and its gatehouse over its ground, k px a px of its plan's art (data/defences.js arch, rise): [its opening's
//  top, its gatehouse's top]; null an open way with nothing over it)
function gateTops(D,g,k){const p=D.at(g.x,g.y),row=p&&D.row(p),w=row&&row.look&&D.wallRow(p);if(!w)return null;const A=row.arch,top=(w.z+(row.rise||0))*k;return[A?Math.min(top,A[1]*k):top,top]}
// (land, and a tree: in the map of what stops a lamp on layers of their own (stops: the land by its crests, a tree what stands by its foot))
const stopsAsLand=m=>{if(m.layers)m.layers.enable(WORLD3D.light.stop.land);return m},stopsAsTree=m=>{if(m.layers)m.layers.enable(WORLD3D.light.stop.trees);return m};
/* (a map of shadows laid on the ground: its px squares of the ground at height yr, east and south, tx across, whatever the way
   (zx, zy, zz: a unit, toward the light, l px off); what stands over yr lies where its shadow falls on it; its depth down the
   way, as a camera's standing l off. Round the point (fx, fy, fz): yr its height by whole steps of level, its middle on whole px,
   so no edge crawls as the view moves or jumps as the light turns. mid: its middle; rows: the world to its own (a Matrix4's set).
   tz: how far down one lies, where that is not as across (the people's map, laid as the view is long: View3D men). Pure) */
function groundMap(fx,fy,fz,zx,zy,zz,tx,l,level,tz=tx){const yr=Math.round(fy/level)*level,up=Math.max(zy,.05),kx=zx/up,kz=zz/up,u=Math.round(fx/tx)*tx,v=Math.round(fz/tz)*tz;
  return{mid:[u,yr,v],rows:[1,-kx,0,yr*kx-u,0,kz,-1,v-yr*kz,zx,zy,zz,-(u*zx+yr*zy+v*zz)-l,0,0,0,1]}}
// (what a camera sees of the ground as the sun's map lays it (groundMap: k, a px up's lean; yr, its height): the screen's corners on
//  the ground from lo px under the view's middle (fy) to hi px over it, laid; [x0, z0, x1, z1], null none)
function sunNeed(cam,fy,yr,kx,kz,lo,hi){const T=THREE,a=sunNeed.v||(sunNeed.v=[new T.Vector3(),new T.Vector3()]);let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;
  cam.updateMatrixWorld();for(const u of [-1,1])for(const v of [-1,1]){const p=a[0].set(u,v,-1).unproject(cam),q=a[1].set(u,v,1).unproject(cam),d=q.y-p.y;if(Math.abs(d)<1e-6)return null;
    for(const y of [fy-lo,fy+hi]){const t=(y-p.y)/d,x=p.x+(q.x-p.x)*t-kx*(y-yr),z=p.z+(q.z-p.z)*t-kz*(y-yr);x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}}
  return x1>x0&&z1>z0?[x0,z0,x1,z1]:null}
// (a map's reach, up to the next whole step of the ratio k: the same for a while as the view's scale goes)
const grownTo=(r,k)=>k>1?Math.pow(k,Math.ceil(Math.log(r)/Math.log(k)-1e-9)):r;
/* (the ground under a foot at (x, y), for the shadow laid on it (castMat tilt): f, the ground's height at a point; L, how high the
   foot stands. [its rise a px east, a px south, how far (px) the shadow may lie from the foot (0: as far as it falls)]: an edge
   near it (a step within lean's reach, or twice that at twice as far), or a foot off the ground, and it is kept to deck px. Pure) */
function groundTilt(f,x,y,L){const M=WORLD3D.shade.men,[d,most,edge]=M.lean,h=f(x,y);if(Math.abs(L-h)>1.5)return[0,0,M.deck];
  const e=f(x+d,y),w=f(x-d,y),s=f(x,y+d),n=f(x,y-d),far=Math.max(Math.abs(f(x+2*d,y)-h),Math.abs(f(x-2*d,y)-h),Math.abs(f(x,y+2*d)-h),Math.abs(f(x,y-2*d)-h));
  if(Math.max(Math.abs(e-h),Math.abs(w-h),Math.abs(s-h),Math.abs(n-h))>edge||far>2*edge)return[0,0,M.deck];
  const c=v=>Math.max(-most,Math.min(most,v));return[c((e-w)/(2*d)),c((s-n)/(2*d)),0]}

/* The view: the renderer on its canvas under the map's (the map's own canvas kept over it, clear, for its labels and minimap), the
   camera on the map's middle (MapCam), the light of the hour */
class View3D{
  constructor(){const T=THREE,L=WORLD3D.light;
    this.cv=document.createElement('canvas');this.cv.id='world3d';this.cv.setAttribute('aria-hidden','true');cv.parentNode.insertBefore(this.cv,cv);
    Object.assign(this.cv.style,{position:'absolute',pointerEvents:'none',zIndex:'0',imageRendering:'pixelated'});if(!cv.style.position)cv.style.position='relative';cv.style.zIndex='1';
    this.r=new T.WebGLRenderer({canvas:this.cv,antialias:false,alpha:false,powerPreference:'high-performance'});this.r.shadowMap.enabled=true;this.r.shadowMap.type=WORLD3D.shade.hard?T.BasicShadowMap:T.PCFShadowMap;this.r.setPixelRatio(1);
    this.wind=new Wind3D();
    this.scene=new T.Scene();this.scene.background=new T.Color(View3D.dark());this.cam=new T.OrthographicCamera(-100,100,100,-100,1,6000);
    this.hemi=new T.HemisphereLight(L.sky,L.ground,L.hemi);this.sun=new T.DirectionalLight(L.sun,L.sunI);this.sun.castShadow=true;this.sun.shadow.mapSize.set(2048,2048);this.sun.shadow.bias=-.0004;this.sun.shadow.normalBias=.4;
    this.scene.add(this.hemi,this.sun,this.sun.target);this.yaw=WORLD3D.start.yaw;this.pitch=WORLD3D.start.pitch;this.light=new T.Color(1,1,1);this.shade=new T.Color(1,1,1);this.mats=[];
    this.flatR={value:new T.Vector4(0,0,1,1)};this.flatMap={value:null};this.marks={value:null};this.markR={value:new T.Vector4(0,0,0,0)};this.veilU={veilA:{value:null},veilG:{value:null},veilR:{value:new T.Vector4(0,0,1,1)},known:{value:null},knownR:{value:new T.Vector4(0,0,1,1)},...lampU(this.light,this.shade)};this.P=null}
  // (the fog's own dark (fog.js WFOG.col, deep): what shows where nothing is drawn, off the map's edge; it was a field's green)
  static dark(){const F=typeof WFOG!=='undefined'?WFOG:{col:[5,7,12],deep:1},c=F.col.map(v=>Math.round(v*F.deep));return c[0]<<16|c[1]<<8|c[2]}
  // (once: a picture made for this alone, given up when the chip has it: core/letgo.js)
  tex(c,once){const t=new THREE.Texture(c);if(once)t.onUpdate=()=>{t.onUpdate=null;c.width=c.height=0};t.needsUpdate=true;t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.colorSpace=THREE.SRGBColorSpace;return t}
  // (a sheet read as it is, smooth, its top row at v 0 as the veil's sample reads it (not flipped: the fog and the night were mirrored
  //  about the view's middle, hidden while the veil's box was centred on it; found 2026-12-14))
  raw(c){const t=new THREE.Texture(c);t.flipY=false;t.needsUpdate=true;t.magFilter=t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.colorSpace=THREE.NoColorSpace;return t}
  // (a material under the veil: its colour, as it will be shown, times M plus A at the ground point under it (Veil3D))
  // (veilUp: 1, a point's veil read where it is drawn in the veil's picture, its height up it (the map's, lifted as its land is);
  //  0, at the ground under it (a field's, laid flat: scenes3d.js Field3D base))
  // (and under the scene's lamps (LAMP_GLSL), where it stands: a lit material's faces by how they are turned to each; one not lit
  //  (the flat sheet, the land under the map) takes the hour's light too (amb; out of the sun, shade: SHADE_GLSL, read sunW.w px
  //  off its face, so a slope turned from the sun, itself in the map, is out of it all over). Either takes the people's own
  //  shadows (menLit: a lit one's sun, the scene's one direct light, is not given where they fall). atVerts: the lamps summed at its corners and not at
  //  every px of the screen, for a mesh in a fine grid (the land, a town's ground, a tree): most of the screen at a small cost)
  //  (see_: 1 in your sight, 0 on land out of it, SEEN_GLSL: there no shadow's map is read, the sun's nor the people's. plain: none
  //  read at all, the land under the map's stand-in sheet)
  veiled(m,U=this.veilU,atRoot=false,atVerts=false,plain=false){const lit=!m.isMeshBasicMaterial,F=WORLD3D.light.lamps.face.toFixed(3),DP=MEN_DARK,sum=p=>'lampSum('+p+','+(lit?'inverseTransformDirection('+(atVerts?'transformedNormal':'normal')+',viewMatrix),'+F:'vec3(0.),0.')+')',
      got=atVerts?'vLampV':sum('vLampW');
    m.onBeforeCompile=s=>{Object.assign(s.uniforms,{veilUp:VEIL_UP},this.lamp0||(this.lamp0=lampU(new THREE.Color(1,1,1))),U);
      s.vertexShader='uniform vec4 veilR;uniform float veilUp;uniform mat4 menM;varying vec2 vVeil;varying vec3 vLampW,vMen;'+(lit?'':'uniform mat4 sunM;uniform vec4 sunW;varying vec3 vSun;')+(atVerts?'varying vec3 vLampV;'+LAMP_GLSL:'\n')+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 vw3=vec4('+(atRoot?'vec3(0.)':'transformed')+',1.),lw3=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nvw3=instanceMatrix*vw3;lw3=instanceMatrix*lw3;\n#endif\nvw3=modelMatrix*vw3;vLampW=(modelMatrix*lw3).xyz;vMen=(menM*vec4(vLampW,1.)).xyz;'+(lit?'':'vSun=(sunM*vec4(vLampW+normal*sunW.w,1.)).xyz;')+(atVerts?'vLampV='+sum('vLampW')+';':'')+'vVeil=(vec2(vw3.x,vw3.z-veilUp*vw3.y)-veilR.xy)/veilR.zw;').replace('#include <shadowmap_vertex>',sunVert());
      const ML=plain?'float ml_=1.;':'float ml_=see_>0.?mix(1.,menLit(vMen),see_):1.;',SL=plain?'1.':'(see_>0.?mix(1.,sunSmooth(vSun),see_):1.)';
      s.fragmentShader='uniform sampler2D veilA,veilG;uniform vec3 amb;varying vec2 vVeil;varying vec3 vLampW,vMen;float see_,sun_=1.;vec3 va_,vg_;'+(lit?'':'varying vec3 vSun;')+SHADE_GLSL+(atVerts?'varying vec3 vLampV;\n':LAMP_GLSL)+s.fragmentShader.replace('void main() {','void main() {\n'+SEEN_GLSL).replace('#include <opaque_fragment>',(lit?'outgoingLight+=diffuseColor.rgb*'+got+';':ML+'sun_='+SL+';outgoingLight=outgoingLight*mix(shade,amb,sun_*ml_)*(1.-'+DP+'*(1.-ml_))+diffuseColor.rgb*'+got+';')+'\n#include <opaque_fragment>')
        .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+(lit?ML+'reflectedLight.directDiffuse*=ml_;reflectedLight.indirectDiffuse*=1.-'+DP+'*(1.-ml_);':''))
        .replace('#include <colorspace_fragment>','#include <colorspace_fragment>\n'+VEILED_GLSL).replace('#include <shadowmap_pars_fragment>',sunPars())};
    m.customProgramCacheKey=()=>(atRoot?'veil-root':'veil')+(lit?'':'-flat')+(atVerts?'-v':'')+(plain?'-p':'');return m}
  /* (a lit material of a fight's own field with what lies flat on it read in the same pass (the owner, 2026-12-17: "Go", of the map's
      ground's one pass for a field's, a cave's and the lists'): L's picture (laidMap, over the box laidR: x, z, w, h) laid over
      its own colour by its alpha, both under the one light of that px, as both are shown (mixed after the colours are encoded, as
      a sheet blended over it was), then the veil over the two. low: only where it lies on the ground (the lists' one mesh: its
      sand, not its walls and stands). Was a second plane just over the ground: every px of the field shaded twice) */
  laid(m,U,L,low=false){this.veiled(m,U);const vb=m.onBeforeCompile;
    m.onBeforeCompile=s=>{vb(s);Object.assign(s.uniforms,L);
      s.fragmentShader='uniform sampler2D laidMap;uniform vec4 laidR;vec4 fl_=vec4(0.);vec3 own_,lit_;\n'+s.fragmentShader
        .replace('#include <alphatest_fragment>','#include <alphatest_fragment>\nown_=diffuseColor.rgb;diffuseColor.rgb=vec3(1.);{vec2 fu=(vLampW.xz-laidR.xy)/laidR.zw;if('+(low?'vLampW.y<.01&&':'')+'fu.x>=0.&&fu.x<=1.&&fu.y>=0.&&fu.y<=1.)fl_=texture2D(laidMap,vec2(fu.x,1.-fu.y));}')
        .replace('#include <opaque_fragment>','lit_=outgoingLight;outgoingLight=lit_*own_;\n#include <opaque_fragment>')
        .replace(VEILED_GLSL,'if(fl_.a>0.)gl_FragColor.rgb=mix(gl_FragColor.rgb,linearToOutputTexel(vec4(lit_*fl_.rgb,1.)).rgb,fl_.a);\n'+VEILED_GLSL)};
    m.customProgramCacheKey=()=>low?'laid-low':'laid';return m}
  // (a material laid on the land as it stands (relief): its px of the land's picture (map) read where its ground shows in it (shown:
  //  that px's ground's lift within tol of its own), else its fill (the nearest that shows))
  //  (its ground as high as its vertex and its sink: its water lies sink under where its picture has it (terrain3d.js bed3), a
  //  bank's face, between its top and its water, darker: WORLD3D.bed)
  /*  (and over it, in the same pass, what lies flat on it (the owner, 2026-12-17, of a ground px drawn three times over, by the
      sheet under the land, the land and the flat sheet: "Ok just make sure it does not make a weird behavior"): the flat sheet's
      picture (flatMap, laid over flatR: Flat3D) where the land's own picture shows that ground, lit as a thing not lit by the
      scene's own is (veiled: the hour's light, shade out of the sun, sun_: three's own read of it for this px; the lamps with no
      face, vLampF) and laid over the land's colour as both are shown, by its alpha, then the veil over the two; and last of all,
      as drawn, not lit nor veiled, a fight's ground marks (marks, laid over markR: Marks3D). Was a second mesh on the same land,
      blended over it: every px of the ground shaded twice) */
  relief(m,sh,fill,R){const T=THREE,BD=WORLD3D.bed,DP=MEN_DARK,
      u={shown:{value:sh},tR:{value:new T.Vector4(R.X,R.Y-R.N,R.w,R.h+R.N)},tol:{value:WORLD3D.relief.tol},fill:{value:fill},tY:{value:new T.Vector2(R.Y,R.h)},flatMap:this.flatMap,flatR:this.flatR,marks:this.marks,markR:this.markR,...Water3D.lay()};
    this.veiled(m,this.veilU,false,true);const vb=m.onBeforeCompile,
      bank=BD.deep?'{float f_=clamp(vSink/'+BD.deep.toFixed(2)+',0.,1.);diffuseColor.rgb*=1.-'+BD.dark.toFixed(3)+'*4.*f_*(1.-f_);}':'';
    m.onBeforeCompile=s=>{vb(s);Object.assign(s.uniforms,u);
      s.vertexShader='attribute float sink;varying vec3 vG,vLampF;varying float vUp,vSink;\n'+s.vertexShader.replace(LAMP_GLSL,LAMP_GLSL+LAMP_BOTH_GLSL).replace(/vLampV=lampSum\(([^;]*)\);/,'{vec3 la_,lb_;lampBoth($1,la_,lb_);vLampV=la_;vLampF=lb_;}')
        .replace('#include <project_vertex>','#include <project_vertex>\n{vec4 tw=modelMatrix*vec4(transformed,1.);vG=vec3(tw.x,tw.z,tw.y+sink);vUp=normal.y;vSink=sink;}');
      s.fragmentShader='uniform sampler2D shown,fill,flatMap,marks;uniform vec4 tR,flatR,markR;uniform vec2 tY;uniform float tol;varying vec3 vG,vLampF;varying float vUp,vSink;vec4 fl_=vec4(0.);\n'+HIDDEN_GLSL+s.fragmentShader.replace('#include <map_fragment>',
        '{float s_=vG.y-vG.z;vec2 pu=vec2((vG.x-tR.x)/tR.z,(s_-tR.y)/tR.w);vec4 sh_=texture2D(shown,pu)*255.;float ls=sh_.r;if(ls>254.5||abs(ls-vG.z)<tol){diffuseColor*=texture2D(map,vec2(pu.x,1.-pu.y));if(sh_.g>.5)diffuseColor.rgb=waterOver(diffuseColor.rgb,vG.xy,sh_.g);'+
        'vec2 fu=vec2((vG.x-flatR.x)/flatR.z,(s_-flatR.y)/flatR.w);if(fu.x>=0.&&fu.x<=1.&&fu.y>=0.&&fu.y<=1.){fl_=texture2D(flatMap,vec2(fu.x,1.-fu.y));}}'+
        'else diffuseColor*=vec4(hidden(texture2D(fill,vec2(pu.x,(vG.y-tY.x)/tY.y)).rgb),1.);'+bank+'}')
        .replace('#include <opaque_fragment>',Water3D.lit()+'#include <opaque_fragment>').replace('void main() {',Water3D.pars()+'void main() {')
        .replace(VEILED_GLSL,'if(fl_.a>0.){vec3 fo_=fl_.rgb*(mix(shade,amb,sun_*ml_)*(1.-'+DP+'*(1.-ml_))+vLampF);gl_FragColor.rgb=mix(gl_FragColor.rgb,linearToOutputTexel(vec4(fo_,1.)).rgb,fl_.a);}\n'+VEILED_GLSL+MARKS_GLSL)};
    m.customProgramCacheKey=()=>'relief';return m}
  // (a veiled material of what men walk on over the land, a bridge's: the same marks read on it)
  marked(m){const vb=m.onBeforeCompile,vk=m.customProgramCacheKey();
    m.onBeforeCompile=s=>{vb(s);Object.assign(s.uniforms,{marks:this.marks,markR:this.markR});s.fragmentShader='uniform sampler2D marks;uniform vec4 markR;\n'+s.fragmentShader.replace(VEILED_GLSL,VEILED_GLSL+marksGlsl('vLampW.xz'))};
    m.customProgramCacheKey=()=>vk+'-marks';return m}
  // (pictures stood on their feet: each quad upright over its anchor and turned to the camera, as wide and as tall as the 2D picture
  //  (taller by tall than its px, as aim shows a height less than a px: its own px kept at any tilt), each px of it as deep as a thing standing that high over its foot: so a wall behind a man does not
  //  cut into him, as it did into a card leaning back with the camera; its own small step nearer (position z) for one drawn later on
  //  the same foot)
  //  How much of each is drawn (fade: a share per quad, the sheets' (Sheet3D); known: how dark the fog lays the land under its foot
  //  (Known3D), the map's only, read where it stands), by a hash of the screen's px, so a picture fades without going soft;
  //  one not drawn at all not laid on the screen (its corners off it). Seen from the north side (flip -1: aim), each is its mirror
  //  about its foot, as a flat picture seen from behind is: a man walking east walks west across the screen and faces that way
  //  In the sun or out of it all over, as its foot is (SHADE_GLSL)
  standMat(tex,U=this.veilU,light=this.light,fade=false,xray=false,soft=false){const D={},K=WORLD3D.known,X=WORLD3D.xray,f=v=>v.toFixed(4);if(fade)D.FADE='';if(U.known&&this.r.capabilities.vertexTextures)D.KNOWN='';
    // (soft: thin as it is drawn, blended over what stands there, no depth of its own: the water about a man, sprites3d.js washed; a
    //  little nearer (WORLD3D.wash px), or the ground hides what of it lies under his feet, an ankle's foam)
    if(soft)D.SOFT=f(WORLD3D.wash);
    if(xray)Object.assign(D,{XRAY:'',XNEAR:f(X.near),XCOL:'vec4('+(xray==='foe'?X.foe:X.tint).map(f).join()+','+f(X.a)+')'});
    const m=new THREE.ShaderMaterial({defines:D,uniforms:Object.assign({map:{value:tex},light:{value:light},flip:this.flip,tall:this.tall,veilUp:VEIL_UP},this.lamp0||(this.lamp0=lampU(new THREE.Color(1,1,1))),U),side:THREE.DoubleSide,
    ...(xray?{depthWrite:false,depthFunc:THREE.GreaterDepth}:soft?{depthWrite:false,transparent:true}:{}),
    vertexShader:'attribute vec3 anchor;\n#ifdef FADE\nattribute float fade;\n#endif\n#ifdef KNOWN\nuniform sampler2D known;uniform vec4 knownR;\n#endif\nuniform vec4 veilR;uniform mat4 sunM;uniform float flip,tall,veilUp;varying vec2 st,vVeil;varying float vFade;varying vec3 vLamp,vSun;'+LAMP_GLSL+'void main(){vec2 g=vec2(anchor.x,anchor.z-anchor.y);float a=1.;\n#ifdef FADE\na=fade;\n#endif\n#ifdef KNOWN\na*=1.-smoothstep('+f(K[0])+','+f(K[1])+',texture2D(known,(g-knownR.xy)/knownR.zw).r);\n#endif\nvFade=a;if(a<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}vec4 p=modelViewMatrix*vec4(anchor.x,anchor.y+position.y*tall,anchor.z,1.);p.xz+=vec2(position.x*flip,position.z);\n#ifdef XRAY\np.z+=XNEAR;\n#endif\n#ifdef SOFT\np.z+=SOFT;\n#endif\ngl_Position=projectionMatrix*p;st=uv;vVeil=(vec2(anchor.x,anchor.z-veilUp*anchor.y)-veilR.xy)/veilR.zw;vLamp=lampSum((modelMatrix*vec4(anchor.x,anchor.y+position.y,anchor.z,1.)).xyz,vec3(0.),0.);vSun=(sunM*modelMatrix*vec4(anchor.x,anchor.y+'+f(WORLD3D.shade.lift)+',anchor.z,1.)).xyz;}',
    fragmentShader:'uniform sampler2D map,veilA,veilG;uniform vec3 light;varying vec2 st,vVeil;varying float vFade;varying vec3 vLamp,vSun;'+SHADE_GLSL+DITHER_GLSL+'void main(){vec4 c=texture2D(map,st);if(c.a<'+(soft?'.02':'.5')+'||vFade<1.&&vFade<=dith(gl_FragCoord.xy))discard;gl_FragColor=vec4(c.rgb*min(mix(shade,light,sunLit(vSun))+vLamp,vec3('+f(WORLD3D.light.lamps.cap)+')),'+(soft?'c.a':'1.')+');\n#ifdef XRAY\nif(XCOL.a<=dith(gl_FragCoord.xy))discard;gl_FragColor=vec4(XCOL.rgb*clamp(light,vec3('+f(X.dim)+'),vec3(1.)),1.);\n#endif\n\n#include <colorspace_fragment>\n'+VEIL_GLSL+'}'});return m}
  /* (a sheet's pictures laid on the ground as their shadows (the owner, 2026-12-16: "implement shadow"): each quad flat under its
     foot, leaned away from the sun or the moon (sunW: the way it falls, and how long a px of height), its width square to that way
     and to the camera's side; by night away from the lamp that lights its foot most, where that outshines the moon. It takes
     from the ground what its light gave it (the sun's share of the hour's light, or that lamp's of all the lamps'), once a px
     however many lie over each other (the stencil), and nothing where the sun's map already shades the ground. A lamp's (the owner, 2026-12-16: "Shadow also weird when dark and
     interact with light source"): away from where the lamps' light on its foot comes from on the whole (it was the strongest one's,
     and snapped round as a man walked from one lamp toward another), as dark as they agree (between two, none), and in by degrees
     as that outshines the moon. Its own lamp (nearer than lamp[3] px: the torch in its hand) counts by how far to the side of its
     foot it is held (WORLD3D.shade.men.own), so it lays a short one away from that hand. tilt: the ground
     under its foot (groundTilt): laid on its lean, as long as it falls on a slope (shorter uphill), and no farther from the
     foot than its reach (0: as far as it falls). A lamp whose light something stops (lampOpen) lays none. With the people's
     own map drawn (menOn: men), the sun's and the moon's are that map's, and only a lamp's is laid here.
     body: a model's instead of a sheet's cards (hero3d.js, unit3d.js), in that light and by those rules, its faces laid down the
     way it falls about its foot. {pars, main, U}: its shader's own declarations; what finds at (the vertex in the world), root
     (its foot), tilt and a (how much of it shows); its uniforms) */
  castMat(tex,U=this.veilU,light=this.light,body=null){const D={FADE:''},K=WORLD3D.known,S=WORLD3D.shade.men,L=WORLD3D.light.lamps,C=WORLD3D.light.win.cone,T=THREE,f=v=>v.toFixed(4);if(U.known&&this.r.capabilities.vertexTextures)D.KNOWN='';
    return new T.ShaderMaterial({defines:D,uniforms:Object.assign({map:{value:tex},light:{value:light},flip:this.flip,veilUp:VEIL_UP},this.lamp0||(this.lamp0=lampU(new T.Color(1,1,1))),U,body?.U),side:T.DoubleSide,
    transparent:true,depthWrite:false,blending:T.MultiplyBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,stencilWrite:true,stencilRef:1,stencilFunc:T.NotEqualStencilFunc,stencilZPass:T.ReplaceStencilOp,
    vertexShader:(body?body.pars:'attribute vec3 anchor,tilt;attribute float fade;')+'\n#ifdef KNOWN\nuniform sampler2D known;uniform vec4 knownR;\n#endif\nuniform vec4 veilR,sunW;uniform mat4 sunM;uniform vec3 light,shade;uniform float flip,veilUp,menOn;varying vec2 st,vVeil;varying float vFade,vBy,vAlong,vReach;varying vec3 vSun,vMul;'+LAMP_GLSL+
      'void main(){'+(body?body.main:'float a=fade;vec3 root=(modelMatrix*vec4(anchor,1.)).xyz;')+'\n#ifdef KNOWN\na*=1.-smoothstep('+f(K[0])+','+f(K[1])+',texture2D(known,(vec2(root.x,root.z-root.y)-knownR.xy)/knownR.zw).r);\n#endif\nvFade=a;if(a<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}'+
      'vec3 p=root,sum=vec3(0.),far=vec3(0.);vec2 pull=vec2(0.);float fl=0.,fh=0.,fy=0.;'+
      'for(int i=0;i<LAMPS;i++){if(i>=lampN)break;vec3 d=lampP[i].xyz-p;float dd=dot(d,d),q=dd/(lampP[i].w*lampP[i].w);if(q>=1.)continue;float g=(1.-q)*(1.-q);vec3 W=lampD[i];if(dot(W,W)>.5)g*=smoothstep('+C.map(f).join()+',-dot(W,d)*inversesqrt(dd+.0001));'+
      'g*=lampOpen(i,d,lampP[i].w);vec3 c=lampC[i]*mix(vec3('+L.rim.map(f).join()+'),vec3(1.),g)*g;sum+=c;float h2=dot(d.xz,d.xz),h=sqrt(h2),o=1.,k=1.,hh=h;if(h2<='+f(S.lamp[3]*S.lamp[3])+'){o=smoothstep('+f(S.own[0])+','+f(S.own[1])+',h);hh='+f(S.own[2])+';k='+f(S.own[3])+';}if(o>0.){c*=o;float l=(c.r+c.g+c.b)*k;far+=c;fl+=l;pull+=l*d.xz/h;fh+=l*hh;fy+=l*d.y;}}'+
      'vec3 lit=light+sum,dark=shade+sum,sp=light-shade;vec2 way=sunW.xy;float len=sunW.z;vBy=1.;'+
      'float net=length(pull),moon=sp.r+sp.g+sp.b;if(net>moon){way=-pull/net;len=clamp(fh/max(fy,fl*'+f(S.lamp[2])+'),'+f(S.lamp[0])+','+f(S.lamp[1])+');dark=lit-far*(net/fl)*smoothstep(1.,'+f(S.lamp[4])+',net/max(moon,.0001));vBy=0.;}if(vBy>.5&&menOn>.5){gl_Position=vec4(2.,2.,2.,1.);return;}if(vBy>.5)dark-=shade*'+f(S.deep)+';len/=clamp(1.+len*dot(tilt.xy,way),.5,2.5);'+
      'vMul=pow(clamp(dark/max(lit,vec3(.0001)),0.,1.),vec3(.4545));vMul=max(mix(vec3(dot(vMul,vec3(.299,.587,.114))),vMul,'+f(S.hue)+'),vec3('+f(S.least)+'));vec2 A=vec2(-way.y,way.x);if(dot(A,vec2(viewMatrix[0][0],viewMatrix[2][0]))<0.)A=-A;'+
      (body?'float up=at.y-p.y;vec2 g=at.xz-p.xz+way*up*len;':'float up=position.y;vec2 g=A*position.x*flip+way*position.y*len;')+'vec4 w=vec4(p.x+g.x,p.y+'+f(S.up)+'+dot(tilt.xy,g),p.z+g.y,1.);vAlong=up*len;vReach=tilt.z>0.?tilt.z:1e5;gl_Position=projectionMatrix*viewMatrix*w;st='+(body?'vec2(0.)':'uv')+';vSun=(sunM*w).xyz;vVeil=(vec2(w.x,w.z-veilUp*w.y)-veilR.xy)/veilR.zw;}',
    fragmentShader:'uniform sampler2D map,veilA,veilG;varying vec2 st,vVeil;varying float vFade,vBy,vAlong,vReach;varying vec3 vSun,vMul;'+SHADE_GLSL+DITHER_GLSL+
      'void main(){if(vAlong>vReach||'+(body?'':'texture2D(map,st).a<'+f((1+S.mark)/2)+'||')+'vFade<1.&&vFade<=dith(gl_FragCoord.xy))discard;if(vBy>.5&&sunLit(vSun)<.5)discard;'+
      'gl_FragColor=vec4(mix(vec3(1.),vMul,clamp((texture2D(veilG,vVeil).g-texture2D(veilA,vVeil).g)*2.,0.,1.)),1.);}'})}
  // (the canvas laid where the map's is, at its pixels; the camera on the map's middle, a game px a px of the screen)
  // (blind: none of the land the camera sees is in your sight (World3D frame): the sun's map, read by none of it, is not drawn again)
  place(){this.fit();const mid=MapCam.mid;this.wind.update(mid.x,mid.y);const o=this.aim(this.cam,mid.x,mid.y,depAt,1);this.P=o.P;this.o=o;this.sunAt(this.sun,o,1,VW,VH,this.veilU,!!this.blind)}
  fit(){const s=this.cv.style,c=cv.style,k=World3D.scale(),w=Math.round(cv.width*k),h=Math.round(cv.height*k);if(this.cv.width!==w||this.cv.height!==h)this.r.setSize(w,h,false);
    if(s.width!==c.width||s.height!==c.height||s.transform!==c.transform){s.width=c.width;s.height=c.height;s.transform=c.transform;s.transformOrigin=c.transformOrigin}
    s.left=cv.offsetLeft+'px';s.top=cv.offsetTop+'px'}
  // (camera C turned about the point (x, y) of a picture drawn as the 2D does it, Z game px a unit (dep: the ground row a point of it
  //  shows): the 2D map's middle, as high as it is drawn; P: where a point of that picture is on the screen, game px from its corner)
  // (the camera itself turned and tilted, about that point: one space, the scene's as it stands, seen from the view's yaw and pitch
  //  themselves. So what stands on the ground stays on it and keeps its shape at any turn or tilt (the owner, 2026-12-14: "the
  //  buildings and structures are not attach to the ground. They move with camera", then of the ways to mend it: "B: real 3D").
  //  The scene at its true scale (the owner, 2026-12-15, of the ground turned: "Why some textures look stretch", then "Go" to a world
  //  rebuilt at true scale): a unit a game px across, deep and high, as the 2D art itself is drawn (its ground seen in plan, what
  //  stands on it at its full height: a point (x, up, z) at (x, z - up) of the 2D map). The camera's picture is stretched up the
  //  screen by 1 / cos pitch, so a height keeps its px at any tilt (the models as tall as the men's pictures beside them) and the
  //  ground is tan pitch px deep a px: at the view's own pitch, facing north, the 2D picture px for px; turned, its ground turns as
  //  a plan does, nothing stretched; tilted lower, its ground is less deep. Before: a unit two deep and 1 / cos 30 high under a
  //  camera at 30 degrees, the same picture facing north, but turned its ground showed twice as long one way as the other)
  //  Now (the owner, 2026-12-17, of the models as tall at every tilt, taller beside their ground the higher the view: "Fix only for
  //  3d models, 2d sprite keep the same"): a height shows rise px a px (WORLD3D.real 1: cos pitch, as a camera at that tilt sees it),
  //  the ground still tan pitch px deep: the camera stands at atan(tan pitch / rise) and its picture is stretched to fit. The
  //  pictures stood on the ground are told how much taller to stand (tall) and keep their px; what a model lifts stands where the
  //  model has it (a sentry on a wall, a flag on a roof: World3D high). Facing north at the own pitch the ground is still the 2D
  //  picture's, what stands on it lower by as much
  aim(C,x,y,dep,Z,vw=VW,vh=VH){const T=THREE,a=2000,s=this.rise,g=Math.tan(this.pitch),p=Math.atan2(g,s),w=vw/2/Z,h=vh/2/Z/Math.hypot(s,g);this.tall.value=1/s;C.left=-w;C.right=w;C.top=h;C.bottom=-h;C.updateProjectionMatrix();
    const d=dep(x,y),fx=x,fy=d-y,fz=d,M=this.turnM||(this.turnM=[new T.Matrix4(),new T.Matrix4()]);C.matrixAutoUpdate=false;
    C.matrix.makeRotationX(-p).setPosition(fx,fy+Math.sin(p)*a,fz+Math.cos(p)*a);
    M[0].makeTranslation(-fx,-fy,-fz).premultiply(M[1].makeRotationY(-this.yaw)).premultiply(M[1].makeTranslation(fx,fy,fz));
    C.matrix.premultiply(M[0].invert());C.updateMatrixWorld(true);this.flip.value=Math.cos(this.yaw)<0?-1:1;const E=new THREE.Matrix4().multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse).elements,hw=vw/2,hh=vh/2;
    return{fx,fy,fz,up:[hw*E[4],-hh*E[5]],P:(x,y)=>{const d=dep(x,y),h=d-y;return[hw*(E[0]*x+E[4]*h+E[8]*d+E[12]+1),hh*(1-(E[1]*x+E[5]*h+E[9]*d+E[13]))]}}}
  // (1, or -1 seen from the north side: the cards' mirror, standMat)
  // smooth: the sun's map read between its four px about a point and cut at the half, where it was read at the one px (in the
  // flat ones' own read, SHADE_GLSL, and in three's, sunPars): a shadow's edge still hard and now straight where the map is
  // stretched over a steep face or under a low sun. Four reads cost a sixth to a third more of a frame in software (the pace
  // probe; no phone to measure on), so it is the first thing the pace drops (pace smooth: sunN 0, the one read) ("Fix all still not right": a
  // hill's shadow ended in saw teeth down a hillside, a tooth a px of the map)
  get flip(){return this.flipU||(this.flipU={value:1})}
  // (the px a unit of height shows at this tilt (WORLD3D.real), and 1 over it: how much taller a picture stands to keep its own px, standMat)
  get rise(){return 1-WORLD3D.real*(1-Math.cos(this.pitch))}
  get tall(){return this.tallU||(this.tallU={value:1})}
  // (the ground's step, game px, under a step (x, y) of the screen, game px as the 2D view has them: a drag's or a zoom anchor's
  //  (worldcamera.js MapCam offset, battle/camera.js); the ground level, tan pitch px deep a px)
  ground(x,y){const c=Math.cos(this.yaw),s=Math.sin(this.yaw),d=y/Math.tan(this.pitch);return{x:x*c+d*s,y:d*c-x*s}}
  /* (the sun over the point the camera turns about, its shadow over the view; U: the scene's uniforms, told its map and matrix for
     what reads them itself (sunW.w: how far off its face, px, a face reads it). The map as deep as its box is wide and
     shade.deep more, either way of the view's middle: what stands or rises toward the sun is in it. The map kept as WORLD3D.shade says, and laid on the ground (groundMap, lay), so a shadow's
     edge neither crawls nor jumps when it is drawn again. true: drawn again this frame) */
  sunAt(sun,o,Z,vw=VW,vh=VH,U=this.veilU,still=false,cam=this.cam){const S=WORLD3D.shade,W=sun.userData.way||WORLD3D.light.way,sh=sun.shadow,now=performance.now(),on=World3D.shadows()&&!sun.userData.off,n=World3D.pace.get('shade'),suns=this.suns||(this.suns=new Set());
    for(const q of suns)if(q!==sun&&now-q.userData.used>S.idle){View3D.dropMaps(q);q.userData.kept=null;suns.delete(q)}
    suns.add(sun);sun.userData.used=now;sun.castShadow=on;U.sunM.value=sh.matrix;U.sunMap.value=on&&sh.map?sh.map.texture:farTex();
    const l=Math.hypot(W[0],W[1],W[2]),zx=W[0]/l,zy=W[1]/l,zz=W[2]/l,hw=Math.hypot(zx,zz)||1,F=S.fit,K=sun.userData.kept,up=Math.max(zy,.05),slack=S.keep?S.move:0,
      need=F.on&&cam?sunNeed(cam,o.fy,Math.round(o.fy/S.level)*S.level,zx/up,zz/up,F.lo,F.hi):null,
      r=grownTo(need?Math.max(need[2]-need[0],need[3]-need[1])/2+F.pad+slack:Math.max(vw,vh)/Z*1.4+slack,S.grow);let tx=2*r/(n||1);
    if(!on){U.sunW.value.set(-zx/hw,-zz/hw,View3D.manLong(zy,hw),0);if(U.sunN)U.sunN.value=0;sun.position.set(o.fx+W[0],o.fy+W[1],o.fz+W[2]);sun.target.position.set(o.fx,o.fy,o.fz);sun.userData.kept=null;U.sunWas.value=0;return false}
    if(sh.mapSize.x!==n){sh.mapSize.set(n,n);View3D.dropMaps(sun)}
    // (turned: the sun's way taken anew; else the map, drawn again for the view alone, keeps the one it had)
    const turned=!K||K.n!==n||K.W[0]*zx+K.W[1]*zy+K.W[2]*zz<=Math.cos(S.turn)||now-K.t>=S.every,D=turned?[zx,zy,zz]:K.W,ud=sun.userData,was=()=>{const f=ud.old&&S.fade?Math.min(1,(now-ud.at)/S.fade):1;U.sunWas.value=f<1?1-f*f*(3-2*f):0};
    const kept=!!sh.map&&(still||S.keep&&!turned&&(need?need[0]>=K.u-K.r&&need[2]<=K.u+K.r&&need[1]>=K.v-K.r&&need[3]<=K.v+K.r&&K.r<=r*S.grow*1.001:K.r===r&&Math.hypot(o.fx-K.x,o.fy-K.y,o.fz-K.z)<S.move));
    if(kept&&K)tx=K.tx;U.sunW.value.set(-zx/hw,-zz/hw,View3D.manLong(zy,hw),S.out*tx);if(U.sunN)U.sunN.value=S.smooth&&World3D.pace.get('smooth')?n:0;
    if(kept){if(still)sh.autoUpdate=false;const g=sun.target.position;sun.position.set(g.x+W[0],g.y+W[1],g.z+W[2]);was();return false}
    const G=groundMap(need?(need[0]+need[2])/2:o.fx,o.fy,need?(need[1]+need[3])/2:o.fz,...D,tx,l,S.level),[cx,cy,cz]=G.mid;
    sun.position.set(cx+W[0],cy+W[1],cz+W[2]);sun.target.position.set(cx,cy,cz);
    const sc=sh.camera;Object.assign(sc,{left:-r,right:r,top:r,bottom:-r,near:l-r-S.deep,far:l+r+S.deep});sc.position.set(cx+D[0]*l,cy+D[1]*l,cz+D[2]*l);sc.lookAt(sun.target.position);View3D.lay(sc,G);
    // (its own matrices as laid, not three's from where the light stands now; the map before this one kept to fade from)
    const now0=View3D.mapRows(sc),box=new THREE.Matrix4().multiplyMatrices(sc.projectionMatrix,sc.matrixWorldInverse);sh.updateMatrices=()=>{sh.matrix.copy(now0);sh.getFrustum().setFromProjectionMatrix(box)};
    if(turned&&K&&sh.map&&S.fade){const q=ud.old;ud.old=sh.map;ud.rows0=ud.rows;ud.at=now;sh.map=q||null}
    ud.rows=now0;sh.map=sh.map||new THREE.WebGLRenderTarget(n,n,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});U.sunMap.value=sh.map.texture;
    if(ud.old){U.sunOld.value=ud.old.texture;U.sunB.value.copy(now0).invert().premultiply(ud.rows0)}was();
    sh.normalBias=S.out*tx;sh.autoUpdate=!S.keep;sh.needsUpdate=true;sun.userData.kept=S.keep?{x:o.fx,y:o.fy,z:o.fz,r,n,W:D,t:turned?now:K.t,tx,u:cx,v:cz}:null;return true}
  // (a light's maps given back, the one now and the one fading; a laid camera's world to its map, as the shaders read it)
  static dropMaps(sun){const s=sun.shadow,u=sun.userData;if(s.map)s.map.dispose();if(u.old)u.old.dispose();s.map=u.old=null}
  static mapRows(cam){return new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse)}
  // (how long a px of a man's height lies as his shadow, under a light zy up and hw along (a unit): men.tall of what it truly
  //  throws, men.long at most and men.short at least: at midday it hid behind his own legs)
  static manLong(zy,hw){const M=WORLD3D.shade.men;return Math.max(M.short,Math.min(M.long,M.tall*hw/Math.max(zy,.01)))}
  // (a map's camera, stood and turned, made to see as groundMap says: three draws and reads a map by its camera's own two matrices)
  static lay(cam,G){const M=View3D.M4||(View3D.M4=new THREE.Matrix4());cam.updateMatrixWorld(true);cam.updateProjectionMatrix();cam.projectionMatrix.multiply(M.set(...G.rows)).multiply(cam.matrixWorld);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()}
  // (the fixed sun's: how much of the light on level ground is the sky's own, what is left out of the sun)
  static shade0(){const L=WORLD3D.light;return L.hemi/(L.hemi+L.sunI*L.way[1]/Math.hypot(...L.way))}
  night(a){const L=WORLD3D.light;this.hemi.intensity=L.hemi-a*L.dusk[0];this.sun.intensity=L.sunI-a*L.dusk[1];this.hemi.color.setRGB(1-a*.72,.95-a*.55,.86-a*.1);this.light.setRGB(1-a*.66,1-a*.58,1-a*.3);this.shade.copy(this.light).multiplyScalar(View3D.shade0());
    if(this.sun.userData.way){this.sun.userData.way=null;this.sun.color.setHex(L.sun);this.hemi.groundColor.setHex(L.ground)}}
  /* (the hour's light on a scene o (its hemi, sun and light: this view's own, or a scene of its own): the sun or the moon where
     skyAt has it (sunAt lays it there), the sky's light by the darkness, and o.light, what a picture not lit by them takes: the
     hour's light on level ground as a share of what it was painted for; o.shade: the same out of the sun, the sky's alone) */
  sky(o,t,a){const T=THREE,L=WORLD3D.light,N=L.night,k=skyAt(t,a),C=this.skyC||(this.skyC=[new T.Color(),new T.Color(),new T.Color()]);
    o.sun.userData.way=k.way;o.sun.intensity=k.I;o.sun.color.setHex(k.col[0]).lerp(C[0].setHex(k.col[1]),k.col[2]);
    o.hemi.intensity=k.hemi;o.hemi.color.setHex(L.sky).lerp(C[0].setHex(N.sky),a);o.hemi.groundColor.setHex(L.ground).lerp(C[0].setHex(N.ground),a);
    const R=C[2].setHex(L.sky).multiplyScalar(L.hemi).add(C[0].setHex(L.sun).multiplyScalar(L.sunI*L.way[1]/Math.hypot(...L.way))),E=C[1].copy(o.hemi.color).multiplyScalar(k.hemi);
    if(o.shade)o.shade.setRGB(Math.min(L.top,E.r/R.r),Math.min(L.top,E.g/R.g),Math.min(L.top,E.b/R.b));E.add(C[0].copy(o.sun.color).multiplyScalar(k.I*k.up));
    o.light.setRGB(Math.min(L.top,E.r/R.r),Math.min(L.top,E.g/R.g),Math.min(L.top,E.b/R.b));return k}
  /* (a scene's lamps (U: its uniforms) from its lights, each {x, y, z: where it stands, r: its reach, s: its strength, c: its colour
     or none, d: its way or none (a window's)}: those within merge px of each other one lamp (two with ways, only where they shine
     much the same way); more than n (or the pace's lamps), the strongest nearest (mx, mz) kept. Returns how many) */
  // (f: a light's flicker, a share of its strength alone: where they stand, how far they reach and which are lit do not flicker, so
  //  what stops their light is not worked out again every frame (the owner, 2026-12-20: "Shall we enhance and optimize them?": the
  //  flicker in the reach did it each night frame). A lamp newly lit comes up over fade.in s; one lit keeps its place against the
  //  others as fade.keep times as strong (no lamp blinking on and off at the edge of the n lit as the view moves); a lamp
  //  within fade.near px of one lit the frame before is that one, moved: a torch carried along (the owner, 2027-01-01: "I saw
  //  torch light of hero keep flickering on/off": known by the 8 px of ground it stood on, it was a new lamp every 8 px walked,
  //  dark and coming up again))
  setLamps(U,list,mx=0,mz=0){const L=WORLD3D.light.lamps,m2=L.merge*L.merge,out=[],FD=L.fade,F=U.lampFade||(U.lampFade=[]),now=performance.now();
    for(const q of list){const D=q.d,f=q.f??1,o=out.find(o=>(o.x-q.x)**2+(o.y-q.y)**2+(o.z-q.z)**2<m2&&!o.d===!D&&(!D||o.d[0]*D[0]+o.d[1]*D[1]+o.d[2]*D[2]>.7));if(!o){out.push({x:q.x,y:q.y,z:q.z,r:q.r,s:q.s,f,c:q.c||L.col,d:D||null});continue}
      const w=q.s/(o.s+q.s);o.x+=(q.x-o.x)*w;o.y+=(q.y-o.y)*w;o.z+=(q.z-o.z)*w;o.f+=(f-o.f)*w;o.r=Math.max(o.r,q.r);o.s=Math.min(L.most,o.s+q.s)}
    for(const o of out){let d=FD.near*FD.near;o.was=null;for(const q of F){const e=(q.x-o.x)**2+(q.z-o.z)**2;if(e<=d){d=e;o.was=q}}}
    const most=Math.min(L.n,World3D.pace.get('lamps'));if(out.length>most){const far=o=>1+((o.x-mx)**2+(o.z-mz)**2)/(o.r*o.r*16),sc=o=>o.s*o.r/far(o)*(o.was?FD.keep:1);out.sort((a,b)=>sc(b)-sc(a));out.length=most}
    const first=U.lampT==null,up=first?1:Math.min(.25,(now-U.lampT)/1000)/FD.in;U.lampT=now;
    U.lampFade=out.map(o=>({x:o.x,z:o.z,v:o.v=Math.min(1,(o.was?.v??0)+up)}));
    const P=U.lampP.value,C=U.lampC.value,D=U.lampD.value;
    out.forEach((o,i)=>{const p=4*i,q=3*i,g=o.s*o.f*o.v*L.gain,d=o.d;P[p]=o.x;P[p+1]=o.y;P[p+2]=o.z;P[p+3]=Math.max(1,o.r);C[q]=o.c[0]*g;C[q+1]=o.c[1]*g;C[q+2]=o.c[2]*g;D[q]=d?d[0]:0;D[q+1]=d?d[1]:0;D[q+2]=d?d[2]:0});U.lampN.value=out.length;return out.length}
  /* (the people's own shadows from the sun or the moon (WORLD3D.shade.men.map; the owner, 2026-12-16: "Fix all not done"): a
     sheet's cards (its mesh: all it stands, each on its anchor, so a sentry on a wall is at the wall's top, and tall of its height:
     as much shorter as its shadow is to lie, manLong) drawn into a map of their own down the sun's way, each turned square to it,
     its solid px alone. U is told the map and its matrix for what
     reads them (SHADE_GLSL menLit) and that it is on (castMat then lays only a lamp's). Laid on the ground as the sun's (groundMap).
     cam: the scene's camera (a card's side is its right). false: none (off, the pace's last step, a cave, nobody).
     sheet.models: who stands as a model (unit3d.js shade, your hero's among them; a mill's sails and wheel, rotors3d.js), drawn into the same map, as much less tall. They
     follow whoever walks: the sun's own map is kept for a second and its px are a third of a man across) */
  men(sheet,sun,o,Z,cam=this.cam,vw=VW,vh=VH,U=this.veilU){const S=WORLD3D.shade,M=S.men.map,n=World3D.casts()&&M.on&&!sun.userData.off?World3D.pace.get('men'):0,c=sheet?.mesh?.visible?sheet.mesh:null,
      L=sheet?.models?sheet.models.filter(m=>m.stands()):[],flat=v=>{for(const m of L)m.flat(v||U.lampN.value>0)};
    if(!n||!o||!c&&!L.length){U.menOn.value=0;U.menMap.value=farTex();flat(true);return false}flat(false);
    const K=this.menK||(this.menK=View3D.menKit()),r=this.r,W=sun.userData.way||WORLD3D.light.way,l=Math.hypot(W[0],W[1],W[2]),zx=W[0]/l,zy=W[1]/l,zz=W[2]/l,hw=Math.hypot(zx,zz)||1,
      R=grownTo(Math.max(vw,vh)/Z*M.box+M.pad,S.grow),[mx,Rx,mz,Rz]=View3D.menBox(cam,o,zx,zy,zz,R),G=groundMap(mx,o.fy,mz,zx,zy,zz,2*Rx/n,l,S.level,2*Rz/n),[cx,cy,cz]=G.mid,C=K.cam,e=cam.matrixWorld.elements,known=U.known&&r.capabilities.vertexTextures?1:0,mat=K.mats[known]||(K.mats[known]=View3D.menMat(!!known,this.flip,K.U0)),u=mat.uniforms;
    let ax=zz/hw,az=-zx/hw;if(ax*e[0]+az*e[2]<0){ax=-ax;az=-az}
    // (not drawn again while nothing in it has changed: the cards where they stand, their pictures and fades, the sheet, the sun,
    //  the map's place and side (the owner, 2026-12-20: "Shall we enhance and optimize them?": it was drawn every frame); on a
    //  phone's steps (the pace past its first) at most every other frame)
    let sig=View3D.menSig(c?sheet:0,n,Rx,Rz,cx,cy,cz,ax,az,zy,hw,known?U.known.value:null);for(const m of L)sig=sig*1.0007+m.sig;
    if(K.U===U&&K.rt.width===n&&(sig===K.sig||World3D.pace.lv>0&&K.fresh)){K.fresh=false;U.menMap.value=K.rt.texture;U.menOn.value=1;return true}
    K.sig=sig;K.U=U;K.fresh=true;
    if(K.rt.width!==n)K.rt.setSize(n,n);Object.assign(C,{left:-Rx,right:Rx,top:Rz,bottom:-Rz,near:l-R-S.deep,far:l+R+S.deep});C.position.set(cx+W[0],cy+W[1],cz+W[2]);C.lookAt(cx,cy,cz);View3D.lay(C,G);
    if(c)u.map.value=sheet.tex;u.menA.value.set(ax,az);u.tall.value=View3D.manLong(zy,hw)*Math.max(zy,.01)/hw;if(known){u.known.value=U.known.value;u.knownR.value=U.knownR.value}K.mesh.visible=!!c;if(c)K.mesh.geometry=c.geometry;K.mesh.material=mat;for(const m of L)K.scene.add(m.shade(K.U0,!!known));const al=r.getClearAlpha();r.getClearColor(K.col);
    try{r.setRenderTarget(K.rt);r.setClearColor(0xffffff,1);r.render(K.scene,C)}finally{K.scene.clear();K.scene.add(K.mesh);r.setRenderTarget(null);r.setClearColor(K.col,al);r.info.render.frame++}
    U.menM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(C.projectionMatrix).multiply(C.matrixWorldInverse);U.menMap.value=K.rt.texture;U.menOn.value=1;return true}
  // (where the people's map lies on the ground: what the view sees of it (sunNeed) and men.map.pad round it, as far across and as
  //  far down as each needs, R at most: [its middle x, its reach across, its middle z, its reach down]. It was a square as wide as
  //  the view is long: on an upright phone a px of it was a px of the ground across, 2 on the pace's steps, and a man's shadow a
  //  block or two beside him (the owner, 2026-12-25: "Why player heroes still have no shadow?"))
  static menBox(cam,o,zx,zy,zz,R){const S=WORLD3D.shade,F=S.fit,M=S.men.map,up=Math.max(zy,.05),q=M.fit&&cam?sunNeed(cam,o.fy,Math.round(o.fy/S.level)*S.level,zx/up,zz/up,F.lo,F.hi):null;
    const side=(a,b,f)=>{const r=grownTo((b-a)/2+M.pad,S.grow);return r<R?[(a+b)/2,r]:[f,R]};return q?[...side(q[0],q[2],o.fx),...side(q[1],q[3],o.fz)]:[o.fx,R,o.fz,R]}
  // (what the people's map shows, in one number: each card's anchor, its picture's corner and its fade, the sheet's version, and
  //  the map's own place, side and the sun's way)
  static menSig(sheet,...a){const q=sheet.q|0,an=sheet.an?.array,uv=sheet.uv?.array,fd=sheet.fade?.array,tex=sheet.tex;let h=q*7919+(tex?.version|0)*104729;
    for(let i=0;i<a.length;i++)h=h*1.000003+(a[i]===null?0:typeof a[i]==='object'?(a[i].id|0)+(a[i].version|0)*7.3:a[i])*(i+3.17);
    if(an)for(let i=0;i<q;i++){const o=i*12,k=i*8;h+=(an[o]*1.31+an[o+1]*2.17+an[o+2]*3.11)*(i%97+1)+(uv[k]*977+uv[k+1]*563+uv[k+4]*389+uv[k+5]*211)*(i%89+1)+(fd?fd[i*4]*7.7:0)}
    return h}
  static menKit(){const T=THREE,scene=new T.Scene(),mesh=new T.Mesh(new T.BufferGeometry(),null);mesh.frustumCulled=false;scene.add(mesh);
    return{cam:new T.OrthographicCamera(-1,1,1,-1,1,10),rt:new T.WebGLRenderTarget(4,4,{minFilter:T.NearestFilter,magFilter:T.NearestFilter}),scene,mesh,mats:[],col:new T.Color(),U0:{menA:{value:new T.Vector2(1,0)},tall:{value:1},known:{value:null},knownR:{value:new T.Vector4(0,0,1,1)}}}}
  // (a card in the people's map: stood on its anchor, its width along menA (square to the sun, the camera's right), its depth as
  //  three packs a shadow map's; one faded out, or on land not known, not in it; a mark over a man (left less than solid) neither)
  // (body: a model's instead (castMat), each vertex where it is, tall of its height, cut (with fpars): what of it lays none; U0: what every one of them is told)
  static menMat(known,flip,U0,body=null){const T=THREE,K=WORLD3D.known,f=v=>v.toFixed(4);return new T.ShaderMaterial({defines:known?{KNOWN:''}:{},side:T.DoubleSide,blending:T.NoBlending,
    uniforms:{map:{value:null},flip,...U0,...body?.U},
    vertexShader:(body?body.pars:'attribute vec3 anchor;attribute float fade;')+'\n#ifdef KNOWN\nuniform sampler2D known;uniform vec4 knownR;\n#endif\nuniform vec2 menA;uniform float flip,tall;varying vec2 st;void main(){'+(body?body.main:'float a=fade;vec3 root=(modelMatrix*vec4(anchor,1.)).xyz;')+'\n#ifdef KNOWN\na*=1.-smoothstep('+f(K[0])+','+f(K[1])+',texture2D(known,(vec2(root.x,root.z-root.y)-knownR.xy)/knownR.zw).r);\n#endif\n'+
      'if(a<.5){gl_Position=vec4(2.,2.,2.,1.);return;}'+(body?'gl_Position=projectionMatrix*viewMatrix*vec4(at.x,root.y+(at.y-root.y)*tall,at.z,1.);st=vec2(0.);}':'vec3 p=root;float s=position.x*flip;gl_Position=projectionMatrix*viewMatrix*vec4(p.x+menA.x*s,p.y+position.y*tall,p.z+menA.y*s,1.);st=uv;}'),
    fragmentShader:'#include <packing>\n'+(body?.fpars||'')+'uniform sampler2D map;varying vec2 st;void main(){'+(body?body.cut||'':'if(texture2D(map,st).a<'+f((1+WORLD3D.shade.men.mark)/2)+')discard;')+'gl_FragColor=packDepthToRGBA(gl_FragCoord.z);}'})}
  /* (what stops the lamps' light in a scene (WORLD3D.light.stop; U: its uniforms, its lamps set; o: where its camera is aimed):
     the roofs' map drawn again as stop says (what is on its layer, each px its height in two bytes, a sixteenth of a px), then
     each lamp's row from it when a lamp has moved. Into the map: the buildings and walls, then the land (not solid: it stops a
     lamp by its crests), then the trees (what of each stands by its foot), then holes()'s boxes ([x, z, across, deep, height, its opening's top,
     its gatehouse's top]: a gateway, cut through whatever stands over it up to its arch). One kit for every scene, a scene's turn at a time. 0: nothing stops them (off,
     no lamp lit, the pace's last step); else what was drawn again (1 the roofs, 2 the rows, 3 both; 4: neither, as it was)) */
  stops(scene,U,o,Z,vw=VW,vh=VH,holes=null){const S=WORLD3D.light.stop,n=S.on?World3D.pace.get('stop'):0,N=U.lampN.value;if(!n||!N||!o){U.lampMap.value=farTex();return 0}
    const K=this.stopK||(this.stopK=View3D.stopKit()),r=this.r,now=performance.now(),R=Math.max(vw,vh)/Z*S.box+S.pad+S.move,k=K.kept,P=U.lampP.value;let did=0;
    if(!k||k.scene!==scene||k.n!==n||k.R!==R||Math.abs(o.fx-k.x)>S.move||Math.abs(o.fz-k.z)>S.move||now-k.t>S.every){
      const tx=2*R/n,cx=Math.round(o.fx/tx)*tx,cz=Math.round(o.fz/tx)*tx,C=K.cam,bg=scene.background,sm=r.shadowMap,au=sm.autoUpdate;if(K.roof.width!==n)K.roof.setSize(n,n);
      Object.assign(C,{left:-R,right:R,top:R,bottom:-R});C.updateProjectionMatrix();C.position.set(cx,S.high,cz);C.lookAt(cx,0,cz);
      // (the sun's own map not drawn by this pass: it would hold only what is on the layer)
      scene.background=null;scene.overrideMaterial=K.mat;sm.autoUpdate=false;const ac=r.autoClear,ku=K.mat.uniforms;
      try{r.setRenderTarget(K.roof);for(const [ly,solid,cut] of [[S.layer,1,0],[S.land,0,0],[S.trees,1,S.low]]){C.layers.set(ly);ku.solid.value=solid;ku.cut.value=cut;r.render(scene,C);r.autoClear=false}
        const H=holes&&holes();if(H&&H.length){View3D.holesIn(K,H);C.layers.set(0);r.render(K.hscene,C)}}
      finally{scene.background=bg;scene.overrideMaterial=null;sm.autoUpdate=au;r.autoClear=ac;r.setRenderTarget(null);r.info.render.frame++}
      K.pass.uniforms.roofR.value.set(cx-R,cz-R,2*R,2*R);K.pass.uniforms.roofN.value=n;K.kept={scene,x:o.fx,z:o.fz,R,n,t:now};K.sig=NaN;did=1}
    let sig=N;for(let i=0;i<N;i++){const p=4*i;sig+=(i+1)*(P[p]*1.31+P[p+1]*2.17+P[p+2]*3.11+P[p+3]*5.3)}
    if(sig!==K.sig){K.sig=sig;K.pass.uniforms.lampP.value=P;K.pass.uniforms.lampN.value=N;try{r.setRenderTarget(K.pol);r.render(K.scene,K.pcam)}finally{r.setRenderTarget(null);r.info.render.frame++}did|=2}
    U.lampMap.value=K.pol.texture;return did||4}
  static stopKit(){const T=THREE,S=WORLD3D.light.stop,L=WORLD3D.light.lamps.n,f=v=>v.toFixed(3),cam=new T.OrthographicCamera(-1,1,1,-1,.1,S.high*2);cam.up.set(0,0,-1);cam.layers.set(S.layer);
    // (a px of the map: its height in two bytes, and whether it is solid (a building, a wall, a tree: not the land); cut: of a
    //  tree (a unit high, stood by its instance) only what stands within cut px of its foot, as tall as the whole tree)
    const pack='float v=floor(clamp(H,0.,4095.)*16.),h=floor(v/256.);gl_FragColor=vec4(h/255.,(v-h*256.)/255.,',mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{solid:{value:1},cut:{value:0}},
      vertexShader:'uniform float cut;varying float vY,vCut;void main(){vec4 w=vec4(position,1.);\n#ifdef USE_INSTANCING\nw=instanceMatrix*w;\n#endif\nw=modelMatrix*w;vY=w.y;vCut=0.;\n#ifdef USE_INSTANCING\n'+
        'if(cut>0.){vCut=w.y-(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).y;vY=(modelMatrix*instanceMatrix*vec4(0.,1.,0.,1.)).y;}\n#endif\ngl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader:'uniform float solid,cut;varying float vY,vCut;void main(){if(cut>0.&&vCut>cut)discard;float H=vY;'+pack+'solid,1.);}'}),
      // (a gateway: its opening's top where the height goes, half solid, and how far over it its gatehouse stands (64 px at most))
      hmat=new T.ShaderMaterial({depthTest:false,depthWrite:false,side:T.DoubleSide,vertexShader:'attribute vec2 tops;varying vec2 vT;void main(){vT=tops;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',
        fragmentShader:'varying vec2 vT;void main(){float H=vT.x;'+pack+'.5,clamp((vT.y-vT.x)/64.,0.,1.));}'}),
      hscene=new T.Scene(),hmesh=new T.Mesh(new T.BufferGeometry(),hmat),
      roof=new T.WebGLRenderTarget(4,4,{minFilter:T.NearestFilter,magFilter:T.NearestFilter}),pol=new T.WebGLRenderTarget(S.bins,L,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false});pol.texture.wrapS=T.RepeatWrapping;
    const pass=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{lampP:{value:[]},lampN:{value:0},roof:{value:roof.texture},roofR:{value:new T.Vector4(0,0,1,1)},roofN:{value:4}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:'#define LAMPS '+L+'\n#define STEPS '+S.steps+'\nuniform vec4 lampP[LAMPS];uniform int lampN;uniform sampler2D roof;uniform vec4 roofR;uniform float roofN;\n'+
        'vec3 high(vec2 p){vec2 u=(p-roofR.xy)/roofR.zw;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec3(0.);vec4 c=texture2D(roof,vec2(u.x,1.-u.y));return vec3((c.r*65280.+c.g*255.)/16.,c.b,c.a);}\n'+
        // (does a px stop a lamp y high, top its top: a building where it is taller; a gateway one over its arch and under its gatehouse's top)
        'bool wall(vec3 c,float y,float top){return c.y>.75?c.x>top:c.y>.25&&y>c.x&&c.x+c.z*64.>top;}\n'+
        // (the land's height at a point, between the map's px; a px that is not land taken as d)
        'float lh(vec2 u,float d){vec4 c=texture2D(roof,vec2(u.x,1.-u.y));return c.b>.25?d:(c.r*65280.+c.g*255.)/16.;}\n'+
        'float land(vec2 p,float d){vec2 t=(p-roofR.xy)/roofR.zw*roofN-.5,b=floor(t),f=t-b;b=(b+.5)/roofN;float o=1./roofN;return mix(mix(lh(b,d),lh(b+vec2(o,0.),d),f.x),mix(lh(b+vec2(0.,o),d),lh(b+vec2(o,o),d),f.x),f.y);}\n'+
        'void main(){int row=int(gl_FragCoord.y);vec4 P=vec4(0.,0.,0.,1.);bool lit=false;for(int i=0;i<LAMPS;i++)if(i==row&&i<lampN){P=lampP[i];lit=true;}if(!lit){gl_FragColor=vec4(1.);return;}'+
        'float a=gl_FragCoord.x/'+f(S.bins)+'*4.-1.,q=a<=1.?a:2.-a,top=P.y+'+f(S.over)+',st=P.w/float(STEPS),got=1.,hz=-1e4;vec2 dir=normalize(vec2((a<=1.?1.:-1.)*(1.-abs(q)),q));bool free=!wall(high(P.xz),P.y,top);'+
        'for(int k=0;k<STEPS;k++){float s=(float(k)+.5)*st;vec3 c=high(P.xz+dir*s);if(wall(c,P.y,top)){if(!free)continue;float lo=max(0.,s-st),hi=s;'+
        'for(int j=0;j<4;j++){float m=(lo+hi)*.5;if(wall(high(P.xz+dir*m),P.y,top))hi=m;else lo=m;}got=hi/P.w;break;}'+
        // (the land: under the lamp's line of sight over the highest it has stood, hz its slope)
        'free=true;if(c.y<.25){float h=land(P.xz+dir*s,c.x),e=(h-P.y)/s;if(e>hz)hz=e;else if(hz>0.&&h<P.y+hz*s-'+f(S.under)+'){got=max(0.,s-st)/P.w;break;}}}gl_FragColor=vec4(got,got,got,1.);}'}),
      scene=new T.Scene(),quad=new T.Mesh(new T.PlaneGeometry(2,2),pass);quad.frustumCulled=false;scene.add(quad);hmesh.frustumCulled=false;hscene.add(hmesh);
    return{cam,mat,hscene,hmesh,roof,pol,pass,scene,pcam:new T.OrthographicCamera(-1,1,1,-1,0,1),kept:null,sig:NaN}}
  // (the kit's holes made: a box each, lying flat at its height, WORLD3D.light.stop.hole px past its sides; its opening's top and
  //  its gatehouse's with it (none told: open at every height))
  static holesIn(K,H){const T=THREE,e=WORLD3D.light.stop.hole,a=new Float32Array(H.length*18),t=new Float32Array(H.length*12),g=new T.BufferGeometry();
    H.forEach(([x,z,w,d,y,open=y+1e4,house=open],i)=>{const x0=x-e,x1=x+w+e,z0=z-e,z1=z+d+e;a.set([x0,y,z0,x1,y,z0,x0,y,z1,x1,y,z0,x1,y,z1,x0,y,z1],i*18);for(let k=0;k<6;k++)t.set([open,house],i*12+k*2)});
    g.setAttribute('position',new T.BufferAttribute(a,3));g.setAttribute('tops',new T.BufferAttribute(t,2));K.hmesh.geometry.dispose();K.hmesh.geometry=g}
  // (the map's point under a point of the screen (canvas game px): the camera's ray onto the ground)
  // (what the camera sees (WORLD3D.seen): the screen's corners on the ground laid flat and laid hi game px up (a thing that tall, or
  //  ground lifted that high, south of the view shows in it), each as its foot's row and as drawn (up by hi); their box in game px,
  //  grown by pad, its corner snapped to snap px and its size the next whole snap over what that needs: one size wherever the view
  //  stands, so no sheet laid over it is made again another size as you walk (the owner, 2026-12-19: "Can you make movement
  //  smooth and not look lagging?": snapped at both ends it was one of two sizes a side, a snap apart, by where the view stood:
  //  the flat sheet's picture made anew 10 times and the veil's two 26 times in 30 s of walking). null: no ground under the screen)
  //  (rows false: the ground itself under them, not as drawn: the land to have made, world3d.js frame)
  seen(hi,rows=true){const T=THREE,S=WORLD3D.seen,r=this.ray||(this.ray=new T.Raycaster()),q=new T.Vector3(),pl=new T.Plane(new T.Vector3(0,1,0),0),c=new T.Vector2();let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    for(const h of [0,hi]){pl.constant=-h;for(const u of [-1,1])for(const v of [-1,1]){c.set(u,v);r.setFromCamera(c,this.cam);if(!r.ray.intersectPlane(pl,q))continue;
      x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);y0=Math.min(y0,q.z-(rows?h:0));y1=Math.max(y1,q.z)}}
    if(!(x1>x0&&y1>y0))return null;const s=S.snap,f=v=>Math.floor(v/s)*s,n=v=>(Math.ceil((v+2*S.pad)/s-1e-6)+1)*s;return{x:f(x0-S.pad),y:f(y0-S.pad),w:n(x1-x0),h:n(y1-y0)}}
  // (the point of the 2D map under a point of the screen (canvas game px): the camera's ray onto the land (its chunks), else onto level
  //  ground. Travel uses the ground row before its height is drawn.)
  at(p){const T=THREE,r=new T.Raycaster();r.setFromCamera(new T.Vector2(2*p.x/VW-1,1-2*p.y/VH),this.cam);
    const hit=r.intersectObjects(this.scene.children.filter(o=>o.userData.ground&&o.visible),false)[0],o=hit?hit.point:r.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());
    return o?{x:o.x,y:o.z}:{x:MapCam.mid.x,y:MapCam.mid.y}}
  // (a scene drawn. three r160 counts its frame between listing what it will draw and drawing the shadows, so what the shadow pass
  //  drew is taken, at the next frame's listing, as already brought up to date that frame: with the shadows kept (no pass that
  //  frame) a tree batch made again was drawn without its new buffers, and stayed unseen. The count moved on after each frame)
  draw(scene,cam){this.r.render(scene,cam);this.r.info.render.frame++}
  render(){this.draw(this.scene,this.cam)}
}

/* The view's pace: the time between frames, smoothed (a gap over a quarter second, a pause, not counted); kept over budget for a
   while, a step down WORLD3D.pace's ladder (lv); kept even for a while, a step back up (rise). get(k): that setting at the step it is on */
class Pace3D{
  constructor(){this.ms=0;this.t=0;this.over=0;this.lv=0;this.t0=0;this.last=null;this.calm=0;this.wait=WORLD3D.pace.rise.calm;this.up=0;this.was=0}
  // (the ms a frame it aims at: WORLD3D.pace's budget at the rate asked, at's on Adaptive)
  budget(){const P=WORLD3D.pace;return P.budget*P.at/(RENDER.hold?P.at:RENDER.fps||P.at)}
  // (the ms a frame it may take: the budget; a step up on trial, no more than worse of what it took before)
  limit(now){const R=WORLD3D.pace.rise,b=this.budget();return this.up&&now-this.up<R.prove?Math.min(b,this.was*R.worse):b}
  // (a frame drawn: true when it took a step, down or up)
  tick(now,where){const d=now-this.t,P=WORLD3D.pace,R=P.rise;this.t=now;
    if(!this.t0||d>P.away){this.t0=now;this.ms=this.over=this.calm=0;return false}
    if(d<=0||d>250||now-this.t0<P.grace)return false;this.ms=this.ms?this.ms*.9+d*.1:d;
    if(this.ms>this.limit(now)){this.calm=0;return this.lv<P.steps.length&&(this.over+=d)>=P.hold&&this.step(now,where,1)}
    this.over=0;if(this.ms>this.budget()*R.room){this.calm=0;return false}
    return R.on&&this.lv>0&&(this.calm+=d)>=this.wait&&this.step(now,where,-1)}
  step(now,where,by){const R=WORLD3D.pace.rise;this.last={at:now,ms:Math.round(this.ms),where,up:by<0};
    if(by>0){this.wait=this.up&&now-this.up<R.prove?Math.min(R.most,this.wait*R.grow):R.calm;this.up=0;this.ms=0}else{this.up=now;this.was=this.ms}
    this.lv+=by;this.over=this.calm=0;return true}
  // (the ms of calm frames still to go before its next step up; null on its first step, or with none to take)
  due(){return this.lv>0&&WORLD3D.pace.rise.on?Math.max(0,this.wait-this.calm):null}
  get(k){const P=WORLD3D.pace;let v=P.base[k];for(let i=0;i<this.lv;i++)if(k in P.steps[i])v=P.steps[i][k];return v}
}
