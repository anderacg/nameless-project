'use strict';
/* ---------- the test kit: the helpers the suites used to copy (doc/CORE_DESIGN.md, K2) ----------
   Loaded by tests/harness.js before every suite (it is not a suite itself: the runners leave it out of the full sweep), so a
   suite can use Kit.* at once. Each helper does exactly what the suites' own copies did; a suite that needs a little more
   says so (Kit.world({town:null}), Kit.done({cont:true})).
   Kit.suite(body): window.RUN with the report made: body({ok, info, o}) runs in a try (an exception reads EXC), then the
   report, with the page's errors (ERR), goes into <pre id="OUT"> for the runner to read. */
const Kit={
  // Progress uses the wall clock: visual fingerprint tests deliberately freeze performance.now.
  progress(stage,detail={}){console.info('TEST_PROGRESS '+JSON.stringify({stage,...detail,at:Date.now()}))},
  paintProgress(){
    const paint=window.paintSteps;let n=0;
    window.paintSteps=function*(...args){const id=++n,at=Date.now();Kit.progress('painting chunk',{id,x:args[1],y:args[2],fine:args[8]?.fine||1});
      const value=yield* paint.apply(this,args);Kit.progress('painted chunk',{id,ms:Date.now()-at});return value};
    return()=>{window.paintSteps=paint};
  },
  // ---- a screen of w x h px: the page's box, and the style sheets' @media rules answered for that size (they read the browser's
  // window, which a suite cannot size); returns what puts both back
  screen(w,h){
    const scr=document.getElementById('screen'),css=scr.style.cssText,was=[],size={width:w,height:h};
    const answer=m=>m.replace(/\((min|max)-(width|height):\s*([\d.]+)px\)/g,(q,end,of,px)=>(end==='min'?size[of]>=px:size[of]<=px)?'(min-width: 0px)':'(max-width: 0px)')
      .replace(/\(orientation:\s*(\w+)\)/g,(q,o)=>(o==='portrait')===(h>=w)?'(min-width: 0px)':'(max-width: 0px)');
    const walk=rules=>{for(const r of rules){
      if(r instanceof CSSMediaRule){const m=r.media.mediaText,to=answer(m);if(to!==m){was.push([r,m]);r.media.mediaText=to}}
      if(r.cssRules)walk(r.cssRules)}};
    for(const sheet of document.styleSheets)walk(sheet.cssRules);
    scr.style.cssText=css+';width:'+w+'px;height:'+h+'px';
    return()=>{for(const [r,m] of was)r.media.mediaText=m;scr.style.cssText=css};
  },
  // ---- the report
  report(){
    const o=[];
    return {
      o,
      ok:(c,m)=>o.push((c?'PASS ':'FAIL ')+m),
      info:m=>o.push('INFO '+m),
      exc:e=>o.push('EXC '+e.message+' '+e.stack),
      out(){
        const d=document.createElement('pre');
        d.id='OUT';
        d.textContent=o.concat(ERR.map(e=>'ERR '+e)).join('\n');
        document.body.appendChild(d);
      },
    };
  },
  suite(body){
    window.RUN=()=>{
      const r=Kit.report();
      try{
        body(r);
      }catch(e){
        r.exc(e);
      }
      r.out();
    };
  },
  // ---- the page
  q:s=>document.querySelector(s),
  qa:s=>[...document.querySelectorAll(s)],
  // the panel's HTML and its text
  panel:()=>document.getElementById('panel').innerHTML,
  text:()=>document.getElementById('panel').textContent,
  // a key pressed (code: 'KeyP', 'Escape'…; key: its character)
  key:(code,k)=>window.dispatchEvent(new KeyboardEvent('keydown',{code,key:k,bubbles:true})),
  // ---- a game
  // no saves or settings left from an earlier suite
  fresh(){
    try{localStorage.clear()}catch(e){}
  },
  // a new game (bg: the background; seed: Math.random seeded first), its events quiet
  begin(bg,seed){
    Kit.fresh();
    if(seed!=null)Math.random=T.seeded(seed);
    T.act('begin',bg||'soldier');
    T.G.quietEvents=true;
  },
  // nothing on the map but you and the holdings (what is left out: keep, a list of the names to keep)
  clear(keep){
    const W=T.W,k=new Set(keep||[]);
    if(!k.has('bandits'))T.bandits.length=0;
    for(const n of ['monsters','caravans','refugees','folk','patrols','fights','critters'])if(!k.has(n))W[n]=[];
    if(!k.has('lords'))W.lords.forEach(l=>{l.x=-9999;l.y=-9999});
  },
  // back on the map: the panel hidden, no meeting (more: other fields of G to set, as {town:null, encCool:0}); a quest's reward
  // window closed too (ui/questreward.js: it stays over whatever opens next, its Continue the first a bottom bar or Esc finds)
  world(more){
    const G=T.G;
    T.hidePanel();
    T.QuestReward.close();
    G.mode='world';
    G.modal=false;
    G.enc=null;
    if(more)Object.assign(G,more);
  },
  // the marching armies on the map (world/march.js): their soldiers and leaders are the battle's figures drawn smaller
  // (WORLD_BATTLE.sprite/scale), so resampled on purpose, and a caravan's cart with them (caravans.js drawCaravanArt); Kit.marching is true while one is drawn (watchMarch: the hook on,
  // its return takes it off; hide: not drawn at all, for a look at the map's own pixels)
  marching:false,
  watchMarch(hide){
    const fs=['drawMarcher','drawMarchLeader','drawCaravanArt',...(hide?['marchCircle']:[])],keep=fs.map(n=>window[n]);// (hidden: their rings too, drawn smooth)
    fs.forEach((n,i)=>{window[n]=function(){if(hide)return;Kit.marching=true;try{return keep[i].apply(this,arguments)}finally{Kit.marching=false}}});
    return ()=>fs.forEach((n,i)=>{window[n]=keep[i]});
  },
  // a battle begun as Start Battle begins it: a world battle's armies formed up first (worldbattle.js BattleMuster), at most steps of
  // dt s (false: they never formed up)
  engage(steps=4000,dt=.05){
    const b=T.B;if(!b)return false;
    for(let i=0;i<steps&&b.muster?.active&&T.B===b;i++)T.updateBattle(dt);
    T.beginFight();return !b.muster?.active;
  },
  // battle b brought to its end and settled (fn first, if any: it may settle it itself). A fight on the map opens no window
  // (worldcombat.js WorldCombat.complete), so what it said (its short messages) and the report a field's would have shown
  settle(b,fn){
    const out={said:[],html:''},toast=window.toast,show=window.lootShow;
    window.toast=(m,...a)=>{out.said.push(String(m));return toast(m,...a)};
    window.lootShow=(head,...a)=>{out.html=head;return show(head,...a)};
    try{
      if(fn)fn();
      for(let i=0;i<400&&T.B===b&&!b.over;i++)T.updateBattle(.05);
      if(T.B===b)T.finishBattle();
    }finally{
      window.toast=toast;
      window.lootShow=show;
    }
    return out;
  },
  // the perks offered taken, the first each time (cont: the result's Continue first; world: then back on the map)
  done(o){
    const G=T.G;
    if(o&&o.cont)T.act('cont');
    while(G.mode==='perk')T.act('perk',G.perkOffer[0]);
    if(o&&o.world)Kit.world(o.world===true?null:o.world);
  },
  // you at (x,y), going nowhere, the land around you seen
  goTo(x,y){
    const P=T.P;
    P.x=x;
    P.y=y;
    P.tx=null;
    P.stay=null;
    T.reveal();
  },
  // the test field by holding h (the march and click suites': open land 240, 200 px off Ashford's gate), [x, y]: that spot while no
  // holding's lots lie within 12 tiles of it and its ground is open within 5, else the nearest such spot round it, 2 tiles a step (the hamlets' tracks, 2026-11-04,
  // moved Wardenhall's farm onto the old one); east, ns: the lots kept that many tiles off it east (and west, 2 less) and north and
  // south (a suite whose scene runs farther: tests/paths.js, marchabout.js); none such, the one with the fewest
  field(h,east=14,ns=12){
    const t=T,TILE=t.TILE,x0=h.x+240,y0=h.y+200,bare=(x,y)=>{const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);
      if(!t.WM.has(tx-14,ty-Math.max(14,ns))||!t.WM.has(tx+Math.max(14,east),ty+Math.max(14,ns)))return false;for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++)if(t.tAt(tx+i,ty+j)!==t.T_OPEN)return false;
      let n=0;for(const z of t.TOWNS)for(const l of z.lots||[])if(!(l.x+l.n<tx-Math.max(12,east-2)||l.x>tx+east||l.y+l.n<ty-ns||l.y>ty+ns))n++;return n?-n:true};
    // (none clear: the spot with the fewest lots in its box)
    let best=null,bn=-Infinity;const look=(x,y)=>{const v=bare(x,y);if(v===true)return true;if(v!==false&&v>bn){bn=v;best=[x,y]}return false};
    if(look(x0,y0))return [x0,y0];
    for(let r=1;r<=30;r++)for(let k=0;k<8*r;k++){const a=k/(8*r)*6.2832,x=x0+Math.cos(a)*r*2*TILE,y=y0+Math.sin(a)*r*2*TILE;if(look(x,y))return [x,y]}
    return best||[x0,y0];
  },
  // you at a holding's gate (by name or the holding; Ashford by default)
  goHome(town){
    const h=typeof town==='object'?town:T.townBy(town||'Ashford');
    Kit.goTo(h.x,h.y);
    return h;
  },
  // ---- time
  // n steps of fn(dt) (the world's by default), stopping early once until() holds; the steps taken
  frames(n,dt,fn,until){
    const step=fn||(d=>T.updateWorld(d));
    let i=0;
    for(;i<n&&!(until&&until());i++)step(dt==null?.05:dt);
    return i;
  },
  // travel toward (x,y) on the map until you get there, something stops you, or max steps; the steps taken
  travel(x,y,max){
    const P=T.P,G=T.G;
    P.tx=x;
    P.ty=y;
    return Kit.frames(max||4000,.05,null,()=>G.mode!=='world'||P.tx==null||Math.hypot(P.x-x,P.y-y)<2);
  },
  // ---- the dice
  // Math.random fixed (v: a number, or a function) while fn runs
  stub(v,fn){
    const r0=Math.random;
    Math.random=typeof v==='function'?v:()=>v;
    try{return fn()}finally{Math.random=r0}
  },
  // Math.random gives vals in turn, then a seeded stream, while fn runs
  rolls(vals,fn,seed){
    const r0=Math.random,s=T.seeded(seed==null?4242:seed);
    let i=0;
    Math.random=()=>i<vals.length?vals[i++]:s();
    try{return fn()}finally{Math.random=r0}
  },
  /* unit kits (doc/UNIT_KITS_DESIGN.md §10.2): step 2's parts, each its own switch (RANKS statsOnly, mastery5; KITS brace, traits2,
     cap, keys2), set to on (true: all on, false: all off, or {name: on}) while fn runs, then as they were. Step 1's suites run
     with them off: the proof that the switches give step 1 back */
  kits(on,fn){
    const R=T.RANKS,K=T.KITS,sw={statsOnly:R,mastery5:R,brace:K,traits2:K,cap:K,keys2:K},was={};
    for(const [k,o] of Object.entries(sw)){was[k]=o[k];o[k]=typeof on==='object'?(on[k]??o[k]):on}
    try{return fn()}finally{for(const [k,o] of Object.entries(sw))o[k]=was[k]}
  },
  /* the panels of sel shown (laid out, some size, not invisible) that lie over one another: {n, the shown; out, each pair
     'a x b (w x h)'}. One inside another is not counted, nor a pair in meant (two class names: laid over it on purpose) */
  overlaps(sel,meant=[]){
    const R=e=>e.getBoundingClientRect(),has=(e,c)=>e.classList.contains(c),name=e=>(e.id?'#'+e.id:'')+'.'+[...e.classList].join('.');
    const seen=e=>{if(!e.getClientRects().length)return false;const r=R(e),cs=getComputedStyle(e);return r.width>1&&r.height>1&&cs.visibility!=='hidden'&&+cs.opacity>.05};
    const L=[...document.querySelectorAll(sel)].filter(seen),out=[];
    for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.contains(b)||b.contains(a))continue;
      if(meant.some(([x,y])=>has(a,x)&&has(b,y)||has(a,y)&&has(b,x)))continue;
      const p=R(a),q=R(b),w=Math.min(p.right,q.right)-Math.max(p.left,q.left),h=Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top);
      if(w>.5&&h>.5)out.push(name(a)+' x '+name(b)+' ('+Math.round(w)+'x'+Math.round(h)+')')}
    return {n:L.length,out};
  },
  /* the next new game takes n as its number (core/rng.js Rng.newGame; that one game: the next draws its own). A new game draws
     its number from Math.random once its world's sites stand (core/session.js), so it follows every lot and site of the world,
     and every named stream follows it. A battle fingerprint's fights begin on a new game, and their enemy's first ranks come
     from one of those streams ('army ranks', world/armyranks.js): each fight gives the number its world drew when its values
     were recorded, so a building more in the world leaves them be.
     (2026-12-26: they had moved, none for a battle rule, with the harbours, the ruins and the mills (the owner's, tasks of
     2026-12-26); with these numbers every case of battlesetup, battleresolution, actorrules, attackrules, battlecommands and
     aishare gave its recorded value again on that world, and they are now given for good) */
  game(n){
    const R=T.Rng,own=R.newGame;
    R.newGame=function(){R.newGame=own;own.call(this);this.game=n>>>0};
  },
  // Math.random seeded while fn runs
  seeded(seed,fn){
    return Kit.stub(T.seeded(seed),fn);
  },
  /* a named stream's draws fixed while fn runs (core/rng.js: the story's and the content's, 'road', 'quests'…; what Kit.stub
     and Kit.rolls do for Math.random): v a number (every draw), a function, or a list (its values in turn, then the stream's
     own). Its int, chance, pick and weighted read them too */
  stubStream(name,v,fn){
    const s=T.rngOf(name),own=s.next;
    let i=0;
    s.next=Array.isArray(v)?()=>i<v.length?v[i++]:own.call(s):typeof v==='function'?v:()=>v;
    try{return fn()}finally{delete s.next}
  },
  // ---- meetings
  // a meeting on the map (e: as startEncounter takes it, {kind, ref, list…}), from the map
  meet(e){
    Kit.world();
    T.G.enc=e;
    T.startEncounter(e);
    return e;
  },
  // ---- the story's test kinds (doc/STORY_DESIGN.md S5): the game registers no quest chain nor gathering yet, so the suites that prove
  // their frameworks (quest chains, kinds) register these, once, inside the test page only
  storyKinds(){
    if(T.kindOf(T.QUESTCHAIN_SHAPE,'test_questchain'))return;
    // a quest chain: a job taken at the memory's town; paid, an encounter where the memory says; failed, a page of two choices
    T.defineKind(T.QUESTCHAIN_SHAPE,'test_questchain',{n:'A test quest chain',steps:[
      {id:'job',start:{quest:'supply',town:th=>th.memory.town},remember:d=>({giver:d.e.giver}),then:{paid:'meet',failed:'regret'}},
      {id:'meet',start:{encounter:'merchant',x:th=>th.memory.x,y:th=>th.memory.y}},
      {id:'regret',start:{page:{title:'Word from the giver',text:th=>(th.memory.giver||'The giver')+' is disappointed in you.',choices:[
        {icon:'gold',label:'Make amends',how:'amends',out:()=>({gold:-5,say:'You pay for the trouble.'})},
        {icon:'shoe',label:'Shrug it off',how:'shrug',out:()=>({log:'You shrug it off.'})}]}},then:{amends:null,shrug:null}}]});
    // a gathering: at the first three holdings, every 12 days, told of 3 days ahead, open for 2, a fee of 10
    T.defineKind('gathering','test_fair',{n:'Test fair',ico:'banner',text:'Stalls and games on the green.',places:()=>T.TOWNS.slice(0,3).map(h=>h.name),
      schedule:{every:12},announce:3,lasts:2,fee:10});
  },
};
