'use strict';
/* ---------- the lords' houses (world/lineage.js: LordHouse, Houses, Crypt; a holding's houses are world/houses.js) (the owner, 2026-11-09: "Create a family system for lords as well. Lord die may also have grave but
   may be different grave"; doc/DEATH_DESIGN.md §6.3). Every lord is of a house (LordHouse.of: made the first time it is needed, its
   name the founder's, its seat the realm's holding nearest him), kept in Houses.list (saved: houses). A lord dies for good put to
   death (world/prisons.js pz-exec), or slain as his army is beaten (defeatLord: DEATH.house.slain), only with the death rule on
   (DEATH.on: the tests' harness off, so the world as it was):
   - the house buries him in its crypt at its seat (Crypt: one for each house, every dead of it named on it): a stone mausoleum,
     the realm's banner over its door; you may pay your respects there (its living lords think better of you, once a day);
   - one of the house takes up his place (succeed: after DEATH.house.wait days of mourning, a new lord of the house, of its
     realm's people, at its seat, with a few men); a house whose realm has fallen ends with its last.
   - its family (the owner, 2026-11-09: "Give lords spouses and children so houses have real families"): a lord's spouse and children
     are its kin (LordHouse#kin, not lords: no army), made as the house first knows him (seed); day by day the grown and unwed of it
     wed, its couples have children, its children come of age (daily); one dead is followed by their eldest grown child, else a grown
     brother or sister, else their spouse, else the eldest grown of its blood, else a cousin from afar (heirOf).
   Numbers: data/death.js DEATH.house ---------- */
// (a lord's name in parts: his title (one of DEATH.house.titles), his given name, what follows it ("Bonecleaver", "the Red"))
function nameParts(name){const w=String(name||'').split(/\s+/).filter(Boolean),t=DEATH.house.titles[w[0]]&&w.length>1?w[0]:null;
  return {title:t,given:w[t?1:0]||'',tail:w.slice(t?2:1).join(' ').replace(/(^| )of .*$/,'')}}
