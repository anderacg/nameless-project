'use strict';
/* ---------- your armies' fights, seen from above: the ring of an army's marker (ui/highcommand.js) as the fight gauge over your hero
   (ui/fightgauge.js, whose line, pointers and number it draws with; the owner, 2027-01-01: "if we are in the high commander mode how it
   should play out?", "But the battle may fight with multiple enemies right", "Yes, build it for my hero and all armies"). It reads,
   and changes, nothing of the rules.
   Before a fight the marker's edge fills, for the foe who will meet the army first; a pointer to each foe about it, bigger for a
   stronger one; with two or more, their number; redder when together they outmatch the army and the friends by it. In the fight it
   shows who is winning: your side's share of the strength in gold, each enemy side's in its own colour. An army of yours off the
   screen with a fight on it, or near: a small marker at the screen's edge, a tap on it shows the army.
   Whom it reckons with: the foes the army's own scouts see (ArmyOrders.sees), by what its own brain does with them (CompanionBrain,
   LordBrain): one it would only keep clear of is pointed at and fills nothing. ---------- */
// (every: ms of real time between two looks at an army; meet: px at which the two begin, an army's, a lord's with a lord, a lord's with
//  a threat to his land, a relief's with a siege's camp (brains.js, defence.js, armysiege.js); gap: between two shares of the ring, an angle; edge: the marker at the
//  screen's edge: from: how full its ring is at the least, r: its disc, pad: from the screen's sides (top, right, bottom, left, CSS px),
//  step: how it moves inwards off a panel, tip: its pointer)
const ARMY_THREAT={on:true,every:300,meet:{army:10,lord:20,land:12,relief:14},gap:.09,edge:{from:.5,r:11,pad:[26,26,40,26],step:12,tip:[7,5]}};
const THREAT_NONE={L:[],n:0,fill:0,heat:0,parts:null};
class ArmyThreat{
  static map=new WeakMap();
  /* army p's ring now: L its foes, nearest to a fight first, {o, fill, k: its pointer's size, c: its colour}, n how many, fill, heat,
     parts: in a fight, {own: your side's share, foes: [{v: its share, c}]}; v, h, s: fill, heat and your side's share as drawn, following */
  static of(p,now=performance.now()){if(p===P)return this.yours(now);let t=this.map.get(p);if(!t)this.map.set(p,t={at:-1e9,t:now,v:0,h:0,s:null,...THREAT_NONE});const X=ARMY_THREAT;if(!X.on)return Object.assign(t,THREAT_NONE,{v:0,h:0});
    if(now-t.at>=X.every||now<t.at){t.at=now;Object.assign(t,this.look(p))}
    const k=1-Math.exp(-FIGHT_GAUGE.ease*clamp((now-t.t)/1000,0,.1));t.t=now;t.v+=(t.fill-t.v)*k;t.h+=(t.heat-t.h)*k;if(!t.fill&&t.v<.02)t.v=0;
    t.s=t.parts?t.s==null?t.parts.own:t.s+(t.parts.own-t.s)*k:null;return t}
  // (yours, from afar: the gauge's own, stepped here since nothing is over your hero then)
  static yours(now){const F=FightGauge;if(!ARMY_THREAT.on||!FIGHT_GAUGE.on||P.stay||heroKept())return THREAT_NONE;F.step(now);return{...THREAT_NONE,v:F.v,h:F.h,n:F.n,L:[...F.pts].filter(([o])=>!o.last).map(([o,q])=>({o,k:q.k,c:q.c}))}}
  static look(p){
    const f=p.fight&&fightOf(p);if(f)return{...THREAT_NONE,parts:this.parts(p,f),n:fightOpponents(f,this.side(p,f)).length};
    if(p.inside||p.gone||p.dead||!p.troops.length)return THREAT_NONE;
    const L=p.mapKind==='lord'?this.lordFoes(p):this.foes(p);this.fights(p,L);if(!L.length)return THREAT_NONE;
    L.sort((a,b)=>b.fill-a.fill||a.d-b.d);const mine=this.might(p),sum=L.reduce((s,q)=>s+q.pw,0),fill=L[0].fill;for(const q of L)Object.assign(q,FightGauge.mark(q.pw,mine,q.fill));
    return{L,n:L.length,fill,heat:FightGauge.heat(fill,sum,mine),parts:null}}
  // (foe o of army p, if its scouts see it: how near their fight is, meet px apart; will: the two would fight)
  static add(L,p,o,meet,will){if(L.some(q=>q.o===o))return;const see=ARMY_RULES.see,d=Math.hypot(o.x-p.x,o.y-p.y);if(d>=see||!ArmyOrders.sees(p,o))return;
    L.push({o,d,pw:o.power(),fill:will&&!(p.cool>0)?clamp(1-(d-meet)/(see-meet),0,1):0})}
  // a companion's army: the one it was sent at, and those it turns on, no stronger than itself, by its order (CompanionBrain, ArmyOrders.minds)
  static foes(p){const L=[],O=ArmyOrders,M=ARMY_THREAT.meet,mine=p.power(),mark=O.markOf(p),by=p.order==='follow'||p.order==='return',near=o=>Math.hypot(o.x-p.x,o.y-p.y);
    if(p.order==='follow')return L;// (in your column: your own ring tells of its foes)
    const at=o=>{const d=near(o);if(d>=ARMY_RULES.see||o.fight)return;const sent=mark===uidOf(o),pw=o.power();this.add(L,p,o,M.army,sent?pw<=O.might(p,o)*ARMY_RULES.dare:!by&&pw<=mine&&O.minds(p,o,d))};
    for(const b of bandits)if(!b.gone)at(b);for(const o of W.patrols)if(!o.gone&&mark===o.uid)at(o);
    for(const l of W.lords)if(!l.dead&&!l.inside&&hostileTo(l.fac)){if(l.state==='relieve'&&ArmySiege.camped(p)&&l.tgt===p.aim.town&&!l.fight)this.add(L,p,l,M.relief,!(l.cool>0));else at(l)}
    this.beasts(p,L,mark);return L}
  // a lord who serves you: the lords at war with him, and the threat to his land he rides at
  static lordFoes(p){const L=[],M=ARMY_THREAT.meet;if(p.follow||p.with)return L;
    for(const l of W.lords)if(l!==p&&!l.dead&&!l.inside&&!l.fight&&atWar(p.fac,l.fac))this.add(L,p,l,M.lord,!(l.state==='siege'&&p.state==='siege'));
    if(p.defend){const o=partyBy(p.defend);if(o&&!o.fight)this.add(L,p,o,M.land,true)}
    this.beasts(p,L,null);return L}
  // (a beast that would fall on it, or that it was sent at)
  static beasts(p,L,mark){for(const m of W.monsters){if(m.fight||Math.hypot(m.x-p.x,m.y-p.y)>=ARMY_RULES.see||!fightsOnMap(m))continue;const o=asMonster(m);if(mark!=null&&mark===o.uid||beastDares(o,p))this.add(L,p,o,DEFEND.meet,!(m.cool>0))}}
  // (a fight close by that it would ride into: whom it would meet there, fights.js updateFights)
  static fights(p,L){const see=ARMY_RULES.see;for(const f of W.fights){const d=Math.hypot(f.x-p.x,f.y-p.y);if(d>=see||sideFor(f,p)<0)continue;
      const v=p.cool>0?0:clamp(1-(d-FIGHT.join)/(see-FIGHT.join),0,1);for(const o of fightParties(f))if(armyRelation(p,o)<0&&!L.some(q=>q.o===o)&&ArmyOrders.sees(p,o))L.push({o,d,pw:o.power(),fill:v})}}
  // (its strength, with the friends near enough to ride in)
  static might(p){let s=p.power();for(const q of [...cparties(),...W.lords,...W.patrols])if(q!==p&&!q.dead&&!q.gone&&!q.inside&&!q.fight&&Math.hypot(q.x-p.x,q.y-p.y)<FIGHT.join&&armyRelation(p,q)>0)s+=q.power();return s}

