'use strict';
/* ---------- core: DOM handles, canvas, constants and tiny helpers ---------- */
const $=s=>document.querySelector(s);
const htmlText=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TILE=16,DAY=12,SAVE='ashmark.save.v2';
// (the build's stamp, shown small at the title's foot (ui/mainmenu.js): its day and a count, moved on by whoever commits, so the
//  owner can tell which version a site is serving (2026-11-29: fixes were looked for on a site still serving the day before's))
const BUILD='2026-12-17.1';
// (its code, shown after it: the page's version tags as one (the owner, 2026-12-17: "add version tags"; scripts/stamp-web.py stamps
//  each script and stylesheet link with its file's own, ?v=…). It changes with any of them, so the foot tells two builds apart
//  even where nobody moved BUILD on; '' on a page whose links carry no tags. The site's joined files (scripts/build-web.py --bundle)
//  carry theirs in their names, js/ashmark-<code>.js)
function buildCode(){let h=0;for(const e of document.querySelectorAll('script[src*="?v="],link[href*="?v="],script[src*="/ashmark-"]')){const u=e.getAttribute('src')||e.getAttribute('href');
  for(const c of u.includes('?v=')?u.split('?v=')[1]:u)h=Math.imul(h^c.charCodeAt(0),16777619)}return h?(h>>>0).toString(16).padStart(8,'0').slice(0,6):''}
// the world's size in tiles: the map that is in's (useWorld, world/worldmap.js); the classic map's till then
let MW=224,MH=160;
// the view: the game's pixels across and down (VW x VH). The game fills the window: each game pixel a whole number of device
// pixels (VIEW.h or more of them down, VIEW.w or more across on a narrow phone), so a bigger window sees more of the map
const VIEW={h:320,w:400};
let VW=576,VH=360,HUD_PX=.5;// (HUD_PX: game pixels to one CSS pixel)
// VS: the world map's canvas pixels to a game pixel (the screen's own: its backing store VW*VS x VH*VS, every game pixel VS x VS
// device pixels), so the world glides a device pixel at a time (render.js drawWorld); CVS: the canvas's now (VS on the map, a
// battle's bview().k (1 unless drawn sharp), 1 in a scene or a town, drawn in game pixels as before)
let VS=1,CVS=1;
/* the density drawn at (the owner, 2026-10-29: "it lags on mobile"): the screen's own (devicePixelRatio), at most cap (the setting
   Resolution, ui.js: Full none, Balanced 2, Fast 1.5). The game's art is whole pixels, so a canvas of fewer pixels shown at the
   window's size (pixelated, style.css) looks the same, its text a little coarser, and draws in a fraction of the time on a phone
   (at 3, Balanced fills 4/9 of the pixels, Fast 1/4) */
