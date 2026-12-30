'use strict';
/* ---------- supply lines (doc/COMMANDER_DESIGN.md "Supply lines"; the owner, 2026-12-30: "Go commander mode") ----------
   A besieged holding's stores run down and its garrison starves (world/siege.js). The besieger has the same worry now: every siege
   camp (yours, P.siege; an army of yours before a wall, armysiege.js; a lord's, realms.js) eats a day of its food a day and is fed
   from a base, the nearest holding of its side by the road that has food to spare, along the real way between them (Router.plan).
   A foe standing on that way with men enough cuts it: nothing comes. Its food gone, a camp is hungry: its siege's days stand still,
   then men leave it, then an army or a lord lifts the siege. Your own camp is fed into your packs (your band eats as it always
   did: world/supply.js), from a fief of yours free, else bought at the base's market.
   A lord of a realm with no holding left lives off the land: none of this for him.
   A camp is {o, t, h}: who keeps it (you, an army, a lord), the holding before it, and what its state is kept on (your siege, the
   army's aim, the lord), as h.sup {town, day, food, base, hungry, cutH, cut}: saved with it, made when missing.
   By the hour (look): the base still good, else another; who stands on the line; said once when it is cut and once when it opens.
   By the day (feed, from each siege's own day): what came, what was eaten, hunger. The numbers: data/armyorders.js SUPPLY_LINES;
   seen from above: ui/supplyview.js. SUPPLY_LINES.on false: none of it ---------- */
