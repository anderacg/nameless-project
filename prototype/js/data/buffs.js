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
  armour1:{n:'Hardened leather',d:'Boiled, waxed leather over quilting, and a leather cap',at:'smith',need:{tier:3},cost:4,who:{armoured:true},line:'armour',step:1,glow:'#b48654',
    armour:{kind:'leather',av:22,look:{armor:'leather',outer:'#6e4a2c',helm:'cap',helmC:'#a47a4c'}}},
  armour2:{n:'Bronze scale',d:'Bronze scales sewn over leather, a bronze kettle helm',at:'smith',need:{tier:3},cost:8,who:{armoured:true},line:'armour',step:2,glow:'#d0903e',
    armour:{kind:'mail',av:30,look:{armor:'scale',outer:'#b07a3a',helm:'kettle',helmC:'#a8743a',beltC:'#5c3e26'}}},
  armour3:{n:'Iron mail',d:'A long iron hauberk, a mail coif, leather gauntlets',at:'smith',need:{tier:3},cost:12,who:{armoured:true},line:'armour',step:3,glow:'#a6adb8',
    armour:{kind:'mail',av:38,look:{armor:'mail',outer:'#8a8e96',helm:'coif',helmC:'#8a8e96',handsC:'#5c3e26'}}},
  armour4:{n:'Steel plate',d:'Steel plate over mail, a great helm, greaves and gauntlets',at:'smith',need:{tier:3},cost:20,who:{armoured:true},line:'armour',step:4,glow:'#e6edf6',
    armour:{kind:'plate',av:50,look:{armor:'plate',outer:'#c4cad3',helm:'great',helmC:'#c4cad3',legsC:'#b4bac3',handsC:'#b4bac3'}}},
  armour5:{n:'Gilded plate',d:'Polished plate chased with gold, a plumed helm, a cloak of their colours',at:'smith',need:{tier:4},cost:30,who:{armoured:true},line:'armour',step:5,glow:'#f4cc52',
    armour:{kind:'plate',av:58,look:{armor:'plate',outer:'#d8b45a',helm:'plume',helmC:'#e0c06a',legsC:'#c9a24a',handsC:'#c9a24a',beltC:'#7a1e1e',cape:true}}},
  armour6:{n:'Dragonforged plate',d:'Black steel quenched in dragon\'s blood, ember-red trim, a horned dragon helm',at:'smith',need:{tier:4},cost:45,who:{armoured:true},line:'armour',step:6,glow:'#e8482e',
    armour:{kind:'plate',av:66,look:{armor:'plate',outer:'#3a3542',helm:'dragon',helmC:'#2e2a35',legsC:'#2e2a35',handsC:'#2e2a35',beltC:'#c0402a',cape:'#7a1a1a'}}}});
/* weapons, a ladder as the armour's (the owner, 2026-11-30: "Same goes for weapons, can we have more variations from normal to legendary
   weapons"): six temperings of a group's own weapons, from fine to legendary, bought in turn at a smithy for a whole group of men who
   fight with a blade, an axe, a hammer or a spear (who.armed), the last two at a city's or a castle's. mods: what each adds (their
   damage, on the one before); temper: how its weapons are drawn (gfx/weapons.js drawBlade): blade, haft, guard ramps of four in place
   of steel, wood and gold, rune a pixel of colour on the blade or the head, tip its point lit; glow its colour (the card, the glint) */
const WEAPON_TIERS=['weapon1','weapon2','weapon3','weapon4','weapon5','weapon6'];
const STEEL_GUARD=['#ffffff','#d8dce4','#9aa2b0','#6e7684'];
Object.assign(BUFFS,{
  weapon1:{n:'Fine steel',d:'Well-forged blades and heads, true and keen, on dark oak',at:'smith',need:{tier:3},cost:5,who:{armed:true},line:'weapon',step:1,glow:'#9fd18a',mods:{dmgPct:.06},
    temper:{blade:['#ffffff','#c8dce6','#8aa6b8','#6a8296'],haft:['#9a6a44','#7a4a2c','#4e2a18','#3a1e12'],guard:['#f0c890','#d0944e','#8a5a2a','#6a4420']}},
  weapon2:{n:'Masterwork',d:'A master\'s steel, polished to a blue sheen, its grips bound in black leather',at:'smith',need:{tier:3},cost:10,who:{armed:true},line:'weapon',step:2,glow:'#6a9cf0',mods:{dmgPct:.06},
    temper:{blade:['#ffffff','#d6e8ff','#9ab8e0','#6c88b4'],haft:['#6a5a50','#4a3c34','#2e2420','#1e1816'],guard:STEEL_GUARD}},
  weapon3:{n:'Runed steel',d:'Dark steel cut with runes that catch a violet light',at:'smith',need:{tier:3},cost:16,who:{armed:true},line:'weapon',step:3,glow:'#c58af0',mods:{dmgPct:.06},
    temper:{blade:['#e8e4f8','#a8a4c8','#6e6a90','#4c4868'],haft:['#4a4048','#342c34','#221c22','#161216'],guard:STEEL_GUARD,rune:'#d8a4ff'}},
  weapon4:{n:'Gilded',d:'Bright steel with gold fittings on red-lacquered hafts, a champion\'s arms',at:'smith',need:{tier:3},cost:24,who:{armed:true},line:'weapon',step:4,glow:'#f4cc52',mods:{dmgPct:.06},
    temper:{blade:['#ffffff','#e6eef6','#aab8c8','#7e8ca0'],haft:['#c84a3a','#9a2e24','#6a1c18','#4a1210'],guard:['#fff2a0','#ffd84a','#d89a20','#a86a10'],rune:'#ffd84a'}},
  weapon5:{n:'Moonsilver',d:'Pale moonsilver that glows faintly, on white ash',at:'smith',need:{tier:4},cost:34,who:{armed:true},line:'weapon',step:5,glow:'#8fe6f6',mods:{dmgPct:.06},
    temper:{blade:['#ffffff','#e6fbff','#a8e6f0','#6cb8cc'],haft:['#e8e0d0','#c8bca8','#9a8e7a','#6e6454'],guard:STEEL_GUARD,rune:'#bff6ff',tip:'#e8ffff'}},
  weapon6:{n:'Dragonfang',d:'Legendary: red-gold steel quenched in dragonfire, embers in its runes, on black dragonhide',at:'smith',need:{tier:4},cost:50,who:{armed:true},line:'weapon',step:6,glow:'#ff7a30',mods:{dmgPct:.08},
    temper:{blade:['#fff0c0','#ffb05a','#e0602a','#a83018'],haft:['#4a3a3a','#2e2222','#1e1414','#120c0c'],guard:['#ffe07a','#e0a030','#a86418','#6e3e10'],rune:'#ffe07a',tip:'#ffd040'}}});
