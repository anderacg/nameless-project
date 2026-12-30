'use strict';
/* ---------- factions and world sim ---------- */
const makeWorldState=()=>({rel:{},lords:[],dead:{},sites:[],critters:[],caravans:[],folk:[],refugees:[],patrols:[],fights:[],lrel:{},treas:{},tolls:{},exiles:[],monsters:[],mythic:{},ships:[],shops:{},uidN:0,fightN:0});
const W=makeWorldState();
// daily war chance per peaceful pair, scaled so more factions don't mean more wars overall
const FIDS=Object.keys(FACS),WAR_RATE=.05*3/(FIDS.length*(FIDS.length-1)/2),LCAP=18;
// the holdings a realm counts on (lcapOf: short of them, its lords rally more): its share of the world's, as each world goes in
let FIEF0=0;onWorld(()=>{FIEF0=Math.round(TOWNS.length/FIDS.length)});
// holdings you take for yourself belong to 'player'. It is not one of FIDS: it never rolls wars, and it is at war with whoever is hostile to you.
FACS.player={n:'Free Banner',col:'#f0d060',d:'Your own banner and the holdings that fly it.',races:[],lords:[]};
const rk=(a,b)=>a<b?a+'|'+b:b+'|'+a;
/* ---------- a realm (doc/STORY_DESIGN.md §7, wave C): one of FACS, or your own banner ('player': PlayerRealm), over the plain
   maps the world saves, so nothing of it is saved itself:
   - its wars and peace: W.rel, one record a pair {s: 'peace' | 'war' | 'ally', since: the day it began}; W.dead once fallen;
   - how it sees you: your honour with it (P.honor) and its hostility (P.hostile, a Timed view: core/timed.js);
   - its holdings (TOWNS by owner) and its lords (W.lords by fac).
   realmOf(fac) gives it (any value, a missing one too: it then holds nothing and is at war with no one). The day's diplomacy is
   Realm.day (worldDay, first). The old names (relOf, atWar, enemiesOf, fiefsOf, lordsOf, hostileTo, honorWith, addHonor,
   setRel, fallFaction, facRaces, armyOf) are one-line aliases. ---------- */
