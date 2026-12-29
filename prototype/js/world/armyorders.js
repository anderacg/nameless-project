'use strict';
/* ---------- your armies under orders (doc/COMMANDER_DESIGN.md step 1; the owner, 2026-12-28: "how about the gameplay like using high
   commander mode where you can control army in big picture etc.") ----------
   An army of yours is a companion's party (parties.js CompanionParty). Beside its older orders (follow, patrol, stay, return:
   companions.js cpOrder) it takes go, attack, hold, escort, besiege and defend (data/armyorders.js ARMY_ORDERS; the last two:
   world/armysiege.js): p.order and p.aim, {x, y, town (a holding's name), uid (whom), n (what they are called), at (when last seen),
   since (when it set out), slot, sd (days of its siege), storm (told to)}. It walks by the router's
   ways at its own pace, eats and fights by the rules it always had (brains.js CompanionBrain, which hands it each moment: step), and
   uses its head: it does not throw itself at what is too strong (ARMY_RULES.dare), stands off from it, and sends word.
   How an order gets there (give): at once while you see the army; else by bird, as fast as a letter's (dispatches.js hours): p.next,
   {k, aim, due}, till it comes (hear). Until then it does what it was doing.
   Its news is one plain line each: arrived, a foe met, won, lost (fights.js routParty), kept off, cannot go.
   Saved with the party; none of it in an older save, which reads as no aim and nothing on its way ---------- */
const ARMY_MIND=new WeakMap();// (each army's: off {o: the strong foe it stands off from, since}, x, y, t: where it last moved; never saved)
const ARMY_WAYS=new WeakMap();// (each army's way as last worked out: ArmyOrders.way)
class ArmyOrders{
  static all(){return cparties()}
  static mind(p){let m=ARMY_MIND.get(p);if(!m)ARMY_MIND.set(p,m={off:null,x:p.x,y:p.y,t:Clock.hours(),said:null});return m}
  // ---- words
  static name(p){return p===P?'Your band':COMPS[p.cid].short+'’s party'}
  // (a holding as you know it: its name, or 'a hamlet')
  static holding(t){if(Discovery.named(t))return Discovery.nameOf(t);const n=Discovery.nameOf(t).toLowerCase();return (/^[aeiou]/.test(n)?'an ':'a ')+n}
  // (where (x, y) is, by the nearest holding)
  static place(x,y){const h=Spatial.nearestHolding(x,y);if(!h)return 'in the wilds';return (Math.hypot(h.x-x,h.y-y)<4*TILE?'at ':'near ')+this.holding(h)}
  static spot(a){const t=a.town&&townBy(a.town);return t?this.holding(t):this.place(a.x,a.y).replace(/^at /,'')}
  // (as it speaks of it itself: a holding, or its place)
  static dest(a){return a.town&&townBy(a.town)?this.spot(a):'its place '+this.place(a.x,a.y)}
  // (what order rec, {k, aim, base, in, out: the holding it is in, or camps by}, is, in a few words)
  static says(rec){const a=rec.aim||{},t=rec.base&&townBy(rec.base),h=t?this.holding(t):'',s=a.town&&townBy(a.town);
    return {go:()=>'Going to '+this.spot(a).replace(/^near /,'a place near '),attack:()=>'Attacking '+(a.n||'a foe'),hold:()=>'Holding '+this.place(a.x,a.y),escort:()=>'Escorting '+(a.n||'a friend'),
      besiege:()=>a.sd==null?'Going to besiege '+this.spot(a):'Besieging '+this.spot(a)+', day '+a.sd+(s&&a.sd<ArmySiege.days(s)?' of '+ArmySiege.days(s):''),
      defend:()=>rec.in===a.town?'Defending '+this.spot(a):rec.out===a.town?'Defending '+this.spot(a)+', camped by its gate':'Going to defend '+this.spot(a),
      patrol:()=>'Patrolling the land of '+h,follow:()=>'Following you',stay:()=>(rec.in?'Staying in ':'Going to stay in ')+h,return:()=>'Coming back to your band'}[rec.k]?.()||''}
  static rec(p){return{k:p.order,aim:p.aim||(p.order==='hold'?{x:p.x,y:p.y}:null),base:p.base,in:p.inside,out:p.campOut}}
  // (its order as it stands, or the one on its way to it)
  static status(p){return p.fight?'Fighting '+this.place(p.x,p.y):p.next?ARMY_ORDERS[p.next.k].label+': order on its way':this.says(this.rec(p))}
  static news(p,m,cls){log(this.name(p)+' '+m,cls||'','war')}

