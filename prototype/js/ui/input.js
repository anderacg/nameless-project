'use strict';
// Keep quick taps visible after release, without changing actions or stealing focus.
{
 const timers=new WeakMap(),selector='button,.btn,[role="button"],input[type="button"],input[type="submit"]';
 document.addEventListener('click',e=>{
  const b=e.target.closest?.(selector);if(!b||b.matches(':disabled,[aria-disabled="true"]'))return;
  queueMicrotask(()=>{
   const target=b.isConnected?b:(b.id?document.getElementById(b.id):null);
   if(e.defaultPrevented||!target?.matches(selector)||target.matches(':disabled,[aria-disabled="true"]'))return;
   clearTimeout(timers.get(target));target.classList.add('ui-clicked');
   timers.set(target,setTimeout(()=>{target.classList.remove('ui-clicked');timers.delete(target)},180));
  });
 },true);
}
/* ---------- actions ---------- */
function act(a,arg){
  if(typeof Dice!=='undefined'&&Dice.pending)return;
  if(typeof Knack!=='undefined'&&Knack.now&&!a.startsWith('kn-'))return;// (a mini game up: its own buttons only, ui/knack.js)
  if(a==='begin')return begin(arg);
  if(settingAct(a,arg))return;// (the Settings buttons: ui.js)
  if(routeAct(a,arg)||menuAct(a,arg))return;
  if(a==='race'){G.race=arg;showTitle('new');const b=panel.querySelector('[data-act="race"].on');if(b)b.focus({preventScroll:true});return}
  if(a==='load')return loadGame(arg);
  if(a==='wipe')return wipeSave(arg);
  if(a==='fight'){const e=G.enc;return startBattle({enemies:e.list,tournament:false,lv:e.lv||1,deploy:true})}
  if(a==='auto')return autoResolve();
  if(a==='flee')return flee();
  if(a==='cont'){lootEnd();updateHUD(true);if(G.encAgain){const e=G.encAgain;G.encAgain=null;return startEncounter(e)}// (run down after withdrawing: face them again)
    if(Death.slain){toWorld();return Death.open()}// (slain by beasts: world/death.js)
    if(G.capture){toWorld();return showCapture()}if(KeepFight.due()){toWorld();return KeepFight.open()}if(KeepStand.due()){toWorld();return KeepStand.open()}if(Captivity.held){toWorld();return Captivity.open()}return toWorld()}// (taken captive: world/captivity.js)
  if(a==='leave'){G.town=null;return toWorld()}
  if(a==='back-town'){lootEnd();G.mode='town';renderTown();return}
  if(a==='lord-leave'&&G.mode==='dialog'&&G.town&&G.enc&&G.enc.ref&&G.enc.ref.inside===G.town.ref.name){G.enc=null;G.mode='town';renderTown();return}// (a court audience: back to the hall)
  if(a==='lord-leave'){const l=G.enc&&G.enc.ref;if(l)l.cool=3;G.enc=null;freeGrace(2);G.mode='world';hidePanel();return}
  if(a==='lord-attack'){const l=G.enc.ref;realmOf(l.fac).wrath('lord');log('You attack '+l.name+'. The '+FACS[l.fac].n+' is now hostile to you.','bad');return startEncounter({kind:'lord',ref:l,list:l.troops.slice(),mine:true})}
  if(a.startsWith('q-')){const tq=G.town&&G.town.ref;questAct(a,arg,G.mode==='town'?tq:null);if(a.startsWith('q-lord'))return;updateHUD(true);if(G.mode==='char')return renderChar();if(G.mode==='quests')return renderQuests();if(G.mode==='town')renderTown();return}
  if(charAct(a,arg))return;
  if(G.est&&G.mode==='dialog'&&estateFief(a,arg))return;// (your own estate's window on the map: its building buttons, estates.js)
  const t=G.town&&G.town.ref;if(t)return townAct(a,arg,t);// (the rest: a town's window and its tabs, town.js)
}
panel.addEventListener('click',e=>{if(e.target.closest('[data-recruit-field],[data-qty]'))return;const b=e.target.closest('[data-act]');if(b)act(b.dataset.act,b.dataset.arg)});
// (the barracks' group for a kind in your order: town.js Barracks, its Groups)
// (a town's order, or a camp's: ui/hiredesk.js)
function updateRecruitDraft(e){const field=e.target.dataset.recruitField||'',S=G.mode==='town'?G.town:G.mode==='site'&&G.site?G.siteHire:null;if(!field.startsWith('cartTarget:')||!S)return;
  const k=field.slice(11),v=e.target.value,c=S.cartTarget||(S.cartTarget={});if(v==='auto')delete c[k];else c[k]=v;if(G.mode==='town')renderTown();else showSite();
}
// (a typed amount: its act on change (Enter, or leaving the field), the arg before it if any: window.js railQty, the barracks' counts)
panel.addEventListener('change',e=>{const el=e.target.closest('[data-qty]');if(el)act(el.dataset.qty,(el.dataset.arg?el.dataset.arg+':':'')+el.value)});
panel.addEventListener('input',updateRecruitDraft);
panel.addEventListener('change',updateRecruitDraft);
panel.addEventListener('input',updateCompTransferDraft);
panel.addEventListener('change',updateCompTransferDraft);
document.addEventListener('click',e=>{
  const s=e.target.closest('[data-speed]');if(s){const n=+s.dataset.speed;setSpeed(n===TRAVEL_FAST&&G.speed===n?1:n)}// (Travel fast toggles)
  // (Withdraw on a touch screen: a first tap shows the way off the field (the orders drawer closing, so it can be seen) and is
  // held; a second, or Retreat now beside the preview, withdraws: orderpaths.js WithdrawView)
  const o=e.target.closest('[data-order]');if(o&&!(o.dataset.order==='withdraw'&&(e.pointerType==='touch'||window.mobileBattleHud?.enabled)&&withdrawView.tap()))setOrder(o.dataset.order);
  const g=e.target.closest('[data-grp]');if(g)selectGroup(g.dataset.grp,e.shiftKey);
  // (the order bar's formations and flags (a Shooting choice one of a cycle: commands.js), wherever the bar is made again: battlehud.js bhudInit)
  const f=e.target.closest('.borders [data-form]');if(f)setForm(f.dataset.form);
  const fl=e.target.closest('.borders [data-flag]');if(fl)stanceFlag(fl.dataset.flag);
});
bhudInit();// (the order bar, built from its tables: battlehud.js)
document.querySelectorAll('[data-bspeed]').forEach(b=>b.addEventListener('click',()=>setBattleSpeed(+b.dataset.bspeed)));
$('#bPause').addEventListener('click',()=>battlePause());
{const b=document.getElementById('bSkills');if(b)b.addEventListener('click',()=>setAutoSkills(!AUTOSK.on))}
$('#hpBtn').addEventListener('click',()=>setHpBars(!HPBARS.on));setHpBars(HPBARS.on);
$('#pause').addEventListener('click',togglePause);pauseUI();
// the dock's tiles: an icon over the name, the key in the corner
document.querySelectorAll('.dbtn[data-ico]').forEach(b=>{b.innerHTML=icon(b.dataset.ico,18)+'<span class="dl">'+b.textContent+'</span>'+(b.dataset.key?'<kbd>'+b.dataset.key+'</kbd>':'')});
$('#saveBtn').addEventListener('click',()=>saveGame(false,'quick'));
// the Game Menu, opened or closed (hub.js; the dock is hidden in battle, where Esc and Tab open it)
$('#menuBtn').addEventListener('click',menuKey);$('#bMenu').addEventListener('click',menuKey);// (the battle's own, for phones: the dock is hidden there)

