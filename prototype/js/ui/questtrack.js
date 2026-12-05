'use strict';
/* ---------- the quest tracker (the owner, 2026-10-30: "a quest tracking tab at the left-hand side, opposite the map, for quick
   access like RPG games"; a new quest's note "pops up below that tracking tab and disappears by itself after 5 secs, with an
   animation to show the time running out"; 2026-11-04: 5 secs more, and a small close button). On the world map, under your band card (a phone: at the top left, the card hidden):
   the quests you track (world/quests.js QuestTrack.list), each its title, what to do now and which way; a click opens it in your
   Quests; the one marked on the map in gold. Each quest you take shows its note below it for QTRACK.show s, its bar running down (several taken at once: their notes stacked, at most QTRACK.stack, the oldest first; the owner, 2026-10-30): Track adds it
   to the tracker and marks it, its × (in its top corner) lets it go, as the time does.
   A note's time (the owner, 2026-12-05: "the quest track cooldown seems bug"): the seconds it has left to show (left), real ones,
   counted only while the tracker is on screen: a quest taken in a talk shows its whole time once the window is shut (the time had
   run under it: 4 s of talk, and the note went with its bar at 40%). Its bar is set by that time each time the tracker is drawn
   (a bar put back on the page starts over: redrawn at 9 s it stood full, and the note went a second later). ---------- */
const QTRACK={show:10,fade:.3,gap:8,mapControls:24,stack:3,fold:2,foldKey:'ashmark.qtrack.all'};
const QT={el:null,pops:[],at:0,on:false};
/* ---------- quick access (the owner, 2026-12-02: "For quest tracking make it stick on screen for a quick access icon, equipment as
   well"; "The quest panel should be the old position and new circle buttons should align bottom right"): round icons pinned on
   the map at its bottom right, a column over the bottom bar's buttons and as theirs: Quests opens your Quests (ui/questwindow.js
   openQuests; the owner, 2026-12-05: "make quest button show the quest panel instead of toggle on/off the quest tracking"), the count
   of those you track on it; Gear opens your equipment (the Bag: ui/inventory.js openInv). QUICKBAR: art, each icon's painting
   (ui/icons.js); gap: px between the bottom bar and them (Gear's name tag hangs under it); bars: the bottom bars they stand over,
   the first shown ---------- */
const QUICKBAR={art:{quests:'scroll',gear:'helm',pets:'feather'},gap:12,bars:['.mwh-dock','nav.dock']};
class QuickBar{
  constructor(){this.el=null}
  btn(k,label,title){return '<button type="button" class="qb-btn" data-qb="'+k+'" title="'+title+'" aria-label="'+label+'">'+icon(QUICKBAR.art[k],52,'qb-art')+'<span class="qb-tag">'+label+'</span><b class="qb-n" hidden></b></button>'}
  make(host){const el=this.el=document.createElement('nav');el.id='quickbar';el.className='quickbar';el.setAttribute('aria-label','Quick access');
    el.innerHTML=this.btn('quests','Quests','Your quests')+this.btn('gear','Gear','Your equipment')+this.btn('pets','Pets','Your pets');host.appendChild(el);
    el.addEventListener('click',e=>{const b=e.target.closest('[data-qb]');if(!b)return;e.stopPropagation();const k=b.dataset.qb;if(k==='quests')openQuests();else if(k==='pets')openPets();else openInv()})}
  // (each HUD tick, with the tracker: shown on the map as it is, its count of quests tracked)
  sync(on,host){if(!this.el)this.make(host);const el=this.el;el.hidden=!on;if(!on)return;
    const q=el.querySelector('[data-qb="quests"]'),b=q.querySelector('.qb-n'),n=QuestTrack.list().length;b.hidden=!n;if(b.textContent!==String(n))b.textContent=n;el.querySelector('[data-qb="pets"]').hidden=!Pets.list.length;// (Pets once you have one: world/pets.js)
    this.place()}
  // (over the bottom bar shown: a phone's dock (ui/input.js MobileWorldHud) or the windows' (Ashmark.html nav.dock: on a desktop they
  //  had stood on its Journal), else at the screen's foot; laid again whenever one of them or the screen changes size or comes into
  //  sight (ResizeObserver), not only on a HUD tick: measured while it was hidden, Gear had stood on Menu)
  place(){const el=this.el;if(!el||el.hidden)return;const host=el.parentNode,bars=QUICKBAR.bars.map(s=>document.querySelector(s)).filter(Boolean);
    (this.lay??=new Relayout(()=>this.place())).watch(host,...bars);
    const d=bars.find(shownBox);el.style.bottom=d?(host.getBoundingClientRect().height-boxIn(d,host).top+QUICKBAR.gap)+'px':''}
}
const quickBar=new QuickBar();
/* ---------- the tracker's quests folded or all (the owner, 2026-12-05: "make sure the questracking can expand quest list that are
   being tracked"): folded, QTRACK.fold of them (the one marked on the map first); its head (how many) opens all of them and folds
   them again, the choice kept (QTRACK.foldKey); all of them scroll within the room down to the bottom bar ---------- */