// (each ladder by its line: data/buffs.js's own ids in order, world/buffs.js Buffs.top, next)
/* barding, a ladder for your riders' mounts (the owner, 2026-11-30: "Make horse armor, mount armor more cool"): six, from a quilted
   caparison to dragonscale, bought in turn at a smithy for a group of riders (who: mounted men who wear armour); mods: what each adds
   (their health, on the one before); barding.look how the horse is drawn in it (gfx/people.js drawBarding: kind, metal, cloth, trim,
   crest, ridge); glow its colour on the card */
const BARDING_TIERS=['barding1','barding2','barding3','barding4','barding5','barding6'];
Object.assign(BUFFS,{
  barding1:{n:'Quilted caparison',d:'A padded caparison in your colours, trimmed in gold',at:'smith',need:{tier:3},cost:6,who:{unit:'mounted',armoured:true},line:'barding',step:1,glow:'#9fd18a',mods:{hpPct:.04},
    barding:{look:{kind:'cloth',trim:'#e0b040'}}},
  barding2:{n:'Leather barding',d:'Boiled leather over the rump, chest, neck and face',at:'smith',need:{tier:3},cost:12,who:{unit:'mounted',armoured:true},line:'barding',step:2,glow:'#b48654',mods:{hpPct:.04},
    barding:{look:{kind:'leather',metal:'#8a5a34',trim:'#c8a060'}}},
  barding3:{n:'Mail barding',d:'Iron mail over the horse, a steel face plate',at:'smith',need:{tier:3},cost:20,who:{unit:'mounted',armoured:true},line:'barding',step:3,glow:'#a6adb8',mods:{hpPct:.05},
    barding:{look:{kind:'mail',metal:'#9aa0aa',trim:'#6e7684'}}},
  barding4:{n:'Plate barding',d:'Steel plates on rump, chest and neck, a spiked chanfron',at:'smith',need:{tier:3},cost:30,who:{unit:'mounted',armoured:true},line:'barding',step:4,glow:'#e6edf6',mods:{hpPct:.06},
    barding:{look:{kind:'plate',metal:'#b4bccb',trim:'#e8ecf2',crest:'spike'}}},
  barding5:{n:'Gilded barding',d:'Gilded plate and a plumed chanfron over a caparison of your colours',at:'smith',need:{tier:4},cost:44,who:{unit:'mounted',armoured:true},line:'barding',step:5,glow:'#f4cc52',mods:{hpPct:.06},
    barding:{look:{kind:'plate',metal:'#d8b45a',trim:'#fff0a0',crest:'plume'}}},
  barding6:{n:'Dragonscale barding',d:'Black dragonscale plates, a horned chanfron, a spined crest and a crimson caparison',at:'smith',need:{tier:4},cost:64,who:{unit:'mounted',armoured:true},line:'barding',step:6,glow:'#e8482e',mods:{hpPct:.07},
    barding:{look:{kind:'plate',metal:'#3a3542',trim:'#c0402a',crest:'horns',cloth:'#7a1a1a',ridge:true}}}});
const LADDERS={armour:ARMOUR_TIERS,weapon:WEAPON_TIERS,barding:BARDING_TIERS};
/* what each step takes a man from the holding's stores besides its gold (the owner, 2026-12-04: "Rebalance economy add new item such
   as materials relevant to equipments", "For Not done, do it"): its leather, bronze, iron, steel, silver or gold (data/places.js
   GOODS), about two fifths of its cost at their base prices; its price its cost and what they cost there over their base
   (world/buffs.js Buffs mats, price): cheaper where they are plenty, dearer where short, not forged with too few in its stores */
const LADDER_MAT={
  armour1:{leather:.06},armour2:{copper:.1,tin:.1},armour3:{iron:.17},armour4:{steel:.09},armour5:{steel:.09,gold:.04},armour6:{steel:.15,gold:.04},
  weapon1:{steel:.02},weapon2:{steel:.045},weapon3:{steel:.05,silver:.03},weapon4:{steel:.06,gold:.03},weapon5:{silver:.2},weapon6:{steel:.1,gold:.07},
  barding1:{cloth:.12},barding2:{leather:.18},barding3:{iron:.28},barding4:{steel:.13},barding5:{steel:.1,gold:.07},barding6:{steel:.15,leather:.3}};