class LordHouse{
  constructor(o){Object.assign(this,o)}
  // (a lord's house: his own, or one he founds now)
  static of(l){let h=l.house&&Houses.byId(l.house);if(h){if(!l.famed&&!l.gone&&!l.dead)h.seed(l);return h}const np=nameParts(l.name),sur=(np.tail&&!/^the /.test(np.tail)?np.tail.split(' ').pop():np.given)||'Nameless',seat=Spatial.nearest(fiefsOf(l.fac),l.x,l.y);
    h=new LordHouse({id:'h'+(++Houses.n),name:'House '+sur,fac:l.fac,seat:seat?seat.name:'',dead:[],kin:[]});Houses.list.push(h);l.house=h.id;h.seed(l);return h}
  // (a grudge against you, the hero who did it: gone with you, for a new person is a stranger to them)
  grudged(){return !!this.grudge&&this.grudge.gen===Legacy.fallen}
  // (its lords alive: a captive one too, held in a prison or by you, though marked out of the world while held)
  get live(){return W.lords.filter(l=>l.house===this.id&&!l.gone&&(!l.dead||l.held))}
  // ---- what you know of it (the owner, 2026-11-09: "only appear once you know them or someone tell you about their family (only
  // when very friendly)"): one of it is known once you know them (KNOWLEDGE: met, or named to you), or read their name on its crypt,
  // or a close friend of the house told you of it (tell); the rest of it shown as ?? (ui/family.js housePage)
  knows(id){return Object.hasOwn(KNOWLEDGE.lords,id)||(this.known||[]).includes(id)}
  learn(ids){this.known??=[];for(const id of ids)if(!this.known.includes(id))this.known.push(id)}
  get members(){return [...this.dead.map(d=>({...d,dead:true})),...this.live,...this.kinLive]}
  get knownAny(){return this.members.some(m=>this.knows(m.id))}
  // (a lord of it who thinks well enough of you (DEATH.house.tell) tells you of all of it: its living and its dead; else '' and why not)
  tellWhy(l){return relWith(l)>=DEATH.house.tell?'':'Only for a close friend'}
  tell(l){if(this.tellWhy(l))return '';const live=this.live.filter(o=>o!==l),D=this.buried,A=this.dead.filter(d=>d.away),K=this.kinLive,blood=K.filter(k=>!k.inlaw),wed=K.filter(k=>k.inlaw);
    for(const o of live)KNOWLEDGE.lord(o);this.learn([...this.dead.map(d=>d.id),...K.map(k=>k.id)]);
    return '<p>'+htmlText(this.name)+(this.seat?', of '+htmlText(this.seat):'')+'. '+(live.length?'Its lords besides me: '+live.map(o=>htmlText(o.name)).join(', ')+'. ':K.length?'':'There is only me of it now. ')+
      (blood.length?'Of our blood besides: '+blood.map(k=>htmlText(k.name)+(this.adult(k)?'':' (a child yet)')).join(', ')+'. ':'')+(wed.length?'Wed into the house: '+wed.map(k=>htmlText(k.name)).join(', ')+'. ':'')+
      (A.length?'Gone from us: '+A.map(d=>htmlText(d.name)+' ('+htmlText(d.how)+')').join(', ')+'. ':'')+(D.length?'Our dead lie in the crypt: '+D.map(d=>htmlText(d.name)+' ('+htmlText(d.how)+')').join(', ')+'.':'None of us lies in the crypt yet.')+'</p>'}
  // ---- its family: kin (spouses wed into it, inlaw; children of its blood, parent), lords and its dead by the same fields
  get kinLive(){return (this.kin||[]).filter(k=>!k.dead)}
  // (anyone of it by id: a lord of it living, one of its dead, one of its kin)
  person(id){return id&&(W.lords.find(o=>o.id===id&&o.house===this.id&&!o.gone)||this.dead.find(d=>d.id===id)||(this.kin||[]).find(k=>k.id===id))||null}
  adult(p){return p.born==null||G.day-p.born>=DEATH.house.fam.adult}
  childrenOf(id){return [...this.live,...this.kinLive].filter(p=>p.parent===id)}
  // (a lord's people: his own, else his realm's, as his face is drawn: ui/faces.js Faces.lord)
  raceOf(l){if(l.race)return l.race;const rs=FACS[l.fac||this.fac]?.races||['human'];return rs[Rng.seedOf('face:'+l.name)%rs.length]||'human'}
  // (a given name of a people, a woman's or a man's, one no lord alive, none of its dead and none of any house's kin goes by if it can)
  nameFor(race,g,R){const L=(FOLK_NAMES[race]||FOLK_NAMES.human).filter(n=>FOLK_WOMEN.includes(n)===(g==='f')),gv=n=>nameParts(n).given,
      used=new Set([...W.lords.filter(o=>!o.gone).map(o=>gv(o.name)),...this.dead.map(d=>gv(d.name)),...Houses.list.flatMap(h=>h.kinLive.map(k=>k.name))]),free=L.filter(n=>!used.has(n));
    return R.pick(free.length?free:L)}
  addKin(o){(this.kin??=[]).push({id:this.id+'k'+(this.kn=(this.kn||0)+1),kin:true,...o});return this.kin[this.kin.length-1]}
  // (a child of one of its blood: their people, a daughter or a son; born: the day)
  child(p,R,born){const g=R.chance(.5)?'f':'m',race=this.raceOf(p);return this.addKin({name:this.nameFor(race,g,R),gender:g,race,born,parent:p.id})}
  // (one of it wed: a spouse of their people from outside the house, of age)
  // (by: the latest day they may be born, so as to be of age before their eldest child was born)
  wed(p,R,by=G.day){const F=DEATH.house.fam,g=genderOf(p)==='f'?'m':'f',race=this.raceOf(p),s=this.addKin({name:this.nameFor(race,g,R),gender:g,race,born:by-R.int(F.adult,F.adult+F.age[1]),spouse:p.id,inlaw:true,wed:by<G.day?undefined:G.day});p.spouse=s.id;return s}
  // (a lord's family as his house first knows him: a spouse, and children of all ages; your heir (world/legacy.js) has none of it)
  seed(l){if(l.famed)return;l.famed=true;if(l.heir)return;const F=DEATH.house.fam,R=rngOf('houses');
    if(l.spouse||!R.chance(F.wed))return;const ages=Array.from({length:R.int(F.kids[0],F.kids[1])},()=>G.day-R.int(F.age[0],F.age[1]));
    this.wed(l,R,Math.min(G.day,...ages));for(const b of ages)this.child(l,R,b)}
  // (each day: the grown and unwed of its blood may wed, its couples have children; none past cap of it alive; a house whose realm has fallen, none)
  daily(){if(W.dead[this.fac])return;const F=DEATH.house.fam,R=rngOf('houses');for(const l of this.live)this.seed(l);
    const blood=()=>[...this.live,...this.kinLive].filter(p=>!p.inlaw&&!p.held);
    for(const p of blood()){if(this.live.length+this.kinLive.length>=F.cap)return;const s=p.spouse&&this.person(p.spouse);
      if(!p.spouse){if(this.adult(p)&&R.chance(F.marry))this.wed(p,R)}else if(s&&!s.dead&&this.childrenOf(p.id).length<F.most&&R.chance(F.birth))this.child(p,R,G.day)}}
  // (who takes up the place of one of it dead (d): their eldest grown child, else a grown brother or sister, else their spouse, else
  // the eldest grown of its blood; none: one of the realm's people from afar, a cousin of it)
  heirOf(d){const K=this.kinLive,eld=a=>a.filter(k=>this.adult(k)&&!k.inlaw).sort((a,b)=>a.born-b.born)[0];
    return d&&(eld(K.filter(k=>k.parent===d.id))||(d.parent?eld(K.filter(k=>k.parent===d.parent)):null)||K.find(k=>k.id===d.spouse&&this.adult(k)))||eld(K)||null}
  // (one of it dead for good: named in its crypt, and one of it to take up his place)
  // (byYou: put to death or slain by you: the house holds it against you (grudge), its living lords and the next of it, while you live)
  // (away: not dead but gone from it, riding with you or lost with its realm: kept with its dead, but not in its crypt, and no news of a death)
  fell(l,how,byYou,away){if(this.dead.some(d=>d.id===l.id))return;
    this.dead.push({id:l.id,name:l.name,day:G.day,how,lv:l.lv||1,byYou:!!byYou,of:l.succeeded||null,fac:l.fac,race:l.race,gender:genderOf(l),parent:l.parent||null,spouse:l.spouse||null,inlaw:l.inlaw||undefined,born:l.born,kinFace:l.kinFace||undefined,cousin:l.cousin||undefined,away:away||undefined});
    if(!away)Crypt.of(this).honour(l);
    if(byYou){this.grudge={gen:Legacy.fallen,day:G.day,name:l.name,how};for(const o of this.live)changeRel(o,DEATH.house.grudge,'you killed '+l.name+' of '+this.name)}
    if(!W.dead[l.fac]&&FACS[l.fac])this.next={of:l.id,day:G.day+DEATH.house.wait,fac:l.fac,lv:Math.max(1,(l.lv||1)-DEATH.house.lv),...nameParts(l.name)};
    if(!away)worldEvent({text:l.name+' of '+this.name+' is dead ('+how+'). '+cap1(pr(l).his)+' house will bury '+pr(l).him+' at '+(this.seat||'home')+'.',x:l.x,y:l.y,fac:[l.fac],cls:'bad',past:l.name+' died'})}
  get buried(){return this.dead.filter(d=>!d.away)}
  // (a lord's name in the style of the one whose place they take (n: title, tail): the title for a woman or a man, else their given
  // name and the house's own after it ("Shagra Bonecleaver"); one alive of the same name: "of" its seat after it)
  styled(n,given,f,seat){const T=DEATH.house.titles[n.title],nm=(n.title?(T?T[f?1:0]:n.title)+' ':'')+given+(n.tail?' '+n.tail:'');
    return W.lords.some(o=>!o.gone&&o.name===nm)&&seat?nm+' of '+seat.name:nm}
  // (the one who takes up the place: of its blood (raise), else one of the realm's people from afar, a cousin of it)
  succeed(){const n=this.next;if(!n||G.day<n.day)return;this.next=null;if(W.dead[n.fac]||!FACS[n.fac])return;
    const k=this.heirOf(this.dead.find(d=>d.id===n.of));if(k)return this.raise(k,n);
    const R=rngOf('houses'),race=FACS[n.fac].races[R.int(0,FACS[n.fac].races.length-1)]||'human',g=R.chance(.5)?'f':'m',given=this.nameFor(race,g,R),f=g==='f',
      seat=townBy(this.seat)||Spatial.nearest(fiefsOf(n.fac),P.x,P.y);if(!seat)return;
    const l=asParty({id:this.id+'_'+G.day+'_'+this.dead.length,name:this.styled(n,given,f,seat),fac:n.fac,x:seat.x+rint(-8,8),y:seat.y+14,troops:armyOf(n.fac,DEATH.house.men),state:'rest',tgt:seat.name,sd:0,cool:0,dead:false,gone:false,back:0,house:this.id,gender:g,succeeded:n.of||null,race,cousin:true});
    // (his skills made as any lord's: realms.js lordStats; then the level he comes to it with)
    return this.install(l,n,seat)}
  // (one of its kin a lord now (n: the place, from fell): their own name and face, under the title fitting them, at its seat)
  raise(k,n){const seat=townBy(this.seat)||Spatial.nearest(fiefsOf(n.fac),P.x,P.y);if(!seat)return null;
    this.kin=this.kin.filter(o=>o!==k);const {kin:_,...rec}=k;
    const l=asParty({...rec,name:this.styled(n,k.name,k.gender==='f',seat),fac:n.fac,x:seat.x+rint(-8,8),y:seat.y+14,troops:armyOf(n.fac,DEATH.house.men),state:'rest',tgt:seat.name,sd:0,cool:0,dead:false,gone:false,back:0,house:this.id,succeeded:n.of||null,famed:true,kinFace:true});
    if((this.known||[]).includes(l.id))KNOWLEDGE.lord(l);return this.install(l,n,seat)}
  // (a new lord of it in the world: his skills as any lord's (realms.js lordStats), the level he comes to it with, the grudge it holds)
  install(l,n,seat){lordStats(l);l.lv=n.lv;W.lords.push(l);
    if(this.grudged())changeRel(l,Math.round(DEATH.house.grudge*(this.grudge.half?DEATH.kin.rel:1)),(this.grudge.half?'your kin':'you')+' killed '+this.grudge.name+' of '+this.name);
    worldEvent({text:l.name+' takes up the place of '+this.name+' at '+seat.name+'.',x:seat.x,y:seat.y,fac:[n.fac],post:false,kind:''});return l}
}
const Houses={list:[],n:0,
  byId(id){return this.list.find(h=>h.id===id)||null},
  // (the houses you know one of, the rule on: a house founded for each lord you know, as you look them up)
  known(){if(!DEATH.on)return [];for(const l of W.lords)if(!l.gone&&!l.dead&&KNOWLEDGE.knowsLord(l))LordHouse.of(l);return this.list.filter(h=>h.knownAny)},
  // (a lord gone from his house alive, the rule on: one who rides with you now (world/captives.js), the lords of a realm that has
  // fallen (world/realms.js): kept with its dead but not in its crypt; one left, the next of it takes up his place)
  away(l,how){if(!DEATH.on||!l||l.gone)return;LordHouse.of(l).fell(l,how,false,true)},
  // a lord dead for good (how: 'put to death', 'slain'), with the rule on
  died(l,how,byYou){if(!DEATH.on||!l)return;LordHouse.of(l).fell(l,how,byYou)},
  // (his army beaten: now and then he dies on the field, gone for good; by you (byYou), his house's grudge)
  slain(l,byYou){if(!DEATH.on||!l||l.gone||Math.random()>=DEATH.house.slain)return false;Object.assign(l,{dead:true,gone:true,back:1e9,troops:[],inside:null});this.died(l,'slain in battle',byYou);return true},
  // (a lord's house in a line: its name, seat, its dead, a grudge against you; make: found it now if it has none, the rule on)
  tagOf(l,make){const h=l.house&&this.byId(l.house)||(make&&DEATH.on&&!l.gone?LordHouse.of(l):null);if(!h)return '';
    return '<small>'+htmlText(h.name)+(h.seat?', seat '+htmlText(h.seat):'')+(h.buried.length?', '+h.buried.length+' in its crypt':'')+(h.grudged()?', <span class="bad">bears you a grudge: '+(h.grudge.half?'your kin':'you')+' killed '+htmlText(h.grudge.name)+'</span>':'')+'</small>'},
  hour(){if(!DEATH.on)return;const day=this.day!==G.day;this.day=G.day;for(const h of this.list){h.succeed();if(day)h.daily()}},
  save(){return this.list.length?{n:this.n,list:this.list,day:this.day}:undefined},
  load(v){this.n=v?.n||0;this.day=v?.day;this.list=(v?.list||[]).map(o=>new LordHouse(o))}
};
/* a house's crypt at its seat (a kind of Remains: world/death.js): a stone mausoleum, the realm's banner over its door, its dead named
   on its page. Pay your respects (once a day): the house's living lords think the better of you (DEATH.house.respect) */