class TrackFold{
  constructor(){this.all=false;try{this.all=localStorage.getItem(QTRACK.foldKey)==='1'}catch(e){}}
  toggle(){this.all=!this.all;try{localStorage.setItem(QTRACK.foldKey,this.all?'1':'0')}catch(e){}}
  shown(ks){return this.all?ks:[...ks].sort((a,b)=>(b===P.track)-(a===P.track)).slice(0,QTRACK.fold)}
  head(n){const more=n>QTRACK.fold;return '<button type="button" class="qt-head qt-fold" data-act="qt-fold"'+(more?' aria-expanded="'+this.all+'"':' disabled')+'>Quests · '+n+
    (more?'<span class="qt-more">'+(this.all?'Fewer ▴':'All '+n+' ▾')+'</span>':'')+'</button>'}
  // (all of them: the list no lower than the bottom bar shown, else the screen's foot)
  fit(el){const l=el.querySelector('.qt-quests');if(!l)return;if(!this.all){if(l.style.maxHeight)l.style.maxHeight='';return}
    const host=el.parentNode,bar=QUICKBAR.bars.map(s=>document.querySelector(s)).find(shownBox),foot=bar?boxIn(bar,host).top:host.getBoundingClientRect().height;
    l.style.maxHeight=Math.max(60,foot-boxIn(l,host).top-QTRACK.gap)+'px'}
}
const trackFold=new TrackFold();
// (a tracked one's lines: its title, what to do, the way to it)
function qtLines(k){
  const q=QuestTrack.quest(k),th=QuestTrack.questChain(k),g=QuestTrack.goal(k);
  const title=th?qwStoryName(th):q?q.title:'',todo=th?th.note||'Under way.':q.state==='completed'?'Return to '+qwReturnTo(q)+' for your reward':q.handsOver?q.aim():q.todo();
  return{title,todo,way:g?questWay(g):''};
}
// (where it stands: under the band card while it shows (all of it, its lines past its box too), else at the top left)
function qtPlace(el){
  if(window.campaignHud?.desktop){const map=worldMiniRect(),k=cv.clientWidth/VW;el.style.top=((map.y+map.h+UW_FRAME)*k+QTRACK.gap+QTRACK.mapControls)+'px';el.style.left='auto';el.style.right='var(--e-r)';return}el.style.right='';
  const s=document.getElementById('stats'),phone=document.getElementById('screen')?.classList.contains('mobile-world'),up=!phone&&s&&s.offsetParent&&!s.hidden&&getComputedStyle(s).display!=='none';// (a phone: the card a sheet over the bottom bar, the tracker at the top)
  el.style.top=up?s.offsetTop+Math.max(s.offsetHeight,s.scrollHeight)+QTRACK.gap+'px':'';el.style.left=up?s.offsetLeft+'px':'';
  if(phone&&typeof worldMiniRect==='function'){const m=worldMiniRect(),k=cv.clientWidth/VW;el.style.setProperty('--qt-phone-width',Math.max(140,Math.min(270,(m.x-UW_FRAME)*k-el.offsetLeft-8))+'px')}
}
// each HUD tick (render.js updateHUD): drawn afresh only when what it shows has changed
function questTrackHUD(){
  let el=QT.el;const host=document.querySelector('.hudlayer');if(!host)return;
  if(!el){el=QT.el=document.createElement('aside');el.id='qtrack';el.className='qtrack';el.setAttribute('aria-label','Road guide and tracked quests');host.appendChild(el);
    el.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b){e.stopPropagation();act(b.dataset.act,b.dataset.arg)}})}
  const scr=document.getElementById('screen'),now=performance.now()/1000,on=G.mode==='world'&&!G.modal&&!scr?.classList.contains('party-open');
  {const gone=on&&QT.on?Math.max(0,now-QT.at):0;QT.at=now;QT.on=on;for(const p of QT.pops)p.left-=gone;QT.pops=QT.pops.filter(p=>p.left>0)}
  const ps=QT.pops.slice(-QTRACK.stack),survival=typeof survivalGuide!=='undefined'?survivalGuide.popup():'',ks=QuestTrack.list();
  quickBar.sync(on,host);el.hidden=!on;if(!on){if(el.dataset.sig){el.innerHTML='';el.dataset.sig=''}return}qtPlace(el);
  const rows=trackFold.shown(ks).map(k=>{const L=qtLines(k);return '<button type="button" class="qt-row'+(k===P.track?' on':'')+'" data-act="qt-open" data-arg="'+k+'" title="Open it in your Quests"><b>'+htmlText(L.title)+'</b><small>'+htmlText(L.todo)+'</small>'+(L.way?'<em>'+htmlText(L.way)+'</em>':'')+'</button>'}).join('');
  const going=p=>p.left<QTRACK.fade;
  const pop=p=>'<div class="qt-pop'+(going(p)?' going':'')+'" role="status" data-k="'+p.k+'"><button type="button" class="qt-x" data-act="qt-hide" data-arg="'+p.k+'" aria-label="Close" title="Close">×</button><span class="qt-new">New quest</span><b>'+htmlText(p.title)+'</b><div class="qt-btns"><button type="button" class="btn sm primary" data-act="qt-track" data-arg="'+p.k+'">Track</button></div><div class="qt-bar"><i style="animation-duration:'+QTRACK.show+'s"></i></div></div>';
  const goal=roadGuide.goal(),note=companyRules.recover?'Resting until ready':goal?htmlText(goal.name)+' · '+htmlText(questWay(goal)):'',guide='<div class="qt-list qt-road"><button type="button" class="qt-row" data-act="road-open" aria-label="Nearby: things found close by, and rest" title="Things found close by, and rest">'+icon('map',14)+' <b>Nearby</b><span class="qt-road-more" aria-hidden="true">›</span>'+'<small>'+(note||'Hunt, camps, ruins · rest')+'</small></button></div>';
  const html=guide+(rows?'<div class="qt-list qt-quests'+(trackFold.all?' qt-all':'')+'">'+trackFold.head(ks.length)+rows+'</div>':'')+(ps.length?'<div class="qt-pops">'+ps.map(pop).join('')+'</div>':'')+survival,sig=html.replace(/ going/g,'')+ps.map(p=>going(p)?'g':'').join('');
  if(el.dataset.sig===sig)return trackFold.fit(el);
  // (a note already shown is kept as it was, the rest drawn afresh; each one's bar, kept or new, from the time it has left)
  const old=new Map([...el.querySelectorAll('.qt-pop')].map(d=>[d.dataset.k,d]));el.innerHTML=html;el.dataset.sig=sig;
  for(const d of el.querySelectorAll('.qt-pop')){const o=old.get(d.dataset.k),n=o||d;if(o){d.replaceWith(o);o.classList.toggle('going',d.classList.contains('going'))}
    const p=QT.pops.find(p=>p.k===n.dataset.k),bar=n.querySelector('.qt-bar i');if(p&&bar)bar.style.animationDelay=(p.left-QTRACK.show)+'s'}
  trackFold.fit(el);
}
// a quest taken: its note (a story's step has its story's place in your Quests; one tracked already, none)
worldOn('quest:new',d=>{const q=d&&d.q;if(!q||q.type==='firststeps'||q.type==='heroambition'||q.story||QuestTrack.list().includes('q'+q.id))return;
  QT.pops.push({k:'q'+q.id,title:q.title,left:QTRACK.show});if(QT.el)QT.el.dataset.sig='';if(typeof updateHUD==='function'&&WM)questTrackHUD()});
onAct('qt-',(a,arg)=>{
  if(a==='qt-fold')trackFold.toggle();
  else if(a==='qt-track'){QuestTrack.set(arg);QT.pops=QT.pops.filter(p=>p.k!==arg)}
  else if(a==='qt-hide')QT.pops=QT.pops.filter(p=>p.k!==arg);
  else if(a==='qt-open'){const it=qwItems().find(x=>x.k===arg);if(!it||G.mode!=='world')return;const S=qwState();S.tab=it.tab;S.sel=arg;S.open=true;S.ask=null;S.from=null;openQuests()}
  questTrackHUD();
});
