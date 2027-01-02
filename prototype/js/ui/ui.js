'use strict';
/* ---------- panels ---------- */
// (key: the window it is; the same one drawn again while shown changes in place (window.js morph), keeping what stays the same:
// the button under a finger, its focus, the scroll; none, or another window, drawn afresh, the first button in focus). Any window
// opened closes the map's action ring (ring.js)
function showPanel(html,key){if(typeof ActionRing==='function')ActionRing.close();if(typeof GearCompare!=='undefined'){GearCompare.hide();SlotMenu.close()}const same=key&&!ov.hidden&&panel.dataset.win===key;panel.classList.remove('wide','railed','paged','fmap','fmleg','wsp','slain','talkbox');panel.dataset.win=key||'';
  if(same){const t=document.createElement('div');t.innerHTML=html;morphKids(panel,t)}else panel.innerHTML=html;ov.hidden=false;G.modal=true;
  if(!same){const b=panel.querySelector('button:not([disabled]),.card');if(b)b.focus({preventScroll:true})}}
function hidePanel(){ov.hidden=true;G.modal=false;if(typeof GearCompare!=='undefined'){GearCompare.hide();GearCompare.close();SlotMenu.close()}}
/* every window's bottom bar: its navigation only; the game's choices stay in the window above it. back: [act, arg, label] on
   the left, when it was opened from another window; close: [act, arg, label, why disabled, noEsc] on the right, the way out,
   named for where it takes you. Esc presses Back, else the way out (escDismiss), unless going costs you something (noEsc) */
// (a part redrawn on a clock (the party card, the day, the battle's unit panel): written only when what it shows has changed, so the
// buttons under a finger are not replaced by the same ones a quarter of a second later and the tap lost)
function setHtml(el,h){if(el&&el._html!==h){el._html=h;el.innerHTML=h}}
/* ---------- the HUD's parts: where they stand and what they open ---------- */
// (laid out again (fn) whenever what a part is laid by changes size or comes into sight, not only on a HUD tick: a part measured
// while hidden stood 0 px tall (ui/inkhud.js, ui/questtrack.js QuickBar). watch: each of els watched once; none without ResizeObserver)
class Relayout{
  constructor(fn){this.ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(()=>fn()):null;this.els=new Set()}
  watch(...els){for(const e of els)if(e&&this.ro&&!this.els.has(e)){this.els.add(e);this.ro.observe(e)}return this}
}
// (shown: laid out, and some height to it)
const shownBox=e=>!!e&&e.getClientRects().length>0&&e.getBoundingClientRect().height>0;
// (e's box from host's top left, px)
function boxIn(e,host){const r=e.getBoundingClientRect(),h=host.getBoundingClientRect();return{left:r.left-h.left,top:r.top-h.top,right:r.right-h.left,bottom:r.bottom-h.top,width:r.width,height:r.height}}
/* a bar's drawers (the phone's map bar and battle bar, ui/input.js): each {button, panel} or {button, show(v)} (what it opens shown
   some other way: the party's details by a class on the screen); one open at a time, opening one shuts the rest, its button's
   aria-expanded kept. after: called once one opens or shuts by its button */
class Drawers{
  constructor(list,after){this.list=list;this.after=after||null;for(const d of list){d.show??=(v=>{d.panel.hidden=!v});d.button.addEventListener('click',()=>this.toggle(d))}}
  opened(d){return d.panel?!d.panel.hidden:d.button.getAttribute('aria-expanded')==='true'}
  set(d,v){d.show(v);d.button.setAttribute('aria-expanded',String(v))}
  toggle(d){const open=!this.opened(d);this.close();this.set(d,open);this.after?.()}
  // (all shut: whether any was open)
  close(){const was=this.list.some(d=>this.opened(d));for(const d of this.list)this.set(d,false);return was}
}
function nav(back,close){const b=(a,cls,k)=>'<button class="btn'+cls+'" type="button" data-nav="'+k+'" data-act="'+a[0]+'"'+(a[1]!=null?' data-arg="'+a[1]+'"':'')+(a[3]?' disabled title="'+a[3]+'"':'')+(a[4]?' data-noesc':'')+'>'+a[2]+'</button>';
  return '<div class="btns nav">'+(back?b(back,'','back'):'')+'<span class="grow"></span>'+(close?b(close,' primary','close'):'')+'</div>'}