class Realm{
  constructor(id){
    this.id=id;
  }
  get data(){return FACS[this.id]}
  get name(){return FACS[this.id].n}
  get fallen(){return !!W.dead[this.id]}
  // ---- wars and peace: where it stands with realm g
  relWith(g){return W.rel[rk(this.id,g)]||{s:'peace',since:0}}
  atWar(g){
    if(!this.id||!g||this.id===g)return false;
    return g==='player'?this.hostile():this.relWith(g).s==='war';
  }
  enemies(){return FIDS.filter(g=>this.atWar(g))}
  // a new standing with g, told (worldlog.js: by rider when your employer is one of them, in colour; else as news); a war drags in the allies of each
  // that were at peace with the other (once: chain); the lords of both who are not besieging think again
  setRel(g,s,chain){
    const a=this.id,b=g,prev=this.relWith(b).s;
    W.rel[rk(a,b)]={s,since:G.day};
    const A='the '+FACS[a].n,Bn='the '+FACS[b].n,mine=P.fac===a||P.fac===b;
    const m=s==='war'?'War! '+A[0].toUpperCase()+A.slice(1)+' and '+Bn+' are at war.':s==='ally'?A[0].toUpperCase()+A.slice(1)+' and '+Bn+' form an alliance.':prev==='ally'?'The alliance between '+A+' and '+Bn+' ends.':A[0].toUpperCase()+A.slice(1)+' and '+Bn+' agree to a truce.';
    const [pa,pb]=[a,b].sort();
    worldEvent({text:m,cls:mine?(s==='war'?'bad':'good'):'gold',fac:[a,b],news:[s==='war'?'war':s==='ally'?'ally':'peace',realmsMeet(a,b),{a:pa,b:pb,...(s==='peace'&&prev==='ally'?{ended:1}:{})}],
      past:s==='war'?A+' and '+Bn+' went to war':s==='ally'?A+' and '+Bn+' formed an alliance':prev==='ally'?'the alliance between '+A+' and '+Bn+' ended':A+' and '+Bn+' agreed to a truce'});
    if(s==='war'&&!chain)FIDS.forEach(c=>{
      if(c===a||c===b||W.dead[c])return;
      const C=realmOf(c);
      if(C.relWith(a).s==='ally'&&C.relWith(b).s==='peace')C.setRel(b,'war',1);
      if(C.relWith(b).s==='ally'&&C.relWith(a).s==='peace')C.setRel(a,'war',1);
    });
    if(prev==='war'&&s!=='war'){Prisons.peace(a,b);truceFights(a,b)}// (peace frees their prisoners: world/prisons.js)
    W.lords.forEach(l=>{if(!l.dead&&(l.fac===a||l.fac===b)&&l.state!=='siege')lordThink(l)});
  }
  // one day between it and realm g (after it in FIDS): a peace of six days or more may break into war; a war of eight days or
  // more may end, likelier the longer it lasts, the more lopsided it is, the nearer one is to falling and when one is weary
  // (economy.js); two at war with the same realm may ally, and allies with no foe in common part
  dayWith(g){
    const a=this.id,b=g,r=this.relWith(b),age=Clock.daysSince(r.since);
    // (with the realm you rule: their war on you as any, sent as a letter (world/dispatches.js); peace, alliances and your wars by
    // letter too, world/crown.js)
    if(Crown.rules===a||Crown.rules===b){if(r.s==='peace'&&age>=6&&Math.random()<WAR_RATE)Dispatches.declareOn(Crown.rules===a?b:a);return}
    if(r.s==='peace'&&age>=6&&Math.random()<WAR_RATE)this.setRel(b,'war');
    else if(r.s==='war'&&age>=8&&Math.random()<Math.min(.35,.04+(age-8)*.01+(Math.abs(fiefsOf(a).length-fiefsOf(b).length)>=2?.08:0)+(Math.min(fiefsOf(a).length,fiefsOf(b).length)<=1?.25:0)+(econWeary(a)||econWeary(b)?.12:0)))this.setRel(b,'peace');
    else if(r.s==='peace'&&FIDS.some(c=>c!==a&&c!==b&&atWar(a,c)&&atWar(b,c))&&Math.random()<.3)this.setRel(b,'ally');
    else if(r.s==='ally'&&!FIDS.some(c=>c!==a&&c!==b&&atWar(a,c)&&atWar(b,c))&&Math.random()<.2)this.setRel(b,'peace');
  }
  // its last holding lost (at: that holding; involved: you took it): its lords gone for good, its standings dropped, your
  // contract with it ended (your employer's fall you learn at once)
  fall(at,involved){
    const f=this.id,back=Crown.fell(f);// (yours: your rule over; a broken-off realm's lords back to the one it left: world/crown.js)
    W.dead[f]=true;
    // (its lords' houses keep them, gone with it: world/lineage.js Houses.away)
    for(const l of W.lords)if(l.fac===f&&!l.gone){if(back){Crown.moveLord(l,back);continue}Houses.away(l,'lost with the fall of the '+this.name)}
    W.lords.forEach(l=>{if(l.fac===f){l.dead=true;l.gone=true}});
    FIDS.forEach(g=>{if(g!==f)delete W.rel[rk(f,g)]});
    worldEvent({text:'The '+this.name+' has fallen. Its last holding is lost.',cls:'bad',fac:[f],involved:involved||P.fac===f,x:at&&at.x,y:at&&at.y,
      news:at?['realm',at,{fac:f,town:at.name}]:null,past:'the '+this.name+' fell with the loss of its last holding'});
    if(P.fac===f){P.fac=null;log('Your contract ends with the fall of your employer.','bad','war')}
  }
  // ---- how it sees you: your honour with it (-100..100), and whether it is your foe: at war with your employer, or hostile
  // to you for some days of its own
  get honor(){return P.honor[this.id]||0}
  addHonor(n,quiet){
    if(!n||!FACS[this.id])return;
    P.honor[this.id]=clamp(this.honor+n,-100,100);
    if(!quiet)log('The '+this.name+(n>0?' honors you':' resents you')+' ('+(n>0?'+':'')+n+' honor).',n>0?'good':'bad');
  }
  get hostility(){return Timed.of(P,'hostile')}
  hostile(){
    if(!this.id||this.id==='player')return false;
    return (!!P.fac&&atWar(P.fac,this.id))||this.hostility.has(this.id);
  }
  // you turned on it by deed k (a HOSTILITY entry's name, or {days, honor}: its caravan, its watch, its lord): nothing when it is
  // your foe already. True when it turned
  provoke(k,loud){
    if(this.hostile())return false;
    this.wrath(k,loud);
    return true;
  }
  // deed k, your foe already or not: hostile for its days (never fewer than it was), and honour lost (quietly, unless loud)
  wrath(k,loud){
    const d=typeof k==='string'?HOSTILITY[k]:k;
    this.hostility.extend(this.id,d.days);
    this.addHonor(-d.honor,!loud);
  }
  // n of its soldiers slain by you while it is hostile for a deed of yours: so much the longer (HOSTILITY.slain, most); in words
  avenge(n){
    const h=this.hostility;
    if(!n||!h.has(this.id))return '';
    h.extend(this.id,hostileLonger(h.end(this.id),n)-G.day);
    return ' The '+this.name+' will be hostile to you until day '+h.end(this.id)+'.';
  }
  // a deed against its people (conduct.js wrong, c: a CONDUCT entry): honour lost with it (added to cost, the deed's price),
  // its lords think a little less of you, and hostility for c.hostile days
  wronged(t,c,cost){
    if(c.honor){
      this.addHonor(-c.honor,true);
      cost.push('honour with the '+this.name+' −'+c.honor);
      this.lords().filter(l=>!l.dead).forEach(l=>changeRel(l,RELATION.harmRealm,'you wronged the people of '+t.name));
    }
    if(c.hostile&&!this.hostile()){
      this.hostility.extend(this.id,c.hostile);
      log('The '+this.name+' turns hostile to you for '+c.hostile+' days.','bad');
    }
  }
  // ---- its holdings and lords; its peoples (those of its holdings, else its own) and an army of n raised from them
  fiefs(){return TOWNS.filter(t=>this.holds(t))}
  // (a holding of it: its own; the realm you rule, your own holdings too (world/crown.js))
  holds(t){return t.owner===this.id||t.owner==='player'&&!!this.id&&Crown.rules===this.id}
  lords(){return W.lords.filter(l=>l.fac===this.id)}
  // (its armies' peoples: those of its holdings who are its own (FACS races; the owner, 2026-11-07: "check battle map vs the
  // actual faction sprites align": a dwarf town under the Salt League keeps its own guards, but the League's hosts are its elves,
  // humans and orcs); none of them in its holdings, its own peoples)
  races(){
    const own=FACS[this.id].races,rs=[...new Set(this.fiefs().flatMap(t=>t.races))].filter(r=>own.includes(r));
    return rs.length?rs:own;
  }
  army(n){
    const rs=this.races(),a=[],types=[];
    for(let i=0;i<n;i++){
      const c=RACES[rs[rint(0,rs.length-1)]],r=Math.random();
      let type=r<.24?c.melee:r<.36?c.shield:r<.5?UP[c.melee][0]:r<.6?UP[c.shield][0]:r<.76?c.ranged:r<.84?UP[c.ranged][0]:r<.91?c.mage:c.horse;
      if(!types.includes(type)){if(types.length>=ARMY_LIMIT-1)type=types[i%types.length];else types.push(type)}
      a.push(type);
    }
    return a;
  }
  // (whose anger at you runs out today, told: a realm's, unless it is at war with your employer still, and a free folk's)
  static forgive(){
    for(const f of Timed.of(P,'hostile').ending())if(FACS[f]&&!W.dead[f]&&!hostileTo(f))log('The '+FACS[f].n+' is no longer hostile to you.','good','war');
    for(const t of TOWNS)if(!t.owner&&!t.gone&&t.angry===G.day)log('The free folk of '+t.name+' are no longer hostile to you.','good','war');
  }
  // the day's diplomacy: each pair of standing realms, in FIDS order
  static day(){
    this.forgive();
    for(let i=0;i<FIDS.length;i++)for(let j=i+1;j<FIDS.length;j++){
      const a=FIDS[i],b=FIDS[j];
      if(W.dead[a]||W.dead[b])continue;
      realmOf(a).dayWith(b);
    }
  }
}
// your own banner: never in FIDS, it rolls no wars; it is at war with whoever is hostile to you, and never hostile itself
class PlayerRealm extends Realm{
  atWar(g){return !!g&&g!=='player'&&realmOf(g).hostile()}
  hostile(){return false}
}
// (hostile till day end, n more of its men slain: till when; never sooner, and by that no later than HOSTILITY.most days from today)
const hostileLonger=(end,n)=>Math.max(end,Math.min(G.day+HOSTILITY.most,end+HOSTILITY.slain*n));
const REALMS=new Map();
function realmOf(f){
  let r=REALMS.get(f);
  if(!r){r=f==='player'?new PlayerRealm(f):new Realm(f);REALMS.set(f,r)}
  return r;
}
// (the old names)
const relOf=(a,b)=>realmOf(a).relWith(b);
const atWar=(a,b)=>realmOf(a).atWar(b);
const enemiesOf=f=>realmOf(f).enemies();
const fiefsOf=f=>realmOf(f).fiefs();
const lordsOf=f=>realmOf(f).lords();
const hostileTo=f=>realmOf(f).hostile();
const honorWith=f=>realmOf(f).honor;
const addHonor=(f,n,quiet)=>realmOf(f).addHonor(n,quiet);
const facCol=t=>t.owner?FACS[t.owner].col:'#98a0ba';
const townBy=n=>TOWNS.find(t=>t.name===n);
const besieged=t=>t.besieged();// (the old name: holdings.js Holding)
const nearestOf=(o,list)=>Spatial.nearest(list,o.x,o.y);// (the old name: core/spatial.js)
/* lords grow as you do: a level from what they win in battle (l.lv, l.xp: level x 60 to the next, as yours), renown, and the
   disciplines of command, which rise by use (l.sk: Leadership by winning, Tactics by fighting, Medicine by tending their fallen;
   levels 0-10, (level+1) x 20 to the next, as yours). Their army is capped as yours is: 8 + 3 a level + renown/25 + Leadership
   (+1 for a lord's bearing), and a realm short of holdings rallies 4 more for each it lacks. Lords from older saves are filled in */
