'use strict';
/* ---------- a bout in the lists fought where it stands (the owner, 2027-01-02: "But do arenas use the arena as a fighting place?") ----------
   The bout (ui/town.js Lists) is fought on the map, on the holding's own sand (gfx/lists3d.js), or with no arena in a ring of the
   garrison's men on its drill ground (gfx/drillground3d.js): you walk in at the gate to your mark, the champion to his, and it
   begins, no window and no Start ("make battle seamless"). Two men on foot in a ring neither can leave; no one rides in, no one
   steps aside, no alarm is raised and nothing of it is a deed against the holding: its guards, its people and your band go on with
   their day. To order a retreat is to yield. Its prize, its fee and its once a day are as they were (battle/resolution.js). In the
   flat view, and where a holding has neither ground, the bout keeps the screen of its own (gfx/tourney.js TourneyArena).
   ARENA_BOUT: rim: px a man keeps off the boards, off the watchers; pace: px of the map a second they walk in at; near: px from the
   gate you walk in from where you are, farther off from the gate itself; view: px of the map you may be off the view's middle as it begins; speak: what is said as it begins ---------- */
const ARENA_BOUT={on:true,rim:[2.4,1],pace:26,near:14,view:40,speak:'The crowd roars. Defeat the champion.'};
class ArenaBout{
  // (the field's px to one of the map's)
  static get scale(){return WORLD_BATTLE.scale}
  // (where holding t's bouts are fought: {lot, x, y, r: the ring, px of the map; gate, way: in from it; marks: [yours, the champion's],
  //  wait: where he waits, sand: an arena's}; null: on the screen of their own)
  static of(t){
    const l=ARENA_BOUT.on&&WORLD_BATTLE.on&&footView()===3&&HoldSpots.lists(t);
    if(!l||l.st!=='built')return null;
    const sand=ARENA_YARD.types.includes(l.type),C=sand?Lists3D:DrillGround3D,q=C.bout(l);
    return {...q,holding:t,lot:l,sand,r:q.r-ARENA_BOUT.rim[sand?0:1],gate:C.door(l)}
  }
  // (the bout on now, on lot l or anywhere; null)
  static now(l){const b=B?.world?.bout;return b&&(!l||b.lot===l)?b:null}
  // (begun: as an encounter of its own, for the while)
  static begin(t,spot){
    G.enc={kind:'bout',ref:{name:'The champion of '+t.name,x:spot.x,y:spot.y},list:['chief'],n:1,bout:spot,tint:FACS[t.owner]?.col};
    startBattle({enemies:['chief'],tournament:true,bout:true})
  }
}
// the ground of it: a ring of the map, held to (clamp, constrain), nobody else in it
class BoutArea extends WorldBattleArea{
  constructor(e){
    super(e);
    const q=this.bout=e.bout,s=this.scale,r=q.r*s;
    Object.assign(this,{x:q.x,y:q.y,r:q.r,core:q.r,ring:q.r,fit:q.r,back:{x:P.x,y:P.y}});this.frame();
    this.keep=[this.cx-r,this.cy-r,this.cx+r,this.cy+r];
    this.initial=new Set();this.participants=new Set()
  }
  focus(){}
  // (the map's own of you stays on it: your band goes on where it is, only you are in the ring: render.js, marchdraw.js)
  hides(){return false}
  within(p,pad=0){const dx=p.x-this.cx,dy=p.y-this.cy,d=Math.hypot(dx,dy),r=Math.max(1,this.radius-pad);return d<=r?{x:p.x,y:p.y}:{x:this.cx+dx/d*r,y:this.cy+dy/d*r}}
  constrain(p){return this.within(p)}
  exit(u){return this.within(u)}
  startBox(){const q=this.bout,s=this.scale,b=this.keep.slice();for(const p of [q.gate,...q.way,this.back]){if(Math.hypot(p.x-q.gate.x,p.y-q.gate.y)>ARENA_BOUT.near)continue;b[0]=Math.min(b[0],p.x*s);b[1]=Math.min(b[1],p.y*s);b[2]=Math.max(b[2],p.x*s);b[3]=Math.max(b[3],p.y*s)}return b}
  // (your hero at the gate, or where you stand by it; the champion where he waits)
  place(g,units,anchor,offset,owner,initial){
    const q=this.bout,mine=g.player,near=Math.hypot(this.back.x-q.gate.x,this.back.y-q.gate.y)<=ARENA_BOUT.near,p=this.field(mine?near?this.back:q.gate:q.wait),m=this.field(q.marks[mine?0:1]),o=this.field(q.marks[mine?1:0]);
    g.ax=m.x;g.ay=m.y;g.face=g.currentFacing=Math.atan2(o.y-m.y,o.x-m.x);g.order='hold';
    for(const u of units){Object.assign(u,{x:p.x,y:p.y,sx:0,sy:0,dir:g.face,face:Math.cos(g.face)>=0?1:-1});if(!mine)u.worldTint=G.enc.tint}
  }
  clamp(){if(B.muster?.active)return;for(const u of B.units)if(u.hp>0){const p=this.within(u);u.x=p.x;u.y=p.y}for(const g of Object.values(B.groups)){const p=this.within({x:g.ax,y:g.ay});g.ax=p.x;g.ay=p.y}}
  step(){this.ground.step()}
  // (you yield: battlecontrol.js withdraw)
  yields(){if(B.over)return true;B.over=true;B.win=false;B.retreat=true;B.endT=END_WAIT;log('You yield the bout.','bad');return true}
  // (the ring left: you by its gate, where you came from)
  finish(){BVH=FIELD_H;BVW=Math.round(FIELD_H*MAPZOOM.vw/MAPZOOM.vh);P.x=this.back.x;P.y=this.back.y;P.tx=null;G.enc=null}
}
/* the walk in (what B.muster is to a march of armies: battle/worldbattle.js BattleMuster): each along his way to his mark, turned to the other
   there, and the bout is on */