/* windows anyone can open over the map or the streets: Help (H), your Quests (Q: ui/questwindow.js) and the Journal (J, L: ui/journal.js); closing goes back where you were */
function openOver(mode,html){if(G.modal&&G.mode!==mode||G.mode!=='world')return false;G.overBack=G.mode;G.mode=mode;hideTip();showPanel(html);return true}
function closeOver(){G.mode=G.overBack||'world';G.overBack=null;hidePanel()}
// the battle's keys (the Help's Battle rows): doc/UNIT_KITS_DESIGN.md §7b's (KITS.keys2), else step 1's (BATTLE_KEYS1)
const BATTLE_KEYS1=[['Click / drag','select a group (a soldier or the icon over it), or box several (your hero is a group too; everyone fights on their own)'],['Right-click ground','move the selection there, in formation (walking)'],['Right-click enemy','walk in and attack that enemy'],['Double right-click','the same at a run: on an enemy, a charge'],['H V','orders: hold (where they stand), charge (at a run; a run at an enemy is a charge)'],['Right-drag','lay out the line: where, how wide (and so how deep), facing which way; a left-click or Esc mid-drag calls it off'],['L / T','formations: L loose spacing, T cavalry wedge (bonus starts at 6 formed riders); L/T again: line'],['Wheel / + −','zoom the battle (toward the cursor); Home: everyone in the fight, or the whole field'],['Middle-drag / arrows','pan (in the 3D view Shift + middle-drag; a middle-drag, or , and . turn it); the same group number twice: look at it; the small map (top right): click to look there'],['Banners','over each group: its side’s pennant (yours blue, your allies’ green, the enemy’s red) with its kind’s mark and a health bar; round badges beside it when something is wrong (wavering, routing, shattered, flanked, outnumbered, charged, leader fallen, losing)'],['A','the AI commands the selected groups (an AI badge on their cards and banners; its paths violet); with none selected, your whole army; A again takes them back, and any order you give a group takes that group back'],['Z X C','the skill bar’s three slots: each selected unit uses its own skill in that slot (by its kind and rank: Brace flanks, Fire arrows, Spur, Rally, Scout ahead, Rapid shot); G: Brace flanks too'],['R S','commander powers (your hero, within the command radius): Rally the Line, Stand Fast!'],['Space (deploying)','begin the battle once your band is placed'],['W','withdraw: break off and run from the foe; all away, the battle ends as your retreat'],['Q F M B J','stances: pace (walk or run), discipline (hold ground or fight freely), shooting, the next of fire at will, hold fire, skirmish, melee (shooters), shield wall (shield infantry), mounted (riders step down, or up again)'],['Shift + right-click','add a waypoint; double right-click: at a run'],['Shift + K','keep formation on or off (the order bar’s button; on at first): two or more groups selected move as one block, each keeping its place (archers stay behind the foot); a right-click turns the block to face the way it goes, a right-drag sets its front line'],['Ctrl + right-click / D','attack-move: march there, turning on any enemy met on the way (melee attack, riders charge, shooters halt and shoot), then on to the place; D (the button) makes your next order on the ground one, Esc calls it off; with Shift, a waypoint; Ctrl + right-drag, a line'],['Shift + click / drag','add to the selection'],['1–9 / 0','select army group cards 1–10; Ctrl + number stores a custom selection'],['Space','pause: you can still select and give orders'],['Esc / Tab','the Game Menu, the battle paused (no saving mid-fight); Esc again resumes'],['[ / ]','slower / faster (0.5×, 1×, 2×, 5×)'],['HP bars','health bars on or off (button)']];
const BATTLE_KEYS=[['Click / drag','select a group (a soldier or the icon over it), or box several (your hero is a group too; everyone fights on their own)'],['Right-click ground','move the selection there, in formation (walking)'],['Right-click enemy','walk in and attack that enemy'],['Double right-click','the same at a run: on an enemy, a charge'],['H G D','orders: hold (where they stand), charge (at a run, into the enemy: each man at the foe nearest him), attack-move (D: your next order on the ground one)'],['Right-drag','lay out the line: where, how wide (and so how deep), facing which way; a left-click or Esc mid-drag calls it off'],['T','the formation cycle: line, loose order (foot), then wedge (cavalry) or column; drag for width and depth'],['Wheel / + −','zoom the battle (toward the cursor); Home: everyone in the fight, or the whole field'],['Middle-drag / arrows','pan (in the 3D view Shift + middle-drag; a middle-drag, or , and . turn it); the same group number twice: look at it; the small map (top right): click to look there'],['Banners','over each group: its side’s pennant (yours blue, your allies’ green, the enemy’s red) with its kind’s mark and a health bar; round badges beside it when something is wrong (wavering, routing, shattered, flanked, outnumbered, charged, leader fallen, losing)'],['A','the AI commands the selected groups (an AI badge on their cards and banners; its paths violet); with none selected, your whole army; A again takes them back, and any order you give a group takes that group back'],['Z X C V B','the skill slots: each selected unit uses its own skill in that slot (its kind\u2019s first: Lunge, Rally, Spur, Rapid shot, Volley, Scout ahead; then those its mastery and the tech tree gave it, five at most)'],['Y U','commander powers (your hero, within the command radius): Rally the Line, Stand Fast!'],['Space (deploying)','begin the battle once your band is placed'],['Backspace','withdraw: break off and run from the foe; all away, the battle ends as your retreat'],['Q W E','the stance slots: each selected unit its own stance in that slot (spears: Brace; shield infantry: Shield wall; shooters: Shooting, the next of fire at will, hold fire, skirmish, melee; crossbows: Pavise; riders: Mounted); R pace (walk or run), F discipline (hold ground or fight freely)'],['Shift + right-click','add a waypoint; double right-click: at a run'],['Shift + K','keep formation on or off (the order bar’s button; on at first): two or more groups selected move as one block, each keeping its place (archers stay behind the foot); a right-click turns the block to face the way it goes, a right-drag sets its front line'],['Ctrl + right-click / D','attack-move: march there, turning on any enemy met on the way (melee attack, riders charge, shooters halt and shoot), then on to the place; D (the button) makes your next order on the ground one, Esc calls it off; with Shift, a waypoint; Ctrl + right-drag, a line'],['Shift + click / drag','add to the selection'],['1–9 / 0','select army group cards 1–10; Ctrl + number stores a custom selection'],['Space','pause: you can still select and give orders'],['Esc / Tab','the Game Menu, the battle paused (no saving mid-fight); Esc again resumes'],['[ / ]','slower / faster (0.5×, 1×, 2×, 5×)'],['HP bars','health bars on or off (button)']];
const KEYS=[['Map',[['Click','travel there. Or meet what is there; on a party: its actions (meet or attack, Follow, Look), a double click meets it at once; hold for the ring (Follow too)'],['Hover','what it is, its strength'],['Space','pause / play'],['1 2 3','game speed: 1×, 2×, 4×'],['4','travel fast (8×), till you change the speed (the top bar’s 8× too)'],['B','by road on or off: while it is on, every way you travel keeps to the roads when one is near (the top bar shows By road; the action ring’s By road too, lit while on)'],['Hold','the action ring: hold the button or a finger still on the map, then pick (camp, travel, water, look)'],['Tab','the Game Menu (the bar’s Menu too, and Esc with no window open): every window, a tile each; Save, Load, Settings, Main menu, Exit; the game paused while it is open'],['C','the Army: your band’s roster (your hero, companions and troops, each opening its detail), its skills and roles, its condition, its passengers'],['K','your hero’s skills (in the Army window)'],['I','inventory'],['Q','your quests: Main, Side, Jobs, Archive'],['J','the Journal: the Chronicle, the lords, the realms'],['L','the Journal’s Chronicle: every message, by day'],['M','the full map: realms, rivers, crossings, holdings (a click on the minimap or the dock’s Map opens it too)'],['Wheel / + −','zoom the map in or out (the buttons by Save too)'],['G','tile grid'],['F6','save'],['Esc','close the window in front, one step at a time (its Back first); with none open, the Game Menu; Esc again resumes']]],
  Object.defineProperty(['Battle'],1,{enumerable:true,get:()=>KITS.keys2?BATTLE_KEYS:BATTLE_KEYS1}),
  ['Touch',[['Tap','map: travel there, or meet what is there, battle: select a group; tap again: send it there (or on that enemy)'],['Hold','map: what it is and how strong (tap again to put the card away), battle: move the selection there, or attack the enemy held (a ring fills)'],['Hold, then drag','battle: lay out the line, as a right-drag; a second finger calls it off'],['Drag','battle: move the view'],['Double press, then drag','battle: box several groups'],['Pinch / two fingers','map: zoom in or out, battle: zoom about them / pan; 3D view: twist to turn it, slide both up or down to tilt it'],['Tap the minimap or Map','the full map']]],
  ['Town',[['1–9 / 0','go to a place on the left (Market, Tavern, Barracks …; in your fief, a building)'],['Esc','from a place back to the town, then out']]],
  ['Streets',[['WASD / click','walk'],['E','talk to whoever is near'],['Gate','walk out to leave']]],
  ['Screen',[['F11','full screen'],['H','this help'],['Shift + M','sound off / on']]]];
function openHelp(){return openOver('help','<div class="top"><h2>Controls</h2></div>'+KEYS.map(([g,ks])=>'<div class="lab">'+g+'</div><div class="keys">'+ks.map(([k,d])=>'<div><kbd>'+k+'</kbd><span>'+d+'</span></div>').join('')+'</div>').join('')+
  '<p class="muted">Hover anything on the map to see what it is and how strong it is against you. People you meet on the road call out: a pulsing ! marks them (an arrow at the screen’s edge when they are off it); click one to ride over and meet them, or ride on. Messages fade from the screen after a few seconds; your Journal’s Chronicle (L) keeps them all.</p>'+nav(null,['help-close',null,'Close']))}
