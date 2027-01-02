'use strict';
// The campaign and mobile presenters register destinations; this is the only owner that moves shared controls.
const HudControls={
  records:new Map(),
  bind(el,to,active,priority){
    if(!el||!to)throw new Error('A HUD control or its destination is missing');
    let record=this.records.get(el);
    if(!record){const home=document.createComment('HUD control home');el.before(home);record={el,home,routes:[]};this.records.set(el,record)}
    record.routes.push({to,active,priority});record.routes.sort((a,b)=>b.priority-a.priority);
    return{el,home:record.home,to};
  },
  sync(){
    for(const record of this.records.values()){
      const route=record.routes.find(r=>r.active());
      if(route){if(record.el.parentNode!==route.to)route.to.appendChild(record.el)}
      else if(record.el.previousSibling!==record.home)record.home.after(record.el);
    }
  }
};

/* the band card (top left; doc/SUPPLY_DESIGN.md §8; the owner, 2026-10-23): your band's name, big (a button: the Names window,
   ui/names.js), under it your hero's name (else your race and past), level and rank, her portrait and the points to spend; three
   bars, each in %: Fitness (world/supply.js bandFitness: the fit and your hero's health over the whole band; red under half; on
   hover the fit, the wounded, your hero's health and what hurt them lately), Morale (P.morale; red under 30; on hover the
   troops' nerve it drifts toward) and Stamina (green, amber Tired, red Exhausted, the state's word by its %, an arrow for which
   way it goes: ▼ draining, ▲ coming back; on hover its rate an hour and why); while the waterskins fill, a thin bar under them
   (Filling waterskins, in %: world/supply.js SKINS); the tags that apply (Tired, Exhausted, Thirsty,
   Hungry, Cold, In camp: on hover, why); gold, food and drink in days at the current rate, furs in or near the frost or when
   carried, troops, power and pace as icon chips (what runs short is red); where you are and whom you serve. Your hero's health
   and mana are in the Hero window (C) and the battle. The top bar: the day and the time */
// the left panel's group at the bottom left (the owner, 2026-11-04: "a level up button at the bottom left corner ... like a square
// box and animated in blinking"): its one notice now, the skill points your levels left you to spend (treePending), a square that
// blinks till they are spent; a click opens your Skill trees (as K) on a tree that has a node to take. None: the group hidden
function lvBox(){const el=$('#lgroup');if(!el)return;const n=typeof treePending==='function'?treePending().length:0,sig=String(n);if(el.dataset.sig===sig)return;el.dataset.sig=sig;el.hidden=!n;
  const what=n+' skill point'+(n>1?'s':'');
  el.innerHTML=n?'<button class="lvup" type="button" title="'+what+' to spend (K)" aria-label="'+what+' to spend">'+icon('skills',22)+'<b>+'+n+'</b><small>Skill point'+(n>1?'s':'')+'</small></button>':''}
{const g=document.getElementById('lgroup');if(g)g.addEventListener('click',e=>{if(!e.target.closest('.lvup'))return;if(G.mode==='skills')return;const t=treePending()[0];
  if(t)G.skTree=t;openSkills('talents')})}
/* the camera's buttons while the 3D view is on (the owner, 2026-12-14: "Add camera control buttons section to the bottom left panel
   along side other buttons"; since 2027-01-01 on the map behind the Camera button beside the speeds: ui/input.js MobileWorldHud; at the
   bottom left in a fight): the map turned left and right, seen from higher or
   lower, and north again at its own pitch (gfx/world3d.js World3D.cam; the keys [ ] ; ' Home). A tap a step; held, after hold ms
   it goes on at rate rad a second, frame by frame, so a slow frame turns it as far. On the map, in a walked town and in a fight while
   they are drawn in 3D (World3D.turns); the messages over it. In a fight (the owner, 2026-12-21: a quieter phone fight) they
   fold behind one Camera button, opened for that fight alone (fold), and All shows everyone who fights (battle/camera.js camReset)
   (style.css, ink-hud.css .viewpad) */