// gpu: the screen's canvas left to the GPU (no willReadFrequently; Ashmark.html?gpu=1, or Settings → Advanced → GPU canvas, read as the page loads), and with it every canvas drawn each frame
// (sprites.js mkg: the scene, its overlay, the grass, the mist, the depth's masks). Off by default: measured headless on a
// desktop GPU (doc/WORLD_DESIGN.md §3.5, "The frame's cost"), a GPU screen fed by the software canvases the frame is built in was
// no faster, and every layer moved to the GPU was slower; for trying on a phone. sharpBattle: a battle fought apart drawn at the
// screen's own pixels (bview, below); off, today's canvas of BVW x BVH stretched to the window
const RENDER={cap:2,fps:60,hold:true,fine:Infinity,gpu:/[?&]gpu=1/.test(location.search)||(()=>{try{return localStorage.getItem('ashmark.gpu')==='1'}catch(e){return false}})(),sharpBattle:true};// (fine: the scene's fine px a game px at most, the graphics level's: gfx/quality.js, render.js resAt)
const dprOf=()=>Math.min(window.devicePixelRatio||1,RENDER.cap);
// ctx: the context drawn into; the world map's ground and buildings go into a canvas of game pixels first (render.js drawWorld)
const cv=$('#game');let ctx=cv.getContext('2d',{willReadFrequently:!RENDER.gpu});const ctx0=ctx;
cv.width=VW;cv.height=VH;ctx.imageSmoothingEnabled=false;
// the battlefield: BW x BH, set as a battle starts by its size (setup.js FIELD_SIZES); with sizes off (the older test suites) today's
// field, FIELD_H high and as wide as the screen's shape asks (FIELD_W). In a battle the canvas's view is BVW x BVH (FIELD_H field px
// down at zoom 1, the screen's shape; its pixels: bview) in the same space on screen; the camera fits the whole field in it
// (camera.js camFit), and its HUD is drawn at the screen's scale
const FIELD_H=600,FIELD_W={min:960,max:1300};
let BW=960,BH=FIELD_H,BVW=960,BVH=FIELD_H;
function setRes(w,h,k=1){CVS=k;if(cv.width===w&&cv.height===h)return;cv.width=w;cv.height=h;ctx0.imageSmoothingEnabled=false}
// (the test suites keep the old fixed view, 576 x 360, so their clicks and sums stay put; ?v= is a look at the real thing)
const FIXED_VIEW=/[?&]test=/.test(location.search)&&!/[?&]v=/.test(location.search);
/* a battle fought apart (not on the map, B.world), drawn sharp (the owner, 2026-11-01: "why separated battle screen seems not
   sharp like the world screen?"): its canvas the screen's own pixels as the map's (cw x ch: VW*VS x VH*VS at the map's own scale,
   so RENDER.cap rules it too), its view still FIELD_H px down in the screen's shape (w x h: what toCanvas, the camera and the HUD
   read), k device px each; the camera puts a field px on a whole number of them (camera.js camZooms). Off (RENDER.sharpBattle),
   in the tests' fixed view or on the map: today's BVW x BVH, the browser stretching it */
function bview(){const Z=MAPZOOM;if(!RENDER.sharpBattle||FIXED_VIEW||typeof B!=='undefined'&&B?.world)return{w:BVW,h:BVH,k:1,cw:BVW,ch:BVH,sharp:false};
  const cw=Z.vw*Z.s0,ch=Z.vh*Z.s0,k=ch/BVH;return{w:cw/k,h:BVH,k,cw,ch,sharp:true}}
/* Map art stays on whole device pixels. z: saved scale (0 Auto); lo/hi: zoom limits. A window's map is at the world lab's scale
   (labScale: closer on a phone-narrow one), never farther, closer at most WORLD_VIEW.in times (2026-11-15, 7c4f44e); the tests'
   fixed view keeps the window's scale, its range by the window (PHONE_IN/PHONE_IN_H on a phone). HUD scale stays s0.
   Farther out (the owner, 2026-12-10: the strategic zoom, doc/STRATEGIC_ZOOM_DESIGN.md): near is the street's far end (where the map
   opens: the lab's scale; the fixed view's, the window's), far the farthest the land's own painter is asked for (the view's game px
   within STRATEGIC_ZOOM.area; the fixed view's, lo); out the scale drawn past near, the map's camera's (world/worldcamera.js), never
   stored. */