$('#charBtn').addEventListener('click',()=>{if(G.mode==='char')act('char-close');else if(G.mode==='skills')act('sk-map');else openChar()});// (the Army window, its Skills view too)
$('#campBtn').addEventListener('click',()=>openRoadGuide());// (nearby adventures and camp recovery: world/roadguide.js)
$('#mapBtn').addEventListener('click',()=>fullMapKey());// (the full map opened, or closed: map.js)
$('#helpBtn').addEventListener('click',()=>{if(G.mode==='help')closeOver();else openHelp()});
$('#journalBtn').addEventListener('click',()=>journalKey());// (the Journal opened, or closed: journal.js)
$('#fsBtn').addEventListener('click',toggleFull);
// the map's zoom buttons (shown on the map only: style.css), each dimmed at its end of the range (core.js mapZoom)
$('#zoomIn').addEventListener('click',()=>{if(G.mode==='world'&&!G.modal)mapZoom(1)});$('#zoomOut').addEventListener('click',()=>{if(G.mode==='world'&&!G.modal)mapZoom(-1)});
$('#camHome').addEventListener('click',()=>{if(G.mode==='world'&&!G.modal||G.mode==='battle')CamFocus.back()});// (Back to me: the view home to your band, world/worldcamera.js)
// (beside it: the way back to the window that asked to be shown a place on the map (WorldCamera#show), and afar the map's Legend: ui/map.js)
$('#camBack').addEventListener('click',()=>{const b=MapCam.back;if(b&&G.mode==='world'&&!G.modal){MapCam.back=null;act(b[0],b[1])}});
$('#camLegend').addEventListener('click',()=>mapLegendOpen());
// (the zoom's buttons dimmed at its ends: the farthest the map's camera goes, core.js MAPZOOM.far)
function zoomUI(){const i=$('#zoomIn'),o=$('#zoomOut'),Z=MAPZOOM,s=Z.map?VS:Z.auto,C=MapCam;if(i)i.disabled=s>=Z.hi;if(o)o.disabled=C.live()?(C.afar?C.s:s)<=C.end+1e-6:s<=Z.lo}
zoomUI();
document.addEventListener('fullscreenchange',fitScreen);
$('#skillBtn').addEventListener('click',()=>{if(G.mode==='skills')act('sk-map');else openSkills()});// (your hero's Skills, in the Army window)
$('#invBtn').addEventListener('click',()=>{if(G.mode==='inv')act('inv-close');else openInv()});
/* the manual control's buttons (Attack, the skill slots, Dodge, Block), set aside for now with it (RTS command: battle.js)
$('#swing').addEventListener('click',swing);
document.querySelectorAll('[data-skill]').forEach(b=>b.addEventListener('click',()=>dodge()));
// (your hero's own slot bar only: the units' skill bar has data-slot buttons too, battlehud.js bhudSkills)
document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('#slotbar [data-slot]');if(s&&B)castSlot(+s.dataset.slot)});
const blk=$('#block');
blk.addEventListener('pointerdown',()=>{if(B)B.touchBlock=true});
['pointerup','pointerleave','pointercancel'].forEach(ev=>blk.addEventListener(ev,()=>{if(B)B.touchBlock=false}));
*/
/* ---------- input ---------- */
// (the minimap's tooltip: a click there opens the full map, map.js)
const MINI_TIP='<b>Map</b><small>Where you are, what you know of the land</small><span class="act">Click: the full map (M)</span>';
// (the click a press's letting go still sends, eaten once: the press that opened a window did its work, and on a phone that click
// lands on what the window put under the finger (the full map's zoom −); gone by the next press, or soon, if none comes)
function eatClick(){const eat=e=>{e.stopPropagation();e.preventDefault();off()},off=()=>{clearTimeout(t);document.removeEventListener('click',eat,true);document.removeEventListener('pointerdown',off,true)},t=setTimeout(off,600);
  document.addEventListener('click',eat,true);document.addEventListener('pointerdown',off,true)}
// (in the canvas's own pixels: the screen's game pixels (the world map's canvas has CVS of its own to one: core.js), or the
// battle's view (a battle drawn sharp: CVS of the canvas's to one, core.js bview))
function toCanvas(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*cv.width/r.width/CVS,y:(e.clientY-r.top)*cv.height/r.height/CVS}}
cv.addEventListener('pointermove',e=>{const p=toCanvas(e);G.mouse.x=p.x;G.mouse.y=p.y;G.mouse.in=true;G.mouse.type=e.pointerType;ringMove(e);
  // the tooltip: what is under the pointer on the map
  const tip=$('#tip');if(holdCardUp()&&e.pointerType==='touch')return;// (a long press's card stays until the next tap: below)
  if(G.mode!=='world'||G.modal||e.pointerType==='touch'||MapCam.afar){tip.hidden=true;if(G.mode!=='battle')cv.style.cursor='';return}
  const mini=!G.place&&fullMapHit(p);cv.style.cursor=mini?'pointer':'';// (over the minimap: it opens the full map, not what lies under it)
  const w=MapCam.at(p),o=!mini&&pickAt(w.x,w.y),h=mini?MINI_TIP:o&&tipFor(o)||rumourTip(w.x,w.y)||trackTip(w.x,w.y);if(!h){tip.hidden=true;return}// (nothing there: a rumour's "?", news.js; else tracks you see, world/tracks.js)
  tip.innerHTML=h;tip.classList.remove('hold');tip.hidden=false;const r=cv.getBoundingClientRect(),x=e.clientX-r.left+16,y=e.clientY-r.top+14,[ox,oy]=tipOver(tip);
  tip.style.left=Math.max(ox,Math.min(x,r.width-tip.offsetWidth-6))+'px';tip.style.top=Math.max(oy,Math.min(y,r.height-tip.offsetHeight-6))+'px'});
// (px a card's banner tab stands out past its left and top edges (ui.js tipFlag): kept on the screen with it)
const tipOver=tip=>{const f=tip.querySelector('.tipflag');return f?[Math.max(0,-f.offsetLeft),Math.max(0,-f.offsetTop)]:[0,0]};
cv.addEventListener('pointerleave',()=>{ringDrop();G.mouse.in=false;if(!holdCardUp())hideTip();if(B)B.hov=null;cv.style.cursor=''});
cv.addEventListener('pointerdown',e=>{
  const p=toCanvas(e);G.mouse.x=p.x;G.mouse.y=p.y;G.mouse.in=true;G.mouse.type=e.pointerType;
  if(ActionRing.now){const o=partyAgain(p);ringTapOut();if(o)worldApproach(o);return}// (the action ring open: a press outside it only closes it, ring.js; on the party whose ring a click just opened, it approaches it: partyAgain)
  if(G.modal)return;
  if(G.mode==='world'&&!G.place&&e.button===0&&fullMapHit(p)){if(fullMapOpen())eatClick();return}// (a click or a tap on the minimap: the full map, map.js; the click its letting go still sends goes nowhere)
  if(e.pointerType==='touch'&&touchDown(e,p))return;// (a finger in battle or on the map: below; it acts when it lifts)
  if(G.mode==='world'){const {x:wx,y:wy}=MapCam.at(p);if(G.place){if(e.button===2){G.place=null;toast('You stop placing.')}else placeClick(wx,wy);return}if(P.stay)return HighCommand.tap(wx,wy)||stayClick(wx,wy);if(heroKept())return MapCam.afar||HighCommand.tap(wx,wy)||Captive.tap(wx,wy);// (held, or lying where you fell: no order of yours moves you: world/captive.js)
    if(e.button===0)ringPress(e,wx,wy);else if(HighCommand.army()!==P&&HighCommand.army()&&HighCommand.tap(wx,wy)){}else if(MapCam.afar)FarView.tap(wx,wy);else worldMove(wx,wy)}// (the left button: nothing yet; let go, you travel (on a party, its ring: worldGo); held still, the action ring: ring.js. The right one travels, or chases, at once)
  // battle: RTS command (commands.js): left-click or drag to select, right-click to move or attack (a touch: select, then a
  // second touch sends them)
  // (the camera, camera.js: the middle button pans, a click on the small map looks there; every point is on the field)
  else if(G.mode==='battle'&&B){const mh=miniHit(p),q=toField(p);
    if(e.button===0&&B.rdrag){B.rdrag=null;return}// (a left-click during a right-drag calls it off: dragCancel below)
    if(e.button===1&&B.cam){e.preventDefault();B.cam.drag={x:p.x,y:p.y}}
    else if(mh&&e.button===0)camCentre(mh.x,mh.y);
    else if(e.button===2&&e.pointerType==='mouse'){B.rdrag={x0:q.x,y0:q.y,x1:q.x,y1:q.y,shift:e.shiftKey};if(e.ctrlKey)B.rdrag.am=true}// (let go: an order, or a line if dragged; Ctrl: an attack-move)
    else if(e.pointerType!=='mouse'&&B.sel!=='all'&&selGroups().length&&!rtsUnitAt(q.x,q.y,0))rtsOrder(q.x,q.y)
    else if(e.button===0&&B.works&&!rtsUnitAt(q.x,q.y,0)&&B.works.aimAt(q.x,q.y)){}// (a click on a siege's wall, no man there: your engines' mark, battle/ringworks.js)
    else if(e.button===0)B.box={x0:q.x,y0:q.y,x1:q.x,y1:q.y,add:e.shiftKey}
    /* the manual control, set aside for now: if(e.pointerType==='mouse'){if(e.button===2)shove();else if(e.button===0){if(isBow())drawStart();else swing()}}else B.mt={x:p.x,y:p.y} */}
});
cv.addEventListener('contextmenu',e=>e.preventDefault());
// the bow: let go of the button (anywhere) to shoot; the wheel sets the angle
window.addEventListener('pointerup',e=>{if(e.pointerType==='touch'&&touchUp(e))return;if(e.button===0&&ringUp(e))return;
  if(e.button===1&&B&&B.cam&&B.cam.drag){B.cam.drag=null;return}
  if(e.button===2&&B&&B.rdrag){const d=B.rdrag;B.rdrag=null;
  if(Math.hypot(d.x1-d.x0,d.y1-d.y0)>=FORM_DRAG)formDragTo(d.x0,d.y0,d.x1,d.y1,{amove:d.am});
  else{const L=B.lastRc,now=performance.now(),dbl=!!L&&now-L.t<350&&Math.hypot(L.x-d.x0,L.y-d.y0)<16;B.lastRc={t:now,x:d.x0,y:d.y0};rtsOrder(d.x0,d.y0,{queue:d.shift,run:dbl,amove:d.am})}return}
  if(e.button===0&&B&&B.box){const b=B.box;B.box=null;if(Math.hypot(b.x1-b.x0,b.y1-b.y0)<5&&!b.add)battleTap(b.x1,b.y1);else rtsSelect(b.x0,b.y0,b.x1,b.y1,b.add)}/* (the bow, set aside:) if(e.button===0&&B&&B.draw)drawRelease() */});
