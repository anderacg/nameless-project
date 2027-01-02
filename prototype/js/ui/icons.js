'use strict';
/* Shared UI illustrations use transparent material atlases on both platforms. The legacy pixel registry remains as source data only.
   icon(name, size, class) gives the SVG used by cards, controls, menus and windows. */
// Shared transparent illustrations for desktop and phone UI.
const UI_ICON_SHEETS=[
  ["art/ui/hud-icons.png",1254,1254],
  ["art/ui/icons-interface.png",1254,1254],
  ["art/ui/icons-trade.png",1254,1254],
  ["art/ui/icons-equipment.png",1254,1254],
  ["art/ui/icons-supplies.png",1254,1254],
  ["art/ui/hourglass.svg",100,100],
  ["art/ui/monster.svg",100,100],
  ["art/ui/building-menu.svg",400,300],
  ["art/ui/items-semantic.png",1280,1536],
  ["art/ui/spider-silk.png",1254,1254],
  ["art/ui/items-loot.png",1536,1024],
  ["art/ui/equipment-armor.png",1536,768],
  ["art/ui/equipment-helmets.png",1536,1024],
  ["art/ui/equipment-weapons.png",1536,768],
  ["art/ui/skills-proficiencies.png",1536,1024],
  ["art/ui/skills-abilities.png",1536,768],
  ["art/ui/skills-craft.png",512,256]
];
const UI_ILLUSTRATIONS={
  fire:[24,19,218,231],
  map:[266,52,227,185],
  troops:[522,16,214,231],
  skills:[769,25,210,219],
  bag:[1007,50,235,189],
  book:[17,302,234,185],
  gold:[280,296,195,186],
  food:[513,276,224,219],
  waterskin:[772,271,198,228],
  mug:[0,0,100,100,7],
  water:[100,0,100,100,7],
  barracks:[200,0,100,100,7],
  hall:[300,0,100,100,7],
  noticeboard:[0,100,100,100,7],
  storehouse:[100,100,100,100,7],
  prison:[200,100,100,100,7],
  tourney:[300,100,100,100,7],
  castle:[0,200,100,100,7],
  joust:[100,200,100,100,7],
  crest:[1028,263,194,239],
  fitness:[15,538,229,203],
  morale:[276,518,222,225],
  stamina:[555,524,158,218],
  house:[752,518,240,220],
  garrison:[1022,511,204,235],
  banner:[46,760,172,229],
  play:[310,773,166,230],
  pause:[549,781,154,184],
  menu:[762,770,216,210],
  zoomin:[1010,763,225,240],
  zoomout:[20,1012,224,220],
  save:[283,1003,209,233],
  full:[524,1022,206,194],
  help:[789,1012,157,216],
  sun:[1003,1003,242,227]
};
// Companion artwork and semantic aliases share the original HUD rendering path.
Object.assign(UI_ILLUSTRATIONS,{
  attack:[36,43,206,205,1],
  speed:[282,39,199,213,1],
  hourglass:[0,0,100,100,5],
  monster:[0,0,100,100,6],
  prisoners:[522,46,211,201,1],
  pelt:[764,29,223,229,1],
  eye:[1021,42,209,206,1],
  truce:[41,280,205,214,1],
  region:[304,285,161,212,1],
  moon:[525,290,199,204,1],
  wx_cloudy:[760,317,226,153,1],
  wx_rain:[1012,292,219,203,1],
  wx_storm:[24,520,228,225,1],
  wx_fog:[277,546,214,170,1],
  wx_snow:[531,522,192,211,1],
  wx_blizzard:[762,525,223,208,1],
  wx_sandstorm:[1013,527,218,208,1],
  wx_heat:[35,758,204,224,1],
  load:[268,775,227,199,1],
  exit:[518,759,203,221,1],
  stall:[754,767,232,210,1],
  anvil:[1003,785,236,191,1],
  shoe:[33,1024,203,208,1],
  crown:[270,1011,222,210,1],
  scroll:[518,1012,208,217,1],
  crate:[762,1016,213,213,1],
  tower:[1034,1001,172,232,1],
  ladder:[46,37,179,224,2],
  wheat:[292,34,203,228,2],
  sheep:[521,54,214,200,2],
  axe:[791,36,170,227,2],
  pick:[1021,41,212,222,2],
  stone:[21,311,226,196,2],
  anchor:[287,287,202,236,2],
  spool:[546,301,185,218,2],
  barrel:[772,292,199,227,2],
  sack:[1006,286,228,233,2],
  people:[16,552,232,203,2],
  cave:[269,550,227,202,2],
  ruin:[517,542,218,215,2],
  altar:[758,541,220,214,2],
  dagger:[1019,546,211,211,2],
  bow:[55,773,166,226,2],
  sword:[276,778,198,209,2],
  torch:[536,772,159,223,2],
  wool:[754,797,216,188,2],
  tools:[1009,777,214,219,2],
  arrows:[38,1012,197,218,2],
  bolts:[274,1029,202,196,2],
  crossbow:[509,1021,230,210,2],
  wand:[780,1015,174,216,2],
  staff:[1040,1010,137,223,2],
  club:[35,18,217,232,3],
  spear:[277,17,212,233,3],
  coat:[502,32,243,212,3],
  vest:[781,34,195,209,3],
  plate:[1012,28,232,223,3],
  charm:[37,271,188,228,3],
  tusk:[275,269,192,218,3],
  silk:[0,0,1254,1254,9],
  vial:[780,268,192,232,3],
  scale:[1028,275,198,217,3],
  feather:[29,519,213,226,3],
  greaves:[281,516,185,221,3],
  gloves:[504,517,228,229,3],
  boots:[757,519,220,223,3],
  mask:[1026,512,197,235,3],
  earring:[65,762,119,236,3],
  ring:[267,781,202,196,3],
  cloak:[497,764,235,224,3],
  ingot:[750,787,247,182,3],
  clothbolt:[1014,782,234,204,3],
  logs:[9,1025,234,206,3],
  gem:[262,1027,217,196,3],
  pearl:[499,1020,226,211,3],
  jar:[766,1012,211,226,3],
  meat:[1005,1031,237,198,3],
  fish:[21,54,240,168,4],
  jug:[301,31,177,224,4],
  cheese:[521,57,204,176,4],
  fruit:[758,48,212,193,4],
  mount:[1003,32,231,218,4],
  letter:[32,306,210,174,4],
  belt:[273,302,218,172,4],
  move:[524,314,202,138,4],
  withdraw:[766,312,203,144,4],
  hold:[1021,270,180,230,4],
  pikePush:[61,513,149,218,4],
  volley:[270,520,195,201,4],
  shieldWall:[499,523,237,192,4],
  charge:[754,518,254,208,4],
  ward:[1034,510,173,221,4],
  skirmish:[34,776,200,168,4],
  brace:[280,743,188,231,4],
  rally:[528,744,202,229,4],
  scout:[754,770,226,191,4],
  ammo:[1034,745,186,231,4],
  noammo:[52,1001,162,223,4],
  leader:[244,1023,249,184,4],
  flanked:[522,1021,204,172,4],
  hammer:[1041,994,179,230,4]
});
// Dedicated portrait-catalog equipment illustrations, shared by intact and damaged gear.
Object.assign(UI_ILLUSTRATIONS,{
  equip_padded_jack:[0,0,256,256,11],
  equip_gambeson:[256,0,256,256,11],
  equip_orc_leather_vest:[512,0,256,256,11],
  equip_orc_studded_leather:[768,0,256,256,11],
  equip_orc_cross_harness:[1024,0,256,256,11],
  equip_orc_ring_harness:[1280,0,256,256,11],
  equip_orc_layered_hide:[0,256,256,256,11],
  equip_orc_leather_guard:[256,256,256,256,11],
  equip_brigandine:[512,256,256,256,11],
  equip_coat_of_plates:[768,256,256,256,11],
  equip_steel_cuirass:[1024,256,256,256,11],
  equip_dwarf_runic_plate:[1280,256,256,256,11],
  equip_dwarf_forge_plate:[0,512,256,256,11],
  equip_elf_silver_scale:[256,512,256,256,11],
  equip_elf_leaf_cuirass:[512,512,256,256,11],
  equip_elf_leaf_mail:[768,512,256,256,11],
  equip_fur:[1024,512,256,256,11],
  equip_arming_cap:[0,0,256,256,12],
  equip_coif:[256,0,256,256,12],
  equip_nasal:[512,0,256,256,12],
  equip_kettle:[768,0,256,256,12],
  equip_sallet:[1024,0,256,256,12],
  equip_open_bascinet:[1280,0,256,256,12],
  equip_closed_knight_helm:[0,256,256,256,12],
  equip_great_helm:[256,256,256,256,12],
  equip_barrel_great_helm:[512,256,256,256,12],
  equip_rivet_banded_helm:[768,256,256,256,12],
  equip_fluted_knight_helm:[1024,256,256,256,12],
  equip_horned_closed_helm:[1280,256,256,256,12],
  equip_leaf_visor_helm:[0,512,256,256,12],
  equip_tusked_closed_helm:[256,512,256,256,12],
  equip_visored_bascinet:[512,512,256,256,12],
  equip_closed_sallet:[768,512,256,256,12],
  equip_beaked_bascinet:[1024,512,256,256,12],
  equip_slit_mask_helm:[1280,512,256,256,12],
  equip_dwarf_horned_helm:[0,768,256,256,12],
  equip_dwarf_rune_helm:[256,768,256,256,12],
  equip_elf_winged_helm:[512,768,256,256,12],
  equip_forge_helm:[768,768,256,256,12]
});
// Matching weapon/off-hand artwork; legacy combat icon keys stay unchanged.
Object.assign(UI_ILLUSTRATIONS,{
  weapon_sword:[0,0,256,256,13],
  weapon_spear:[256,0,256,256,13],
  weapon_axe:[512,0,256,256,13],
  weapon_bow:[768,0,256,256,13],
  weapon_crossbow:[1024,0,256,256,13],
  weapon_staff:[1280,0,256,256,13],
  weapon_wand:[0,256,256,256,13],
  weapon_dagger:[256,256,256,256,13],
  weapon_greatsword:[512,256,256,256,13],
  weapon_warhammer:[768,256,256,256,13],
  weapon_shield:[1024,256,256,256,13],
  weapon_tome:[1280,256,256,256,13],
  weapon_torch:[0,512,256,256,13],
  weapon_fangdagger:[256,512,256,256,13],
  weapon_clawblade:[512,512,256,256,13],
  weapon_trollclub:[768,512,256,256,13],
  weapon_wyrmspear:[1024,512,256,256,13]
});
// Dedicated skills share semantic artwork across trees, slots, companions and battle controls.
Object.assign(UI_ILLUSTRATIONS,{
  skill_prof_oneh:[0,0,256,256,14],
  skill_prof_twoh:[256,0,256,256,14],
  skill_prof_block:[512,0,256,256,14],
  skill_prof_archery:[768,0,256,256,14],
  skill_prof_spell:[1024,0,256,256,14],
  skill_prof_fist:[1280,0,256,256,14],
  skill_prof_athl:[0,256,256,256,14],
  skill_prof_lead:[256,256,256,256,14],
  skill_prof_tact:[512,256,256,256,14],
  skill_prof_med:[768,256,256,256,14],
  skill_prof_eng:[1024,256,256,256,14],
  skill_prof_pers:[1280,256,256,256,14],
  skill_prof_scout:[0,512,256,256,14],
  skill_prof_ride:[256,512,256,256,14],
  skill_prof_wood:[512,512,256,256,14],
  skill_prof_hunt:[768,512,256,256,14],
  skill_prof_surv:[1024,512,256,256,14],
  skill_prof_trade:[1280,512,256,256,14],
  skill_prof_stew:[0,768,256,256,14],
  skill_power:[256,768,256,256,14],
  skill_vitality:[512,768,256,256,14],
  skill_guard:[768,768,256,256,14],
  skill_precision:[1024,768,256,256,14],
  skill_haste:[1280,768,256,256,14],
  skill_whirl:[0,0,256,256,15],
  skill_leap:[256,0,256,256,15],
  skill_quake:[512,0,256,256,15],
  skill_dash:[768,0,256,256,15],
  skill_volley:[1024,0,256,256,15],
  skill_fireball:[1280,0,256,256,15],
  skill_nova:[0,256,256,256,15],
  skill_heal:[256,256,256,256,15],
  skill_cry:[512,256,256,256,15],
  skill_banner:[768,256,256,256,15],
  skill_combo:[1024,256,256,256,15],
  skill_dodge:[1280,256,256,256,15],
  skill_shove:[0,512,256,256,15],
  skill_bash:[256,512,256,256,15],
  skill_mana:[512,512,256,256,15],
  skill_recovery:[768,512,256,256,15],
  skill_riposte:[1024,512,256,256,15],
  skill_impact:[1280,512,256,256,15],
  // (pictures of two small 3D models: an anvil, a padlock and its picks)
  skill_prof_smith:[0,0,256,256,16],
  skill_prof_thief:[256,0,256,256,16]
});
const SKILL_ART={"oneh":"skill_prof_oneh","twoh":"skill_prof_twoh","block":"skill_prof_block","archery":"skill_prof_archery","spell":"skill_prof_spell","fist":"skill_prof_fist","athl":"skill_prof_athl","lead":"skill_prof_lead","tact":"skill_prof_tact","med":"skill_prof_med","eng":"skill_prof_eng","pers":"skill_prof_pers","scout":"skill_prof_scout","ride":"skill_prof_ride","wood":"skill_prof_wood","hunt":"skill_prof_hunt","surv":"skill_prof_surv","trade":"skill_prof_trade","stew":"skill_prof_stew","smith":"skill_prof_smith","thief":"skill_prof_thief","whirl":"skill_whirl","leap":"skill_leap","quake":"skill_quake","dash":"skill_dash","volley":"skill_volley","fireball":"skill_fireball","nova":"skill_nova","heal":"skill_heal","cry":"skill_cry","banner":"skill_banner","combo":"skill_combo","dodge":"skill_dodge","shove":"skill_shove","bash":"skill_bash","flurry":"skill_combo","rend":"weapon_axe","shadow":"skill_dash","impale":"weapon_spear","crescent":"skill_whirl","skull":"skill_impact","rush":"skill_bash","pierceshot":"skill_precision","heavybolt":"weapon_crossbow"};
const skillIconName=id=>Object.hasOwn(SKILL_ART,id)?SKILL_ART[id]:'skills';
// Item-only art leaves legacy icon keys available to combat and figure rules.
Object.assign(UI_ILLUSTRATIONS,{
  item_warhammer:[0,0,256,256,8],
  item_greatsword:[256,0,256,256,8],
  item_mail:[512,0,256,256,8],
  item_harness:[768,0,256,256,8],
  item_furcoat:[1024,0,256,256,8],
  item_armingcap:[0,256,256,256,8],
  item_coif:[256,256,256,256,8],
  item_greathelm:[512,256,256,256,8],
  item_hornedhelm:[768,256,256,256,8],
  item_nasalhelm:[1024,256,256,256,8],
  item_chanfron:[0,512,256,256,8],
  item_barding:[256,512,256,256,8],
  item_saddle:[512,512,256,256,8],
  item_saddlebags:[768,512,256,256,8],
  item_quiver:[1024,512,256,256,8],
  item_boltcase:[0,768,256,256,8],
  item_antler:[256,768,256,256,8],
  item_dish:[512,768,256,256,8],
  item_chalice:[768,768,256,256,8],
  item_spicejar:[1024,768,256,256,8],
  item_mule:[0,1024,256,256,8],
  item_ram:[256,1024,256,256,8],
  item_elk:[512,1024,256,256,8],
  item_warg:[768,1024,256,256,8],
  item_camel:[1024,1024,256,256,8],
  item_strider:[0,1280,256,256,8],
  item_griffin:[256,1280,256,256,8],
  item_drake:[512,1280,256,256,8],
  item_liquor:[768,1280,256,256,8],
  item_leathercoat:[1024,1280,256,256,8]
});
Object.assign(UI_ILLUSTRATIONS,{
  loot_jelly:[0,0,256,256,10],
  loot_venom:[256,0,256,256,10],
  loot_eel:[512,0,256,256,10],
  loot_salmon:[768,0,256,256,10],
  loot_tigerpelt:[1024,0,256,256,10],
  loot_bearhide:[1280,0,256,256,10],
  loot_deerhide:[0,256,256,256,10],
  loot_rabbitfur:[256,256,256,256,10],
  loot_trollhide:[512,256,256,256,10],
  loot_tusk:[768,256,256,256,10],
  loot_fangearring:[1024,256,256,256,10],
  loot_tuskring:[1280,256,256,256,10],
  loot_boneclub:[0,512,256,256,10],
  loot_silkvest:[256,512,256,256,10],
  loot_feathercloak:[512,512,256,256,10],
  loot_gauntlets:[768,512,256,256,10],
  loot_staff:[1024,512,256,256,10],
  loot_wand:[1280,512,256,256,10],
  loot_fangdagger:[0,768,256,256,10],
  loot_clawblade:[256,768,256,256,10],
  loot_wyrmspear:[512,768,256,256,10],
  loot_relic:[768,768,256,256,10],
  loot_pearlearrings:[1024,768,256,256,10],
  loot_milk:[1280,768,256,256,10]
});
const UI_ICON_ALIASES={
  coin:"gold",
  candle:"altar",
  power:"attack",
  wounded:"fitness",
  furs:"pelt",
  renown:"skills",
  recruit:"rally",
  hero:"crown",
  log:"book",
  settings:"menu",
  resume:"play",
  shield:"crest",
  rosterhero:"crown",
  rostercomp:"skills",
  rostertroop:"crest",
  tome:"book",
  helm:"garrison",
  blade:"sword",
  pack:"bag",
  skin:"waterskin",
  skinflat:"waterskin",
  bolt:"clothbolt"
};
for(const [name,source] of Object.entries(UI_ICON_ALIASES))UI_ILLUSTRATIONS[name]=UI_ILLUSTRATIONS[source];
// Shared generic attributes/stats: tree nodes and stat readouts use identical artwork.
const STAT_ART_SOURCES={"strength":"skill_prof_fist","agility":"skill_haste","intellect":"skill_mana","charisma":"skill_prof_pers","health":"fitness","stamina":"stamina","mana":"skill_mana","damage":"skill_power","defence":"skill_guard","precision":"skill_precision","reach":"spear","speed":"skill_haste","cooldown":"hourglass","recovery":"skill_recovery","vision":"eye","capacity":"troops","morale":"morale","food":"food","hiring":"gold","training":"anvil","prisoners":"prisoners","loot":"gold","learning":"book","control":"skill_impact","ammo":"arrows","charge":"charge","generic":"skills"};
for(const [key,source]of Object.entries(STAT_ART_SOURCES))UI_ILLUSTRATIONS['stat_'+key]=UI_ILLUSTRATIONS[source];
const STAT_ICON={"str":"stat_strength","agi":"stat_agility","int":"stat_intellect","cha":"stat_charisma","hp":"stat_health","hpPct":"stat_health","sp":"stat_stamina","spRegen":"stat_stamina","mp":"stat_mana","mpPct":"stat_mana","mpRegen":"stat_mana","dmg":"stat_damage","dmgPct":"stat_damage","dr":"stat_defence","block":"stat_defence","crit":"stat_precision","reach":"stat_reach","cd":"stat_cooldown","spd":"stat_speed","regen":"stat_recovery","travel":"stat_speed","vis":"stat_vision","slots":"stat_capacity","tHp":"stat_health","tDmg":"stat_damage","food":"stat_food","hire":"stat_hiring","train":"stat_training","prison":"stat_prisoners","morale":"stat_morale","loot":"stat_loot","kick":"stat_damage","fistPct":"stat_strength","fistCd":"stat_cooldown","grabCd":"stat_cooldown","grabDown":"stat_control","dodgeCost":"stat_stamina","dodgeCd":"stat_cooldown","learn":"stat_learning","arm":"stat_defence","mor":"stat_morale","atk":"stat_damage","shot":"stat_damage","range":"stat_reach","ammo":"stat_ammo","chg":"stat_charge","vig":"stat_stamina","combo3":"stat_damage",
  "kLock":"skill_prof_thief","kPick":"skill_prof_thief","kGive":"skill_prof_thief","kHush":"stat_vision","kTrap":"tools","kTry":"skill_prof_thief","kThrow":"stat_loot","kHeat":"fire","kMark":"skill_prof_smith","smithy":"skill_prof_smith",
  "kSeat":"skill_prof_ride","kGrip":"skill_prof_fist","kBreath":"stat_stamina","kLance":"joust","kSpur":"skill_prof_ride","kTilt":"joust","kPurse":"gold"};
