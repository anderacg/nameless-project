'use strict';
/* ---------- the land defended: the wilds are dangerous, the lands are defended (the owner, 2026-10-19; numbers: data/factions.js
   DEFEND). Beasts make their lairs in the wilds and bands take to the roads away from where people live (monsters.js lairLand,
   world.js spawnBandit); a beast falls on a band it meets, and the band fights back (monsters.js beastMeets: a fight on the map,
   fights.js). A threat on a holding's land that its watch, or the holding or one of its estates, has in sight brings the watch
   out after it, when the watch can beat it (PatrolBrain runs it down: p.hunt, its uid). A lord at or near home rides at one that
   comes near a holding or estate of his realm on its land, when he can beat it, and goes back to what he was doing after
   (LordBrain: l.defend, its uid; l.defX, l.defY where he set out; l.defT when he may look again). Estate guards stay as they
   are (estates.js GUARDS). Wild game (critters.js) is no threat.
   LandDefence (doc/STORY_DESIGN.md §7, wave D) is the service: its state (check: the time to its next look over the land) and
   its system, 'land defence' (core/systems.js: each moment on the map, after the change of the watch, before the patrols'
   own moments). The old names (isThreat, threats, canBeat, homeDist, watchOut, watchPower, huntable, patrolPrey, watchAt,
   lordAtHome, lordRides, lordDefended, lordDefends, landDefence) are aliases. ---------- */
