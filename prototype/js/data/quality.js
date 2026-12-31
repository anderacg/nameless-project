'use strict';
/* graphics quality (the owner, 2026-11-18: "Can we optimize the game performance on mobile?", then "go ahead with 1-3"): what each
   level draws, chosen in Settings → Graphics (PREFS gfx, ui.js; applied by gfx/quality.js). A level's number left out is the game's
   own (High leaves them all out: the game as it always was). The trees and the grass are the same at every level, the land drawn as
   fine, every clump (the owner, 2026-11-18: "can you remove the settings for trees and grasses, right now it
   seems weird"): no level sets fine or grass, kept here for a test's or a dev's use.
   Graphics quality is a preset (the owner, 2026-12-17: "Quality should be a preset for other settings"): presets, what each one sets
   of the settings beside it (PREFS res, fps, res3d, shadows3d, men3d, rays3d, detail, bfx: ui.js), each of them seen and changed there; one changed
   by hand and the quality reads Custom. High's frame rate is Adaptive ('auto': 60, an even 30 held while it cannot be; core/time.js). Low turns the 3D view's shadows off (the owner, 2026-12-17: "Make Low turn shadows off"). levels: what Effects detail (PREFS detail) draws; no longer the frame rate, the screen's density
   or the battle effects' kind (each was the lower of the level's and its own setting's, which nobody could see).
     fine: the scene's fine px a game px at most (render.js resAt: 1 the map at its game px, so no fine grass, no fine buildings and a
       quarter of the painting);
     grass: the share of the grass clumps drawn (worldterrain.js terrainEnts, by each clump's place: the same ones always);
     fxCap: the fighters' state particles at
       once (vfx.js fxp); vfx: the blows' particles at once (VFX.max);
     ambient: ambient life's numbers (AMBIENT.density); mist: its cells' px and the ms its misty picture is kept (MIST.res,
       WFOG.mistEvery); mini: the ms between the minimap's faces and between its land picture's looks (MINIMAP.world, refresh).
   auto: what Auto picks: on a phone (a coarse pointer, the screen's short side under short px) phone, else desk; on the phone the
   first frames on the map timed (frames of them, once after ms of play) and, their median work over slow ms, stepped down to weak,
   the phone remembered as weak (its own key, ashmark.gfxweak). The tests' pages always High, unless a test asks (Quality.testAuto) */
const QUALITY={
  levels:{
    low:{fxCap:80,vfx:250,ambient:.4,mist:[16,240],mini:[600,4000]},
    medium:{fxCap:160,vfx:450,ambient:.7,mist:[12,120],mini:[300,2000]},
    high:{}},
  // (High and Medium set what those levels gave before: Balanced, 60 or 30 frames, the 3D view at full px; Low the screen at 1.5
  //  and the battle effects light as before, the 3D view at half its px and without its shadows)
  presets:{
    low:{res:'fast',fps:30,res3d:'half',shadows3d:false,men3d:'static',rays3d:false,detail:'low',bfx:'light'},
    medium:{res:'bal',fps:30,res3d:'full',shadows3d:true,men3d:'long',rays3d:true,detail:'medium',bfx:'full'},
    high:{res:'bal',fps:'auto',res3d:'full',shadows3d:true,men3d:'long',rays3d:true,detail:'high',bfx:'full'}},
  auto:{phone:'medium',weak:'low',desk:'high',short:900,frames:90,after:3000,slow:30},
  names:{auto:'Auto',low:'Low',medium:'Medium',high:'High',custom:'Custom'}};