const STAT_LABEL_KEYS={"Strength":"str","Agility":"agi","Intellect":"int","Charisma":"cha","Health":"hp","Fitness":"hp","Stamina":"sp","Mana":"mp","Damage":"dmg","Battle speed":"spd","Swing time":"cd","Damage taken":"dr","Morale":"morale","Battle morale":"morale"};
const statIconName=key=>Object.hasOwn(STAT_ICON,key)?STAT_ICON[key]:'stat_generic';
const statDisplayIcon=(label,fallback)=>Object.hasOwn(STAT_LABEL_KEYS,label)?statIconName(STAT_LABEL_KEYS[label]):fallback;
const ICONS={
  gold:{p:{r:'#a8781e',y:'#e8b94a',w:'#fff6c0'},px:['..rrrrr..','.ryyyyyr.','ryywyyyyr','ryyyyyyyr','ryyyyyyyr','ryyyyyyyr','ryyyyyyyr','.ryyyyyr.','..rrrrr..']},
  food:{p:{b:'#7a4a22',c:'#d8a058',w:'#f2d8a0'},px:['.........','..bbbbb..','.bccwccb.','bcwccwccb','bccccccccb'.slice(0,9),'bbbbbbbbb','.bbbbbbb.','.........','.........']},
  troops:{p:{g:'#b8c0cc',d:'#6a7488',r:'#c0504a'},px:['....r....','...ggg...','..ggggg..','.ggggggg.','.ggggggg.','.gdgggdg.','.gd...dg.','.........','.........']},
  power:{p:{s:'#cfd6e0',h:'#8a6a44'},px:['s.......s','.s.....s.','..s...s..','...s.s...','....s....','...s.s...','.hs...sh.','h.......h','.........']},
  morale:{p:{r:'#e0605a',w:'#ffb0a8'},px:['.rr...rr.','rwrr.rrrr','rrrrrrrrr','rrrrrrrrr','.rrrrrrr.','..rrrrr..','...rrr...','....r....','.........']},
  speed:{p:{b:'#a87a4a',d:'#6a4a2a'},px:['..bbb....','..bbb....','..bbb....','..bbbb...','..bbbbbb.','.bbbbbbbb','.dddddddd','.........','.........']},
  prisoners:{p:{c:'#9aa3ad',d:'#5a6270'},px:['..ccc....','.c...c...','.c...c...','ccccccc..','ccdddcc..','cccdccc..','ccccccc..','.........','.........']},
  wounded:{p:{r:'#e0605a',w:'#f4efe0'},px:['.........','..wwwww..','.wwwrwww.','.wwwrwww.','.wrrrrrw.','.wwwrwww.','.wwwrwww.','..wwwww..','.........']},
  furs:{p:{b:'#a07850',d:'#6a4a30'},px:['.b.....b.','.bbbbbbb.','..bdbdb..','..bbbbb..','..bbbbb..','..bdbdb..','.bb...bb.','.........','.........']},
  eye:{p:{d:'#8a96a8',w:'#f4efe0',k:'#3a7ac8',b:'#1a2030'},px:['.........','.........','..ddddd..','.dwwkwwd.','dwwkbkwwd','.dwwkwwd.','..ddddd..','.........','.........']},
  truce:{p:{p:'#8a6a44',w:'#f4efe0',s:'#c8c4b4'},px:['.pwwwww..','.pwwwwsw.','.pwwws...','.pws.....','.p.......','.p.......','.p.......','ppp......','.........']},
  region:{p:{r:'#e0605a',w:'#f4efe0',d:'#8a2a24'},px:['..rrrrr..','.rrrrrrr.','.rrwwwrr.','.rrwwwrr.','.rrrrrrr.','..rrrrr..','...rrr...','....d....','.........']},
  renown:{p:{y:'#e8b94a',w:'#fff6c0'},px:['....y....','....y....','...ywy...','yyyyyyyyy','.yyyyyyy.','..yyyyy..','..yy.yy..','.yy...yy.','.........']},
  // (volunteers taken in: a banner raised, a plus by it: ui/underway.js)
  recruit:{p:{p:'#8a6a44',f:'#e0b050',g:'#6cd06c'},px:['.pffff...','.pffff.g.','.pfff.ggg','.pff...g.','.p.......','.p.......','.p.......','ppp......','.........']},
  banner:{p:{p:'#8a6a44',f:'#6fa8e0'},px:['.pfffff..','.pffffff.','.pfffff..','.pffff...','.p.......','.p.......','.p.......','ppp......','.........']},
  sun:{p:{y:'#ffd25a',o:'#e8902a'},px:['....y....','.y.....y.','...ooo...','..ooooo..','yyooooooy'.slice(0,9),'..ooooo..','...ooo...','.y.....y.','....y....']},
  moon:{p:{w:'#dfe6f2',b:'#9aa8c0'},px:['...www...','..ww.....','.ww......','.ww......','.ww......','.www.....','..wwwww..','...bbb...','.........']},
  // (the weather, wx_ and its kind: the day bar's, render.js; data/weather.js)
  wx_cloudy:{p:{w:'#dfe6f2',g:'#9aa8c0'},px:['.........','.........','...ww....','..wwwww..','.wwwwwww.','wwwwwwwww','.ggggggg.','.........','.........']},
  wx_rain:{p:{w:'#dfe6f2',g:'#9aa8c0',b:'#6fa8e0'},px:['...ww....','..wwwww..','.wwwwwww.','wwwwwwwww','.ggggggg.','.b..b..b.','..b..b..b','.b..b..b.','.........']},
  wx_storm:{p:{w:'#9aa3ad',g:'#5a6270',b:'#6fa8e0',y:'#ffd25a'},px:['...ww....','..wwwww..','.wwwwwww.','wwwwwwwww','.ggggggg.','.b..y..b.','...yy....','.b..y..b.','...y.....']},
  wx_fog:{p:{w:'#dfe6f2',g:'#9aa8c0'},px:['.........','wwwwwww..','.........','..ggggggg','.........','wwwwwwww.','.........','.gggggggg','.........']},
  wx_snow:{p:{w:'#ffffff',b:'#9ac8f0'},px:['....w....','.w..b..w.','..w.b.w..','...bbb...','wbbbwbbbw','...bbb...','..w.b.w..','.w..b..w.','....w....']},
  wx_blizzard:{p:{w:'#ffffff',g:'#9aa8c0'},px:['gg..w....','.w..w..w.','..w.w.w.g','gg.www...','wwwwwwwww','...www.gg','g.w.w.w..','.w..w..w.','....w..gg']},
  wx_sandstorm:{p:{s:'#d8b070',o:'#a8782e'},px:['.........','sssss..o.','.........','..ssssss.','o........','ssss..sss','.........','.sssss.o.','.........']},
  wx_heat:{p:{y:'#ffb030',o:'#e0502a'},px:['....y....','.y.....y.','...ooo...','..ooooo..','yyoooooyy','..ooooo..','...ooo...','.y.....y.','....y....']},
  hero:{p:{s:'#f0c8a0',h:'#6a4a2a',b:'#3d74d6'},px:['...hhh...','..hssss..','..sssss..','...sss...','..bbbbb..','.bbbbbbb.','.bbbbbbb.','.bbbbbbb.','.........']},
  skills:{p:{y:'#e8b94a',w:'#fff6c0'},px:['....w....','....y....','..w.y.w..','...yyy...','wyyyyyyyw','...yyy...','..w.y.w..','....y....','....w....']},
  bag:{p:{b:'#a07850',d:'#6a4a30',y:'#e8b94a'},px:['...ddd...','..d...d..','.bbbbbbb.','bbbbbbbbb','bbbbybbbb','bbbbbbbbb','bbbbbbbbb','.bbbbbbb.','.........']},
  log:{p:{p:'#e8dcb8',d:'#a89870'},px:['.ppppppp.','dpdddddpd','.ppppppp.','.pdddddp.','.ppppppp.','.pdddddp.','.ppppppp.','dpppppppd','.ddddddd.']},
  help:{p:{y:'#e8b94a'},px:['..yyyyy..','.yy...yy.','.....yy..','....yy...','...yy....','...yy....','.........','...yy....','.........']},
  map:{p:{p:'#e8dcb8',d:'#a89870',b:'#6fa8e0',g:'#78a04a',r:'#c0504a'},px:['.........','ppdppdppp','bpdgpdrpr','pbdggdprp','pbdpgdrpr','ppbppdppp','ppdbbdggp','ppdppbbgp','.........']},
  save:{p:{b:'#6fa8e0',d:'#3d5a8a',w:'#f4efe0'},px:['bbbbbbbb.','bwwwwwwbb','bwwwwwwbb','bbbbbbbbb','bbbbbbbbb','bbddddbbb','bbddddbbb','bbbbbbbbb','.........']},
  full:{p:{w:'#d8d2bc'},px:['www...www','w.......w','w.......w','.........','.........','.........','w.......w','w.......w','www...www']},
  zoomin:{p:{w:'#d8d2bc',y:'#e8b94a',h:'#8a6a44'},px:['..www....','.w...w...','w..y..w..','w.yyy.w..','w..y..w..','.w...w...','..www.h..','......hh.','.......hh']},
  zoomout:{p:{w:'#d8d2bc',y:'#e8b94a',h:'#8a6a44'},px:['..www....','.w...w...','w.....w..','w.yyy.w..','w.....w..','.w...w...','..www.h..','......hh.','.......hh']},
  menu:{p:{w:'#d8d2bc'},px:['.........','wwwwwwwww','.........','.........','wwwwwwwww','.........','.........','wwwwwwwww','.........']},
  pause:{p:{w:'#d8d2bc'},px:['.........','.ww...ww.','.ww...ww.','.ww...ww.','.ww...ww.','.ww...ww.','.ww...ww.','.ww...ww.','.........']},
  play:{p:{w:'#d8d2bc'},px:['.w.......','.www.....','.wwwww...','.wwwwwww.','.wwwwwww.','.wwwww...','.www.....','.w.......','.........']},
  sword:{p:{s:'#cfd6e0',h:'#8a6a44',y:'#e8b94a'},px:['.......ss','......sss','.....sss.','....sss..','.y.sss...','..yss....','..hy.....','.h..y....','h........']},
  load:{p:{b:'#a07850',d:'#6a4a30',y:'#e8b94a'},px:['.........','.ddd.....','dbbbddddd','dbbbbbbbd','dbbbbbbbd','dbbbbbbbd','dbbbbbbbd','ddddddddd','.........']},
  settings:{p:{g:'#9aa3ad',d:'#5a6270'},px:['...g.g...','.ggggggg.','.gg...gg.','ggd...dgg','.g.....g.','ggd...dgg','.gg...gg.','.ggggggg.','...g.g...']},
  book:{p:{r:'#c0504a',w:'#f4efe0',d:'#7a2a24'},px:['.rrrrrrr.','.rwwwwwr.','.rwdddwr.','.rwwwwwr.','.rwdddwr.','.rwwwwwr.','.rrrrrrr.','.ddddddd.','.........']},
  exit:{p:{b:'#8a6a44',d:'#4a3a24',y:'#e8b94a'},px:['.bbbbbb..','.bdddddb.','.bdddddb.','.bdddyd.b','.bdddddb.','.bdddddb.','.bdddddb.','.bbbbbbb.','.........']},
  resume:{p:{g:'#78c474'},px:['.g.......','.ggg.....','.ggggg...','.ggggggg.','.ggggggg.','.ggggg...','.ggg.....','.g.......','.........']},
  // a holding's places (ui/townui.js) and its buildings
  stall:{p:{r:'#c0504a',w:'#f4efe0',b:'#8a6a44',y:'#e8b94a'},px:['.........','rwrwrwrwr','rwrwrwrwr','.b.....b.','.b.....b.','.byyyyyb.','.bbbbbbb.','.b.....b.','.........']},
  mug:{p:{b:'#b07a3a',d:'#6a4a2a',w:'#f4efe0'},px:['.........','.wwwww...','.bbbbbdd.','.bdbdb.d.','.bdbdb.d.','.bdbdbdd.','.bbbbb...','.ddddd...','.........']},
  anvil:{p:{g:'#9aa3ad',d:'#5a6270',w:'#cfd6e0'},px:['.........','.........','wwwwwww..','.gggggggg','...ggg...','...ggg...','..ddddd..','.ddddddd.','.........']},
  shoe:{p:{s:'#cfd6e0',d:'#5a6270'},px:['.........','.ss...ss.','.sd...ds.','.ss...ss.','.sd...ds.','.ss...ss.','..ss.ss..','...sss...','.........']},
  shield:{p:{r:'#c0504a',y:'#e8b94a'},px:['.yyyyyyy.','.yrrrrry.','.yrryrry.','.yryyyry.','.yrryrry.','.yrrrrry.','..yrrry..','...yry...','....y....']},
  crown:{p:{y:'#e8b94a',r:'#c0504a',w:'#fff6c0'},px:['.........','.........','.w..w..w.','.yy.y.yy.','.yyyyyyy.','.yryyyry.','.yyyyyyy.','.........','.........']},
  scroll:{p:{p:'#e8dcb8',d:'#a89870',r:'#c0504a'},px:['.........','.dpppppd.','..pdddp..','..ppppp..','..pdddp..','..ppppp..','..pddpr..','.dppppprr','.........']},
  crate:{p:{b:'#a07850',d:'#6a4a30'},px:['.........','.ddddddd.','.dbbbbdd.','.dbbbdbd.','.dbbdbbd.','.dbdbbbd.','.ddbbbbd.','.ddddddd.','.........']},
  tower:{p:{g:'#9aa3ad',d:'#5a6270'},px:['.g.g.g.g.','.ggggggg.','..ggggg..','..gdggg..','..ggggg..','..gggdg..','..ggggg..','..gg.gg..','.........']},
  ladder:{p:{b:'#a07850',d:'#6a4a30'},px:['..b...b..','..bdddb..','..b...b..','..bdddb..','..b...b..','..bdddb..','..b...b..','..bdddb..','..b...b..']},
  house:{p:{r:'#c0504a',w:'#e8dcb8',d:'#6a4a30'},px:['....r....','...rrr...','..rrrrr..','.rrrrrrr.','..wwwww..','..wwwdw..','..wwwdw..','..wwwdw..','.........']},
  wheat:{p:{y:'#e8b94a',g:'#78a04a'},px:['....y....','..y.y.y..','..yyyyy..','...yyy...','..y.g.y..','....g....','...gg....','....g....','....g....']},
  sheep:{p:{w:'#f4efe0',d:'#5a5048'},px:['.........','.........','..wwwww..','.wwwwwwdd','.wwwwwwdd','.wwwwwww.','..d...d..','..d...d..','.........']},
  axe:{p:{s:'#cfd6e0',h:'#8a6a44'},px:['.ss......','sssh.....','ssshh....','.s..h....','.....h...','......h..','.......h.','........h','.........']},
  pick:{p:{s:'#cfd6e0',h:'#8a6a44'},px:['..sssss..','.s..h..s.','s...h...s','....h....','....h....','....h....','....h....','....h....','.........']},
  stone:{p:{g:'#9aa3ad',d:'#5a6270',w:'#cfd6e0'},px:['.........','.........','..wwww...','.wggggd..','.wggggdww','.ddddwggd','....wgggd','....ddddd','.........']},
  anchor:{p:{s:'#9ab8d8'},px:['...sss...','...s.s...','...sss...','.sssssss.','....s....','....s....','s...s...s','.ss.s.ss.','...sss...']},
  spool:{p:{b:'#a07850',c:'#6fa8e0',d:'#3d5a8a'},px:['.bbbbbbb.','..ccccc..','..cdcdc..','..ccccc..','..cdcdc..','..ccccc..','..cdcdc..','.bbbbbbb.','.........']},
  barrel:{p:{b:'#b07a3a',d:'#6a4a2a'},px:['..bbbbb..','.ddddddd.','.bbbbbbb.','bbbbbbbbb','bbbbbbbbb','.bbbbbbb.','.ddddddd.','..bbbbb..','.........']},
  sack:{p:{c:'#d8b880',d:'#8a6a44'},px:['...d.d...','....d....','...ccc...','..ccccc..','.ccccccc.','.ccccccc.','.ccccccc.','..ccccc..','.........']},
  people:{p:{s:'#f0c8a0',b:'#6fa8e0',g:'#78c474',h:'#6a4a2a'},px:['.hh...hh.','.ss...ss.','.ss...ss.','.........','bbbb.gggg','bbbb.gggg','bbbb.gggg','bbbb.gggg','.........']},
  // the sites' (sites.js): a campfire, a cave mouth, broken columns, an altar stone with its light
  fire:{p:{r:'#e0605a',y:'#e8b94a',w:'#fff6c0',b:'#7a4a22'},px:['....r....','...rr....','...ryr.r.','..ryyrrr.','.rryywyr.','.ryywwyr.','..rywyr..','.b.bbb.b.','bbb...bbb']},
  cave:{p:{g:'#8a8478',d:'#5a5448',k:'#1a1410',s:'#6a5a3a'},px:['...ggg...','..ggggg..','.gggdggg.','.ggdkdgg.','ggdkkkdgg','gdkkkkkdg','gdkkkkkdg','gdkkkkkdg','sssssssss']},
  ruin:{p:{s:'#d8d0b8',d:'#8a8270'},px:['.........','.ss......','.sss..s..','.s.s.ss..','.s.s.s.s.','.s.s.s.s.','.s.s.s.s.','.d.d.d.d.','ddddddddd']},
  altar:{p:{y:'#7fd8e8',s:'#b8c0cc',d:'#6a7488'},px:['....y....','...yyy...','....y....','..sssss..','...sds...','...sds...','...sds...','.sssssss.','ddddddddd']},
  // attack this (the owner, 2026-10-23): two swords crossed, tips up, in the foes' red (gfx/worldui.js WUI_K.col.foe), each blade
  // lit on one edge, its guard, grip and pommel; 11 x 10 (its picture: an 11 x 11 grid). The action ring's Attack (world/supply.js
  // partyRingItems) and, outlined in the figures' navy, the marker over a party you go to attack (gfx/worldui.js wuiSwords)
  attack:{p:{r:'#ff5a48',l:'#ffb4a6',g:'#c8382c',h:'#7a2a24',p:'#ff8a78'},px:['rl.......lr','.rl.....lr.','..rl...lr..','...rl.lr...','....rlr....','..g.lrl.g..','...g...g...','...hg.gh...','..h.....h..','.p.......p.']},
  // the Army's roster cards (ui/partypage.js): what each is, your hero (a jewelled crown), a companion (a pale star), troops (a steel shield)
  rosterhero:{p:{y:'#e8b94a',w:'#fff6c0',r:'#c0504a',b:'#6fa8e0',d:'#a8781e'},px:['.........','.........','y...w...y','yy.yyy.yy','yyyyyyyyy','yryybyyry','yyyyyyyyy','ddddddddd','.........']},
  rostercomp:{p:{s:'#bfe0f4',w:'#ffffff',d:'#3d74d6'},px:['....d....','...dsd...','ddddsdddd','dssswsssd','.dsssssd.','..dsssd..','.dssdssd.','.dsd.dsd.','.dd...dd.']},
  rostertroop:{p:{g:'#cfd6e0',b:'#3d74d6',w:'#f4efe0'},px:['ggggggggg','gbbbwbbbg','gbbbwbbbg','gwwwwwwwg','gbbbwbbbg','.gbbwbbg.','.gbbwbbg.','..gbwbg..','...ggg...']}
};
// Atlas view boxes preserve native proportions and transparent silhouettes.
function icon(name,size,cls){if(name==='ai')return '<svg class="'+(cls||'gico')+'" data-ui-icon="ai" viewBox="0 0 100 100" width="'+(size||16)+'" height="'+(size||16)+'" aria-hidden="true" focusable="false"><text x="50" y="53" text-anchor="middle" dominant-baseline="central" font-family="Arial,sans-serif" font-size="64" font-weight="700" fill="currentColor">AI</text></svg>';if(name==='tree')return '<svg class="'+(cls||'gico')+'" data-ui-icon="tree" viewBox="0 0 100 100" width="'+(size||16)+'" height="'+(size||16)+'" aria-hidden="true" focusable="false"><defs><linearGradient id="ui-tree-light"><stop stop-color="#b6c781"/><stop offset=".5" stop-color="#65854c"/><stop offset="1" stop-color="#344e32"/></linearGradient></defs><path d="M44 68H56V95H44Z" fill="#926c3e" stroke="#443722" stroke-width="3"/><path d="M50 5L74 35H64L86 61H72L96 84H4L28 61H14L36 35H26Z" fill="url(#ui-tree-light)" stroke="#c2a567" stroke-width="3"/><path d="M31 35H63M21 61H73" stroke="#d2d79b" stroke-width="2" opacity=".5"/></svg>';const A=UI_ILLUSTRATIONS[name];if(A){const S=UI_ICON_SHEETS[A[4]||0];size=size||16;return '<svg class="'+(cls||'gico')+'" data-ui-icon="'+name+'" viewBox="'+A.slice(0,4).join(' ')+'" width="'+size+'" height="'+size+'" aria-hidden="true" focusable="false"><image href="'+S[0]+'" width="'+S[1]+'" height="'+S[2]+'"/></svg>'}return ''}
// an item's illustration as the inventory shows it (itemIllustration: its sheet's crop, its material's swatch), as a canvas px square
// for the battlefield's canvas (battle/drops.js: what lies on the ground, the owner 2026-11-12: "use the same icon in inventory");
// null while its sheet loads, or for an item with no illustration (its pixel icon then: gfx/sprites.js itemIcon)
const ITEM_ART_CV=new Map(),UI_SHEET_IMG=[];
function itemArtName(def){const key=def.art||def.icon;return UI_ICON_ALIASES[key]||key;}
function itemArtCanvas(def,px){const name=itemArtName(def),A=UI_ILLUSTRATIONS[name];if(!A)return null;const col=/^#[a-f0-9]{3,8}$/i.test(def.col||'')?def.col:null,k=name+'|'+(col||'')+'|'+px;
  if(ITEM_ART_CV.has(k))return ITEM_ART_CV.get(k);const i=A[4]||0,S=UI_ICON_SHEETS[i],img=UI_SHEET_IMG[i]||(UI_SHEET_IMG[i]=Object.assign(new Image(),{src:S[0]}));if(!img.complete||!img.naturalWidth)return null;
  const fx=img.naturalWidth/S[1],fy=img.naturalHeight/S[2],f=Math.min(px/A[2],px/A[3]),c=mkc(px,px,g=>{g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    g.drawImage(img,A[0]*fx,A[1]*fy,A[2]*fx,A[3]*fy,(px-A[2]*f)/2,(px-A[3]*f)/2,A[2]*f,A[3]*f);
    if(col){g.beginPath();g.arc(px*.87,px*.87,px*.09,0,6.283);g.fillStyle=col;g.fill();g.lineWidth=Math.max(1,px*.03);g.strokeStyle='#c4a365';g.stroke()}});
  ITEM_ART_CV.set(k,c);return c}
