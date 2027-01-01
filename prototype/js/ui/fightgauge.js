'use strict';
/* ---------- the fight gauge: how near a fight is, a thin ring that closes round two crossed swords over your hero on the map (the
   owner, 2027-01-01: "Make battle fill up gauge to indicate whether the battle about to begin"; "Make it more stylish and
   minimalist"). It reads, and changes, nothing of the rules. A foe who would fight you (band, lord, patrol, beast) falls on you
   once it has noticed you and has reached you: each fills half the ring, how far it has noticed you (worldobject.js
   TravelAwareness) and how near it is (march.js worldBattleReach), so it is full only as the fight begins, emptying as you draw
   away or it loses you. It stands out as soon as an enemy has an eye on you or is near ("The battle should display when detected
   or near hostile enemy"), also one that would not attack (too weak, or in the grace after a fight): then it does not fill. The
   foe you chase: how near, at the least. Only for those you can see: men lying in wait give nothing away. On its rim a pointer
   towards that foe; with none near or aware of you, the ring stands faint and points to the nearest enemy army in sight, those who
   would run from you too ("Can you also point to where is your nearest army to fight with?"); with none in sight, hollow, to the
   nearest place you last saw one, until you find it empty or a day is gone (never to one the fog hides from you). The armies
   forming up before a siege draw a line under the Start button the same way (battlehud.js). ---------- */