const VIEW_PAD={hold:300,rate:.8,keys:[['left','Turn','Turn the map anticlockwise (['],['right','Turn','Turn the map clockwise (])'],['up','Higher','See it from higher (\')'],
  ['down','Lower','See it from lower (;)'],['north','North','Face north, at the highest tilt (Home)'],['focus','Free','What the camera keeps to: where you put it, you, or whom you chose'],['whole','All','Show everyone in the fight (Home)']],
  fold:['Camera','Hide','Show or hide the camera buttons'],
  art:{left:'<path d="M17.4 8.5A7 7 0 1 0 17.4 17.5" /><path d="M12.5 18.6 17.4 17.5 17.1 22.5" />',right:'<path d="M6.6 8.5A7 7 0 1 1 6.6 17.5" /><path d="M11.5 18.6 6.6 17.5 6.9 22.5" />',
    up:'<path d="M5 15.5 12 8.5l7 7" />',down:'<path d="M5 8.5 12 15.5l7-7" />',north:'<path d="M12 2.5 15.5 10h-7Z" fill="currentColor" /><path d="M8.5 21V13l7 8v-8" />',
    focus:'<circle cx="12" cy="12" r="6" /><path d="M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5" /><circle cx="12" cy="12" r="1.4" fill="currentColor" />',
    whole:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /><circle cx="12" cy="12" r="2" fill="currentColor" />',
    fold:'<path d="M3.5 8.5h3.5l2-3h6l2 3h3.5v10.5h-17Z" /><circle cx="12" cy="13.5" r="3.2" />'}};
const viewPadArt=(k,w=2.2)=>'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+VIEW_PAD.art[k]+'</svg>';
class ViewPad{
  constructor(el){this.el=el;this.on=null;this.held=null;this.folded=false;this.key=null;this.openFor=null;const F=VIEW_PAD.fold;
    el.innerHTML='<button type="button" data-cam="fold" title="'+F[2]+'" aria-label="'+F[2]+'" aria-expanded="true">'+viewPadArt('fold')+'<span>'+F[0]+'</span></button>'+VIEW_PAD.keys.map(([k,n,t])=>'<button type="button" data-cam="'+k+'" title="'+t+'" aria-label="'+t.replace(/ \(.*\)$/,'')+'">'+viewPadArt(k,2.4)+'<span>'+n+'</span></button>').join('');
    el.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-cam]');if(!b||e.button>0||b.dataset.cam==='fold')return;e.preventDefault();this.stop();const k=b.dataset.cam;this.act(k);
      if(k!=='north'&&k!=='whole'&&k!=='focus'){const H=this.held={k,t:performance.now()+VIEW_PAD.hold},go=now=>{if(this.held!==H)return;if(now>H.t){World3D.cam(k,VIEW_PAD.rate*Math.min(.25,(now-H.t)/1000),false);H.t=now}requestAnimationFrame(go)};requestAnimationFrame(go)}});
    for(const n of ['pointerup','pointercancel','pointerleave'])el.addEventListener(n,()=>this.stop());
    el.addEventListener('click',e=>{const b=e.target.closest('[data-cam]');if(!b)return;if(b.dataset.cam==='fold'){this.openFor=this.folded?B:null;this.sync()}else if(!e.detail)this.act(b.dataset.cam)})}// (Enter or Space on a focused button)
  act(k){if(k==='whole')camReset();else if(k==='focus')CamFocus.next();else World3D.cam(k)}
  stop(){if(this.held){this.held=null;World3D.snap()}}
  sync(){{const k=CamFocus.kind;if(k!==this.kind){this.kind=k;const b=this.el.querySelector('[data-cam="focus"]'),s='Camera focus: '+CAM_FOCUS.short[k];b.querySelector('span').textContent=CAM_FOCUS.short[k];b.setAttribute('aria-label',s)}}
    const on=!G.modal&&typeof World3D!=='undefined'&&World3D.turns();if(on!==this.on){this.on=on;this.el.hidden=!on;if(!on)this.stop()}
    // (folded in a fight till opened for it; the fold button only in a fight)
    const fight=G.mode==='battle'&&!!B,fold=fight&&this.openFor!==B,k=(fight?'f':'')+(fold?'F':'');if(k===this.key)return;this.key=k;this.folded=fold;
    this.el.classList.toggle('fight',fight);this.el.classList.toggle('folded',fold);const b=this.el.querySelector('[data-cam="fold"]');
    b.setAttribute('aria-expanded',String(!fold));b.querySelector('span').textContent=VIEW_PAD.fold[fold?0:1];if(fold)this.stop()}
}
const viewPad=document.getElementById('viewPad')?new ViewPad(document.getElementById('viewPad')):null;
// the day as its parts: the sky's icon (the weather's, else the sun or the moon), its weather's effects, the day, its season, its time,
// its weather (world/weather.js); the top bar's line (#wday) and the ink look's plate under the minimap (ui/inkhud.js)
function dayParts(){const w=WEATHER.on?ambWeather():null,K=w&&WEATHER.kinds[w],sun=icon(darkness()>.3?'moon':'sun',16);
  return{sky:K&&w!=='clear'?icon('wx_'+w,16):sun,tip:K?'Weather: '+Weather.name(w)+', travel ×'+K.speed+', sight ×'+K.sight:'',day:'Day '+G.day,season:K?Weather.season().n:'',time:timeOfDay(),weather:K?Weather.name(w):''}}