onAct('help-',()=>closeOver());
// the tooltip: what is under the pointer on the map, how strong it is against you, and what a click does
// against your pace: faster or slower than your band on this ground
const paceVs=sp=>{const me=MAP_BASE*travelMul();return sp>me*1.1?', <span class="bad">faster than you</span>':sp<me*.9?', <span class="good">slower than you</span>':', as fast as you'};
const odds=pw=>{const r=pw/Math.max(1,partyPower());return r<.6?['Easy','good']:r<1?['Even','gold']:r<1.5?['Risky','bad']:['Deadly','bad']};
// who leads a bandit band, camp or hideout, and the price on its head
const chiefTip=o=>o&&o.ld?'<small>Led by '+chiefLabel(o.ld)+', bounty '+bountyOf(o.ld)+' gold</small>':'';
// a realm's name in its colour, and how a fight against this power would go (for each thing's tip)
const tipFac=f=>f&&FACS[f]?'<span style="color:'+FACS[f].col+'">'+FACS[f].n+'</span>':'';
const tipOdds=pw=>{const [n,c]=odds(pw);return ', <span class="'+c+'">'+n+'</span>'};
// what the pointer is over: whatever is on the map says (WorldObject tip); nothing for what is not (or no longer) there
function tipFor(o){if(!objKind(o))return '';const h=o.tip()+(o instanceof Party&&o!==P?rankTip(o):''),d=G.mode==='world'&&travelDetectionText(o);return h&&tipFlag(o)+h+(d?'<small>'+htmlText(d)+'</small>':'')}
/* the banner on the card (the owner, 2026-11-01: "remove a floating banner, show the banner detail only when you inspect them
   along with the detail window"): a party's (Party.banner: sprites.js bannerSprite, still) as a flag tab on the card's top left
   corner, its pole down the card's left edge, its cloth over the corner (style.css .tipflag); none for what flies none (a beast,
   a place: a site's banner() is a colour). Cut to its pixels, kept by banner; TIP_FLAG.k CSS px a pixel, never smoothed */
const TIP_FLAG={k:2,tags:new Map()};
function tipFlag(o){const b=o.banner&&o.banner();if(!b||typeof b!=='object')return '';const s=bannerSprite(b,0);let h=TIP_FLAG.tags.get(s);if(h)return h;
  const q=opaqueBox(s),w=q[2]-q[0]+1,ht=q[3]-q[1]+1,src=mkc(w,ht,g=>g.drawImage(s,-q[0],-q[1])).toDataURL();
  h='<img class="tipflag" src="'+src+'" width="'+w*TIP_FLAG.k+'" height="'+ht*TIP_FLAG.k+'" alt="">';TIP_FLAG.tags.set(s,h);return h}
function hideTip(){const t=document.getElementById('tip');if(t){t.hidden=true;t.classList.remove('hold')}}
// full screen (F11 does the same)
function toggleFull(){try{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen()}catch(e){}}
/* ---------- settings, remembered between games, each in its own browser-storage key 'ashmark.<key>' ----------
   PREFS: key → def (the default: nothing stored, or storage blocked), read (the stored text → the value), write (the value →
   the text), apply (what a change does at once, once stored). prefSet keeps the value as a reload would read it back. The
   globals other files read (GRID.on, BSPEED.v …; deploy.js: BDEPLOY, AUTOSK, BAUTO) are views over PREFS: setting one
   directly changes it for this session only, stored nowhere (the tests do) */
const BATTLE_SPEEDS=[.5,1,2,5];
// on/off, stored '1' or '0'; anything else reads as the default
const prefOnOff=(def,apply)=>({def,read:s=>def?s!=='0':s==='1',write:v=>v?'1':'0',apply});
// a volume 0–1, stored as text ('0.75'), anything else its default
function prefVol(def){return{def,read:s=>{if(s==null||s==='')return def;const v=+s;return v>=0&&v<=1?Math.round(v*100)/100:def},write:v=>String(Math.round(clamp(+v||0,0,1)*100)/100),apply:()=>{if(typeof audioPrefs==='function')audioPrefs()}}}
const PREFS={
  grid:prefOnOff(false),// the tile grid: a faint line along every 16-pixel tile edge on the map and in scenes (G)
  // frames a second at most (main.js loop): 30, 60, or 'auto', Adaptive: 60, an even 30 held while 60 cannot be (core/time.js
  // Time.work; the owner's phone, 2026-12-18: 60 chosen and 30 held: 60 holds nothing now, what it did is Adaptive)
  fps:{def:'auto',read:s=>s==='auto'?'auto':+s===30?30:60,write:String,apply:()=>renderCaps()},
  res:{def:'bal',read:s=>['full','bal','fast'].includes(s)?s:'bal',write:String,apply:()=>renderCaps()},// the density drawn at (core.js RENDER): Full, Balanced, Fast
  // graphics quality, a preset (the owner, 2026-12-17: "Quality should be a preset for other settings"): Auto, Low, Medium and High
  // write res, fps, res3d, shadows3d, men3d, rays3d, detail and bfx (data/quality.js QUALITY.presets, gfx/quality.js Quality.apply); Custom writes none, and is
  // what it reads once one of the eight is changed by hand (settingAct). detail: effects detail, the level's numbers (QUALITY.levels)
  gfx:{def:'auto',read:s=>['auto','low','medium','high','custom'].includes(s)?s:'auto',write:String,apply:()=>{if(typeof Quality!=='undefined')Quality.apply()}},
  detail:{def:'high',read:s=>['low','medium','high'].includes(s)?s:'high',write:String,apply:()=>{if(typeof Quality!=='undefined')Quality.detail()}},
  mapzoom:{def:0,read:s=>{const v=parseInt(s,10);return Number.isSafeInteger(v)&&v>=1?v:0},write:String,apply:v=>{MAPZOOM.z=v;fitScreen()}},// the world map's zoom: 0 auto, else its scale (core.js MAPZOOM)
  // what the camera keeps to (world/camfocus.js CamFocus): free, where you put it; me; sel, the army or group you chose
  camfocus:{def:'free',read:s=>['free','me','sel'].includes(s)?s:'free',write:String,apply:v=>{if(typeof CamFocus!=='undefined')CamFocus.changed(v)}},
  bspeed:{def:1,read:s=>BATTLE_SPEEDS.includes(+s)?+s:1,write:String},// the speed each battle starts at
  guide:prefOnOff(true,()=>{if(typeof updateHint==='function')updateHint()}),
  typewriter:prefOnOff(true),// a talk's words come as spoken, letter by letter (ui/dialoguebox.js; the owner, 2026-12-04: "On with toggle")// guide texts: the hints at the top of the screen and the helper lines in towns and battle
  bpause:prefOnOff(true),
  bdeploy:prefOnOff(true),// deployment: a battle you fight opens frozen, to place your band first (deploy.js)
  hpbars:prefOnOff(false,v=>{const b=typeof document!=='undefined'&&document.getElementById('hpBtn');if(b){b.classList.toggle('on',v);b.setAttribute('aria-pressed',String(v))}}),// health bars over every fighter in battle, off unless asked for (the owner, 2026-10-31: "make unit health for each individual off by default"); the HP bars button shows it
  blood:prefOnOff(true),// blood in battle: the spray of a blow, the stains it leaves, the pool under the fallen (off: none of it; the fallen still lie)
  autoskills:prefOnOff(true,()=>autoUI()),// your characters use their skills on their own (Auto skills, K: deploy.js)
  keepform:prefOnOff(true,()=>{if(typeof keepFormUI==='function')keepFormUI()}),// keep formation: two or more groups sent as one block (Shift+K, the order bar's button: commands.js toggleKeepForm)
  bauto:prefOnOff(false),// the AI in command of your army (A), kept for the next battle (setAuto, deploy.js)
  ambient:prefOnOff(true),// ambient life: birds, crows, gulls, butterflies, fireflies, fish and small critters on the map, a few birds in battle (drawn only: AMBIENT.on, gfx/ambient.js)
  bfog:prefOnOff(true),// fog of war in battle: each side sees only what its soldiers can (FOG.on, battlefog.js)
  bshake:prefOnOff(true),// screen shake and flash in battle, up close only (SHAKE.on, gfx/vfx.js screenFx)
  bfx:{def:'full',read:s=>s==='light'?'light':'full',write:String},// battle effects: Full, or Light (the rings, colours and stars only, no particles: gfx/vfx.js STATE_FX)
  // the map's painting (the owner, 2026-12-02: "why not put all thise parameter in url to actual settings"; the page's ?workers,
  // ?noworkers and ?gpu=1 still win over them): painters, the painter workers (Auto: a phone none, else ART_WORKERS.most;
  // On: a phone one too; Off: none, the map painted between frames: worldart.js ArtWorkers.per), let go at once and started again as
  // now asked; paintahead, the land ahead painted by its deadlines, the frame's time or not (ART_PACE.lead ms a frame, else ahead 0;
  // on unless turned off: the owner, 2026-12-15, "It should load anything before camera reach");
  // (no map painter to choose: the atlas paints it, the owner, 2026-12-03: "Use only atlas and no more option"; a stored choice is ignored)
  // gpu, the screen's canvas left to the GPU (core.js RENDER.gpu), read as the page loads
  painters:{def:'auto',read:s=>['auto','on','off'].includes(s)?s:'auto',write:String,apply:()=>{if(typeof ArtWorkers!=='undefined')ArtWorkers.stop()}},
  paintahead:prefOnOff(true,v=>{ART_PACE.ahead=v?ART_PACE.lead:0}),
  gpu:prefOnOff(false),
  // the map, the fights on it and the walked towns in 3D (gfx/world3d.js; ?view=3d and ?view=2d set it too: the same stored key)
  res3d:{def:'full',read:s=>['full','half','pixel'].includes(s)?s:'full',write:String},// the 3D picture's px: Full, Half, or the pixel art's own (gfx/view3d.js WORLD3D.res, World3D scale)
  shadows3d:prefOnOff(true),// the 3D view's shadows (the owner, 2026-12-17: "add ability to disable shadow in settings"; gfx/world3d.js World3D shadows)
  // the 3D view's people's shadows: long ones that turn with the sun, or a round dark under each that stays (World3D casts, rounds; the
  // owner, 2026-12-27: "Can we then have a quality settings for long shadow and a static one?")
  rays3d:prefOnOff(true),// the sun's rays in the 3D view (gfx/sunrays3d.js)
  men3d:{def:'long',read:s=>['long','static'].includes(s)?s:'long',write:String},
  // dev mode (Settings → Developer tools, or the developer console's devmode): what only a developer wants on the map: the count
  // over an army's or a herd's banner, the tally over a fight (the owner, 2026-11-14: "remove the numbers above the group, make it
  // available for dev mode only"; gfx/render.js drawBanners, world/fights.js, world/critters.js)
  dev:prefOnOff(false),
  casual:prefOnOff(true),// casual command: your army fights on its own from its battle plan, a few orders for each group (battle/casual.js)
  opaths:{def:'sel',read:s=>['all','sel','off'].includes(s)?s:'sel',write:String},// order paths in battle: every group's, the selected (and pointed at, and just ordered) only, or none (ui/orderpaths.js)
  // the sound (audio.js): all of it off (Shift+M), and the volumes 0–1 (everything, the music, the effects); each change goes straight
  // to the speakers (audioPrefs)
  mute:prefOnOff(false,()=>{if(typeof audioPrefs==='function')audioPrefs()}),volmaster:prefVol(.8),volmusic:prefVol(.5),volsfx:prefVol(.8)};
