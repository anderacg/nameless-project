'use strict';
/* ---------- the mini games (the owner, 2027-01-01: "Add mini game for breaking the prison or any other circumstances like lock picking
   etc.", and of the five ideas: "Go all"; doc/KNACKS_DESIGN.md): a check you would roll for, done by your own hand instead. About ten
   seconds, one thumb, a close-up of it in 3D (gfx/knack3d.js) over the screen.
   Knack.ask(kind, o, done) stands where Dice.check and Dice.after stood: o {p, label, draw, bonus} the check as it was, its chance p how
   easy the game is (your skills are in it already; ease: another measure of it, where the game is only part of the whole; drill: only for practice, ui/knackgrow.js), done(won, by) what comes of it, by 'hand' or 'chance'. "Leave it to chance", until you begin, is the
   roll as it always was, and so is every ask where no game can be shown (KNACK.on off, the 3D view not up). More of o: back() Back, until
   your first touch (none: no Back); begin() your first touch: it counts from here; holds() whether it may still go on (false: dropped,
   drop() called, nothing won or lost); look: what the scene is told; note: who or what helps, a few words; chanceSay: that roll's button in other
   words (Break it open).
   A game is a class of its own (ui/knackgames.js): plain sums of its own state, step(dt) by step, no drawing in it.
   The map runs on behind it when it was running (G.mode 'world': a cell), at 1x; in a place's window it waits, as it does there. ---------- */
const KNACK={on:true,step:1/60,ease:[.05,.95],end:.45,
  /* lock: spot how far out the right place may lie (of the pick's whole turn, -1 to 1), good half its width by ease, fall how far round
     it the lock still gives a little, turn and back its speed a second, give how long a pick stands the strain (s), picks how many */
  lock:{spot:.85,good:[.03,.12],fall:.42,steep:2.1,turn:1.5,back:3,give:[.45,.8],ebb:.05,picks:[2,4]},
  // bars: saw how long the cut takes (s); away, tell, look: how long he looks elsewhere, turns, looks; nerve how long till he is sure; calm
  bars:{saw:[8.5,5],away:[.9,3],tell:[.25,.6],look:[.9,1.6],nerve:[.28,.5],calm:.03},
  // keys: good the half of the moment they are in reach (s), pass how long he takes across (s), rest between, tries, out the hook's own time
  keys:{good:[.055,.17],pass:[2.6,3.8],rest:[.5,1.3],tries:3,out:.12},
  // trap: the needle's pull up and down, drag, the safe band's half and its drift, hold how long in all (s), strain out of it (s), ebb in it
  trap:{up:2.3,down:2,drag:1.6,good:[.085,.17],drift:.28,hold:4.5,strain:[1.9,2.8],ebb:.3,grace:.8},
  // iron: cool how long a heat lasts (s), fire how long in the coals, hot the right heat, good half its width, blows, need to call it good
  iron:{cool:[1.25,2],fire:.9,hot:.46,good:[.05,.12],blows:5,need:3},
  // horse: stay how long (s), fall how fast a lean grows, kick how hard it throws you, every how often (s), tell how long before, lean yours
  horse:{stay:9,fall:[1.35,.7],kick:[1.25,.75],every:[1,1.7],tell:.38,lean:3.4},
  // arm: push yours while he tires and while he bears down, his, breath how long you can push (s), rest how fast it comes back, tire and bear how long each, long when the table calls it (s)
  arm:{good:[.5,.68],poor:.05,his:[.33,.15],breath:1.7,rest:.8,tire:[.9,1.5],bear:[1,2],tell:.3,long:16},
  // dice: three each, one more throw of those you do not keep; keep: what the other one keeps
  dice:{n:3,keep:4,roll:.9,think:.7}};
const knackEase=p=>Math.max(KNACK.ease[0],Math.min(KNACK.ease[1],p));

class Knack{
  static now=null;
  static kinds={};
  static rand=()=>Math.random();
  static between([a,b]){return a+(b-a)*this.rand()}
  // whether a game can be shown now: switched on, the 3D view up
  static can(){return KNACK.on&&typeof document!=='undefined'&&typeof World3D!=='undefined'&&World3D.live()&&!!World3D.V&&typeof Knack3D!=='undefined'}
  static ask(kind,o,done){if(kind)o={...o,kind};if(!this.can()||!this.kinds[kind])return this.chance(o,done);
    this.now?.drop();return new Promise((res,rej)=>{const k=new this.kinds[kind](o);k.kind=kind;k.done=(won,by)=>{try{res(done(won,by,k))}catch(e){rej(e)}};k.open()})}
  // (the roll as it always was)
  static chance(o,done){o.begin?.();if(o.p==null)return done(null,'chance');const won=Dice.check(o.p,o.label,o.draw,o.bonus||0);if(o.kind)KnackGrow.give(KnackGrow.prof(o.kind),KnackGrow.worth(o.kind,won)*KNACK_GROW.chance);return Dice.after(()=>done(won,'chance'))}