const LORD_SK=['lead','tact','med'];
function lordStats(l){if(l.lv)return l;l.lv=rint(2,6);l.xp=0;l.renown=l.lv*8;l.sk={};for(const k of LORD_SK)l.sk[k]={lv:Math.min(SK_MADE,Math.round((Math.floor(l.lv/2)+rint(0,1))*PROF.per)),xp:0};return l}
const lordSkill=(l,k)=>{const s=lordStats(l).sk[k];return s?profPow(s.lv):0};// (in power: profPow)
function lordTrain(l,k,n){leaderOf(l).train(k,n)}
function lordXp(l,n){leaderOf(l).gainXp(n)}// (leaders.js Lord)
// a lord's hiring (doRealms, realms.js): men a unit slot (his slots: lcapOf over it, parties.js LordParty unitSlots), men refilled a unit a
// visit, the shares of his kinds (melee, shield, the rest ranged), and up: a unit's chance a visit to be trained up whole, over its size
const LORD_RECRUIT={men:12,refill:6,melee:.4,shield:.2,up:.7};
const lcapOf=l=>{lordStats(l);return Math.round(9+3*l.lv+Math.floor((l.renown||0)/25)+lordSkill(l,'lead'))+4*Math.max(0,FIEF0-fiefsOf(l.fac).length)};
// how much a lord's Tactics makes his army count for in a fight
const lordTac=ls=>1+.05*Math.max(0,...ls.filter(o=>W.lords.includes(o)).map(o=>lordSkill(o,'tact')));
// a lord who won: experience and renown, and his Leadership and Tactics rise
function lordWins(l,foes){leaderOf(l).won(foes)}// (leaders.js Lord)
const cull=(l,frac)=>{if(l instanceof Party)return l.cull(frac);const r=new TroopRoster({tc:countsOf(l.troops)},'tc');r.cull(frac);l.troops=r.list;return l};
const facRaces=f=>realmOf(f).races();
const armyOf=(f,n)=>realmOf(f).army(n);
// a holding's guards come from its people: each new one is a volunteer (t.vol, the pool you recruit from too) who leaves the
// population for the garrison. A holding needs at least GUARD_FLOOR people left; returns how many it could draft (up to n)
const GUARD_FLOOR=20;
const draftLocals=(t,n)=>t.draft(n);// (holding.js Holding draft)
const canDraft=t=>t.canDraft();
function garList(t){const a=[];for(let i=0;i<t.gar;i++){const c=RACES[t.races[i%t.races.length]];a.push(i%7===6?c.mage:i%3===2?c.ranged:i%4===1?c.shield:i%2?UP[c.melee][0]:c.melee)}return a}
// a holding's first day (holding.js Holding setUp); a generated world's economy setting (doc/WORLD_DESIGN.md §4.1) on its
// first stocks (ECON_STOCK: poor or rich)
const ECON_STOCK={poor:.75,rich:1.3};
const initHolding=t=>t.setUp();
// told when a holding is added or lost while the world runs: fn(t, 'add' | 'gone')
const HOLDING_HOOKS=[],onHolding=fn=>HOLDING_HOOKS.push(fn);
// a holding made while the world runs (founded): its name kept unique, held by its realm (yours unless given), set up as the
// rest were at the start, its lots laid out; added at the end, so every index into TOWNS stays as it was
function addHolding(data){let name=data.name,n=2;while(townBy(name))name=data.name+' '+n++;
  const t=makeHolding({realm:'player',seed:1+Math.max(0,...TOWNS.map(o=>o.seed)),...data,name});TOWNS.push(t);initHolding(t);initLots(t);
  HOLDING_HOOKS.forEach(f=>f(t,'add'));return t}
