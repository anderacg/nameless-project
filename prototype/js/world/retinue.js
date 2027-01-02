'use strict';
/* ---------- who goes in with you (doc/HOLDING_VARIANTS_DESIGN.md §5; the owner, 2026-12-06: "when player have big army, they wont
   let you go in, you need to select only up to 5 companions"; "or with your unit up to five (mount not allowed)") ----------
   A holding that is not your own takes you and at most RETINUE.max of your band: your companions and your soldiers on foot,
   that many in all. The rest, and every rider, wait outside. Your choice (P.retinue: {comps: [id], g: {group id: n}}, the cave
   chooser's own shape, battle/interior.js) is asked for once, at the first gate where there is one to make, and kept from gate
   to gate; the holding's page says who waits and who is with you, and changes it. Off with GATES (the harness turns that off).
   On the map (the owner, 2026-12-25, asked "The fuller version is you and five chosen men walking in while the rest camp at the
   gate ... Do you want that built?": "Yes"): stepping into a ring's walls by a gate with men who must wait (halt), your band makes
   camp outside that gate (P.gateCamp: {town, x, y: its fire}, saved with you; absent: none) and you walk on in with those who
   come: your march is you and them while it stands (march.js marchLayout), all on foot (gfx/marchdraw.js). The camp is your
   camp's tents, fire and banner (campsite.js), the men who wait about it and their mounts on their line (GateBand). Out of the
   ring again it is struck and they fall in behind you (strike). A gate that refuses you stops you at it whatever your band
   (world/gates.js Gates.stops) ---------- */
/* the band that waits at the gate: your groups, less those with you. Never on the map, never saved: an army of its own only so
   that the camp's people and its picket line are its men (campsite.js folkOf, picket.js), as a lord's camped by a gate are his */