  constructor(o){this.o=o;this.e=knackEase(o.ease??o.p??.5);this.t=0;this.held=false;this.over=null;this.begun=false;this.acc=0;this.k=KNACK[this.constructor.key]}
  // (what your trees give it: data/tree.js, the k… effects)
  gift(k){return tm(k)}
  // (a number between two by how easy it is: [hard, easy])
  by([a,b]){return a+(b-a)*this.e}
  // ---- what each game says of itself: title, how it is done, its big button (null: none), its meters [{k, n, v 0 to 1, bad, zone: the good part of it, its v a mark}]; step(dt); press, release, drag(d, e: down)
  title(){return ''}
  how(){return ''}
  button(){return null}
  meters(){return []}
  left(){return ''}
  step(){}
  press(){}
  release(){}
  drag(){}
  tap(){}
  // (the end of it: won, and what happened in a few words; its button then Continue)
  finish(won,say,quit){if(this.over)return;this.over={won,say,at:this.t,grow:quit?null:KnackGrow.give(KnackGrow.prof(this.kind),KnackGrow.worth(this.kind,won,this.e,this.o.drill))};this.held=false;sfx(won?'confirm':'refused');this.paint(true)}

  // ---- on the screen
  open(){const s=document.getElementById('screen'),el=this.el=document.createElement('div');Knack.now=this;this.mode=G.mode;this.speed=G.speed;if(G.mode==='world')G.speed=1;
    el.id='knack';el.className='kn kn-'+this.kind;el.setAttribute('role','dialog');el.setAttribute('aria-label',this.title());
    const c=this.o.chance===false?['kn-quit',null,'Give up']:['kn-chance',null,(this.o.chanceSay||'Leave it to chance')+(this.o.p!=null?' ('+Math.round(this.o.p*100)+'%)':'')];
    el.innerHTML='<header><b>'+this.title()+'</b><small class="kn-how">'+this.how()+(this.o.note?' <i>'+this.o.note+'</i>':'')+'</small></header><div class="kn-stage"></div><div class="kn-say" role="status" aria-live="polite"></div>'+
      '<div class="kn-low"><div class="kn-meters"></div><button class="btn primary kn-act" type="button"></button>'+nav(this.o.back?['kn-back',null,'Back']:null,c)+'</div>';
    s.appendChild(el);document.body.classList.add('knacking');
    const act=el.querySelector('.kn-act'),stage=el.querySelector('.kn-stage');let id=null,x=0,y=0;
    const down=e=>{e.preventDefault();e.stopPropagation();if(this.over)return this.close();this.start();this.hold(true)},up=e=>{e.stopPropagation();this.hold(false)};
    act.addEventListener('pointerdown',down);act.addEventListener('pointerup',up);act.addEventListener('pointercancel',up);act.addEventListener('lostpointercapture',up);
    act.addEventListener('click',e=>{e.stopPropagation();if(!e.detail&&this.over)this.close()});// (a key's own press: Enter on Continue)
    stage.addEventListener('pointerdown',e=>{e.preventDefault();id=e.pointerId;x=e.clientX;y=e.clientY;stage.setPointerCapture?.(id);if(!this.over){const r=stage.getBoundingClientRect();this.tap((e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1,e)}});
    stage.addEventListener('pointermove',e=>{if(e.pointerId!==id||this.over)return;const r=stage.getBoundingClientRect(),w=Math.min(r.width,420)/2,d=(e.clientX-x)/w,h=(e.clientY-y)/w;if(!d&&!h)return;x=e.clientX;y=e.clientY;this.start();this.drag(d,h)});
    const off=e=>{if(e.pointerId===id){id=null;this.letgo?.()}};stage.addEventListener('pointerup',off);stage.addEventListener('pointercancel',off);
    // (its bottom bar: Back, the roll, Give up: not in the panel, whose clicks input.js hears)
    el.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b){e.stopPropagation();routeAct(b.dataset.act,b.dataset.arg)}});
    el.addEventListener('contextmenu',e=>e.preventDefault());
    this.keys={};this.scene=new Knack3D.scenes[this.kind](this);this.paint(true);el.tabIndex=-1;el.focus({preventScroll:true})}
  // (the first touch: it counts from here)
  start(){if(this.begun)return;this.begun=true;this.o.begin?.();this.paint(true)}
  hold(on){if(this.over||on===this.held)return;this.held=on;on?this.press():this.release()}
  // (a key while it is up: the arrows or A, D, W and S turn, Space or Enter the button, Esc Back or the roll; none reaches the game)
  static key(k,down,e){const q=this.now;if(!q)return false;if(k==='tab')return false;if(down&&e?.repeat)return true;
    if(k===' '||k==='enter'){const b=document.activeElement;if(b?.dataset?.act&&q.el.contains(b)&&!q.begun&&k==='enter'){if(down)b.click();return true}if(q.over){if(down)q.close();return true}if(down)q.start();q.hold(down);return true}
    if(k==='arrowleft'||k==='a')q.keys.l=down;else if(k==='arrowright'||k==='d')q.keys.r=down;else if(k==='arrowup'||k==='w')q.keys.u=down;else if(k==='arrowdown'||k==='s')q.keys.d=down;
    else if(k==='escape'&&down){const b=q.over?q.el.querySelector('.kn-act'):q.el.querySelector('.nav [data-nav="back"]')||q.el.querySelector('.nav [data-nav="close"]');if(q.over)q.close();else b?.click()}return true}
  // its frame: the game a step on, its scene drawn; true: nothing else is to draw (main.js loop). One played on the map itself (map: ui/joust.js) lets
  // the map draw, and puts what is its own over it after (over)
  static frame(now){const q=this.now;if(!q)return false;const dt=Math.min(.1,Math.max(0,(now-(q.at??now))/1000));q.at=now;
    if(q.o.holds&&!q.o.holds()||G.mode!==q.mode){q.drop();return false}
    if(!World3D.live()||!World3D.V){q.roll();return false}
    q.run(dt);q.dt=dt;q.paint();if(q.map)return false;q.scene.draw(dt);return true}
  static over(){const q=this.now;if(q?.map&&q.scene&&World3D.live()&&World3D.V)q.scene.inset(q.dt||0,q.view)}
  run(dt){if(this.over){this.t+=dt;return}
    const K=this.keys,h=(K.r?1:0)-(K.l?1:0),v=(K.d?1:0)-(K.u?1:0);if(h||v){this.start();this.drag(h*dt*this.turnRate,v*dt*this.turnRate)}
    if(!this.begun&&!this.idle){this.t+=dt;return}
    this.acc+=dt;while(this.acc>=KNACK.step&&!this.over){this.acc-=KNACK.step;this.t+=KNACK.step;this.step(KNACK.step)}}
  turnRate=.9;
  paint(all){const el=this.el;if(!el)return;const q=s=>el.querySelector(s),b=this.over?'Continue':this.button(),a=q('.kn-act');
    setHtml(q('.kn-meters'),this.over?KnackGrow.html(this.over.grow):this.left()+this.meters().map(m=>'<div class="kn-meter'+(m.bad?' bad':'')+'"><span>'+m.n+'</span><i role="progressbar" aria-label="'+m.n+'">'+(m.zone?'<em style="left:'+Math.round(m.zone[0]*100)+'%;width:'+Math.round((m.zone[1]-m.zone[0])*100)+'%"></em><b style="left:'+Math.round(m.v*100)+'%"></b>':'<u style="width:'+(Math.round(Math.max(0,Math.min(1,m.v))*50)*2)+'%"></u>')+'</i></div>').join(''));
    setHtml(a,b||'');a.hidden=!b;if(this.held!==a._on){a._on=this.held;a.classList.toggle('on',this.held)}
    setHtml(q('.kn-say'),this.over?'<strong class="'+(this.over.won===null?'':this.over.won?'good':'bad')+'">'+this.over.say+'</strong>':this.word||'');
    if(all){const n=q('.nav');n.hidden=!!this.over;const k=n.querySelector('[data-nav="back"]'),c=n.querySelector('[data-nav="close"]');if(k)k.hidden=this.begun;if(this.begun&&c.dataset.act!=='kn-quit'){c.dataset.act='kn-quit';c.textContent='Give up'}c.hidden=!this.begun&&this.o.chance===false;el.classList.toggle('over',!!this.over)}}
  // ---- away: its end told to who asked; Back; dropped (the world took it out of your hands); left to the roll
  shut(){if(Knack.now===this)Knack.now=null;document.body.classList.remove('knacking');this.el?.remove();this.el=null;try{this.scene?.free()}catch(e){}this.scene=null;if(this.mode==='world'&&G.mode==='world')G.speed=this.speed}
  close(){if(!this.over||this.t-this.over.at<KNACK.end)return;const {won}=this.over;this.shut();this.done(won,'hand')}
  back(){if(this.begun||!this.o.back)return;this.shut();this.o.back()}
  drop(){this.shut();this.o.drop?.()}
  // (once begun there is no roll to fall back on: you may only give it up)
  quit(){if(this.begun)this.finish(false,'You give it up.',true)}
  roll(){if(this.over)return;this.shut();Dice.wait(Knack.chance({...this.o,begin:this.begun?null:this.o.begin},(won,by)=>this.done(won,by)),()=>{})}
}
onAct('kn-',a=>{const q=Knack.now;if(!q)return;if(a==='kn-back'){uiSfx('back');q.back()}else if(a==='kn-chance')q.begun||q.roll();else if(a==='kn-quit')q.quit()});