// a lost holding (a camp burnt or left): never taken out of TOWNS, so LAND's indices hold; gone, no one's, its lots cleared
function loseHolding(t){if(t.gone)return;t.gone=true;t.owner=null;(t.lots||[]).slice().forEach(l=>lotDrop(t,l));HOLDING_HOOKS.forEach(f=>f(t,'gone'))}
function initWorld(){runGen(initWorldSteps())}
// (the same as steps, a holding's lots at a time: the loading screen's, session.js; the owner, 2026-11-14, "the game lags when start")
function* initWorldSteps(){
  TOWNS.forEach(initHolding);lotsReset();for(let i=0;i<TOWNS.length;i++){initLots(TOWNS[i]);yield (i+1)/(TOWNS.length+2)}W.caravans=[];W.folk=[];W.refugees=[];W.patrols=[];W.fights=[];W.lrel={};W.treas={};W.tolls={};W.keeps={};
  W.rel={};W.dead={};W.lords=[];W.exiles=[];W.monsters=[];W.mythic={};
  {const a=FIDS[rint(0,FIDS.length-1)],others=FIDS.filter(x=>x!==a),b=others[rint(0,others.length-1)];W.rel[rk(a,b)]={s:'war',since:1}}
  addMissingLords();yield (TOWNS.length+1)/(TOWNS.length+2);patrolDay();
}
// every faction fields its listed lords (a generated world's when it needs more: WM.lords, doc/WORLD_DESIGN.md D10); also fills
// in lords for factions an older save didn't have
function addMissingLords(){
  FIDS.forEach(f=>(WM.lords&&WM.lords[f]||FACS[f].lords).forEach((n,i)=>{if(W.lords.some(l=>l.name===n||l.name===lordTitled(n))||W.dead[f])return;const own=fiefsOf(f);if(!own.length)return;const h=own[i%own.length];
    W.lords.push(asParty({id:f+i,name:lordTitled(n),fac:f,x:h.x+rint(-8,8),y:h.y+14,troops:armyOf(f,12),state:'rest',tgt:h.name,sd:0,cool:0,dead:false,gone:false,back:0}))}));
}
function setRel(a,b,s,chain){realmOf(a).setRel(b,s,chain)}
/* lords inside: a lord resting at one of his realm's holdings goes in (l.inside = its name). He is off the map, and his
   soldiers stand with the garrison: they defend it in any siege, eat from its stores, and fall with it. He rides out when he
   sets off again; he cannot get into a holding under siege, and does not leave one he is defending. */