// Inventory uses the same illustrated categories; a small material swatch preserves item colour.
function itemIllustration(def,size){const name=itemArtName(def);if(!UI_ILLUSTRATIONS[name])return '';const art=icon(name,100),col=/^#[a-f0-9]{3,8}$/i.test(def.col||'')?def.col:null;return '<svg class="gico item-illustration" data-item-illustration="'+def.icon+'" viewBox="0 0 100 100" width="'+size+'" height="'+size+'" aria-hidden="true" focusable="false">'+art+(col?'<circle cx="87" cy="87" r="9" fill="'+col+'" stroke="#c4a365" stroke-width="3"/>':'')+'</svg>'}
const UI_ORDER_ART={
  shieldWall:["shieldWall"],
  hold:["hold"],
  follow:["people","right"],
  back:["people","left"],
  charge:["charge"],
  advance:["speed"],
  halt:["pause"],
  withdraw:["withdraw"],
  walk:["speed"],
  firm:["crest"],
  cease:["arrows","cross"],
  melee:["sword"],
  skirmish:["skirmish"],
  amove:["attack","right"],
  keep:["shieldWall","bracket"],
  lunge:["skill_dash"],
  volley:["skill_volley"],
  pikePush:["pikePush"],
  counter:["skill_riposte"],
  storm:["skill_volley","bolt"],
  parthian:["skill_prof_archery","left"],
  ward:["skill_guard"],
  pavise:["skill_prof_block","bracket"],
  rapid:["skill_prof_archery","double"],
  brace:["skill_guard"],
  fire:["skill_fireball"],
  spur:["skill_prof_ride","double"],
  rally:["skill_cry"],
  scout:["skill_prof_scout"],
  dismount:["skill_prof_ride","down"],
  mount:["skill_prof_ride","up"]
};
const UI_ICON_MARKS={right:'M68 78H94M86 70L94 78L86 86',left:'M94 78H68M76 70L68 78L76 86',up:'M81 94V68M73 76L81 68L89 76',down:'M81 68V94M73 86L81 94L89 86',cross:'M20 20L80 80',double:'M67 68L78 78L67 88M80 68L91 78L80 88',bracket:'M17 28V15H30M70 15H83V28M17 72V85H30M70 85H83V72',bolt:'M88 57L72 79H83L74 97L95 73H83Z',alert:'M81 65V80M81 89V90'};
function uiIconMark(mark){const d=UI_ICON_MARKS[mark];return d?'<path d="'+d+'" fill="none" stroke="#211c14" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="'+d+'" fill="none" stroke="#f1d18a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>':''}
function uiOrderIcon(key,size,cls){const A=UI_ORDER_ART[key];return A?'<svg class="'+(cls||'oico')+'" data-ui-order="'+key+'" viewBox="0 0 100 100" width="'+size+'" height="'+size+'" aria-hidden="true" focusable="false">'+icon(A[0],100)+uiIconMark(A[1])+'</svg>':''}
const UI_STATUS_ART={
  breaking:["crest","cross"],
  rallying:["rally","up"],
  missile:["volley"],
  confident:["skills","up"],
  wavering:["crest","alert"],
  routing:["truce"],
  shattered:["crest","cross"],
  flanked:["flanked"],
  outnumbered:["troops","alert"],
  outmatched:["attack","alert"],
  recentloss:["fitness","down"],
  charged:["charge"],
  surprised:["eye","alert"],
  leader:["leader"],
  losing:["withdraw","down"],
  tired:["stamina","down"],
  standfast:["crest"],
  move:["move"],
  attack:["attack"],
  charge:["charge"],
  advance:["speed"],
  withdraw:["withdraw"],
  walk:["speed"],
  run:["speed","double"],
  brace:["brace"],
  spur:["mount","double"],
  fire:["fire"],
  rapid:["arrows","double"],
  rally:["rally"],
  scout:["scout"],
  dismount:["mount","down"],
  mount:["mount","up"],
  mounted:["mount"],
  noammo:["noammo","cross"],
  ammo:["ammo"],
  shieldWall:["shieldWall"],
  firm:["crest"],
  cease:["arrows","cross"],
  skirmish:["skirmish"],
  melee:["sword"],
  fallback:["withdraw"],
  hidden:["eye","cross"],
  seen:["eye"],
  woods:["tree"],
  ai:["ai"],
  amove:["attack","right"],
  spent:["stamina","cross"]
};
function uiStatusIcon(key,size,rim,label){const A=UI_STATUS_ART[key];if(!A)return '';const confident=key==='confident';return '<svg class="mico" data-ui-status="'+key+'" viewBox="0 0 100 100" width="'+size+'" height="'+size+'" focusable="false"'+(confident?' data-status="confident" role="img" aria-label="'+label+'"':' aria-hidden="true"')+'>'+(confident?'<title>'+label+'</title>':'')+'<circle cx="50" cy="50" r="46" fill="#221f18" stroke="'+rim+'" stroke-width="7"/><circle cx="50" cy="50" r="39" fill="none" stroke="#c4a365" stroke-width="2"/><svg x="14" y="14" width="72" height="72" viewBox="0 0 100 100">'+icon(A[0],100)+uiIconMark(A[1])+'</svg></svg>'}

for(const [key,art] of Object.entries(UI_ORDER_ART))if(!UI_STATUS_ART[key])UI_STATUS_ART[key]=art;
const UI_UNIT_ART={sword:'sword',spear:'spear',axe:'axe',hammer:'hammer',bow:'bow',xbow:'crossbow',javelin:'pikePush',staff:'staff',horse:'mount',beast:'monster',wildlife:'pelt',hero:'crown'};

// The tactical canvas uses the same atlas crops; callers retain their existing flag layout and picking.
const UI_ICON_IMAGES=[];
function uiAtlasImage(i){if(!UI_ICON_IMAGES[i]){const im=new Image();im.src=UI_ICON_SHEETS[i][0];UI_ICON_IMAGES[i]=im}return UI_ICON_IMAGES[i]}
function uiIconReady(name){if(name==='tree'||name==='ai')return true;const A=UI_ILLUSTRATIONS[name];if(!A)return false;const im=uiAtlasImage(A[4]||0);return im.complete&&im.naturalWidth>0}
// (an icon or a badge on the canvas is drawn from a picture of it made once at the size it shows, in device px (g's transform): an
//  atlas crop smoothed down for each flag and badge each frame took a fifth of a battle's frame (the owner, 2026-11-15: "fix the
//  battle performance"); at most UI_ICON_KEEP kept)
const UI_ICON_CACHE=new Map(),UI_ICON_KEEP=400;
function uiIconAt(g,key,w,h,make){const m=g.getTransform(),pw=Math.max(1,Math.round(w*Math.hypot(m.a,m.b))),ph=Math.max(1,Math.round(h*Math.hypot(m.c,m.d))),k=key+'|'+pw+'x'+ph;
  let c=UI_ICON_CACHE.get(k);if(!c){c=document.createElement('canvas');c.width=pw;c.height=ph;const q=c.getContext('2d');q.scale(pw/w,ph/h);make(q);UI_ICON_CACHE.set(k,c);if(UI_ICON_CACHE.size>UI_ICON_KEEP)UI_ICON_CACHE.delete(UI_ICON_CACHE.keys().next().value)}return c}
function uiCanvasIcon(g,name,x,y,w,h){if(!uiIconReady(name))return false;
 if(name!=='ai'&&name!=='tree'){const A=UI_ILLUSTRATIONS[name],im=uiAtlasImage(A[4]||0),k=Math.min(w/A[2],h/A[3]),iw=A[2]*k,ih=A[3]*k;
  g.drawImage(uiIconAt(g,'i:'+name,w,h,q=>{q.imageSmoothingEnabled=true;q.drawImage(im,A[0],A[1],A[2],A[3],(w-iw)/2,(h-ih)/2,iw,ih)}),x,y,w,h);return true}
 g.save();g.imageSmoothingEnabled=true;
 if(name==='ai'){g.fillStyle='#d8c8ff';g.font='700 '+(Math.min(w,h)*.64)+'px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('AI',x+w/2,y+h/2)}
 else if(name==='tree'){g.translate(x,y);g.scale(w/100,h/100);g.fillStyle='#8c663b';g.fillRect(44,68,12,27);const path=new Path2D('M50 5L74 35H64L86 61H72L96 84H4L28 61H14L36 35H26Z'),light=g.createLinearGradient(0,0,100,0);light.addColorStop(0,'#b6c781');light.addColorStop(.5,'#65854c');light.addColorStop(1,'#344e32');g.fillStyle=light;g.fill(path);g.strokeStyle='#c2a567';g.lineWidth=3;g.stroke(path)}
g.restore();return true}
function uiCanvasBadge(g,key,x,y,size,rim){const A=UI_STATUS_ART[key];if(!A||!uiIconReady(A[0]))return false;g.drawImage(uiIconAt(g,'b:'+key+':'+rim,size,size,q=>uiBadgeArt(q,A,size,rim)),x,y,size,size);return true}
// Screen-sized service markers: round, as the HUD's buttons (the owner, 2026-12-19, of the badges over buildings: "Can you also make
// their frame in circle like ui buttons?"; they were a square in the forged rim): the buttons' dark disc (ink-hud.css --ink-btn), the
// picture in it, their gilt ring round it (ui/inkhud.js InkHud.ringOf); no pixel-art fallback cached while loading. UI_MARKER: the
// disc's stops, the ring's band and the picture's width, shares of the badge's
const UI_MARKER={fill:[[0,'#2e251a'],[.62,'#18130d'],[1,'#110d09']],band:.1,art:.64};
function uiMarkerReady(name){return uiIconReady(name)}
function uiCanvasMarker(g,name,w,h,plus=false){if(!uiMarkerReady(name))return false;
  const pic=uiIconAt(g,'marker:'+name+(plus?'+':''),w,h,q=>{
    q.imageSmoothingEnabled=true;const M=UI_MARKER,r=Math.min(w,h)/2,px=Math.max(8,Math.round(2*r*q.getTransform().a)),s=2*r*M.art,disc=q.createRadialGradient(w/2,h/2,0,w/2,h/2,r);
    for(const [at,c] of M.fill)disc.addColorStop(at,c);q.beginPath();q.arc(w/2,h/2,r,0,Math.PI*2);q.fillStyle=disc;q.fill();
    uiCanvasIcon(q,name,(w-s)/2,(h-s)/2,s,s);q.drawImage(InkHud.ringOf(px,Math.max(1.5,px*M.band)),w/2-r,h/2-r,2*r,2*r);
    if(plus){const x=w*.73,y=h*.28,r=w*.16,light=q.createLinearGradient(x-r,y-r,x+r,y+r);light.addColorStop(0,'#8aa76a');light.addColorStop(1,'#415a31');
      q.beginPath();q.arc(x,y,r,0,Math.PI*2);q.fillStyle=light;q.fill();q.strokeStyle='#e1c68e';q.lineWidth=Math.max(.7,w*.035);q.stroke();
      q.beginPath();q.moveTo(x-r*.5,y);q.lineTo(x+r*.5,y);q.moveTo(x,y-r*.5);q.lineTo(x,y+r*.5);q.strokeStyle='#fff1c9';q.lineWidth=w*.065;q.lineCap='round';q.stroke();}
  });g.save();g.imageSmoothingEnabled=true;g.drawImage(pic,0,0,w,h);g.restore();return true;
}
function uiBadgeArt(g,A,size,rim){g.save();g.scale(size/100,size/100);g.fillStyle='#221f18';g.strokeStyle=rim;g.lineWidth=7;g.beginPath();g.arc(50,50,46,0,Math.PI*2);g.fill();g.stroke();g.strokeStyle='#c4a365';g.lineWidth=2;g.beginPath();g.arc(50,50,39,0,Math.PI*2);g.stroke();uiCanvasIcon(g,A[0],14,14,72,72);if(UI_ICON_MARKS[A[1]]){g.translate(14,14);g.scale(.72,.72);const path=new Path2D(UI_ICON_MARKS[A[1]]);g.lineCap=g.lineJoin='round';g.lineWidth=10;g.strokeStyle='#211c14';g.stroke(path);g.lineWidth=5;g.strokeStyle='#f1d18a';g.stroke(path)}g.restore()}

// Material-painted indicators for states whose silhouette changes (awareness, refilling, navigation).
// Render at display density or above; gradients and curved edges share the illustrated icons' palette.
function uiIndicator(g,kind,x,y,w,h,col='#d6b052',level=1,mode='stand'){
 g.save();g.translate(x,y);g.scale(w/100,h/100);g.imageSmoothingEnabled=true;
 const metal=g.createLinearGradient(12,5,85,95);metal.addColorStop(0,'#fff0c1');metal.addColorStop(.3,col);metal.addColorStop(.72,col);metal.addColorStop(1,'#53442c');
 g.fillStyle=metal;g.strokeStyle='#51412b';g.lineWidth=5;g.lineJoin=g.lineCap='round';
 // (shut, no one seeing you: a closed lid, its curve and four lashes, drawn dark under metal so it reads small on any ground; the
 //  owner, 2026-11-21: a lens 4 deep read as "that weird grey line")
 if(kind==='eye'&&level<=.05){const lid=()=>{g.beginPath();g.moveTo(10,40);g.quadraticCurveTo(50,74,90,40);for(const [a,b,c,d] of [[24,52,17,68],[40,58,36,78],[60,58,64,78],[76,52,83,68]]){g.moveTo(a,b);g.lineTo(c,d)}};
  lid();g.strokeStyle='#201d18';g.lineWidth=17;g.stroke();lid();g.strokeStyle=metal;g.lineWidth=8;g.stroke()}
 else if(kind==='eye'){
  const open=4+Math.max(0,Math.min(1,level))*27;
  g.beginPath();g.moveTo(9,50);g.bezierCurveTo(31,50-open,69,50-open,91,50);g.bezierCurveTo(69,50+open,31,50+open,9,50);g.fillStyle='#29261e';g.fill();g.strokeStyle=metal;g.lineWidth=6;g.stroke();
  if(level>.05){g.save();g.clip();g.beginPath();g.arc(50,50,7+level*10,0,Math.PI*2);g.fillStyle=metal;g.fill();g.beginPath();g.arc(50,50,3+level*6,0,Math.PI*2);g.fillStyle='#201d18';g.fill();g.beginPath();g.arc(46,45,2.5,0,Math.PI*2);g.fillStyle='#fff3d0';g.fill();g.restore()}
 }else if(kind==='water'){
  g.beginPath();g.moveTo(50,7);g.bezierCurveTo(40,29,17,47,18,65);g.bezierCurveTo(18,101,82,101,82,65);g.bezierCurveTo(83,47,60,29,50,7);g.closePath();g.fillStyle='#292e30';g.fill();g.save();g.clip();
  const water=g.createLinearGradient(15,15,80,95);water.addColorStop(0,'#d9f0e8');water.addColorStop(.45,'#79b6bd');water.addColorStop(1,'#2f566a');g.fillStyle=water;g.fillRect(0,95-Math.max(0,Math.min(1,level))*88,100,100);g.restore();g.strokeStyle='#a8b9ad';g.lineWidth=4;g.stroke();
  g.beginPath();g.moveTo(33,58);g.quadraticCurveTo(29,70,35,77);g.strokeStyle='#e3eee4';g.lineWidth=4;g.stroke();
 }else if(kind==='flag'){
  g.beginPath();g.moveTo(24,94);g.lineTo(24,10);g.strokeStyle='#947344';g.lineWidth=6;g.stroke();g.beginPath();g.moveTo(28,13);g.bezierCurveTo(48,3,64,25,87,12);g.lineTo(84,56);g.bezierCurveTo(62,70,48,44,28,55);g.closePath();g.fill();g.stroke();
 }else if(mode==='bang'||mode==='ask'){
  g.scale(1,w/h);uiMarkPin(g,mode,col,100*h/w);
 }else{
  if(mode==='home'){const p=new Path2D('M15 46L50 13L85 46H75V87H57V62H43V87H25V46Z');g.fill(p);g.stroke(p)}
  else uiDestinationArrow(g,col);
 }
 g.restore();
}
// The travel goal: a brass spearhead and plum enamel, with an inset compass gem. Transparent outside the rim.
function uiDestinationArrow(g,col){g.save();g.lineJoin='round';g.lineCap='round';
 const rim=g.createLinearGradient(15,12,80,88);rim.addColorStop(0,'#fff1bc');rim.addColorStop(.45,col);rim.addColorStop(1,'#8d6231');
 const body=new Path2D('M50 94L12 49L30 52V20Q50 9 70 20V52L88 49Z');g.fillStyle='#302536';g.strokeStyle='#201927';g.lineWidth=9;g.stroke(body);g.fill(body);g.strokeStyle=rim;g.lineWidth=5;g.stroke(body);
 const tip=new Path2D('M23 57L50 88L77 57L59 63L50 78L41 63Z');g.fillStyle=rim;g.fill(tip);g.beginPath();g.moveTo(50,78);g.lineTo(50,88);g.lineTo(77,57);g.lineTo(59,63);g.closePath();g.fillStyle='#b98d4e';g.fill();
 g.beginPath();g.moveTo(38,49);g.lineTo(50,61);g.lineTo(62,49);g.strokeStyle='#e5c586';g.lineWidth=3;g.stroke();
 const gem=new Path2D('M50 20L61 32L50 44L39 32Z'),light=g.createLinearGradient(40,21,60,43);light.addColorStop(0,'#e7f1da');light.addColorStop(.4,col);light.addColorStop(1,'#5d6473');g.fillStyle=light;g.strokeStyle='#e1bb73';g.lineWidth=3;g.fill(gem);g.stroke(gem);
 g.beginPath();g.moveTo(46,29);g.lineTo(50,24);g.strokeStyle='#fff5dc';g.lineWidth=2;g.stroke();g.restore();
}
/* a quest's, an encounter's or a rumour's mark (the owner, 2026-12-02: "Make "!" And relevant quest icon looks more stylish and more
   cool"): a map pin in its colour, lit from above and gilt-rimmed, a dark well in its head holding a cream "!" (bang) or "?" (ask),
   a soft glow of its colour behind and a glint; in a space 100 wide, H tall, its point at the foot. UI_MARK_PIN: its colours */
const UI_MARK_PIN={edge:'#1a130b',rim:['#fff1b8','#e2b85c','#8e6424'],well:'#1d160e',ink:'#fff6dc',inkEdge:'#140e07'};
function uiMarkPin(g,mode,col,H){const M=UI_MARK_PIN,cx=50,cy=44,r=37,tip=H-4,pin=()=>{g.beginPath();g.arc(cx,cy,r,Math.PI*.78,Math.PI*2.22);g.lineTo(cx,tip);g.closePath()};
 const glow=g.createRadialGradient(cx,cy,r*.6,cx,cy,50);glow.addColorStop(0,col);glow.addColorStop(1,'rgba(0,0,0,0)');g.save();g.globalAlpha=.45;g.fillStyle=glow;g.fillRect(0,0,100,H);g.restore();
 pin();g.lineJoin='round';g.lineWidth=12;g.strokeStyle=M.edge;g.stroke();g.fillStyle=col;g.fill();
 const sh=g.createLinearGradient(0,cy-r,0,tip);sh.addColorStop(0,'rgba(255,255,255,.55)');sh.addColorStop(.35,'rgba(255,255,255,0)');sh.addColorStop(.6,'rgba(0,0,0,.1)');sh.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=sh;g.fill();
 const rim=g.createLinearGradient(0,cy-r,0,tip);M.rim.forEach((c,i)=>rim.addColorStop(i/(M.rim.length-1),c));g.lineWidth=5;g.strokeStyle=rim;g.stroke();
 g.beginPath();g.arc(cx,cy,r*.7,0,Math.PI*2);const well=g.createRadialGradient(cx,cy-6,2,cx,cy,r*.7);well.addColorStop(0,'#3a2c1a');well.addColorStop(1,M.well);g.fillStyle=well;g.fill();g.lineWidth=3;g.strokeStyle=col;g.stroke();
 const ink=(w,c)=>{g.strokeStyle=g.fillStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';
  if(mode==='bang'){g.beginPath();g.moveTo(cx-6.5,cy-17);g.lineTo(cx+6.5,cy-17);g.lineTo(cx+3,cy+5);g.lineTo(cx-3,cy+5);g.closePath();g.fill();g.stroke()}
  else{g.beginPath();g.arc(cx,cy-9,9.5,Math.PI*1.05,Math.PI*2.4);g.quadraticCurveTo(cx,cy-1,cx,cy+5);g.lineWidth=w+8;g.stroke()}
  g.beginPath();g.arc(cx,cy+15,5.5+w/2,0,Math.PI*2);g.fill()};
 ink(6,M.inkEdge);ink(1,M.ink);
 g.save();g.translate(cx-17,cy-22);g.rotate(-.7);g.beginPath();g.ellipse(0,0,9,4.5,0,0,Math.PI*2);g.fillStyle='rgba(255,255,255,.45)';g.fill();g.restore();
 g.save();g.translate(cx+r*.78,cy-r*.78);g.fillStyle='#fffbe8';g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,d=i%2?2.2:9;g.lineTo(Math.cos(a)*d,Math.sin(a)*d)}g.closePath();g.fill();g.restore();
}
function uiIndicatorCanvas(kind,w,h,col,level=1,mode='stand',density=4){
 const c=document.createElement('canvas');c.width=Math.ceil(w*density);c.height=Math.ceil(h*density);c.uiPainted=true;const g=c.getContext('2d');g.scale(c.width/w,c.height/h);uiIndicator(g,kind,0,0,w,h,col,level,mode);return c;
}

// World map glyphs. Every silhouette uses the same dark plum outline, ivory face and coloured inset.
const MAP_GLYPH_EDGE='#25202b';
const MAP_BOSS_COL='#d76758';
const MAP_SPEECH_GLYPH=['M16 30L35 14H69L84 30V64L64 79L50 92L50 77H31L16 63Z',
   'M26 34L38 24H66L74 34V59L62 68H36L26 58Z','M37 46L43 40L49 46L43 52ZM51 46L57 40L63 46L57 52Z'];
const MAP_GLYPHS={
 quest:['M22 90V63Q22 55 30 49L19 28L38 23L50 8L62 23L81 28L70 49Q78 55 78 63V90Z',
   'M27 32L39 29L50 42L61 29L73 32L50 74Z','M50 17L56 25L50 33L44 25Z'],
 report:['M23 23L36 14H69L80 26V78L50 91L20 78Z',
   'M30 31H70V72L50 82L30 72Z','M35 53L42 46L49 53L63 39L70 46L49 67Z'],
 search:['M50 9L71 23L86 48L70 70L50 91L30 70L14 48L29 23Z',
   'M24 46Q50 22 76 46Q50 72 24 46Z','M50 32L60 46L50 60L40 46Z'],
 rumor:MAP_SPEECH_GLYPH,
 encounter:MAP_SPEECH_GLYPH,
 boss:['M13 34L28 31L24 12L36 16L50 38L64 16L76 12L72 31L87 34L77 50L72 66L60 72L56 87L50 93L44 87L40 72L28 66L23 50Z',
   'M24 40L35 40L50 48L65 40L76 40L65 63L55 68L50 84L45 68L35 63Z','M33 46L45 51L43 57L37 55ZM67 46L55 51L57 57L63 55Z'],
 home:['M10 46L49 13L62 24V12H76V35L90 47V55H80V89H20V55H10Z',
   'M17 47L49 20L82 47V51H17ZM66 17H72V31L66 26Z','M19 49H81V55H19ZM30 63H42V75H30ZM49 65H66V89H49Z'],
 cave:['M12 76L27 48L36 53L51 12L65 38L73 29L88 76L63 89V66Q62 52 50 52Q38 52 37 66V89Z',
   'M23 72L30 59L40 64Q41 46 50 43Q63 46 66 62L74 49L80 72L71 76V66Q71 44 52 40L51 26L43 47L34 55Z','M51 24L56 38L51 36L46 39Z'],
 village:['M9 53L29 30L48 49L68 21L90 48V87H9Z',
   'M17 53L29 39L45 54ZM50 50L68 30L82 50Z','M23 65H35V87H23ZM61 63H74V87H61Z'],
 town:['M8 47L27 34H34V27L50 12L66 27V34H73L92 47V88H8Z',
   'M16 50L29 41H38L50 23L62 41H71L84 50V54H16Z','M22 63H33V75H22ZM44 62H56V88H44ZM67 63H78V75H67Z'],
 city:['M8 87V46L23 32L37 45V32L50 10L63 32V45L77 32L92 46V87Z',
   'M16 49L23 42L32 51H40L50 21L60 51H68L77 42L84 49V55H16Z','M20 64H31V76H20ZM43 62H57V87H43ZM69 64H80V76H69Z'],
 castle:['M10 27H20V18H30V27H40V46H60V27H70V18H80V27H90V88H10Z',
   'M15 34H35V45H15ZM65 34H85V45H65ZM35 48H65V56H35Z','M21 55H29V68H21ZM44 70Q50 61 56 70V88H44ZM71 55H79V68H71Z'],
 fort:['M19 21H32V12H44V21H56V12H68V21H81V41L72 52L76 88H24L28 52L19 41Z',
   'M25 30H75V38L68 46H32L25 38Z','M45 56H55V67H45ZM43 75H57V88H43Z'],
 outpost:['M19 88L26 50H19V35H57V11L82 16L75 25L62 24V35H77V50H70L77 88Z',
   'M63 15L76 18L73 22L63 20ZM25 40H71V47H25Z','M30 82L39 54H48L40 82ZM55 54H64L70 82H62Z'],
 camp:['M10 83L47 23L43 15L55 12L58 23L90 83Z',
   'M20 77L50 29L80 77L65 70L50 47L35 70Z','M49 49L65 83H35Z'],
 ruin:['M13 88V44L27 35V24H42L51 15L58 30L73 31V44L86 49V88H63V72L51 57L37 72V88Z',
   'M20 52L31 44L33 34H44L50 26L57 39H67V50L79 55V63L65 60L51 48L36 60L20 67Z','M25 71H32V81H25ZM69 69H77V80H69Z'],
 shrine:['M15 87V73H31V51L21 41L50 11L79 41L69 51V73H85V87Z',
   'M31 39L50 20L69 39L50 56ZM34 70H66V78H34Z','M50 30L57 39L50 48L43 39Z'],
 crypt:['M16 87V43L28 31H39V21H61V31H72L84 43V87Z',
   'M23 47L31 39H69L77 47V52H23Z','M36 87V70Q36 57 50 57Q64 57 64 70V87Z'],
 destination:['M50 9L64 28L84 31L50 91L16 31L36 28Z',
   'M27 37L39 35L50 51L61 35L73 37L50 81Z','M50 18L58 29L50 41L42 29Z']
};
function uiMapGlyph(g,kind,w,h,col){
 const [shape,inset,detail]=MAP_GLYPHS[kind];g.save();g.scale(w/100,h/100);g.lineJoin='round';
 const body=new Path2D(shape),face=g.createLinearGradient(16,8,75,95);
 face.addColorStop(0,'#fff6e5');face.addColorStop(.62,'#e8d9b9');face.addColorStop(1,'#ae987c');
 g.fillStyle=face;g.fill(body);g.lineWidth=8;g.strokeStyle=MAP_GLYPH_EDGE;g.stroke(body);
 g.fillStyle=col;g.fill(new Path2D(inset));g.fillStyle=MAP_GLYPH_EDGE;g.fill(new Path2D(detail));
 if(kind==='destination'||kind==='quest'){
   const gem=new Path2D('M50 21L55 28L50 35L45 28Z');g.fillStyle='#fff5dd';g.fill(gem);
 }
 g.restore();
}