cv.addEventListener('pointermove',e=>{if(G.mode!=='battle'||!B)return;const p=toCanvas(e);
  {const q=toField(p);B.hov=q;{const ic=iconAt(q.x,q.y);B.iconHov=ic?ic.g:null}cv.style.cursor=B.amArm||selGroups().length&&rtsUnitAt(q.x,q.y,1)?'crosshair':rtsUnitAt(q.x,q.y,0)?'pointer':''}// (what you point at: a ring, battlehud.js)
  if(B.cam&&B.cam.drag){camPan(B.cam.drag.x-p.x,B.cam.drag.y-p.y);B.cam.drag={x:p.x,y:p.y};return}// (middle-drag: pan)
  if(B.rdrag&&e.pointerType==='mouse'&&e.buttons&1){B.rdrag=null;return}// (the left button pressed mid right-drag comes as a move: called off)
  if(B.box||B.rdrag){const q=toField(p),o=B.box||B.rdrag;o.x1=q.x;o.y1=q.y}});
// a drag under way in battle called off (Esc; a left-click during a right-drag; a second finger: touchDown): the line ghost,
// the box or the finger's press gone, nothing sent, the selection kept; letting go after it does nothing. True if there was one
function dragCancel(){if(G.mode!=='battle'||!B||!(B.rdrag||B.box||TOUCH.lp))return false;touchDrop();B.rdrag=null;B.box=null;return true}
// Ordinary battle clicks and taps share intent. Modifier/box selection stays with rtsSelect.
function battleTap(x,y){if(!B||G.mode!=='battle'||G.modal||B.over)return false;if(B.delve?.tap(x,y))return true;
  // (casual command: a tap picks your groups, the armies and beasts round the ring still to be drawn in; no moves or targets)
  if(Casual.on()){if(!WorldCombat.click(x,y,true))rtsSelect(x,y,x,y,false);return true}
  if(WorldCombat.click(x,y)||WorldCombat.move(x,y))return true;
  if(B.amArm||!rtsUnitAt(x,y,0)&&selGroups().length)rtsOrder(x,y);else rtsSelect(x,y,x,y,false);return true;
}
// the map's click or tap (ring.js ringUp, touchUp): on another party, its ring (partyRing); else worldMove
function worldGo(wx,wy){
  if(G.mode!=='world'||G.modal)return;
  if(heroKept()&&!MapCam.afar)return HighCommand.tap(wx,wy)||Captive.tap(wx,wy);
  if(HighCommand.tap(wx,wy))return;// (an army of yours chosen, or told where to go: ui/highcommand.js)
  if(MapCam.afar)return FarView.tap(wx,wy);// (the map from afar: a holding's mark, or the land there, known or not: gfx/farview.js)
  // (seamless: a foe clicked or tapped is attacked at once; held, its ring: Attack, Talk, Follow, Look: ring.js ringOpen)
  {const o=pickAt(wx,wy);if(SEAMLESS.on&&o&&wuiKind(o)==='foe'&&!o.fight){Talk.clear();return worldApproach(o)}}
  const o=pickAt(wx,wy);if(!o&&WallWalk.tap(wx,wy))return;// (on a wall's walk or its stairs: up onto it, world/wallwalk.js)
  if(!partyRing(o,wx,wy))worldMove(wx,wy);
}
// travel to a point, or meet what is there (Follow ends: world.js followStop)
// (a new trip: by road, if that mode is on, asks again whether a road is near: world.js byRoadTo)
function worldMove(wx,wy){companyRules.cancel();followStop();Talk.clear();G.pitch=null;G.byRoad=null;if(!(clickAt(wx,wy)||G.chase)){const x=clamp(wx,8,MW*TILE-8),y=clamp(wy,8,MH*TILE-8);if(UnknownLand.at(x,y))UnknownLand.go(x,y);else{const s=Router.open(x,y,P);P.tx=s.x;P.ty=s.y;P.stuck=0;Provinces.warn(P.tx,P.ty)}}wuiClick(wx,wy)}// (a deadly province ahead: its warning, world/provinces.js)// (the click's ripple: worldui.js)
/* a click or a tap on another party (the owner, 2026-10-23: Follow "can be used when you click at the other unit in the world
   map"): its ring at it (ActionRing; supply.js partyRingItems: Approach, today's chase, Follow, Look), nothing done yet; Esc or a
   press elsewhere closes it (ring.js). A second press on it within PARTY_CLICK.dbl ms (a double click or tap) approaches it at
   once, as one click did before. Which: world.js FOLLOW.kinds, not in a fight (a click on a fight meets it). last: the ring a
   click opened, its party, when. At (wx, wy), where you clicked it (the owner, 2026-11-01: a big army clicked on its flank opened its
   ring far off at its middle); none given, at the party. Up by the land's lift there, where it is drawn (worldterrain.js liftAt) */
const PARTY_CLICK={dbl:400,r:16,last:null};
function partyRing(o,wx,wy){if(!o||!(FOLLOW.kinds.includes(objKind(o))||SEAMLESS.on&&objKind(o)==='monster')||o.fight||G.mode!=='world'||G.modal)return false;
  const at=Number.isFinite(wx)&&Number.isFinite(wy),x=at?wx:o.x,y=at?wy:o.y-6,L=typeof liftAt==='function'?liftAt(x,at?y:o.y):0,r=cv.getBoundingClientRect(),cx=r.left+(x-G.cam.x)*r.width/VW,cy=r.top+(y-L-G.cam.y)*r.height/VH,items=partyRingItems(o,cx,cy);if(!items.length)return false;
  const R=new ActionRing(cx,cy,items).open();PARTY_CLICK.last={R,o,t:performance.now()};return true}
// (a press at canvas point p with a ring open: the party it is on, if a click opened that ring on it within PARTY_CLICK.dbl ms)
function partyAgain(p){const q=PARTY_CLICK.last;PARTY_CLICK.last=null;if(!q||ActionRing.now!==q.R||performance.now()-q.t>PARTY_CLICK.dbl||G.mode!=='world'||G.modal||!objKind(q.o))return null;
  const {x:wx,y:wy}=MapCam.at(p);return pickAt(wx,wy)===q.o||Math.hypot(wx-q.o.x,wy-q.o.y)<PARTY_CLICK.r?q.o:null}
// its ring's Approach (or the double click): today's chase of o, or met at once beside it (world.js approach)
function worldApproach(o){companyRules.cancel();followStop();G.pitch=null;G.byRoad=null;approach(o);wuiClick(o.x,o.y)}
/* ---------- touch (a phone on its side): Pointer Events with pointerType 'touch' only; the mouse, pen and keys above are as they were.
   Battle: a tap selects and a tap again sends, as before (now when the finger lifts); a long press (TOUCH.hold ms, the finger
   within TOUCH.slop CSS px) sends the selection there, or onto the enemy under it; a long press then a drag lays the line, as a
   right-drag does (where, how wide, facing); a drag before it pans the view, and a press again at once (a double press, within
   TOUCH.dbl ms and TOUCH.near CSS px of a tap) then a drag boxes groups (the owner, 2026-12-10: "to enable drag selection, you
   have to double press the screen. So, normal dragging will move the camera"). Two fingers: pinch to zoom about their middle,
   move both to pan; a second finger calls off whatever the first was doing, and a pinch never selects or orders.
   Map: a tap travels when the finger lifts (as a click does when the button is let go: ring.js); a long press opens the action ring
   (its Look shows the card of what is there, which the next tap puts away, travelling nowhere) ---------- */