const lordsInside=t=>W.lords.filter(l=>!l.dead&&l.inside===t.name);
// (and those of your companions' armies in it: armysiege.js)
const insideTroops=t=>[...lordsInside(t),...ArmySiege.inside(t)].flatMap(l=>l.troops);
// (the holdings of a list a party can walk to (Router.reach: the same land; a lord sent to one across the water walked straight at
// it and stood at the shore for good); nearestReach: the nearest of them, null with none; avoid: one not to choose, by name)
const walkable=(o,L,avoid)=>L.filter(t=>t.name!==avoid&&Router.reach(o,t));
const nearestReach=(o,L,avoid)=>Spatial.nearest(walkable(o,L,avoid),o.x,o.y)||null;
// (a lord shelters as every party does: parties.js shelterWhy, enter, leave. avoid: a holding he could not get to (world/stalls.js))
function lordThink(l,avoid){
  if(l.inside){const h=townBy(l.inside);if(h&&besieged(h)&&h.owner===l.fac){l.state='rest';l.tgt=h.name;return}}
  const own=fiefsOf(l.fac);if(!own.length){l.dead=true;l.gone=true;return}
  if(LordOrders.think(l,avoid))return;// (your order his aim: world/lordorders.js)
  // (each choice among those he can walk to; none of his own he can reach: he rests where he is (tgt none), and thinks again later)
  const mine=walkable(l,own,avoid),foes=walkable(l,TOWNS.filter(t=>atWar(l.fac,t.owner)),avoid),hit=mine.find(besieged);
  if(!mine.length){l.state='rest';l.tgt=null;return}
  if(hit&&l.troops.length>=9){l.state='relieve';l.tgt=hit.name;return}
  if(l.troops.length<9||(!foes.length&&l.troops.length<lcapOf(l)-4)){const open=mine.filter(t=>!besieged(t));l.state='home';l.tgt=Spatial.nearest(open.length?open:mine,l.x,l.y).name;return}// (home to a holding not besieged, if there is one)
  if(foes.length){l.state='march';l.tgt=Spatial.nearest(foes,l.x,l.y).name;return}
  l.state='patrol';l.tgt=mine[rint(0,mine.length-1)].name;
}
// you beat a lord's army: a bounty from your employer, a broken siege, and honor with his enemies (from ON_WIN)
// (take: he is yours to ransom; not (your army all down: resolution.js armyDown), he gets away and rides home to raise another)
function lordWon(l,res,take=true){
  let txt='';worldEmit('lord:routed',{lord:l});if(l.state==='siege'&&townBy(l.tgt))worldEmit('siege:broken',{town:townBy(l.tgt),lord:l});// (the bus: news.js)
  if(P.fac&&atWar(P.fac,l.fac)){res.gold+=40;P.renown+=5;txt+=' Your employer adds a 40 gold bounty.'}
  if(l.state==='siege'){const st=townBy(l.tgt);if(st&&!foeAt(st)){addRep(st.name,10,true);if(st.owner!=='player')addHonor(st.owner,8,true);lordsInside(st).forEach(o=>changeRel(o,RELATION.breakSiege,'you broke the siege of '+st.name));txt+=' You break the siege of '+st.name+'. Its people cheer you in.'}}
  rippleRel(l,RELATION.beatThem,'you beat them in battle');worldEmit('lord:beaten',{lord:l});
  // (now and then he dies in the fighting: gone for good, his house buries him and holds it against you, world/lineage.js)
  // (slain: neither taken nor away. He was also told to get away, and beaten a second time)
  const fell=take&&Houses.slain(l,true);if(fell)txt+=' '+l.name+' falls in the fighting. '+cap1(pr(l).his)+' house will not forget it.';
  else if(take){captureLord(l);log(l.name+' is taken captive. The '+FACS[l.fac].n+' will remember this.',undefined,'war');txt+=' You take '+l.name+' captive: ransom '+pr(l).him+' or let '+pr(l).him+' go (Hero, Party).'}else{defeatLord(l);txt+=getsAway(l.name)}
  FIDS.filter(f=>atWar(f,l.fac)).forEach(f=>addHonor(f,5));addHonor(l.fac,-10);
  return txt;
}
function defeatLord(l,byYou){if(Houses.slain(l,byYou))return;// (now and then slain on the field, gone for good, by you a grudge: world/lineage.js)
  l.inside=null;l.dead=true;l.troops=[];l.back=G.day+4;l.state='rest'}