  // ---- whom and where
  // (what o is to your armies: 'foe', 'friend', or null: none a party of the map you may send one to)
  static kindOf(o){if(!o||o===P||o.dead||o.gone||!['lord','band','patrol','caravan','monster'].includes(o.mapKind))return null;
    return o.mapKind==='monster'||o.mapKind==='band'||armyRelation(P,o)<0?'foe':'friend'}
  // (o in the sight of army p's own scouts)
  static sees(p,o){return !p.inside&&!o.inside&&!Waylay.hidden(o)&&Math.hypot(o.x-p.x,o.y-p.y)<ARMY_RULES.see*(hiddenAt(o.x,o.y)?.55:1)}
  // (o, whom it is after: in its sight, or yours; on its trail the woods do not hide it)
  static known(p,o){return !o.inside&&!Waylay.hidden(o)&&(Math.hypot(o.x-p.x,o.y-p.y)<ARMY_RULES.see||!P.stay&&spotted(o,vis()))}
  // where an order leads, {x, y, tw} for the router; null: nowhere (following, standing)
  static goalOf(p,rec){const a=rec.aim;
    if(rec.k==='return')return{x:P.x,y:P.y};if(rec.k==='stay'){const t=townBy(rec.base);return t&&gateGoal(t)}
    if(!a||rec.k==='hold'||!ARMY_ORDERS[rec.k]?.own)return null;
    if(rec.k==='besiege')return a.sd==null?{x:a.x,y:a.y,tw:townBy(a.town)||undefined}:null;if(rec.k==='defend'&&(rec.in||rec.out)===a.town&&a.town)return null;
    if(a.town){const t=townBy(a.town);if(t)return gateGoal(t,a.slot||0)}
    if(rec.k==='escort'){const o=partyBy(a.uid);if(o)return{x:o.x,y:o.y}}
    return{x:a.x,y:a.y}}
  static goal(p){return this.goalOf(p,this.rec(p))}
  // (how near a foe it can beat must be for it to turn on it: from its post or its ward, holding or escorting, its siege's camp, the
  // homes it defends, else from itself)
  static minds(p,o,dd){const K=ARMY_ORDERS[p.order],L=K?.leash;if(L==null)return true;if(ArmySiege.camped(p))return Math.hypot(o.x-p.aim.x,o.y-p.aim.y)<ARMY_SIEGE.post;
    if(p.order==='defend'&&p.aim){const t=townBy(p.aim.town);if(t&&ArmySiege.near(t,o))return true}if(p.order==='hold'||p.order==='escort'){const c=p.order==='escort'?this.goal(p):p.aim;return !c||Math.hypot(o.x-c.x,o.y-c.y)<L}return dd<L}