const MAPZOOM={z:0,out:0,map:false,on:false,s0:1,auto:1,lo:1,hi:1,near:1,far:1,vw:576,vh:360,IN:320,IN_H:180,OUT:1.7e6,PINCH:1.25,WHEEL:140,SMALL:540,PHONE_IN:240,PHONE_IN_H:120,wt:0,k(){return this.on?this.s0/VS:1},phone(w,h){return !FIXED_VIEW&&Math.min(w,h)<=this.SMALL}};
// the map's scale a window aw CSS px wide at dpr: CSS px a fine px (data/world.js WORLD_VIEW zoom, phoneZoom below phone px), a whole
// number of fine px a game px
const labScale=(aw,dpr)=>{const V=WORLD_VIEW;return V.fine*Math.max(1,Math.round((aw<V.phone?V.phoneZoom:V.zoom)*dpr))};
// the screen is the window; the canvas fills it at a whole-number scale (a game pixel's last part may run past the edge)
function fitScreen(){
  const scr=cv.parentElement,dpr=dprOf(),aw=innerWidth,ah=innerHeight,Z=MAPZOOM,phone=Z.phone(aw,ah);
  const s0=FIXED_VIEW?Math.max(1,Math.floor(Math.min(aw*dpr/576,ah*dpr/360))):Math.max(1,Math.floor(Math.min(ah*dpr/VIEW.h,aw*dpr/VIEW.w)));
  // (the screen in device pixels: the window, or the tests' fixed view at its scale; the view at a scale s: dw/s x dh/s)
  const dw=FIXED_VIEW?576*s0:aw*dpr,dh=FIXED_VIEW?360*s0:ah*dpr,fit=s=>Math.ceil(dw/s)*Math.ceil(dh/s)<=Z.OUT&&Math.ceil(dw/s)<=MW*TILE&&Math.ceil(dh/s)<=MH*TILE;
  Z.s0=s0;Z.vw=Math.ceil(dw/s0);Z.vh=Math.ceil(dh/s0);Z.hi=Math.max(s0,Math.floor(Math.min(dw/(phone?Z.PHONE_IN:Z.IN),dh/(phone?Z.PHONE_IN_H:Z.IN_H))));Z.lo=s0;while(Z.lo>1&&fit(Z.lo-1))Z.lo--;
  // (the map at the world lab's scale (data/world.js WORLD_VIEW: CSS px a fine px, a whole number of fine px a game px, so the scale is
  //  even): where it starts and the farthest it goes; closer at most WORLD_VIEW.in times. The tests' fixed view as it was)
  if(!FIXED_VIEW&&typeof WORLD_VIEW!=='undefined'){const lab=labScale(aw,dpr);Z.lo=lab;Z.auto=lab;Z.hi=lab*WORLD_VIEW.in}else Z.auto=s0;
  // (the street's far end, and the farthest the land's own painter goes: a step of the finer art at a time while the view holds no
  //  more game px than STRATEGIC_ZOOM.area allows this kind of screen)
  Z.near=FIXED_VIEW?Z.auto:Z.lo;Z.far=Z.lo;
  if(!FIXED_VIEW&&typeof STRATEGIC_ZOOM!=='undefined'&&STRATEGIC_ZOOM.on){const f=WORLD_VIEW.fine,cap=STRATEGIC_ZOOM.area[phone?'phone':'desk'];while(Z.far-f>=f&&Math.ceil(dw/(Z.far-f))*Math.ceil(dh/(Z.far-f))<=cap&&fit(Z.far-f))Z.far-=f}
  if(Z.out&&!(Z.out>=Z.far&&Z.out<Z.near))Z.out=0;
  const s=Z.map?Z.out||Math.max(Z.lo,Math.min(Z.hi,Z.z||Z.auto)):s0;Z.on=s!==s0;
  VW=Math.ceil(dw/s);VH=Math.ceil(dh/s);BVH=FIELD_H;BVW=Math.round(FIELD_H*Z.vw/Z.vh);
  const w=VW*s/dpr,h=VH*s/dpr;HUD_PX=dpr/s0;VS=s;cv.style.width=w+'px';cv.style.height=h+'px';
  if(FIXED_VIEW){scr.style.width=w+'px';scr.style.height=h+'px'}else{scr.style.width=aw+'px';scr.style.height=ah+'px'}
  if(typeof B!=='undefined'&&B?.world){BVW=VW;BVH=VH}
  if(typeof B!=='undefined'&&B&&B.cam&&typeof camResize==='function')camResize();
  if(typeof zoomUI==='function')zoomUI();
}
// (a phone's zoom on the scales the world's finer art fits, whole: even ones while WORLD_VIEW.fine is 2 (render.js sceneRes), a step
// two at a time; never below lo)
function fineZ(s,lo){const f=typeof WORLD_VIEW!=='undefined'?WORLD_VIEW.fine:1;return f>1&&s>=2*f&&s%f&&s-s%f>=lo?s-s%f:s}
// a step of the map's zoom (d: 1 in, -1 out): the map's camera's (world/worldcamera.js WorldCamera#step), under its older name
function mapZoom(d){return MapCam.step(d)}
addEventListener('resize',fitScreen);fitScreen();
const ov=$('#ov'),panel=$('#panel'),bbar=$('#bbar');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rint=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
// Shared numeric helpers: available to simulation, rendering and the wiki without a renderer dependency.
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
const seeded=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
const angGap=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
// time (doc/TIME_SPEED_DESIGN.md): a game second is a real second at 1x, in every mode (core/time.js); how fast anything goes is one
// table's (data/speed.js SPEED). What is left here is the map's own reckoning, in calendar time: a day (DAY clock units) is
// DAY_SECONDS of the map's seconds, the first half daylight, then dusk, night and dawn (NIGHT_AT on; the owner, 2026-10-19:
// 50/50); WORLD_PACE of the map's timing units (the d every system on the map is handed) to one of its seconds, so every timer
// counted in them lasts the same share of a day. How many of the map's seconds a game second holds follows from the march's
// speed on screen (core/speed.js Speed.mapRate, Time.map), so a day's march covers the same ground at any speed.
// (They were tunables of the speed on screen, one layer a request: WORLD_PACE, WORLD_TEMPO, BATTLE_PACE, BATTLE_TEMPO; the battle's
//  calm is its own rules, data/units.js BATTLE_RHYTHM; your hero's quicker time out of his ranks SPEED.hero)
const DAY_SECONDS=293,NIGHT_AT=.5,WORLD_PACE=.4;
// the world's time controls (D23): 1x, 2x and 4x (keys 1-3), and Travel fast (key 4, the top bar's 8×), 8x till you change the
// speed (the owner, 2026-10-22: back on the bar)
const SPEEDS=[1,2,4],TRAVEL_FAST=8;
// the developer console's cheats (ui/developer.js): your band's map speed × speed (world.js bandPace); noNeeds: no hunger, thirst
// or stamina drain, nor their tolls on your hero (world/supply.js), no wages and no harsh land's toll (world.js bandWages, survive);
// noFog: the map drawn whole, no fog over it (render.js, fog.js VIEW_SEEN). Runtime only, never saved; off unless a test sets them
const CHEAT={speed:1,noNeeds:false,noFog:false};
// actions: every button names one (data-act="prefix-name"); each system claims its prefix once with onAct, so two systems can
// never answer the same button. Actions without a registered prefix fall through to act() in input.js (menu, encounters), and
// a town's own (tab, hire, buy …) on to townAct in ui/town.js.
const ACTS={};
function onAct(prefix,fn){if(!/^[a-z]+-$/.test(prefix))throw new Error('Action prefixes look like "name-": '+prefix);if(ACTS[prefix])throw new Error('Two systems claim the action prefix '+prefix);ACTS[prefix]=fn}
// run a registered action; false if no system owns its prefix
function routeAct(a,arg){const i=a.indexOf('-'),fn=i>0&&ACTS[a.slice(0,i+1)];if(!fn)return false;fn(a,arg);return true}
// a world goes in: each system that keeps per-tile arrays or caches of the map claims its reset once with onWorld, and useWorld
// (world/worldmap.js) runs them all, in the order they came, with the map. One claimed while a map is in runs at once for it.
const WORLD_HOOKS=[];
function onWorld(fn){WORLD_HOOKS.push(fn);if(typeof WM!=='undefined'&&WM)fn(WM)}
const cap1=w=>w[0].toUpperCase()+w.slice(1);
const an=w=>(/^[aeiou]/i.test(w)?'an ':'a ')+w;
