'use strict';
/* ---------- data: upgrades for your units, the tech tree's (the owner, 2026-10-31: "tied to holdings, you have to visit the workshop/smith
   or relevant buildings for upgrades"; "tied to unit group"). Each, by its id: n its name, d what it says, at the building of a holding that
   offers it (a place: smith, stable, recruit ...), need what that holding must be (tier: its kind's, data/holdings.js), cost its gold a man,
   who the kinds it fits (none: all; any of race, unit (foot, ranged, mounted: data/units.js unitKind), cls (matchups.js unitClass: foot,
   spear, ranged, cav, magic), tier [lowest, highest], kinds [ids]), and mods what it changes on the field:
     hpPct, dmgPct, spdPct, reachPct, rangePct: a share more (.1: +10%); cdPct: a share of their swing or shot time (-.1: 10% faster);
     armor: points of armour (matchups.js ARMOR, 0-100); morale: points of morale.
   skill: a skill it teaches the group (doc/UNIT_KITS_DESIGN.md §5, "Skills from the tech tree"; battle/unitkit.js UnitKit reads it,
   KITS.cap): one of battle/unitabilities.js UNIT_SKILLS, in the group's next free skill slot, idle for a kind whose soldiers cannot use it.
   Bought and kept by world/buffs.js (Buffs). The tech tree adds the rest. One as it would be written:
     temperedBlades:{n:'Tempered blades',d:'Better steel for their swords.',at:'smith',need:{tier:3},cost:6,who:{unit:'foot'},mods:{dmgPct:.08}}
   ---------- */
const BUFFS={
  // PLACEHOLDER building: at 'smith' only so Fire arrows can be bought and tested; which building sells it is the owner's to say
  // (doc/UNIT_KITS_DESIGN.md §5: "a fletcher's or the smith's, at a level")
  fireArrows:{n:'Fire arrows',d:'Pitch, tow and fire pots: their bows and crossbows can loose fire arrows (a skill).',at:'smith',need:{tier:1},cost:4,who:{cls:'ranged'},skill:'fire',placeholder:true}};
/* armour, a ladder (the owner, 2026-11-30: "Make add unit armor upgrade and change appearance when upgrade, to look more cooler and
   cooler. Eg start with spearman with leather armor, upgrade to bronze, .... til final upgrade"): six suits, each bought at a smithy in
   turn for a whole group of soldiers (who.armoured: men who wear armour; no beast, mage or goblin), the one before it first unless
   their own is already as good. armour: what it makes them, its kind (matchups.js ARMOR: how blows meet it) and its points (av, its
   worth: never less than their own), and look, how they are drawn in it (gfx/dollfigs.js dollParts: armor its kind, outer its metal,
   helm and helmC their helm, legsC greaves, handsC gauntlets, beltC, cape a cloak: true their side's colour), each a step finer;
   glow: its colour on the smithy's armour card (ui/town.js armourCard) */
const ARMOUR_TIERS=['armour1','armour2','armour3','armour4','armour5','armour6'];
Object.assign(BUFFS,{
  armour1:{n:'Hardened leather',d:'Boiled, waxed leather over quilting, and a leather cap',at:'smith',need:{tier:3},cost:4,who:{armoured:true},step:1,glow:'#b48654',
    armour:{kind:'leather',av:22,look:{armor:'leather',outer:'#6e4a2c',helm:'cap',helmC:'#a47a4c'}}},
  armour2:{n:'Bronze scale',d:'Bronze scales sewn over leather, a bronze kettle helm',at:'smith',need:{tier:3},cost:8,who:{armoured:true},step:2,glow:'#d0903e',
    armour:{kind:'mail',av:30,look:{armor:'scale',outer:'#b07a3a',helm:'kettle',helmC:'#a8743a',beltC:'#5c3e26'}}},
  armour3:{n:'Iron mail',d:'A long iron hauberk, a mail coif, leather gauntlets',at:'smith',need:{tier:3},cost:12,who:{armoured:true},step:3,glow:'#a6adb8',
    armour:{kind:'mail',av:38,look:{armor:'mail',outer:'#8a8e96',helm:'coif',helmC:'#8a8e96',handsC:'#5c3e26'}}},
  armour4:{n:'Steel plate',d:'Steel plate over mail, a great helm, greaves and gauntlets',at:'smith',need:{tier:3},cost:20,who:{armoured:true},step:4,glow:'#e6edf6',
    armour:{kind:'plate',av:50,look:{armor:'plate',outer:'#c4cad3',helm:'great',helmC:'#c4cad3',legsC:'#b4bac3',handsC:'#b4bac3'}}},
  armour5:{n:'Gilded plate',d:'Polished plate chased with gold, a plumed helm, a cloak of their colours',at:'smith',need:{tier:4},cost:30,who:{armoured:true},step:5,glow:'#f4cc52',
    armour:{kind:'plate',av:58,look:{armor:'plate',outer:'#d8b45a',helm:'plume',helmC:'#e0c06a',legsC:'#c9a24a',handsC:'#c9a24a',beltC:'#7a1e1e',cape:true}}},
  armour6:{n:'Dragonforged plate',d:'Black steel quenched in dragon\'s blood, ember-red trim, a horned dragon helm',at:'smith',need:{tier:4},cost:45,who:{armoured:true},step:6,glow:'#e8482e',
    armour:{kind:'plate',av:66,look:{armor:'plate',outer:'#3a3542',helm:'dragon',helmC:'#2e2a35',legsC:'#2e2a35',handsC:'#2e2a35',beltC:'#c0402a',cape:'#7a1a1a'}}}});