// what a setting reads as from storage (as the game loads)
function prefLoad(k){const p=PREFS[k];try{return p.read(localStorage.getItem('ashmark.'+k))}catch(e){return p.def}}
for(const k in PREFS)PREFS[k].v=prefLoad(k);
PREFS.paintahead.apply(PREFS.paintahead.v);
const RES_CAP={full:Infinity,bal:2,fast:1.5};MAPZOOM.z=PREFS.mapzoom.v;
// the density drawn at and the frames a second: Render scale's and Frame rate's own (a graphics preset sets them as it sets the rest)
function renderCaps(){const f=PREFS.fps.v;RENDER.cap=RES_CAP[PREFS.res.v];RENDER.hold=f==='auto';RENDER.fps=RENDER.hold?60:f;fitScreen()}
renderCaps();
const prefGet=k=>PREFS[k].v;
function prefSet(k,v){const p=PREFS[k],s=p.write(v);p.v=p.read(s);try{localStorage.setItem('ashmark.'+k,s)}catch(e){}if(p.apply)p.apply(p.v)}
const prefView=(k,f='on')=>Object.defineProperty({},f,{get:()=>prefGet(k),set:v=>{PREFS[k].v=v},enumerable:true});
const DEV=prefView('dev'),GRID=prefView('grid'),BSPEED=prefView('bspeed','v'),GUIDE=prefView('guide'),HPBARS=prefView('hpbars'),BLOOD=prefView('blood');
function setGrid(on){prefSet('grid',on)}
function setGuide(on){prefSet('guide',on)}
function setHpBars(on){prefSet('hpbars',on)}
function setBlood(on){prefSet('blood',on)}
// all sound off or back on (Shift+M, anywhere; Settings → Sound)
function toggleMute(){prefSet('mute',!prefGet('mute'));if(G.mode==='title'){if(G.menu==='settings')settingsRefresh()}else if(G.mode==='esc'&&G.esc&&G.esc.page==='settings')escSettings();else toast(prefGet('mute')?'Sound off (Shift+M to turn it back on).':'Sound on.')}
// a Settings button: data-act names the setting, data-arg its new value (on/off, or a speed; econmode: the realm economy,
// economy.js; sound: on/off; volmaster, volmusic, volsfx: a volume 0–1), and the page redraws; false if the action is no setting
function settingAct(a,arg){
  if(a==='settings-tab'){if(SETTINGS_SECTIONS.some(x=>x.id===arg)){SettingsView.tab=arg;SettingsView.reset=false;settingsRefresh('tab-'+arg)}return true}
  if(a==='settings-reset'){const section=SETTINGS_SECTIONS.find(x=>x.id===SettingsView.tab);if(!section?.keys.length)return true;
    if(SettingsView.reset!==section.id){SettingsView.reset=section.id;settingsRefresh('reset-'+section.id);return true}
    for(const k of section.keys){if(k==='bspeed')setBattleSpeed(PREFS[k].def,true);else prefSet(k,PREFS[k].def)}SettingsView.reset=false;settingsRefresh('reset-'+section.id);return true}
  if(a==='dev-open'){DevConsole.show();return true}
  if(a==='dev-mode'){prefSet('dev',!DEV.on);toast(DEV.on?'Dev mode on.':'Dev mode off.');settingsRefresh();return true}
  if(a==='dev-perf'){toast(FrameProf.toggle());settingsRefresh();return true}// (the frame timings, ui/frameprof.js)// (Settings → Developer tools: what the old DEV tab opened, developer.js)
  // (one of a preset's settings changed by hand: the quality reads Custom from then, the rest as the preset left them)
  if(QUALITY.presets.high[a]!==undefined&&prefGet('gfx')!=='custom'&&settingArg(a)!==String(arg))prefSet('gfx','custom');
  if(a==='res')prefSet('res',arg);else if(a==='fps')prefSet('fps',arg==='auto'?arg:+arg);else if(a==='econmode')setEconMode(arg);else if(a==='bspeed')setBattleSpeed(+arg,true);else if(['grid','blood','hpbars','casual','bdeploy','bpause','guide','typewriter','bfog','ambient','bshake','autoskills','keepform','paintahead','gpu','shadows3d','rays3d'].includes(a))prefSet(a,arg==='on');
  else if(a==='opaths'||a==='bfx'||a==='gfx'||a==='painters'||a==='res3d'||a==='men3d'||a==='detail'||a==='camfocus')prefSet(a,arg);else if(a==='mapzoom')prefSet('mapzoom',+arg||0);
  else if(a==='sound')prefSet('mute',arg==='off');else if(VOLUMES.some(([k])=>k===a))prefSet(a,+arg);else return false;
  SettingsView.reset=false;settingsRefresh();return true}
