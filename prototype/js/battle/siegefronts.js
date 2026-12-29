'use strict';
/* ---------- the fronts of an assault (doc/COMMANDER_DESIGN.md "The three-front siege"; the owner, 2026-12-29: "Ok"): where the
   wall you storm can be gone at, each a place with a name: the gate your ram is at, and each stretch of wall your ladders stand
   against (battle/ringworks.js RingWorks#setLadders: two flanks; one more beside an army of yours camped at another side).
   Before the assault one plan, made on the 3D field itself (SiegePlan; the owner, 2026-12-29: "Make the plan screen use 3d
   screen"): each group of yours on a front, in reserve, or left to its captain. A foot group on a front is its captain's, kept
   to that front's ways (battle/commander.js Commander#siege); shooters and riders stand back from it, yours to order. The
   garrison's reserve stands behind the front most threatened
   (battle/wallgarrison.js WallGarrison#shift), so a feint draws it off. Over each front a plate: your men against theirs; tap
   one with a group chosen to send it there. A stretch of the wall brought down, or a gate of it broken open, is a front of its
   own (a breach; the owner, 2026-12-29: "Go"): the fronts last the fight, a group once inside its captain's.
   Behind where you formed up, your camp (camp: the siege park, its spare ladders and stores): your reserve stands by it, and
   the garrison may come out at it (Sortie, below).
   Your own defence of a wall (def; the owner, 2026-12-29: "Go for the same plates when you defend a wall"): the same fronts,
   his: the gate his ram comes to, each stretch his ladders go up against, each breach his engines make. The plates read your
   men (the garrison beside you counted) against his. A group of yours sent to one: onto the walk's free posts by it, its
   shooters always, its foot where ladders come; else inside the gate or the breach, behind the garrison's line. In reserve:
   in the court, where your foot stood. No camp, no sortie, and the plan opens with every group its captain's, where the muster
   put it; it opens at the fight's start, the fight held, also where no army marches to its place first (stand).
   The inner ward (chain, line, advance; the owner, 2026-12-29: "Go for the inner-ward stage"): each ward a stormer passes on
   his way to the banner is a stage of its own. A way through the curtain made, the fronts are the first such ward's: its gate
   (open till the garrison shuts it, then the ram's), each stretch of ladders against its wall, each breach of it. The fight is
   held and the plan opens again; your groups on the wall lost go back to their captain, his plan made anew.
   Your defence: your groups fall back to the inner gate's front, the garrison keeping it open for them a while
   (battle/wallgarrison.js wardStep). The banner in the ward is taken from inside it alone (RingWorks#flagBy).
   B.fronts; none in the lab or in a sandbox. ---------- */
// on: fronts at all. flank: half tiles between two stretches of ladders (the second flank that far from the first, at least).
// reach: half tiles round a front's place within which a man counts as at it. back: half tiles out from the wall its shooters and
// riders stand; apart: between two such groups, side by side. every: s between its looks. reserve: the garrison's: every s it
// looks; least: the men at a front worth moving for; lead: the times they must outnumber those at the front it stands behind.
// breach: a new way in made (a stretch down, another gate open): of your foot on the captain's own plan within near half tiles
// of it and not yet up or in, the nearest share (one at least) sent to it.
// camp: your camp back times as far behind where you formed up as your engines stand (RING_FIGHT.engines), on ground clear
// room half tiles round (tries places, step half tiles apart along the line, the clearest taken), your reserve front half tiles
// before it. sortie (Sortie): on; share: of the garrison's reserve's foot told off for it, least and most men;
// after: s of the fight before it may go; odds: each look it then may; thin: your men within r half tiles of the camp, shooters
// aside, fewer than this many times its men; clear: half tiles before a gate free of yours for it to go out (or back in) by;
// pass: half tiles from the gate a man is through it; r: half tiles round a place within which men count as at it; hold: s it
// holds a place, more of its men there than yours, to burn it; decay: s lost a s else; shock: the nerve each company of yours
// loses at its camp's burning (morale.js shock); flee: under this share of its men, home; smoke: s a burnt place smokes; said:
// s the camp's plate stays after it burns. def (your defence): posts: half tiles round a front within which the walk's posts
// are its; in: half tiles inside a gate's line or a breach your men stand. stage: stop: a ward within reached, the fight held
// and the plan opened; out: half tiles out from a ward's gate, or in from a stretch, a place is looked at (which ward it lies in)
const SIEGE_FRONTS={on:true,flank:10,reach:9,back:5,apart:3,every:.5,reserve:{every:2,least:4,lead:1.5},breach:{share:.5,near:24},camp:{back:2.2,front:2,room:3,step:4,tries:9},def:{posts:14,in:3},stage:{stop:true,out:3},
  sortie:{on:true,share:.5,least:4,most:14,after:8,odds:.25,thin:.5,clear:6,pass:3,r:5,hold:8,decay:.5,shock:10,flee:.4,smoke:40,said:8}};