  // ---- giving an order
  // the aim for party o, for holding t, for point (x, y)
  static at(o){return{x:o.x,y:o.y,uid:uidOf(o),n:followName(o),at:Clock.hours()}}
  static atHold(t){return{x:t.x,y:t.y+12,town:t.name}}
  static atPoint(x,y){const s=Router.open(clamp(x,8,MW*TILE-8),clamp(y,8,MH*TILE-8),P);return{x:s.x,y:s.y}}
  // why army p cannot be given order k, aim a ('' it can)
  static why(p,k,a){
    if(k==='besiege'||k==='defend'){const t=townBy(a.town),w=ArmySiege[k==='besiege'?'foe':'yours'](t);if(!w)return !t?'It is gone.':k==='besiege'?t.name+' is no foe of yours.':t.name+' is not yours to defend.'}
    if(['go','besiege','defend'].includes(k)&&!(p.inside&&p.inside===a.town)&&!Router.reach(p,a.town?gateGoal(townBy(a.town)):a))return 'There is no way there by land.';
    if(k==='attack'||k==='escort'){const o=partyBy(a.uid);if(!o)return 'They are gone.';if(k==='attack'&&o.mapKind==='monster'&&!fightsOnMap(o))return 'That beast is yours to face, not theirs.'}
    if(k==='stay'&&!Spatial.nearestHolding(p.x,p.y,cpStayOk))return COMPS[p.cid].short+' finds no holding that will take them in.';
    return ''}
  static heard(p){return yourSight(vis()).sees(p.x,p.y)}
  static hours(p){return Dispatches.hours(ARMY_RULES.post,P,p)}
  // (order k with aim a to army p: true if it is given; at once in your sight, else a bird takes it)
  static give(p,k,a=null){const w=this.why(p,k,a);if(w){toast(w,'bad');return false}
    if(k===p.order&&!ARMY_ORDERS[k].own&&!p.next&&k!=='patrol')return true;
    if(k===p.order&&a?.town&&p.aim?.town===a.town&&!p.next&&!a.storm&&(k==='besiege'||k==='defend'))return true;// (at it already)
    if(this.heard(p)){p.next=null;this.take(p,k,a);return true}
    p.next={k,aim:a,due:Clock.hours()+this.hours(p)};return true}
  // (it has the order: companions.js cpOrder sets it)
  // (Storm, to one before the walls already: its siege goes on, world/armysiege.js)
  static take(p,k,a){if(k==='besiege'&&a.storm&&p.order===k&&p.aim?.town===a.town){p.aim.storm=true;const t=townBy(a.town);if(ArmySiege.ready(p))ArmySiege.storm(t);return}cpOrder(p.cid,k,a)}
  static hear(p){const n=p.next;if(!n||!(Clock.hours()>=n.due||this.heard(p)))return;p.next=null;
    const w=this.why(p,n.k,n.aim);if(w){this.news(p,'has your order but cannot carry it out: '+w.charAt(0).toLowerCase()+w.slice(1),'bad');return}
    toast('Your order reaches '+COMPS[p.cid].short+': '+ARMY_ORDERS[n.k].label.toLowerCase()+'.');this.take(p,n.k,n.aim)}
  // (the aim of an own kind as it sets out: when, its place before a gate beside the armies bound there already)
  static setOut(p,k,a){const m=this.mind(p);m.off=null;m.x=p.x;m.y=p.y;m.t=Clock.hours();p.aim=null;if(!ARMY_ORDERS[k].own)return;
    if(!a)a={x:p.x,y:p.y};p.aim={...a,since:Clock.hours()};
    if(a.town){const n=this.all().filter(q=>q!==p&&q.aim?.town===a.town).length;p.aim.slot=((n+1)>>1)*(n%2?1:-1)*ARMY_RULES.gate}
    const t=a.town&&townBy(a.town);if(t&&k==='defend')p.base=t.name;
    // (back to a siege it has not left yet: its days go on)
    if(t&&k==='besiege'){const on=a.sd!=null&&Math.hypot(p.x-a.x,p.y-a.y)<ARMY_SIEGE.camp;if(!on)Object.assign(p.aim,ArmySiege.camp(p,t,p.aim.slot),{sd:null})}}
  // (done or given up: it holds where it stands, a line of news)
  static stop(p,m,cls){p.order='hold';this.setOut(p,'hold');if(m)this.news(p,m,cls)}

