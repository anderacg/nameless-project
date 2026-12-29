'use strict';
/* ---------- the fronts of an assault (doc/COMMANDER_DESIGN.md "The three-front siege"; the owner, 2026-12-29: "Ok"): where the
   wall you storm can be gone at, each a place with a name: the gate your ram is at, and each stretch of wall your ladders stand
   against (battle/ringworks.js RingWorks#setLadders: two flanks; one more beside an army of yours camped at another side).
   Before the assault one plan, made on the 3D field itself (SiegePlan; the owner, 2026-12-29: "Make the plan screen use 3d
   screen"): each group of yours on a front, in reserve, or left to its captain. A foot group on a front is its captain's, kept
   to that front's ways (battle/commander.js Commander#siege); shooters and riders stand back from it, yours to order. The
   garrison's reserve stands behind the front most threatened
   (battle/wallgarrison.js WallGarrison#shift), so a feint draws it off. Over each front a plate: your men against theirs; tap
   one with a group chosen to send it there. The outer wall broken, the fronts end: the fight is in the court, its captain's.
   B.fronts; none in the lab, in a sandbox or in your own defence of a wall. ---------- */
// on: fronts at all. flank: half tiles between two stretches of ladders (the second flank that far from the first, at least).
// reach: half tiles round a front's place within which a man counts as at it. back: half tiles out from the wall its shooters and
// riders stand; apart: between two such groups, side by side. every: s between its looks. reserve: the garrison's: every s it
// looks; least: the men at a front worth moving for; lead: the times they must outnumber those at the front it stands behind
const SIEGE_FRONTS={on:true,flank:10,reach:9,back:5,apart:3,every:.5,reserve:{every:2,least:4,lead:1.5}};
const WALL_SIDES={N:'North',S:'South',E:'East',W:'West'};
class SiegeFronts{
  // (made once the wall's defenders are posted: battle/worldbattle.js WorldBattleSetup#initialize)
  static begin(b,a){const w=b.works;b.fronts=SIEGE_FRONTS.on&&w&&!w.atk&&!a.arms&&!b.opts.sandbox?new SiegeFronts(w):null}
  constructor(w){this.w=w;this.t=0;this.seen=0;this.build();this.propose()}
  /* (its fronts, of the outer wall while it stands: the gate first, then the ladders by stretches, a ladder within
     SIEGE_FRONTS.flank half tiles of a stretch's first with it; named by their wall, two on one wall by their end of it. That
     wall broken (its gate, a stretch brought down), none: the fight is in the court, an inner ward its captain's as before) */
  build(){const w=this.w,X=SIEGE_FRONTS,L=this.list=[],g=w.ramGate();this.sig=this.sign();if(w.broken())return;
    if(g)L.push({id:'gate',kind:'gate',g,lad:[],n:(WALL_SIDES[g.side]||'Main')+' gate'});
    for(const l of w.lad){if(l.ward)continue;const F=L.find(F=>F.kind==='lad'&&Math.abs(F.lad[0].hx-l.hx)+Math.abs(F.lad[0].hy-l.hy)<X.flank);if(F)F.lad.push(l);else L.push({id:'lad'+L.length,kind:'lad',lad:[l]})}
    const lads=L.filter(F=>F.kind==='lad');for(const F of lads){const p=this.place(F);F.side=w.sideAt(p.x,p.y)}
    for(const F of lads){const p=this.place(F),o=lads.find(O=>O!==F&&O.side===F.side),q=o&&this.place(o),ns=F.side==='N'||F.side==='S';
      F.n=o?(ns?(p.x<q.x?'West':'East'):p.y<q.y?'North':'South')+' ladders':WALL_SIDES[F.side]+' wall ladders'}}
  // (what its fronts were made from: the wall whole or broken, its ladders)
  sign(){return +this.w.broken()+':'+this.w.lad.filter(l=>!l.ward).length}
  // (a front's ladders still standing against their wall; its place and the way out from the wall there, field px)
  ladders(F){return F.lad.filter(l=>this.w.lad.includes(l))}
  place(F){if(F.kind==='gate'){const g=F.g;return{x:g.x,y:g.y,nx:g.nx,ny:g.ny}}
    const L=this.ladders(F).length?this.ladders(F):F.lad,n=L.length;return{x:L.reduce((a,l)=>a+l.x,0)/n,y:L.reduce((a,l)=>a+l.y,0)/n,nx:L[0].nx,ny:L[0].ny}}
  // (open to your men: the gate with a ram brought or its leaf broken; ladders, one standing)
  open(F){return F.kind==='gate'?!!(this.w.ram||F.g.open):this.ladders(F).length>0}
  at(id){const F=this.list.find(F=>F.id===id);return F&&this.open(F)?F:null}
  usable(){return this.list.filter(F=>this.open(F))}
  foot(g){return g.role==='inf'}
  /* (a group's front, 'reserve', or null: a foot group of yours while its captain has it; another while it stands where the
     front put it; an order of your own takes it back, and its front is forgotten) */
  of(g){const id=g&&g.front;if(!id)return null;const R=id==='reserve',F=R?null:this.at(id);
    const ok=(R||F)&&(!g.player||(R||!this.foot(g)?g.order==='hold'&&!aiHas(g)&&(!g.fAt||Math.hypot(g.ax-g.fAt.x,g.ay-g.fAt.y)<8):aiHas(g)));
    if(!ok){delete g.front;delete g.fAt;return null}return R?'reserve':F}
  // (where a group that shoots or rides stands at front F: SIEGE_FRONTS.back half tiles out, beside those there already)
  stand(F,g){const X=SIEGE_FRONTS,k=this.w.unit,p=this.place(F),n=Object.values(B.groups).filter(o=>o!==g&&o.fAt&&o.front===F.id).length,s=((n+1)>>1)*(n&1?1:-1)*X.apart*k;
    return{x:p.x+p.nx*X.back*k-p.ny*s,y:p.y+p.ny*X.back*k+p.nx*s}}
  /* (groups ids to front id, or to 'reserve': a foot group of yours to its captain, kept to the front; your shooters and riders
     to their place back from it; a group in reserve holds where it is, yours to order; an allied army's keeps its captain) */
  send(ids,id){const R=id==='reserve',F=R?null:this.at(id);if(!B||B.muster?.active||B.over||!R&&!F)return false;
    for(const k of ids){const g=B.groups[k];if(!g||g.role==='hero'||g.resolve?.routed)continue;delete g.ladAt;delete g.fAt;
      if(!g.player){g.front=R?null:id;continue}
      if(!R&&this.foot(g)){setGroupsAuto([k],true,true);g.casual='attack'}
      else{setGroupsAuto([k],false,true);g.casual='hold';g.amEnd();if(R)g.hold();else{const p=this.stand(F,g);g.standAt(p.x,p.y);g.fAt={x:g.ax,y:g.ay}}}
      g.front=id}
    this.seen=0;setOrderUI();return true}
  // (groups ids off their front: their captain's, to go where he sees fit)
  free(ids){for(const k of ids){const g=B.groups[k];if(!g||g.role==='hero')continue;delete g.front;delete g.fAt;delete g.ladAt;if(g.player){setGroupsAuto([k],true,true);g.casual='attack'}else g.front=null}this.seen=0;setOrderUI()}
  /* (the plan it opens with: your foot the captain has, as he would send them: the nearest SIEGE_AI.ram of them at the gate
     while it stands and a ram is brought, the rest by turns at the ladders, each ladder a turn; the gate down already, none) */
  propose(){const w=this.w,gate=this.at('gate'),ways=this.usable().filter(F=>F.kind==='lad').flatMap(F=>this.ladders(F).map(()=>F));if(w.open)return;
    const ram=w.ramPoint(),d=g=>{const C=g.centre();return Math.hypot(C.x-ram.x,C.y-ram.y)},mine=playerGroups().map(k=>B.groups[k]).filter(g=>this.foot(g)&&aiHas(g)&&grpUnits(g.id).length).sort((a,b)=>d(a)-d(b));
    const nRam=gate&&w.ram?ways.length?Math.max(1,Math.round(mine.length*SIEGE_AI.ram)):mine.length:0;
    mine.forEach((g,i)=>{const F=i<nRam?gate:ways[(i-nRam)%(ways.length||1)];if(F)g.front=F.id})}
  // (the armies beside yours in the fight, by whose men each group's are: each {id, name, groups})
  armies(){const w=this.w,by=new Map();
    for(const g of Object.values(B.groups)){if(g.player||g.team!==w.atk)continue;const m=grpUnits(g.id),o=m[0]&&m[0].sourceArmy;if(!o||o===P)continue;let a=by.get(o);if(!a)by.set(o,a={id:by.size+1,n:o.name||o.src?.name||'An army',groups:[]});a.groups.push(g.id)}
    return [...by.values()]}
  /* (the men at each front, a man at one front at most, by id {you, they, near}: yours those of a group sent to it, and those of
     no front within its reach, the nearest front's; theirs within its reach, the nearest's; near: the stormers standing within
     its reach whatever their front, what the garrison's reserve goes by) */
  tally(){const w=this.w,R=SIEGE_FRONTS.reach*w.unit,L=this.usable(),P=L.map(F=>F.kind==='gate'?[F.g]:this.ladders(F)),T=new Map(L.map(F=>[F.id,{you:0,they:0,near:0}]));
    for(const u of B.units){if(u.hp<=0||u.rout||u.left)continue;const foe=battleEnemy(w.atk,u);if(!foe&&u.team!==w.atk)continue;let b=-1,bd=R;P.forEach((W,i)=>{for(const p of W){const d=Math.hypot(u.x-p.x,u.y-p.y);if(d<bd){bd=d;b=i}}});// (by its nearest way: ladders may stand either side of a gate)
      const at=b<0?null:T.get(L[b].id);if(foe){if(at)at.they++;continue}if(at)at.near++;const f=B.groups[u.grp]?.front,to=f&&T.get(f)||(f?null:at);if(to)to.you++}
    return T}
  /* (is p on your own side of the town: the front nearest it not an army's alone (its own ladder). Your shooters with the captain
     look for a place to shoot from there only (commander.js shooters): else they walk round the town to the wall an army of yours is at) */
  yours(p){let b=null,bd=1/0;for(const F of this.usable()){const q=this.place(F),d=Math.hypot(q.x-p.x,q.y-p.y);if(d<bd){bd=d;b=F}}return !b||!(b.kind==='lad'&&b.lad.every(l=>l.army))}
  threat(F){return this.tally().get(F.id)?.near||0}
  count(F){const c=this.tally().get(F.id);return c?{you:c.you,they:c.they}:{you:0,they:0}}
  // (the front the garrison's reserve stands behind: the one nearest its men, or null with none left)
  reserveAt(){const m=this.w.gar?.reserve?.()||[];if(!m.length)return null;const C=centroid(m);let best=null,bd=Infinity;
    for(const F of this.usable()){const p=this.place(F),d=Math.hypot(p.x-C.x,p.y-C.y);if(d<bd){bd=d;best=F}}return best}
  /* (every SIEGE_FRONTS.every s: the wall broken or its ladders changed, the fronts made again; an allied army's foot with no
     front yet, the one nearest it: it storms from its own side) */
  step(dt){if((this.t-=dt)>0)return;this.t=SIEGE_FRONTS.every;const w=this.w;if(this.sig!==this.sign())this.next();const F=this.usable();
    for(const g of Object.values(B.groups)){if(g.player||g.team!==w.atk||g.front!==undefined||!this.foot(g)||!grpUnits(g.id).length)continue;const C=g.centre();let best=null,bd=Infinity;
      for(const f of F){const p=this.place(f),d=Math.hypot(p.x-C.x,p.y-C.y);if(d<bd){bd=d;best=f}}g.front=best?best.id:null}}
  /* (the wall broken, or its ladders changed: the fronts made again; every group off its old front (your reserve stays yours);
     the plan the captain would make for the new ones, and you told) */
  next(){const had=this.list.length;for(const g of Object.values(B.groups)){if(g.front==='reserve'||g.front===undefined)continue;if(g.player)this.free([g.id]);else delete g.front}
    this.build();this.propose();this.seen=0;if(had&&!this.list.length)toast('The wall is broken: the fight is in the court now.')}
  // ---- the marks over the 3D field (draw only): a plate over each front, its name, your men against theirs, the reserve behind
  // it; while you plan (SiegePlan), the groups sent to it too, each by its name
  static layer(){let el=document.getElementById('bFronts');if(el)return el;el=document.createElement('div');el.id='bFronts';el.className='bfronts';el.hidden=true;
    el.addEventListener('click',e=>{const F=B&&B.fronts;if(!F)return;const t=e.target.closest('[data-tok]'),b=e.target.closest('[data-front]');if(t)SiegePlan.pick(t.dataset.tok);else if(b)F.tap(b.dataset.front)});document.getElementById('screen').appendChild(el);return el}
  // (each frame of a battle, gfx/render.js drawBattle: nothing of it without fronts)
  static frame(){const F=B&&B.fronts,on=!!F&&G.mode==='battle'&&!B.over&&!B.muster?.active,el=F||document.getElementById('bFronts')?this.layer():null;
    if(el){el.hidden=!on;if(on)F.draw(el)}SiegePlan.frame(on?F:null)}
  /* (who is to be sent: an army of yours picked by its token, else the groups chosen on the cards, your hero aside; none with All
     chosen. token: a group's mark on a plate, its name and its men; an army's, its name) */
  chosen(){const a=SiegePlan.army!=null&&SiegePlan.sel===B.sel&&this.armies().find(o=>o.id===SiegePlan.army);if(a)return a.groups;SiegePlan.army=null;
    return B.sel==='all'?[]:selGroups().filter(k=>B.groups[k].role!=='hero'&&grpUnits(k).length)}
  tokens(at){const C=this.chosen(),tok=(k,n,m,on)=>'<i class="tok'+(on?' on':'')+'" data-tok="'+k+'">'+htmlText(n)+'<s>'+m+'</s></i>';
    const mine=playerGroups().filter(k=>B.groups[k].role!=='hero'&&grpUnits(k).length).filter(k=>{const f=this.of(B.groups[k]);return (f==='reserve'?f:f?f.id:'')===at}).map(k=>tok(k,groupName(k),grpUnits(k).length,C.includes(k)));
    const more=at==='reserve'?[]:this.armies().filter(a=>{const f=this.of(B.groups[a.groups.find(k=>this.foot(B.groups[k]))||a.groups[0]]);return (f&&f!=='reserve'?f.id:'')===at}).map(a=>tok('@'+a.id,a.n,a.groups.reduce((n,k)=>n+grpUnits(k).length,0),SiegePlan.army===a.id));
    return mine.concat(more).join('')}
  draw(el){const now=performance.now(),k=(FRAME_CSS.w||cv.getBoundingClientRect().width)/VW,L=this.usable(),plan=SiegePlan.on;
    if(now-this.seen>400||el.children.length!==L.length){this.seen=now;const res=this.reserveAt(),pick=this.chosen().length>0,T=this.tally();
      setHtml(el,L.map(F=>{const c=T.get(F.id),t=plan?this.tokens(F.id):'';return '<button type="button" class="bfront'+(pick?' pick':'')+(plan?' plan':'')+'" data-front="'+F.id+'" title="'+htmlText(F.n)+': your men against theirs'+(pick?' (tap: send the chosen group here)':' (tap: plan the assault)')+'"><b>'+htmlText(F.n)+'</b><span><i class="me">'+c.you+'</i> : <i class="foe">'+c.they+'</i>'+(F.kind==='gate'&&F.g.open?' · open':'')+'</span>'+(res===F?'<em>their reserve</em>':'')+(t?'<u>'+t+'</u>':'')+'</button>'}).join(''));
      this.sz=[...el.children].map(b=>[b.offsetWidth,b.offsetHeight])}
    const at=[],W=VW*k,band=SiegeFronts.band(),top=band.top,bot=band.bot-6;
    L.forEach((F,i)=>{const p=this.place(F),q=fromField({x:p.x+p.nx*this.w.unit,y:p.y+p.ny*this.w.unit}),b=el.children[i],[bw,bh]=this.sz[i]||[130,50],lo=bw/2+4,hi=W-bw/2-4,m=band.mini;let x=clamp(q.x*k,lo,hi),y=clamp(q.y*k,Math.min(bot,top+bh),bot);if(m&&x+bw/2>m.l&&y-bh<m.b)x=Math.max(lo,m.l-bw/2-4);const off=x!==q.x*k||y!==q.y*k;// (clear of the map's ring)
      for(const o of at){if(!(Math.abs(o.x-x)<(o.w+bw)/2+4&&y>o.y-o.h-4&&y-bh<o.y+4))continue;const up=o.y-o.h-6,dn=o.y+bh+6;if(up-bh>=top){y=up;continue}if(dn<=bot){y=dn;continue}// (plates that would cover each other: this one over that, or under it,
        const d=(o.w+bw)/2+6,r=x>=o.x?1:-1;x=clamp(o.x+r*d,lo,hi);if(Math.abs(x-o.x)<d-1)x=clamp(o.x-r*d,lo,hi)}// or beside it where there is no room)
      at.push({x,y,w:bw,h:bh});b.classList.toggle('off',off);b.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-100%)'})}// (out of the view: at its edge, paler)
  // (a plate tapped: those chosen sent there; none chosen, the plan opened)
  tap(id){const gs=this.chosen(),F=this.at(id);if(!gs.length||!F||B.muster?.active)return SiegePlan.open();
    if(this.send(gs,id))toast(htmlText(SiegePlan.army!=null?this.armies().find(a=>a.id===SiegePlan.army).n:gs.map(groupName).join(' and '))+': to the '+htmlText(F.n.toLowerCase())+'.')}
  // (the screen's band the field shows in, CSS px: under the top marks, over the battle's bar; mini: the map's ring in its corner)
  static band(){const hud=document.querySelector('.mobile-battle-hud'),r=hud&&!hud.hidden?hud.getBoundingClientRect():null,s=document.getElementById('screen').getBoundingClientRect(),c=document.querySelector('.mini-compass:not([hidden])'),m=c&&c.getBoundingClientRect();
    return{top:44,bot:r&&r.height?r.top-s.top:s.height-190,mini:m&&m.width?{l:m.left-s.left,b:m.bottom-s.top}:null}}
  // (the view drawn back over your men and the fronts on your side, to plan by, in that band: battle/camera.js camFrame; an
  // army's own ladder round the wall may stay at the view's edge)
  look(){if(!B.world||!MapCam.live())return;const k=this.w.unit*2;camFrame([...this.usable().filter(F=>F.kind==='gate'||F.lad.some(l=>!l.army)).map(F=>{const p=this.place(F);return{x:p.x+p.nx*k,y:p.y+p.ny*k}}),...B.units.filter(u=>u.team===this.w.atk&&u.hp>0&&!u.left&&!u.waiting&&(u.hero||B.groups[u.grp]?.player))],SiegeFronts.band())}
}
/* the plan, made on the 3D field itself (the owner, 2026-12-29: "Make the plan screen use 3d screen"): the view drawn back over
   the walls, each front's plate showing who is sent to it; a bar over the battle's own (SiegePlan.bar) with what a plate cannot
   say: Reserve and Captain, and the way on. Tap a group's name on a plate (or its card), then a front, Reserve or Captain. Open
   as the armies stand ready (Begin the assault starts the fight); opened in the fight from the Orders drawer or a plate, the fight
   is held meanwhile (Resume, Esc) */
class SiegePlan{
  static on=false;static army=null;
  static bar(){let el=document.getElementById('bFrontsBar');if(el)return el;const hud=document.querySelector('.mobile-battle-hud');if(!hud)return null;el=document.createElement('div');el.id='bFrontsBar';el.className='fbar';el.hidden=true;
    el.addEventListener('click',e=>{const F=B&&B.fronts,t=e.target.closest('[data-tok]'),b=e.target.closest('[data-fplan]');if(!F)return;if(t)return this.pick(t.dataset.tok);if(!b)return;const a=b.dataset.fplan;
      if(a==='go'){const go=B.ready||B.deploy;this.close();if(go)beginFight()}else{const gs=F.chosen();if(!gs.length)return toast('Tap a group first: its name on a front, or its card.');if(a==='captain')F.free(gs);else F.send(gs.filter(k=>B.groups[k].player),'reserve')}});
    hud.prepend(el);
    {const at=hud.querySelector('.mbh-tools'),b=document.createElement('button');b.type='button';b.id='bFrontsPlan';b.textContent='Assault plan';b.addEventListener('click',()=>{window.mobileBattleHud?.close();this.open()});if(at)at.prepend(b)}// (a way to it from the Orders drawer: ui/input.js MobileBattleHud)
    return el}
  static open(){const F=B&&B.fronts;if(!F||!F.list.length||B.over||B.muster?.active||G.mode!=='battle'||this.on)return;this.on=this.fresh=true;if(!(B.ready||B.deploy)){this.was=B.paused;B.paused=true;battleSpeedUI()}F.seen=0}
  // (shut, the fight as it was before the plan held it)
  static close(){if(!this.on)return;this.on=false;this.army=null;if(this.was!=null&&B){B.paused=this.was;battleSpeedUI()}this.was=null;if(B&&B.fronts)B.fronts.seen=0}
  static esc(){if(!this.on||!B||B.ready||B.deploy)return false;this.close();return true}
  // (a token tapped: that group chosen, as by its card; an army's ('@' and its id), that army)
  static pick(k){if(k[0]==='@'){this.army=+k.slice(1);this.sel=B.sel}else{this.army=null;selectGroup(k);setOrderUI()}if(B.fronts)B.fronts.seen=0}
  static frame(F){if(this.on&&!(F&&F.list.length))this.close();const on=this.on,el=F||document.getElementById('bFrontsBar')?this.bar():null;document.getElementById('screen').classList.toggle('fronts-plan',on);
    {const b=document.getElementById('bFrontsPlan');if(b)b.hidden=!(F&&F.list.length)}if(!el)return;el.hidden=!on;if(!on)return;
    const key=F.seen+'|'+B.sel+'|'+this.army;if(key===this.key)return;this.key=key;const C=F.chosen(),before=!!(B.ready||B.deploy),who=this.army!=null?F.armies().find(a=>a.id===this.army)?.n:C.map(groupName).join(' and '),cap=F.tokens('');
    setHtml(el,'<div class="fbar-say"><b>Plan the assault</b><span>'+(C.length?htmlText(who)+': tap a front on the walls, Reserve or Captain.':'Tap a group, then a front on the walls.')+'</span></div><button type="button" class="btn sm primary" data-fplan="go">'+(before?'Begin the assault':'Resume')+'</button>'+
      '<button type="button" class="fbar-t'+(C.length?' pick':'')+'" data-fplan="reserve" title="Reserve: it waits where it stands for your order"><b>Reserve</b><u>'+F.tokens('reserve')+'</u></button><button type="button" class="fbar-t'+(C.length?' pick':'')+'" data-fplan="captain" title="Captain: he sends it where he sees fit"><b>Captain</b><u>'+cap+'</u></button>');
    if(this.fresh){this.fresh=false;F.look()}}// (the view drawn back once the bar has its place)
}