// The three audio buses; settings uses 1% sliders.
const VOLUMES=[['volmaster','Volume'],['volmusic','Music'],['volsfx','Effects']];
// the battle's speed: the clock runs at this rate (and stands still while paused, though you can still give orders: a
// tactical pause); B.speed is this battle's, BSPEED.v the one each battle starts at (save: set that too, as Settings does)
const battleSpeeds=()=>BATTLE_SPEEDS;
function setBattleSpeed(v,save){if(!battleSpeeds().includes(v))return;if(B){B.speed=v;if(B.world)setSpeed(v)}if(save)prefSet('bspeed',v);battleSpeedUI()}
function battleSpeedStep(d){const list=battleSpeeds(),i=list.indexOf(B?B.speed:BSPEED.v);setBattleSpeed(list[clamp(i+d,0,list.length-1)])}
function battlePause(on){if(!B)return;if(B.muster?.active){B.paused=on==null?!B.paused:!!on;battleSpeedUI();return}if(B.deploy||B.ready){if(on!==true)beginFight();return}B.paused=on==null?!B.paused:!!on;battleSpeedUI()}
function battleSpeedUI(){if(typeof document==='undefined')return;const sp=B?B.speed:BSPEED.v,list=battleSpeeds();
  document.querySelectorAll('[data-bspeed]').forEach((b,i)=>{b.dataset.bspeed=list[i];b.textContent=list[i]+'×'});
  document.querySelectorAll('[data-bspeed]').forEach(b=>{const on=+b.dataset.bspeed===sp;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});
  let start=document.getElementById('bStart');if(!start){start=document.createElement('button');start.id='bStart';start.type='button';start.className='btn battle-start';start.textContent='Start Battle';start.title='Start battle (Space)';start.addEventListener('click',()=>battlePause(false));document.getElementById('bbar').appendChild(start)}
  const forming=!!B?.muster?.active&&!B.muster.walk,ready=!!(B&&!B.over&&(B.ready||B.deploy));start.disabled=forming;start.title=forming?'Armies are moving into formation. Space pauses preparation.':'Start battle (Space)';start.textContent=forming?'Forming up…':'Start Battle';start.classList.toggle('forming',forming);start.hidden=!(forming||ready);document.getElementById('bbar').classList.toggle('battle-ready',forming||ready);
  const p=document.getElementById('bPause');if(p){const on=!!(B&&B.paused);p.classList.toggle('on',on);p.setAttribute('aria-pressed',String(on));setHtml(p,icon(ready||on?'play':'pause',18)+'<span>'+(ready?'Start':on?'Play':'Pause')+'</span>');p.setAttribute('aria-label',ready?'Start battle':on?'Resume battle':'Pause battle')}if(B&&typeof bhudTop==='function')bhudTop()}
// the controls in brief (Settings); every key is in Help (H)
const CONTROLS='World map: click to travel, hover for details, Space to pause, 1 2 3 for the speed (1×, 2×, 4×), 4 to travel fast (8×), B to turn by-road travel on or off (every trip keeps to the roads when one is near), hold for the action ring, Tab the Game Menu (every window, save, load, settings), C the Army (your roster, its skills, condition and passengers), Q your quests, J the journal (L its chronicle of every message), K your hero’s skills, I your bag, M the full map (or click the minimap), H help, + − or the wheel to zoom, G the tile grid, F6 to save, Esc to close a window (with none open: the Game Menu). Battle: click or drag to select, right-click to move or attack, right-drag to lay out a line, 1–9/0 to select the ten army cards, Ctrl+number to store a custom selection, Home to reset the camera, H hold, C run, V walk (the pace; a double right-click on an enemy charges), W withdraw, R walk or run, F hold ground, Q cease fire, E skirmish, X melee mode (shooters), B L T formations, A the AI in command, K auto skills, Space to pause, [ ] the speed, the wheel to zoom, Esc or Tab the Game Menu (the battle paused). Anywhere: Shift+M turns the sound off and on. Every key: Help (H).';
// (the world a save was made in, for its line: its name, its preset and its seed, "Redwater · Large · seed redwater"; the classic
// world "Ashmark · Classic"; an old save with no settings: nothing)
const WORLD_N={classic:'Classic',normal:'Normal',large:'Large',huge:'Huge',frontier:'Frontier',crowded:'Crowded'};
const worldKind=s=>WORLD_N[s.preset]||'Custom '+s.w+' × '+s.h;
const worldLine=s=>!s?'':worldName({settings:s})+', '+worldKind(s)+(s.preset==='classic'?'':', seed '+s.seed)+', ';
const saveLine=sv=>worldLine(sv.world&&sv.world.map&&sv.world.map.settings)+'Day '+sv.day+', '+RACES[sv.P.race||'human'].n+' '+((BGS[sv.P.bg]||{}).n||'hero').toLowerCase()+', level '+sv.P.level+', '+sv.P.gold+' gold'+(sv.at?', '+new Date(sv.at).toLocaleString([], {month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}):'');
// the slots, each a row: load it (or save into it), and delete it (two clicks)
// (a slot an older version saved is refused (doc/WORLD_DESIGN.md D7): it says so, and can be deleted)
function slotRows(mode){return SAVE_SLOTS.filter(s=>mode==='save'?s!=='auto':true).map(s=>{const d=readSlot(s),old=!d&&oldSlot(s),armed=G.wipeArmed===s,over=G.overArmed===s;
  const main=mode==='save'?'<button class="card menu save-slot" type="button" data-act="esc-save" data-arg="'+s+'"><span class="mi">'+icon('save',24)+'</span><span class="mt"><strong>'+slotName(s)+(d?(over?', click again to overwrite':''):', empty')+'</strong><span>'+(d?htmlText(saveLine(d)):'Save here')+'</span></span></button>'
    :'<button class="card menu save-slot" type="button" data-act="'+(mode==='esc'?'esc-load':'load')+'" data-arg="'+s+'"'+(d?'':' disabled')+'><span class="mi">'+icon(d?'load':'save',24)+'</span><span class="mt"><strong>'+slotName(s)+'</strong><span>'+(d?htmlText(saveLine(d)):old?'Made by an older version: start a new game':'Empty')+'</span></span></button>';
  return '<div class="slotrow">'+main+(mode==='title'&&(d||old)?'<button class="btn sm" type="button" data-act="'+(armed?'wipe':'wipe-ask')+'" data-arg="'+s+'" >'+(armed?'Delete?':'Delete')+'</button>':mode==='title'?'<span class="btn sm" aria-hidden="true" style="visibility:hidden">Delete?</span>':'')+'</div>'}).join('')}
// A past's picture, New Game's and the legacy background chooser's: your hero of that race in its place, a picture taken beforehand of its
// 3D scene (the owner, 2027-01-01: "Why this slow load?"; gfx/pastscenes.js, scripts/bake-pasts.cjs): there at once, nothing made for it.
function originArt(key,race=G.race||'human'){const id=Object.hasOwn(BGS,key)?key:'soldier';
  return '<img class="origin-art" src="art/portrait/game/pasts/'+(Object.hasOwn(RACES,race)?race:'human')+'-'+id+'.webp" width="720" height="267" alt="" draggable="false">'}
