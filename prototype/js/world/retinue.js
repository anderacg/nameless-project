'use strict';
/* ---------- who goes in with you (doc/HOLDING_VARIANTS_DESIGN.md §5; the owner, 2026-12-06: "when player have big army, they wont
   let you go in, you need to select only up to 5 companions"; "or with your unit up to five (mount not allowed)") ----------
   A holding that is not your own takes you and at most RETINUE.max of your band: your companions and your soldiers on foot,
   that many in all. The rest, and every rider, wait outside. Your choice (P.retinue: {comps: [id], g: {group id: n}}, the cave
   chooser's own shape, battle/interior.js) is asked for once, at the first gate where there is one to make, and kept from gate
   to gate; the holding's page says who waits and who is with you, and changes it. On the map an army does not ride inside a
   ring's walls (halt): it stops outside the gate and the holding opens there. Off with GATES (the harness turns that off) ---------- */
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
  // (the side of a holding you stand on, on the map: the gate you come in by; at its heart: none)
  static side(t){const dx=P.x-t.x,dy=P.y-t.y;return Math.hypot(dx,dy)<TILE?null:Math.abs(dx)>=Math.abs(dy)?(dx>0?'E':'W'):(dy>0?'S':'N')}
  static where(t){const s=walled(t)&&Retinue.side(t);return walled(t)?'at the '+(s?SIDE_N[s]+' ':'')+'gate':'outside'}
  // (the holding's page: who waits, who is with you; null: all of you go in)
  static note(t){const w=Retinue.waits(t);if(w<=0)return null;const who=Retinue.names(Retinue.now());return 'Your band waits '+Retinue.where(t)+' ('+w+'). With you: '+(who.length?who.join(', '):'no one')+'.'}
  static logAt(t){const w=Retinue.waits(t);if(w>0)log('Your band makes camp '+Retinue.where(t)+': '+w+' wait there.')}
  /* the page: who comes in. from: 'gate' (arriving: Leave, or Enter to k, its place you were going to), 'town' (its page: Back) */
  static show(t,k,from){G.retinue={t,k,from};if(from==='gate'){G.gate=t;G.lastTown=t;P.tx=null;G.chase=null;G.mode='gate'}
    const M=RETINUE.max,pk=P.retinue=Retinue.now(),n=Interior.count(pk),r=partyRoster(P),w=Retinue.band()-n;
    const comps=compsInBand().map(id=>Interior.row(COMPS[id].n,'companion',pk.comps.includes(id)?1:0,'rt-c',id,!pk.comps.includes(id)&&n<M)).join('');
    const men=r.groups.filter(g=>g.count>0&&ST[g.type]).map(g=>{const U=ST[g.type],have=pk.g[g.id]||0;return Interior.row(htmlText(r.nameOf(g.id)||U.n),U.n+', '+g.count+' in your band'+(U.mounted?', riders wait outside':''),have,'rt-g',g.id,!U.mounted&&have<g.count&&n<M)}).join('');
    showPanel('<div class="top"><h2>'+(walled(t)?'The gate of ':'Into ')+t.name+'</h2><span class="muted">up to '+M+' go in with you, on foot; the rest wait outside</span></div>'+
      '<p>'+(walled(t)?'The gate-wardens will not have an army inside the walls. ':'Its folk will not have an army in their streets. ')+'Your band makes camp outside. Choose who comes in with you.</p>'+
      '<div class="in-list">'+(comps+men)+'</div>'+
      '<p class="muted">Going in: you and '+n+' of '+M+'. '+w+' wait outside.</p>'+
      (from==='gate'?nav(['gt-leave',null,'Leave'],['rt-go',null,'Enter']):nav(['rt-go',null,'Back'])));panel.classList.add('picker','inside')}
  /* on the map: an army does not ride inside a ring's walls. Stepping in by a gate with more than may come, your band stops
     where it last stood outside and the holding opens there: its place you were going to (a badge of its, world/holdspots.js; one
     of its givers: its notices, where their work is taken and reported then), else all of them. Not at a holding at war with you
     or shut to you (siege.js), nor while you stay at one, nor when you were set down inside it (setDown). G.ringOut: where you
     last stood outside every ring; G.ringIn: the ring you are in */
  static ringAt(tx,ty){for(const t of TOWNS){const r=TownWall.of(t);if(r&&tx>=r.x0&&tx<=r.x1&&ty>=r.y0&&ty<=r.y1&&(TownWall.inside(r,tx,ty)||r.gates.includes(ty*MW+tx)))return t}return null}
  static halt(){if(!RETINUE.on||!GATES.on||G.mode!=='world'||G.modal||P.stay)return false;const t=Retinue.ringAt(Math.floor(P.x/TILE),Math.floor(P.y/TILE));
    if(!t){G.ringOut=[P.x,P.y];G.ringIn=null;return false}if(G.ringIn===t)return false;
    if(!G.ringOut||Retinue.waits(t)<=0||foeAt(t)||closedNow(t)){G.ringIn=t;return false}
    const c=G.chase,k=c instanceof HoldSpot&&c.t===t?c.k:c instanceof GiverFigure&&c.t===t?HOLD_SPOTS.board:null;[P.x,P.y]=G.ringOut;P.tx=null;G.chase=null;approachHolding(t,k);return true}
  /* (you set down on the map, not walked there (world.js heroAtGate: out of your lodgings, freed, an heir's start): inside a ring,
     you are in it, and halt does not put you back where you last stood outside one, however far that was) */
  static setDown(){const t=Retinue.ringAt(Math.floor(P.x/TILE),Math.floor(P.y/TILE));G.ringIn=t;if(!t)G.ringOut=[P.x,P.y]}
  /* (whether your band, made to wait at holding t's gate, keeps you from walking to map px (x, y) inside its ring: halt would stop
     you on the way. One of its givers there is not walked to then: its notice board takes and reports their work, as where none
     stands out (world/giverfigure.js GiverFigure.walk), and a walk to one opens it at the gate) */
  static bars(t,x,y){return RETINUE.on&&GATES.on&&G.ringIn!==t&&Retinue.waits(t)>0&&!foeAt(t)&&!closedNow(t)&&Retinue.ringAt(Math.floor(x/TILE),Math.floor(y/TILE))===t}
}
// its page's answers: who comes (rt-c±, rt-g±: the chooser's own, battle/interior.js Interior.adjust), in or back (rt-go); the holding's page asks for it (rt-change)
onAct('rt-',(a,arg)=>{if(a==='rt-change'){const t=G.town&&G.town.ref;if(t)Retinue.show(t,null,'town');return true}const R=G.retinue;if(!R)return false;
  if(a==='rt-go'){G.retinue=null;if(R.from==='gate'){G.gate=null;enterTown(R.t,R.k)}else renderTown();return true}
  if(!Interior.adjust(P.retinue,a.slice(3),arg,RETINUE.max,Retinue.foot))return false;Retinue.show(R.t,R.k,R.from);return true});
