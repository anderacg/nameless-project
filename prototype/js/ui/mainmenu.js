'use strict';
/* ---------- the main menu (the owner, 2026-10-22: the game opens on it, no world made until a campaign starts or a save loads) ----------
   One screen over the game's canvas (Ashmark.html #mainmenu): the static world artwork behind it all (art/ui/menu-world.webp),
   down the left the banner (its iron and cloth, the emblem, ASHMARK, an ornament) with five buttons: New Campaign (the New game
   page, then the New world screen, then forging: ui.js showTitle, session.js begin), Continue (the latest save,
   dimmed with none: save.js loadGame), Load game (the save slots), Settings (ui.js's Settings window), Quit (the tab closed where the browser lets a page
   close itself, else the farewell page that says to close it); under them Wiki. A line of lore at the bottom right
   changes every MAINMENU.loreMs. The title's other pages (ui.js showTitle) are windows over the scene, the banner hidden.
   On mobile the menu fills the screen, centred, with no scene or cloth drawn; the emblem hides on short screens.
   Arrows move between the buttons, Enter presses one; Esc does nothing here (ui.js onEscape).
   The desktop world view is a local static background; the emblem and title use the largest whole pixel scale that fits. */
const MAINMENU={loreMs:9000,
  mobileQuery:'(max-width:720px), (max-width:960px) and (max-height:540px), (pointer:coarse) and (max-width:1100px)',
  lore:['The road was built to feed the valleys.','Every holding remembers who burned it.','In the Vale, a shield wall is a wall of neighbours.',
    'The Karn Clans keep their oaths as they keep their gates: shut.','A banner is only cloth until someone rides beneath it.',
    'Salt League ships carry anything that pays, and a few things that bite.','The Ashgor Horde counts its wealth in horses and in grudges.',
    'The elves planted the southern woods before anyone counted years.']};
const MainMenu={el:null,scene:null,size:'',lore:0,loreAt:0,
  init(){const el=this.el=document.getElementById('mainmenu');if(!el)return;
    el.addEventListener('click',e=>{const b=e.target.closest('[data-mm]');if(b&&!b.disabled)this.pick(b.dataset.mm)});
    addEventListener('keydown',e=>this.key(e));addEventListener('resize',()=>{this.size=''});
    {const b=document.createElement('div');b.className='mm-build';b.textContent='Build '+BUILD+(buildCode()&&' · '+buildCode());el.appendChild(b)}// (which version this is: core.js BUILD, and the version tags' code)
    this.loreAt=performance.now();this.lore=Math.floor(Date.now()/MAINMENU.loreMs)%MAINMENU.lore.length;this.loreShow()},
  // (a button: what it does is the title's own act)
  pick(k){({new:()=>act('menu','new'),continue:()=>act('load'),settings:()=>act('menu','settings'),quit:()=>act('menu','exit'),load:()=>act('menu','load'),wiki:()=>act('menu','wiki')}[k]||(()=>{}))()},
  shown(){return !!this.el&&!this.el.hidden},
  // the title is on (ui.js showTitle): the menu shows, its page named (main: the banner and the lore; another: the scene only)
  show(){if(!this.el)return;this.el.hidden=false;this.el.dataset.page=G.menu||'main';this.layout()},
  // the main page: Continue open with a save (its line as the button's title), the first open button focused
  main(sv){if(!this.el)return;const c=this.el.querySelector('[data-mm="continue"]');c.disabled=!sv;c.title=sv?'Continue: '+saveLine(sv):'No saved game yet';
    const n=this.el.querySelector('.mm-note');n.textContent=LastRun.note();n.hidden=!n.textContent;// (the page closed under you: core/lastrun.js)
    const f=this.el.querySelector('.mm-btn:not([disabled])');if(f)f.focus({preventScroll:true})},
  // arrows: up and down the buttons (round at the ends)
  key(e){if(!this.shown()||G.mode!=='title'||G.menu!=='main'||!/^Arrow(Up|Down)$/.test(e.key))return;e.preventDefault();
    const L=[...this.el.querySelectorAll('.mm-btn:not([disabled])')],i=L.indexOf(document.activeElement),d=e.key==='ArrowDown'?1:-1;
    const n=L[i<0?(d>0?0:L.length-1):(i+d+L.length)%L.length];if(n)n.focus()},
  /* every frame (main.js loop): shown on the title and behind the loading that leaves it; the screen's mode kept to the title
     (render.js frame does that elsewhere: the HUD hides on it); only the lore changes over the static artwork */
  frame(now){if(!this.el)return;const L=typeof LOADING!=='undefined'&&LOADING,on=G.mode==='title'||G.mode==='loading'&&!!L.keep&&L.keep.mode==='title';
    if(this.el.hidden!==!on){this.el.hidden=!on;if(!on){this.scene=null;this.size=''}}if(!on)return;
    if(G.mode==='title'){const sc=document.getElementById('screen');if(sc&&sc.dataset.mode!=='title'){sc.dataset.mode='title';if(typeof hideTip==='function')hideTip()}this.el.dataset.page=G.menu||'main'}
    if(!this.size)this.layout();if(this.el.dataset.mobile==='true')return;
    if(now-this.loreAt>=MAINMENU.loreMs){this.loreAt=now;this.lore=(this.lore+1)%MAINMENU.lore.length;this.loreShow()}
  },
  loreShow(){const p=this.el&&this.el.querySelector('.mm-lore p');if(!p)return;p.textContent=MAINMENU.lore[this.lore];p.classList.remove('in');void p.offsetWidth;p.classList.add('in')},
  // Static title/emblem sizes; unused scene canvases remain one pixel on both layouts.
  layout(){const el=this.el,sc=document.getElementById('screen');if(!el||el.hidden||!sc)return;const dpr=dprOf(),cw=sc.clientWidth,ch=sc.clientHeight;if(!cw||!ch)return;
    const mobile=matchMedia(MAINMENU.mobileQuery).matches;el.dataset.mobile=String(mobile);
    const key=[cw,ch,dpr,mobile,el.dataset.page].join();if(key===this.size)return;this.size=key;
    const px=(c,w,h,k)=>{c.width=w;c.height=h;c.style.width=w*k/dpr+'px';c.style.height=h*k/dpr+'px'};
    this.cv=el.querySelector('.mm-art');
    this.scene=null;px(this.cv,1,1,1);px(el.querySelector('.mm-cloth'),1,1,1);
    // (the title and emblem stay as small static pictures; mobile draws neither a scene nor a cloth background)
    const tc=el.querySelector('.mm-title canvas'),T=this.word||(this.word=MenuArt.menuTitle()),tr=el.querySelector('.mm-title').getBoundingClientRect(),
      tk=Math.max(1,Math.floor(Math.min(tr.width*dpr/T.width,ch*dpr*.1/T.height)));px(tc,T.width,T.height,tk);tc.getContext('2d').drawImage(T,0,0);
    const em=el.querySelector('.mm-emblem'),ec=em.querySelector('canvas'),er=em.getBoundingClientRect();
    if(er.width&&er.height){const E=this.emb||(this.emb=MenuArt.menuEmblem()),ek=Math.max(1,Math.floor(Math.min(er.width*dpr/(E.width+8),er.height*dpr/(E.height+6))));px(ec,E.width,E.height,ek);ec.getContext('2d').drawImage(E,0,0)}
  }
};