// hold: ms to a long press; slop: CSS px a finger may wander in it; ring: the filling ring's radius (CSS px, round the finger);
// dbl, near: a battle's double press (ms from a tap's lift, CSS px from it); last: that tap
const TOUCH={hold:450,slop:10,ring:34,dbl:350,near:40,last:null,pts:new Map(),lp:null,pinch:null,spent:new Set()};
const touchSpan=()=>{const [a,b]=[...TOUCH.pts.values()];return Math.max(1,Math.hypot(a.cx-b.cx,a.cy-b.cy))};// (two fingers apart, CSS px: the map's pinch)
// (the two fingers' middle, CSS px from the screen's middle: what the map's pinch turns about, world/worldcamera.js)
const touchOff=()=>{const [a,b]=[...TOUCH.pts.values()],r=cv.parentElement.getBoundingClientRect();return{x:(a.cx+b.cx)/2-r.left-r.width/2,y:(a.cy+b.cy)/2-r.top-r.height/2}};
const touchMid=()=>{const [a,b]=[...TOUCH.pts.values()];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}};
const holdCardUp=()=>{const t=$('#tip');return!!t&&!t.hidden&&t.classList.contains('hold')};
// the pinch begun, or begun again from where the fingers are now: the map's, or a fight's on it (MapCam's: map), or a field's
// (hands: in the 3D view, what two fingers are at is not told yet: gfx/world3d.js World3D.hands)
function touchPinch(){const T=TOUCH,map=G.mode==='world'||MapCam.live()&&!!B?.world,wait=World3D.hands()==='wait';
  if(map){T.pinch={map,wait,d0:touchSpan()};MapCam.pinchStart(touchOff(),T.pinch.d0)}else{const m=touchMid();T.pinch={wait,d0:m.d,z0:B.cam?B.cam.z:1,w:toField(m)}}}
// the press under way (TOUCH.lp) dropped: its box or line gone, nothing sent
function touchDrop(){const l=TOUCH.lp;if(!l)return;clearTimeout(l.timer);TOUCH.lp=null;if(l.pan&&l.mode==='world')MapCam.release();if(l.mode==='battle'&&B&&B===l.B){if(l.box)B.box=null;if(l.armed)B.rdrag=null}}
function touchDown(e,p){const T=TOUCH,id=e.pointerId;
  if(e.isPrimary&&T.pts.size){touchDrop();T.pts.clear();T.spent.clear();T.pinch=null}// (the first finger of a new touch: anything a lost lift left behind goes)
  if(G.mode==='world'){if(holdCardUp()){hideTip();touchDrop();T.pts.set(id,p);T.spent.add(id);return true}if(G.place||P.stay)return false;// (the card up: this tap only puts it away)
    p.cx=e.clientX;p.cy=e.clientY;T.pts.set(id,p);if(T.pts.size>1){touchDrop();T.spent.add(id);if(T.pts.size===2){for(const k of T.pts.keys())T.spent.add(k);touchPinch()}return true}// (two fingers: a pinch, never a tap: zooms the map, touchMove)
    {const w=MapCam.at(p);T.lp={id,mode:'world',cx:e.clientX,cy:e.clientY,wx:w.x,wy:w.y,t0:performance.now()}}touchTimer();return true}
  if(G.mode!=='battle'||!B)return false;p.cx=e.clientX;p.cy=e.clientY;T.pts.set(id,p);
  if(T.pts.size===2){touchDrop();for(const k of T.pts.keys())T.spent.add(k);touchPinch();return true}
  if(T.pts.size>2){T.spent.add(id);return true}
  {const mh=miniHit(p);if(mh){camCentre(mh.x,mh.y);T.spent.add(id);return true}}// (the small map: look there)
  const now=performance.now(),L=T.last,dbl=!!L&&L.B===B&&now-L.t<=T.dbl&&Math.hypot(e.clientX-L.cx,e.clientY-L.cy)<=T.near;T.last=null;
  T.lp={id,mode:'battle',B,cx:e.clientX,cy:e.clientY,q:toField(p),px:p.x,py:p.y,dbl,t0:now};touchTimer();return true}
function touchTimer(){const l=TOUCH.lp;l.timer=setTimeout(()=>touchTick(performance.now()),touchHold(l)+5)}
// (a press's time: the map's ring, RING.hold, ring.js; the battle's order, TOUCH.hold)
const touchHold=l=>l.mode==='world'?RING.hold:TOUCH.hold;
// the press comes due at time now (its timer; a move or the lift if the timer is late): in battle the order is armed (a line
// to drag from there), on the map the action ring opens there (ring.js; its Look shows the card of what is under it; nothing
// to do there: the lift still travels)
function touchTick(now){const l=TOUCH.lp;if(!l||l.armed||l.box||l.pan||l.off||now-l.t0<touchHold(l))return false;
  if(l.mode==='battle'){if(B!==l.B||G.mode!=='battle'){touchDrop();return false}l.armed=true;B.box=null;B.rdrag={x0:l.q.x,y0:l.q.y,x1:l.q.x,y1:l.q.y,shift:false}}
  else{if(!(G.mode==='world'&&!G.modal&&!heroKept()&&ringOpen(l.cx,l.cy,l.wx,l.wy))){l.off=true;return false}l.armed=true}
  try{if(navigator.vibrate)navigator.vibrate(12)}catch(err){}return true}
function touchMove(e,p){const T=TOUCH,pt=T.pts.get(e.pointerId);if(!pt)return;pt.x=p.x;pt.y=p.y;pt.cx=e.clientX;pt.cy=e.clientY;
  // (two fingers in the 3D view: sliding up or down together they tilt it, and it neither pans nor zooms; else it does, from where they
  //  were when that was clear)
  if(T.pinch&&T.pts.size>=2){const h=World3D.hands();if(h==='wait'||h==='tilt'){T.pinch.wait=true;return}if(T.pinch.wait)touchPinch()}
  // (the map: its zoom follows the fingers, about their middle (world/worldcamera.js WorldCamera#pinchMove); the tests' fixed view: a
  //  step in or out each time the fingers are MAPZOOM.PINCH times as far apart, or as near, as at the last step)
  if(T.pinch&&T.pinch.map){if(T.pts.size>=2&&(G.mode==='world'&&!G.modal||G.mode==='battle'&&B?.world)){const d=touchSpan(),r=d/T.pinch.d0;if(MapCam.live())MapCam.pinchMove(touchOff(),d);else if(r>=MAPZOOM.PINCH||r<=1/MAPZOOM.PINCH){mapZoom(r>1?1:-1);T.pinch.d0=d}}return}
  if(T.pinch){if(T.pts.size>=2&&B&&G.mode==='battle'){const m=touchMid();if(B.world){const r=m.d/T.pinch.d0;if(r>=MAPZOOM.PINCH||r<=1/MAPZOOM.PINCH){camZoom(r>1?1:-1);T.pinch.d0=m.d;T.pinch.z0=B.cam.z;T.pinch.w=toField(m)}else camPinch(T.pinch.w,T.pinch.z0,m.x,m.y)}else camPinch(T.pinch.w,T.pinch.z0*m.d/T.pinch.d0,m.x,m.y)}return}
  const l=T.lp;if(!l||l.id!==e.pointerId)return;
  if(l.pan&&l.mode==='world'){MapCam.pan(e.clientX-l.px,e.clientY-l.py);l.px=e.clientX;l.py=e.clientY;return}// (the map's view follows the finger)
  if(l.pan){if(B===l.B){camPan(l.px-p.x,l.py-p.y);l.px=p.x;l.py=p.y}return}// (the view follows the finger)
  touchTick(performance.now());
  if(l.armed||l.box||Math.hypot(e.clientX-l.cx,e.clientY-l.cy)<=T.slop)return;
  if(l.mode==='world'){l.off=true;if(MapCam.live()&&G.mode==='world'&&!G.modal){l.pan=true;l.px=e.clientX;l.py=e.clientY;MapCam.grab()}return}// (wandered: no card; a drag, the view goes with the finger and you travel nowhere; the tests' fixed view: the lift still travels to where it went down)
  if(B!==l.B)return;
  if(l.dbl){l.box=true;const q=toField(p);B.box={x0:l.q.x,y0:l.q.y,x1:q.x,y1:q.y,add:false};return}// (a double press: the box)
  l.pan=true;camPan(l.px-p.x,l.py-p.y);l.px=p.x;l.py=p.y}// (a plain drag: the view)