class GateBand extends Party{
  constructor(){super();this.x=this.y=0;this.tc={};this.army={nextId:1,groups:[]}}
  get mapKind(){return 'gateband'}
  get faction(){return 'player'}
  here(){return false}
  look(){return P.look()}
  banner(){return P.banner()}
  // (who waits now, at the camp's fire (x, y): k, those with you, Retinue.now)
  fill(x,y,k){const gs=[],tc={};this.x=x;this.y=y;
    for(const g of partyRoster(P).groups){const n=g.count-(k.g[g.id]||0);if(n>0){gs.push({id:g.id,type:g.type,count:n,form:g.form||'line',files:g.files??null});tc[g.type]=(tc[g.type]||0)+n}}
    this.tc=tc;this.army={nextId:1,groups:gs};this.changed();return this}
}
class Retinue{
  static on(t){return RETINUE.on&&GATES.on&&!!t&&t.owner!=='player'}
  static foot(g){return !ST[g.type].mounted}
  // (your band: its soldiers, its companions with it, its wounded; how many of it may come: its companions and its soldiers on foot)
  static band(){return P.troopCount()+compsInBand().length+P.woundedCount()}
  static room(){return compsInBand().length+Interior.order().filter(Retinue.foot).reduce((a,g)=>a+g.count,0)}
  // (your choice as it stands now, cut to who is still with you; none made yet: your companions, then your best on foot)
  static now(){const k=P.retinue,M=RETINUE.max;if(!k)return Interior.pick(M,Retinue.foot);const r=partyRoster(P),out={g:{},comps:(k.comps||[]).filter(id=>compsInBand().includes(id)).slice(0,M)};let n=out.comps.length;
    for(const [id,c] of Object.entries(k.g||{})){const g=r.groups.find(x=>String(x.id)===String(id));if(!g||!ST[g.type]||!Retinue.foot(g))continue;const v=Math.min(c,g.count,M-n);if(v>0){out.g[g.id]=v;n+=v}}return out}
  // (at t: how many wait outside; is there a choice to make)
  static waits(t){return Retinue.on(t)?Retinue.band()-Interior.count(Retinue.now()):0}
  static asks(t){return Retinue.on(t)&&Retinue.room()>RETINUE.max}
  static names(k){const r=partyRoster(P),out=(k.comps||[]).map(id=>COMPS[id].n);for(const [id,n] of Object.entries(k.g||{})){const g=r.groups.find(x=>String(x.id)===String(id));if(g)out.push((r.nameOf(g.id)||ST[g.type].n)+' \u00d7'+n)}return out}
  // (the side of a holding you stand on, on the map: the gate you come in by (your camp's, while it stands there); at its heart: none)
  static side(t){const o=Retinue.at(t)?P.gateCamp:P,dx=o.x-t.x,dy=o.y-t.y;return Math.hypot(dx,dy)<TILE?null:Math.abs(dx)>=Math.abs(dy)?(dx>0?'E':'W'):(dy>0?'S':'N')}
  static where(t){const s=walled(t)&&Retinue.side(t);return walled(t)?'at the '+(s?SIDE_N[s]+' ':'')+'gate':'outside'}
  // (the holding's page: who waits, who is with you; null: all of you go in)
  static note(t){const w=Retinue.waits(t);if(w<=0)return null;const who=Retinue.names(Retinue.now());return 'Your band waits '+Retinue.where(t)+' ('+w+'). With you: '+(who.length?who.join(', '):'no one')+'.'}
  // (said as you enter its window; not again while your camp stands at its gate, said as it was made: pitch)
  static logAt(t){const w=Retinue.waits(t);if(w>0&&!Retinue.at(t))log(Retinue.say(t,w))}
  static say(t,w){return 'Your band makes camp '+Retinue.where(t)+': '+w+' wait there.'}
  /* the page: who comes in. from: 'gate' (arriving: Leave, or Enter: on to what you were walking to (go: {o: what you chased, x, y:
     where you were bound}), your band camped as you step in again; none: its window, its place k), 'town' (its page: Back) */
  static show(t,k,from,go){G.retinue={t,k,from,go};if(from==='gate'){G.gate=t;G.lastTown=t;P.tx=null;G.chase=null;G.mode='gate'}
    const M=RETINUE.max,pk=P.retinue=Retinue.now(),n=Interior.count(pk),r=partyRoster(P),w=Retinue.band()-n;
    const comps=compsInBand().map(id=>Interior.row(COMPS[id].n,'companion',pk.comps.includes(id)?1:0,'rt-c',id,!pk.comps.includes(id)&&n<M)).join('');
    const men=r.groups.filter(g=>g.count>0&&ST[g.type]).map(g=>{const U=ST[g.type],have=pk.g[g.id]||0;return Interior.row(htmlText(r.nameOf(g.id)||U.n),U.n+', '+g.count+' in your band'+(U.mounted?', riders wait outside':''),have,'rt-g',g.id,!U.mounted&&have<g.count&&n<M)}).join('');
    showPanel('<div class="top"><h2>'+(walled(t)?'The gate of ':'Into ')+t.name+'</h2><span class="muted">up to '+M+' go in with you, on foot; the rest wait outside</span></div>'+
      '<p>'+(walled(t)?'The gate-wardens will not have an army inside the walls. ':'Its folk will not have an army in their streets. ')+'Your band makes camp outside. Choose who comes in with you.</p>'+
      '<div class="in-list">'+(comps+men)+'</div>'+
      '<p class="muted">Going in: you and '+n+' of '+M+'. '+w+' wait outside.</p>'+
      (from==='gate'?nav(['gt-leave',null,'Leave'],['rt-go',null,'Enter']):nav(['rt-go',null,'Back'])));panel.classList.add('picker','inside')}
  /* on the map. Stepping into a ring's walls by a gate (G.ringOut: where you last stood outside every ring; G.ringIn: the ring
     you are in), once as you come in:
     - its gate refuses you (Gates.stops): you are put back where you last stood outside and its gate's page opens, whatever your band;
     - men of yours must wait (waits) and there is a choice to make, none made yet: put back so, and asked (show), its Enter on to
       what you were walking to;
     - men of yours must wait, the choice made: your band makes camp outside that gate (pitch) and you walk on in.
     Not at a holding at war with you or shut to you (siege.js: their own pages), nor while you stay at one. Out of every ring
     your camp is struck (strike); so too once none of yours is left to wait in it (its camp's n). Already inside when its gate turns against you (a day's pass run out), you stay till you walk out */
  static within(t,tx,ty){const r=TownWall.of(t);return !!r&&tx>=r.x0&&tx<=r.x1&&ty>=r.y0&&ty<=r.y1&&(TownWall.inside(r,tx,ty)||r.gates.includes(ty*MW+tx))}
  static ringAt(tx,ty){for(const t of TOWNS)if(Retinue.within(t,tx,ty))return t;return null}
  // (still in t's ring, or within RETINUE.camp.edge px of it: your march's middle shifts as men leave it and join it, and a step
  // back and forth on a gate's sill is not going out and in)
  static by(t){const m=RETINUE.camp.edge,x=P.x,y=P.y,f=Math.floor;return Retinue.within(t,f(x/TILE),f(y/TILE))||Retinue.within(t,f((x-m)/TILE),f(y/TILE))||Retinue.within(t,f((x+m)/TILE),f(y/TILE))||Retinue.within(t,f(x/TILE),f((y-m)/TILE))||Retinue.within(t,f(x/TILE),f((y+m)/TILE))}
  static mark(){const o=G.ringOut||(G.ringOut=[0,0]);o[0]=P.x;o[1]=P.y}
  // (put back where you last stood outside, a step (camp.edge px) farther from the gate where the ground is open: not on its sill)
  static back(){const o=G.ringOut,dx=o[0]-P.x,dy=o[1]-P.y,l=Math.hypot(dx,dy)||1,m=RETINUE.camp.edge,x=o[0]+dx/l*m,y=o[1]+dy/l*m,far=walkAt(x,y)&&!Retinue.ringAt(Math.floor(x/TILE),Math.floor(y/TILE));
    MarchArmy.jump(P,far?x:o[0],far?y:o[1]);P.tx=null;G.chase=null}
  // (whether your band camps at t's gate while you are inside its ring)
  static camps(t){return RETINUE.on&&Retinue.waits(t)>0&&!foeAt(t)&&!closedNow(t)}
  static halt(){if(!GATES.on||G.mode!=='world'||G.modal||P.stay)return false;if(G.ringIn&&Retinue.by(G.ringIn)){if(Retinue.c&&Retinue.c.n<1)Retinue.strike(true);return false}const t=Retinue.ringAt(Math.floor(P.x/TILE),Math.floor(P.y/TILE));
    if(!t){Retinue.mark();G.ringIn=null;if(P.gateCamp)Retinue.strike();return false}if(G.ringIn===t)return false;
    if(!G.ringOut||foeAt(t)||closedNow(t)){G.ringIn=t;return false}
    const c=G.chase,k=c instanceof HoldSpot&&c.t===t?c.k:null;
    const go=c||P.tx!=null?{o:c,x:P.tx,y:P.ty}:null;
    if(Gates.stops(t)){Retinue.back();approachHolding(t,k,go);return true}
    if(!Retinue.camps(t)){G.ringIn=t;return false}
    if(Retinue.asks(t)&&!P.retinue){Retinue.back();Retinue.show(t,k,'gate',go);return true}
    G.ringIn=t;Retinue.pitch(t);return false}
  // (the gate's page answered Enter: on to what you were walking to, o still there; else where you were bound)
  static goOn(go){G.mode='world';hidePanel();if(go.o&&objKind(go.o))approach(go.o);else if(go.x!=null){P.tx=go.x;P.ty=go.y;P.stuck=0}}
  /* (you set down on the map, not walked there (world.js heroAtGate: out of your lodgings, freed, an heir's start): inside a ring,
     you are in it, whatever its gate would say, your band camped at its gate if it must wait (at once: no one seen walking there);
     outside every ring, any camp of yours at a gate is gone and your band is with you) */
  static setDown(){const t=Retinue.ringAt(Math.floor(P.x/TILE),Math.floor(P.y/TILE));G.ringIn=t;if(!t)Retinue.mark();
    if(!t||!GATES.on||!Retinue.camps(t))Retinue.strike(true);else if(!Retinue.at(t))Retinue.pitch(t,true)}
  /* ---- the camp at the gate. P.gateCamp is all that is kept; the rest is drawn from it: c, the camp as campsite.js draws it (kept
     while it is the same); rest, the band that waits; gone, the camp just struck, its tents coming down; rev, counted on with every
     change of who marches with you (marchLayout's key) */
  static rev=0;static c=null;static rest=null;static gone=null;
  static at(t){const C=P.gateCamp;return !!C&&!!t&&C.town===t.name}
  // (march.js marchLayout: while the camp stands your march is you and those who come: few, its key's part, 0 none; with: who, asked as it is laid)
  static few(){return P.gateCamp?Retinue.rev+1:0}
  static with(){Retinue.c=null;return Retinue.now()}
  static camp(){const C=P.gateCamp;if(!C)return null;if(Retinue.c&&Retinue.c.at===C)return Retinue.c;
    const k=Retinue.now(),B=(Retinue.rest||(Retinue.rest=new GateBand())).fill(C.x,C.y,k);
    return Retinue.c={...CampSite.yours(C.x,C.y),key:RETINUE.camp.key,n:Retinue.band()-Interior.count(k),o:B,heroAway:true,yours:true,at:C}}
  // (the gate of t's ring nearest (px, py), its tile's middle)
  static gateBy(t,px,py){const r=TownWall.of(t);let b=null,bd=Infinity;for(const i of r?r.gates:[]){const x=(i%MW+.5)*TILE,y=(Math.floor(i/MW)+.5)*TILE,d=Math.hypot(x-px,y-py);if(d<bd){bd=d;b={x,y}}}return b||gateGoal(t)}
  /* (where the camp is looked for: a short way (camp.off px, less where the ground there is not open) straight out from the gate
     you came in by, the one nearest where you last stood outside (o); set down inside (no o): from the gate nearest you, out
     from the holding's heart. Beside the gate, not in its mouth) */
  static out(t,o){const g=o?Retinue.gateBy(t,o[0],o[1]):Retinue.gateBy(t,P.x,P.y),f=Math.floor;let dx=o?f(o[0]/TILE)-f(g.x/TILE):g.x-t.x,dy=o?f(o[1]/TILE)-f(g.y/TILE):g.y-t.y;
    if(!o){if(Math.abs(dx)>=Math.abs(dy))dy=0;else dx=0}const l=Math.hypot(dx,dy)||1;
    for(let m=RETINUE.camp.off;m>TILE;m-=TILE){const x=g.x+dx/l*m,y=g.y+dy/l*m;if(walkAt(x,y)&&!Retinue.within(t,f(x/TILE),f(y/TILE))&&Router.reach(g,{x,y}))return{x,y}}return o?{x:o[0],y:o[1]}:g}
  // (its ground: the nearest to from, outside t's ring, where its tents stand (campsite.js spotNear, the stay's camp's way); none: from itself)
  static spot(t,n,from){return CampSite.spotNear(t,n,null,CampSite.yours(0,0),from,(x,y)=>!Retinue.within(t,Math.floor(x/TILE),Math.floor(y/TILE)))||from}
  // (where the i-th of the men who wait stands in camp c (its tents L) as he comes or goes: by a tent's door, each tent's two sides in turn; the rest, and with no tent all, about its fire)
  static door(c,L,i){const F=CAMP_SITE.folk.door,n=L.length*2;if(i>=n)return CampSite.gather(c,i-n);const q=L[i>>1];return{x:q.x+(i%2?F[0]:-F[0]),y:q.y+F[1]}}
  /* your band makes camp at t's gate: by the one you came in by (where you last stood outside), set down inside (down) by the
     nearest. Its tents go up (CampSite.pitch) and the men who leave your march walk to it, each fading at his tent (gatefile.js
     toCamp); down: there at once, pitched */
  static pitch(t,down){const X=RETINUE.camp,n=Retinue.waits(t),s=Retinue.spot(t,n,Retinue.out(t,down?null:G.ringOut)),A=down?null:marchLive(P),was=A&&A.units.slice();
    Retinue.gone=null;GateFile.drop(P);CampSite.strike(X.key);P.gateCamp={town:t.name,x:Math.round(s.x),y:Math.round(s.y)};Retinue.rev++;Retinue.c=null;if(down)return;
    CampSite.pitch(X.key);log(Retinue.say(t,n));if(!A)return;A.sync();const men=was.filter(u=>!u.dead&&!A.units.includes(u));if(!men.length)return;
    const c=Retinue.camp(),L=CampSite.layoutOf(c),D=men.map((u,i)=>Retinue.door(c,L,i));GateFile.toCamp(P,men,D,new MarchGround(P,[...men,...D],X.pad,MARCH_MOVE.wet.own))}
  /* the camp struck, your band with you again. Leaving the ring: its tents come down (draw), the men who waited fall in behind
     you: each seen come from his tent to his place in your march (gatefile.js fromCamp), or, the camp more than RETINUE.camp.walk
     px off (you left by another gate) or no way round to you, fading at the camp as he comes up in his place. quiet: gone at once
     (you were set down elsewhere, a fight took it) */
  static strike(quiet){const C=P.gateCamp,X=RETINUE.camp;if(!C)return;const c=quiet?null:Retinue.camp(),A=c&&marchLive(P),was=A&&new Set(A.units);
    P.gateCamp=null;Retinue.rev++;Retinue.c=null;Retinue.gone=null;GateFile.drop(P);if(!c){CampSite.strike(X.key);return}
    Retinue.gone={c:{...c,folk:false,down:0},t:performance.now()/1000};log('Your band strikes camp and falls in behind you.');if(!A)return;
    A.sync();const men=A.units.filter(u=>!was.has(u));if(!men.length)return;
    const L=CampSite.layoutOf(c),D=men.map((u,i)=>Retinue.door(c,L,i)),nav=new MarchGround(P,[...men,...D],X.pad,MARCH_MOVE.wet.own),g=nav.grid,reach=nav.reachable(D[0]);
    GateFile.fromCamp(P,A,men,D,nav,Math.hypot(P.x-C.x,P.y-C.y)>X.walk||men.some(u=>!reach[routeNear(g,routeIx(g,u.x-nav.x,u.y-nav.y))]))}
  /* a fight on the map while your band camps at the gate (the owner, 2026-12-22: "Attacking guards or garrison should not open a
     separated battle map"; campsite.js CampWake.begin, before the fight sets its men out): the camp is struck, its tents left
     standing while the fight lasts, and the men who waited are in your march again where they camped, by their tents: the fight
     takes each from there (worldbattle.js place: in it where he stands, or walking in to it as any late to a fight does) */
  static toArms(b){const C=P.gateCamp;if(!C||!b.world||!WORLD_BATTLE.on)return;const c=Retinue.camp(),L=CampSite.layoutOf(c),A=MarchArmy.of(P),was=new Set(A.units);
    Retinue.strike(true);CampWake.camp={x:C.x,y:C.y,n:c.n,c:{...c,folk:false}};A.sync();let i=0;
    for(const u of A.units)if(!was.has(u)){const d=Retinue.door(c,L,i++);u.x=d.x;u.y=d.y;u.plan=null;u.walking=false}
    log('Your band at the gate strikes camp and comes to the fight.','bad','war')}
  // each frame (gatefile.js camps): the camp just struck, its tents coming down; the camp at the gate (while you stay: stay.js draws it)
  static draw(ents,cam){if(B?.world)return;const g=Retinue.gone;
    if(g){g.c.down=(performance.now()/1000-g.t)*RETINUE.camp.strike;if(g.c.down>=CampSite.span(CampSite.layoutOf(g.c).length)){Retinue.gone=null;CampSite.strike(g.c.key)}else CampSite.draw(ents,cam,g.c)}
    const c=!P.stay&&Retinue.camp();if(c){CampSite.draw(ents,cam,c);Retinue.mounts(ents,cam,c)}}
  // (its mounts out of your sight too, your own as your camp's are: picket.js draws another army's only where you see them, and
  // the 3D view leaves out their rope there)
  static mounts(ents,cam,c){const L=CampSite.layoutOf(c);if(!CampSite.burning(c,L))return;const v3=typeof World3D!=='undefined'&&World3D.live();
    for(const l of Picket.of(c,L)){if(v3&&l.rope&&!inSight(l.x,l.y))ents.push({x:l.x,y:l.y,nf:1,own:true,f:()=>Picket.rope(l,cam)});
      for(const m of l.mounts)if(!inSight(m.x,m.y)){const e=GateFile.figure(m,c.o,cam,1);e.own=true;ents.push(e)}}}
}
onWorld(()=>{Retinue.c=Retinue.rest=Retinue.gone=null});
// its page's answers: who comes (rt-c±, rt-g±: the chooser's own, battle/interior.js Interior.adjust; your camp at a gate standing, your march changes with it),
// in or back (rt-go); the holding's page asks for it (rt-change)
onAct('rt-',(a,arg)=>{if(a==='rt-change'){const t=G.town&&G.town.ref;if(t)Retinue.show(t,null,'town');return true}const R=G.retinue;if(!R)return false;
  if(a==='rt-go'){G.retinue=null;if(R.from==='gate'){G.gate=null;if(R.go)Retinue.goOn(R.go);else enterTown(R.t,R.k)}else renderTown();return true}
  if(!Interior.adjust(P.retinue,a.slice(3),arg,RETINUE.max,Retinue.foot))return false;Retinue.rev++;Retinue.show(R.t,R.k,R.from,R.go);return true});