/* Settings share one layout on the title and Game Menu; changes apply and save at once. */
const SETTINGS_SECTIONS=[
  {id:'gameplay',n:'Gameplay',ico:'skills',d:'Choose how you command your army.',keys:['casual','bspeed','bdeploy','autoskills','keepform','bfog']},
  {id:'graphics',n:'Graphics',ico:'eye',d:'Balance detail, smoothness and battery use.',keys:['res','fps','res3d','shadows3d','men3d','rays3d','detail','bfx','ambient','gfx']},// (gfx last: a reset ends on Auto's own preset)
  {id:'audio',n:'Audio',ico:'skill_cry',d:'Adjust music and sound effects.',keys:['mute','volmaster','volmusic','volsfx']},
  {id:'interface',n:'Interface',ico:'settings',d:'Choose what appears on your screen.',keys:['guide','typewriter','hpbars','opaths','camfocus','mapzoom','grid']},
  {id:'accessibility',n:'Accessibility',ico:'stat_health',d:'Reduce intense combat visuals.',keys:['bshake','blood']},
  {id:'controls',n:'Controls',ico:'skill_prof_tact',d:'Keyboard, mouse and touch reference. Key bindings are fixed.',keys:[]},
  {id:'advanced',n:'Advanced',ico:'anvil',d:'How the map is painted, experimental drawing options and developer tools.',keys:['gpu','painters','paintahead']}
];
const SettingsView={tab:'gameplay',reset:false};
function settingsRefresh(focus){const body=panel.querySelector('.settings-body'),scroll=body?.scrollTop||0,active=document.activeElement,
  id=focus||active?.id,action=active?.dataset.act,arg=active?.dataset.arg,open=[...panel.querySelectorAll('.settings-body details')].map(e=>e.open);
  if(G.mode==='esc')escSettings();else showTitle('settings');
  panel.querySelectorAll('.settings-body details').forEach((e,i)=>{if(open[i]!=null)e.open=open[i]});
  const next=panel.querySelector('.settings-body');if(next)next.scrollTop=focus?.startsWith('tab-')?0:scroll;
  const target=id?document.getElementById(id):[...panel.querySelectorAll('[data-act]')].find(e=>e.dataset.act===action&&e.dataset.arg===arg);target?.focus({preventScroll:true});if(focus?.startsWith('tab-'))target?.scrollIntoView({block:'nearest',inline:'nearest'})}
