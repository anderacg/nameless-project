'use strict';
/* ---------- orders to the lords who serve you (doc/COMMANDER_DESIGN.md step 2; the owner, 2026-12-29: "Ok") ----------
   You rule a realm (world/crown.js): its lords in the field take your orders, by letter. Seen from above (ui/highcommand.js) each
   has a marker in the realm's colour; one chosen, a tap on a foe's holding sends him to besiege it, on one of the realm's to defend
   it; his bar: Join me (your host, world/hosts.js), Release (his order ended, he goes his own way).
   - The letter goes as an order to an army does (LORD_ORDERS.post: a bird, data/dispatches.js; in your sight he has it at once).
   - He reads it and answers, and his answer flies back: he obeys, or refuses (refuses: his regard for you, his own war: a siege
     he keeps, a holding he is besieged in or rides to relieve, his losses, the walls too strong for him and those sent already).
   - Obeying, the order is his aim (think: realms.js lordThink): to besiege, he marches on it and lays siege as any lord does; to
     defend, he rides to it and rests there, or to its relief. Lords sent at one holding storm it together (beside: hosts.js
     Host.besiegers). It costs a little of his regard (cost).
   - It is over (over) when the holding is taken, or lost, his siege beaten off, the days up, his men too few, or he beaten: a
     line of news, and he thinks for himself again.
   Numbers: data/armyorders.js LORD_ORDERS. Saved: lordorders {on: {lord id: {k, tgt, since, until}}, list: letters on their way
   [{id, k, tgt, due}], back: answers on their way [{id, k, tgt, why, due}]} ---------- */
class LordOrders{
  static clear(){this.on={};this.list=[];this.back=[]}
  // ---- who and what
  // (a lord who takes your orders: of the realm you rule, in the field)
  static serves(l){return !!l&&l.mapKind==='lord'&&!!Crown.rules&&l.fac===Crown.rules&&!l.gone&&!l.dead&&!l.held}
  static all(){return Crown.rules?W.lords.filter(l=>this.serves(l)):[]}
  static lord(id){return W.lords.find(l=>l.id===id)||null}
  // (the order he carries; the letter on its way to him)
  static of(l){return this.on[l.id]||null}
  static next(l){return this.list.find(d=>d.id===l.id)||null}
  static pending(l){return !!this.next(l)}
  // (the order a tap on holding t gives: null, neither a foe's nor the realm's)
  static kindFor(t){const f=Crown.rules;return !f||!t||t.gone?null:atWar(f,t.owner)?'besiege':realmOf(f).holds(t)?'defend':null}
  // (the lords you sent to besiege t: all of them; beside l before its walls, hosts.js Host.besiegers)
  static sent(t){return this.all().filter(l=>{const o=this.of(l);return !!o&&o.k==='besiege'&&o.tgt===t.name})}
  static beside(l,t){return this.of(l)?.k==='besiege'&&this.of(l).tgt===t.name?this.sent(t).filter(o=>o!==l&&o.state==='siege'&&o.tgt===t.name&&!o.fight):[]}
  static there(l,t){return l.inside===t.name||l.state==='siege'&&l.tgt===t.name||Math.hypot(l.x-t.x,l.y-t.y-12)<40}

  // ---- words
  // (his name without his title, for a marker)
  static short(l){const w=l.name.split(' ');return w.length>1&&w[0] in TITLE_GENDER?w[1]:w[0]}
  static says(d){return LORD_ORDERS.kinds[d.k].say+(d.tgt?' '+d.tgt:'')}
  // (what he does, in a few words: your order, the letter on its way, or his own affairs)
  static status(l){const n=this.next(l),o=this.of(l),t=l.tgt||'',K=LORD_ORDERS.kinds;if(n)return K[n.k].label+(n.tgt?' '+n.tgt:'')+': letter on its way';
    if(l.fight)return 'Fighting '+ArmyOrders.place(l.x,l.y);if(l.follow)return 'Rides with you';
    if(o)return o.k==='besiege'?(l.state==='siege'&&t===o.tgt?'Besieging '+o.tgt+', day '+(l.sd|0):'Marching on '+o.tgt+' to besiege it'):l.inside===o.tgt?'Defending '+o.tgt:'Riding to defend '+o.tgt;
    if(l.campaign||l.with)return 'With the realm’s host'+(t?', marching on '+t:'');
    return {siege:'Besieging '+t,march:'Marching on '+t,relieve:'Riding to the relief of '+t,home:'Riding home to '+t,patrol:'Riding to '+t}[t?l.state:'']||(l.inside?'Resting in '+l.inside:'Resting '+ArmyOrders.place(l.x,l.y))}