// (shown: laid out on the page, put away by no rule of the stylesheet)
const hudShown=e=>e.getClientRects().length>0;
// (a property, an attribute of a HUD part, written only when it changes: set to what it says already, the page still counts it
// written, and works that part's style out again)
const hudSet=(el,k,v)=>{if(el[k]!==v)el[k]=v},hudAttr=(el,k,v)=>{if(el.getAttribute(k)!==v)el.setAttribute(k,v)};
/* the HUD's tick in parts (the owner, 2026-12-19: "Can you make movement smooth and not look lagging?"). Four times a second the
   whole HUD was brought up to date in one frame (main.js: updateHUD()), a beat in the walk: 6 ms of that frame at a phone's
   speed, 17 for one in twenty, much of it the page laid out again between one part's writes and the next one's measures, and the
   band card built though the map hides it (style.css .screen.mobile-world #stats, shown once the party's details open).
   A tick now brings up to date what it shares (your supplies and fitness: S), the bar's day and the buttons, and the band card
   only while it shows; parts, the rest, one on each of the frames after the tick's own (rest, as a frame ends: gfx/render.js
   frame, which ends the tick's loop too: fresh, so it is passed), so no frame holds two of them and each measures a page no one
   wrote to. What a tick left when the next comes (no frame between them: the title, a test) is done then (flush). late: the card
   passed by; written the moment it comes into sight (seen: the screen's classes or mode changed, asked as the party's details
   open, ui/input.js, and each frame). Nothing while loading, as main.js keeps the HUD out of it (supplyNow would stop a waterskin
   fill: world/supply.js SKINS.watch); loading.js runSteps brings all of it up to date as it ends. A part's error is thrown on
   its own, as main.js throws the HUD's (run). updateHUD(true), every caller's but the clock's, does all of it at once, as it did. */
const HudTick={todo:[],S:null,late:false,cls:'',fresh:false,
  parts:[()=>questTrackHUD(),S=>{underwayHUD();window.inkHud?.update(S,false)}],
  run(f){try{f(this.S)}catch(e){setTimeout(()=>{throw e})}},
  flush(){while(this.todo.length)this.run(this.todo.shift())},
  seen(){const s=document.getElementById('screen'),c=s?s.className+' '+s.dataset.mode:'';if(c===this.cls||G.mode==='loading')return;this.cls=c;
    const el=$('#stats');if(this.late&&el&&hudShown(el)){this.late=false;bandCard(el,supplyNow(),bandFitness())}},
  rest(){if(G.mode==='loading')return;this.seen();if(this.fresh){this.fresh=false;return}const f=this.todo.shift();if(f)this.run(f)}};