// (from: px of ground between you at which it begins to fill; every: ms of real time between looks; ease: how fast it follows, a s;
//  size: the ring, line: its stroke, gap: over the eye or your hero's head, in css px; steps: how finely it fills; near: from here
//  on it throbs; col: the line, from begun to full; tip: the pointer, its length and half its width; faint: the ring with no foe near or aware of you; keep: hours you
//  remember where you saw a foe)
const FIGHT_GAUGE={on:true,from:72,every:100,ease:12,size:26,line:2,gap:7,steps:48,near:.75,tip:[5,3.5],faint:.6,keep:24,col:[[240,214,150],[232,72,54]]};
class FightGauge{
  static v=0;static to=0;static at=0;static t=0;static who=null;static a=0;static b=0;static warn=false;static turn=0;static known=new Map();
  // whether meeting o is a fight: what its own brain asks (brains.js, monsters.js); a foe you chase, always; a
  // band shy of the holding you are by turns back (sees: it has noticed you, and weighs what it saw of you; not yet: your whole band)
  static fights(o,sees){const by=sees?o:null;if(G.encCool>0||o.cool>0||Talk.of(o)||o.fight)return false;if(G.chase===o)return true;const k=o.mapKind;
    if(k==='band')return !o.brain.shy(o);if(k==='lord')return stance(o.power(),by)==='attack';if(k==='patrol')return hostileTo(o.fac)&&stance(o.power(),by)!=='afraid';
    if(k!=='monster')return false;const M=MONSTERS[o.id],s=M.mythic?'attack':stance(monPower(o),by);return M.aggro?s==='attack':s!=='afraid'}
  // an enemy army you could fight, whether or not it would fight you; none that has just let you go (d: its row of travelDetectionState)
  static foe(o,d){return d.danger&&(o.mapKind==='band'||o.mapKind==='lord'||o.mapKind==='patrol')&&!o.fight&&!Talk.of(o)&&!(o.mapKind==='band'&&SiteLife.sparesBy(o))}
  // the ground left before you and o meet, px
  static gap(o){const p=TravelAwareness.target(o)||P;return Math.hypot(p.x-o.x,p.y-o.y)-worldBattleReach(o)}
  // how near that ground is to none, 0 to 1
  static close(gap){return clamp(1-gap/FIGHT_GAUGE.from,0,1)}
  // the nearest place you last saw a foe now out of sight, {x, y, t, last}: forgotten when it is empty as you see it, old, settled or he is beaten
  static recall(){let m=null,far=Infinity;for(const [o,k] of this.known){if(o.gone||o.dead||!(o.mapKind==='band'?bandits:o.mapKind==='lord'?W.lords:W.patrols).includes(o)||inSight(k.x,k.y)||Clock.hoursSince(k.t)>FIGHT_GAUGE.keep||o.mapKind!=='band'&&!hostileTo(o.fac)){this.known.delete(o);continue}
      const D=Math.hypot(P.x-k.x,P.y-k.y);if(D<far){m=k;far=D}}return m}
  // the nearest to a fight with you, else a foe that has an eye on you or is near, else the nearest in sight, else where you last
  // saw one: {o, fill, warn: an eye on you, or near}; null: none
  static nearest(){
    if(B||P.stay||P.inside||G.dead||G.mode!=='world')return null;let o=null,fill=0,warn=false,top=-1,far=Infinity;const V=vis(),near=(q,f,w)=>{const D=Math.hypot(P.x-q.x,P.y-q.y),r=f+(w?.001:0);if(r>top||r===top&&D<far){o=q;fill=f;warn=w;top=r;far=D}};
    for(const d of travelDetectionState().rows)if(d.danger||d.o.mapKind==='monster'){const q=d.o;if(!q.inView(V))continue;if(this.foe(q,d))this.known.set(q,{x:q.x,y:q.y,t:Clock.hours(),last:true});
      const c=this.close(this.gap(q)),e=d.exposure,w=e>0||c>0;
      if(this.fights(q,d.sees))near(q,Math.max((e+c)/2,G.chase===q?c:0),w);else if(this.foe(q,d)||w&&d.danger&&q.mapKind==='monster')near(q,0,w)}
    const R=WORLD_BATTLE.interaction+marchInteractRadius(P);// (guards come at you: wallwatch.js)
    for(const W of [WallWatch.of,TownWatch.of])for(const w of W.values())if(w.foe&&GuardTalk.roused(w.t))for(const m of w.foe.L)near(m,w.foe.dare&&!w.foe.yield?(1+this.close(Math.hypot(P.x-m.x,P.y-m.y)-R))/2:0,true);
    if(!o)o=this.recall();return o&&{o,fill,warn}}
  // (looked at every FIGHT_GAUGE.every ms, the bar following on each frame)
  static step(now){const X=FIGHT_GAUGE;if(now-this.at>=X.every||now<this.at){this.at=now;const n=this.nearest();this.who=n&&n.o;this.to=n?n.fill:0;this.warn=!!n&&n.warn}
    const dt=clamp((now-this.t)/1000,0,.1);this.t=now;this.v+=(this.to-this.v)*(1-Math.exp(-X.ease*dt));if(!this.to&&this.v<.02)this.v=0;
    // (shown, and turned to him by the short way round; come up afresh: at once)
    const k=1-Math.exp(-X.ease*dt);if(this.who){const to=this.bearing(this.who),d=to-this.turn;this.turn=this.a?this.turn+Math.atan2(Math.sin(d),Math.cos(d))*k:to}
    this.a+=((this.who?1:0)-this.a)*k;this.b+=((this.warn?1:0)-this.b)*k;if(!this.who&&this.a<.02)this.a=0;return this.v}
  // the way from you to o on the screen, an angle: of a short step towards him, as the 3D view is turned and tilted (world3d.js scr)
  static bearing(o){const dx=o.x-P.x,dy=o.y-P.y,D=Math.hypot(dx,dy)||1;if(!wuiTurned())return Math.atan2(dy,dx);
    const y=liftY(P.x,P.y),a=World3D.scr(P.x,y),b=World3D.scr(P.x+dx/D*TILE,y+dy/D*TILE);return a&&b?Math.atan2(b.y-a.y,b.x-a.x):Math.atan2(dy,dx)}
  static col(v,a=1){const [p,q]=FIGHT_GAUGE.col;return 'rgba('+p.map((c,i)=>Math.round(c+(q[i]-c)*v)).join(',')+','+a+')'}
  // the ring at fill v: a soft dark disc, its faint track, the line closing round it from the top, and the swords, two strokes and
  // their guards, in the same colour
  static pic(v){const X=FIGHT_GAUGE,d=dprOf(),n=Math.round(v*X.steps),f=n/X.steps,D=X.size*d;
    return devPic('fight:'+n,D,D,(g,W)=>{const c=W/2,l=X.line*d,r=c-l,s=r*.44,col=this.col(f);g.lineCap='round';
      const arc=(w,k,a)=>{g.lineWidth=w;g.strokeStyle=k;g.beginPath();g.arc(c,c,r,-Math.PI/2,-Math.PI/2+Math.PI*2*a);g.stroke()};
      g.fillStyle='rgba(18,14,18,.55)';g.beginPath();g.arc(c,c,r,0,Math.PI*2);g.fill();arc(l*.5,'rgba(255,244,220,.25)',1);if(n)arc(l,col,f);
      g.strokeStyle=col;g.lineWidth=l*.8;g.beginPath();for(const k of [1,-1]){g.moveTo(c-k*s,c+s);g.lineTo(c+k*s,c-s);g.moveTo(c-k*s*.95,c+s*.25);g.lineTo(c-k*s*.25,c+s*.95)}g.stroke()})}
  // the pointer on the rim: middle (x, y), r: the ring's, u: a css px
  static tip(x,y,r,u,v){const [l,w]=FIGHT_GAUGE.tip;ctx.save();ctx.translate(x,y);ctx.rotate(this.turn);ctx.fillStyle=this.col(v);ctx.beginPath();ctx.moveTo(r+(l+.5)*u,0);ctx.lineTo(r+.5*u,-w*u);ctx.lineTo(r+.5*u,w*u);ctx.closePath();
    if(this.who?.last){ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=u;ctx.stroke()}else ctx.fill();ctx.restore()}
  // over your hero: over the eye watching you, or in its place while you cannot read it (render.js heroTagAt, detectSkill)
  static draw(cam,now=performance.now()){
    if(!FIGHT_GAUGE.on||B||P.stay){this.v=this.to=this.a=this.b=0;this.warn=false;this.who=null;return null}const v=this.step(now);if(this.a<=0)return null;
    const X=FIGHT_GAUGE,e=heroTagAt(cam),s=this.pic(v),w=s.width/VS,h=s.height/VS,x=(e.x+e.right)/2-w/2,y=(detectSkill().seen?e.y:e.bottom)-h-X.gap*e.k;
    ctx.save();ctx.globalAlpha*=this.a*(X.faint+(1-X.faint)*this.b);if(v>=X.near&&!reducedMotion()&&!G.paused)ctx.globalAlpha*=.86+.14*Math.cos(now/150);layAt(e.fx,e.fy,()=>{putDev(s,x,y);this.tip(x+w/2,y+h/2,w/2,w/X.size,v)});ctx.restore();return{x,y,w,h,v}}
}
onWorld(()=>FightGauge.known.clear());
