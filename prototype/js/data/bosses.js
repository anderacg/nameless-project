'use strict';
/* ---------- data: the bosses (the owner, 2026-12-01: "Add special units for each race or factions? Or even bosses or special
   enemy", then "Work on all of your suggestions"; doc/BOSSES_DESIGN.md). Three named foes, one to a kind of place, each fought
   once: the Wolf Mother at a wolf den, the Bandit King at the main bandit hideout, the Troll Chieftain in a mountain lair. Each is
   one of the fight's own fighters made a boss as the fight opens (battle/bosses.js BossMind): no new figure ("Hold on the new
   sprite"), its kind's drawn bigger and tinted (gfx/bossfx.js) ----------
   on: false, none of it: every fight as before.
   home: where it lives, found the first time a fight there is asked about and kept (saved): site, the kind of site (cave,
     hideout); id, a cave's beasts; mount, a cave among the peaks first (peaks within r tiles); band, a hideout's people (the main
     one: the most people at its start, world/sites.js lifeBase).
   unit: who of the fight it is (a beast kind, or 'chief': the hideout's chieftain); swap: a cave's fighter turned into it (one
     of the list; the panel counts it); keep: at most so many of its kin beside it (the rest stay in the cave).
   hp, dmg, spd: its own numbers times its kind's (its level's); k: drawn so many times its size; tint: its coat washed with
     [r, g, b, a]; glow: a ring round its figure; aura: [r, g, b] of its enraged glow.
   phases: from its health share at (1 the start), each: n, its name on the bar; moves, those it uses again and again; once, a
     move begun on reaching it; rage, its numbers times these from then on (spd, cd, dmg); cry, the banner as it begins.
   moves: does, what it does (battle/bosses.js BOSS_DOES: call, slam, rock); wind, s of its wind-up (it stands, the telegraph
     filling); breaks: a stun breaks it, lost; rest, s it stands after (its punish); cd, s before it again; say, the word over it
     (none: no word). call: {unit, n} who come from its side's edge; slam: near px a foe must be for it, ahead px its ring's middle
     off it toward him, r px the ring, dmg x its damage to each inside, stun s, kb; rock: min-max px its mark, fly s, r px where
     it lands (px on a field of its own; in a fight on the map so many times more, fightSpace); cry, done, broken: the banners
     as it begins, lands, is broken.
   arm: the named weapon in its hand, its look and its effects (gfx/uniquefx.js);
   loot: its piece of gear (data/monsters.js ITEMS, below), given for sure when it falls; end: the summary's word for its end (is
   slain unless given: the King is taken, not killed); dead: what the log says once it is */