  // ---- giving an order
  // why lord l cannot be sent order k (at holding t) ('' he can): said at once, no letter goes
  static why(l,k,t){if(!this.serves(l))return 'That lord takes no orders from you.';const p=pr(l);
    if(LORD_ORDERS.kinds[k].hold){if(!t||this.kindFor(t)!==k)return !t?'It is gone.':k==='besiege'?t.name+' is no foe of your realm.':t.name+' is not your realm’s to defend.';
      if(l.inside!==t.name&&!Router.reach(l,gateGoal(t)))return 'There is no way there by land.';
      const o=this.of(l);if(o&&o.k===k&&o.tgt===t.name&&!this.next(l))return p.He+' has that order already.'}
    if(k==='join'){if(l.follow&&!this.next(l))return p.He+' rides with you already.';if(!l.follow&&Host.lords().length>=Host.most())return 'Your host has lords enough.'}
    if(k==='free'&&!this.of(l)&&!l.follow&&!this.next(l))return p.He+' has no order of yours.';
    return ''}
  static heard(l){return ArmyOrders.heard(l)}
  static hours(a,b){return Dispatches.hours(LORD_ORDERS.post,a,b)}
  // (order k, at holding t, to lord l: true if it is sent; in your sight he has it at once, else a letter takes it)
  static give(l,k,t=null){const w=this.why(l,k,t);if(w){toast(w,'bad');return false}
    const d={id:l.id,k,tgt:t?t.name:null};this.list=this.list.filter(x=>x.id!==l.id);
    if(this.heard(l))this.read(d,true);else{this.list.push({...d,due:Clock.hours()+this.hours(P,l)});log('Your letter to '+l.name+' is on its way: to '+this.says(d)+'.','','war')}
    return true}
  // (Cancel: the letter on its way to him called back; true if one was)
  static recall(l){const n=this.list.length;this.list=this.list.filter(d=>d.id!==l.id);return this.list.length<n}

  // ---- he reads it
  // why he refuses ('' he obeys): his regard for you, his own war, his losses, the odds
  static refuses(l,k,t){const R=LORD_ORDERS.refuse,p=pr(l),n=l.troops.length,cap=lcapOf(l),own=townBy(l.tgt);if(k==='free')return '';
    if(relWith(l)<=R.rel)return p.He+' owes you no such service, '+p.he+' says.';
    if(l.state==='siege'&&own&&!(k==='besiege'&&own===t))return p.He+' will not raise '+p.his+' siege of '+own.name+'.';
    if(Host.defending(l)&&!(k==='defend'&&l.inside===t.name))return p.He+' is besieged in '+l.inside+'.';
    if(l.state==='relieve'&&own&&besieged(own)&&!(k==='defend'&&own===t))return p.He+' rides to the relief of '+own.name+'.';
    if(k!=='defend'&&(n<R.men||n<cap*R.share))return cap1(p.his)+' men are too few: '+n+' of '+cap+'.';
    if(k==='besiege'&&power([l,...this.sent(t).filter(o=>o!==l)].flatMap(o=>o.troops))<siegeHold(t)*R.odds)return p.He+' has not the strength for the walls of '+t.name+'.';
    return ''}
  // (letter d read by its lord: he obeys, or refuses; his answer at once in your sight (now), else on its way back)
  static read(d,now){const l=this.lord(d.id);if(!l||!this.serves(l))return;const t=d.tgt?townBy(d.tgt):null,no=this.why(l,d.k,t)||this.refuses(l,d.k,t);
    if(!no)this.take(l,d);const a={id:l.id,k:d.k,tgt:d.tgt,why:no};
    if(now)this.answer(a,true);else this.back.push({...a,due:Clock.hours()+this.hours(l,P)})}
  // (he obeys: out of the host he marched with, the order his aim)
  static take(l,d){delete this.on[l.id];
    if(d.k==='free'){if(l.follow)Host.release(l);else if(l.state!=='siege')lordThink(l);return}
    changeRel(l,-LORD_ORDERS.cost,'you sent '+pr(l).him+' orders');
    if(d.k==='join'){if(!l.follow)Host.lead(l,rint(...CROWN.summon.days));return}
    if(l.campaign)Host.disband(l);else if(l.with)Host.part(l);l.follow=null;
    this.on[l.id]={k:d.k,tgt:d.tgt,since:G.day,until:G.day+LORD_ORDERS.days};if(!(l.state==='siege'&&l.tgt===d.tgt))lordThink(l)}
  // (his answer with you: now, said to your face)
  static answer(a,now){const l=this.lord(a.id);if(!l)return;const p=pr(l),who=now?l.name:'A bird from '+l.name+': '+p.he,s=this.says(a);
    const m=a.why?who+' will not '+s+'. '+a.why:who+(a.k==='free'?' goes '+p.his+' own way again.':' rides to '+s+'.');log(m,a.why?'bad':'good','war');toast(m,a.why?'bad':'')}