  // ---- in a fight
  static side(p,f){const u=uidOf(p);return f.sides.findIndex(s=>s.includes(u))}
  static parts(p,f){const me=this.side(p,f),foes=[];let own=0;f.sides.forEach((_,s)=>{const ps=sideParties(f,s),v=sidePower(f,s);if(!v)return;
      if(s===me)own+=v;else if(!f.multi||ps.some(o=>fightHostile(f,p,o)))foes.push({v,c:this.col(ps)});else if(ps.every(o=>armyRelation(p,o)>0))own+=v});
    const all=own+foes.reduce((n,q)=>n+q.v,0)||1;return{own:own/all,foes:foes.map(q=>({v:q.v/all,c:q.c}))}}
  // (a side's colour: its strongest party's realm's; a band's, a beast's: a foe's red)
  static col(ps){const o=ps.reduce((a,b)=>b.fightPower()>a.fightPower()?b:a);return FACS[o.faction]?.col||WUI_K.col.foe}

  // ---- drawn (g in CSS px)
  // the ring round (x, y): nothing about it, its edge in col alone
  static ring(g,x,y,r,w,t,col,now){const arc=(a,b,c)=>{g.strokeStyle=c;g.beginPath();g.arc(x,y,r,a,b);g.stroke()},T=-Math.PI/2,C=Math.PI*2;g.save();g.lineWidth=w;
    if(t.parts){const gap=ARMY_THREAT.gap,own=t.s,rest=1-t.parts.own||1,k=(1-own)/rest;g.lineCap='butt';let a=T;for(const [v,c] of [[own,HIGH_COMMAND.gold],...t.parts.foes.map(q=>[q.v*k,q.c])]){const b=a+v*C;if(b-a>gap)arc(a+gap/2,b-gap/2,c);a=b}}
    else if(t.v>0){g.globalAlpha=.35;arc(0,C,col);g.globalAlpha=t.v>=FIGHT_GAUGE.near&&!reducedMotion()&&!G.paused?.86+.14*Math.cos(now/150):1;arc(T,T+C*t.v,FightGauge.col(t.h))}
    else arc(0,C,col);g.restore()}
  // the pointers on its rim, r out, and the number of its foes
  static marks(g,p,x,y,r,t){const L=t.L.filter(q=>!q.o.gone&&!q.o.dead).slice(0,FIGHT_GAUGE.most).map(q=>({a:this.way(p,q.o),k:q.k,c:q.c}));FightGauge.tips(g,x,y,r,1,L);
    if(t.n>1){const s=FightGauge.count(t.n),w=s.width/dprOf(),a=FightGauge.spot(L);g.drawImage(s,x+Math.cos(a)*(r+1)-w/2,y+Math.sin(a)*(r+1)-w/2,w,w)}}
  // the way on the screen from a to b, points of the map: of a short step that way, as the 3D view is turned and tilted
  static way(a,b){const dx=b.x-a.x,dy=b.y-a.y,D=Math.hypot(dx,dy)||1,p=HighCommand.at(a.x,a.y),q=HighCommand.at(a.x+dx/D*TILE,a.y+dy/D*TILE);return Math.atan2(q.y-p.y,q.x-p.x)}