const SUPPLY_WAYS=new WeakMap();// (a camp's state -> its line as planned: {base, ex, ey, v, t, pts})
class SupplyLines{
  static on(){return SUPPLY_LINES.on}
  // ---- the camps
  static camps(){const L=[];if(!this.on())return L;const s=P.siege,st=s&&townBy(s.town);if(st)L.push({o:P,t:st,h:s});
    for(const p of cparties()){const t=ArmySiege.camped(p)&&townBy(p.aim.town);if(t)L.push({o:p,t,h:p.aim})}
    for(const l of W.lords){const t=!l.dead&&!l.gone&&!l.with&&l.state==='siege'&&this.landed(l)&&townBy(l.tgt);if(t)L.push({o:l,t,h:l})}return L}
  // (a lord of a realm with no holding left lives off the land: no base, no line, no hunger)
  static landed(l){return fiefsOf(l.fac).length>0}
  static campOf(o){return this.camps().find(c=>c.o===o)||null}
  // (its state: a new siege, or one not kept for more than a day, starts afresh)
  static of(c){let s=c.h.sup;if(!s||s.town!==c.t.name||G.day-s.day>1)s=c.h.sup={town:c.t.name,day:G.day,food:SUPPLY_LINES.start,base:null,hungry:0,cutH:0,cut:null};s.day=G.day;return s}
  static mine(c){return c.o===P||c.o.mapKind==='cparty'}
  static who(c){return c.o===P?'Your':c.o.mapKind==='cparty'?COMPS[c.o.cid].short+'’s':lordName(c.o)+'’s'}
  // (where its camp stands; the mouths it feeds)
  static end(c){return c.o===P||c.o.mapKind==='lord'?{x:c.o.x,y:c.o.y}:{x:c.h.x,y:c.h.y}}
  static men(c){return c.o===P?P.fighters:c.o.mapKind==='lord'?Host.besiegers(c.o,c.t).reduce((a,l)=>a+l.troops.length,0):c.o.troops.length+1}
  // ---- its base and its line
  // (the holdings that could feed it: its own side's, with days of food to spare, not shut by a siege; yours with none of your side:
  //  any not hostile to you, where your quartermaster buys)
  static bases(c,days=SUPPLY_LINES.spare){const ok=t=>t!==c.t&&!t.gone&&!t.ruined()&&!t.closed()&&(ensureEcon(t),!!t.stock)&&foodDays(t)>=days;
    if(!this.mine(c))return fiefsOf(c.o.fac).filter(ok);const own=TOWNS.filter(t=>ArmySiege.yours(t)&&ok(t));return own.length?own:TOWNS.filter(t=>t.owner&&!hostileTo(t.owner)&&ok(t))}
  static pick(c){const e=this.end(c);let b=null,bd=Infinity;for(const t of this.bases(c)){const d=Router.days(gateGoal(t),e);if(d<bd){bd=d;b=t}}return b}
  // (the way from its base's gate to its camp, [[x, y], ...], as a walker from the camp would find it: planned once, again when the
  //  base, the camp or the ways change)
  static line(c){const s=this.of(c),b=s.base&&townBy(s.base);if(!b)return null;const e=this.end(c),now=performance.now();let w=SUPPLY_WAYS.get(s);
    if(!w||w.base!==s.base||(w.v!==WAYV||Math.hypot(e.x-w.ex,e.y-w.ey)>3*TILE)&&now-w.t>1500){w={base:s.base,ex:e.x,ey:e.y,v:WAYV,t:now,pts:Router.plan({x:e.x,y:e.y},gateGoal(b))?.reverse()||null};SUPPLY_WAYS.set(s,w)}
    return w.pts}
  static length(pts){let l=0;for(let i=1;i<pts.length;i++)l+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);return l}
  // (the point a share k of the way along it, from the base)
  static along(pts,k){let l=this.length(pts)*k;for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x1,y1]=pts[i],d=Math.hypot(x1-x0,y1-y0);if(l<=d||i===pts.length-1){const q=d?Math.min(1,l/d):0;return{x:x0+(x1-x0)*q,y:y0+(y1-y0)*q}}l-=d}
    return{x:pts[0][0],y:pts[0][1]}}
  // (how far point (x, y) is from the line)
  static off(pts,x,y){let b=Infinity;for(let i=1;i<pts.length;i++){const ax=pts[i-1][0],ay=pts[i-1][1],dx=pts[i][0]-ax,dy=pts[i][1]-ay,k=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1),0,1),d=Math.hypot(ax+dx*k-x,ay+dy*k-y);if(d<b)b=d}return b}
  // ---- who cuts it
  static movers(){return[P,...cparties(),...W.lords,...bandits]}
  static count(o){return o===P?P.fighters:o.troops.length}
  static cuts(c,o){return o!==c.o&&!o.dead&&!o.gone&&!o.inside&&!(o===P&&(Captivity.held||P.stay))&&this.count(o)>=SUPPLY_LINES.men&&armyRelation(c.o,o)<0}
  static cutter(c,pts=this.line(c)){if(!pts)return null;for(const o of this.movers())if(this.cuts(c,o)&&this.off(pts,o.x,o.y)<SUPPLY_LINES.cut)return o;return null}
  static name(o){return o===P?'your band':o.mapKind==='cparty'?ArmyOrders.name(o):followName(o)}
  // ---- by the hour
  static hour(){if(!this.on()||!P||!W?.lords)return;for(const c of this.camps()){const s=this.look(c);if(s.cut)s.cutH++}}
  // (camp c's line as it stands now: its base while it has a day of food and stands open, else another (the day's wagons lost with
  //  the old one; none found: looked for again the next day); who stands on it; said when that changes)
  static look(c){const s=this.of(c),K=SUPPLY_LINES;let b=s.base&&townBy(s.base);
    if(b?!this.bases(c,1).includes(b):s.seek!==G.day){const was=b,n=this.pick(c);s.seek=G.day;s.base=n?n.name:null;if(was){s.cutH=Math.max(s.cutH,K.half);if(n&&this.mine(c))log(this.who(c)+' camp before '+c.t.name+' is fed from '+n.name+' now: '+was.name+' can send no more.','','war')}b=n}
    const o=b?this.cutter(c):null,cut=!b?{why:'base'}:o?{why:'foe',by:this.name(o),at:ArmyOrders.place(o.x,o.y),x:Math.round(o.x),y:Math.round(o.y)}:null,was=s.cut;
    if(!!was!==!!cut||was&&was.by!==cut.by)this.tell(c,cut,o,was);s.cut=cut;return s}
  // (yours: every change; a lord's: when it is you or an army of yours that cuts it)
  static tell(c,cut,o,was){const t=c.t.name;
    if(this.mine(c)){if(!cut)return log(this.who(c)+' supply line before '+t+' is open again.','good','war');
      return log(cut.why==='foe'?this.who(c)+' supply line is cut by '+cut.by+' '+cut.at+'. No food comes to the camp before '+t+'.':this.who(c)+' camp before '+t+' has no holding to feed it. It lives on what it carries.','bad','war')}
    if(cut&&cut.why==='foe'&&(o===P||o.mapKind==='cparty')&&(!was||was.why!=='foe'))log((o===P?'You cut ':ArmyOrders.name(o)+' cuts ')+this.who(c)+' supply line before '+t+'. No food reaches '+pr(c.o).his+' camp.','good','war')}
  // ---- by the day
  // (food out of base b's stores, whole units: n at most; yours from a holding not of your side is bought at its price, as far as your
  //  gold goes; into: into your packs, as far as they have room. {got, paid, broke: your gold stopped it})
  static haul(c,b,n,into){ensureEcon(b);const E=Economy.of(b),pay=this.mine(c)&&!ArmySiege.yours(b);let got=0,paid=0,broke=false;
    for(const g of FOODS.slice().sort((x,y)=>(b.stock[y]||0)-(b.stock[x]||0)))while(got<n&&(b.stock[g]||0)>=1){const p=pay?E.buyPrice(g):0;if(P.gold<p){broke=true;break}if(into&&goodRoom(g)<1)break;P.gold-=p;paid+=p;b.stock[g]--;if(into)invAdd('good',g,1);got++}
    return{got,paid,broke:broke&&got<n}}
  // (is its line open today: a base, and not cut half the day; the day's count begins again)
  static open(s){const b=s.base&&townBy(s.base),ok=!!b&&(s.cutH||0)<SUPPLY_LINES.half;s.cutH=0;return ok?b:null}
  /* the day of an army's or a lord's camp (armysiege.js dayAt, realms.js): what its line brought, what it ate. True: fed, the
     siege's day counts. False: hungry (its days stand still; men leave; at last the siege is lifted: then it is no camp any more) */
  static feed(o,t,h){if(!this.on()||o.mapKind==='lord'&&!this.landed(o))return true;const c={o,t,h},K=SUPPLY_LINES;if(!h.sup||!this.of(c).base)this.look(c);const s=this.of(c),b=this.open(s),need=this.men(c)*K.ration;
    if(b){const want=Math.min(K.bring,K.store-s.food),r=want>0&&need>0?this.haul(c,b,Math.ceil(need*want)):null;if(r)s.food=Math.min(K.store,s.food+r.got/need);
      if(r&&r.broke&&!s.broke){s.broke=true;log('No gold to buy food at '+b.name+' for '+this.who(c).replace(/’s$/,'')+' before '+t.name+'.','bad','war')}else if(r&&!r.broke)delete s.broke}
    if(s.food>=1){s.food--;if(s.hungry){s.hungry=0;this.say(c,'eats again before '+t.name+'.','good')}return true}
    const d=++s.hungry;if(d===1)this.say(c,'goes hungry before '+t.name+': no food comes through. The siege stands still.','bad');
    if(d>K.desert){const n=this.starve(c);if(n)this.say(c,'loses '+n+(n===1?' man':' men')+' to hunger before '+t.name+'.','bad')}
    if(d>=K.lift)this.lift(c,s);return false}
  // (your own camp's day, siege.js siegeDay: an open line brings your band's food into your packs. False: your band is hungry, and
  //  builds nothing today)
  static yourDay(h,t){if(!this.on())return true;const c={o:P,t,h},K=SUPPLY_LINES;if(!h.sup||!this.of(c).base)this.look(c);const s=this.of(c),b=this.open(s);
    if(b){const need=Math.ceil(bandFoodHour(false)*24),want=Math.min(K.bring*need,K.store*need-foodN()),r=want>0?this.haul(c,b,want,true):null;
      if(r&&r.got)log('Wagons from '+b.name+' bring '+r.got+' food to your camp'+(r.paid?', for '+r.paid+' gold.':'.'),'','band');else if(r&&r.broke&&!s.broke)log('No gold to buy food at '+b.name+' for your camp before '+t.name+'.','bad','war');if(r)s.broke=r.broke||undefined}
    const hungry=BAND.hungry>0;if(hungry&&!s.hungry)log('Your band is hungry: it builds nothing before '+t.name+' today.','bad','war');s.hungry=hungry?s.hungry+1:0;return !hungry}
  // (an army's word of it, or a lord's where it is your affair: your holding he besieges, or you who starve him)
  static say(c,m,cls){if(c.o.mapKind==='cparty')return ArmyOrders.news(c.o,m,cls);if(ArmySiege.yours(c.t)||c.h.sup?.cut?.by==='your band')log(lordName(c.o)+' '+m,cls==='bad'?'good':'','war')}
  // (hunger takes a share of its men, down to least: how many)
  static starve(c){const K=SUPPLY_LINES;let lost=0;for(const o of c.o.mapKind==='lord'?Host.besiegers(c.o,c.t):[c.o]){const n=o.troops.length,k=Math.min(n-K.least,Math.max(1,Math.round(n*K.loss)));if(k>0)lost+=partyRoster(o).removeAny(k).length}return lost}
  // (no food for lift days: an army falls back to its base if it is yours, else holds where it stands; a lord goes home)
  static lift(c,s){const t=c.t,o=c.o,b=s.base&&townBy(s.base);
    if(o.mapKind==='cparty'){const home=b&&ArmySiege.yours(b);ArmyOrders.stop(o,'lifts the siege of '+t.name+': its men have no food. It '+(home?'falls back to '+b.name:'holds '+ArmyOrders.place(o.x,o.y))+'.','bad');
      if(home){o.order='defend';ArmyOrders.setOut(o,'defend',ArmyOrders.atHold(b))}return}
    const h=nearestReach(o,fiefsOf(o.fac).filter(f=>!besieged(f)));o.state=h?'home':'rest';o.tgt=h?h.name:null;delete o.sup;worldEmit('siege:broken',{town:t,lord:o});
    worldEvent({text:o.name+' lifts the siege of '+t.name+': '+pr(o).his+' men have no food.',cls:ArmySiege.yours(t)?'good':'',x:t.x,y:t.y,fac:[t.owner,o.fac],towns:[t],heard:['relieved',t],past:o.name+' lifted the siege of '+t.name+' for want of food'})}
  // ---- a lord too weak to relieve a holding your armies L besiege (armysiege.js relief): he stands on their line instead. True: he does
  static sits(l,L,step){const K=SUPPLY_LINES;if(!this.on()||l.troops.length<K.men||l.power()*ARMY_RULES.dare>=ArmySiege.might(L))return false;
    const c=this.campOf(L[0]),pts=c&&this.line(c);if(!pts)return false;const q=this.along(pts,1-K.sit);if(Math.hypot(q.x-l.x,q.y-l.y)>6)Router.travel(l,q,step);return true}
  // ---- in words
  // (a camp's food, for its bar and its row: h what its state is kept on)
  static words(h){const s=this.on()&&h?.sup;if(!s)return '';const n=Math.floor(s.food),d=n===1?'1 day':n+' days';
    return s.hungry?'hungry, day '+s.hungry:s.cut?(s.cut.why==='foe'?'supply cut '+s.cut.at:'no supply')+': food for '+d:'food for '+d+', from '+s.base}
  static tail(h){const w=this.words(h);return w?', '+w:''}
  // (your own siege's page, siege.js showSiege)
  static page(h,t){if(!this.on()||!t)return '';const c={o:P,t,h};if(!h.sup)this.look(c);const s=this.of(c),b=s.base&&townBy(s.base);
    return '<p class="'+(s.cut?'bad':'muted')+'">'+(s.cut?s.cut.why==='foe'?'Your supply line from '+s.base+' is cut by '+s.cut.by+' '+s.cut.at+'. No food comes to the camp.':'No holding can feed your camp. You live on what you carry.'
      :'Wagons from '+s.base+' bring your band’s food each day'+(ArmySiege.yours(b)?', out of its stores.':', bought at its market.')+' A foe on the road between cuts them off.')+'</p>'}
}
Systems.add({name:'supply lines',order:{hour:47},hour:()=>SupplyLines.hour()});