function fallFaction(f,at,involved){realmOf(f).fall(at,involved)}
// (what t's walls hold against a storm by the dice: its garrison and those inside, its realm the harder to finish, its walls and lines, hunger)
const siegeHold=t=>power(garList(t).concat(insideTroops(t)))*(t.owner==='player'?2.2:1.8+.8*Math.max(0,FIEF0-fiefsOf(t.owner).length))*(1+.15*(wallOf(t)-t.T.wall0))*CASTLE_PLANS.lines.power**CastlePlan.extra(t)*(t.stock&&foodDays(t)<2?.6:1);
// (a storm beaten off: the garrison it cost)
const garWorn=t=>{t.gar=Math.max(2,Math.round(t.gar*.6))};
// (a marshal's siege: all his host's strength there, hosts.js Host.besiegers; each takes his share of the losses)
function resolveSiege(l,t){
  const from={x:l.x,y:l.y},arms=enginesBy(l.sd|0,SIEGE_ENGINE.lord),ls=Host.besiegers(l,t),pa=power(ls.flatMap(o=>o.troops))*lordTac(ls)*(.8+Math.random()*.4),pd=siegeHold(t)*(.8+Math.random()*.4);
  if(pa>pd){ls.forEach(o=>cull(o,clamp(.1+.5*(pd/pa)**2,.05,.6)));if(KeepHold.shut(t))KeepHold.told(l,t);else siegeFalls(l,t)}// (its keep may hold yet: world/keephold.js)
  else{ls.forEach(o=>cull(o,.55));siegeFails(l,t)}
  Scars.storm(t,from,arms,pa>pd);// (what it leaves on the wall)
}
/* (how a siege ends, by the dice (resolveSiege) or by your fight on its walls (world/wallstand.js WallStand): the holding falls
   to lord l; or his assault fails and he falls back) */
function siegeFalls(l,t){
  const mine=t.owner==='player',prev=t.owner;lordWins(l,t.gar||6);lordsInside(t).forEach(o=>{if(!Prisons.take(o,l.fac,t.x,t.y,t))defeatLord(o);worldEvent({text:o.name+' is taken inside the walls of '+t.name+'.',cls:o.fac===P.fac?'bad':'',x:t.x,y:t.y,fac:[o.fac],towns:[t],past:o.name+' was taken inside the walls of '+t.name})});t.owner=l.fac;t.gar=4;l.state='rest';ArmySiege.fell(t);
  // conquest leaves its mark: turmoil for a while, and sometimes the victors sack the place
  Timed.of(t).set('turmoil',8);breach(t);const sacked=Math.random()<.35;if(sacked){Timed.of(t).set('sacked',15);burnEstates(t,2);sackStock(t,.5,.25)}
  worldEmit('holding:taken',{town:t,lord:l,sacked});
  {const F=FACS[l.fac].n,lost=mine?' You have lost your fief.':'';
   worldEvent({text:t.name+' falls to '+l.name+' of the '+F+(sacked?', who sacks it':'')+'.'+lost,cls:l.fac===P.fac?'good':prev===P.fac||mine?'bad':'gold',x:t.x,y:t.y,fac:[l.fac,prev],towns:[t],heard:['fell',t],
     seen:'You see the banners of the '+F+' go up over '+t.name+': it falls to '+l.name+(sacked?', who sacks it':'')+'.'+lost,past:t.name+' fell to '+l.name+' of the '+F,also:(sacked?' '+pr(l).He+' sacked it.':'')+lost})}
  W.lords.forEach(o=>{if(!o.dead&&o!==l&&o.tgt===t.name)lordThink(o)});
  stayFall(t);
  if(!mine&&!fiefsOf(prev).length)fallFaction(prev,t);
}
function siegeFails(l,t){lordXp(l,6);lordTrain(l,'tact',2);garWorn(t);ArmySiege.held(t);worldEmit('siege:broken',{town:t,lord:l});
  worldEvent({text:'The siege of '+t.name+' fails. '+l.name+' falls back.',x:t.x,y:t.y,fac:[t.owner,l.fac],towns:[t],heard:['relieved',t],seen:'You see the siege of '+t.name+' fail. '+l.name+' falls back.',past:'the siege of '+t.name+' failed and '+l.name+' fell back'});lordThink(l)}