  // ---- at the screen's edge
  /* those of armies L with a fight on them or near that are off the screen W by H, {p, x, y, a: the way to it, edge}: on the line from
     the screen's middle to the army, moved inwards off the panels (clear) and off the markers M */
  static edges(L,W,H,M){const E=ARMY_THREAT.edge,out=[],I=frameInsets(),[t,r,b,l]=E.pad,x0=I.l+l,y0=I.t+t,x1=W-I.r-r,y1=H-I.b-b,c=MapCam.mid,o=HighCommand.at(c.x,c.y);if(x1<=x0||y1<=y0)return out;
    for(const p of L){if(p.inside)continue;const T=this.of(p);if(!T.parts&&T.v<E.from)continue;const a=this.way(c,p),q=HighCommand.at(p.x,p.y),dx=Math.cos(a),dy=Math.sin(a);
      // (behind the 3D view's eye a point falls anywhere on the screen: then the way to it tells)
      const off=q.x<0||q.y<0||q.x>W||q.y>H||(q.x-o.x)*dx+(q.y-o.y)*dy<0;if(!off)continue;
      const ox=clamp(o.x,x0,x1),oy=clamp(o.y,y0,y1);let s=Math.min(dx?((dx>0?x1:x0)-ox)/dx:1e9,dy?((dy>0?y1:y0)-oy)/dy:1e9),x,y,ok=false;
      for(;s>0;s-=E.step){x=ox+dx*s;y=oy+dy*s;if(this.clear(x,y)&&[...M,...out].every(m=>Math.hypot(m.x-x,m.y-y)>E.r*2+6)){ok=true;break}}
      if(ok)out.push({p,x,y,fx:x,fy:y,a,edge:true})}
    return out}
  // (nothing of the page's over the map there, nor the minimap; kept a look long, to 4 px: the page is not asked again each frame)
  static free=new Map();static freeAt=0;
  static clear(x,y){const now=performance.now(),k=(x>>2)+','+(y>>2);if(now-this.freeAt>ARMY_THREAT.every||now<this.freeAt){this.freeAt=now;this.free.clear()}let v=this.free.get(k);if(v==null)this.free.set(k,v=this.open(x,y));return v}
  static open(x,y){const r=cv.getBoundingClientRect(),R=ARMY_THREAT.edge.r+4;if(!MapCam.afar){const m=worldMiniRect(),k=VS/dprOf();if(Math.hypot(x-(m.x+m.w/2)*k,y-(m.y+m.h/2)*k)<m.w/2*k+R+8)return false}
    return [[0,0],[-R,-R],[R,-R],[-R,R],[R,R]].every(([i,j])=>{const e=document.elementFromPoint(r.left+x+i,r.top+y+j);return !e||e===cv||e.contains(cv)})}
  // a marker there: its flag in its ring, the way to it, its leader's name
  static edge(g,m,now){const E=ARMY_THREAT.edge,K=HIGH_COMMAND,t=this.of(m.p,now),b=bannerSprite(m.p.banner(),0),[x0,y0,x1,y1]=opaqueBox(b),bw=x1-x0+1,bh=y1-y0+1,h=E.r*1.15,w=h*bw/bh;
    g.beginPath();g.arc(m.x,m.y,E.r+2,0,Math.PI*2);g.fillStyle=K.ink;g.fill();g.beginPath();g.arc(m.x,m.y,E.r-1,0,Math.PI*2);g.fillStyle=K.face;g.fill();this.ring(g,m.x,m.y,E.r-1,2.5,t,K.gold,now);
    g.imageSmoothingEnabled=false;g.drawImage(b,x0,y0,bw,bh,m.x-w/2,m.y-h/2,w,h);g.save();g.translate(m.x,m.y);g.rotate(m.a);g.beginPath();g.moveTo(E.r+2+E.tip[0],0);g.lineTo(E.r+2,-E.tip[1]);g.lineTo(E.r+2,E.tip[1]);g.closePath();g.fillStyle=t.parts?K.fight:FightGauge.col(t.h);g.fill();g.restore();
    HighCommand.text(g,HighCommand.short(m.p),m.x,m.y+(Math.sin(m.a)>.4?-1:1)*(E.r+10),K.text)}
}