function settingsChoice(key,label,desc,opts,current,disabled=false){return '<div class="settings-row"><div><div class="lab" id="setting-'+key+'">'+label+'</div><p id="setting-'+key+'-help">'+desc+'</p></div><div class="settings-choice" role="group" aria-label="'+label+'" aria-describedby="setting-'+key+'-help">'+opts.map(([value,name])=>{const on=String(current)===String(value);return '<button type="button" class="btn sm'+(on?' on':'')+'" data-act="'+key+'" data-arg="'+value+'" aria-pressed="'+on+'"'+(disabled?' disabled':'')+'>'+name+'</button>'}).join('')+'</div></div>'}
function settingArg(key){const v=prefGet(key);return typeof v==='boolean'?(v?'on':'off'):String(v)}// (a setting as its button's argument: an on/off one 'on' or 'off')
function settingsToggle(key,label,desc,disabled=false){return settingsChoice(key,label,desc,[['off','Off'],['on','On']],settingArg(key),disabled)}
function settingsContents(id){const choice=(key,label,desc,opts)=>settingsChoice(key,label,desc,opts,prefGet(key));
  if(id==='gameplay')return settingsChoice('casual','Command style','Assisted follows your battle plan. Manual gives you direct control of each group.',[['on','Assisted'],['off','Manual']],prefGet('casual')?'on':'off')+
    choice('bspeed','Battle speed','Starting speed for battles. You can also change it during combat.',battleSpeeds().map(v=>[v,v+'×']))+
    settingsToggle('bdeploy','Manual deployment',prefGet('casual')?'Available with Manual command style. Assisted uses your battle plan.':'Place your army before a manual battle. Surprise attacks may begin immediately.',prefGet('casual'))+
    settingsToggle('autoskills','Automatic skills','Your hero and companions use their skills when appropriate.')+
    settingsToggle('keepform','Keep formation','Selected groups move together while keeping their relative positions.')+
    settingsToggle('bfog','Fog of war','Enemies are revealed when your soldiers can see them. Some battle types have no fog.');
  // (the quality first, a preset; the eight it sets in a group under it; then what no preset touches)
  if(id==='graphics')return choice('gfx','Graphics quality',Quality.note(),Object.entries(QUALITY.names))+
    '<div class="settings-set" role="group" aria-label="Set by Graphics quality"><p class="settings-set-cap">Set by Graphics quality</p>'+
    choice('res','Render scale','How sharply the whole screen is drawn, text and buttons too. Lower is faster.',[['full','Full'],['bal','Balanced'],['fast','Performance']])+
    choice('fps','Frame rate','Adaptive runs at 60 and holds an even 30 while a scene is too heavy for it. 60 FPS never holds 30. 30 FPS uses less power.',[[30,'30 FPS'],[60,'60 FPS'],['auto','Adaptive']])+
    choice('res3d','3D resolution','Only the land, its people and fights; text and buttons stay sharp. Half is faster and looks nearly the same. Pixel art draws it at the sprites\' own pixel size: fastest, and blocky like the sprites.',[['full','Full'],['half','Half'],['pixel','Pixel art']])+
    settingsToggle('shadows3d','Shadows','Shadows from the sun, the moon and lamps. Off is faster.')+
    choice('men3d','People\'s shadows','How your hero, soldiers, horses and beasts are shaded on the ground. Long shadows turn with the sun and the lamps. Static is a soft round one under the feet that stays the same: faster. Needs Shadows on.',[['long','Long'],['static','Static']])+
    settingsToggle('rays3d','Sun rays','Shafts of sunlight between trees and houses on a clear day, strongest morning and evening. Needs Shadows on. Off is faster.')+
    choice('detail','Effects detail','How many particles and ambient creatures, and how fine the mist. The land, trees and grass look the same at every level.',[['low','Low'],['medium','Medium'],['high','High']])+
    choice('bfx','Combat effects','Reduced has no particles in battle, only the rings and marks you need to read a fight.',[['full','Full'],['light','Reduced']])+'</div>'+
    settingsToggle('ambient','Ambient wildlife','Decorative birds, insects and small creatures. Does not affect huntable wildlife.');
  if(id==='audio')return settingsChoice('sound','Sound','Turn all audio on or off. Shortcut: Shift + M.',[['off','Off'],['on','On']],prefGet('mute')?'off':'on')+
    (prefGet('mute')?'<p class="settings-notice" role="status">Sound is off. Your volume levels are kept for when you turn it on.</p>':'')+
    VOLUMES.map(([key,name])=>'<div class="settings-row"><div><label class="lab" for="setting-'+key+'">'+({volmaster:'Master volume',volmusic:'Music volume',volsfx:'Effects volume'}[key])+'</label><p>'+({volmaster:'Overall audio level.',volmusic:'Background music.',volsfx:'Combat and interface sounds.'}[key])+'</p></div><div class="settings-volume"><input id="setting-'+key+'" type="range" min="0" max="100" step="1" value="'+Math.round(prefGet(key)*100)+'" data-setting-volume="'+key+'" aria-describedby="setting-'+key+'-value"><output id="setting-'+key+'-value" for="setting-'+key+'">'+Math.round(prefGet(key)*100)+'%</output></div></div>').join('');
  if(id==='interface')return settingsToggle('guide','Activity hints','Show suggested activities and extra guidance in towns and battles.')+
    settingsToggle('typewriter','Typing dialogue','Words in a conversation appear as they are spoken. A tap, Space or Enter shows them all.')+
    settingsChoice('hpbars','Individual health','Small health squares near units. Automatic shows them when relevant.',[['off','Automatic'],['on','Always']],prefGet('hpbars')?'on':'off')+
    choice('opaths','Order paths','Show routes for all groups or just selected and recently ordered groups. Off keeps a straight selection line.',[['all','All'],['sel','Selected'],['off','Off']])+
    choice('camfocus','Camera','Free: once you move it, it stays where you put it, also in fights, until you tap Back to me. Me: it comes back to you when you walk or fight. Chosen: it goes with the army or group you chose.',[['free','Free'],['me','Me'],['sel','Chosen']])+
    choice('mapzoom','Map zoom','Auto adapts to your device. Higher values zoom in. You can also use the wheel, pinch or map buttons.',[[0,'Auto'],...Array.from({length:MAPZOOM.hi-MAPZOOM.lo+1},(_,i)=>[MAPZOOM.lo+i,(MAPZOOM.lo+i)+'×'])])+
    settingsToggle('grid','Map grid','Show tile boundaries on the map. Shortcut: G.');
  if(id==='accessibility')return settingsToggle('bshake','Screen shake and flashes','Turn off close-up camera shake and impact flashes.')+settingsToggle('blood','Blood effects','Show blood sprays and stains. Fallen units remain visible when this is off.')+'<p class="settings-notice">Reduced-motion preferences from your device are respected automatically.</p>';
  if(id==='controls')return '<div class="settings-shortcuts">'+KEYS.map(([name,rows],i)=>'<details'+(i===0?' open':'')+'><summary>'+name+'</summary><dl>'+rows.map(([key,desc])=>'<div><dt>'+key+'</dt><dd>'+desc+'</dd></div>').join('')+'</dl></details>').join('')+'<p>Touch: tap to interact, hold for the action ring, and pinch to zoom.</p></div>';
  // (the map's painting, two settings that read alike (the owner, 2026-12-17: "Are they not the same?"): who paints, and when)
  return settingsToggle('gpu','GPU canvas','Draws the screen with the graphics card. Takes effect after reloading the game.')+
    choice('painters','Map painting threads','Who paints new land. On: other processor cores, so the game\'s own frames are not held up. Auto does that on computers only; On also on phones, which costs more memory. Off: the game paints it between its frames.',[['auto','Auto'],['on','On'],['off','Off']])+
    settingsToggle('paintahead','Paint land ahead','When new land is painted. On: before the camera reaches it, which takes a little of each frame. Off: as it comes into view, so it may appear late.')+
    '<details class="settings-tools"><summary>Developer tools</summary><p>Diagnostic tools for testing. Leave these off during normal play.</p><div class="btns"><button class="btn" type="button" data-act="dev-open">Open developer tools</button><button class="btn'+(FRAMEPROF.on?' on':'')+'" type="button" data-act="dev-perf" aria-pressed="'+FRAMEPROF.on+'">Frame timings</button><button class="btn'+(DEV.on?' on':'')+'" type="button" data-act="dev-mode" aria-pressed="'+DEV.on+'">Developer mode</button></div></details>';
}
function settingsPage(){return '<div class="top"><h2>Settings</h2><span class="muted">Changes save automatically</span></div><div class="settings-layout"><div class="settings-tabs" role="tablist" aria-label="Settings categories" aria-orientation="'+(matchMedia('(max-width:640px), (max-height:480px)').matches?'horizontal':'vertical')+'">'+SETTINGS_SECTIONS.map(x=>'<button id="tab-'+x.id+'" class="btn'+(SettingsView.tab===x.id?' on':'')+'" type="button" role="tab" aria-selected="'+(SettingsView.tab===x.id)+'" aria-controls="settings-'+x.id+'" tabindex="'+(SettingsView.tab===x.id?0:-1)+'" data-act="settings-tab" data-arg="'+x.id+'">'+icon(x.ico,18)+'<span>'+x.n+'</span></button>').join('')+'</div><div class="settings-body">'+SETTINGS_SECTIONS.map(x=>'<section id="settings-'+x.id+'" role="tabpanel" aria-labelledby="tab-'+x.id+'" tabindex="0"'+(SettingsView.tab===x.id?'':' hidden')+'><header><h3>'+x.n+'</h3><p>'+x.d+'</p></header>'+settingsContents(x.id)+(x.keys.length?'<div class="settings-reset"><button id="reset-'+x.id+'" class="btn sm" type="button" data-act="settings-reset">'+(SettingsView.reset===x.id?'Confirm reset':'Reset section')+'</button><span>'+(SettingsView.reset===x.id?'Restore '+x.n.toLowerCase()+' defaults?':'Restore only these settings to their defaults.')+'</span></div>':'')+'</section>').join('')+'</div></div>'}
panel.addEventListener('input',e=>{const key=e.target.dataset.settingVolume;if(!VOLUMES.some(([k])=>k===key))return;prefSet(key,+e.target.value/100);if(SettingsView.reset){SettingsView.reset=false;const reset=panel.querySelector('.settings-reset');if(reset){reset.querySelector('button').textContent='Reset section';reset.querySelector('span').textContent='Restore only these settings to their defaults.'}}const out=document.getElementById('setting-'+key+'-value');if(out)out.textContent=Math.round(prefGet(key)*100)+'%'});
panel.addEventListener('keydown',e=>{const tab=e.target.closest('[data-act="settings-tab"]');if(!tab||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const i=SETTINGS_SECTIONS.findIndex(x=>x.id===tab.dataset.arg),n=SETTINGS_SECTIONS.length,next=e.key==='Home'?0:e.key==='End'?n-1:(i+(['ArrowUp','ArrowLeft'].includes(e.key)?-1:1)+n)%n;settingAct('settings-tab',SETTINGS_SECTIONS[next].id)});
/* the title: the main menu (ui/mainmenu.js: New Campaign, Continue, Settings, Quit, and Load game, Wiki), and its pages as windows
   over its scene: New game, Load game, Settings (settingAct), the farewell (exit) */
function showTitle(screen){
  // (the main menu leaves the game behind: no Resume here; the pause menu (Esc) is where you resume)
  G.resume=null;G.mode='title';G.menu=screen||'main';G.race=G.race||'human';const sv=readSave(),back=nav(['menu','main','Back']);MainMenu.show();
  // (two pages (the owner, 2026-11-07: "the character creation may split between portrait and background"): your hero (race, names, flag),
  // then your past; Next keeps what you chose, the past's Back brings you to your hero again)
  if(G.menu==='new')return showPanel('<div class="top"><h2>New game</h2><span class="muted">1 of 2, Your hero</span></div><div class="lab">Choose your race</div><div class="tabs" role="group" aria-label="Race">'+Object.keys(RACES).map(r=>'<button class="btn sm'+(G.race===r?' on':'')+'" type="button" data-act="race" data-arg="'+r+'" aria-pressed="'+(G.race===r)+'">'+RACES[r].n+'</button>').join('')+'</div><p class="muted">'+RACES[G.race].d+' Troops of your own race cost 15% less to hire.</p>'+
    '<div class="lab">Name your hero and your band and raise your army\'s flag, or leave them for later</div>'+nameFields(NEW_NAMES)+// (ui/names.js)
    nav(['menu','main','Back'],['menu','past','Next, your past']));
  if(G.menu==='past')return showPanel('<div class="top"><h2>New game</h2><span class="muted">2 of 2, Your past, '+RACES[G.race].n+(NEW_NAMES.hero?', '+htmlText(cleanName(NEW_NAMES.hero)):'')+'</span></div>'+
    '<div class="lab">Choose your past, it decides your weapon, then your world</div><div class="cards origin-cards">'+Object.keys(BGS).map(k=>{const B0=BGS[k],w=B0.weapon?BASES[B0.weapon]:null;return '<button class="card origin-card" type="button" data-act="begin" data-arg="world:'+k+'">'+originArt(k)+'<strong>'+B0.n+'</strong><span class="gold">'+(w?w.n+', '+(w.kind==='ranged'?'Ranged':w.kind==='magic'?'Magic':'Melee'):'Bare hands, Unarmed')+' · '+B0.gold+' gold</span><span>'+B0.d+'</span></button>'}).join('')+'</div>'+
    (sv?'<p class="bad" style="font-size:13px">Starting a new game will replace your saved game when it next saves.</p>':'')+nav(['menu','hero','Back']));
  if(G.menu==='load')return showPanel('<div class="top"><h2>Load game</h2></div><div class="slots">'+slotRows('title')+'</div>'+(SAVE_SLOTS.some(oldSlot)?'<p class="muted">Saves made by an older version cannot be loaded (the world is made differently now): start a new game.</p>':'')+(sv?'':'<p class="muted">No saved game yet. The game saves itself each day and when you leave a town (Autosave); F6 saves at any time (Quick save); the menu (Esc) saves to a slot of your own.</p>')+back);
  if(G.menu==='settings')return showPanel(settingsPage()+back);
  if(G.menu==='exit')return showPanel('<h2 class="big">Ashmark</h2><p>Thanks for playing. You can close this tab now.</p>'+nav(['menu','main','Back to the menu']));
  hidePanel();G.modal=true;MainMenu.main(sv);// (the menu itself: no window, the game's input held)
}
// back to the main menu from a game (the Game Menu, the game over): the world let go (session.js dropWorld), the menu alone again
function toTitle(screen){dropWorld();showTitle(screen)}
/* Esc: close what can be closed; otherwise open the Game Menu (hub.js), which pauses everything and remembers the screen under it */
// screens Esc closes, and the action that closes each
// where you may save (the Game Menu and saveGame agree): anywhere calm, never mid-fight or mid-choice
const ESC_SAVE=['world','town','char','inv','skills','site','besiege'];
const ESC_CLOSE={help:'help-close',fullmap:'map-close',journal:'journal-close',quests:'quests-close',town:'leave',char:'char-close',inv:'inv-close',skills:'sk-close',site:'site-leave',besiege:'sg-leave'};
// Esc closes the window in front, one press at a time: its bottom bar's Back (an inner window back to the one behind it), else
// its way out (ui.js nav). A panel that only offers real choices (a fight, a perk, the fate of a holding) has no bar and is
// never chosen for you: Esc then pauses with the Game Menu, as it does once no window is left.
function escDismiss(){const q=QuestReward.esc();if(q)return q;const gc=GearCompare.esc();if(gc)return gc;if(ov.hidden)return null;return panel.querySelector('.nav [data-nav="back"]:not([disabled])')||panel.querySelector('.nav [data-nav="close"]:not([disabled]):not([data-noesc])')}
function onEscape(){
  uiSfx('back');
  if(G.mode==='esc'){const b=escDismiss();return b?act(b.dataset.act,b.dataset.arg):escAct('esc-resume')}// (the Game Menu: a page's Back, else Resume: hub.js)
  if(G.mode==='title'){const b=G.menu&&G.menu!=='main'&&escDismiss();if(b)return act(b.dataset.act,b.dataset.arg);if(G.menu&&G.menu!=='main')return menuAct('menu','main');return}
  if(G.place&&G.mode==='world'){G.place=null;toast('You stop placing.');return}
  const b=escDismiss();if(b)return act(b.dataset.act,b.dataset.arg);
  if(ESC_CLOSE[G.mode])return act(ESC_CLOSE[G.mode]);
  showEsc();
}
// text onto the clipboard: true once it is there (the browser's clipboard, else the old copy command); false if neither would
function copyText(t){const old=()=>{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();return ok};
  try{if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(t).then(()=>true,old)}catch(e){}return Promise.resolve(old())}
function menuAct(a,arg){
  if(a==='resume'){if(G.resume){const m=G.resume;G.resume=null;if(m==='town'&&G.town){G.mode='town';renderTown()}else{G.mode='world';hidePanel()}}return true}
  if(a==='wipe-ask'){G.wipeArmed=arg||latestSlot();showTitle('load');return true}
  if(a!=='menu')return false;
  G.wipeArmed=false;
  if(arg==='wiki'){try{window.open('wiki.html','_blank')}catch(e){}return true}
  if(arg==='exit'){try{window.close()}catch(e){}showTitle('exit');return true}
  if(arg==='new')worldSetupFresh();// (each visit a fresh seed: worldsetup.js)
  if(arg==='hero'){showTitle('new');const b=panel.querySelector('[data-act="race"].on');if(b)b.focus({preventScroll:true});return true}// (back from your past: your hero as you left him)
  showTitle(arg);const b=panel.querySelector('.card,button');if(b)b.focus({preventScroll:true});return true;
}
/* the game is over (the owner, 2026-10-22: your hero died on the road, of thirst, hunger, fever or frostbite: world/supply.js
   heroDies; the full design of death comes later): what killed her and the day; the bar: Load last save on the left (greyed with
   none), Back to the title on the right. Esc follows the bar. Nothing runs on behind it (world.js updateWorld) */
function showDeath(){const d=G.dead||{},sv=readSave(),why=WHY_SICK[d.why]||d.why||'your wounds';G.mode='dead';hideTip();
  showPanel('<div class="top"><h2>You have died</h2><span class="muted">Day '+d.day+'</span></div><div class="death"><p class="bad">You died of '+why+' on day '+d.day+'.</p>'+
    '<p class="muted">'+(sv?'Your last save: '+saveLine(sv)+'.':'There is no saved game to go back to.')+'</p></div>'+
    nav(['dead-load',null,'Load last save',sv?'':'No saved game'],['dead-title',null,'Back to the title']))}
onAct('dead-',a=>{if(a==='dead-load'){if(readSave())loadGame()}else if(a==='dead-title')toTitle()});
/* ---------- the buttons' sounds (audio.js): one listener hears every button, nav() bars and windows alike; what the press did
   picks the sound: gold changed hands, the coin; a refusal (a new message in red), the refusal; else a bottom bar's Back or way
   out, back; a primary button, confirm; any other, a click. (Before the first press there is no sound: nothing to work out) ---------- */
const uiSfx=n=>typeof sfx==='function'&&sfx(n);
document.addEventListener('click',e=>{if(typeof AUDIO==='undefined'||!AUDIO.ctx||AUDIO.muted)return;const b=e.target.closest&&e.target.closest('button,[data-act]');if(!b||b.disabled)return;
  const before=AUDIO.stats.played,kind=b.dataset.nav?'back':b.classList.contains('primary')?'confirm':'click',gold=P.gold,last=G.msgs[G.msgs.length-1];
  setTimeout(()=>{if(AUDIO.stats.played!==before)return;const fresh=G.msgs.slice(G.msgs.lastIndexOf(last)+1);uiSfx(P.gold!==gold?'coin':fresh.some(m=>m.cls==='bad')?'refused':kind)},0)},true);