// a lord resting at a holding of his realm hires as you do (the owner, 2026-10-31: "same way"): first his short units refilled, a
// man at a time, from the holding's own willing at the price you pay, out of his realm's treasury; then, a unit slot free and
// willing enough, one whole unit; and now and then one of his units trained up, as yours are at its last rank (LORD_RECRUIT):
// one full unit of its new kind at most, the rest staying, room for them needed (a levy of 15 into 6 lancers and 9 levies)
function lordRecruit(l,t){
  const R=partyRoster(l),X=LORD_RECRUIT,pool=()=>Math.min(Math.floor(t.vol||0),Math.floor((t.pop||0)-GUARD_FLOOR));
  for(const g of R.groups.slice()){for(let k=0;k<X.refill&&R.groupRoom(g.type,g.id)>0&&pool()>=1&&payRealm(l.fac,HIRE[g.type]||22,t,1);k++){draftLocals(t,1);R.add(g.type,1,g.id)}}
  if(R.slots<R.groupLimit){const c=RACES[t.races[rint(0,t.races.length-1)]],r=Math.random(),type=r<X.melee?c.melee:r<X.melee+X.shield?c.shield:c.ranged,n=unitSize(type);
    if(pool()>=n&&payRealm(l.fac,(HIRE[type]||22)*n,t,n)){draftLocals(t,n);R.add(type,n,'new')}}
  // (his new unit a fresh one, its rank his army's (world/armyranks.js); a split's in a free unit slot, else not that kind: core/army.js
  // ArmyRoster#upgradeCount)
  // (a lord over his unit slots converts nothing till he is within them: the remove-then-add below would lose the men, the add refused)
  {const g=R.groups.find(g=>UP[g.type]&&Math.random()<X.up/unitSize(g.type));if(g&&R.slots<=R.groupLimit){const u=UP[g.type].filter(k=>!R.upgradeSplits(g,k)||R.slots<R.groupLimit);
    if(u.length){const to=u[rint(0,u.length-1)],n=R.upgradeCount(g,to);R.remove(g.type,n,g.id);R.add(to,n,'new')}}}
}
// (those inside t ride out at its besiegers: lords, and your companions' armies told to defend it)
function sallyOut(t,sal,them){sal.forEach(o=>{o.inside=null;o.x=t.x;o.y=t.y+12;if(o.mapKind==='lord'){o.state='rest';o.tgt=t.name}});startFight(sal,them);
  const who=sal.map(o=>o.name||ArmyOrders.name(o)).join(' and ');worldEvent({text:who+' ride'+(sal.length>1?'':'s')+' out of '+t.name+' to break the siege.',x:t.x,y:t.y,fac:[t.owner,...sal.map(o=>o.faction)],towns:[t],
    was:Math.hypot(t.x-P.x,t.y-P.y)<vis()*1.5||t.owner===P.fac||t.owner==='player'||them.some(o=>o.mine),past:who+' rode out of '+t.name+' to break the siege'})}