// a finger lifts (cancel: the browser took it): what the press was comes about; true when it was a touch of ours
function touchUp(e,cancel){const T=TOUCH,id=e.pointerId;if(!T.pts.has(id))return false;const m=T.pinch&&!T.pinch.map&&T.pts.size===2?touchMid():null;T.pts.delete(id);
  if(T.pinch&&T.pts.size<2){if(T.pinch.map)MapCam.pinchEnd();T.pinch=null;if(m&&B&&G.mode==='battle')camSettle(m.x,m.y)}// (a battle's pinch let go: drawn sharp, onto a zoom's stop, camera.js)
  if(T.spent.delete(id))return true;const l=T.lp;if(!l||l.id!==id)return true;
  if(cancel){touchDrop();return true}touchTick(performance.now());clearTimeout(l.timer);T.lp=null;
  if(l.mode==='world'){if(l.pan)MapCam.release();else if(l.armed)ringUp(e);else if(G.mode==='world'&&!G.modal)worldGo(l.wx,l.wy);return true}// (let go over a ring's button: picked)
  if(B!==l.B||G.mode!=='battle')return true;const q=l.q;
  if(l.armed){const d=B.rdrag;B.rdrag=null;if(d&&Math.hypot(d.x1-d.x0,d.y1-d.y0)>=FORM_DRAG)formDragTo(d.x0,d.y0,d.x1,d.y1);else rtsOrder(q.x,q.y);return true}
  if(l.box){const b=B.box;B.box=null;if(b)rtsSelect(b.x0,b.y0,b.x1,b.y1,false);return true}
  if(l.pan)return true;
  T.last={t:performance.now(),cx:l.cx,cy:l.cy,B};battleTap(q.x,q.y);return true}// (a tap: as it always was; a press again soon after it is a double press)
cv.addEventListener('pointermove',e=>{if(e.pointerType==='touch')touchMove(e,toCanvas(e))});
window.addEventListener('pointercancel',e=>{if(e.pointerType==='touch')touchUp(e,true);else if(RING.press?.id===e.pointerId)ringDrop()});
// anything else pressed puts the card away
document.addEventListener('pointerdown',e=>{if(e.target!==cv&&holdCardUp())hideTip()},true);
// the screen's safe area (clear of a notch, rounded corners, a home bar), CSS px: style.css --sa-*, read off the HUD layer's
// padding (its children are placed against its padding box, so the padding moves nothing)
// (kept while the window keeps its size and the page its own style (--sa-* set by hand), read again at least each second: read each frame (render.js, the minimap's place), the
// style worked out afresh cost a phone's battle frame a ms; the owner, 2026-11-15: "fix the battle performance")
// (its own style: the four --sa-* alone, SAFE_SET. The whole of it as text was the key, and it holds the ink look's three pictures
// (ui/inkhud.js: data URLs), made and compared on every call: 0.2 ms of every frame on a desktop, the most of the minimap's place;
// the owner, 2026-12-19: "Can you make movement smooth and not look lagging?")
let SAFE_IN=null;const SAFE_SET=['--sa-t','--sa-r','--sa-b','--sa-l'];
function safeInsets(){const rs=document.documentElement.style,now=performance.now();let k=innerWidth+'x'+innerHeight;for(const n of SAFE_SET)k+='|'+rs.getPropertyValue(n);
  if(SAFE_IN&&SAFE_IN.k===k&&now-SAFE_IN.at<1000)return SAFE_IN.v;
  const h=$('.hudlayer'),s=h&&getComputedStyle(h),n=v=>parseFloat(v)||0,v=s?{t:n(s.paddingTop),r:n(s.paddingRight),b:n(s.paddingBottom),l:n(s.paddingLeft)}:{t:0,r:0,b:0,l:0};SAFE_IN={k,at:now,v};return v}
// the card: over the finger (not under it), kept on the screen and in its safe area; 'Tap' where the tooltip says 'Click'
// a finger held on a button and let go on it still presses it (phones drop the click of a held tap), as does a quick tap the browser
// gave up for a scroll that hardly moved; not a battle card's, whose
// long press shows its card (battlehud.js)
{let down=null,pend=null;
 document.addEventListener('pointerdown',e=>{const b=e.pointerType==='touch'&&e.target.closest('button:not(.ucard)');down=b?{b,x:e.clientX,y:e.clientY,t:performance.now()}:null},true);
 document.addEventListener('click',()=>{if(pend)pend.clicked=true},true);
 document.addEventListener('pointerup',e=>{const h=down;down=null;if(!h||e.pointerType!=='touch'||performance.now()-h.t<TOUCH.hold||Math.hypot(e.clientX-h.x,e.clientY-h.y)>TOUCH.slop||document.elementFromPoint(e.clientX,e.clientY)?.closest('button')!==h.b)return;
  pend=h;setTimeout(()=>{if(!h.clicked&&!h.b.disabled&&h.b.isConnected)h.b.click();if(pend===h)pend=null},80)},true);
 // (and a quick tap the browser cancelled to begin a scroll, the finger hardly moved (under TOUCH.slop): the browser sends no click,
 // so it is pressed here)
 document.addEventListener('pointermove',e=>{if(down&&e.pointerType==='touch'){down.mx=e.clientX;down.my=e.clientY}},true);
 document.addEventListener('pointercancel',e=>{const h=down;down=null;if(!h||e.pointerType!=='touch'||performance.now()-h.t>TOUCH.hold||Math.hypot((h.mx??h.x)-h.x,(h.my??h.y)-h.y)>TOUCH.slop)return;if(!h.b.disabled&&h.b.isConnected)h.b.click()},true)}
function holdCard(h,cx,cy){const tip=$('#tip'),r=cv.getBoundingClientRect(),sa=safeInsets();tip.innerHTML=h.replace(/>Click:/g,'>Tap:');tip.classList.add('hold');tip.hidden=false;
  const w=tip.offsetWidth,ht=tip.offsetHeight,x=cx-r.left,y=cy-r.top,up=y-ht-TOUCH.ring,[ox,oy]=tipOver(tip),L=6+sa.l+ox,T=6+sa.t+oy;
  tip.style.left=clamp(x-w/2,L,Math.max(L,r.width-w-6-sa.r))+'px';tip.style.top=(up>=T?up:clamp(y+TOUCH.ring,T,Math.max(T,r.height-ht-6-sa.b)))+'px'}