const WALL_SIDES={N:'North',S:'South',E:'East',W:'West'};
class SiegeFronts{
  // (made once the wall's defenders are posted: battle/worldbattle.js WorldBattleSetup#initialize)
  static begin(b,a){const w=b.works;b.fronts=SIEGE_FRONTS.on&&w&&(w.atk?!!a.defend:!a.arms)&&!b.opts.sandbox?new SiegeFronts(w):null}
  /* (your defence begun with no march to it (a fight begun where the armies stand, battle/worldbattle.js seamless): his army
     stands off while you plan, the fight held as it is when armies stand ready; Begin the defence starts it) */
  static stand(){const F=B&&B.fronts;if(!F||!F.def||B.muster||B.ready||B.over)return;B.ready=true;B.paused=true;battleSpeedUI();setOrderUI();toast('His army is before the walls. Plan your defence, then begin it.');SiegePlan.open()}
  // (def: the wall yours to defend, the stormers his)
  constructor(w){this.w=w;this.t=0;this.seen=0;this.def=!!w.atk;this.camp=this.def?null:this.campAt();this.sortie=!this.def&&SIEGE_FRONTS.sortie.on&&w.gar?new Sortie(this):null;this.line=this.lineNow();this.L=this.lineWards();this.build();if(!this.def)this.propose()}
  /* (its stages within the curtain. chain: the wards a stormer passes on his way to the banner, the outermost first: the ward
     with a gate the banner stands in (the innermost such), before it any ward the way out of its gate lies in, and so on; none:
     the banner in no ward, no stage but the curtain's. line: 0 the curtain; n the chain's nth, the first the stormers have not
     passed (past), its last for good. L: that ward, the one the fronts are of) */
  inside(W,p){const w=this.w,S=w.plan.S,i=w.half(p.x,p.y);return i>=0&&W.I.inside(i%S,(i-i%S)/S)}
  chain(){if(this.ch)return this.ch;const w=this.w,k=SIEGE_FRONTS.stage.out*w.unit,out=g=>({x:g.x+g.nx*k,y:g.y+g.ny*k}),G=(w.wards||[]).filter(W=>W.g),H=G.filter(W=>w.flagIn(W)),C=[];
    let W=H.find(W=>!H.some(O=>O!==W&&this.inside(W,out(O.g))))||H[0];while(W&&C.length<4){C.unshift(W);const p=out(W.g);W=G.find(O=>!C.includes(O)&&this.inside(O,p))}if(w.flag)this.ch=C;return C}
  /* (ward W passed, for good: its gate rammed open, a stretch of its wall down, or a stormer on the ground within it (come by a
     breach of the curtain it is built against, by its gate before that shut, or over its wall)) */
  past(W){if(W.past)return true;const w=this.w,g=W.g;return W.past=g.open&&g.hp<=0||w.secs.some(s=>s.down&&s.ward===W)||B.units.some(u=>u.team===w.atk&&u.hp>0&&!u.left&&!u.rout&&this.inside(W,u)&&!w.high(u.x,u.y))}
  lineNow(){const w=this.w,C=w.broken&&w.broken()?this.chain():[],i=C.findIndex(W=>!this.past(W));return i<0?C.length:i+1}
  lineWards(){return this.line?[this.chain()[this.line-1]]:null}
  // (is o (a gate, a stretch, a ladder: by its ward) of the wall its fronts are of; a post on the walk or a tower's top)
  inLine(o){return this.line?this.L.includes(o.ward):!o.ward}
  postIn(q){return this.inLine(q)&&(!q.top||this.inLine(q.top))}
  // (a stretch down that is a way in at this stage: of its wall; a ward's: also one of the curtain it is built against, opening into it)
  gapIn(s){if(this.inLine(s))return true;if(!this.line||s.ward)return false;const d=SIEGE_FRONTS.stage.out*this.w.unit;return this.inside(this.L[0],{x:s.x-s.nx*d,y:s.y-s.ny*d})}
  // (what a ward's fronts are called by: the banner's own Inner, one before it Middle)
  pre(){return this.line?this.line<this.chain().length?'Middle':'Inner':''}
  /* (your camp: SIEGE_FRONTS.camp.back times your engines' distance behind where you formed up, on the clearest ground there:
     nothing solid within camp.room half tiles (a farm's yard, a wood, a wall), tried along the line behind you. {x, y; ux, uy:
     the way to the wall from it}; its plate's front (campF), shown while a sortie is out) */
  campAt(){const w=this.w,a=w.a,T=w.T,X=SIEGE_FRONTS.camp,k=w.unit,you=w.you,dx=a.cx-you.x,dy=a.cy-you.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,back=RING_FIGHT.engines*a.scale*X.back,R=X.room*k;
    const full=q=>{let n=0;for(let y=-R;y<=R;y+=k/2)for(let x=-R;x<=R;x+=k/2){const o={x:q.x+x,y:q.y+y};if(!a.inside(o,0)||T&&T.solid[tIx(T,o.x,o.y)])n++}return n};let p=null,pn=Infinity;
    for(let i=0;i<X.tries&&pn>0;i++){const s=((i+1)>>1)*(i&1?1:-1)*X.step*k,q=a.openPoint({x:you.x-ux*back-uy*s,y:you.y-uy*back+ux*s},T,SIEGE_ENGINE.dry*w.k),n=full(q);if(n<pn){pn=n;p=q}}
    this.campF={id:'camp',kind:'camp',n:'Your camp',lad:[]};return{kind:'camp',x:p.x,y:p.y,ux,uy,burnt:false,prog:0}}
  // (where group g of your reserve stands: SIEGE_FRONTS.camp.front half tiles before the camp, beside those there already; in
  // your defence: in the court where your foot stood (battle/ringworks.js placeYours), facing its gate)
  post(g){const X=SIEGE_FRONTS,c=this.camp,w=this.w,k=w.unit,n=Object.values(B.groups).filter(o=>o!==g&&o.fAt&&o.front==='reserve').length,s=((n+1)>>1)*(n&1?1:-1)*X.apart*k,f=X.camp.front*k;
    if(this.def){const y=this.line?w.courtAt(this.L[0]):w.yard||{...w.hallAt(),face:0};return{...w.openAt({x:y.x-Math.sin(y.face)*s,y:y.y+Math.cos(y.face)*s}),face:y.face}}
    return{x:c.x+c.ux*f-c.uy*s,y:c.y+c.uy*f+c.ux*s}}
  /* (its fronts, of the outer wall: the gate your ram is brought to first, any other gate of it broken open, each stretch of it
     brought down (a breach: stretches down within SIEGE_FRONTS.flank half tiles of one another are one), then the ladders by
     stretches, a ladder within flank half tiles of a stretch's first with it; named by their wall, two on one wall by their end
     of it. Made again (next), a front keeps its id: a gate's and a breach's their own, a ladder stretch's while its first ladder
     stands; so a group sent to one stays on it. A ward's (line): its gate, the ladders against its wall, its breaches (gapIn),
     named Inner (one before the banner's own: Middle)) */
  build(){const w=this.w,X=SIEGE_FRONTS,old=this.list||[],L=this.list=[],off=g=>Math.hypot(g.x-w.you.x,g.y-w.you.y),pre=this.pre();this.sig=this.sign();
    const g=this.g0||(this.g0=this.line?this.L[0].g:w.broken()?w.gates.filter(g=>!g.ward).sort((a,b)=>off(a)-off(b))[0]:w.ramGate()),side=g=>WALL_SIDES[g.side]||'Main',gate=(g,id)=>L.push({id,kind:'gate',g,lad:[],n:pre?pre+(id==='gate'?'':' '+side(g).toLowerCase())+' gate':side(g)+' gate'});
    if(g)gate(g,'gate');w.gates.forEach((o,i)=>{if(o!==g&&o.open&&this.inLine(o))gate(o,'gate'+i)});
    w.secs.forEach((s,i)=>{if(!s.down||!this.gapIn(s))return;const F=L.find(F=>F.kind==='breach'&&Math.hypot(F.secs[0].x-s.x,F.secs[0].y-s.y)<X.flank*w.unit);if(F)F.secs.push(s);else L.push({id:'br'+i,kind:'breach',secs:[s],lad:[],side:s.side})});
    for(const O of old)if(O.kind==='breach'){const F=L.find(F=>F.kind==='breach'&&F.secs.includes(O.secs[0]));if(F)F.id=O.id}// (its id goes with its first stretch: two breaches never one id)
    for(const l of w.lad){if(!this.inLine(l)||w.ladSec(l)?.down)continue;const F=L.find(F=>F.kind==='lad'&&Math.abs(F.lad[0].hx-l.hx)+Math.abs(F.lad[0].hy-l.hy)<X.flank);
      if(F)F.lad.push(l);else L.push({id:old.find(O=>O.kind==='lad'&&O.lad[0]===l)?.id||'lad'+(this.nl=(this.nl||0)+1),kind:'lad',lad:[l]})}
    for(const [k,end] of [['breach',' breach'],['lad',' ladders']]){const S=L.filter(F=>F.kind===k);if(k==='lad')for(const F of S){const p=this.place(F);F.side=w.sideAt(p.x,p.y)}
      for(const F of S){const p=this.place(F),o=S.find(O=>O!==F&&O.side===F.side),q=o&&this.place(o),ns=F.side==='N'||F.side==='S';
        F.n=o?(ns?(p.x<q.x?'West':'East'):p.y<q.y?'North':'South')+(pre?' '+pre.toLowerCase():'')+end:(pre||WALL_SIDES[F.side]||'The')+' wall'+end}}}
  // (what its fronts were made from: its gates open, its stretches down, its ladders)
  sign(){const w=this.w;return w.gates.filter(g=>g.open&&this.inLine(g)).length+':'+w.secs.filter(s=>s.down&&this.gapIn(s)).length+':'+w.lad.filter(l=>this.inLine(l)).length}
  // (a front's ladders still standing against their wall; its place and the way out from the wall there, field px)
  ladders(F){return F.lad.filter(l=>this.w.lad.includes(l))}
  place(F){if(F.kind==='gate'){const g=F.g;return{x:g.x,y:g.y,nx:g.nx,ny:g.ny}}if(F.kind==='camp'){const c=this.camp;return{x:c.x,y:c.y,nx:-c.ux,ny:-c.uy}}
    const L=F.kind==='breach'?F.secs:this.ladders(F).length?this.ladders(F):F.lad,n=L.length;return{x:L.reduce((a,l)=>a+l.x,0)/n,y:L.reduce((a,l)=>a+l.y,0)/n,nx:L[0].nx,ny:L[0].ny}}
  // (its ways: the gate, each stretch down, each ladder standing; a man counts for the front whose way is nearest him (tally))
  ways(F){return F.kind==='gate'?[F.g]:F.kind==='breach'?F.secs:this.ladders(F)}
  // (where its foot gather, d px out from the wall: before each stretch down, at each ladder's foot (commander.js siege))
  feet(F,d){return F.kind==='breach'?F.secs.map(s=>({x:s.x+s.nx*d,y:s.y+s.ny*d})):this.ladders(F).map(l=>this.w.ladFoot(l,d))}
  // (walked in by, the wall no more in the way: a breach, a gate broken open)
  through(F){return F.kind==='breach'||F.kind==='gate'&&F.g.open}
  // (open to your men: a way through; the gate with the ram brought to it (a ward's: a ram left); ladders, one standing)
  open(F){return F.kind==='lad'?this.ladders(F).length>0:this.through(F)||!!this.w.ram&&(!!F.g.ward||this.w.ramGate()===F.g)}
  at(id){const F=this.list.find(F=>F.id===id);return F&&this.open(F)?F:null}
  usable(){return this.list.filter(F=>this.open(F))}
  foot(g){return g.role==='inf'}
  /* (a group's front, 'reserve', or null: a foot group of yours while its captain has it; another while it stands where the
     front put it; an order of your own takes it back, and its front is forgotten) */
  of(g){const id=g&&g.front;if(!id)return null;const R=id==='reserve',F=R?null:this.at(id);
    const stays=g.order==='hold'&&!aiHas(g)&&(!g.fAt||Math.hypot(g.ax-g.fAt.x,g.ay-g.fAt.y)<8),ok=(R||F)&&(!g.player||(this.def||R||!this.foot(g)?stays:aiHas(g)));// (your defence: every group stands where its front put it)
    if(!ok){delete g.front;delete g.fAt;return null}return R?'reserve':F}
  // (where a group that shoots or rides stands at front F: SIEGE_FRONTS.back half tiles out, beside those there already)
  stand(F,g){const X=SIEGE_FRONTS,k=this.w.unit,p=this.place(F),n=Object.values(B.groups).filter(o=>o!==g&&o.fAt&&o.front===F.id).length,s=((n+1)>>1)*(n&1?1:-1)*X.apart*k;
    return{x:p.x+p.nx*X.back*k-p.ny*s,y:p.y+p.ny*X.back*k+p.nx*s}}
  /* (groups ids to front id, or to 'reserve': a foot group of yours to its captain, kept to the front; your shooters and riders
     to their place back from it; a group in reserve stands by your camp (post), yours to order: the answer to a sortie; an
     allied army's keeps its captain) */
  send(ids,id){const R=id==='reserve',F=R?null:this.at(id);if(!B||B.muster?.active||B.over||!R&&!F)return false;if(this.def)return this.sendIn(ids,id,F);
    for(const k of ids){const g=B.groups[k];if(!g||g.role==='hero'||g.resolve?.routed)continue;delete g.ladAt;delete g.fAt;g.fSent=true;// (fSent: by your hand, kept when the fronts are made again)
      if(!g.player){g.front=R?null:id;continue}
      if(!R&&this.foot(g)){setGroupsAuto([k],true,true);g.casual='attack'}
      else{setGroupsAuto([k],false,true);g.casual='hold';g.amEnd();const p=R?this.post(g):this.stand(F,g);g.standAt(p.x,p.y);g.fAt={x:g.ax,y:g.ay}}
      g.front=id}
    this.seen=0;setOrderUI();return true}
  /* (your defence: groups ids to front F, or to the reserve (F null): each yours to order, standing where it is put. At a front
     it mans the walk (man); in reserve it stands in the court (post)) */
  sendIn(ids,id,F){for(const k of ids){const g=B.groups[k];if(!g||!g.player||g.role==='hero'||g.resolve?.routed)continue;setGroupsAuto([k],false,true);g.casual='hold';g.amEnd();delete g.front;delete g.fAt;
      if(F)this.man(F,g);else{const p=this.post(g);g.moveTo(p.x,p.y,{face:p.face})}
      g.fSent=true;g.fAt={x:g.ax,y:g.ay};g.front=id}
    this.seen=0;setOrderUI();return true}
  shoots(g){return g.role==='arc'||g.role==='mag'}
  /* (your defence: group g to front F. Onto the walk's free posts within SIEGE_FRONTS.def.posts half tiles of it, the nearest:
     its shooters at any front, every group where ladders come (the climbers met at the parapet). No post free there, or foot at
     a gate or a breach: inside it, def.in half tiles behind the garrison's line at a gate (RingWorks#hold) or within a breach,
     beside those of yours there already, facing out) */
  man(F,g){const w=this.w,X=SIEGE_FRONTS,k=w.unit,p=this.place(F),R=X.def.posts*k,up=F.kind==='lad'||this.shoots(g),sd=q=>Math.sign((q.y-p.y)*p.nx-(q.x-p.x)*p.ny);
    // (a ward's gate has no walk over it: its posts on one side of it, that of the ward's stair nearest)
    const st=this.line&&F.kind==='gate'?w.climbs().filter(l=>this.inLine(l)).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0]:null,sg=st?sd(st.top):0;
    if(up&&w.man([g.id],0,0,w.postsAt([g.id],p.x,p.y,q=>this.postIn(q)&&Math.hypot(q.x-p.x,q.y-p.y)<R&&(!sg||sd(q)===sg)))){g.run=!!this.hurry;return}
    const n=Object.values(B.groups).filter(o=>o!==g&&o.fAt&&!o.onWall&&o.front===F.id).length,s=((n+1)>>1)*(n&1?1:-1)*X.apart*k,h=F.kind==='gate'?w.hold(F.g):p,a=Math.atan2(p.ny,p.nx),q=w.openAt({x:h.x-p.nx*X.def.in*k-p.ny*s,y:h.y-p.ny*X.def.in*k+p.nx*s});
    g.moveTo(q.x,q.y,{face:a,run:!!this.hurry})}
  // (groups ids off their front: their captain's, to go where he sees fit)
  free(ids){for(const k of ids){const g=B.groups[k];if(!g||g.role==='hero')continue;delete g.front;delete g.fAt;delete g.ladAt;delete g.fSent;if(g.player){setGroupsAuto([k],true,true);g.casual='attack';this.perch(g)}else g.front=null}this.seen=0;setOrderUI()}
  // (your defence: the captain's shooters go up onto the walk, the free posts nearest the stormers, if they are not on it)
  perch(g){const w=this.w;if(!this.def||!this.shoots(g)||g.onWall||g.wallOff)return;const P=w.postsAt([g.id],w.you.x,w.you.y,q=>this.postIn(q));if(P&&P[0].pts.length>=grpUnits(g.id).length)w.man([g.id],0,0,P)}
  /* (the plan it opens with: your foot the captain has, as he would send them: the nearest SIEGE_AI.ram of them at the gate
     while it stands and a ram is brought, the rest by turns at the ladders, each ladder a turn; a way through the wall already
     (a breach, the gate open: a wall taken before and not mended), none at the ram: by turns at the ways through, each worth two
     ladders, and the ladders) */
  propose(){const w=this.w,U=this.usable(),inn=U.filter(F=>this.through(F)),gate=!inn.length&&this.at('gate'),lads=U.filter(F=>F.kind==='lad').flatMap(F=>this.ladders(F).map(()=>F)),ways=[...inn,...inn,...lads];
    const ram=w.ramPoint(),d=g=>{const C=g.centre();return Math.hypot(C.x-ram.x,C.y-ram.y)},mine=playerGroups().map(k=>B.groups[k]).filter(g=>this.foot(g)&&aiHas(g)&&grpUnits(g.id).length).sort((a,b)=>d(a)-d(b));
    const nRam=gate?ways.length?Math.max(1,Math.round(mine.length*SIEGE_AI.ram)):mine.length:0;
    mine.forEach((g,i)=>{const F=i<nRam?gate:ways[(i-nRam)%(ways.length||1)];if(F)g.front=F.id})}
  // (the armies beside yours in the fight, by whose men each group's are: each {id, name, groups})
  armies(){const w=this.w,by=new Map();if(this.def)return[];// (your defence: the garrison beside you keeps its own posts)
    for(const g of Object.values(B.groups)){if(g.player||g.team!==w.atk)continue;const m=grpUnits(g.id),o=m[0]&&m[0].sourceArmy;if(!o||o===P)continue;let a=by.get(o);if(!a)by.set(o,a={id:by.size+1,n:o.name||o.src?.name||'An army',groups:[]});a.groups.push(g.id)}
    return [...by.values()]}
  /* (the men at each front, a man at one front at most, by id {you, they, near}: yours those of a group sent to it, and those of
     no front within its reach, the nearest front's; theirs within its reach, the nearest's; near: the stormers standing within
     its reach whatever their front, what the garrison's reserve goes by. Your defence: you the wall's defenders, the garrison
     with you; they the stormers) */
  tally(){const w=this.w,R=SIEGE_FRONTS.reach*w.unit,L=this.usable(),P=L.map(F=>this.ways(F)),T=new Map(L.map(F=>[F.id,{you:0,they:0,near:0}]));
    for(const u of B.units){if(u.hp<=0||u.rout||u.left)continue;const foe=battleEnemy(w.atk,u);if(!foe&&u.team!==w.atk)continue;let b=-1,bd=R;P.forEach((W,i)=>{for(const p of W){const d=Math.hypot(u.x-p.x,u.y-p.y);if(d<bd){bd=d;b=i}}});// (by its nearest way: ladders may stand either side of a gate)
      const at=b<0?null:T.get(L[b].id);if(!foe&&at)at.near++;if(foe!==this.def){if(at)at.they++;continue}const f=B.groups[u.grp]?.front,to=f&&T.get(f)||(f?null:at);if(to)to.you++}
    return T}
  /* (is p on your own side of the town: the front nearest it not an army's alone (its own ladder, a gate it broke open). Your shooters with the captain
     look for a place to shoot from there only (commander.js shooters): else they walk round the town to the wall an army of yours is at) */
  yours(p){if(this.def)return true;let b=null,bd=1/0;for(const F of this.usable()){const q=this.place(F),d=Math.hypot(q.x-p.x,q.y-p.y);if(d<bd){bd=d;b=F}}return !b||!(b.kind==='lad'&&b.lad.every(l=>l.army)||b.kind==='gate'&&b.id!=='gate')}
  threat(F){return this.tally().get(F.id)?.near||0}
  count(F){const c=this.tally().get(F.id);return c?{you:c.you,they:c.they}:{you:0,they:0}}
  // (the front the garrison's reserve stands behind: the one nearest its men, or null with none left)
  reserveAt(){const m=this.w.gar?.reserve?.()||[];if(!m.length)return null;const C=centroid(m);let best=null,bd=Infinity;
    for(const F of this.usable()){const p=this.place(F),d=Math.hypot(p.x-C.x,p.y-C.y);if(d<bd){bd=d;best=F}}return best}
  /* (every SIEGE_FRONTS.every s: a way through made or its ladders changed, the fronts made again; an allied army's foot with no
     front yet, the one nearest it: it storms from its own side) */
  step(dt){if((this.t-=dt)>0)return;this.t=SIEGE_FRONTS.every;const w=this.w;if(this.sortie)this.sortie.step(this.t);{const n=this.lineNow();if(n!==this.line)this.advance(n);else if(this.sig!==this.sign())this.next()}if(this.def)return;const F=this.usable();
    for(const g of Object.values(B.groups)){if(g.player||g.team!==w.atk||g.front!==undefined||!this.foot(g)||!grpUnits(g.id).length)continue;const C=g.centre();let best=null,bd=Infinity;
      for(const f of F){const p=this.place(f),d=Math.hypot(p.x-C.x,p.y-C.y);if(d<bd){bd=d;best=f}}g.front=best?best.id:null}}
  /* (stage n reached: the wall before it passed, this ward standing within. The fronts are this ward's from now on. An army's
     groups take the nearest again; yours on a front go back to their captain and his plan is made anew (propose); your
     reserve stays. Your defence: fallBack. The fight held, the plan open (SIEGE_FRONTS.stage.stop)) */
  advance(n){const w=this.w,was=this.line?'The '+this.pre().toLowerCase()+' ward':'The outer wall';this.line=n;this.L=this.lineWards();this.g0=null;this.build();
    const mine=playerGroups().map(k=>B.groups[k]).filter(g=>g.role!=='hero'&&!g.resolve?.routed&&grpUnits(g.id).length);
    for(const g of Object.values(B.groups))if(!g.player&&g.front!=null&&g.front!=='reserve'){delete g.front;delete g.fSent}
    if(this.def)this.fallBack(mine);else{this.free(mine.filter(g=>g.front&&g.front!=='reserve').map(g=>g.id));this.propose()}
    const next='the '+this.pre().toLowerCase()+' ward';this.seen=0;setOrderUI();
    toast(was+' is '+(this.def?'lost. Fall back to '+next+'!':'yours. The garrison falls back to '+next+'.'),this.def?'bad':'good');
    if(SIEGE_FRONTS.stage.stop&&this.list.length)SiegePlan.open()}
  /* (your defence, a line lost: your groups their captain has, and those on a front of it, to the next line's gate (sendIn, at
     a run: its shooters onto that ward's walk, its foot inside the gate), yours to order there; your reserve to that ward's court) */
  fallBack(mine){const F=this.list.find(F=>F.kind==='gate')||this.list[0];if(!F)return;this.hurry=true;
    this.sendIn(mine.filter(g=>g.front==='reserve').map(g=>g.id),'reserve',null);this.sendIn(mine.filter(g=>g.front!=='reserve'&&(aiHas(g)||g.front)).map(g=>g.id),F.id,F);this.hurry=false}
  /* (your defence: a group of yours bound for a front of ward W's with a man still outside it, on the ground or its walk: the
     garrison keeps its gate open for him a while, battle/wallgarrison.js wardStep) */
  late(W){if(!this.def||!this.line||!this.L.includes(W))return false;const w=this.w,S=w.plan.S,out=u=>{const i=w.half(u.x,u.y);return !(i>=0&&(W.I.inside(i%S,(i-i%S)/S)||w.wardOf(i)===W))};
    return Object.values(B.groups).some(g=>g.player&&g.front&&!g.resolve?.routed&&grpUnits(g.id).some(u=>u.hp>0&&!u.left&&!u.rout&&out(u)))}
  /* (a ward's, for the stormers' captain (battle/commander.js siege): where group g, inside the curtain, goes for its front:
     the ram's place at its gate while that is shut; a ladder's foot of its stretch, d px out, kept (g.ladAt) and by turns (lad:
     a ladder's), while a foe holds the ward (prey); null: a way through, the group in the ward already (come by the curtain's
     walk), or no foe left in the ward: on in, to the banner;
     undefined: no front of this ward) */
  wayIn(g,d){if(!this.line)return;const F=this.of(g);if(!F||F==='reserve')return;if(this.through(F)||this.inside(this.L[0],g.centre()))return null;if(F.kind==='gate')return this.w.ramPoint(F.g);
    if(!this.prey(g.team))return null;const P=this.feet(F,d);if(!P.length)return;const p=g.ladAt&&P.find(p=>p.x===g.ladAt.x&&p.y===g.ladAt.y)||P[(this.turn=(this.turn||0)+1)%P.length];g.ladAt=p;return{x:p.x,y:p.y,lad:true}}
  // (the foe of team nearest p in the ward the fronts are of, on its ground or its wall; none there: null)
  prey(team,p){const w=this.w,W=this.L&&this.L[0];if(!W)return null;let e=null,m=Infinity;
    for(const u of B.units){if(u.hp<=0||u.left||u.rout||!battleEnemy(team,u)||!(this.inside(W,u)||w.wardOf(w.half(u.x,u.y))===W))continue;const d=p?Math.hypot(u.x-p.x,u.y-p.y):0;if(d<m){m=d;e=u}}return e}
  /* (a way through made, or its ladders changed: the fronts made again. A group keeps its front while that front stands (one
     gone: yours back to the captain); an army's you did not send takes the nearest again; your reserve stays yours. Each new
     way through, the captain's answer (answer)) */
  next(){const had=new Set(this.list.map(F=>F.id));this.build();
    for(const g of Object.values(B.groups)){if(g.front==null||g.front==='reserve')continue;if(!g.player&&!g.fSent)delete g.front;else if(!this.at(g.front))this.free([g.id])}
    for(const F of this.usable())if(this.through(F)&&!had.has(F.id))this.answer(F);this.seen=0;setOrderUI()}
  /* (a new way through F: of your foot on a front by the captain's own plan (not sent by your hand), within SIEGE_FRONTS.breach.near
     half tiles of it and none of them up on the walk or inside yet, the nearest breach.share (one at least) go to it) */
  answer(F){if(this.def)return;const w=this.w,X=SIEGE_FRONTS.breach,p=this.place(F),d=g=>{const C=g.centre();return Math.hypot(C.x-p.x,C.y-p.y)};
    const can=playerGroups().map(k=>B.groups[k]).filter(g=>this.foot(g)&&aiHas(g)&&!g.fSent&&g.front&&g.front!=='reserve'&&g.front!==F.id&&d(g)<X.near*w.unit&&grpUnits(g.id).length&&!grpUnits(g.id).some(u=>u.hp>0&&(w.high(u.x,u.y)||w.within(u)))).sort((a,b)=>d(a)-d(b));
    for(const g of can.slice(0,Math.max(1,Math.round(can.length*X.share)))){g.front=F.id;delete g.ladAt}}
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
  // (its plates: each front open to you; your camp's too while a sortie is out, and SIEGE_FRONTS.sortie.said s after it burns)
  plates(){const S=this.sortie,c=this.camp,L=this.usable();return S&&(S.abroad||c.burnt&&S.t<c.at+S.X.said)?[...L,this.campF]:L}
  draw(el){const now=performance.now(),k=(FRAME_CSS.w||cv.getBoundingClientRect().width)/VW,L=this.plates(),plan=SiegePlan.on;
    if(now-this.seen>400||el.children.length!==L.length){this.seen=now;const res=this.reserveAt(),pick=this.chosen().length>0,T=this.tally();
      setHtml(el,L.map(F=>{if(F.kind==='camp'){const c=this.sortie.count(),b=this.camp;return '<button type="button" class="bfront camp'+(pick?' pick':'')+'" data-front="camp" title="Your camp: your men against the sortie'+(pick?' (tap: send the chosen group back to it)':'')+'"><b>'+F.n+'</b><span><i class="me">'+c.you+'</i> : <i class="foe">'+c.they+'</i></span><em>'+(b.burnt?'burnt':b.prog>0?'burning':'sortie')+'</em></button>'}
        const c=T.get(F.id),t=plan?this.tokens(F.id):'';return '<button type="button" class="bfront'+(pick?' pick':'')+(plan?' plan':'')+'" data-front="'+F.id+'" title="'+htmlText(F.n)+': your men against theirs'+(pick?' (tap: send the chosen group here)':' (tap: plan the '+(this.def?'defence':'assault')+')')+'"><b>'+htmlText(F.n)+'</b><span><i class="me">'+c.you+'</i> : <i class="foe">'+c.they+'</i>'+(F.kind==='gate'&&F.g.open?' · open':'')+'</span>'+(res===F?'<em>'+(this.def?'the garrison’s':'their')+' reserve</em>':'')+(t?'<u>'+t+'</u>':'')+'</button>'}).join(''));
      this.sz=[...el.children].map(b=>[b.offsetWidth,b.offsetHeight])}
    const at=[],W=VW*k,band=SiegeFronts.band(),top=band.top,bot=band.bot-6;
    L.forEach((F,i)=>{const p=this.place(F),q=fromField({x:p.x+p.nx*this.w.unit,y:p.y+p.ny*this.w.unit}),b=el.children[i],[bw,bh]=this.sz[i]||[130,50],lo=bw/2+4,hi=W-bw/2-4,m=band.mini;let x=clamp(q.x*k,lo,hi),y=clamp(q.y*k,Math.min(bot,top+bh),bot);if(m&&x+bw/2>m.l&&y-bh<m.b)x=Math.max(lo,m.l-bw/2-4);const off=x!==q.x*k||y!==q.y*k;// (clear of the map's ring)
      for(const o of at){if(!(Math.abs(o.x-x)<(o.w+bw)/2+4&&y>o.y-o.h-4&&y-bh<o.y+4))continue;const up=o.y-o.h-6,dn=o.y+bh+6;if(up-bh>=top){y=up;continue}if(dn<=bot){y=dn;continue}// (plates that would cover each other: this one over that, or under it,
        const d=(o.w+bw)/2+6,r=x>=o.x?1:-1;x=clamp(o.x+r*d,lo,hi);if(Math.abs(x-o.x)<d-1)x=clamp(o.x-r*d,lo,hi)}// or beside it where there is no room)
      if(m&&x+bw/2>m.l&&y-bh<m.b)x=Math.max(lo,m.l-bw/2-4);// (moved up beside the map's ring: clear of it again)
      at.push({x,y,w:bw,h:bh});b.classList.toggle('off',off);b.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-100%)'})}// (out of the view: at its edge, paler)
  // (a plate tapped: those chosen sent there; none chosen, the plan opened)
  tap(id){const gs=this.chosen(),F=this.at(id);if(id==='camp'&&gs.length){const ids=gs.filter(k=>B.groups[k].player);if(ids.length&&this.send(ids,'reserve'))toast(htmlText(ids.map(groupName).join(' and '))+': back to the camp.');return}
    if(!gs.length||!F||B.muster?.active)return SiegePlan.open();
    if(this.send(gs,id))toast(htmlText(SiegePlan.army!=null?this.armies().find(a=>a.id===SiegePlan.army).n:gs.map(groupName).join(' and '))+': to the '+htmlText(F.n.toLowerCase())+'.')}
  // (the screen's band the field shows in, CSS px: under the top marks, over the battle's bar; mini: the map's ring in its corner)
  static band(){const hud=document.querySelector('.mobile-battle-hud'),r=hud&&!hud.hidden?hud.getBoundingClientRect():null,s=document.getElementById('screen').getBoundingClientRect(),c=document.querySelector('.mini-compass:not([hidden])'),m=c&&c.getBoundingClientRect();
    return{top:44,bot:r&&r.height?r.top-s.top:s.height-190,mini:m&&m.width?{l:m.left-s.left,b:m.bottom-s.top}:null}}
  // (the view drawn back over your men and the fronts on your side, to plan by, in that band: battle/camera.js camFrame; an
  // army's own ladder round the wall may stay at the view's edge)
  look(){if(!B.world||!MapCam.live())return;const k=this.w.unit*2;camFrame([...this.usable().filter(F=>F.id==='gate'||F.kind==='breach'||F.lad.some(l=>!l.army)).map(F=>{const p=this.place(F);return{x:p.x+p.nx*k,y:p.y+p.ny*k}}),...B.units.filter(u=>u.team===0&&u.hp>0&&!u.left&&!u.waiting&&(u.hero||B.groups[u.grp]?.player))],SiegeFronts.band())}
}
/* ---------- the garrison's sortie on your camp (doc/COMMANDER_DESIGN.md "The three-front siege"; the owner, 2026-12-29: "Go"; the
   rule agreed before it: a sortie that holds your camp burns ram and ladders and shakes morale, and ends nothing by itself).
   Once in an assault. Before it part of the garrison's reserve is told off (muster) and stands behind a gate of the curtain
   other than the one your ram is brought to: seen there, your warning. SIEGE_FRONTS.sortie.after s fought, the wall still
   whole, that gate clear of your men and your camp thinly held, it comes out (wait) and makes for the camp (raid), fighting
   whoever of yours is by it or there. A place it holds sortie.hold s, more of its men there than yours, it burns: the camp
   first (your engines by it lost, every company of yours shaken, and no ladder thrown down is raised again: the spares were
   there); then the ram where it stands, then your ladders at their feet, the nearest first. Too few of it left, or nothing
   left to burn: home by its gate (home), in again while none of yours are before it. The wall broken before it went, or your
   men before its gate: stood down, the reserve's again. The answer is a group kept in reserve: it stands by the camp
   (SiegeFronts#post). B.fronts.sortie; sortie.on false: none.
   state: wait, raid, home, done. Stepped each look of the fronts (SiegeFronts#step) ---------- */
class Sortie{
  constructor(F){this.F=F;this.w=F.w;this.state='wait';this.t=0;this.fires=[];this.muster()}
  get X(){return SIEGE_FRONTS.sortie}
  get gar(){return this.w.gar}
  // (out of the walls: on its way, burning, or going home)
  get abroad(){return this.state==='raid'||this.state==='home'}
  // (its men standing; the stormers' within r half tiles of p; is gate g's face clear of them)
  men(){return this.q?this.gar.live(this.q):[]}
  yours(p,r=this.X.r){const w=this.w,R=r*w.unit;return B.units.filter(u=>u.team===w.atk&&u.hp>0&&!u.rout&&!u.left&&Math.hypot(u.x-p.x,u.y-p.y)<R)}
  clear(g,r=this.X.clear){return !this.yours(g,r).length}
  // (your men against its at the camp: the camp's plate)
  count(){const c=this.F.camp,R=this.X.r*this.w.unit;return{you:this.yours(c).length,they:this.men().filter(u=>Math.hypot(u.x-c.x,u.y-c.y)<R).length}}
  step(dt){this.t+=dt;this.smoke();this.spares();if(!this.X.on||!this.gar||B.over)return;const f=this[this.state];if(f)f.call(this,dt)}
  /* (told off before the assault: sortie.share of the reserve's foot, behind the gate of the curtain nearest your camp that is
     not the one your ram is brought to, shut and clear of your men. No such gate, or too few men: no sortie in this assault) */
  muster(){const X=this.X,w=this.w,c=this.F.camp,d=g=>Math.hypot(g.x-c.x,g.y-c.y),main=w.ramGate(),g=w.broken()?null:w.gates.filter(g=>g!==main&&!g.ward&&!g.bar&&!g.open&&this.clear(g)).sort((a,b)=>d(a)-d(b))[0];
    const pool=g?this.gar.inReserve().filter(u=>!u.s.range):[],n=Math.min(X.most,Math.round(pool.length*X.share));if(n<X.least){this.state='done';return}
    const p=w.hold(g),m=pool.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y)).slice(0,n);
    this.q=this.gar.spawn(m,'sortie',{face:p.face,home:null});this.gate=g;this.in=p;this.pass(m,p,-1);this.q.g.face=p.face;this.q.g.hold()}
  /* (behind its gate. The wall broken, its gate open, your men before it or its own too few: stood down, the reserve's again, and
     no sortie. sortie.after s fought and your camp thin: out of the gate at once, before its face) */
  wait(){const X=this.X,w=this.w,m=this.men(),g=this.gate,c=this.F.camp;if(m.length<X.least||g.open||w.broken()||!this.clear(g)){this.back(m);this.state='done';return}
    if((B.t||0)<X.after||this.yours(c).filter(u=>!u.s.range).length>=m.length*X.thin||Math.random()>=X.odds)return;
    this.pass(m,w.ramPoint(g),1);this.n0=m.length;this.going=null;this.state='raid';
    const side=WALL_SIDES[g.side];toast('A sortie from the '+(side?side.toLowerCase()+' ':'')+'gate: they make for your camp!','bad');log('The garrison of '+w.t.name+' sallies out at your siege camp.','bad','war');sfxAt('breach',g.x,g.y)}
  // (men m through the gate to p, spread along its way (out: 1, in: -1); its group's place with them)
  pass(m,p,out){const w=this.w,g=this.gate,gr=B.groups[m[0].grp];m.forEach((u,i)=>{const a=(i>>1)*.5*w.unit*out,s=((i&1)-.5)*.4*w.unit;u.x=p.x+g.nx*a-g.ny*s;u.y=p.y+g.ny*a+g.nx*s;u.mvId=0;u.tgt=null});
    const C=centroid(m);gr.ax=C.x;gr.ay=C.y;layForm(gr.id)}
  // (its men m back in the reserve: its squad the reserve's)
  back(m){if(m.length)this.q.kind='reserve'}
  /* (out: at what it would burn next, T; at whoever of yours is by its men, or by T once it is there. T held (more of its men
     within sortie.r of it than yours), its fire grows; let go, it dies down. Its men too few, or nothing left: home) */
  raid(dt){const X=this.X,w=this.w,m=this.men();if(!m.length)return this.end(true);const T=m.length<this.n0*X.flee?null:this.target();if(!T)return this.turn();
    this.go(T,m);const R=X.r*w.unit,mine=m.filter(u=>Math.hypot(u.x-T.x,u.y-T.y)<R).length,you=this.yours(T).length;
    T.prog=mine&&mine>you?(T.prog||0)+dt:Math.max(0,(T.prog||0)-X.decay*dt);if(T.prog>=X.hold)this.burn(T)}
  go(T,m){const g=this.q.g,C=centroid(m),R=this.X.r*this.w.unit,hot=this.yours(C,this.X.r*.5).length||Math.hypot(C.x-T.x,C.y-T.y)<R&&this.yours(T).length;
    if(hot){if(g.order!=='charge')g.charge({run:true});this.going=null}else if(this.going!==T){g.moveTo(T.x,T.y,{run:true});this.going=T}}
  // (what it burns next: your camp; then the ram at the gate it is brought to; then a ladder of yours, the nearest its men, at its foot)
  target(){const w=this.w,c=this.F.camp,T=this.T;if(T&&(T.kind==='ram'?w.ram&&!T.g.open:w.lad.includes(T.l)))return T;if(!c.burnt)return c;
    const g=w.ram&&w.ramGate();if(g&&!g.open&&!g.ward)return this.T={kind:'ram',g,...w.ramPoint(g)};
    const C=centroid(this.men()),d=l=>Math.hypot(l.x-C.x,l.y-C.y),l=w.lad.filter(l=>!l.ward&&!w.ladSec(l)?.down).sort((a,b)=>d(a)-d(b))[0];
    return this.T=l?{kind:'lad',l,...w.ladFoot(l,SIEGE_AI.foot*w.k)}:null}
  // (T burnt: the camp, the ram, a ladder; its smoke; you told)
  burn(T){const X=this.X,w=this.w,k=w.k;T.prog=0;this.T=null;this.going=null;this.fire(T);
    if(T.kind==='camp'){T.burnt=true;T.at=this.t;for(const e of w.engines)if(e.hp>0&&Math.hypot(e.x-T.x,e.y-T.y)<2*X.r*w.unit){e.hp=0;this.fire(e)}
      const seen=new Set();for(const u of B.units){const r=u.team===w.atk&&u.hp>0&&!u.left&&!B.noMorale&&resolveOf(u);if(r&&!seen.has(r)){seen.add(r);r.shock(X.shock,false)}}
      toast('Your camp burns: no ladder thrown down will be raised again!','bad');log('The sortie from '+w.t.name+' burns your siege camp, its spare ladders with it.','bad','war');this.F.seen=0}
    else if(T.kind==='ram'){w.ram=false;w.ramLost=true;toast('The sortie burns your ram!','bad');log('The sortie from '+w.t.name+' burns your ram at its gate.','bad','war')}
    else{this.lose(T.l);B.floats.push({x:T.x,y:T.y-12*k,t:'Ladder burnt!',life:1.2,c:'#ff9a7a'})}}
  // (a ladder of yours gone for good: thrown down if it stood, off the wall's list; the fronts made again by it, SiegeFronts#sign)
  lose(l){const w=this.w,i=w.lad.indexOf(l);if(i<0)return;if(l.up)w.ladderFace(l,true);w.lad.splice(i,1);this.gar.heads.delete(l)}
  // (the camp burnt: a ladder thrown down has no spare to go up in its place)
  spares(){const w=this.w;if(!this.F.camp.burnt)return;for(const l of w.lad.filter(l=>!l.up&&!l.ward))this.lose(l)}
  // (home: to its gate's face; that gate or the wall broken meanwhile, in on foot to the court, by whatever way is open)
  turn(){const w=this.w,g=this.gate;this.state='home';this.going=null;this.T=null;this.to={...w.ramPoint(g)}}
  /* (going home: at whoever of yours is by its men; those of it come to the gate's face, none of yours before it, in by it, a
     squad of the reserve again. None left out: over) */
  home(){const X=this.X,w=this.w,g=this.gate,m=this.men();if(!m.length)return this.end(true);if(g.open||w.broken()){this.gar.toCourt(this.q);return this.end()}
    this.go(this.to,m);const by=m.filter(u=>Math.hypot(u.x-this.to.x,u.y-this.to.y)<X.pass*w.unit);if(!by.length||!this.clear(g,X.clear*.5))return;
    if(by.length<m.length){const q=this.gar.spawn(by,'reserve',{home:null});this.pass(by,this.in,-1);q.g.hold()}else{this.q.kind='reserve';this.pass(by,this.in,-1);this.q.g.hold();this.end()}}
  end(beaten){this.state='done';if(beaten)toast('The sortie is beaten off.','good')}
  // (a place burnt smokes sortie.smoke s)
  fire(p){this.fires.push({x:p.x,y:p.y,until:this.t+this.X.smoke});vfxSmoke(p.x,p.y,6);vfxBurst(p.x,p.y,10,'#ffb050',20,70,'ember',30,FLAMES.on);if(FLAMES.on)fireBlazeAt(p.x,p.y)}
  smoke(){for(const f of this.fires)if(this.t<f.until){vfxSmoke(f.x,f.y,2);if(Math.random()<.4)vfxBurst(f.x,f.y,2,'#ff9a40',10,40,'ember',24,FLAMES.on)}}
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
    {const at=hud.querySelector('.mbh-tools'),b=document.createElement('button');b.type='button';b.id='bFrontsPlan';b.textContent='Assault plan';b.title='The plan of the walls’ fronts';b.addEventListener('click',()=>{window.mobileBattleHud?.close();this.open()});if(at)at.prepend(b)}// (a way to it from the Orders drawer: ui/input.js MobileBattleHud)
    return el}
  static open(){const F=B&&B.fronts;if(!F||!F.list.length||B.over||B.muster?.active||G.mode!=='battle'||this.on)return;this.on=this.fresh=true;if(!(B.ready||B.deploy)){this.was=B.paused;B.paused=true;battleSpeedUI()}F.seen=0}
  // (shut, the fight as it was before the plan held it)
  static close(){if(!this.on)return;this.on=false;this.army=null;if(this.was!=null&&B){B.paused=this.was;battleSpeedUI()}this.was=null;if(B&&B.fronts)B.fronts.seen=0}
  static esc(){if(!this.on||!B||B.ready||B.deploy)return false;this.close();return true}
  // (a token tapped: that group chosen, as by its card; an army's ('@' and its id), that army)
  static pick(k){if(k[0]==='@'){this.army=+k.slice(1);this.sel=B.sel}else{this.army=null;selectGroup(k);setOrderUI()}if(B.fronts)B.fronts.seen=0}
  static frame(F){if(this.on&&!(F&&F.list.length))this.close();const on=this.on,el=F||document.getElementById('bFrontsBar')?this.bar():null;document.getElementById('screen').classList.toggle('fronts-plan',on);
    {const b=document.getElementById('bFrontsPlan');if(b){b.hidden=!(F&&F.list.length);if(F)b.textContent=F.def?'Defence plan':'Assault plan'}}if(!el)return;el.hidden=!on;if(!on)return;
    const key=F.seen+'|'+B.sel+'|'+this.army;if(key===this.key)return;this.key=key;const C=F.chosen(),before=!!(B.ready||B.deploy),who=this.army!=null?F.armies().find(a=>a.id===this.army)?.n:C.map(groupName).join(' and '),cap=F.tokens('');
    const D=F.def;setHtml(el,'<div class="fbar-say"><b>'+(F.line?(D?'Hold the ':'Storm the ')+F.pre().toLowerCase()+' ward':'Plan the '+(D?'defence':'assault'))+'</b><span>'+(C.length?htmlText(who)+': tap a front on the walls, Reserve or Captain.':'Tap a group, then a front on the walls.')+'</span></div><button type="button" class="btn sm primary" data-fplan="go">'+(before?D?'Begin the defence':'Begin the assault':'Resume')+'</button>'+
      '<button type="button" class="fbar-t'+(C.length?' pick':'')+'" data-fplan="reserve" title="'+(D?'Reserve: it stands in the court for your order':'Reserve: it stands by your camp for your order, the answer to a sortie')+'"><b>Reserve</b><u>'+F.tokens('reserve')+'</u></button><button type="button" class="fbar-t'+(C.length?' pick':'')+'" data-fplan="captain" title="Captain: he sends it where he sees fit"><b>Captain</b><u>'+cap+'</u></button>');
    if(this.fresh){this.fresh=false;F.look()}}// (the view drawn back once the bar has its place)
}
