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
   nearest place you last saw one, until you find it empty or a day is gone (never to one the fog hides from you). Several foes
   ("But the battle may fight with multiple enemies right"): it fills for the one who will reach you first, points to each aware of
   you or near, bigger for a stronger one, says how many, and reddens sooner when together they outmatch you and the friends by
   you. Your armies' markers, seen from above, are drawn with the same line, pointers and number (ui/armythreat.js). The armies
   forming up before a siege draw a line under the Start button the same way (battlehud.js). ---------- */
// (from: px of ground between you at which it begins to fill; every: ms of real time between looks; ease: how fast it follows, a s;
//  size: the ring, line: its stroke, gap: over the eye or your hero's head, in css px; steps: how finely it fills; near: from here
//  on it throbs; col: the line, from begun to full; tip: the pointer, its length and half its width; faint: the ring with no foe near or aware of you; keep: hours you
//  remember where you saw a foe; most: pointers at once; grow: a pointer's size, of the weakest foe's and the strongest's; hot: how many times
//  faster it reddens at most, for foes stronger than you; count: the number's disc, across)
const FIGHT_GAUGE={on:true,from:72,every:100,ease:12,size:26,line:2,gap:7,steps:48,near:.75,tip:[5,3.5],faint:.6,keep:24,most:5,grow:[.8,1.6],hot:2,count:13,col:[[240,214,150],[232,72,54]]};
class FightGauge{
  static v=0;static to=0;static at=0;static t=0;static who=null;static a=0;static b=0;static warn=false;static h=0;static heatTo=0;static n=0;static pts=new Map();static known=new Map();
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
  static nearest(){return this.all()[0]||null}
  // the foes, the nearest to a fight with you first, then those that have an eye on you or are near, then the others in sight, nearest
  // first; none: where you last saw one: {o, fill, warn: an eye on you, or near}
  static all(){
    if(B||heroKept()||P.stay||P.inside||G.dead||G.mode!=='world')return [];const L=[],V=vis(),near=(o,fill,warn)=>L.push({o,fill,warn,D:Math.hypot(P.x-o.x,P.y-o.y)}),by=(a,b)=>b.fill+(b.warn?.001:0)-a.fill-(a.warn?.001:0)||a.D-b.D;
    for(const d of travelDetectionState().rows)if(d.danger||d.o.mapKind==='monster'){const q=d.o;if(!q.inView(V))continue;if(this.foe(q,d))this.known.set(q,{x:q.x,y:q.y,t:Clock.hours(),last:true});
      const c=this.close(this.gap(q)),e=d.exposure,w=e>0||c>0;
      if(this.fights(q,d.sees))near(q,Math.max((e+c)/2,G.chase===q?c:0),w);else if(this.foe(q,d)||w&&d.danger&&q.mapKind==='monster')near(q,0,w)}
    const R=WORLD_BATTLE.interaction+marchInteractRadius(P);// (guards come at you: wallwatch.js)
    for(const W of [WallWatch.of,TownWatch.of])for(const w of W.values())if(w.foe&&GuardTalk.roused(w.t)&&w.foe.L.length){const m=w.foe.L.reduce((a,b)=>Math.hypot(P.x-b.x,P.y-b.y)<Math.hypot(P.x-a.x,P.y-a.y)?b:a);// (the nearest of them for them all)
      near(m,w.foe.dare&&!w.foe.yield?(1+this.close(Math.hypot(P.x-m.x,P.y-m.y)-R))/2:0,true)}
    if(L.length)return L.sort(by);const o=this.recall();return o?[{o,fill:0,warn:false}]:L}
  // ---- how strong they are: o's strength; yours, with the friends who would fight beside you (engage.js); a pointer's size and colour for
  // a foe of strength pw against mine; the line's red, at fill, for foes of strength sum together
  static pow(o){return o.mapKind==='monster'?monPower(o):o.power?.()||0}
  static mine(){let s=partyPower();for(const q of [...cparties(),...W.lords])if(!q.dead&&!q.inside&&!q.fight&&(Host.joins(q)||nearYou(q)<REINF.r&&armyRelation(P,q)>0))s+=q.power();return s}
  static mark(pw,mine,fill){const [a,b]=FIGHT_GAUGE.grow,q=pw/Math.max(1,mine);return{k:clamp(a+(1-a)*q,a,b),c:this.col(clamp(q-.5,fill,1))}}
  static heat(fill,sum,mine){return clamp(fill*clamp(sum/Math.max(1,mine),1,FIGHT_GAUGE.hot),0,1)}
  // (looked at every FIGHT_GAUGE.every ms, the bar following on each frame)
  static step(now){const X=FIGHT_GAUGE;if(now-this.at>=X.every||now<this.at){this.at=now;const L=this.all(),n=L[0],near=L.filter(q=>q.warn),mine=L.length?this.mine():0;this.who=n?n.o:null;this.to=n?n.fill:0;this.warn=!!n&&n.warn;
      this.n=near.length;this.heatTo=this.heat(this.to,near.reduce((s,q)=>s+this.pow(q.o),0),mine);this.point(this.warn?near.slice(0,X.most):L.slice(0,1),mine)}
    const dt=clamp((now-this.t)/1000,0,.1);this.t=now;this.v+=(this.to-this.v)*(1-Math.exp(-X.ease*dt));if(!this.to&&this.v<.02)this.v=0;
    // (shown, and turned to him by the short way round; come up afresh: at once)
    const k=1-Math.exp(-X.ease*dt);this.h+=(this.heatTo-this.h)*k;for(const [o,q] of this.pts){const to=this.bearing(o),d=to-q.a;q.a=q.at?q.a+Math.atan2(Math.sin(d),Math.cos(d))*k:to;q.at=true}
    this.a+=((this.who?1:0)-this.a)*k;this.b+=((this.warn?1:0)-this.b)*k;if(!this.who&&this.a<.02)this.a=0;return this.v}
  // (whom it points to, those of L, each pointer turning on from where it was: o: {a: its angle, k, c, hollow})
  static point(L,mine){const old=this.pts;this.pts=new Map(L.map(q=>[q.o,{...old.get(q.o)||{a:0},...this.mark(q.o.last?0:this.pow(q.o),mine,q.fill),...(q.o.last?{k:1}:{}),hollow:!!q.o.last}]))}
  // the way from you to o on the screen, an angle: of a short step towards him, as the 3D view is turned and tilted (world3d.js scr)
  static bearing(o){const dx=o.x-P.x,dy=o.y-P.y,D=Math.hypot(dx,dy)||1;if(!wuiTurned())return Math.atan2(dy,dx);
    const y=liftY(P.x,P.y),a=World3D.scr(P.x,y),b=World3D.scr(P.x+dx/D*TILE,y+dy/D*TILE);return a&&b?Math.atan2(b.y-a.y,b.x-a.x):Math.atan2(dy,dx)}
  static col(v,a=1){const [p,q]=FIGHT_GAUGE.col;return 'rgba('+p.map((c,i)=>Math.round(c+(q[i]-c)*v)).join(',')+','+a+')'}
  // the ring at fill v: a soft dark disc, its faint track, the line closing round it from the top, and the swords, two strokes and
  // their guards, in the same colour
  // (h: how red, as full as it is or more)
  static pic(v,h=v){const X=FIGHT_GAUGE,d=dprOf(),n=Math.round(v*X.steps),f=Math.max(n/X.steps,Math.round(h*12)/12*(h>v+.04)),D=X.size*d;
    return devPic('fight:'+n+':'+Math.round(f*X.steps),D,D,(g,W)=>{const c=W/2,l=X.line*d,r=c-l,s=r*.44,col=this.col(f);g.lineCap='round';
      const arc=(w,k,a)=>{g.lineWidth=w;g.strokeStyle=k;g.beginPath();g.arc(c,c,r,-Math.PI/2,-Math.PI/2+Math.PI*2*a);g.stroke()};
      g.fillStyle='rgba(18,14,18,.55)';g.beginPath();g.arc(c,c,r,0,Math.PI*2);g.fill();arc(l*.5,'rgba(255,244,220,.25)',1);if(n)arc(l,col,f);
      g.strokeStyle=col;g.lineWidth=l*.8;g.beginPath();for(const k of [1,-1]){g.moveTo(c-k*s,c+s);g.lineTo(c+k*s,c-s);g.moveTo(c-k*s*.95,c+s*.25);g.lineTo(c-k*s*.25,c+s*.95)}g.stroke()})}
  // the pointers on the rim: middle (x, y), r: the ring's, u: a css px, L: [{a, k, c, hollow}]
  static tips(g,x,y,r,u,L){for(const t of L){const [l,w]=FIGHT_GAUGE.tip.map(n=>n*t.k);g.save();g.translate(x,y);g.rotate(t.a);g.fillStyle=t.c;g.beginPath();g.moveTo(r+(l+.5)*u,0);g.lineTo(r+.5*u,-w*u);g.lineTo(r+.5*u,w*u);g.closePath();
    if(t.hollow){g.strokeStyle=t.c;g.lineWidth=u;g.stroke()}else{g.lineJoin='round';g.lineWidth=1.5*u;g.strokeStyle='rgba(18,14,18,.7)';g.stroke();g.fill()}g.restore()}}
  // (where the number stands on the rim: the first of four corners, its foot's right first, that no pointer of L is at; an angle)
  static spot(L){const A=[1,3,-1,-3].map(n=>n*Math.PI/4);return A.find(a=>L.every(t=>Math.cos(t.a-a)<.8))??A[0]}
  // (how many foes: a small disc with the number)
  static count(n){const d=dprOf(),D=FIGHT_GAUGE.count*d;return devPic('foes:'+Math.min(n,10),D,D,(g,W)=>{g.fillStyle='#1a120b';g.beginPath();g.arc(W/2,W/2,W/2,0,Math.PI*2);g.fill();g.fillStyle='#fff3d2';g.font='700 '+W*.72+'px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n>9?'9+':n,W/2,W*.54,W*.9)})}
  // over your hero: over the eye watching you, or in its place while you cannot read it (render.js heroTagAt, detectSkill)
  static draw(cam,now=performance.now()){
    if(!FIGHT_GAUGE.on||B||P.stay||heroKept()){this.v=this.to=this.a=this.b=this.h=this.n=0;this.pts.clear();this.warn=false;this.who=null;return null}const v=this.step(now);if(this.a<=0)return null;
    const X=FIGHT_GAUGE,e=heroTagAt(cam),s=this.pic(v,this.h),w=s.width/VS,h=s.height/VS,x=(e.x+e.right)/2-w/2,y=(detectSkill().seen?e.y:e.bottom)-h-X.gap*e.k;
    ctx.save();ctx.globalAlpha*=this.a*(X.faint+(1-X.faint)*this.b);if(v>=X.near&&!reducedMotion()&&!G.paused)ctx.globalAlpha*=.86+.14*Math.cos(now/150);layAt(e.fx,e.fy,()=>{putDev(s,x,y);this.tips(ctx,x+w/2,y+h/2,w/2,w/X.size,this.pts.values());if(this.n>1){const c=this.count(this.n),q=c.width/VS,a=this.spot([...this.pts.values()]);putDev(c,x+w/2+Math.cos(a)*w*.52-q/2,y+h/2+Math.sin(a)*h*.52-q/2)}});ctx.restore();return{x,y,w,h,v}}
}
onWorld(()=>FightGauge.known.clear());
