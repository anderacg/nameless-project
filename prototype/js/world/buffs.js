'use strict';
/* ---------- your units' upgrades (data/buffs.js BUFFS; the owner, 2026-10-31: the tech tree "tied to holdings, you have to visit the
   workshop/smith or relevant buildings for upgrades"; "tied to unit group not individual unit (except group of 1)"): each of your
   troop groups keeps its own (g.buffs: [{id, from: where it was bought}]), a group of one, your hero or a companion, his own
   (P.unitBuffs, by 'hero' or 'comp_id'). A building of a holding offers those whose at is its place and whose need it meets (offer);
   bought there for the whole group, at its price a man (buy); new men refilling a group pay for its upgrades too (perMan: the
   hiring desk); upgraded into another kind, a group keeps them, one that no longer fits its kind kept but idle (fits); two merged
   keep only what both had (core/army.js). In battle each of your soldiers takes his group's (buffUnit, once) ---------- */
const Buffs={
  // (a group's upgrades, by its id: a troop group's, its wounded's while all are down; a group of one's. Only make (a purchase)
  // keeps a list on it: a look leaves none behind, so a group or your hero with none saves and fights as before)
  rec(id,make){if(id==='hero'||String(id).startsWith('comp_')){const U=make?P.unitBuffs||(P.unitBuffs={}):P.unitBuffs||{};return U[id]||(make?U[id]=[]:[])}
    const g=partyRoster(P).groups.find(x=>x.id===id)||(P.woundedGroups||[]).find(w=>w.id===id);return g?g.buffs||(make?g.buffs=[]:[]):null},
  list(id){return (this.rec(id)||[]).filter(x=>BUFFS[x.id])},
  has(id,b){return this.list(id).some(x=>x.id===b)},
  // (the kind of a group: its troops', your hero's, a companion's; and its numbers, a character's his own)
  kindOf(id){return id==='hero'?charOf(P).key:String(id).startsWith('comp_')?charOf(compInit(id.slice(5)),id.slice(5)).key:(partyRoster(P).groups.find(x=>x.id===id)||(P.woundedGroups||[]).find(w=>w.id===id))?.type},
  statsOf(id){return id==='hero'?charOf(P).stats():String(id).startsWith('comp_')?charOf(compInit(id.slice(5)),id.slice(5)).stats():ST[this.kindOf(id)]},
  // (its men: a troop group's fit and wounded; a group of one, one)
  men(id){if(id==='hero'||String(id).startsWith('comp_'))return 1;const r=partyRoster(P),g=r.groups.find(x=>x.id===id);return (g?g.count:0)+r.wounded(id)},
  // (does buff b improve kind k (s: its numbers, a character's his own))
  fits(b,k,s=ST[k]){const w=b.who||{};if(!s)return false;
    return (!w.armoured||armourable(k,s))&&(!w.armed||armable(k,s))&&(!w.race||w.race===s.race)&&(!w.unit||w.unit===(s.mounted?'mounted':s.range>0?'ranged':'foot'))&&(!w.cls||w.cls===unitClass(s))&&(!w.tier||s.tier>=w.tier[0]&&s.tier<=w.tier[1])&&(!w.kinds||w.kinds.includes(k))},
  // what a building (place: smith, stable, ...) of holding t offers: by its at, and its need (tier: the holding's)
  offer(t,place){return Object.keys(BUFFS).filter(id=>{const b=BUFFS[id];return b.at===place&&(!b.need||(t.T.tier||0)>=(b.need.tier||0))})},
  // (its materials for a group from the holding's stores: a man's (data/buffs.js LADDER_MAT) for each of its men; in words)
  mats(id,b){const M=LADDER_MAT[b]||{},n=this.men(id),o={};for(const g in M)o[g]=M[g]*n;return o},
  matText(m){return Object.keys(m).map(g=>(+m[g].toFixed(1))+' '+GOODS[g].n.toLowerCase()).join(' and ')},
  // (its price for a group: its cost a man, at a holding t its materials at what they cost there over their base (never under half))
  price(id,b,t){const c=(BUFFS[b]?.cost||0)*this.men(id);let p=c;if(t&&t.T){ensureEcon(t);const E=Economy.of(t),m=this.mats(id,b);for(const g in m)p+=m[g]*(E.price(g)-GOODS[g].base)}
    return Math.round(Math.max(c/2,p))},
  // (why its holding's stores cannot give its materials ('' when they can))
  matWhy(t,id,b){if(!t||!t.T)return '';ensureEcon(t);const m=this.mats(id,b),s=Object.keys(m).filter(g=>(t.stock[g]||0)<m[g]);return s.length?'Needs '+this.matText(Object.fromEntries(s.map(g=>[g,m[g]])))+' in '+t.name+'\'s stores':''},
  // (a new man's share: what a group's upgrades cost a man)
  perMan(id){return this.list(id).reduce((n,x)=>n+(BUFFS[x.id].cost||0),0)},
  // why a group cannot have b here now ('' when it can)
  why(t,place,id,b){const B=BUFFS[b];return !B||!this.offer(t,place).includes(b)?'Not offered here':this.has(id,b)?'They have it':!this.fits(B,this.kindOf(id),this.statsOf(id))?'Not for their kind':B.armour&&this.armourWhy(id,B)||B.line&&!B.armour&&this.weaponWhy(id,B)||this.matWhy(t,id,b)||(P.gold<this.price(id,b,t)?'Not enough gold':'')},
  // (a suit of armour (data/buffs.js ARMOUR_TIERS): not one their own matches, nor before the one under it, unless theirs is as good)
  armourWhy(id,B){const own=armorValue(this.statsOf(id)||{}),i=ARMOUR_TIERS.indexOf(this.idOf(B)),prev=BUFFS[ARMOUR_TIERS[i-1]];
    return B.armour.av<=own?'Their own is as good':prev&&prev.armour.av>own&&!this.has(id,ARMOUR_TIERS[i-1])?'First: '+prev.n:''},
  // (a tempering of weapons or a barding (WEAPON_TIERS, BARDING_TIERS): the one before it first)
  weaponWhy(id,B){const T=LADDERS[B.line],i=T.indexOf(this.idOf(B)),prev=T[i-1];return prev&&!this.has(id,prev)?'First: '+BUFFS[prev].n:''},
  idOf(B){return Object.keys(BUFFS).find(k=>BUFFS[k]===B)},
  /* a ladder (data/buffs.js LADDERS: line armour or weapon): top, the finest a group has of it that fits its kind (its BUFFS id, or
     null); step, its step (0 none); next, the next it may have (armour: none its own matches); kindStep, the finest any group of
     yours of a kind has (the map draws its marchers so: gfx/marchdraw.js) */
  top(list,k,s=ST[k],line){let top=null;for(const x of list||[]){const b=BUFFS[x.id];if(b?.line===line&&this.fits(b,k,s)&&(!top||b.step>BUFFS[top].step))top=x.id}return top},
  step(id,line){const t=this.top(this.list(id),this.kindOf(id),this.statsOf(id),line);return t?BUFFS[t].step:0},
  next(id,line){const n=this.step(id,line),own=armorValue(this.statsOf(id)||{});return LADDERS[line].find(b=>BUFFS[b].step>n&&(line!=='armour'||BUFFS[b].armour.av>own)&&!this.has(id,b))||null},
  kindStep(k,line){let n=0;for(const g of partyRoster(P).groups)if(g.type===k)n=Math.max(n,this.step(g.id,line));return n},
  // (the armour's own names for them)
  armourTop(list,k,s=ST[k]){return this.top(list,k,s,'armour')},
  armour(id){return this.step(id,'armour')},
  kindArmour(k){return this.kindStep(k,'armour')},
  buy(t,place,id,b){if(this.why(t,place,id,b))return false;P.gold-=this.price(id,b,t);const m=this.mats(id,b);for(const g in m)t.stock[g]=Math.max(0,(t.stock[g]||0)-m[g]);
    this.rec(id,true).push({id:b,from:t.name});return true},
  // a soldier's numbers with his group's upgrades that fit his kind (list: [{id}])
  apply(s,list,k){const m={};for(const x of list){const b=BUFFS[x.id];if(!b||!this.fits(b,k,s))continue;for(const [y,v] of Object.entries(b.mods||{}))m[y]=(m[y]||0)+v}
    // (its finest suit of armour: its kind, and its worth if more than their own)
    const top=this.armourTop(list,k,s);if(top){const A=BUFFS[top].armour;if(A.av>armorValue(s))s={...s,armor:A.kind,av:A.av}}if(!Object.keys(m).length)return s;
    const pct=(y,v)=>v==null?v:v*(1+(m[y]||0));
    return {...s,hp:Math.round(pct('hpPct',s.hp)),dmg:pct('dmgPct',s.dmg),spd:pct('spdPct',s.spd),reach:pct('reachPct',s.reach),range:s.range?pct('rangePct',s.range):s.range,cd:pct('cdPct',s.cd),
      ...(m.armor?{av:Math.max(0,Math.min(100,armorValue(s)+m.armor))}:{}),...(m.morale?{morale:unitMoraleOf(s)+m.morale}:{})}},
  // the skills its upgrades teach a kind k (list: [{id}]; data/buffs.js skill: battle/unitkit.js UnitKit's slots), each once, in the order bought
  skills(list,k,s=ST[k]){return [...new Set((list||[]).map(x=>BUFFS[x.id]).filter(b=>b?.skill&&this.fits(b,k,s)).map(b=>b.skill))]},
  // (a buff's changes in words)
  text(b){const M=b.mods||{},L={hpPct:'health',dmgPct:'damage',spdPct:'speed',reachPct:'reach',rangePct:'range',cdPct:'swing and shot time'},p=v=>(v>0?'+':'')+Math.round(v*100)+'%';
    return [...Object.keys(L).filter(x=>M[x]).map(x=>p(M[x])+' '+L[x]),b.armour&&b.armour.av+' armour ('+b.armour.kind+')',M.armor&&(M.armor>0?'+':'')+M.armor+' armour',M.morale&&(M.morale>0?'+':'')+M.morale+' morale',b.skill&&UNIT_SKILLS[b.skill]&&'the skill '+UNIT_SKILLS[b.skill].n].filter(Boolean).join(', ')}};