// the band card (its parts above), written only when what it shows has changed (ui.js setHtml)
function bandCard(el,S,F){
  const cnt=partySize(),fp=Math.round(F.pct),mo=Math.round(P.morale),lh=landHold(P.x,P.y),sp=bandPace();
  const bar=(v,cls,txt,title)=>'<div class="bar '+cls+'" title="'+title+'"><i style="width:'+Math.max(0,Math.min(100,Math.round(v)))+'%"></i><em>'+(window.campaignHud?window.campaignHud.condition(cls.split(' ')[0],v):txt)+'</em></div>';
  const chip=(ic,val,title,warn,cls)=>'<span class="chip'+(warn?' warn':'')+'" title="'+title+'">'+icon(ic,14)+'<span'+(cls?' class="'+cls+'"':'')+'>'+val+'</span></span>';
  const days=d=>(d>=10?Math.floor(d):Math.floor(d*10)/10)+'d',rate=S.r.n,go=S.go?'on the march':'at rest';
  const arrow=rate<0?' ▼':rate>0&&P.bsta<100?' ▲':'',word={tired:'Tired',exhausted:'Exhausted'}[S.st],hurt=BAND.hurt.map(h=>h.why).join(', ');
  const staTip='Your band’s stamina '+Math.round(P.bsta)+'%'+(rate?': '+(rate>0?'+':'')+Math.round(rate*10)/10+' an hour ('+S.r.why.join(', ')+')':'')+'. Tired under '+SUPPLY.tired+'%, Exhausted under '+SUPPLY.exhausted+'%.';
  const fit0='Your band’s fitness '+fp+'%: '+F.fit+' fit, '+F.wounded+' wounded, your hero at '+Math.round(F.hp*100)+'% health'+(hurt?'. Lately: '+hurt:'')+'.',hl=healthLines(),fitTip=fit0+(hl?' '+hl:'');
  const moTip='Your band’s morale '+mo+'%'+(bandNerve()!=null?': your troops’ nerve is '+Math.round(bandNerve())+', and it drifts toward it':'')+'.';
  const foodTip='Food: '+(FOODS.filter(g=>goodN(g)).map(g=>GOODS[g].n+' '+goodN(g)).join(', ')||'none')+', about '+days(S.foodDays)+' '+go;
  const tags=[...S.tags,burdenTag()].filter(Boolean);// (an overfilled bag: Burdened, core/inventory.js)
  const drinkTip='Drink: '+(drinkOrder(S.L).filter(g=>goodN(g)).map(g=>GOODS[g].n+' '+goodN(g)).join(', ')||'none')+', about '+days(S.drinkDays)+' '+go+(S.L.desert?' (in the desert, water only)':'')+(BAND.liquor?', liquor first':'')+', '+skinsTip();
  const who=RACES[P.race].n+' '+(BGS[P.bg]?BGS[P.bg].n:'');
  setHtml(el,'<div class="pc-head"><img class="pc-pic" src="'+portrait('hero',true)+'" alt=""><div class="pc-who"><button class="pc-band" type="button" data-act="nm-open" title="'+htmlText(bandName())+': rename your band and your hero">'+htmlText(bandName())+'</button>'+
      '<small title="'+htmlText((heroName()?heroName()+', ':'')+who)+', Level '+P.level+', '+rankName()+'">'+htmlText(heroName()||who)+', Lv '+P.level+', '+rankName()+'</small></div>'+
'</div>'+
    '<div class="bars">'+bar(fp,'fit'+(fp<50?' low':''),'Fitness<b>'+fp+'%</b>',fitTip)+bar(mo,'mor'+(mo<30?' low':''),'Morale<b>'+mo+'%</b>',moTip)+
      bar(P.bsta,'sta '+S.st,'Stamina'+arrow+'<b>'+(word?word+', ':'')+Math.round(P.bsta)+'%</b>',staTip)+'</div>'+
    (S.fill!=null?'<div class="pc-fill" title="Filling your waterskins: '+S.fill+'%. Any order stops it; you keep what is in."><i style="width:'+S.fill+'%"></i><em>Filling waterskins<b>'+S.fill+'%</b></em></div>':'')+
    (tags.length?'<div class="pc-tags">'+tags.map(([t,c,w])=>'<span class="tag '+c+'" title="'+w+'">'+t+'</span>').join('')+'</div>':'')+
    '<div class="pc-res">'+chip('gold',P.gold,'Gold',false,'gold')+chip('food',days(S.foodDays),foodTip,S.foodDays<1)+chip('water',days(S.drinkDays),drinkTip,S.drinkDays<1)+
      (S.furs.show?chip('furs',S.furs.have+'<small>/'+S.furs.need+'</small>','Furs: '+S.furs.need+' needed in the frost (1 for every '+SUPPLY.furPer+' people)',S.L.frost&&S.furs.have<S.furs.need):'')+
      chip('troops',cnt+'<small> '+partyRoster(P).slots+'/'+partyRoster(P).groupLimit+'</small>','Troops: '+cnt+' men in '+partyRoster(P).slots+' of '+partyRoster(P).groupLimit+' unit slots')+chip('power',partyPower(),'Party power','', 'gold')+
      chip('speed',sp.toFixed(1)+'×','Your band’s pace before the ground: the slowest of you, its size, the wounded, mounts, Athletics or Riding, a Guide, Forced March, tiredness, Hurry, an overfilled bag',sp<.8)+
      (prisonerCount()?chip('prisoners',prisonerCount(),'Prisoners'):'')+'</div>'+
    (()=>{const M=armyGroundMix(P),main=M.names[0][0],part=M.road&&M.road*2<M.n?', part on the road':'',
      pace=travelMul()/Math.max(1e-6,bandPace()),tip='Your men stand on: '+M.names.map(([k,v])=>k+' '+v+' of '+M.n).join(', ')+', their ground, pace ×'+pace.toFixed(2)+(M.n>1&&!P.byRoad&&M.road?'. By road (B): your men form a column on the road, at its full speed':'');
      return '<div class="pc-line" title="Where you are">'+icon('region',12)+'<span>'+regionAt(P.x,P.y).name+', <span title="'+htmlText(tip)+'">'+htmlText(main)+part+'</span>, '})()+'<span style="color:'+(lh?landCol(lh.owner):'#9a958a')+'">'+landName(P.x,P.y)+'</span></span></div>'+
    '<div class="pc-line" title="Renown and whom you serve">'+icon('renown',12)+'<span>'+P.renown+'</span>'+icon('banner',12)+'<span'+(P.fac?' style="color:'+FACS[P.fac].col+'"':'')+'>'+(P.fac?FACS[P.fac].n:'Independent')+'</span></div>');
}
// the HUD brought up to date: the clock's tick (main.js, no force) in parts (HudTick), any other call (force) all of it at once
function updateHUD(force){
  lvBox();viewPad?.sync();
  const el=$('#stats');if(!el)return;const T=HudTick;if(force)T.todo.length=0;else T.flush();
  const S=T.S=supplyNow(),F=bandFitness(),fp=Math.round(F.pct),mo=Math.round(P.morale);
  if(!(T.late=!force&&!hudShown(el)))bandCard(el,S,F);
  // (the day, its season and its time; the weather where you are by it, its icon in the sun's or moon's place: world/weather.js)
  const d=$('#wday');if(d){const D=dayParts();
    setHtml(d,(D.tip?'<i class="wx" title="'+D.tip+'">'+D.sky+'</i>':D.sky)+'<span>'+[D.day,D.season,D.time,D.weather].filter(Boolean).join(', ')+'</span><b'+(G.paused?'':' class="off"')+'>Paused</b>')}
  window.mobileWorldHud?.update(fp,mo,Math.round(P.bsta),!!force);
  window.campaignHud?.update();
  const cb=$('#campBtn');if(cb){cb.classList.toggle('on',!!P.camp);hudAttr(cb,'aria-pressed',String(!!P.camp));hudSet(cb,'disabled',!!P.camp?.pack);hudAttr(cb,'aria-busy',String(!!P.camp?.pack));hudSet(cb,'title',P.camp?.pack?'Packing camp: '+Math.ceil(campPackLeft()*60)+' game minutes':'Camp and recovery · Z: make / break camp')}
  if(!force){T.todo.push(...T.parts);T.fresh=true;return}
  questTrackHUD();// (the quests you track, under the band card as it now stands: ui/questtrack.js)
  window.inkHud?.update(S);// (your hero's card and purse in the ink look, on a phone, and the quests' count: ui/inkhud.js)
  underwayHUD();// (what your band is doing, under the minimap: ui/underway.js)
}
// a short hint at the top of the screen for where you are (H shows every control)
function updateHint(){
  const h=$('#hint');if(!h)return;h.hidden=!GUIDE.on;// (guide texts off: no hint: ui.js)
  h.textContent=G.mode==='battle'?'':'Click to travel, hover for details, Space pause, H help';
}
// (a group holding: standing in its places, sent nowhere and set on no one. 'hold' is also the order a move gives, its men going
// to their new places, so the order alone would light Hold on nearly always)
function holding(g){const gr=B.groups[g],m=grpUnits(g);return !!gr&&gr.order==='hold'&&!gr.tgt&&!(gr.queue&&gr.queue.length)&&m.length>0&&m.filter(u=>u.slotted&&!u.spdNow).length>=m.length*.6}
function setOrderUI(){
  if(!B)return;const gs=selGroups().filter(g=>grpUnits(g).length),src=gs.length?gs:selGroups();
  // (casual command: its three orders, lit by the selection's; the detailed ones hidden, style.css #bbar.casual)
  {const c=Casual.on();document.getElementById('bbar')?.classList.toggle('casual',c);document.getElementById('screen')?.classList.toggle('casual-battle',c);if(c)document.querySelectorAll('[data-casual]').forEach(b=>{const on=gs.length>0&&gs.every(g=>Casual.orderOf(B.groups[g])===b.dataset.casual);b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));b.disabled=!gs.length||!!B.over})}
  // (no Retreat where the way out is barred: engage.js WAY_BARRED)
  {const no=barredNow();document.querySelectorAll('[data-order="withdraw"],[data-wgo]').forEach(b=>{if(b.dataset.t0==null)b.dataset.t0=b.title;b.disabled=no;b.title=no?'No retreat: '+G.enc.sealed:b.dataset.t0})}
  document.querySelectorAll('[data-order]').forEach(b=>{const o=b.dataset.order;b.classList.toggle('on',o==='charge'?src.every(g=>!walking(B.groups[g])):o==='advance'?src.every(g=>walking(B.groups[g])):o==='hold'?src.every(holding):src.every(g=>B.groups[g].order===o))});
  // the formation buttons: lit when every selected group it suits stands in it; dimmed when it suits none of them
  document.querySelectorAll('[data-form]').forEach(b=>{const f=b.dataset.form,fit=src.filter(g=>formFits(g,f)),on=fit.length>0&&fit.every(g=>B.groups[g].form===f);b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));b.disabled=!fit.length});
  // (a shooters' flag dimmed when none of the selection shoots; lit when every one of them that does has it)
  document.querySelectorAll('[data-flag]').forEach(b=>{const f=b.dataset.flag,l=src.filter(g=>grpUnits(g).some(u=>flagEligible(u,f))),on=l.length>0&&l.every(g=>B.groups[g][f]);b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));b.disabled=!l.length;
    if(f==='shieldWall'){const m=gs.flatMap(grpUnits),eligible=m.filter(shieldEligible).length,active=m.filter(shieldWallActive).length;b.title='Shield wall (a stance slot: Q, W or E by the kind): '+eligible+'/'+m.length+' eligible, '+active+' supported and active. Supported shield infantry: 35% less frontal damage, 40% slower. Charge/run lowers shields.';b.setAttribute('aria-label',b.title)}});
  // unit cards, the selected unit's details and the top bar (battlehud.js)
  bhudCards();document.querySelectorAll('[data-grp]').forEach(b=>bhudCard(b,b.dataset.grp));bhudInfo();bhudTop();
}
// the world's speed (SPEEDS, TRAVEL_FAST: core.js), lit on its button; why: Travel fast ends (world.js fastWatch), said in the log.
// Travel fast will not start with danger in sight
function setSpeed(n,why,rest=false){
  if(!rest&&typeof companyRules!=='undefined')companyRules.speedChanged();
  if(why&&G.speed===TRAVEL_FAST&&n!==TRAVEL_FAST)log('Travel fast ends: '+why+'.','bad');
  G.speed=n;window.mobileWorldHud?.speed();document.querySelectorAll('[data-speed]').forEach(b=>{const on=+b.dataset.speed===n;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))})}
function pauseUI(){const b=$('#pause');if(!b)return;b.innerHTML=icon(G.paused?'play':'pause',14);b.setAttribute('aria-label',G.paused?'Play':'Pause');b.classList.toggle('on',!!G.paused)}
function togglePause(){G.paused=!G.paused;pauseUI();updateHUD(true)}
