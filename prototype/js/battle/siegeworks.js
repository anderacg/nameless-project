'use strict';
/* ---------- a siege's walls in a fight (the owner, 2026-11-06: real siege walls; 2026-12-10: "make sure that the seige is only have
   one battle version so we dont have to make changes to all"; doc/INTERIORS_DESIGN.md §4). One siege battle: the ring fight on the
   map (battle/ringworks.js RingWorks, doc/HOLDING_VARIANTS_DESIGN.md §6), the battle test bench's too (battle/lab.js LabSiegeSetup:
   a real holding stormed). Here: the tables its wall, engines and fight read, and WallRules, what a wall under assault does. A siege
   with no ring (RING_FIGHT off, a holding with none) is fought on the open field ---------- */
/* SIEGE_WALL: lv: the wall-walk's height by the holding's walls (WALL_N: none, palisade, stone, great); hp: a gate's strength by the
   walls; ram: its harm a second for each of your foot at it (px: within ramR of its face); cover: the harm taken by a man on the
   wall-walk from a shot loosed below it (its merlons) */
const SIEGE_WALL={lv:[0,1,2,2],hp:[0,260,480,720],ram:12,ramR:26,cover:.5};
/* SIEGE_ENGINE, the siege engines (the owner, 2026-11-10: "wall collapse from siege weapons"): your camp's trebuchets (world/siege.js:
   the first after days of the siege, one more each more days, most at most), gap px apart, each hp0 strong, loosing a stone every
   every s (its first at first s), on dry ground, no water within dry px (the owner, 2026-12-24: "Make sure some units or siege weapons cannot
   cross the water"), at its mark: the stretch you clicked, else the weakest standing; a stone flies flight s, hits its
   stretch by hit (else lands miss px off), takes dmg from it and hurts men within splash px by hurt. Each stretch hp[walls] strong;
   one at nothing collapses into a rubble slope (rubble levels), its men falling, hurt by fall. def: behind walls of lv or more the
   defenders' mangonel on the tower nearest you, a stone at one of your engines every every s, by hit, dmg of its hp */
const SIEGE_ENGINE={on:true,days:6,more:3,most:3,lord:{days:4,more:2},gap:90,dry:20,every:[8,11],first:[3,6],flight:1.8,hit:.7,miss:[26,60],dmg:[85,125],splash:22,hurt:[18,34],
  hp:[0,220,380,520],rubble:1,fall:[16,32],hp0:200,def:{lv:2,every:[10,13],first:[6,9],hit:.45,dmg:[60,90]}};
/* SIEGE_FIGHT, the fight at the wall (the owner, 2026-11-10: "improve the walls and ladders and siege details"). ladder: a defender
   on the walk within reach px of a ladder's top, none of yours up there and one of yours on it or at its foot, they throw it down by
   odds each look s, those of yours on it falling (hurt by fall); its row's face sheer till your foot stand within foot px of its foot
   for raise s, and level s more for each level of land its wall stands over its foot (rise: a revetment's height, doc/CASTLE_LINES_LEVELS_DESIGN.md
   §3.4); none stands against sheer levels or more (battle/ringworks.js RingWorks#rise). pitch: while the ram works the gate's defenders pour pitch (a palisade's, stones) on its crew within r px of the gate,
   every every s (the first after first), each man hurt by hurt; holes: at a gate with pitch holes in its passage's roof (its row's holes,
   data/defences.js; doc/CASTLE_PARTS_DESIGN.md §3.2) it reaches r px and hurts hurt times as much. mantlet: your camp's n wooden mantlets stand out px from the wall (before a moat: on its bank, up to bank px farther, or none), gap
   px apart (gate: the ram's gate's); a man of yours behind one (within back px of it, half px of its middle) takes cover of the harm of
   a shot from the wall's side. flag: the lord's standard in the holding's court, its court px about it kept clear; held by yours alone
   within r px of it for hold s (lost again at decay a second while theirs alone stand there), it is taken and every defender breaks */