class Crypt extends Remains{
  static of(h){let c=Remains.list.find(o=>o.crypt&&o.house===h.id);if(c)return c;const t=townBy(h.seat)||Spatial.nearest(fiefsOf(h.fac),P.x,P.y),p=t?Grave.ground(t.x,t.y,null):{x:P.x,y:P.y};
    c=asCrypt({rm:1,crypt:1,house:h.id,x:p.x,y:p.y,who:h.name,day:G.day,gold:0,items:[]});Remains.list.push(c);RestSite.sync();return c}
  get kind(){return 'crypt'}
  get grave(){return 0}
  get houseOf(){return Houses.byId(this.house)}
  honour(l){this.day=G.day}
  robbable(){return false}
  get name(){return 'Crypt of '+this.who}
  get label(){return 'Crypt'}
  tip(){const h=this.houseOf;return '<b>The crypt of '+htmlText(this.who)+'</b><small>'+(h?h.dead.length+' of its dead lie here'+(FACS[h.fac]?', the '+htmlText(FACS[h.fac].n):''):'')+'</small><span class="act">Click: go there</span>'}
  mapDot(V){return null}
  meet(){G.mode='dialog';G.remains=this;const h=this.houseOf,dead=h?h.buried:[],live=h?h.live:[],paid=this.paid===G.day;if(h)h.learn(dead.map(d=>d.id));
    showPanel('<div class="top"><h2>A crypt</h2><span class="muted">'+htmlText(this.who)+'</span></div>'+
      '<p>A house of stone at '+htmlText(h?.seat||'its seat')+', the banner of '+(h&&FACS[h.fac]?'the '+htmlText(FACS[h.fac].n):'its realm')+' over its door. Their names are cut over it:</p>'+
      '<div class="lab">Here lie</div>'+(dead.length?dead.map(d=>'<p>'+htmlText(d.name)+'<span class="muted">, day '+d.day+', '+htmlText(d.how)+'</span></p>').join(''):'<p class="muted">No one yet.</p>')+
      (live.length?'<p class="muted">Of the house now: '+live.map(l=>htmlText(l.name)).join(', ')+'.</p>':'')+
      nav(['death-leave',null,'Leave'],paid?null:['death-respect',null,'Pay your respects']))}
  respect(){if(this.paid===G.day)return;this.paid=G.day;const h=this.houseOf;for(const l of h?h.live:[])changeRel(l,DEATH.house.respect,'you paid your respects to the dead of '+h.name);
    log('You pay your respects at the crypt of '+this.who+'.'+(h&&h.live.length?' Its lords hear of it.':''),'gold')}
  draw(ents,cam,V){if(!this.inView(V))return;const c=this,S=GraveArt.sprite('crypt',1),t=performance.now()/1000,h=this.houseOf;
    ents.push({x:c.x,ly:c.y,y:c.y-1e5,st:true,f:()=>GraveArt.put(S,S.ground,Math.round(c.x-cam.x),Math.round(c.y-cam.y))});
    ents.push({x:c.x,y:c.y,st:true,f:()=>{const x=Math.round(c.x-cam.x),y=Math.round(c.y-cam.y),col=h&&FACS[h.fac]?FACS[h.fac].col:undefined;ctx.save();GraveArt.put(S,S.cv,x,y,c,col);GraveArt.live(c,x,y,t,darkness()>.35,col);ctx.restore()}})}
}
const asCrypt=asClass(Crypt);
onWorld(()=>{Houses.list=[];Houses.n=0});
Systems.add({name:'houses',order:{hour:167},hour:()=>Houses.hour()});
Saves.add({key:'houses',order:334,defaults:null,save:()=>Houses.save(),load:v=>Houses.load(v)});
/* ---------- resting places (the owner, 2026-11-09: "Can you make it a actual places?"): every grave belongs to a place on the map, a
   site of its own (W.sites, type 'rest'), named, found as places are (its title rising), on the full map and the minimap, its
   page the site window's (its banner: the place as it stands): your family's plot (all your line buried by people), a house's
   crypt, a lone grave or cairn, or remains no one buried. Its graves draw themselves; its page holds what is done there: pray at
   each that still holds anything, take their grave goods, pay your respects at a crypt. sync makes the places for the graves,
   and keeps each where its graves are ---------- */
