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
const ARMY_MIND=new WeakMap();// (each army's: off {o: the strong foe it stands off from, since}, x, y, t: where it last moved, wait {u: the foe it waits by for the others sent at it, since, over}; never saved)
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
  static spot(a){if(UnknownLand.hides(a))return 'unknown land';const t=a.town&&townBy(a.town);return t?this.holding(t):this.place(a.x,a.y).replace(/^at /,'')}
  // (as it speaks of it itself: a holding, or its place)
  static dest(a){return a.town&&townBy(a.town)?this.spot(a):(a.mark?'the place you marked, ':'its place ')+this.place(a.x,a.y)}
  // (what order rec, {k, aim, base, in, out: the holding it is in, or camps by}, is, in a few words)
  static says(rec){const a=rec.aim||{},t=rec.base&&townBy(rec.base),h=t?this.holding(t):'',s=a.town&&townBy(a.town);
    return {go:()=>'Going to '+this.spot(a).replace(/^near /,'a place near '),attack:()=>'Attacking '+(a.n||'a foe'),hold:()=>'Holding '+this.place(a.x,a.y),escort:()=>'Escorting '+(a.n||'a friend'),
      besiege:()=>a.sd==null?'Going to besiege '+this.spot(a):'Besieging '+this.spot(a)+', day '+a.sd+(s&&a.sd<ArmySiege.days(s)?' of '+ArmySiege.days(s):'')+SupplyLines.tail(a),
      defend:()=>rec.in===a.town?'Defending '+this.spot(a):rec.out===a.town?'Defending '+this.spot(a)+', camped by its gate':'Going to defend '+this.spot(a),
      patrol:()=>'Patrolling the land of '+h,follow:()=>'Following you',stay:()=>(rec.in?'Staying in ':'Going to stay in ')+h,return:()=>'Coming back to your band'}[rec.k]?.()||''}
  static rec(p){return{k:p.order,aim:p.aim||(p.order==='hold'?{x:p.x,y:p.y}:null),base:p.base,in:p.inside,out:p.campOut}}
  // (its order as it stands, or the one on its way to it)
  static status(p){return p.fight?'Fighting '+this.place(p.x,p.y):p.next?ARMY_ORDERS[p.next.k].label+': order on its way':this.says(this.rec(p))+this.withWhom(p)}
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
    if(this.heard(p)){p.next=null;this.take(p,k,a)}else p.next={k,aim:a,due:Clock.hours()+this.hours(p)};
    const pk=k==='attack'?this.bound(a.uid,p):[];if(pk.length)toast(this.names([p,...pk])+' will attack '+a.n+' together.');return true}
  // (it has the order: companions.js cpOrder sets it)
  // (Storm, to one before the walls already: its siege goes on, world/armysiege.js)
  static take(p,k,a){if(k==='besiege'&&a.storm&&p.order===k&&p.aim?.town===a.town){p.aim.storm=true;const t=townBy(a.town);if(ArmySiege.ready(p))ArmySiege.storm(t);return}cpOrder(p.cid,k,a)}
  static hear(p){const n=p.next;if(!n||!(Clock.hours()>=n.due||this.heard(p)))return;p.next=null;
    const w=this.why(p,n.k,n.aim);if(w){this.news(p,'has your order but cannot carry it out. '+w,'bad');return}
    toast('Your order reaches '+COMPS[p.cid].short+': '+ARMY_ORDERS[n.k].label.toLowerCase()+'.');this.take(p,n.k,n.aim)}
  // (the aim of an own kind as it sets out: when, its place before a gate beside the armies bound there already)
  static setOut(p,k,a){const m=this.mind(p);m.off=null;m.wait=null;m.x=p.x;m.y=p.y;m.t=Clock.hours();p.aim=null;if(!ARMY_ORDERS[k].own)return;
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
    if(strong&&this.match(p,strong[0]))strong=null;// (the foe it was sent at, and with those beside it a match for it)
    if(strong&&strong[1]<A.compFlee&&m.off?.o!==strong[0]){m.off={o:strong[0],since:now};const u=uidOf(strong[0]);if(m.said!==u){m.said=u;if(!this.waits(p,strong[0]))this.news(p,'keeps off '+followName(strong[0])+', too strong for it, '+this.place(p.x,p.y)+'.','bad')}}
    const o=m.off?.o;if(!o)return false;const dd=Math.hypot(o.x-p.x,o.y-p.y);
    if(o.dead||o.gone||o.inside||dd>A.compFoes*R.clear||o.power()<=p.power()*R.dare||this.match(p,o)){m.off=null;m.t=now;return false}
    if(dd<A.compFlee){Router.flee(p,o,sp);return true}
    if(p.order!=='hold'&&now-m.off.since>R.wait&&!this.waits(p,o))this.stop(p,'cannot get past '+followName(o)+'. It holds '+this.place(p.x,p.y)+'.','bad');return true}
  // (it has not got a step further in a while: its way is barred)
  static stuck(p){const m=this.mind(p),now=Clock.hours();if(Math.hypot(p.x-m.x,p.y-m.y)>2){m.x=p.x;m.y=p.y;m.t=now}return now-m.t>ARMY_RULES.stuck}
  static march(p,g,sp){if(Router.travel(p,g,sp)&&!this.stuck(p))return true;this.stop(p,'cannot get to '+this.dest(p.aim)+'. It holds '+this.place(p.x,p.y)+'.','bad');return false}
  // (it meets foe o: the fight, told by a line if you are too far to see it)
  static far(p){return Math.hypot(p.x-P.x,p.y-P.y)>=vis()*1.5}
  static engage(p,o){const pk=this.pact(p).filter(q=>!q.fight&&this.up(p,q,o));if(!startFight([p,...pk],[o]))return;for(const q of [p,...pk])q.cool=3;
    if(this.far(p))this.news(p,(pk.length?'and '+this.names(pk)+' fight ':'fights ')+followName(o)+' '+this.place(p.x,p.y)+'.')}

  /* ---- attacking together (the owner, 2026-12-29: "Ok", to "two armies sent at the same foe wait for each other"): your armies
     sent at one foe are a pact. The first to come within pact.back of it waits there, keeping it in sight; the others come up
     beside the one that waits; all there, they go in as one. Together they weigh it: what one alone would not dare, they may */
  // (whom army q is sent at, its order on its way too: its uid)
  static markOf(q){const k=q.next?q.next.k:q.order,a=q.next?q.next.aim:q.aim;return k==='attack'&&a?a.uid:null}
  // (your armies sent at foe u, but p)
  static bound(u,p){return u==null?[]:this.all().filter(q=>q!==p&&q.troops.length&&this.markOf(q)===u)}
  static pact(p){return p.order==='attack'&&p.aim?this.bound(p.aim.uid,p):[]}
  // (q of p's pact is with it: beside it, within k of pact.near, or in the fight with foe o already)
  static up(p,q,o,k=1){return !q.next&&(Math.hypot(q.x-p.x,q.y-p.y)<ARMY_RULES.pact.near*k||!!o.fight&&q.fight===o.fight)}
  // (all of pact pk have come up to it: closer than beside, so they are still beside one another when they meet the foe)
  static there(p,pk,o){return pk.every(q=>this.up(p,q,o,.75))}
  // (its step in step with the slowest beside it)
  static inStep(p,pk,o,sp){const v=partySpeed(p,p.troops);return pk.reduce((s,q)=>this.up(p,q,o)?Math.min(s,sp*partySpeed(q,q.troops)/v):s,sp)}
  // (its strength with those beside it; o, the foe it was sent at, a match for them)
  static might(p,o){return this.pact(p).reduce((s,q)=>s+(this.up(p,q,o)?q.power():0),p.power())}
  static match(p,o){return p.order==='attack'&&p.aim?.uid===uidOf(o)&&o.power()<=this.might(p,o)*ARMY_RULES.dare}
  // (it waits by foe o for the others)
  static waits(p,o){const w=this.mind(p).wait;return !!w&&!w.over&&w.u===uidOf(o)}
  static names(ps){const n=ps.map(q=>COMPS[q.cid].short);return n.length<2?n.join(''):n.slice(0,-1).join(', ')+' and '+n[n.length-1]}
  // (with whom, after its order's words: '', ', with Elske', ', waiting for Elske')
  static withWhom(p){const pk=this.pact(p),o=pk.length&&partyBy(p.aim.uid),w=this.mind(p).wait;if(!o||w?.over)return '';
    const late=pk.filter(q=>!this.up(p,q,o,.75));return w&&late.length?', waiting for '+this.names(late):', with '+this.names(pk)}
  /* true: army p waits for those of pact pk not with it yet, or goes to the one that waits; false: on, by an attack's own rules
     (still far, all there, one in the fight already, or it has waited pact.wait hours). a: its aim, the foe o as last seen */
  static gather(p,a,o,pk,sp){const m=this.mind(p),R=ARMY_RULES.pact,now=Clock.hours(),u=uidOf(o);if(m.wait&&m.wait.u!==u)m.wait=null;
    if(m.wait?.over||o.fight&&pk.some(q=>q.fight===o.fight))return false;
    if(this.there(p,pk,o)){m.wait=null;return false}
    const lead=m.wait?null:pk.find(q=>!q.next&&this.waits(q,o)),dd=Math.hypot(a.x-p.x,a.y-p.y);
    if(lead&&Math.hypot(lead.x-p.x,lead.y-p.y)>R.near/2){this.march(p,{x:lead.x,y:lead.y},sp);return true}
    if(!m.wait){if(!lead&&dd>=Math.max(R.back,WORLD_SCALE.ai.compFoes))return false;m.wait={u,since:now};
      if(!lead)this.news(p,'waits '+this.place(p.x,p.y)+' for '+this.names(pk)+' before it attacks '+a.n+'.')}
    if(now-m.wait.since>R.wait){m.wait.over=true;this.news(p,'has waited '+R.wait+' hours for '+this.names(pk.filter(q=>!this.up(p,q,o,.75)))+' and waits no longer.','bad');return false}
    if(dd>R.back)this.march(p,{x:a.x,y:a.y},Math.min(sp,dd-R.back));else m.t=now;return true}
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
    if(!w.pts||!isFinite(w.days))return null;const out=UnknownLand.veil([[p.x,p.y],...w.pts.slice(w.i+1)],rec.aim);let l=0;for(let i=1;i<out.length;i++)l+=Math.hypot(out[i][0]-out[i-1][0],out[i][1]-out[i-1][1]);
    return{pts:out,h:w.days*24*Math.min(1,l/Math.max(1,w.len)),mark:UnknownLand.hides(rec.aim)}}
  // (where along way w army p stands: the leg nearest it from the last on; false: off it)
  static along(w,p){let b=Infinity,j=w.i;for(let i=w.i;i<w.pts.length-1;i++){const [x0,y0]=w.pts[i],[x1,y1]=w.pts[i+1],d=segDist(p,{x:x0,y:y0},{x:x1,y:y1});if(d<b-.01){b=d;j=i}}w.i=j;return b<4*TILE||w.pts.length<2}
  // (the hours till army p is there: the bird's too with an order on its way; null: it goes nowhere)
  static eta(p){const n=p.next,w=this.way(p),r=n?Math.max(0,n.due-Clock.hours()):0;return w?r+w.h:n?r:null}
  // (on the map, ui/highcommand.js: its way's colour; an order on its way to it)
  static col(p){return ARMY_ORDERS[(p.next||{k:p.order}).k].col}
  static pending(p){return !!p.next}
  static long(h){return h<1.5?'about 1 h':h<36?'about '+Math.round(h)+' h':'about '+Math.round(h/24)+' days'}
  static men(p){return p.fighters+(p.fighters===1?' man':' men')}
}
// how each kind is carried out: army p, its aim a, its step sp, go(x, y, step)
const ARMY_DO={
  go(p,a,sp){const O=ArmyOrders,g=O.goal(p);if(Math.hypot(g.x-p.x,g.y-p.y)<=ARMY_RULES.at)return a.mark&&UnknownLand.short(a,a.mark)?O.stop(p,'can get no farther toward the place you marked. It holds '+O.place(p.x,p.y)+'.'):O.stop(p,'has reached '+O.dest(a)+' and holds there.','good');O.march(p,g,sp)},
  // (its post, back to it after a fight)
  hold(p,a,sp,go){if(Math.hypot(a.x-p.x,a.y-p.y)>6)go(a.x,a.y,sp)},
  // (after its foe while there is word of it, to where it was last seen; not one too strong for it, nor for ever)
  attack(p,a,sp){const O=ArmyOrders,R=ARMY_RULES,o=partyBy(a.uid),now=Clock.hours(),n=a.n;
    if(!o||o.dead||o.gone)return O.stop(p,'finds '+n+' gone. It holds '+O.place(p.x,p.y)+'.');
    if(armyRelation(p,o)>=0)return O.stop(p,'leaves '+n+' be: no foe of yours now. It holds '+O.place(p.x,p.y)+'.');
    const pk=O.pact(p),dd=Math.hypot(o.x-p.x,o.y-p.y),seen=O.known(p,o)||pk.some(q=>O.sees(q,o));if(seen){a.x=o.x;a.y=o.y;a.at=now}
    // (too strong for all of them: it stops. Else it waits for the others, world/armyorders.js gather; then for those with it)
    const close=seen&&dd<WORLD_SCALE.ai.compFoes,hard=(ps,w)=>{O.mind(p).said=uidOf(o);O.stop(p,'holds off '+n+': too strong for '+w+' ('+o.fighters+' against '+ps.reduce((s,q)=>s+q.fighters,p.fighters)+'), '+O.place(p.x,p.y)+'.','bad')};
    if(close&&o.power()>pk.reduce((s,q)=>s+q.power(),p.power())*R.dare)return hard(pk,pk.length?'them, even together':'it');
    if(pk.length){if(O.gather(p,a,o,pk,sp))return;sp=O.inStep(p,pk,o,sp)}
    if(close&&o.power()>O.might(p,o)*R.dare){const up=pk.filter(q=>O.up(p,q,o));return hard(up,up.length?'them':'it alone')}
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
