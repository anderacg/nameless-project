'use strict';
damageTypesInit();// (every troop kind its damage type and armour: matchups.js)
/* ---------- loop ---------- */
let last=performance.now(),hudCards=false;
// (about Time.fps() frames a second at most (RENDER.fps, or the 30 it holds: core/time.js): a frame sooner than .65 of its interval after the last is skipped, so a 120 Hz screen
// draws every other one (60), a 90 Hz one each (its frames come late enough); 30: a 60 Hz screen every other one. The setting
// Frame rate, ui.js)
// (an error in a step or a frame never stops the game: the loop goes on, the error still raised a moment later for the tests and
// the console, each one once a second at most (the owner, 2026-11-12: "games freeze after the new battle": one throw in a battle's
// drawing ended the loop, and the game stood still))
// Each one is also told on the screen the first time (its message and where, file:line), so a phone with no console can tell of it
// (the owner, 2026-11-15: a phone's map lost its fog, people and night in the rain); the last LOOP_KEEP kept for the developer
// console's "errors"
const LOOP_ERR=new Map(),LOOP_SEEN=[],LOOP_KEEP=20;
// (in the site's joined file (scripts/build-web.py --bundle) each file is a line or two: the column on it too)
function loopWhere(e){const L=String(e&&e.stack||'').split('\n').find(l=>/\.js:\d+/.test(l))||'',m=L.match(/([^\/\s(@]+\.js):(\d+)(?::(\d+))?/);return m?m[1]+':'+m[2]+(self.ASHMARK_BUNDLE&&m[3]?':'+m[3]:''):''}
function loopError(e){const k=String(e&&e.message||e),t=performance.now();
  if(!LOOP_SEEN.some(x=>x.k===k)){const w=loopWhere(e);LOOP_SEEN.push({k,w,day:typeof G!=='undefined'?G.day:0,mode:typeof G!=='undefined'?G.mode:''});if(LOOP_SEEN.length>LOOP_KEEP)LOOP_SEEN.shift();try{toast('Something went wrong: '+k+(w?' ('+w+')':''),'bad')}catch(_){}}
  if(t-(LOOP_ERR.get(k)||-1e9)<1000)return;LOOP_ERR.set(k,t);setTimeout(()=>{throw e})}
// Terrain stays alive whenever the world is the visible scene, including combat and its pause menu.
function worldPaintActive(){return !!(WM&&(G.mode==='world'||G.mode==='battle'&&B?.world||G.mode==='esc'&&(G.esc?.mode==='world'||G.esc?.mode==='battle'&&B?.world)))}
// Missing terrain gets first use of a new frame's budget; expensive drawing cannot starve it indefinitely (the land missing on the
// screen alone, of the painter's one allowance a frame: WorldArt.prepare, allow).
function paintPriority(){if(!worldPaintActive())return;WorldArt.keepLive();
  const ms=Math.min(FRAME_TIME.task,FrameBudget.left());if(ms>0)FrameBudget.task('missing terrain',t=>WorldArt.prepare(t),ms)}
// Refinements and other speculative warming share the deadline after the visible frame (a task that gets no frame still runs now
// and then: FRAME_TIME starve).
// (the figures' pictures taken of their models, on the map and in a fight off it: gfx/spritebake.js, a few ms of every frame that has any to take)
function paintIdle(now){try{SpriteBake.idle()}catch(e){loopError(e)}
  if(WM&&G.mode!=='loading')try{Letgo.step(now);LastRun.step(now)}catch(e){loopError(e)}
  if(worldPaintActive())try{
  WorldArt.keepLive();Quality.watch(now);
  FrameBudget.run(now,Time.fps(),[['terrain paint',ms=>WorldArt.idle(ms)],['march sprites',ms=>marchWarm(ms)],['walls',ms=>TownWall.warm(ms)],['buildings',ms=>lotWarm(ms)],['country',ms=>FarView.idle(ms)],['route warmup',ms=>wayWarm(ms)]]);
}catch(e){loopError(e)}}

function stepSimulation(dt){
  if(Dice.el)return true;
  const mode=G.mode;
  // (dt: game seconds, a battle's as they are, the map's by its own calendar: core/time.js Time.map)
  if(G.mode==='battle'&&B){updateBattle(heroBeat(dt));openFightWorld(Time.map(dt))}
  else openFightOver();
  if(G.mode==='world'&&!Conversation.pauses())updateWorld(Time.map(dt));// (a talk open: the world waits, story/conversation.js)
  return G.mode===mode;
}
// A hidden tab resumes from now, without replaying time spent in the background.
addEventListener('visibilitychange',()=>{last=performance.now();FrameTime.reset();Time.reset()});

function loop(now){
  Time.tick(now);if(now-last<650/Time.fps()){requestAnimationFrame(loop);return}
  // (the frame's time evened to the screen's beats: core/time.js)
  const most=FrameTime.most(G.mode==='battle'&&!!B),gap=Math.max(0,now-last),dt=Time.even(Math.min(most,gap/1000));last=now;
  const frameStart=performance.now();FrameBudget.begin(frameStart,Time.fps(),gap,Time.beat);
  fastWatch();// (Travel fast: back to 1x when anything calls for you: world.js)
  const t0=FRAMEPROF.on?performance.now():0;// (the frame timings: ui/frameprof.js)
  try{paintPriority()}catch(e){loopError(e)}
  // (the map one step a frame, what a stall leaves over made up in the frames after: core/frametime.js FRAME_TIME.steps)
  if(!DevConsole.opened)try{FrameTime.advance(dt,stepSimulation,most,FrameTime.step(G.mode==='world',G.speed),FrameTime.steps(G.mode==='world'))}catch(e){FrameTime.reset();loopError(e)}else FrameTime.reset();
  // (the HUD on its own clock, in real time, never the simulation's: in a battle the ability buttons every tick, the orders, unit
  // cards, details and top bar every other one (setOrderUI redraws the abilities too: battlehud.js bhudTop))
  // (one HUD that throws never stops the game: the loop goes on, the error still raised a moment later for the tests and the console;
  // the owner, 2026-11-01: a skill bar written over froze the game mid-battle)
  // (none while loading, between its slices: the world half made, a HUD's look made the map's art plan from it and kept it (supply.js
  // waterEdge: WorldArt.ensure), a new game in steps painted otherwise than at once; loading.js runSteps refreshes it at its end)
  G.hudT+=dt;if(G.hudT>.25&&WM&&G.mode!=='loading'){G.hudT=0;try{updateHUD();Delve.hud();if(G.mode==='battle'){updateSkillBar();if(B&&(hudCards=!hudCards))setOrderUI();else bhudAbilities()}}catch(e){setTimeout(()=>{throw e})}}
  audioWatch();// (the music follows the scene; a town, a meeting, a new day, a battle's start are heard: music.js)
  // (the main menu draws its own scene, never the world: ui/mainmenu.js; anything else, the game's frame)
  const t1=FRAMEPROF.on?performance.now():0;try{MainMenu.frame(now);if(G.mode!=='title'&&!Knack.frame(now)){frame();Knack.over()}}catch(e){loopError(e);ctx.setTransform(1,0,0,1,0,0)}
  const work=performance.now()-frameStart;Time.work(work);FrameBudget.worked(work);// (the steady rate's watch and the frame's budget: the simulation and the drawing, none of the spare time's work)
  const t2=FRAMEPROF.on?performance.now():0;paintIdle(frameStart);
  if(FRAMEPROF.on)FrameProf.frame(t1-t0,t2-t1,performance.now()-t2);
  FrameBudget.end();requestAnimationFrame(loop);
}
// the page opens on the main menu (ui/mainmenu.js) with no world: a new campaign or a load makes one (session.js begin, save.js
// loadGame). The tests and the wiki make the classic world at load (worldmap.js): laid out here as it first stands (session.js worldFirst)
/* a game file that did not load or stopped as it loaded (Ashmark.html's first script: LOAD_FAULTS; the owner, 2026-12-21: on a phone
   "Cannot access 'EncounterSites' before initialization", a file before it lost): one lost (and those after it that broke for it), the page
   loaded again by itself, once in ten minutes at most (the owner, 2026-12-22: "My game auto refresh": once a minute, timed from the
   reload, a phone's load longer than a minute reloaded it again and again); else, or one that stopped alone, the error view, its files
   named, and Reload */
function loadFaults(){self.LOAD_DONE=true;const F=self.LOAD_FAULTS||[];if(!F.length)return;let t=0;try{t=+sessionStorage.getItem('ashmarkReload')||0}catch(_){}
  if(F.some(f=>f.k==='load')&&Date.now()-t>600000&&!/[?&]test=/.test(location.search)){try{sessionStorage.setItem('ashmarkReload',Date.now())}catch(_){}location.reload();return}
  const e=new Error(F.map(f=>f.k==='load'?'A game file did not load: '+f.file+'. Check the connection and reload.':f.msg+' ('+f.file+':'+f.line+')').join('\n'));
  if(typeof loadingFail==='function')loadingFail(e,['Reload',()=>location.reload()]);else alert(e.message)}
MainMenu.init();
if(WM)worldFirst();showTitle();if(WM)updateHUD(true);
requestAnimationFrame(loop);
DevConsole.init();
loadFaults();

// Ashmark.html?test=<suite> runs a headless test suite from tests/ (see tests/run-tests.sh); visual/<scene> sets up a screenshot
if(/^(visual\/)?\w+$/.test(new URLSearchParams(location.search).get('test')||'')){const s=document.createElement('script');s.src='tests/harness.js';document.body.appendChild(s)}