  // ---- his aim (realms.js lordThink; avoid: a holding he could not get to, world/stalls.js): true, your order sets it
  static think(l,avoid){const o=this.on[l.id];if(!o)return false;const t=townBy(o.tgt),end=avoid&&avoid===o.tgt?['cannot get to '+o.tgt+' and gives up your order.','bad']:this.over(l,o,t);
    if(end){this.end(l,end);return false}
    l.tgt=t.name;l.state=o.k==='besiege'?'march':l.inside===t.name?'rest':besieged(t)?'relieve':'home';return true}
  // why his order is over: [his news, its class] (no words: none said); null, it stands
  static over(l,o,t){const R=LORD_ORDERS,p=pr(l);if(!l||l.gone||l.fac!==Crown.rules)return ['',''];
    if(l.dead||l.held)return ['is beaten and cannot '+this.says(o)+'.','bad'];if(!t||t.gone)return ['',''];
    if(o.k==='besiege'){if(realmOf(l.fac).holds(t))return ['has done as you ordered: '+t.name+' is taken.','good'];if(!atWar(l.fac,t.owner))return ['breaks off from '+t.name+': it is no foe now.','']}
    else if(!realmOf(l.fac).holds(t))return ['could not hold '+t.name+': it is lost.','bad'];
    if(G.day>o.until)return [(o.k==='besiege'?'has been '+R.days+' days about '+t.name:'has kept '+t.name+' '+R.days+' days')+' and goes '+p.his+' own way again.',''];
    if(o.k==='besiege'&&l.troops.length<R.refuse.men)return ['breaks off from '+t.name+': '+p.his+' men are too few.','bad'];
    return null}
  static end(l,[m,cls]){delete this.on[l.id];if(m)log(l.name+' '+m,cls,'war')}
  // (each day, and when a holding falls: orders done or lost)
  static check(){for(const id of Object.keys(this.on)){const l=this.lord(id),o=this.on[id],end=this.over(l,o,townBy(o.tgt));if(!end)continue;
      if(l)this.end(l,end);else delete this.on[id];if(l&&this.serves(l)&&l.state!=='siege'&&!l.follow&&!l.with&&!l.fight)lordThink(l)}}
  // (his siege beaten off: his order over, and theirs who stormed it with him)
  static broken(l,t){const o=l&&this.on[l.id];if(!o||o.k!=='besiege'||o.tgt!==t.name)return;const B=this.beside(l,t);this.end(l,['is beaten off from the walls of '+t.name+'.','bad']);
    for(const b of B){this.end(b,['falls back from '+t.name+' with '+pr(l).him+'.','bad']);lordThink(b)}}
  // (each hour: the letters due are read, the answers due are with you)
  static hour(){const now=Clock.hours(),due=L=>L.filter(d=>d.due<=now);if(!this.list.length&&!this.back.length)return;
    const rd=due(this.list),an=due(this.back);this.list=this.list.filter(d=>d.due>now);this.back=this.back.filter(d=>d.due>now);for(const d of rd)this.read(d);for(const a of an)this.answer(a)}

  // ---- on the map (ui/highcommand.js): his way to where your order sends him, its hours, its colour
  static way(l){const d=this.next(l)||this.of(l);if(!d)return null;if(d.k==='join')return ArmyOrders.way(l,{k:'return'});
    const t=d.tgt&&townBy(d.tgt);return t&&!this.there(l,t)?ArmyOrders.way(l,{k:'go',aim:{x:t.x,y:t.y+12,town:t.name}}):null}
  static eta(l){const n=this.next(l),w=this.way(l),r=n?Math.max(0,n.due-Clock.hours()):0;return w?r+w.h:n?r:null}
  static col(l){return LORD_ORDERS.kinds[(this.next(l)||this.of(l)||{k:l.follow?'join':'free'}).k].col}

  // (none of it: its key left out of the save, core/saves.js)
  static save(){return Object.keys(this.on).length||this.list.length||this.back.length?{on:this.on,list:this.list,back:this.back}:undefined}
  static load(v){this.clear();if(v)Object.assign(this,{on:v.on||{},list:v.list||[],back:v.back||[]})}
}
LordOrders.clear();
onWorld(()=>LordOrders.clear());
worldOn('siege:broken',({town,lord})=>LordOrders.broken(lord,town));
worldOn('holding:taken',()=>LordOrders.check());
Systems.add({name:'lord orders',order:{day:52.7,hour:31.5},day:()=>LordOrders.check(),hour:()=>LordOrders.hour()});
Saves.add({key:'lordorders',order:348.5,defaults:null,save:()=>LordOrders.save(),load:v=>LordOrders.load(v)});