const BOSSES={on:true,
  kinds:{
    apexdragon:{n:'The Apex Dragon',home:{site:'campaign'},unit:'dragon',hp:1.9,dmg:1.28,spd:1.04,k:1.14,glow:'#edae78',
      phases:[{at:1,n:'Wing buffet',moves:['buffet']},{at:.58,n:'Burning ground',cry:'The dragon turns its fire on distant fighters!',moves:['buffet','embers']},{at:.22,n:'Last flight',rage:{spd:1.12,cd:.85,dmg:1.08},once:'buffet',moves:['buffet','embers']}],
      moves:{buffet:{does:'slam',wind:1.45,breaks:false,rest:1.6,cd:5.2,say:'WING BUFFET',near:50,ahead:18,r:29,dmg:1.65,stun:.7,kb:22},
        embers:{does:'rock',wind:1.1,rest:1.5,cd:6,min:55,max:200,fly:.65,r:22,dmg:1.35,stun:.35,damageType:'fire',cols:['#ef833e','#fff0ae','#bf4d35']}},
      loot:'dragonfang',dead:'The apex dragon falls. The wilds will remember this hunt.'},
    apextrial:{n:'The Trail Beast',home:{site:'campaign'},hp:1.17,dmg:1.05,spd:1,k:1,glow:null,
      phases:[{at:1,n:'Cornered',moves:['sweep']}],
      moves:{sweep:{does:'slam',wind:1.45,breaks:false,rest:1.6,cd:5.6,say:'SWEEP',near:40,ahead:15,r:24,dmg:1.15,kb:12}},
      dead:'The beast on the dragon’s trail is beaten.'},
    wolfmother:{n:'The Wolf Mother',home:{site:'cave',id:'wolf'},unit:'alpha_wolf',swap:'wolf',hp:6,dmg:1.5,spd:1.1,k:1.2,tint:[232,236,244,.38],glow:'#e4ecf8',
      phases:[{at:1,n:'The hunt'},{at:.5,n:'The howl',cry:'The Wolf Mother bleeds: she will call her pack!',once:'howl'},{at:.25,n:'The last howl',once:'howl'}],
      moves:{howl:{does:'call',wind:2.4,breaks:true,rest:0,cd:0,say:'HOWL',call:{unit:'wolf',n:4},cry:'The Wolf Mother howls!',done:'Her pack answers the howl!',broken:'The howl is broken!'}},
      loot:'motherpelt',dead:'The Wolf Mother is dead. Her den falls quiet; the packs of the frost will thin.'},
    banditking:{n:'The Bandit King',home:{site:'hideout',band:'bandits'},unit:'chief',arm:'kingsblade',hp:3.5,dmg:1.25,spd:1,k:1.1,glow:null,aura:[255,64,40],
      phases:[{at:1,n:'The duel'},{at:.4,n:'Enraged',cry:'The Bandit King is enraged!',rage:{spd:1.3,cd:.7,dmg:1.35},once:'call'}],
      moves:{call:{does:'call',wind:1.4,breaks:true,rest:0,cd:0,say:'TO ME!',call:{unit:'band_brigand',n:3},cry:'The Bandit King calls his guards!',done:'His guards come running!',broken:'His call is cut short!'}},
      loot:'kingsblade',end:'is beaten',dead:'The Bandit King has fallen. Word spreads down every road: the bands have lost their king.'},
    trollchief:{n:'The Troll Chieftain',home:{site:'cave',id:'troll',mount:3},unit:'troll',keep:1,hp:3,dmg:1.3,spd:1,k:1.3,tint:[60,52,44,.3],glow:'#a8b878',
      phases:[{at:1,n:'The brute',moves:['slam']},{at:.5,n:'Rock thrower',cry:'The Troll Chieftain tears up rocks!',moves:['slam','rock']}],
      moves:{slam:{does:'slam',wind:1.6,breaks:false,rest:1.4,cd:5,say:'SLAM',near:34,ahead:14,r:32,dmg:2.4,stun:1,kb:22},
        rock:{does:'rock',wind:1,breaks:false,rest:.4,cd:4.5,say:'',min:56,max:220,fly:.9,r:18,dmg:1.6,stun:.5}},
      loot:'chiefhide',dead:'The Troll Chieftain is dead. The mountain trolls have lost their chieftain.'}},
  // (the boss bar: its health eased toward the true share at ease a second; the overhead bar w x h px)
  bar:{ease:2,w:22,h:2}};
// their pieces: one each, the beasts' finest's kin (data/monsters.js the dragon's, the wyrm's), counted with the beasts' pieces (data/gear.js
// GEAR_SETS.beast)
Object.assign(ITEMS,{
  motherpelt:{n:'Wolf Mother Pelt',slot:'cape',r:'epic',d:'+26 health. See 15% farther on the map. Move 5% faster in battle.',m:{hp:26,vis:.15,spd:.05},v:560,icon:'cloak',col:'#dfe6ee'},
  kingsblade:{n:'Bandit King’s Saber',slot:'weapon',r:'epic',hand:'one',d:'+11 damage. Swings 10% faster. Crits 8% more often.',m:{dmg:11,cd:-.1,crit:.08},v:620,icon:'blade',col:'#e0b040'},
  chiefhide:{n:'Troll Chieftain Hide',slot:'body',r:'epic',d:'+58 health. Heal 2 health per second in battle. Heavy armor against arrows.',m:{hp:58,regen:2},tag:'heavy',v:640,icon:'coat',col:'#5a6a4a'}});
GEAR_SETS.beast.items.push('motherpelt','kingsblade','chiefhide');