// iOS Safari ignores user-scalable=no: a pinch begun on the HUD or a window would zoom the whole page. Its own gesture events
// (iOS only; other browsers never send them) are stopped; the game's pinch reads pointers and windows still scroll (style.css
// touch-action)
['gesturestart','gesturechange'].forEach(t=>document.addEventListener(t,e=>{if(e.cancelable)e.preventDefault()},{passive:false}));
// The long press progress over the finished frame (render.js frame): a ring round the finger, wider than it, gold, red on an
// enemy; full once armed. From 90 ms, so a quick tap shows nothing
function drawTouchHold(now=performance.now()){const l=TOUCH.lp;if(!l||G.mode!=='battle'||G.modal||l.mode!=='battle'||l.B!==B||l.box||l.off)return false;const t=now-l.t0;if(!l.armed&&t<90)return false;
  const r=cv.getBoundingClientRect();if(!r.width||!r.height)return false;const x=l.cx-r.left,y=l.cy-r.top,R=TOUCH.ring,col=rtsUnitAt(l.q.x,l.q.y,1)?'255,106,90':'232,185,74',f=l.armed?1:clamp(t/TOUCH.hold,0,1);
  ctx.save();try{ctx.setTransform(cv.width/r.width,0,0,cv.height/r.height,0,0);ctx.lineWidth=3;ctx.lineCap='round';ctx.strokeStyle='rgba(10,12,18,.45)';ctx.beginPath();ctx.arc(x,y,R,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle='rgba('+col+','+(l.armed?1:.85)+')';ctx.beginPath();ctx.arc(x,y,R,-Math.PI/2,-Math.PI/2+f*Math.PI*2);ctx.stroke();
    if(l.armed){ctx.fillStyle='rgba('+col+',.9)';ctx.beginPath();ctx.arc(x,y,2.5,0,Math.PI*2);ctx.fill()}
  }finally{ctx.restore()}return true;
}
// the wheel zooms the battle toward the cursor (camera.js camWheel); on the map a step a notch, one each MAPZOOM.WHEEL ms at most (core.js)
cv.addEventListener('wheel',e=>{if(G.mode==='battle'&&B&&!G.modal){e.preventDefault();const p=toCanvas(e);camWheel(e.deltaY,e.ctrlKey,p.x,p.y)}
  else if(G.mode==='world'&&!G.modal&&e.deltaY){e.preventDefault();const now=performance.now(),r=cv.parentElement.getBoundingClientRect(),o={x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2};
    if(e.ctrlKey&&MapCam.live())MapCam.wheel(o,e.deltaY);// (a trackpad's pinch: the zoom follows it, about the pointer)
    else if(now-MAPZOOM.wt>=MAPZOOM.WHEEL){MAPZOOM.wt=now;MapCam.step(e.deltaY<0?1:-1,o)}}},{passive:false});
// the arrow keys pan while held
window.addEventListener('keyup',e=>{if(B&&B.cam){const k=keyOf(e);if(k.startsWith('arrow'))B.cam.keys[k]=false}});
window.addEventListener('blur',()=>{ringDrop();touchDrop();TOUCH.pts.clear();TOUCH.spent.clear();TOUCH.pinch=null;if(B&&B.cam)B.cam.keys={}});
/* (the bow's angle on the wheel, set aside with the manual control:) cv.addEventListener('wheel',e=>{if(G.mode==='battle'&&B&&isBow()){e.preventDefault();bowRangeStep(e.deltaY<0?15:-15)}},{passive:false}); */
// keys are read by physical position (e.code), so WASD and the hotkeys work on any keyboard layout, Thai included
function keyOf(e){const c=e.code||'';
  if(c.startsWith('Key'))return c.slice(3).toLowerCase();if(c.startsWith('Digit'))return c.slice(5);if(c.startsWith('Numpad')&&/\d$/.test(c))return c.slice(-1);
  if(c.startsWith('Arrow'))return c.toLowerCase();if(c.startsWith('Shift'))return 'shift';if(c==='Escape')return 'escape';return (e.key||'').toLowerCase()}
window.addEventListener('keydown',e=>{
  if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  const k=keyOf(e);
  if(typeof Knack!=='undefined'&&Knack.key(k,true,e)){e.preventDefault();e.stopPropagation();return}// (a mini game: ui/knack.js)
  if(typeof Dice!=='undefined'&&Dice.key(k)){e.preventDefault();e.stopPropagation();return}// (the dice up (ui/dice.js): the key is theirs, till you close them)
  if(e.key==='F6'){e.preventDefault();saveGame(false,'quick');return}
  if(k==='tab'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey&&!G.modal&&['world','battle'].includes(G.mode)){e.preventDefault();if(!e.repeat)menuKey();return}// Tab: the Game Menu (hub.js; in a window, the menu too, Tab moves between its buttons)
  if(k==='escape'){e.preventDefault();if(window.battleArmyHud?.close()||window.mobileBattleHud?.close()||SiegePlan.esc()||window.mobileWorldHud?.close()||ActionRing.close()||HighCommand.drop()||dragCancel()||G.mode==='world'&&!G.modal&&MapCam.away()&&MapCam.home())uiSfx('back');else if(G.mode==='battle'&&B&&B.amArm){armAttackMove(false);uiSfx('back')}else onEscape();return}// (a drag first, then an armed attack-move: Esc calls it off and nothing else)
  if(k==='m'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){if(!e.repeat){if(e.shiftKey)toggleMute();else if(G.mode==='battle'&&B){if(!KITS.keys2)shootingCycle()}else fullMapKey()}return}// M: the full map (map.js), in battle free (step 1's keys: the Shooting stance's next choice, commands.js); Shift+M: the sound off or on, anywhere (ui.js)
  if(/^[0-9]$/.test(k)&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&G.mode!=='battle'&&(railKey(k)||railActKey(k)||Conversation.key(k))){e.preventDefault();return}// a number: a place on the window's rail (window.js), a choice on a story's page (story/choice.js), or a reply in a talk (story/conversation.js)
  if(/^[qwer]$/.test(k)&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&G.mode!=='battle'&&railActKey(k)){e.preventDefault();return}// Q, W, E, R: the window's key actions (window.js)
  if(G.mode==='battle'&&B){
    // the battle's speed: Space pauses (orders still go: a tactical pause), [ and ] slow it down and speed it up
    if(e.code==='Space'){e.preventDefault();if(!e.repeat)battlePause();return}
    if(!e.repeat&&(k==='['||k===']')){battleSpeedStep(k==='['?-1:1);return}
    // 1–9/0 select the ten army cards; Ctrl stores an override selection. Double-tap centres the camera.
    const twice=()=>{const now=performance.now(),L=B.lastKey;B.lastKey={k,t:now};if(L&&L.k===k&&now-L.t<BCAM.dbl)camLookAt(selGroups())};
    if(!e.repeat&&k==='a'&&(e.ctrlKey||e.metaKey)){e.preventDefault();B.sel='all';setOrderUI();return}// Ctrl+A: every group (a click on empty ground selects none)
    if(!e.repeat&&/^[0-9]$/.test(k)){e.preventDefault();ctrlGroup(k,e.ctrlKey||e.metaKey);if(!e.ctrlKey&&!e.metaKey)twice();return}
    // the camera: arrows pan (held), + and - zoom on the middle, Home the whole field
    if(k.startsWith('arrow')){e.preventDefault();B.cam.keys[k]=true;return}
    if(!e.repeat&&(k==='='||k==='+'||k==='-')){camZoom(k==='-'?-1:1);return}
    if(!e.repeat&&k==='home'){camReset();return}
    // the keys (data/kits.js KIT_KEYS; the owner's layout, doc/UNIT_KITS_DESIGN.md §7b, KITS.keys2): H hold, G charge (a true order), D
    // attack-move, R pace (walk or run), F discipline (hold ground), T the formation cycle, O the ring (both layouts: commands.js
    // ringForm; step 1's old O alias of Scout ahead gone), Backspace withdraw, A the AI; Q W E the
    // stance slots, Z X C V B the skill slots (each selected group its own in each); Y U your hero's commands. Step 1's: H, V the
    // pace's run, W withdraw, Q pace, F, B shield wall, J mounted (M shooting: above), L T formations, Z X C, R S, and the skills'
    // old letters (G, I, U, Y, N, P) quiet aliases
    if(!e.repeat&&k==='a')return autoKey();// (the selected groups to the AI or back; none selected: the whole army, deploy.js)
    if(!e.repeat&&k==='d'&&!e.ctrlKey&&!e.metaKey)return armAttackMove();// (the next order on the ground an attack-move: commands.js)
    if(!e.repeat&&k===kitKey('ring').toLowerCase())return ringForm();// (each selected group into its own ring: commands.js)
    if(!e.repeat&&k==='k')return e.shiftKey?toggleKeepForm():setAutoSkills(!AUTOSK.on);// (K: your characters' skills on their own; Shift+K: keep formation, commands.js)
    if(KITS.keys2){if(e.repeat)return;const K=KIT_KEYS.now,is=x=>k===x.toLowerCase();if(is(K.withdraw))e.preventDefault();
      if(is(K.hold))return setOrder('hold');if(is(K.charge))return chargeOrder();if(is(K.withdraw))return setOrder('withdraw');if(is(K.pace))return toggleFlag('walk');if(is(K.discipline))return toggleFlag('firm');if(is(K.form))return formCycle();
      {const i=K.stance.findIndex(is);if(i>=0)return stanceSlot(i)}{const i=K.skill.findIndex(is);if(i>=0)return groupSlot(i)}{const cp=powerKey(k);if(cp)return commandPower(cp)}return}
    if(!e.repeat){if(k==='h')return setOrder('hold');if(k==='w')return setOrder('withdraw');if(k===kitKey('charge').toLowerCase())return setOrder('charge');
      const st=STANCE_ORDER.find(id=>kitKey(id)&&kitKey(id).toLowerCase()===k);if(st==='mounted')return toggleMounted();if(st&&st!=='shooting')return toggleFlag(STANCES[st].flag||STANCES[st].ch[0].flag)}
    /* the manual control, set aside for now:
    if(e.code==='Space'){e.preventDefault();if(!e.repeat){if(isBow())drawStart();else swing()}return}
    if(!e.repeat){const si=SLOT_KEYS.indexOf(k);if(si>=0)return castSlot(si);if(k==='f')return dodge()} */
    // formations: L loose, T wedge (pressed again: line)
    if(!e.repeat){const fk=FORM_PICK.find(f=>FORMS[f].key.toLowerCase()===k);if(fk)return setForm(fk)}
    // commander powers: R rally the line, S stand fast (commandpowers.js COMMANDS)
    if(!e.repeat){const cp=powerKey(k);if(cp)return commandPower(cp)}
    // the skill bar: Z, X, C its slots, each selected group its own skill there (the owner's layout, doc/UNIT_KITS_DESIGN.md §7b);
    // the old letters (G brace, I fire arrows, U spur, Y rally, O scout ahead, N rapid shot, P mount) quiet aliases of their skill
    if(!e.repeat){const si=SKILL_KEYS.findIndex(x=>x.toLowerCase()===k);if(si>=0)return groupSlot(si);const ab=SKILL_ORDER.find(id=>UNIT_SKILLS[id].key&&UNIT_SKILLS[id].key.toLowerCase()===k);if(ab)return groupAbility(ab)}
    /* (moving your hero with WASD, sprinting with Shift, blocking with B: set aside)
    if(['arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();
    G.keys[k]=true;if(e.shiftKey)G.keys.shift=true; */
  }else if(G.mode==='world'&&!G.modal){
    if(e.code==='Space'){e.preventDefault();if(!e.repeat)togglePause()}
    if(k>='1'&&k<='3')setSpeed(SPEEDS[k-1]);if(k==='4'&&!e.repeat)setSpeed(G.speed===TRAVEL_FAST?1:TRAVEL_FAST);// (4: Travel fast, 8×, or back to 1×)
    if(k==='b'&&!e.repeat)toggleByRoad();// B: by-road mode on or off, every trip keeping to the roads while it is on (world.js; the action ring's By road too)
    if(k==='c')openChar();if(k==='i')openInv();if(k==='k')openSkills();if(k==='h')openHelp();// (C: the Army window; K: it, on your hero's Skills)
    if(!e.repeat){if(k==='q')questsKey();if(k==='j')journalKey();if(k==='l')chronicleKey()}// (Q: your Quests; J: the Journal, L: on its Chronicle)
    if(!e.repeat&&(k==='='||k==='+'||k==='-')){mapZoom(k==='-'?-1:1);return}// + and −: the map's zoom (core.js)
    if(k==='g'&&!e.repeat){setGrid(!GRID.on);toast(GRID.on?'Tile grid on (G to hide).':'Tile grid off.')}
    if(k==='z'&&!e.repeat)toggleCamp();// Z: make camp or break it (world/supply.js)
  }else if(G.mode==='help'&&k==='h')closeOver();
  else if(G.mode==='journal'&&!e.repeat&&(k==='j'||k==='l')){if(k==='j')journalKey();else chronicleKey()}
  else if(G.mode==='quests'&&k==='q'&&!e.repeat)questsKey();
  else if(G.mode==='char'&&k==='c')act('char-close');
  else if(G.mode==='skills'&&(k==='k'||k==='c'))act('sk-map');
  else if(G.mode==='inv'&&k==='i')act('inv-close');
});
window.addEventListener('keyup',e=>{if(e.code==='Space'&&B&&B.draw)drawRelease();const k=keyOf(e);if(typeof Knack!=='undefined')Knack.key(k,false,e);G.keys[k]=false;if(k==='shift'||!e.shiftKey)G.keys.shift=false});
window.addEventListener('blur',()=>{G.keys={}});


/* The world's controls, the one HUD on every screen (the owner, 2026-12-13: "use one design for pc and mobile ... Only position and
   layout should be different"): they share the existing buttons and handlers, restored outside the map. media: a small screen
   (a phone's), its windows laid out for it (.mobile-controls); the HUD's look is the same on any screen */
class MobileWorldHud{
  constructor(){
    this.media=matchMedia('(max-width:600px), (pointer:coarse) and (max-height:600px)');
    this.screen=$('#screen');this.enabled=false;
    this.root=document.createElement('div');this.root.className='mobile-world-hud';this.root.hidden=true;
    this.root.innerHTML='<div class="mwh-status"><div data-place="day"></div><button type="button" id="partyToggle" aria-controls="stats" aria-expanded="false"><span>Party status</span> <b aria-hidden="true">▴</b></button></div>'+
      '<nav class="mwh-dock" aria-label="World controls"><div data-place="pause"></div><div class="mwh-speed-control"><button type="button" id="speedToggle" aria-controls="worldSpeedChoices" aria-expanded="false"><strong>1× ▴</strong><small>Speed</small></button><div id="worldSpeedChoices" class="mwh-speeds" role="group" aria-label="Travel speed" hidden></div></div>'+
      // (the 3D view's camera buttons behind one, beside the speeds (the owner, 2027-01-01: "Make these buttons hide under the camera group
      // button and move to the right panel near game speed menu"); not in the 2D view: style.css .mwh-cam-control)
      '<div class="mwh-cam-control"><button type="button" id="camToggle" class="dbtn" title="Turn and tilt the map" aria-controls="worldCamChoices" aria-expanded="false">'+viewPadArt('fold')+'<span class="dl">Camera ▴</span></button><div id="worldCamChoices" class="mwh-cam" data-place="cam" hidden></div></div><div data-place="map"></div><div data-place="army"></div><div data-place="menu"></div></nav>';
    $('.hudlayer').appendChild(this.root);
    this.speedButton=$('#speedToggle');this.partyButton=$('#partyToggle');this.choices=$('#worldSpeedChoices');
    this.mapChoices=document.createElement('div');this.mapChoices.id='worldMapChoices';this.mapChoices.className='mwh-map';this.mapChoices.hidden=true;this.mapChoices.setAttribute('role','group');this.mapChoices.setAttribute('aria-label','Map view and zoom');this.mapChoices.innerHTML='<strong>Map view</strong><div class="mwh-map-actions"><div data-place="mapOut"></div><div data-place="mapIn"></div><div data-place="mapFull"></div></div>';this.root.appendChild(this.mapChoices);this.mapChoices.addEventListener('click',e=>{if(e.target.closest('[data-act="hunt-area"]')){WildHunt.toggle();this.close()}});
    this.mapButton=document.createElement('button');this.mapButton.type='button';this.mapButton.id='mapToggle';this.mapButton.className='dbtn';this.mapButton.setAttribute('aria-controls','worldMapChoices');this.mapButton.setAttribute('aria-expanded','false');this.mapButton.innerHTML=icon('map',18)+'<span class="dl">Map ▴</span>';this.root.querySelector('[data-place="map"]').appendChild(this.mapButton);
    const node=(selector,place)=>{return HudControls.bind($(selector),this.root.querySelector('[data-place="'+place+'"]')||this.choices,()=>this.enabled,20)};
    this.nodes=[node('#pause','pause'),node('#mapBtn','mapFull'),node('#zoomOut','mapOut'),node('#zoomIn','mapIn'),node('#charBtn','army'),node('#menuBtn','menu'),node('#wday','day'),node('.wtime','speed'),node('#viewPad','cam')];
    // (its drawers: the speeds, the camera's buttons (open till you tap elsewhere, a turn being many taps), the map's view and zoom, the party's details (a class on the screen: ui/inkhud.js opens it from the card))
    this.drawers=new Drawers([{button:this.speedButton,panel:this.choices},{button:$('#camToggle'),panel:$('#worldCamChoices')},{button:this.mapButton,panel:this.mapChoices},{button:this.partyButton,show:v=>{this.screen.classList.toggle('party-open',v);HudTick.seen()}}],()=>this.speed());
    document.addEventListener('click',e=>{if(e.target.closest('[data-speed]')||!this.root.contains(e.target)&&!$('#stats').contains(e.target))this.close();this.sync()});
    document.addEventListener('pointerdown',e=>{if(!this.root.contains(e.target)&&!$('#stats').contains(e.target))this.close()});
    this.media.addEventListener('change',()=>this.sync());addEventListener('resize',()=>this.sync());
    window.visualViewport?.addEventListener('resize',()=>{fitScreen();this.sync()});
    new Relayout(()=>this.measure()).watch(this.root);
    this.sync();this.speed();
  }
  sync(){
    const mobile=this.media.matches;if(this.mobile!==mobile){this.mobile=mobile;this.screen.classList.toggle('mobile-controls',mobile)}
    const enabled=G.mode==='world'&&!G.modal;if(enabled===this.enabled)return;
    this.close();this.enabled=enabled;this.screen.classList.toggle('mobile-world',enabled);this.root.hidden=!enabled;
    HudControls.sync();
    $('#mapBtn .dl').textContent=enabled?'Full map':'Map';
    this.measure();
  }
  measure(){if(this.enabled){const pixels=this.root.getBoundingClientRect().height,height=pixels+'px';if(pixels>0&&this.screen.style.getPropertyValue('--mobile-hud-height')!==height)this.screen.style.setProperty('--mobile-hud-height',height)}}
  close(){const was=this.drawers.close();this.speed();return was}
  speed(){this.speedButton.querySelector('strong').textContent=G.speed+'× '+(this.choices.hidden?'▴':'▾');this.speedButton.setAttribute('aria-label','Travel speed '+G.speed+' times')}
  // (now false, the HUD's tick: its height not measured after the write, the page not laid out mid-tick; it is watched: Relayout above)
  update(fitness,morale,stamina,now=true){
    const label=this.partyButton.querySelector('span'),html=[['fit',fitness],['mor',morale],['sta',stamina]].map(([k,v])=>window.campaignHud.condition(k,v)).join('');if(!label.classList.contains('campaign-condition-row'))label.classList.add('campaign-condition-row');if(label._html!==html){setHtml(label,html);if(now)this.measure()}
    hudAttr(this.partyButton,'aria-label','Party status: fitness '+fitness+' percent, morale '+morale+' percent, stamina '+stamina+' percent');this.partyButton.classList.toggle('warn',fitness<50||morale<30||stamina<SUPPLY.tired);
  }
}
window.mobileWorldHud=new MobileWorldHud();


/* The battle's controls, the one HUD on every screen as the world's: it reuses the live controls; combat and their orders stay
   authoritative. */
class MobileBattleHud{
  constructor(){
    this.screen=$('#screen');this.enabled=false;this.nodes=[];
    this.root=document.createElement('div');this.root.className='mobile-battle-hud';this.root.hidden=true;
    const drawer=(id,title,body)=>'<section id="'+id+'" class="mbh-drawer" aria-label="'+title+'" hidden><header><strong>'+title+'</strong><button type="button" class="mbh-close" aria-label="Close '+title+'">×</button></header>'+body+'</section>';
    this.root.innerHTML='<div data-bplace="status"></div><div data-bplace="cards"></div><div class="mbh-action" data-bplace="action"></div><nav class="mbh-dock" aria-label="Battle controls"><div data-bplace="pause"></div><button type="button" id="battleSpeedToggle" aria-expanded="false" aria-controls="battleSpeedChoices">' +icon('hourglass',18)+'<span>1× ▴</span></button><button type="button" id="battleOrdersToggle" aria-expanded="false" aria-controls="battleOrderChoices">' +icon('banner',18)+'<span>Orders ▴</span></button><button type="button" id="battleAttackQuick" aria-pressed="false" aria-label="Attack move: choose a destination">'+icon('attack',18)+'<span>Attack</span></button><div data-bplace="menu"></div></nav>'+
      drawer('battleSpeedChoices','Battle speed','<div class="mbh-speed-grid" data-bplace="speed"></div>')+
      drawer('battleOrderChoices','Orders & formations','<p class="mbh-help">Orders apply to selected units. Tap a unit card to change your selection.</p><div class="battle-quick-orders" role="group" aria-label="Selected unit orders">'+[['attack','attack','Attack'],['hold','hold','Hold'],['back','back','Fall back'],['withdraw','withdraw','Retreat'],['ai','ai','AI']].map(([key,art,label])=>'<button type="button" data-bquick="'+key+'" aria-pressed="false">'+(key==='ai'?'':key==='back'?uiOrderIcon('back',18):icon(art,18))+'<span>'+label+'</span></button>').join('')+' </div><details class="battle-advanced"><summary>Advanced orders & formations</summary><div data-bplace="orders"></div><div data-bplace="powers"></div></details><div class="mbh-tools"><button type="button" id="battleMoreToggle" aria-expanded="false" aria-controls="battleMoreChoices">'+icon('menu',16)+' View & settings</button></div>')+
      drawer('battleMoreChoices','Battle view','<div class="mbh-options" data-bplace="options"><button type="button" data-bview="out">Zoom −</button><button type="button" data-bview="in">Zoom +</button><button type="button" data-bview="reset">Reset view</button></div><div data-bplace="info"></div>');
    $('#bbar').appendChild(this.root);setHtml($('#bMenu'),icon('menu',18)+'<span>Menu</span>');
    this.panels=[['battleSpeedToggle','battleSpeedChoices'],['battleOrdersToggle','battleOrderChoices'],['battleMoreToggle','battleMoreChoices']].map(([button,panel])=>({button:$('#'+button),panel:$('#'+panel)}));
    this.drawers=new Drawers(this.panels);
    this.root.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&e.target.closest('.battle-advanced>summary,[data-bquick]')||e.key==='Tab'&&this.panels.some(p=>!p.panel.hidden))e.stopPropagation()});
    $('#battleAttackQuick').addEventListener('click',()=>{if(!B||B.deploy||B.muster?.active||B.over)return;if(Casual.on())Casual.give('attack');else armAttackMove();this.close();this.update()});// (casual command: the selection on Attack, battle/casual.js)
    this.root.addEventListener('click',e=>{const b=e.target.closest('[data-bquick]');if(!b||b.disabled||!B)return;const k=b.dataset.bquick;
      if(Casual.on()&&CASUAL_ORDERS[k]){Casual.give(k);this.close()}else if(k==='attack'){armAttackMove();this.close()}else if(k==='ai'){autoKey()}else if(k==='withdraw'&&withdrawView.tap()){bhudTop()}else{setOrder(k);this.close()}this.update()});
    this.root.addEventListener('click',e=>{if(e.target.closest('.mbh-close'))this.close();const view=e.target.closest('[data-bview]');if(view){if(view.dataset.bview==='reset')camReset();else camZoom(view.dataset.bview==='in'?1:-1)}});
    document.addEventListener('click',e=>{if(e.target.closest('[data-bspeed],[data-order],#bAmove,#bCharge,[data-sslot],[data-power],#bAuto')||!this.root.contains(e.target))this.close();this.sync()});
    document.addEventListener('pointerdown',e=>{if(!this.root.contains(e.target))this.close()});
    new Relayout(()=>this.measure()).watch(this.root);
    window.mobileWorldHud.media.addEventListener('change',()=>this.sync());addEventListener('resize',()=>this.sync());
  }
  move(el,place){
    if(!el||this.nodes.some(n=>n.el===el))return;const home=document.createComment('battle control home');el.before(home);this.nodes.push({el,home});this.root.querySelector('[data-bplace="'+place+'"]').appendChild(el);
  }
  sync(){
    const enabled=G.mode==='battle'&&!!B;
    if(enabled!==this.enabled){
      this.close();this.battle=null;this.enabled=enabled;this.root.hidden=!enabled;this.screen.classList.toggle('mobile-battle',enabled);
      if(enabled){
        for(const [selector,place] of [['.btop','status'],['.bcards','cards'],['#bPause','pause'],['#bMenu','menu'],['.borders','orders'],['#bInfo','info'],['#bSkills','options'],['#hpBtn','options']])this.move($(selector),place);
        document.querySelectorAll('[data-bspeed]').forEach(el=>this.move(el,'speed'));
      }else{for(const n of this.nodes){n.home.after(n.el);n.home.remove()}this.nodes=[]}
      this.measure();
    }
    if(enabled){this.move($('#huntEnd'),'action');// (End hunt an action button over the dock, always in reach in a hunt: the owner, 2026-11-18)
      this.move($('#bCmd'),'powers');if(this.battle!==B){this.battle=B;this.update()}}
  }
  close(){return this.drawers.close()}
  measure(){if(this.enabled){const height=this.root.getBoundingClientRect().height;if(height>0)this.screen.style.setProperty('--mobile-battle-height',height+'px')}}
  update(){
    if(!this.enabled||!B)return;const speed=B.speed||1,button=$('#battleSpeedToggle'),text=speed+'× ▴';setHtml(button,icon('hourglass',18)+'<span>'+text+'</span>');button.setAttribute('aria-label','Battle speed '+speed+' times');
    const attack=$('#battleAttackQuick');attack.disabled=!!(B.deploy||B.muster?.active||B.over||!selGroups().length);attack.classList.toggle('on',!!B.amArm);attack.setAttribute('aria-pressed',String(!!B.amArm));attack.querySelector('span').textContent=B.amArm?'Cancel':'Attack';attack.setAttribute('aria-label',B.amArm?'Cancel attack targeting':'Attack move: choose a destination');
    const cas=Casual.on(),gs0=selGroups().filter(g=>grpUnits(g).length);{const sm=this.root.querySelector('.battle-advanced>summary');if(sm)sm.textContent=cas?'Formations':'Advanced orders & formations'}if(cas){const on=gs0.length>0&&gs0.every(g=>Casual.orderOf(B.groups[g])==='attack');attack.classList.toggle('on',on);attack.setAttribute('aria-pressed',String(on));attack.setAttribute('aria-label',CASUAL_ORDERS.attack.n+': '+CASUAL_ORDERS.attack.d)}
    const gs=selGroups().filter(g=>grpUnits(g).length);for(const b of this.root.querySelectorAll('[data-bquick]')){const k=b.dataset.bquick,on=cas&&CASUAL_ORDERS[k]?gs.length>0&&gs.every(g=>Casual.orderOf(B.groups[g])===k):k==='attack'?!!B.amArm:k==='ai'?gs.length>0&&gs.every(g=>aiHas(B.groups[g])):k==='hold'?gs.length>0&&gs.every(holding):withdrawView.armed();b.disabled=!!(B.over||B.muster?.active||!gs.length||B.deploy&&k!=='hold'||k==='withdraw'&&barredNow());b.setAttribute('aria-pressed',String(on));if(k==='withdraw')b.querySelector('span').textContent=withdrawView.armed()?'Confirm':'Retreat'}
    const labels={hold:'Hold',charge:KITS.keys2?'Run':'Charge',advance:'Walk',withdraw:'Retreat',firm:'Hold ground',cease:'Hold fire',skirmish:'Skirmish',melee:'Melee',shieldWall:'Shields'};
    for(const b of this.root.querySelectorAll('.obtn'))if(!b.querySelector('.mbh-label')){
      const label=b.id==='bAmove'?'Attack move':labels[b.dataset.order||b.dataset.flag]||(b.dataset.form&&FORMS[b.dataset.form]?.n)||(b.dataset.abil&&UNIT_SKILLS[b.dataset.abil]?.n);
      if(label){const span=document.createElement('span');span.className='mbh-label';span.textContent=label;b.appendChild(span)}
    }
  }
}
window.mobileBattleHud=new MobileBattleHud();