  // ---- each moment (CompanionBrain), its foes looked to already: true, it has moved or stands. go(x, y, step): a step toward a point
  static step(p,sp,go){const f=ARMY_DO[p.order];if(!f)return false;if(!p.aim)this.setOut(p,p.order);f(p,p.aim,sp,go);return true}
  // (a foe too strong near it, dd px off: it keeps away and waits for it to pass, not back and forth at the edge of its fear; said once.
  //  True: it stands off, or runs)
  static standOff(p,strong,sp){if(!ARMY_ORDERS[p.order]?.own)return false;const m=this.mind(p),R=ARMY_RULES,A=WORLD_SCALE.ai,now=Clock.hours();
    if(strong&&strong[1]<A.compFlee&&m.off?.o!==strong[0]){m.off={o:strong[0],since:now};const u=uidOf(strong[0]);if(m.said!==u){m.said=u;this.news(p,'keeps off '+followName(strong[0])+', too strong for it, '+this.place(p.x,p.y)+'.','bad')}}
    const o=m.off?.o;if(!o)return false;const dd=Math.hypot(o.x-p.x,o.y-p.y);
    if(o.dead||o.gone||o.inside||dd>A.compFoes*R.clear||o.power()<=p.power()*R.dare){m.off=null;m.t=now;return false}
    if(dd<A.compFlee){Router.flee(p,o,sp);return true}
    if(p.order!=='hold'&&now-m.off.since>R.wait)this.stop(p,'cannot get past '+followName(o)+'. It holds '+this.place(p.x,p.y)+'.','bad');return true}
  // (it has not got a step further in a while: its way is barred)
  static stuck(p){const m=this.mind(p),now=Clock.hours();if(Math.hypot(p.x-m.x,p.y-m.y)>2){m.x=p.x;m.y=p.y;m.t=now}return now-m.t>ARMY_RULES.stuck}
  static march(p,g,sp){if(Router.travel(p,g,sp)&&!this.stuck(p))return true;this.stop(p,'cannot get to '+this.dest(p.aim)+'. It holds '+this.place(p.x,p.y)+'.','bad');return false}
  // (it meets foe o: the fight, told by a line if you are too far to see it)
  static far(p){return Math.hypot(p.x-P.x,p.y-P.y)>=vis()*1.5}
  static engage(p,o){if(!startFight([p],[o]))return;p.cool=3;if(this.far(p))this.news(p,'fights '+followName(o)+' '+this.place(p.x,p.y)+'.')}
  static fought(won,lost){for(const p of won){if(p.mapKind!=='cparty')continue;const mark=p.order==='attack'&&p.aim&&lost.find(o=>o.uid===p.aim.uid);
    if(this.far(p)&&lost.length)this.news(p,'beats '+lost.map(o=>followName(o)).join(' and ')+' '+this.place(p.x,p.y)+'. '+p.troops.length+' soldiers left.','good');if(mark)this.stop(p)}}