const SIEGE_FIGHT={flag:{on:true,court:62,r:44,hold:8,decay:.5,k:2},ladder:{on:true,look:1.2,reach:26,odds:.3,foot:34,raise:5,fall:[10,20],level:2,sheer:2},pitch:{on:true,every:[8,11],first:[4,6],hurt:[6,12],r:28,holes:{r:36,hurt:1.5}},
  mantlet:{on:true,n:[3,5],out:60,bank:150,gap:70,gate:40,back:20,half:12,cover:.5}};
const sRand=([a,b])=>a+Math.random()*(b-a);// (a draw between a and b: the battle's, Math.random)
/* ---------- the rules of a wall under assault, whatever its shape (doc/HOLDING_VARIANTS_DESIGN.md §6: the wall's rules "asked of
   a face ... instead of a column") ----------
   What a siege's wall does in a fight: the ram at a gate, pitch on its crew, the ladders thrown down and raised again, the
   engines' stones, a stretch brought down, a gate broken, the standard taken, a shot's cover. Each asks a face, not a column:
   {x, y: a point on the wall's outer side, field px; nx, ny: the way out from it; half: half its width along the wall} (a
   gate's; a ladder's is its foot, a mantlet's its own place). The wall's shape is a class of its own: battle/ringworks.js
   RingWorks, a holding's ring in a fight on the map (the one siege battle: the battle lab's too). A shape gives: gates [{hp, hp0, open, its face}], lad [{up, look, raise, tilt, its
   face}], secs [{hp, hp0, tower, down}], flag, engines, shots, mangonel, mantlets [{x, y, nx, ny}], and:
     ladSec(l): the stretch a ladder leans on; ladderFace(l, shut): its cells sheer or climbable;
     high(x, y): on the walk; secOn(x, y): the stretch standing there; secOff(s): how far it is from the gate (the engines'
     mark between two as weak); secPoint(s): a point of it a stone is loosed at {x, y, nx, ny};
     fall(s), unbar(g): its cells down, open; each gives where the defenders' foot stand to hold the gap {x, y, face} ---------- */