class BoutEntry{
  constructor(b){
    this.b=b;this.active=this.walk=true;this.time=this.look=0;this.done=0;const a=b.world,q=a.bout;
    this.entries=b.units.map(u=>({u,g:b.groups[u.grp],path:(u.team?[q.marks[1]]:[q.gate,...q.way,q.marks[0]]).map(p=>a.field(p)),at:0}));
    const h=a.world(b.hero),m=a.mid;if(Math.hypot(h.x-m.x,h.y-m.y)>ARENA_BOUT.view)a.look(h.x,h.y)
  }
  get says(){return 'You walk in'}
  step(rt){
    if(!this.active||this.b!==B||B.paused||G.modal&&!ov.hidden)return;
    const dt=Math.min(.1,Math.max(0,rt)),a=this.b.world,h=B.hero,x=h.x,y=h.y;if(!dt)return;this.time+=dt;this.done=0;
    for(const e of this.entries){
      const u=e.u;let left=ARENA_BOUT.pace*a.scale*dt,went=0;
      for(let p;left>0&&(p=e.path[e.at]);){const dx=p.x-u.x,dy=p.y-u.y,d=Math.hypot(dx,dy),s=Math.min(d,left);if(s>0){u.x+=dx/d*s;u.y+=dy/d*s;u.dir=Math.atan2(dy,dx);u.face=dx>=0?1:-1}left-=s;went+=s;if(s===d)e.at++;else break}
      u.spdNow=went/dt;u.run=0;if(e.at>=e.path.length){this.done++;if(!went){u.dir=e.g.face;u.face=Math.cos(u.dir)>=0?1:-1}}
    }
    a.pan((h.x-x)/a.scale,(h.y-y)/a.scale);a.view=null;
    if((this.look-=dt)<=0){this.look=.25;B.sight=null;sightStep(true)}// (each seen by the other as he comes)
    if(this.done===this.entries.length)this.finish()
  }
  finish(){
    this.active=false;for(const e of this.entries){const u=e.u;u.spdNow=u.vel=u.movF=0;u.dir=e.g.face;u.face=Math.cos(u.dir)>=0?1:-1}
    B.ready=B.paused=false;B.sight=null;B.captains={};battleSpeedUI();setOrderUI();toast(ARENA_BOUT.speak);
    for(const id of playerGroups())B.groups[id].charge()
  }
}
class BoutSetup extends WorldBattleSetup{
  makeArea(e){return new BoutArea(e)}
  constructor(opts){super(opts);this.surprise=false}
  entry(){return new BoutEntry(B)}
  survey(){super.survey();this.env.name=this.area.bout.sand?'The arena':'The drill ground';this.env.text=ARENA_BOUT.speak}
  present(){G.paused=false;pauseUI();setSpeed(1);setBattleSpeed(1);super.present()}
}