  // ---- the way ahead and the time it takes
  // (its pace on open ground, as CompanionBrain walks it: the ways' own ground is in their days, router.js)
  static pace(p){return MAP_BASE*paceRatio(listSpeeds(p.troops))*sizeMul(p.troops.length)*.9}
  /* the way of army p by order rec: {pts [[x, y], ...] from where it stands, h hours left}; null: it goes nowhere, or there is no way.
     Worked out once a goal (a goal that moves: when it is three tiles off the last, a second and a half apart at least), then cut
     behind the army as it walks; its hours by the share left */
  static way(p,rec=p.next||this.rec(p)){const g=this.goalOf(p,rec);if(!g||p.inside&&rec.k==='stay')return null;let w=ARMY_WAYS.get(p);const t=performance.now(),off=w?Math.hypot(g.x-w.gx,g.y-w.gy):0;
    if(!w||w.k!==rec.k||w.v!==WAYV&&t-w.t>1500||off>(rec.aim?.uid||rec.k==='return'?3*TILE:1)&&t-w.t>(rec.aim?.uid||rec.k==='return'?1500:0)||w.pts&&!this.along(w,p)&&t-w.t>1500){
      const pts=Router.plan(p,g),d=pts?Router.days(p,g.tw||g,this.pace(p)):Infinity;w={k:rec.k,v:WAYV,gx:g.x,gy:g.y,pts,i:0,t,days:d,len:0};
      if(pts)for(let i=1;i<pts.length;i++)w.len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);ARMY_WAYS.set(p,w);this.along(w,p)}
    if(!w.pts||!isFinite(w.days))return null;const out=[[p.x,p.y],...w.pts.slice(w.i+1)];let l=0;for(let i=1;i<out.length;i++)l+=Math.hypot(out[i][0]-out[i-1][0],out[i][1]-out[i-1][1]);
    return{pts:out,h:w.days*24*Math.min(1,l/Math.max(1,w.len))}}
  // (where along way w army p stands: the leg nearest it from the last on; false: off it)
  static along(w,p){let b=Infinity,j=w.i;for(let i=w.i;i<w.pts.length-1;i++){const [x0,y0]=w.pts[i],[x1,y1]=w.pts[i+1],d=segDist(p,{x:x0,y:y0},{x:x1,y:y1});if(d<b-.01){b=d;j=i}}w.i=j;return b<4*TILE||w.pts.length<2}
  // (the hours till army p is there: the bird's too with an order on its way; null: it goes nowhere)
  static eta(p){const n=p.next,w=this.way(p),r=n?Math.max(0,n.due-Clock.hours()):0;return w?r+w.h:n?r:null}
  static long(h){return h<1.5?'about 1 h':h<36?'about '+Math.round(h)+' h':'about '+Math.round(h/24)+' days'}
  static men(p){return p.fighters+(p.fighters===1?' man':' men')}
}
// how each kind is carried out: army p, its aim a, its step sp, go(x, y, step)
const ARMY_DO={
  go(p,a,sp){const O=ArmyOrders,g=O.goal(p);if(Math.hypot(g.x-p.x,g.y-p.y)<=ARMY_RULES.at)return O.stop(p,'has reached '+O.dest(a)+' and holds there.','good');O.march(p,g,sp)},
  // (its post, back to it after a fight)
  hold(p,a,sp,go){if(Math.hypot(a.x-p.x,a.y-p.y)>6)go(a.x,a.y,sp)},
  // (after its foe while there is word of it, to where it was last seen; not one too strong for it, nor for ever)
  attack(p,a,sp){const O=ArmyOrders,R=ARMY_RULES,o=partyBy(a.uid),now=Clock.hours(),n=a.n;
    if(!o||o.dead||o.gone)return O.stop(p,'finds '+n+' gone. It holds '+O.place(p.x,p.y)+'.');
    if(armyRelation(p,o)>=0)return O.stop(p,'leaves '+n+' be: no foe of yours now. It holds '+O.place(p.x,p.y)+'.');
    const dd=Math.hypot(o.x-p.x,o.y-p.y),seen=O.known(p,o);if(seen){a.x=o.x;a.y=o.y;a.at=now}
    if(seen&&dd<WORLD_SCALE.ai.compFoes&&o.power()>p.power()*R.dare){O.mind(p).said=uidOf(o);return O.stop(p,'holds off '+n+': too strong for it ('+o.fighters+' against '+p.fighters+'), '+O.place(p.x,p.y)+'.','bad')}
    if(seen&&dd<R.at){if(p.cool<=0)O.engage(p,o);return}
    if(!seen&&(Math.hypot(a.x-p.x,a.y-p.y)<=R.at||now-a.at>R.word))return O.stop(p,'has lost '+n+' '+O.place(p.x,p.y)+' and holds there.','bad');
    if(now-a.since>R.chase)return O.stop(p,'cannot catch '+n+'. It holds '+O.place(p.x,p.y)+'.','bad');
    O.march(p,{x:a.x,y:a.y},sp)},
  // (by a friend, a few steps off, standing when it stands)
  escort(p,a,sp){const O=ArmyOrders,o=partyBy(a.uid);
    if(!o||o.dead||o.gone)return O.stop(p,'is done escorting '+a.n+'. It holds '+O.place(p.x,p.y)+'.');
    if(armyRelation(p,o)<0)return O.stop(p,'leaves '+a.n+': a foe of yours now. It holds '+O.place(p.x,p.y)+'.','bad');
    a.x=o.x;a.y=o.y;const dd=Math.hypot(o.x-p.x,o.y-p.y),by=ARMY_RULES.by;if(dd>by+2)O.march(p,{x:o.x,y:o.y},Math.min(sp,dd-by));else O.mind(p).t=Clock.hours()}
};
worldOn('fight:ended',({won,lost})=>ArmyOrders.fought(won||[],lost||[]));