// each of your soldiers in battle, once (battle.js battleStep, after his rank's): his group's upgrades; your hero's and a companion's their own
const BUFFED=new WeakSet();
function buffUnit(u){if(BUFFED.has(u))return;BUFFED.add(u);if(u.team!==0)return;const g=B.groups[u.grp];if(!g?.player&&!u.hero)return;
  const id=u.hero?'hero':u.comp&&u.leader?.comp?'comp_'+u.leader.comp:null,list=id?Buffs.list(id):battleRec(g)?.buffs||[];if(!list.length)return;
  const top=Buffs.armourTop(list,u.type,u.s),tw=Buffs.top(list,u.type,u.s,'weapon'),tb=Buffs.top(list,u.type,u.s,'barding');if(top)u.armour=BUFFS[top].step;if(tw)u.temper=BUFFS[tw].step;if(tb)u.barding=BUFFS[tb].step;// (drawn in them: gfx/sprites.js actorSprite, weapons.js heldNow)
  const s=Buffs.apply(u.s,list,u.type);if(s===u.s)return;if(s.hp!==u.s.hp){const full=u.hp>=u.max;u.max=s.hp;if(full)u.hp=s.hp}u.s=s}
// (a kind that wears armour: a soldier drawn in a soldier's kit; no beast, mage, wild thing, goblin, nor your hero or a companion,
// who wear what you give them)
const armourable=(k,s=ST[k])=>!!s&&!!ST[k]&&k!=='hero'&&!COMPS[k]&&!s.beast&&!s.magic&&!s.wildlife&&!s.robe&&s.race!=='goblin'&&!(PEOPLE_LOOK[k]||PEOPLE_LOOK[s.look]||{}).robe;
// (a kind whose weapons can be tempered: one who wears armour and fights with a blade, an axe, a hammer or a spear in hand (gfx/people.js
// WPN); a bowman's bow is not tempered)
const armable=(k,s=ST[k])=>armourable(k,s)&&!!WPN[(PEOPLE_LOOK[k]||PEOPLE_LOOK[s.look]||{}).weapon];