class WallRules{
  // (how far out of face f the point u stands; how far along it from its middle; u before it: under r out, back in, w along)
  static out(f,u){return (u.x-f.x)*f.nx+(u.y-f.y)*f.ny}
  static along(f,u){return Math.abs((u.x-f.x)*f.ny-(u.y-f.y)*f.nx)}
  static before(f,u,r,back,w){const d=WallRules.out(f,u);return d<r&&d>-back&&WallRules.along(f,u)<w}
  // (each frame: the ram at the gates; the engines and their stones; the ladders; pitch; each man's height drawn; the standard)
  step(dt){this.ramStep(dt);this.engineStep(dt);this.ladderStep(dt);this.pitchStep(dt);this.liftStep();this.flagStep(dt);if(this.gar)this.gar.step(dt)}// (the garrison's own: battle/wallgarrison.js)
  liftStep(){}
  // (k: its rules' lengths (the tables' px) as many times longer as its men are drawn bigger: a fight on the map's, worldbattle.js WORLD_BATTLE.sprite; inset: a ladder's top this far in from the face)
  get k(){return 1}
  get inset(){return this.cs*.5}
  // (where the ram's crew stands: before the first gate still shut)
  ramPoint(g=this.gates.find(q=>!q.open)||this.gates[0]){const d=SIEGE_WALL.ramR*this.k*.5;return{x:g.x+g.nx*d,y:g.y+g.ny*d}}
  // (a ladder's foot, d px out: where its climbers gather)
  ladFoot(l,d){return{x:l.x+l.nx*d,y:l.y+l.ny*d}}
  // (the ground changed: the field's ways made again)
  reroute(){const T=B.terrain;T.routes.build(T.rows[0],T.rows[1]);T.index()}
  /* (who storms it: atk, the team coming at the wall (0: you, as ever; 1: theirs, your defence of a holding you are inside,
     world/wallstand.js); every rule below reads the stormers and the holders by it, and its word to you by whose side you are on) */
  get mine(){return !this.atk}
  /* (the lord's standard, SIEGE_FIGHT.flag: the stormers alone by it, its taking goes on; the holders alone, it is lost again;
     taken, every defender breaks, the stormers' banner raised on it; his men first by yours in your defence: a warning, at most one in 20 s) */
  flagStep(dt){const F=SIEGE_FIGHT.flag,f=this.flag,A=this.atk;if(!F.on||!f||f.taken||B.over)return;const near=k=>B.units.some(u=>(k?u.team!==A:u.team===A)&&u.hp>0&&!u.rout&&!u.left&&Math.hypot(u.x-f.x,u.y-f.y)<F.r*this.k&&this.flagBy(u));
    const me=near(0),them=near(1);if(me&&!them){if(!this.mine&&!(B.t-(f.cry??-99)<20)){f.cry=B.t;toast('They are at the banner of '+this.t.name+': drive them off!','bad')}f.prog+=dt}else if(them&&!me)f.prog=Math.max(0,f.prog-F.decay*dt);if(f.prog>=this.flagHold())this.takeFlag()}
  // (does man u by the standard count at it: any, here; a ring's inner ward, battle/ringworks.js)
  flagBy(u){return true}
  // (how long the stormers hold it alone to take it, s)
  flagHold(){return SIEGE_FIGHT.flag.hold}
  // (the banner taken: every defender breaks, for good: none rallies, morale.js BattleResolve route; in your defence its garrison
  //  and the lords beside it, your own men fighting on)
  takeFlag(){const f=this.flag,A=this.atk,M=this.mine;f.taken=true;f.prog=this.flagHold();for(const u of B.units)if(u.team!==A&&u.hp>0&&!u.left&&(M||!B.groups[u.grp]?.player)){const r=resolveOf(u);if(r){r.rallied=true;if(r.routed)r.shattered=true}if(!u.rout)rout(u)}
    toast('The banner of '+this.t.name+' is '+(M?'taken!':'lost!'),M?'good':'bad');log(M?'Your men take the banner of '+this.t.name+' in its court: its defenders break.':'They take the banner of '+this.t.name+' in its court: its garrison breaks.',M?'good':'bad','war');battleEvent('breach',{text:'The banner is '+(M?'taken':'lost'),team:A})}
  // (the ram at work: each second, the stormers' foot before a shut gate (within SIEGE_WALL.ramR of its face; not shooters, not routing) take SIEGE_WALL.ram from it; broken, open)
  ramStep(dt){if(!this.ram)return;const S=SIEGE_WALL,k=this.k,A=this.atk;
    for(const g of this.gates){if(g.open)continue;const n=B.units.filter(u=>u.team===A&&u.hp>0&&!u.rout&&!u.left&&!u.s.range&&!u.hero&&WallRules.before(g,u,S.ramR*k,4*k,g.half+6*k)).length;
      if(!n)continue;g.ramT=B.t;g.hp-=this.ramMen(n)*S.ram*dt*this.ramMul(g);g.hit=(g.hit||0)+dt;if(g.hit>.5){g.hit=0;sfxAt('ram',g.x,g.y);B.floats.push({x:g.x+g.nx*6*k,y:g.y+g.ny*6*k-Math.abs(g.nx)*g.half-8*k,t:'Ram!',life:.8,c:'#ffd08a'})}
      if(g.hp<=0)this.breach(g)}}
  /* ---- the ladders (SIEGE_FIGHT.ladder): each up, looked at every look s for defenders at its top to throw it down, or down till
     the stormers at its foot raise it */
  ladderStep(dt){const D=SIEGE_FIGHT.ladder;if(!D.on||!this.lad.length)return;const cs=this.cs,k=this.k,A=this.atk,live=u=>u.hp>0&&!u.rout&&!u.left;
    for(const l of this.lad){const s=this.ladSec(l);if(s&&s.down)continue;
      if(l.up){if((l.look-=dt)>0)continue;l.look=D.look;const tx=l.x-l.nx*this.inset,ty=l.y-l.ny*this.inset,top=u=>live(u)&&Math.hypot(u.x-tx,u.y-ty)<D.reach*k&&this.high(u.x,u.y);
        if(!B.units.some(u=>u.team!==A&&top(u))||B.units.some(u=>u.team===A&&top(u)))continue;
        if(!B.units.some(u=>u.team===A&&live(u)&&WallRules.before(l,u,D.foot*k,4*k,cs*k)))continue;
        if(Math.random()<D.odds)this.throwDown(l)}
      else if(B.units.some(u=>u.team===A&&live(u)&&!u.s.range&&Math.hypot(u.x-(l.x+l.nx*D.foot*k*.5),u.y-(l.y+l.ny*D.foot*k*.5))<D.foot*k)&&(l.raise+=dt)>=D.raise+D.level*(l.rise||0))this.raiseUp(l)}}
  throwDown(l){const D=SIEGE_FIGHT.ladder,k=this.k;l.up=false;l.raise=0;l.tilt=(Math.random()-.5)*.5;this.ladderFace(l,true);
    for(const u of B.units)if(u.team===this.atk&&u.hp>0&&!u.left&&WallRules.before(l,u,12*k,2*k,this.cs*.8*k))this.hurt(u,sRand(D.fall));
    if(typeof sfxAt==='function')sfxAt('hit',l.x,l.y,{vol:.7});B.floats.push({x:l.x+l.nx*20*k,y:l.y+l.ny*20*k-12*k,t:'Ladder thrown down!',life:1.2,c:'#ff9a7a'})}
  raiseUp(l){const k=this.k;l.up=true;l.look=SIEGE_FIGHT.ladder.look;this.ladderFace(l,false);B.floats.push({x:l.x+l.nx*20*k,y:l.y+l.ny*20*k-12*k,t:'Ladder up!',life:1,c:'#bfe3a0'})}
  // (pitch on the ram's crew (SIEGE_FIGHT.pitch): a gate shut, the ram at work on it, a defender standing)
  pitchStep(dt){const D=SIEGE_FIGHT.pitch,k=this.k,A=this.atk;if(!D.on||!this.ram||!B)return;
    for(const g of this.gates){if(g.open||B.t-(g.ramT??-9)>.5)continue;if(g.pitchCool==null)g.pitchCool=sRand(D.first);if((g.pitchCool-=dt)>0)continue;g.pitchCool=sRand(D.every);
      if(!B.units.some(u=>u.team!==A&&u.hp>0&&!u.rout&&!u.left))continue;g.pitchT=B.t;const M=g.holes&&D.holes,r=M?M.r:D.r,x=M?M.hurt:1;
      for(const u of B.units)if(u.team===A&&u.hp>0&&!u.left&&WallRules.before(g,u,r*k,4*k,g.half+6*k))this.hurt(u,sRand(D.hurt)*x);
      const stake=this.kind==='stake';if(typeof vfx==='function')for(let i=0;i<8;i++){const o=(6+Math.random()*14)*k,a=(Math.random()-.5)*2*g.half;vfx({k:'dust',x:g.x+g.nx*o-g.ny*a,y:g.y+g.ny*o-g.nx*a,vx:(Math.random()-.5)*20,vy:-18-Math.random()*16,r:2,grow:7,life:1.1,col:stake?'150,130,100':'200,200,196'})}
      if(typeof sfxAt==='function')sfxAt('hit',g.x,g.y,{vol:.5});B.floats.push({x:g.x+g.nx*14*k,y:g.y+g.ny*14*k-Math.abs(g.nx)*g.half-10*k,t:stake?'Stones!':'Pitch!',life:.9,c:'#ffb070'})}}
  // (where the stormers' engines aim: the section you set (yours: its click, aimAt), else the weakest standing, the nearest the gate of those)
  mark(){if(this.aim&&!this.aim.down)return this.aim;return this.weakest(this.secs.filter(s=>!s.down&&!s.ward))}
  // (of stretches up, the weakest, the nearest the gate of those; none: null)
  weakest(up){if(!up.length)return null;
    return up.reduce((a,s)=>{const ka=a.hp/a.hp0,ks=s.hp/s.hp0;return ks<ka-1e-6||Math.abs(ks-ka)<1e-6&&this.secOff(s)<this.secOff(a)?s:a})}
  engineStep(dt){const E=SIEGE_ENGINE;if(!E.on)return;
    for(const e of this.engines){if(e.hp<=0||(e.cool-=dt)>0)continue;const s=this.mark();if(!s){e.cool=1;continue}e.cool=sRand(E.every);e.shotT=B.t;this.loose(e,s)}
    const m=this.mangonel,live=this.engines.filter(e=>e.hp>0);
    if(m&&!m.lost&&live.length&&(m.cool-=dt)<=0){const D=E.def,e=live[Math.floor(Math.random()*live.length)],hit=Math.random()<D.hit;m.cool=sRand(D.every);m.shotT=B.t;
      this.shots.push({fx:m.x,fy:m.y,tx:e.x+(hit?0:(Math.random()<.5?-1:1)*sRand(E.miss)*this.k),ty:e.y+(Math.random()-.5)*10,t:0,T:E.flight,at:hit?e:null,def:true})}
    for(let i=this.shots.length-1;i>=0;i--){const q=this.shots[i];if((q.t+=dt)>=q.T){this.shots.splice(i,1);this.land(q)}}}
  // (a stone loosed at section s: at a point of it, or short of it by a miss, out from the wall)
  loose(e,s){const E=SIEGE_ENGINE,hit=Math.random()<E.hit,p=this.secPoint(s),m=hit?0:sRand(E.miss)*this.k,j=hit?0:(Math.random()-.5)*20*this.k;
    this.shots.push({fx:e.x+10,fy:e.y-34,tx:p.x+p.nx*m-p.ny*j,ty:p.y+p.ny*m-p.nx*j,t:0,T:E.flight,sec:hit?s:null})}
  // (a stone down: its dust, the men by it hurt; a section's or an engine's strength taken)
  land(q){const E=SIEGE_ENGINE;if(typeof vfx==='function')for(let k=0;k<6;k++)vfx({k:'dust',x:q.tx+(Math.random()-.5)*10,y:q.ty+(Math.random()-.5)*6,vx:(Math.random()-.5)*40,vy:-10-Math.random()*20,r:2,grow:8,life:.9,col:'184,171,152'});
    B.rings.push({x:q.tx,y:q.ty,r:E.splash*this.k,life:.3,max:.3,col:'200,180,150'});sfxAt('rubble',q.tx,q.ty);
    for(const u of B.units)if(u.hp>0&&!u.left&&Math.hypot(u.x-q.tx,u.y-q.ty)<E.splash*this.k)this.hurt(u,sRand(E.hurt));
    if(q.def){const e=q.at;if(e&&e.hp>0&&(e.hp-=sRand(E.def.dmg))<=0){e.hp=0;const M=this.mine;toast('A trebuchet is smashed!',M?'bad':'good');log(M?'The defenders\' mangonel smashes one of your trebuchets.':'The mangonel of '+this.t.name+' smashes one of their trebuchets.',M?'bad':'good','war')}return}
    const s=q.sec;if(!s||s.down)return;s.hp-=sRand(E.dmg);if(s.hp<=0)this.collapse(s);else this.dent(s)}
  // (a stretch struck and standing: a ring's shows it battered, battle/ringworks.js)
  dent(s){}
  // (a way in made (a gate down, a section fallen): the defenders' foot not yet fighting to hold it, standing at p inside it,
  // facing out, at their posts still till a foe comes on them (interior.js insideRoused); their lords and the rest roused;
  // their shooters on the walk as they were)
  holdGap(p){if(this.gar)return this.gar.gap(p);for(const g of Object.values(B.groups)){if(g.team===this.atk||g.player)continue;const m=grpUnits(g.id).filter(u=>u.hp>0);if(!m.length)continue;
    if((g.role==='inf'||g.role==='cav')&&!g.roused){g.standAt(p.x,p.y);g.face=g.currentFacing=p.face}else if(g.role!=='arc'&&g.role!=='mag')g.roused=true}}
  // (the harm a shot does to e: less behind one of the stormers' mantlets from the wall's side (SIEGE_FIGHT.mantlet), less on the wall-walk from one loosed below it (its merlons, SIEGE_WALL.cover); a man unseen in a tower's room, only by a shot through its slit, WALL_GARRISON.slit.hit)
  cover(e,by){if(e.slit&&e.residentHidden)return Math.random()<WALL_GARRISON.slit.hit?1:0;const T=B.terrain,M=SIEGE_FIGHT.mantlet;if(by&&e.team===this.atk)for(const m of this.mantlets||[]){if(!((by.x-e.x)*m.nx+(by.y-e.y)*m.ny<0))continue;const d=WallRules.out(m,e);if(d>=0&&d<=M.back*this.k&&WallRules.along(m,e)<=M.half*this.k)return M.cover}
    if(!T||!by)return 1;const s=this.secOn(e.x,e.y);
    if(!s||s.down||s.tower)return 1;return this.high(e.x,e.y)&&!this.high(by.x,by.y)&&!this.bare(s,by)?SIEGE_WALL.cover:1}
  // (stretch s's walk open to a shot from by: none here; a concentric castle's outer line from behind, battle/ringworks.js)
  bare(s,by){return false}
  // (the ram's pace at gate g: whole here; a concentric castle's in its lists, battle/ringworks.js)
  ramMul(g){return 1}
  // (of n men at the ram, those who count: every one; a crew's at a gate you defend, battle/ringworks.js)
  ramMen(n){return n}
  stalled(){return false}
  /* (a group on the walk (RingWorks), its men m to its posts still standing: each man whose place is one of them keeps it, then each post
     left to the man nearest it, in turn again past the last; none standing: false, it forms up as any) */
  layPosts(gr,m){const pts=gr.onWall.filter(p=>this.stand(p)),free=[],left=pts.slice();if(!pts.length){delete gr.onWall;return false}
    for(const u of m){const j=u.sx==null?-1:left.findIndex(p=>Math.abs(gr.ax+u.sx-p.x)<.5&&Math.abs(gr.ay+u.sy-p.y)<.5);if(j>=0)left.splice(j,1);else free.push(u)}
    for(let i=0;free.length;i++){const p=left.length?left.shift():pts[i%pts.length];let b=0;free.forEach((u,j)=>{if(Math.hypot(u.x-p.x,u.y-p.y)<Math.hypot(free[b].x-p.x,free[b].y-p.y))b=j});const u=free.splice(b,1)[0];u.sx=p.x-gr.ax;u.sy=p.y-gr.ay}
    return true}
  // (hurt where he stands: a stone, a fall; nobody's blow)
  hurt(u,amt){Actor.of(u).wound(amt,1,'blunt',null,true)}
  /* (a section's fall: its cells down (fall), its men falling; the ways and sight made again; every defender roused) */
  collapse(s){if(s.down)return;s.down=true;s.hp=0;const p=this.fall(s);if(this.aim===s)this.aim=null;
    this.reroute();if(B.sight&&B.sight.fogCast)B.sight.fogCast.clear();
    this.holdGap(p);sfxAt('breach',s.x,s.y);
    const what=s.tower?'A tower':'The wall',M=this.mine,c=M?'good':'bad';toast(what+' comes down!',c);log(what+' of '+this.t.name+' comes down under '+(M?'your':'their')+' engines.',c,'war');battleEvent('breach',{text:what+' is down',team:this.atk})}
  // a gate gives way (an open way's barricade): its cells open ground (unbar), the ways and sight made again; every defender roused
  breach(g=this.gates[0]){if(g.open)return;g.open=true;g.hp=0;const p=this.unbar(g),what=g.bar?'barricade':'gate';
    this.reroute();if(B.sight&&B.sight.fogCast)B.sight.fogCast.clear();
    this.holdGap(p);sfxAt('breach',g.x,g.y);
    const c=this.mine?'good':'bad';toast('The '+what+' gives way!',c);log('The '+what+' of '+this.t.name+' gives way under the ram.',c,'war');battleEvent('breach',{text:'The '+what+' is down',team:this.atk})}
}
WallRules.prototype.atk=0;
