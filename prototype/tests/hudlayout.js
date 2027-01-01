'use strict';
window.PHONE=true;// (run in a phone's window, 844 x 390 with touch: tests/run-tests.ps1)
// The map's panels never on one another (the owner, 2026-12-02: "Why quest panel collide with other panel? Make sure all panel show
// in the menu ir screen are not colliding"): the band's card, the tracker, the quick bar, the minimap and its dial, the day, the
// bottom bar, and the drawers and details it opens. Each placed by its measure (ui/inkhud.js InkHud#place, ui/questtrack.js
// QuickBar#place), measured again when it changes size: a card measured while hidden stood 0 px tall, and the tracker rose under it.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,ash=t.townBy('Ashford');Kit.begin('soldier',1);Kit.clear();Kit.world({encCool:1e9});Kit.goTo(ash.x+120,ash.y+90);G.mode='world';G.modal=false;
 const scr=document.getElementById('screen'),was=t.trackFold.all;scr.dataset.mode='world';
 window.requestAnimationFrame=()=>0;t.frame();const hud=()=>{t.updateHUD(true);t.questTrackHUD();t.inkHud?.place();t.quickBar.place()},R=e=>e.getBoundingClientRect();
 const SEL='.ink-hero,.ink-day,.ink-dial,.campaign-mobile-survey,#qtrack .qt-list,#qtrack .qt-pop,#qtrack .qt-survival,#quickbar .qb-btn,.mwh-dock>div,#worldSpeedChoices,#worldCamChoices,#worldMapChoices,#stats,.lgroup,#camBar';
 // (the dial is laid over the minimap's rim on purpose)
 const MEANT=[['ink-dial','campaign-mobile-survey']];
 const check=what=>{const c=Kit.overlaps(SEL,MEANT);ok(c.n>=5&&!c.out.length,what+': '+c.n+' panels, none on another'+(c.out.length?' ('+c.out.join('; ')+')':''))};
 const click=id=>{document.getElementById(id).click();hud()};
 try{
  if(!t.trackFold.all)t.trackFold.toggle();
  const q=Kit.seeded(5,()=>t.makeQuest('bounty',ash));Kit.seeded(6,()=>q.accept());t.QuestTrack.set('q'+q.id);hud();hud();
  check('on the map, a quest tracked and its note up');
  // ---- measured while hidden: 0 px tall; placed again, the tracker under the card again
  {const h=document.querySelector('.ink-hero');scr.style.setProperty('--ink-hero-h','0px');t.inkHud.place();
   const l=document.querySelector('#qtrack .qt-list');ok(h&&scr.style.getPropertyValue('--ink-hero-h')===h.offsetHeight+'px'&&(!l||R(l).top>=R(h).bottom),'a stale card height measured again: the tracker under the card ('+scr.style.getPropertyValue('--ink-hero-h')+')')}
  // ---- the quick bar over the bottom bar, not on it
  {const b=document.getElementById('quickbar');b.style.bottom='0px';t.quickBar.place();const d=document.querySelector('.mwh-dock');
   ok(d&&R(b).bottom<=R(d).top,'the quick bar placed over the bottom bar again ('+Math.round(R(d).top-R(b).bottom)+' px over it)')}
  click('speedToggle');check('the speed drawer open');window.mobileWorldHud.close();hud();
  {const pad=document.getElementById('viewPad'),h=pad.hidden;pad.hidden=false;click('camToggle');pad.hidden=false;check('the camera\'s drawer open');window.mobileWorldHud.close();pad.hidden=h;hud()}
  click('mapToggle');check('the map drawer open');window.mobileWorldHud.close();hud();
  document.querySelector('.ink-hero').click();hud();ok(scr.classList.contains('party-open'),'the card opens the party\'s details');check('the party\'s details open');
  document.querySelector('.ink-hero').click();hud();check('closed again');
  // ---- the clock's tick in parts (the owner, 2026-12-19: "Can you make movement smooth and not look lagging?"; ui/hud.js HudTick,
  //      gfx/render.js frame): the band card, hidden on the map, not built; the tracker, then your card, on the two frames after
  //      the tick's own (main.js: the tick, then its frame); all of it at once when asked (updateHUD(true)); the card fresh the
  //      moment the party's details open; nothing while loading; a part's error thrown on its own
  {const H=t.HudTick,P=t.P,st=document.getElementById('stats'),hero=document.querySelector('.ink-hero'),g0=P.gold,shown=e=>e.getClientRects().length>0,
     card=()=>st.querySelector('.gold')?.textContent,mine=()=>hero.querySelector('.ink-res b')?.textContent,m0=g0.toLocaleString('en'),qt=window.questTrackHUD;let asked=0;
   try{hud();t.frame();t.frame();P.gold=611;window.questTrackHUD=()=>{asked++;return qt()};t.updateHUD();t.frame();
    ok(!shown(st)&&H.late&&card()===String(g0)&&H.todo.length===2&&!asked&&mine()===m0,'a tick on the map and its own frame: the band card, not in sight, is not built; the tracker and your card are left to the frames after it');
    t.frame();const one=[H.todo.length,asked,mine()];t.frame();
    ok(one[0]===1&&one[1]===1&&one[2]===m0&&!H.todo.length&&asked===1&&mine()==='611','the frame after it brings the tracker up to date, the next one your card (your gold '+mine()+'): one part a frame');
    P.gold=722;t.updateHUD();t.updateHUD();ok(H.todo.length===2&&asked===2&&mine()==='722','no frame between two ticks: what the first left is done as the second comes');
    hero.click();ok(scr.classList.contains('party-open')&&shown(st)&&card()==='722'&&!H.late,'the party\'s details opened: the band card written at once, as it stands now (your gold '+card()+')');
    P.gold=833;t.updateHUD();ok(card()==='833','in sight, each tick writes it');hero.click();
    P.gold=944;t.updateHUD();t.updateHUD(true);ok(!shown(st)&&!H.todo.length&&!H.late&&card()==='944'&&mine()==='944','asked for all of it (updateHUD(true)): all at once, the hidden card too, nothing left to a frame');
    // (and nothing written that says what it said: a part set to its own value is still a write, its style worked out again)
    {const mo=new MutationObserver(()=>{});mo.observe(scr,{subtree:true,attributes:true,attributeOldValue:true});t.updateHUD();H.rest();H.rest();H.rest();t.updateHUD(true);
     const same=mo.takeRecords().filter(r=>r.attributeName!=='style'&&r.target.getAttribute(r.attributeName)===r.oldValue).map(r=>(r.target.id||r.target.className)+' '+r.attributeName);mo.disconnect();
     ok(!same.length,'a tick and a full update with nothing changed: no attribute written again with what it held'+(same.length?' ('+[...new Set(same)].join('; ')+')':''))}
    // (loading: the HUD kept out of it as main.js keeps it, supplyNow stopping a waterskin fill; the change seen once it ends)
    {const G=t.G,m0=G.mode,sn=window.supplyNow;let n=0;t.updateHUD();t.frame();H.late=true;H.cls='';window.supplyNow=()=>(n++,sn());
     const mw=scr.classList.contains('mobile-world');
     try{G.mode='loading';scr.classList.remove('mobile-world');const vis=shown(st);H.rest();H.seen();const left=H.todo.length,cls=H.cls,n0=n;G.mode=m0;scr.classList.toggle('mobile-world',mw);H.rest();
      ok(vis&&!n0&&left===2&&cls===''&&H.cls!==''&&H.todo.length===1,'while loading (the band card in sight: '+vis+') the tick\'s parts wait and no change of the screen is taken up (supplies worked out '+n0+' times, '+left+' parts left); taken up as it ends')}
     finally{window.supplyNow=sn;G.mode=m0;scr.classList.toggle('mobile-world',mw);t.updateHUD(true)}}
    // (a part's error thrown on its own, as main.js throws the HUD's, not into the frame's)
    {const st0=window.setTimeout,thrown=[];window.setTimeout=f=>{try{f()}catch(e){thrown.push(e.message)}};let out=null;
     try{H.todo.push(()=>{throw new Error('part')});H.fresh=false;H.rest()}catch(e){out=e}finally{window.setTimeout=st0}
     ok(!out&&thrown.join()==='part'&&!H.todo.length,'a part that throws: thrown on its own, the frame goes on ('+(out?out.message:thrown.join())+')')}
   }finally{window.questTrackHUD=qt;P.gold=g0;if(scr.classList.contains('party-open'))hero.click();hud()}}
  // (the notch's insets: kept by the window's size and the page's four --sa-*, the whole of the page's own style never made into text)
  {const C=CSSStyleDeclaration.prototype,d=Object.getOwnPropertyDescriptor(C,'cssText'),rs=document.documentElement.style,was=rs.getPropertyValue('--sa-t');let n=0;
   Object.defineProperty(C,'cssText',{configurable:true,get(){n++;return d.get.call(this)},set(v){d.set.call(this,v)}});
   try{const a=t.safeInsets();rs.setProperty('--hl-other','1px');const b=t.safeInsets();rs.setProperty('--sa-t','13px');const c=t.safeInsets();
    ok(n===0&&a===b&&c!==a&&c.t===13,'the notch\'s insets: kept through a change to another of the page\'s properties, read again at once when a safe inset changes (top '+c.t+' px), the page\'s style never read as text ('+n+' times)')}
   finally{Object.defineProperty(C,'cssText',d);rs.removeProperty('--hl-other');if(was)rs.setProperty('--sa-t',was);else rs.removeProperty('--sa-t');t.safeInsets()}}
  // ---- Back to me over the map (the owner, 2026-12-11, a phone held upright: "Ui seems bug here", over the tracker and the dial;
  //      ui/inkhud.js InkHud#placeCam): clear of every panel; with a panel in its way it goes under the panels at the top
  {const M=t.MapCam,SZ=t.STRATEGIC_ZOOM,b=document.getElementById('camBar'),x=document.createElement('div'),near=t.INK.cam.near;try{SZ.force=true;M.loose();M.button();hud();
    ok(!b.hidden&&t.shownBox(b),'Back to me shown while the view is off your band');check('Back to me up');
    const host=b.offsetParent,r=t.boxIn(b,host);t.INK.cam.near+=',.hl-block';x.className='hl-block';Object.assign(x.style,{position:'absolute',display:'block',left:(r.left-10)+'px',top:(r.top-4)+'px',width:(r.width+20)+'px',height:(r.height+8)+'px'});host.appendChild(x);
    t.inkHud.place();const r2=t.boxIn(b,host),rx=t.boxIn(x,host);
    ok(rx.bottom>0&&r2.top>=rx.bottom,'a panel in its way: Back to me put under it (top '+Math.round(r2.top)+', the panel\'s foot '+Math.round(rx.bottom)+')');
    {const mo=new MutationObserver(()=>{});mo.observe(b,{attributes:true});t.inkHud.place();t.inkHud.place();const w=mo.takeRecords().length;mo.disconnect();
     ok(!w&&t.boxIn(b,host).top===r2.top,'placed again with nothing moved: it stays where it was put, not taken home and put back ('+w+' writes)')}
  }finally{x.remove();t.INK.cam.near=near;SZ.force=false;M.free=false;M.homing=false;M.button();hud()}
   ok(b.hidden&&!b.style.top,'home again: Back to me put away, in its own place')}
  // ---- the survival card (the owner, 2026-12-05, its two buttons hung out past it on a phone: "Fix this button"): all of it in the card,
  // its buttons under its words, the close at its corner (ink-hud.css .qt-survival; it was laid on a new quest's one-line grid)
  {const S=t.survivalGuide,was=S.offer;try{for(const need of ['water','food']){S.offer={need,goal:{name:'Westbury well',x:t.P.x+64,y:t.P.y-64},until:performance.now()/1000+600};hud();
    const c=document.querySelector('#qtrack .qt-survival'),b=c&&R(c),K=c?[...c.querySelectorAll('b,small,.btn,.qt-x')]:[],out=K.filter(e=>{const r=R(e);return !r.width||r.left<b.left-.5||r.right>b.right+.5||r.top<b.top-.5||r.bottom>b.bottom+.5}),
      B=c?[...c.querySelectorAll('.btn')]:[],w=c&&c.querySelector('small'),x=c&&c.querySelector('.qt-x');
    ok(K.length===5&&!out.length&&B.every(e=>R(e).top>=R(w).bottom)&&R(x).top<R(w).top&&R(x).left>=R(w).right-1,'the survival card ('+need+'): its name, words, two buttons and close all in the card ('+Math.round(b?b.width:0)+' px wide), the buttons under the words, the close at its corner'+(out.length?': out '+out.map(e=>e.className||e.tagName).join(', '):''));
    check('the survival card up ('+need+')')}}finally{S.offer=was;hud()}}
 }finally{if(t.trackFold.all!==was)t.trackFold.toggle()}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