// at or near home: in his realm's business at home (resting, going home, riding his lands)
const HOME_STATES=['rest','home','patrol'];
const LandDefence={
  // the map's time to the next look over the land (from 0 again in a new game or a load, as the watches' timer: never the last
  // game's)
  check:0,
  // the threats as they stand this moment, filed by place (look; null: none filed, prey scans them all)
  grid:null,
  // a threat: a band or a beast, out of any fight, not one a quest set out, nor a mythic beast (it ravages armies its own way)
  isThreat(o){
    return !!o&&!o.qid&&!o.fight&&!o.gone&&(o.mapKind!=='monster'||fightsOnMap(o));
  },
  // every threat on the map: the bands, then the beasts
  threats(){
    return [...bandits,...W.monsters.map(asMonster)].filter(o=>this.isThreat(o));
  },
  // can a defender of strength pw beat it (its own power: monsters.js, parties.js)
  canBeat(pw,o){
    return pw>=o.power()*DEFEND.edge;
  },
  // (a threat after you: hostile to you, within DEFEND.withYou of you, you out on the map; the watch weighs your army with its own)
  afterYou(o){
    return !!o&&!P.stay&&!heroKept()&&!P.inside&&!B&&armyRelation(o,P)<0&&Math.hypot(o.x-P.x,o.y-P.y)<DEFEND.withYou;
  },
  // (a defender's strength against o: its own, and yours with it when o is after you)
  sidePower(pw,o){
    return pw+(this.afterYou(o)?partyPower():0);
  },
  // how near (x, y) is to where a holding's people live: its centre or one of its estates (territory.js homesOf)
  homeDist(t,x,y){
    return Math.min(...homesOf(t).map(o=>Math.hypot(o.x-x,o.y-y)));
  },

  /* the watch (world/patrols.js Watches) */
  // a threat its watch may run down: still there to fight, on its land (patrols.js patrolLand), and one it can beat
  huntable(p,o){
    return this.isThreat(o)&&o.here()&&patrolLand(p,o.x,o.y)&&this.canBeat(this.sidePower(p.power(),o),o);
  },
  // what a watch runs down (PatrolBrain): the threat its holding set it on, else one on its land in its own sight (the first in
  // the threats' order: from the grid look filed them in this moment, which answers as the scan of them all does; one that
  // has since gone into a fight or away fails huntable, wherever it stands)
  prey(p){
    const h=p.hunt&&partyBy(p.hunt);if(h&&this.huntable(p,h))return h;p.hunt=null;
    return (this.grid?this.grid.within(p.x,p.y,PATROL.see):this.threats()).find(o=>Math.hypot(o.x-p.x,o.y-p.y)<PATROL.see&&this.huntable(p,o))||null;
  },
  // a threat on a holding's land (hd: how near its homes): seen by its watch or from its homes, and one the watch can beat, it
  // sends the watch on duty out (if it can go) and sets it on the threat, unless it already hunts another
  watchAt(t,o,hd){
    const w=t.watch,p=w.out(),you=this.afterYou(o);if(!(hd<DEFEND.see||you||p&&Math.hypot(p.x-o.x,p.y-o.y)<PATROL.see)||!this.canBeat(this.sidePower(w.power(),o),o))return;
    if(!p)w.send();const q=p||w.out();if(!q||q.fight)return;
    const cur=q.hunt&&partyBy(q.hunt);if(!(cur&&this.huntable(q,cur)))q.hunt=uidOf(o);
  },

  /* the lords */
  // at or near home: in his realm's business at home, not fighting nor shut in a siege, not resting from a sortie, within
  // DEFEND.home of one of his realm's holdings
  lordAtHome(l){
    return !l.dead&&!l.fight&&!l.defend&&!l.aid&&HOME_STATES.includes(l.state)&&!((l.defT||0)>worldTime())&&!(l.inside&&besieged(townBy(l.inside)))&&fiefsOf(l.fac).some(t=>Math.hypot(t.x-l.x,t.y-l.y)<DEFEND.home);
  },
  lordRides(l,o,t){
    if(l.inside)l.leave();l.defend=uidOf(o);l.defX=l.x;l.defY=l.y;
    // (word of it: seen, or you are in t; no rider, no news: the fight it starts brings its own, fights.js)
    worldEvent({text:l.name+' rides out against the '+o.label().toLowerCase()+' near '+t.name+'.',x:l.x,y:l.y,fac:[l.fac,t.owner],towns:[t],post:false,kind:'',
      was:l.fac===P.fac||t.owner==='player'||Math.hypot(l.x-P.x,l.y-P.y)<vis()*1.5});
  },
  // on the road (marching, going home, riding his lands, resting outside): a beast within DEFEND.pass he can beat, wherever it
  // is, he turns on it (l.defend, l.defWild: no land of his needed); a band too, and a caravan of a realm at war with his
  // (ROAD_FOES)
  onRoad(l){
    return !l.dead&&!l.fight&&!l.defend&&!l.aid&&!l.inside&&['march','home','patrol','rest'].includes(l.state)&&!((l.defT||0)>worldTime());
  },
  lordPasses(l){
    if(!this.onRoad(l))return false;const R=ROAD_FOES.on,near=o=>Math.hypot(o.x-l.x,o.y-l.y)<DEFEND.pass&&this.canBeat(l.power(),o);
    const o=(this.grid?this.grid.within(l.x,l.y,DEFEND.pass):this.threats()).find(o=>(o.mapKind==='monster'||R)&&this.isThreat(o)&&near(o))||
      R&&W.caravans.find(c=>this.prize(l,c)&&near(c));
    if(!o)return false;l.defend=uidOf(o);l.defWild=true;l.defX=l.x;l.defY=l.y;return true;
  },
  // (a caravan a lord falls on: on its way, out of any fight, of a realm at war with his, or yours when his realm is hostile to you)
  prize(l,c){
    return !!c&&c.mapKind==='caravan'&&!c.gone&&!c.idle&&!c.fight&&armyRelation(l,c)<0;
  },
  // a fight within ROAD_FOES.aid of a lord on the road where his foes set on a caravan of his realm or a friend's: he rides to it
  // (l.aid: its id; l.defX, l.defY where he set out) and joins it on the caravan's side when near (fights.js updateArmyFight)
  lordSeesAid(l){
    if(!ROAD_FOES.on||!this.onRoad(l))return false;
    const f=W.fights.find(f=>Math.hypot(f.x-l.x,f.y-l.y)<ROAD_FOES.aid&&this.aidSide(f,l)>=0);
    if(!f)return false;l.aid=f.id;l.defX=l.x;l.defY=l.y;return true;
  },
  // (the side of fight f he would take, one with a caravan of his realm or a friend's on it; -1: none)
  aidSide(f,l){
    const s=sideFor(f,l);return s>=0&&s<f.sides.length&&sideParties(f,s).some(o=>o.mapKind==='caravan'&&armyRelation(l,o)>0)?s:-1;
  },
  // a lord's moment while he rides to aid (LordBrain): on to the fight while it is on, the caravan's side still his and within
  // his leash; true while he does
  lordAids(l,d){
    if(inFight(l))return false;
    const f=W.fights.find(f=>f.id===l.aid);
    if(!f||this.aidSide(f,l)<0||Math.hypot(f.x-l.defX,f.y-l.defY)>DEFEND.leash){l.aid=null;l.defT=worldTime()+DEFEND.cool;return false}
    if(l.inside)l.leave();
    const sp=moveStep(lordSpeed(l),d);Router.travel(l,f,sp)||walk(l,f.x-l.x,f.y-l.y,Math.min(Math.hypot(f.x-l.x,f.y-l.y),sp));
    return true;
  },
  // done (the threat beaten, gone or out of reach): back to what he was doing, and no new sortie for DEFEND.cool
  lordDefended(l){
    l.defend=null;l.defWild=false;l.defT=worldTime()+DEFEND.cool;
  },
  // a lord's moment while he rides out (LordBrain): after the threat while it is there to fight on his realm's land, within his
  // leash and while home's business is still his; true while he does (his brain does nothing else)
  lordDefends(l,d){
    if(inFight(l))return false;
    const o=partyBy(l.defend),t=o&&landHold(o.x,o.y),wild=l.defWild;
    if(!(this.isThreat(o)||wild&&this.prize(l,o))||!wild&&(!t||t.owner!==l.fac||!HOME_STATES.includes(l.state))||Math.hypot(o.x-l.defX,o.y-l.defY)>DEFEND.leash){this.lordDefended(l);return false}
    if(l.inside)l.leave();
    const sp=moveStep(lordSpeed(l),d);Router.travel(l,o,sp)||walk(l,o.x-l.x,o.y-l.y,Math.min(Math.hypot(o.x-l.x,o.y-l.y),sp));
    if(Math.hypot(o.x-l.x,o.y-l.y)<12)startFight([l],[o]);
    return true;
  },

  /* every DEFEND.look of the map's time: each threat on a holding's land, its watch; and, near one of its homes, the first lord
     of its realm at home within reach who can beat it */
  // (each moment, first: the threats filed in a grid for the watches' moments after it, brains.js movePatrols: Spatial.index)
  look(d){
    this.grid=Spatial.index(this.threats(),64);
    if((this.check-=d)>0)return;this.check=DEFEND.look;
    for(const t of TOWNS)if(this.atYou(t)&&GuardTalk.roused(t)&&!((this.rest.get(t)||0)>worldTime()))this.sally(t,P);
    const lords=W.lords.filter(l=>this.lordAtHome(l));
    for(const o of this.threats()){const t=landHold(o.x,o.y);if(!t||!t.owner||ruined(t)||besieged(t))continue;const hd=this.homeDist(t,o.x,o.y);
      this.watchAt(t,o,hd);worldEmit('land:threat',{town:t,foe:o});// (talk of it: the bus, news.js)
      if(hd<DEFEND.near){const l=lords.find(l=>!l.defend&&l.fac===t.owner&&Math.hypot(l.x-o.x,l.y-o.y)<DEFEND.ride&&this.canBeat(l.power(),o))||this.lodged(t,o);
        if(l)this.lordRides(l,o,t);else this.sally(t,o)}}
  },
  // (a lord lodged in t who can beat o, on no war business (SALLY.busy): he rides out at it as from the road (l.defWild: his leash
  //  alone holds him); null: none)
  lodged(t,o){
    if(!SALLY.on||besieged(t))return null;const l=W.lords.find(l=>l.inside===t.name&&!l.dead&&!SALLY.busy.includes(l.state)&&!l.fight&&!l.defend&&!l.aid&&l.fac===t.owner&&!((l.defT||0)>worldTime())&&this.canBeat(l.power(),o));
    if(l)l.defWild=true;return l||null;
  },
  // (you, a foe of holding t's, in sight of its homes or told of (alarm): what brings its garrison out at you (sally: p.you) and keeps it after you
  //  (PatrolBrain); rest: when each may ride at you again)
  rest:new WeakMap(),
  // (one of t's guards who got away from you is in and has told them (guardrun.js): for GUARD_TALK.run.alarm of the map's time they
  //  know of you out of their homes' sight too)
  told:new WeakMap(),
  alarm(t){
    if(t.owner)this.told.set(t,worldTime()+GUARD_TALK.run.alarm);
  },
  atYou(t){
    return !!t.owner&&t.owner!=='player'&&!P.stay&&!heroKept()&&hostileTo(t.owner)&&Math.hypot(t.x-P.x,t.y-P.y)<DEFEND.leash*3&&((this.told.get(t)||0)>worldTime()||this.homeDist(t,P.x,P.y)<DEFEND.see*(hiddenAt(P.x,P.y)?.55:1));
  },
  /* (a sortie of t's garrison after o (SALLY): none while one is out, nor while its watch out can beat it; the fewest men of its
     garrison who can, out of its gate as its watch goes, set on o (p.hunt); home when o is beaten or gone, its men back in the
     garrison and none lost to the watch (Watches back: p.sally)) */
  sally(t,o){
    const X=SALLY;if(!X.on||!t.owner||besieged(t)||ruined(t)||W.patrols.some(p=>p.sally&&p.home===t.name&&!p.gone))return;
    const w=t.watch,p=w.out();if(p&&!p.fight&&this.canBeat(this.sidePower(p.power(),o),o))return;
    const most=Math.min(Math.floor(t.gar*X.share),t.gar-Math.max(X.keep,t.T.patrol.keep));let list=null;
    for(let n=Math.min(X.min,most);n>0&&n<=most;n=n>=most?most+1:Math.min(most,n+X.step)){const L=garList({...t,gar:n});if(this.canBeat(this.sidePower(rating(L),o),o)){list=L;break}}
    if(!list)return;t.gar-=list.length;const you=o===P;if(you)this.rest.set(t,worldTime()+X.again);
    const q=asParty({pt:true,sally:true,watch:watchNow(),home:t.name,fac:t.owner,troops:list,sent:list.length,x:t.x+rint(-6,6),y:t.y+14,wx:null,wy:null,cool:0,dir:1,...(you?{you}:{hunt:uidOf(o)})});
    W.patrols.push(q);GateFile.out(q,t);// (out of the gate, a man after another: gatefile.js)
    worldEvent({text:'The garrison of '+t.name+' sallies out against '+(you?'you':'the '+o.label().toLowerCase())+'.',x:t.x,y:t.y,fac:[t.owner],towns:[t],post:false,kind:'',
      was:t.owner===P.fac||t.owner==='player'||Math.hypot(t.x-P.x,t.y-P.y)<vis()*1.5});
  }
};
onWorld(()=>{LandDefence.check=0;LandDefence.grid=null;LandDefence.rest=new WeakMap();LandDefence.told=new WeakMap()});
// the old names
const isThreat=o=>LandDefence.isThreat(o);
const threats=()=>LandDefence.threats();
const canBeat=(pw,o)=>LandDefence.canBeat(pw,o);
const homeDist=(t,x,y)=>LandDefence.homeDist(t,x,y);
const watchOut=t=>Watches.of(t).out();
const watchPower=t=>Watches.of(t).power();
const huntable=(p,o)=>LandDefence.huntable(p,o);
const patrolPrey=p=>LandDefence.prey(p);
const watchAt=(t,o,hd)=>LandDefence.watchAt(t,o,hd);
const lordAtHome=l=>LandDefence.lordAtHome(l);
const lordRides=(l,o,t)=>LandDefence.lordRides(l,o,t);
const lordDefended=l=>LandDefence.lordDefended(l);
const lordDefends=(l,d)=>LandDefence.lordDefends(l,d);
const landDefence=d=>LandDefence.look(d);
// its work in the world's frame (core/systems.js): after the change of the watch (patrols.js), before the patrols' moments
// (brains.js)
Systems.add({name:'land defence',order:{frame:102},frame:d=>LandDefence.look(d)});