function worldDay(){
  Realm.day();// (wars and peace)
  // the realms refill their garrisons a guard a day, paid from the treasury and drafted from the holding's own people
  TOWNS.forEach(t=>{const cap=Math.round(t.T.gar*(Timed.of(t).has('sacked')?.5:1));if(t.owner&&t.owner!=='player'&&!besieged(t)&&t.gar<cap&&canDraft(t)&&payRealm(t.owner,6,t,1)&&draftLocals(t,1))t.gar++});
  for(const l of W.lords){
    if(l.gone)continue;
    if(l.dead){
      if(G.day<l.back)continue;const own=fiefsOf(l.fac);if(!own.length){l.gone=true;continue}
      const open=own.filter(t=>!besieged(t));if(!open.length)continue;// (none raised outside barred gates, beside the besiegers: when one is free)
      const h=open.slice().sort((a,b)=>(b.vol||0)-(a.vol||0))[0];ensureEcon(h);const can=Math.min(9,Math.floor(h.vol||0),Math.floor((h.pop||0)-GUARD_FLOOR));if(can<3||!payRealm(l.fac,90,h,9))continue;
      const raised=[];for(let i=draftLocals(h,can);i>0;i--){const c=RACES[h.races[rint(0,h.races.length-1)]];raised.push(Math.random()<.6?c.melee:c.ranged)}
      delete l.campaignRank;Object.assign(l,{dead:false,x:h.x,y:h.y+14,troops:raised,state:'rest',tgt:h.name,cool:3});if(!l.shelterWhy(h))l.enter(h);
      worldEvent({text:l.name+' raises a new army at '+h.name+'.',x:h.x,y:h.y,fac:[l.fac],towns:[h],news:['army',h,{lord:l.name,fac:l.fac,town:h.name,n:raised.length}],past:l.name+' raised a new army at '+h.name});continue;
    }
    if(l.with)continue;// (in a marshal's host: his aims are theirs, his siege theirs: hosts.js)
    const t=townBy(l.tgt);
    if(l.state==='siege'){if(!t||!atWar(l.fac,t.owner)){lordThink(l);continue}if(inFight(l))continue;
      if(t.stock&&foodStock(t)<=0)worldNews('starving',t,{town:t.name,fac:t.owner});// (its stores run dry: news only, worldlog.js)
      // the lords inside sally out when they are a match for the besiegers
      const sal=[...lordsInside(t).filter(o=>!o.fight&&atWar(o.fac,l.fac)),...ArmySiege.sallies(t,l)],them=siegeLordsAt(t).filter(o=>!o.fight);
      if(sal.length&&power(sal.flatMap(o=>o.troops))>=.9*power(them.flatMap(o=>o.troops))){sallyOut(t,sal,them);continue}
      if(!SupplyLines.feed(l,t,l))continue;// (hungry: his days stand still, or he lifted the siege: world/supplylines.js)
      if(KeepHold.on(t)){KeepHold.day(l,t);continue}// (its walls his, its keep holding: the stair, not the walls again, world/keephold.js)
      if(++l.sd>=CastlePlan.siegeDays(t)&&!WallStand.call(l,t))resolveSiege(l,t);continue}// (you inside its walls: yours to fight, world/wallstand.js)
    if(l.state==='rest'&&t&&realmOf(l.fac).holds(t))lordRecruit(l,t);
    if(l.state==='rest'||Math.random()<.35)lordThink(l);
  }
}
// each moment on the map: LordBrain (brains.js)
function lordMeet(l,topic){
  KNOWLEDGE.sight(l);
  if(hostileTo(l.fac)&&!lordSpares(l))return cornered(l,'lord')&&!seamless({kind:'lord',ref:l})?parley(l,'lord'):startEncounter({kind:'lord',ref:l,list:l.troops.slice()});// (seamless: no talk, the fight at once: SEAMLESS)
  // (a great lord who will not see you yet: his steward's word, world/gates.js)
  if(!topic&&!(G.enc&&G.enc.kind==='lord'&&G.enc.ref===l)){const g=Gates.audience(l);if(!g.ok)return Gates.showSteward(l,g)}
  const talk=G.mode==='dialog'&&G.enc&&G.enc.kind==='lord'&&G.enc.ref===l&&G.enc.talk||{};
  G.enc={kind:'lord',ref:l,talk};G.mode='dialog';P.tx=null;
  // (the talk: story/conversation.js; its answers kept on the visit's talk, said once each)
  const cv=talk.cv||(talk.cv=new Conversation(new LordSpeaker(l)));cv.again=()=>lordMeet(l);
  if(topic==='rumours'&&talk.rumours==null){talk.rumours=rumourSay(rumourSource('lord',l.id,l,{fac:l.fac,from:l.name}))||'I have heard nothing new.';cv.say(talk.rumours)}
  if(topic==='house'&&talk.house==null&&DEATH.on){const h=LordHouse.of(l);talk.house=h.tell(l);if(talk.house)cv.say(talk.house,true)}
  if(topic==='lords'&&talk.lords==null){talk.lords=lordTies(l,false)||'<p>I have no other lords to speak of.</p>';KNOWLEDGE.hear(talk.lords);cv.say(talk.lords,true);
    // (and their manner: their tempers known to you from now: story/conversation.js)
    const named=[...lordFriends(l).filter(o=>!o.dead).slice(0,3),...lordRivals(l).filter(o=>!o.dead).slice(0,3)];if(named.length){named.forEach(o=>{TalkMemory.of('lord:'+o.id).temper=true});cv.say(DIALOGUE.tells.replace('{list}',named.map(o=>htmlText(o.name)+' is '+new LordSpeaker(o).temper()).join(', ')),true)}}
  cv.show({body:cv.sp.body(talk),close:['lord-leave',null,'Leave']});
}
// its work in the world's day and frame (core/systems.js)
Systems.add({name:'realms',order:{day:30},day:worldDay});