SITE_TYPES.rest={n:'Resting place',ico:'altar',col:'#d8c890',d:'Where the dead lie, and something of them lingers.',made:true,on:()=>false};// (made in play, never by the world: genSites passes it by)
class RestSite extends Site{
  footing(){return []}// (its graves are walked among: MARCH_FOOT.free rest)
  footSig(){}
  get screen(){return PAGE_SCREEN}
  get scoutable(){return false}
  get empties(){return false}
  // (on the maps once you have seen its ground: every crypt and grave of the world stood on the minimap from the start, on land never
  // seen (the owner, 2026-12-31: "Why minimap expose the icon of unexplored site"))
  known(){return seenAt(this.x,this.y)}
  entry(){return null}// (its graves are walked among: no door, met where you reach it)
  // (its graves: the family's plot, a house's crypt, or one alone)
  members(){const L=Remains.list;return this.kind==='plot'?L.filter(o=>o.grave&&o.plot&&o.plot===this.ref):this.kind==='crypt'?L.filter(o=>o.crypt&&o.house===this.ref):L.filter(o=>o.grave&&!o.plot&&RestSite.keyOf(o)===this.ref)}
  // (a lone grave's own key, kept as it is moved: buried where it lay, or carried away)
  static keyOf(g){return g.key||(g.key=g.who+':'+g.day+':'+(g.n||0))}
  static point(tx,ty){return[(tx+.5)*TILE,(ty+.5)*TILE]}
  placed(){}
  // (its picture: its finest grave's, for the full map; drawn on the map by its graves themselves)
  picture(){const ms=this.members(),order=['tomb','crypt','grave','stone','cairn','small','remains'],g=ms.slice().sort((a,b)=>order.indexOf(a.kind)-order.indexOf(b.kind))[0];
    const S=GraveArt.sprite(g?g.kind:'small',g?.seed||1);return S.cv}
  draw(){}
  view(){const ms=this.members(),ps=[];for(const g of ms){const S=GraveArt.sprite(g.kind,g.seed||1),X=g.x-S.ax*S.k,Y=g.y-S.ay*S.k;ps.push([GraveArt.half(S.ground),X,Y],[GraveArt.half(S.cv),X,Y])}// (the banner lays them a px a game px: their pictures at that size)
    return{key:'rest:'+this.i+':'+ms.length+':'+ms.filter(g=>g.spent).length,x:this.x,y:this.y+8,alt:this.name,ps}}
  box(box){const b=this.bounds();if(b)box(this,b.x0,b.y0,b.x1,b.y1)}
  // (its graves' ground, and the reach your army meets it at (march.js ringReach): from its graves, not a site's picture, which it has
  // none of (its reach was not a number, so walking up to remains, a grave or a crypt opened nothing: the owner, "cant claim it by
  // pressing at the remains"))
  bounds(){const ms=this.members();return ms.length?{x0:Math.min(...ms.map(g=>g.x))-12,y0:Math.min(...ms.map(g=>g.y))-14,x1:Math.max(...ms.map(g=>g.x))+12,y1:Math.max(...ms.map(g=>g.y))+8}:null}
  reachRadius(){const b=this.bounds();return b?boxReach(this,b):REACH}
  tip(){const n=this.members().length;return '<b>'+Discovery.nameOf(this)+'</b><small>'+this.T.n+(this.kind==='plot'?', '+n+' of your line':this.kind==='crypt'?', '+(Houses.byId(this.ref)?.dead.length||0)+' lords':'')+'</small><span class="act">Click: go there</span>'}
  about(){const ms=this.members(),g=ms[0];
    if(this.kind==='plot')return '<p>The plot of the family of '+htmlText(g?.family||Legacy.plot?.family||'your line')+', by '+htmlText(g?.at||'')+': '+ms.length+' of your line lie here, within its low wall.</p>';
    if(this.kind==='crypt'){const h=Houses.byId(this.ref);return '<p>The crypt of '+htmlText(h?.name||'a house')+', at '+htmlText(h?.seat||'its seat')+'. Their names are cut over its door: '+(h?h.buried.map(d=>htmlText(d.name)+' <span class="muted">(day '+d.day+', '+htmlText(d.how)+')</span>').join(', '):'')+'.</p>'}
    return g?'<p>'+(g.unburied?'No one has buried them yet: '+htmlText(g.who)+' lies as they fell, to '+htmlText(g.life?.by||'beasts')+'.'+(g.heir?' Their heir is coming for them.':''):g.words.line.replace('{at}',htmlText(g.at||''))+'here lies '+htmlText(g.who)+', who fell to '+htmlText(g.life?.by||'beasts')+'.')+'</p>':''}
  page(){const ms=this.members(),acts=[];let body=this.about();
    if(this.kind!=='crypt')body+='<div class="lab">Here lie</div>'+ms.map(g=>'<p><b>'+htmlText(g.who)+'</b><span class="muted">, '+g.words.label.toLowerCase()+', fell on day '+g.day+(g.n>1?', the '+ordinal(g.n)+' of your line':'')+', level '+(g.life?.level||0)+'</span>'+
      (g.spent?'<span class="muted">, prayed at</span>':g.xp?'<span class="gold">, '+g.xp+' experience lingers</span>':'')+(g.empty()?'':', with them: '+g.what())+'</p>').join('');
    // (who you are to them and where they lie decide the prayer and the cost of their things; a beast guarding them, nothing: world/claims.js)
    ms.forEach((g,i)=>{const why=Claims.guardWhy(g),kin=Claims.kin(g);if(why)body+='<p class="bad">'+htmlText(why)+'.</p>';
      if(g.grave&&!g.spent&&g.xp>0)acts.push({icon:'altar',label:'Pray for '+htmlText(g.who),act:'site-rest',arg:'pray:'+i,why,facts:[Claims.xp(g)+' experience'+(Claims.on?kin?', of their blood':', no kin of theirs':'')]});
      if(!g.empty())acts.push({icon:'gold',label:'Take what lies with '+htmlText(g.who),act:'site-rest',arg:'take:'+i,why,facts:[g.what(),Claims.costFact(g)].filter(Boolean)});
      if(g.unburied){acts.push({icon:'altar',label:'Bury '+htmlText(g.who)+' here',act:'site-rest',arg:'here:'+i,why,facts:[(g.life?.renown||0)>=DEATH.grave.tiers.cairn?'a cairn over them':'a small grave']});
        const to=townBy(Legacy.plot?.at)||Spatial.nearestHolding(g.x,g.y,t=>!t.gone);if(to)acts.push({icon:'altar',label:'Carry them to '+(Legacy.plot?'the family plot':to.name),act:'site-rest',arg:'plot:'+i,why,facts:['by '+to.name,Claims.on?'the experience more there':''].filter(Boolean)})}
      if(g.crypt)acts.push({icon:'altar',label:'Pay your respects',act:'site-rest',arg:'respect:'+i,why:g.paid===G.day?'Paid today':'',facts:['its living lords think the better of you']})});
    return {body,acts}}
  act(a,arg,done){if(a!=='site-rest')return false;const [k,n]=String(arg).split(':'),g=this.members()[+n];if(!g)return true;const why=Claims.guardWhy(g);if(why&&k!=='respect'){done(why+'.');return true}
    if(k==='pray'){G.site=null;g.pray();return true}
    if(k==='take'){const got=g.take();done(got?'From '+g.who+': '+got+'.'+Claims.took(g):'Nothing you can carry.');return true}
    if((k==='here'||k==='plot')&&g.unburied){Grave.rest(g,null,k);G.site=null;G.mode='world';hidePanel();log('You bury '+g.who+(g.at?' in the family plot at '+g.at:' where they lay')+'.','gold','story');return true}
    if(k==='respect'&&g.crypt){g.respect();done('You pay your respects.');return true}return true}
  // (the places for the graves: each made once, kept where its graves are; its name)
  static sync(){if(!W.sites)return;const want=[];
    for(const at of new Set(Remains.list.filter(o=>o.grave&&o.plot).map(o=>o.plot)))want.push(['plot',at]);
    for(const o of Remains.list){if(o.crypt)want.push(['crypt',o.house]);else if(o.grave&&!o.plot)want.push(['lone',RestSite.keyOf(o)])}
    for(const [kind,ref] of want){let s=W.sites.find(x=>x.type==='rest'&&x.kind===kind&&x.ref===ref);
      let i=RESTSITE_I0+(++Legacy.restN);while(W.sites.some(x=>x.i===i))i=RESTSITE_I0+(++Legacy.restN);
      if(!s){s=siteOf({i,type:'rest',kind,ref,seed:W.sites.length+1,seen:true,cleared:false,back:0,name:'',tx:0,ty:0,x:0,y:0});W.sites.push(s)}
      const ms=s.members();if(!ms.length)continue;s.x=Math.round(ms.reduce((a,g)=>a+g.x,0)/ms.length);s.y=Math.round(ms.reduce((a,g)=>a+g.y,0)/ms.length);s.tx=Math.floor(s.x/TILE);s.ty=Math.floor(s.y/TILE);
      s.name=kind==='plot'?cap1(ms[0].family||Legacy.plot?.family||'your')+' Family Rest':kind==='crypt'?'Crypt of '+(Houses.byId(ref)?.name||'a house'):ms[0].name}
    W.sites=W.sites.filter(x=>x.type!=='rest'||x.members().length)}
}
SITE_CLASS.rest=RestSite;
// (a resting place's number: its own run, far past the world's sites, never used again once a place is gone, so a place found and
// gone never makes a new one known: Legacy.restN, saved)
const RESTSITE_I0=100000;
