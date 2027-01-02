'use strict';
/* ---------- data: the skill trees, one for each proficiency (the owner, 2026-11-08: "make each skill tree separated by proficiency";
   core/talents.js TalentService, ui/talents.js) ----------
   A proficiency's tree is its tiers, each two nodes, every node of a tier growing from both of the tier below. Your skill points
   (one each level of yours: data/progression.js LEVEL) are spent on any tree's nodes (no milestone: the owner, 2026-11-08, Skyrim's
   way), each its cost by kind (TREE_COST), a tier open once its proficiency reaches TREE_GATE, and what a node gives grows with
   its proficiency's level (treeScale: 15% at 0, 60% at 100, more past it).
   PROF_TREE[prof]: its tiers in order, each [a, b], a node [id, kind, name, effects, what it does] (no words: made from its effects,
   describeNode). Kinds: s small, n notable, k keystone (a big trade-off), a an active skill (unlock), u an upgrade (of an active
   skill: wider, harder, sooner, cheaper, longer; or of the combo: Third Blow, a finisher), w a weapon art or its upgrade (TREE_ARTS).
   A tier's first node is its stat side (s, n), its second the milestone (an active, an upgrade, a keystone) where it has one.
   (the owner, 2026-12-01: "Redesign the skill tree to make more progression and more upgrade choices for all paths, rebalance bonus
   points for each node, nerf them a bit since we will add more nodes, I want to make active skills or passive ones to get harder, the
   bonus points to attributes and certain stats to be more filler for progression"; and "There should be no permanent lock node, just
   you'll take more time to complete each branch": every node can be taken; the choice is which branch you push first. Six to eight
   tiers a tree (was four or five), two actives a tree at its third and fifth tier, each with two or three upgrades after it, the
   keystones on the last tier. doc/PROFICIENCY_DESIGN.md §11c)
   Effects (m): attr {str…}: what a point of that old attribute gave, as its bonuses (data/progression.js attrMods; attributes are
   gone); learn: this proficiency learned faster; sk {skill: power}; perk: an old perk this node grants; unlock: an active
   skill; combo3: a third blow (the finisher) in your combo; fin: its finishing style (stun, push; a finisher brings the third blow).
   Stat keys: hp, hpPct, dmg, dmgPct, reach, cd (swing time, negative is faster), spd, crit, block, dr (less damage taken), regen,
   sp, spRegen, mp, mpPct, mpRegen, travel, vis, slots, tHp, tDmg, food, hire, train, prison, morale, loot, kick, fistPct, fistCd,
   grabCd, grabDown, and per ability: <id>R (radius), <id>Dmg, <id>Cost, <id>Cd, <id>Stun, <id>Dur; dodgeCost, dodgeCd. */
const PROF_TREE={
  oneh:[
    [['oneh_str','s','Strength',{attr:{str:2}}],['oneh_third','u','Third Blow',{combo3:1},'Your combo ends in a finisher: a third, heavier blow.']],
    [['oneh_edge','s','Keen Edge',{dmgPct:.05}],['oneh_stun','u','Stunning Finisher',{combo3:1,fin:'stun'},'A third blow, the finisher, that stuns 60% longer and barely pushes.']],
    [['oneh_riposte','n','Riposte',{block:.05,crit:.03},'Your guard holds 5% better, and you crit 3% more often.'],['oneh_whirl','a','Whirlwind',{unlock:'whirl',hp:4},'Active skill: spin and hit every enemy around you. +4 health.']],
    [['oneh_guard','s','Steady Hand',{block:.03,hp:5}],['oneh_cyclone','u','Cyclone',{whirlR:.35},'Whirlwind reaches 35% farther.']],
    [['oneh_duel','n','Duelist',{crit:.06,reach:2,dmgPct:.08},'+6% crit chance, a little more reach, +8% damage.'],['oneh_dash','a','Blade Dash',{unlock:'dash'},'Active skill: dash through enemies, cutting each one you pass for 1.6× damage.']],
    [['oneh_storm','u','Bladestorm',{whirlDmg:.3},'Whirlwind hits 30% harder.'],['oneh_swift','u','Swift Dash',{dashCd:.3,dashCost:.2},'Blade Dash comes back 30% sooner and costs 20% less.']],
    [['oneh_deep','u','Deep Cuts',{dashDmg:.35},'Blade Dash cuts 35% deeper.'],['oneh_push','u','Crushing Finisher',{combo3:1,fin:'push'},'A third blow, the finisher, that knocks foes far away but does not stun.']],
    [['oneh_oath','k','Berserker’s Oath',{dmgPct:.3,dr:-.12},'+30% damage, but you take 12% more damage.'],['oneh_master','k','Blademaster',{cd:-.1,dmgPct:.08,hpPct:-.08},'Swing 10% quicker for +8% damage, but 8% less health.']]],
  twoh:[
    [['twoh_third','u','Third Blow',{combo3:1},'Your combo ends in a finisher: a third, heavier blow.'],['twoh_tough','s','Toughness',{hp:12}]],
    [['twoh_heft','s','Heft',{dmgPct:.04}],['twoh_stun','u','Stunning Finisher',{combo3:1,fin:'stun'},'A third blow, the finisher, that stuns 60% longer and barely pushes.']],
    [['twoh_hide','n','Iron Hide',{dr:.04,hp:16},'Take 4% less damage. +16 health.'],['twoh_leap','a','Leap Slam',{unlock:'leap'},'Active skill: leap onto a knot of enemies; where you land they take 1.5× damage and are stunned.']],
    [['twoh_grip','s','Iron Grip',{hp:4,dmgPct:.01}],['twoh_shake','u','Earthshaker',{leapR:.4,leapStun:.4},'Leap Slam lands in a 40% wider circle and stuns longer.']],
    [['twoh_blood','n','Bloodlust',{perk:'bloodlust',dmgPct:.08},'Your swings crit twice as often. +8% damage.'],['twoh_quake','a','Earthquake',{unlock:'quake'},'Active skill: slam the ground; every enemy around you takes 1.6× damage and is stunned.']],
    [['twoh_bound','u','Quick Leap',{leapCd:.3,leapCost:.2},'Leap Slam comes back 30% sooner and costs 20% less.'],['twoh_after','u','Aftershock',{quakeR:.35,quakeStun:.35},'Earthquake reaches 35% farther and staggers longer.']],
    [['twoh_cleave','n','Cleaver',{reach:3,dmgPct:.07},'A longer swing, +7% damage.'],['twoh_fault','u','Faultline',{quakeDmg:.35,quakeCd:.15},'Earthquake hits 35% harder and comes back 15% sooner.']],
    [['twoh_wrath','k','Wrath',{dmgPct:.25,cd:.08},'+25% damage, but you swing 8% slower.'],['twoh_jugg','k','Juggernaut',{dr:.1,hpPct:.08,spd:-.1},'Take 10% less damage, +8% health, but move 10% slower.']]],
  block:[
    [['block_guard','s','Steady Guard',{block:.04,sp:12}],['block_tough','s','Toughness',{hp:10}]],
    [['block_brace','s','Braced',{dr:.02,sp:6}],['block_wall','n','Shieldwall',{perk:'shieldwall'},'Blocked hits deal only 10% damage.']],
    [['block_skin','n','Thick Skin',{dr:.06,hp:12},'Take 6% less damage. +12 health.'],['block_rear','n','Rearguard',{perk:'rearguard'},'Caught fleeing, you lose half as many men.']],
    [['block_arm','s','Shield Arm',{block:.02}],['block_iron','n','Iron Hide',{dr:.04,hp:16},'Take 4% less damage. +16 health.']],
    [['block_line','s','Hold the Line',{hp:6,block:.01}],['block_bulwark','n','Bulwark',{block:.07,dr:.03},'Your guard holds 7% better, and you take 3% less damage.']],
    [['block_stout','s','Stout',{hp:7}],['block_pavise','n','Pavise',{block:.05,sp:10},'Your guard holds 5% better. +10 stamina.']],
    [['block_unbroken','k','Unbreakable',{dr:.14,cd:.1},'Take 14% less damage, but swing 10% slower.'],['block_aegis','k','Aegis',{block:.12,dr:.04,spd:-.08},'Your guard holds 12% better and you take 4% less damage, but move 8% slower.']]],
  archery:[
    [['arch_aim','s','Steady Aim',{sk:{archery:1},crit:.02}],['arch_hawk','n','Hawkeye',{perk:'guide',vis:.04},'Shows your arrow’s path and where it will land while you draw a bow.']],
    [['arch_draw','s','Strong Draw',{dmgPct:.05}],['arch_hands','s','Quick Hands',{cd:-.06}]],
    [['arch_marks','n','Marksman',{sk:{archery:2},vis:.05,crit:.03},'+2 Archery, +3% crit chance. See a little farther.'],['arch_volley','a','Rain of Arrows',{unlock:'volley'},'Active skill: loose eight arrows that fall around your aim.']],
    [['arch_light','s','Light Feet',{spd:.04,sp:10}],['arch_hail','u','Arrow Hail',{volleyR:.4},'Rain of Arrows covers 40% more ground.']],
    [['arch_eagle','n','Eagle Eye',{crit:.08,vis:.08},'+8% crit chance. See 8% farther.'],['arch_barbed','u','Barbed Rain',{volleyDmg:.35},'Rain of Arrows hits 35% harder.']],
    [['arch_dead','n','Deadeye',{crit:.05,dmgPct:.05},'+5% crit chance, +5% damage.'],['arch_quiver','u','Endless Quiver',{volleyCd:.3,volleyCost:.3},'Rain of Arrows comes back 30% sooner and costs 30% less.']],
    [['arch_wolf','k','Lone Wolf',{hpPct:.25,dmgPct:.25,slots:-1},'+25% health and damage, but one unit slot fewer.'],['arch_skirm','k','Skirmisher',{spd:.1,dodgeCost:.3,hpPct:-.1},'Move 10% faster and dodge for 30% less stamina, but 10% less health.']]],
  spell:[
    [['spell_clarity','s','Clarity',{mp:18}],['spell_flow','s','Flow',{mpRegen:.25}]],
    [['spell_study','s','Spell Study',{sk:{spell:2},mpPct:.08}],['spell_focus','s','Focus',{mp:8,mpRegen:.1}]],
    [['spell_mind','n','Keen Mind',{attr:{int:2},mp:16,sp:8,mpRegen:.15},'+22 mana, +8 stamina, faster mana regeneration.'],['spell_fireball','a','Fireball',{unlock:'fireball'},'Active skill: hurl a ball of fire that bursts where you aim, over a wide area.']],
    [['spell_well','s','Reservoir',{mp:12,mpPct:.05}],['spell_inferno','u','Inferno',{fireballR:.4},'Fireball bursts 40% wider.']],
    [['spell_ward','n','Mana Ward',{mp:12,dr:.03},'+12 mana. Take 3% less damage.'],['spell_nova','a','Frost Nova',{unlock:'nova'},'Active skill: a freezing burst; every enemy around you takes 1.4× damage and moves at half speed.']],
    [['spell_scorch','u','Searing Fire',{fireballDmg:.3},'Fireball burns 30% hotter.'],['spell_deep','u','Deep Freeze',{novaDur:2,novaR:.25},'Frost Nova slows 2 seconds longer and reaches 25% farther.']],
    [['spell_weave','u','Spellweaver',{fireballCd:.2,novaCd:.2},'Fireball and Frost Nova come back 20% sooner.'],['spell_chill','u','Bitter Cold',{novaDmg:.35},'Frost Nova bites 35% harder.']],
    [['spell_surge','k','Arcane Surge',{mpPct:.5,mpRegen:.8,hpPct:-.2},'+50% mana and much faster mana regeneration, but 20% less health.'],['spell_over','k','Overcharge',{fireballDmg:.3,novaDmg:.3,fireballCost:-.25,novaCost:-.25},'Fireball and Frost Nova hit 30% harder, but cost 25% more mana.']]],
  fist:[
    [['fist_knuckles','n','Bare Knuckles',{fistPct:.12},'Your bare-handed blows land 12% harder.'],['fist_third','u','Third Blow',{combo3:1},'Your combo ends in a finisher: a third, heavier blow.']],
    [['fist_quick','s','Quick Fists',{fistCd:-.08}],['fist_shins','n','Iron Shins',{kick:.35,hp:6},'Your kick lands 35% harder and throws them back farther. +6 health.']],
    [['fist_body','s','Hard Body',{hp:10}],['fist_grapple','n','Grappler',{grabCd:.25,grabDown:.15},'You grapple 25% more often, and a throw puts them down more surely.']],
    [['fist_jab','s','Quick Jab',{fistPct:.03}],['fist_stun','u','Stunning Finisher',{combo3:1,fin:'stun'},'A third blow, the finisher, that stuns 60% longer and barely pushes.']],
    [['fist_hide','n','Brawler’s Hide',{dr:.06,hp:16},'Take 6% less damage. +16 health.'],['fist_points','n','Pressure Points',{crit:.04,grabDown:.15},'+4% crit chance, and a throw puts them down more surely.']],
    [['fist_wind','s','Fighter’s Wind',{sp:8}],['fist_iron','n','Iron Fist',{fistPct:.1,kick:.15},'Bare-handed blows land 10% harder, your kick 15% harder.']],
    [['fist_open','k','Open Hand',{fistPct:.3,fistCd:-.08,dr:-.1},'Bare-handed blows land 30% harder and 8% quicker, but you take 10% more damage.'],['fist_stone','k','Stone Body',{dr:.1,hpPct:.08,fistCd:.1},'Take 10% less damage, +8% health, but your bare-handed blows come 10% slower.']]],
  athl:[
    [['athl_end','s','Endurance',{sp:15}],['athl_acro','n','Acrobat',{dodgeCost:.3,dodgeCd:.25},'Dodge rolls cost 30% less stamina and recover 25% faster.']],
    [['athl_agi','s','Agility',{attr:{agi:1.5}}],['athl_lungs','s','Deep Lungs',{spRegen:.06}]],
    [['athl_stride','s','Long Stride',{travel:.03}],['athl_fleet','n','Fleet Foot',{spd:.08,travel:.06},'Move 8% faster in battle and 6% faster on the map.']],
    [['athl_spring','s','Springy Step',{spd:.02}],['athl_climb','n','Climber',{perk:'climb'},'Climb cliffs on the map, slowly and tiring fast, with a band of six or fewer while you have stamina.']],
    [['athl_marathon','s','Marathon',{sp:11,spRegen:.17}],['athl_slip','n','Slippery',{perk:'slippery'},'+15% to get away as a battle is lost, and easier to slip out of a cage.']],
    [['athl_core','s','Hard Core',{hp:3,sp:4}],['athl_tumble','n','Tumbler',{dodgeCost:.2,dodgeCd:.15,spd:.03},'Dodge rolls cost 20% less and recover 15% faster. Move 3% faster.']],
    [['athl_sprint','n','Sprinter',{spd:.06},'Move 6% faster in battle.'],['athl_tireless','k','Tireless',{sp:40,spRegen:.6,hpPct:-.1},'+40 stamina and much faster stamina regeneration, but 10% less health.']]],
  lead:[
    [['lead_voice','s','Command Voice',{morale:2,tHp:.01}],['lead_follow','s','Followers',{slots:1}]],
    [['lead_drill','s','Drill',{tDmg:.03}],['lead_bearer','n','Banner Bearer',{tHp:.06,morale:4},'Troops get +6% health. Morale never falls below 4 more.']],
    [['lead_presence','n','Inspiring Presence',{morale:3,tDmg:.05},'Morale never falls below 3 more. Troops deal 5% more damage.'],['lead_cry','a','War Cry',{unlock:'cry'},'Active skill: nearby troops hit harder and move faster; enemies flinch.']],
    [['lead_line','s','Shield Line',{tHp:.04}],['lead_hymn','u','Battle Hymn',{cryDur:3,cryR:.3},'War Cry lasts 3 seconds longer and reaches 30% farther.']],
    [['lead_general','n','Quartermaster General',{sk:{lead:1},slots:1},'+1 Leadership, +1 unit slot.'],['lead_banner','a','War Banner',{unlock:'banner'},'Active skill: plant your banner; your troops take 25% less damage while they stand near it.']],
    [['lead_roar','u','Fearsome Roar',{cryStun:.6},'War Cry makes enemies flinch much longer.'],['lead_standard','u','Standard Bearer',{bannerDur:3,bannerR:.35},'War Banner lasts 3 seconds longer and covers 35% more ground.']],
    [['lead_rally','u','Rallying Cry',{cryCd:.25,cryCost:.25,bannerCd:.2},'War Cry costs 25% less and comes back 25% sooner; War Banner 20% sooner.'],['lead_captain','n','Veteran Captain',{tDmg:.04,tHp:.04},'Troops deal 4% more damage and have 4% more health.']],
    [['lead_warlord','k','Warlord',{tHp:.12,tDmg:.12,dmgPct:-.2},'Your troops get +12% health and damage, but you deal 20% less.'],['lead_marshal','k','Marshal',{slots:1,tDmg:.06,dmgPct:-.15},'+1 unit slot and troops deal 6% more damage, but you deal 15% less.']]],
  tact:[
    [['tact_drill','s','Veteran Drill',{tDmg:.04}],['tact_strat','n','Strategist',{sk:{tact:1},loot:.08},'+1 Tactics. Take 8% more gold from battles.']],
    [['tact_spoils','s','Spoils',{loot:.1}],['tact_ranks','s','Close Ranks',{tHp:.03}]],
    [['tact_cha','s','Charisma',{attr:{cha:2}}],['tact_command','n','Field Command',{morale:4,tHp:.04},'Morale never falls below 4 more. Troops get +4% health.']],
    [['tact_recon','s','Reconnaissance',{vis:.03}],['tact_yard','n','Drill Yard',{tDmg:.05,tHp:.05},'Troops deal 5% more damage and have 5% more health.']],
    [['tact_reserve','s','Reserves',{tHp:.03}],['tact_flank','n','Flanking',{tDmg:.07,loot:.04},'Troops deal 7% more damage. Take 4% more gold from battles.']],
    [['tact_wedge','s','Wedge',{tDmg:.02}],['tact_hold','n','Hold Fast',{morale:4,tHp:.03},'Morale never falls below 4 more. Troops get +3% health.']],
    [['tact_iron','k','Iron Discipline',{tHp:.1,morale:5,loot:-.1},'Troops get +10% health, morale never below 5 more, but 10% less gold from battles.'],['tact_plunder','k','Plunderer',{loot:.25,tHp:-.05},'Take 25% more gold from battles, but troops get 5% less health.']]],
  med:[
    [['med_herbs','s','Herbalist',{sk:{med:2}}],['med_surgeon','n','Field Surgeon',{sk:{med:1},regen:.4},'+1 Medicine. Heal 0.4 health a second in battle.']],
    [['med_life','s','Lifeward',{hp:10}],['med_salve','s','Salves',{regen:.3}]],
    [['med_fire','n','Inner Fire',{mp:16,sp:12},'+16 mana and +12 stamina.'],['med_heal','a','Healing Light',{unlock:'heal'},'Active skill: mend your wounds and those of the troops near you.']],
    [['med_medic','s','Battle Medic',{regen:.42}],['med_renew','u','Renewal',{healDmg:.4},'Healing Light heals 40% more.']],
    [['med_balm','s','Balm',{regen:.21,hp:4}],['med_radiance','u','Radiance',{healR:.4},'Healing Light reaches troops 40% farther away.']],
    [['med_triage','n','Triage',{healDmg:.25,regen:.4},'Healing Light heals 25% more. Heal 0.4 health a second in battle.'],['med_mend','u','Swift Mending',{healCd:.3,healCost:.2},'Healing Light comes back 30% sooner and costs 20% less.']],
    [['med_vigil','k','Iron Vigil',{regen:1,hp:12,spd:-.06},'Heal 1 health a second in battle and +12 health, but move 6% slower.'],['med_saint','k','Lifebringer',{healDmg:.4,healR:.3,dmgPct:-.15},'Healing Light heals 40% more over 30% more ground, but you deal 15% less damage.']]],
  eng:[
    [['eng_siege','s','Siegecraft',{sk:{eng:2}}],['eng_sapper','n','Sapper',{sk:{eng:1},dmgPct:.04},'+1 Engineering: siege camps build faster. +4% damage.']],
    [['eng_logist','s','Logistics',{food:.05}],['eng_int','s','Intellect',{attr:{int:1.5}}]],
    [['eng_tools','s','Good Tools',{train:.03}],['eng_drill','n','Drillmaster',{perk:'drill',train:.08},'Training troops costs 40% less, and a little less again as the node grows.']],
    [['eng_master','s','Master Builder',{sk:{eng:1}}],['eng_carts','s','Wagons',{food:.03}]],
    [['eng_ledger','s','Quartermaster’s Ledger',{food:.03,train:.02}],['eng_works','n','Fieldworks',{sk:{eng:2},tHp:.04},'+2 Engineering. Troops get +4% health.']],
    [['eng_armour','n','Armourer',{tHp:.05,dr:.02},'Troops get +5% health. Take 2% less damage.'],['eng_train','k','Siege Train',{sk:{eng:4},tHp:.06,travel:-.06},'+4 Engineering and troops get +6% health, but your band travels 6% slower.']]],
  pers:[
    [['pers_cha','s','Charisma',{attr:{cha:2}}],['pers_silver','n','Silver Tongue',{perk:'silver',hire:.04},'Hiring troops costs 20% less, and a little less again as the node grows. Captors are easier to talk round.']],
    [['pers_envoy','s','Envoy',{sk:{pers:.8,trade:.8}}],['pers_captor','s','Captor',{prison:2}]],
    [['pers_warden','n','Warden',{perk:'warden',prison:2},'Hold 8 more prisoners.'],['pers_old','n','Old Soldier',{perk:'oldsoldier'},'Taken captive, you are treated better: a smaller ransom and fine, a piece less from your bag, half the service.']],
    [['pers_jailer','s','Jailer',{prison:1}],['pers_charm','s','Charm',{hire:.02}]],
    [['pers_words','s','Stirring Words',{morale:1.5}],['pers_diplo','n','Diplomat',{sk:{pers:2},hire:.05},'+2 Persuasion. Hiring troops costs 5% less.']],
    [['pers_voice','n','Silver Voice',{sk:{pers:2},hire:.04},'+2 Persuasion. Hiring troops costs 4% less.'],['pers_dread','k','Dread Name',{prison:6,morale:4,hire:-.1},'Hold 6 more prisoners, morale never below 4 more, but hiring costs 10% more.']]],
  scout:[
    [['scout_keen','s','Keen Eyes',{vis:.08}],['scout_eye','n','Scout’s Eye',{sk:{scout:1},vis:.12,perk:'watch'},'+1 Scouting. See 12% farther. The eye shows who has seen your army.']],
    [['scout_quiet','s','Quiet Step',{travel:.02}],['scout_track','s','Tracker',{sk:{scout:1,hunt:1},perk:'sense'},'+1 Scouting, +1 Hunting. The eye also shows who is close to spotting you, and where a search last saw you.']],
    [['scout_far','s','Far Sight',{vis:.08,sk:{scout:.8}}],['scout_vanish','n','Vanish',{perk:'vanish'},'+15% to get away when you flee in forest, hills or at night.']],
    [['scout_map','s','Mapmaker',{travel:.02,vis:.02}],['scout_march','n','Forced March',{perk:'forced'},'Your band travels 15% faster, and eats 20% more.']],
    [['scout_sense','s','Ambush Sense',{sk:{scout:1}}],['scout_watch','n','Pathwatcher',{vis:.08,travel:.04},'See 8% farther, travel 4% faster.']],
    [['scout_read','s','Read the Land',{vis:.03,travel:.01}],['scout_ranger','n','Ranger',{crit:.03,spd:.03},'+3% crit chance. Move 3% faster in battle.']],
    [['scout_look','n','Lookout',{vis:.08,crit:.02},'See 8% farther. +2% crit chance.'],['scout_ghost','k','Ghost',{vis:.15,travel:.08,hpPct:-.1},'See 15% farther and travel 8% faster, but 10% less health.']]],
  ride:[
    [['ride_horse','s','Horseman',{travel:.04}],['ride_agi','s','Agility',{attr:{agi:2}}]],
    [['ride_charge','s','Mounted Pace',{spd:.05}],['ride_end','s','Rider’s Endurance',{sp:10}]],
    [['ride_road','s','Long Road',{travel:.05}],['ride_saddle','s','Saddle Hardened',{hp:10}]],
    [['ride_seat','s','Iron Seat',{hp:4,sp:4}],['ride_cav','n','Cavalier',{spd:.05,dmgPct:.04},'Move 5% faster in battle. +4% damage.']],
    [['ride_groom','s','Groom',{travel:.02}],['ride_lance','n','Lancer',{dmgPct:.05,reach:2},'+5% damage and a little more reach.']],
    [['ride_outrider','n','Outrider',{travel:.06,vis:.05},'Travel 6% faster. See 5% farther.'],['ride_knight','k','Knight Errant',{hpPct:.1,dmgPct:.08,travel:-.06},'+10% health and +8% damage, but your band travels 6% slower.']]],
  wood:[
    [['wood_forest','s','Forester',{sk:{wood:2}}],['wood_path','n','Pathfinder',{perk:'path',travel:.04},'Forest and hills slow you half as much.']],
    [['wood_man','s','Woodsman',{travel:.03,sk:{wood:.8}}],['wood_bark','s','Bark Skin',{hp:6,dr:.02}]],
    [['wood_stride','s','Ranger’s Stride',{spd:.03,travel:.03}],['wood_wild','s','Wildwood',{sk:{wood:1.5},vis:.03}]],
    [['wood_thorn','s','Thornhide',{dr:.01,hp:3}],['wood_wise','n','Woodwise',{sk:{wood:2},travel:.04},'+2 Woodcraft. Travel 4% faster.']],
    [['wood_moss','s','Moss Bed',{regen:.17}],['wood_canopy','n','Under the Canopy',{vis:.06,crit:.02},'See 6% farther. +2% crit chance.']],
    [['wood_oak','n','Old Oak',{hp:16,dr:.03},'+16 health. Take 3% less damage.'],['wood_heart','k','Heart of the Wood',{sk:{wood:3},travel:.08,loot:-.1},'+3 Woodcraft and travel 8% faster, but 10% less gold from battles.']]],
  hunt:[
    [['hunt_trap','s','Trapper',{sk:{hunt:2}}],['hunt_butcher','s','Butcher',{food:.04}]],
    [['hunt_stalk','s','Stalker',{crit:.02,sk:{hunt:.8}}],['hunt_fur','s','Furrier',{sk:{hunt:1.5}}]],
    [['hunt_master','s','Master Hunter',{sk:{hunt:1.5}}],['hunt_slayer','s','Beastslayer',{dmgPct:.03}]],
    [['hunt_tanner','s','Tanner',{sk:{hunt:1}}],['hunt_trophy','n','Trophy Hunter',{dmgPct:.05,crit:.02},'+5% damage, +2% crit chance.']],
    [['hunt_smoke','s','Smokehouse',{food:.03}],['hunt_blood','n','Bloodtracker',{crit:.03,vis:.05},'+3% crit chance. See 5% farther.']],
    [['hunt_lodge','n','Hunting Lodge',{food:.06,sk:{hunt:2}},'+2 Hunting. Your band eats 6% less.'],['hunt_apex','k','Apex Hunter',{dmgPct:.1,crit:.04,food:-.05},'+10% damage and +4% crit chance, but your band eats 5% more.']]],
  surv:[
    [['surv_hardy','s','Hardy',{hp:8}],['surv_quarter','n','Quartermaster',{perk:'quarter',food:.08},'Your band eats a third less food.']],
    [['surv_forage','s','Forager',{food:.05}],['surv_weather','s','Weathered',{sk:{surv:1.5}}]],
    [['surv_iron','s','Iron Constitution',{regen:.24,hp:6}],['surv_wander','s','Wanderer',{travel:.03,sk:{surv:.8}}]],
    [['surv_mule','s','Pack Mule',{food:.03}],['surv_survivor','n','Survivor',{regen:.4,dr:.02},'Heal 0.4 health a second in battle. Take 2% less damage.']],
    [['surv_fire','s','Campfire Lore',{regen:.17}],['surv_frost','n','Frostborn',{sk:{surv:2},hp:10},'+2 Survival. +10 health.']],
    [['surv_scav','n','Scavenger',{loot:.06,food:.04},'Take 6% more gold from battles. Your band eats 4% less.'],['surv_last','k','Last One Standing',{dr:.08,regen:.6,dmgPct:-.1},'Take 8% less damage and heal 0.6 health a second, but deal 10% less.']]],
  trade:[
    [['trade_haggle','s','Haggler',{sk:{trade:1}}],['trade_coin','s','Coin Sense',{loot:.04}]],
    [['trade_purse','s','Silver Purse',{hire:.03}],['trade_prince','s','Merchant Prince',{sk:{trade:1.5}}]],
    [['trade_baron','s','Trade Baron',{sk:{trade:1.5}}],['trade_lender','s','Moneylender',{loot:.06}]],
    [['trade_bargain','s','Bargainer',{hire:.02}],['trade_guild','n','Guildmaster',{sk:{trade:2},loot:.05},'+2 Trade. Take 5% more gold from battles.']],
    [['trade_caravan','s','Caravaneer',{travel:.02,food:.02}],['trade_broker','n','Broker',{sk:{trade:2},hire:.03},'+2 Trade. Hiring troops costs 3% less.']],
    [['trade_books','s','Ledgers',{loot:.03}],['trade_magnate','k','Magnate',{loot:.15,hire:.06,dmgPct:-.1},'Take 15% more gold from battles and hire 6% cheaper, but deal 10% less damage.']]],
  stew:[
    [['stew_reeve','s','Reeve',{sk:{stew:1}}],['stew_order','s','Steward’s Order',{food:.04}]],
    [['stew_tax','s','Tax Collector',{sk:{stew:1.5}}],['stew_stores','s','Keeper of Stores',{food:.05}]],
    [['stew_lord','s','Lord’s Steward',{sk:{stew:1.5}}],['stew_pay','s','Garrison Pay',{tHp:.03}]],
    [['stew_granary','s','Granary',{food:.03}],['stew_castellan','n','Castellan',{sk:{stew:2},tHp:.04},'+2 Stewardship. Troops get +4% health.']],
    [['stew_mill','s','Mills',{sk:{stew:1}}],['stew_muster','n','Muster Rolls',{tHp:.03,morale:3},'Troops get +3% health. Morale never falls below 3 more.']],
    [['stew_hall','s','Great Hall',{morale:1,tHp:.01}],['stew_chancellor','k','Chancellor',{sk:{stew:4},food:.06,tDmg:-.05},'+4 Stewardship and your band eats 6% less, but troops deal 5% less damage.']]],
  // (the two of the mini games, the owner, 2027-01-02: their own effects, k…, are read by the games: ui/knack.js Knack#gift)
  smith:[
    [['smith_heat','s','Hold the Heat',{kHeat:.3}],['smith_arm','s','Hammer Arm',{hp:5,dmg:.3}]],
    [['smith_eye','s','Eye for Colour',{kMark:.3}],['smith_friend','n','Smith’s Friend',{smithy:.15},'Work at a smithy, pieces made for you and mending, costs 15% less.']],
    [['smith_hide','s','Scorched Hide',{hp:8}],['smith_grind','n','Keen Grind',{dmgPct:.05},'You keep your own edge: +5% damage.']],
    [['smith_swage','s','Fuller and Swage',{kHeat:.2,kMark:.2}],['smith_fit','n','Well Fitted',{dr:.04},'Your armour sits as it should: take 4% less damage.']],
    [['smith_bands','s','Band Armourer',{tHp:.03,train:.02}],['smith_blades','n','Band Weaponsmith',{tDmg:.05},'Your men’s blades are kept by you: troops deal 5% more damage.']],
    [['smith_journey','n','Journeyman',{smithy:.15,kMark:.25},'Work at a smithy costs 15% less, and you read the iron’s colour easier.'],['smith_master','k','Master Smith',{dmgPct:.08,dr:.05,smithy:.15,spd:-.05},'+8% damage, take 5% less, and a smithy’s work costs 15% less, but you move 5% slower in battle.']]],
  thief:[
    [['thief_fingers','s','Light Fingers',{kLock:.3}],['thief_picks','n','Spare Picks',{kPick:1},'You carry one more pick for every lock.']],
    [['thief_soft','s','Soft Tread',{kHush:.3}],['thief_feel','s','Feel for It',{kGive:.35}]],
    [['thief_purse','s','Cutpurse',{loot:.05}],['thief_wire','n','Tripwires',{kTrap:.5,crit:.02},'A trap’s safe part is wider. +2% crit chance.']],
    [['thief_hook','n','Long Hook',{kTry:1},'One more try at a guard’s keys.'],['thief_slip','s','Slip Away',{travel:.02,vis:.02}]],
    [['thief_fence','s','Fence',{loot:.06}],['thief_palm','n','Quick Palm',{kThrow:1},'At dice, throw those you do not keep once more.']],
    [['thief_shadow','n','Shadow',{kHush:.5,vis:.05},'Guards are far slower to be sure of you. See 5% farther.'],['thief_king','k','King of Thieves',{loot:.15,kLock:.4,kGive:.4,hire:-.08},'Locks give far easier and you take 15% more gold from battles, but hiring costs 8% more: your name is known.']]]};
/* the round tree (the owner, 2026-11-08: "one big circle node tree spans across each proficiency", "bonus upgrade along journey path";
   2026-11-09: "add more attribute nodes to each proficiency"): the proficiencies round the circle by group (TREE_RING, in order), each
   one's path out from your origin in the middle: its first tier's pair open from the middle, then between one tier and the next a run
   of PATH_RUN[tier] bonus nodes (the first joining both of the tier below, the last both of the tier above; longer further out), and
   after the last tier PATH_TAIL more; what each gives, TREE_PATH's four for that proficiency in turn (the first also its proficiency
   learned faster), × PATH_FADE[tier] (the filler of progression: full near the middle, less further out). A node opens
   once a node linked to it is learned (core/talents.js canTake); its first pair is linked to the middle (entry) */
const TREE_RING=[['Fighting',['oneh','twoh','block','fist','archery','spell']],['Body and wilds',['athl','ride','wood','hunt','surv','scout']],
  ['Command',['lead','tact','med','eng']],['Word and coin',['pers','trade','stew']],['Craft and cunning',['smith','thief']]];
const PATH_RUN=[2,3,3,3,4,4,4],PATH_TAIL=2,PATH_FADE=[1,1.2,1.2,.9,.6,.5,.4,.35];
/* what a node costs in skill points, by its kind (the owner, 2026-11-13: "make skill harder to unlock"; was 1 each), and the level its
   proficiency must reach before a tier opens, a bonus node its tier below's (was none). (2026-12-01: an active 3 and a notable 3, were
   2; a keystone 5, was 3; an upgrade 2; the gates 0, 8, 18, 30, 45, 62, 80, 100, were 0, 10, 25, 45, 70; runs 2 to 4, were 2) */
const TREE_COST={s:1,b:1,u:2,n:3,a:3,k:5,w:2},TREE_GATE=[0,8,18,30,45,62,80,100];
/* the weapon arts (the owner, 2026-12-01: "add more physical skill based in weapon types ... in different node path under weapon
   master trees", in today's trees): each a side branch off a node of a weapon's tree (its first: from), out on that node's side, a
   ring past it (ART_OUT of a pair's spread from the slice's middle), its upgrade a ring further, linked to it alone; the art opens at
   the next tier's level (TREE_GATE), its upgrade at the one after. Each art's node [id, name, effects, text], its upgrade's the same.
   Placed so no two face each other across neighbouring slices on one ring. The characters who spend their own points never take
   them (world/characters.js autoTree): theirs come with the weapon they hold (battle/weaponarts.js artKnown). (2026-12-01, the trees
   redesigned: Shadowstep off Keen Edge, Impale off Two-Handed's Stunning Finisher, Skull Crack off Heft, all on second tiers, so every art
   still opens early (8 or 18); were off Whirlwind, Leap Slam and Earthquake, deeper now) */
const ART_OUT=1.8;
const TREE_ARTS={
  oneh:[['oneh_third',['oneh_flurry','Flurry',{unlock:'flurry'},'Weapon art: three quick cuts at the foe in front. Needs a sword.'],['oneh_flurry2','Flashing Steel',{flurryDmg:.25,flurryCd:.2},'Flurry cuts 25% harder and comes back 20% sooner.']],
    ['oneh_str',['oneh_rend','Rending Chop',{unlock:'rend'},'Weapon art: a heavy chop that makes the foe bleed and cracks his armour. Needs an axe.'],['oneh_rend2','Deep Wounds',{rendDmg:.2,rendDur:3},'Rending Chop hits 20% harder; the bleeding and the crack last 3 seconds longer.']],
    ['oneh_edge',['oneh_shadow','Shadowstep',{unlock:'shadow'},'Weapon art: blink behind the nearest foe and stab him in the back. Needs a dagger.'],['oneh_shadow2','Ghost Blade',{shadowR:.4,shadowCd:.25},'Shadowstep reaches 40% farther and comes back 25% sooner.']]],
  twoh:[['twoh_tough',['twoh_crescent','Crescent Cleave',{unlock:'crescent'},'Weapon art: a wide arc in front that throws back all it hits. Needs a greatsword.'],['twoh_crescent2','Full Moon',{crescentR:.3,crescentDmg:.2},'Crescent Cleave reaches 30% farther and hits 20% harder.']],
    ['twoh_stun',['twoh_impale','Impale',{unlock:'impale'},'Weapon art: a thrust through every foe in a line, the first pinned. Needs a spear.'],['twoh_impale2','Skewer',{impaleR:.4,impaleDur:1},'Impale reaches 40% farther and pins a second longer.']],
    ['twoh_heft',['twoh_skull','Skull Crack',{unlock:'skull'},'Weapon art: a crushing overhead blow that stuns and cracks armour. Needs a warhammer.'],['twoh_skull2','Bonebreaker',{skullStun:1,skullDmg:.2},'Skull Crack stuns a second longer and hits 20% harder.']]],
  block:[['block_tough',['block_rush','Shield Charge',{unlock:'rush'},'Weapon art: rush behind your shield, knocking down the foes in your way. Needs a shield.'],['block_rush2','Battering Ram',{rushR:.4,rushStun:.5},'Shield Charge carries 40% farther and knocks down half a second longer.']]],
  archery:[['arch_aim',['arch_pierce','Piercing Shot',{unlock:'pierceshot'},'Weapon art: an arrow loosed flat through up to four foes. Needs a bow.'],['arch_pierce2','Heartseeker',{pierceshotDmg:.3,pierceshotCd:.2},'Piercing Shot hits 30% harder and comes back 20% sooner.']],
    ['arch_hawk',['arch_bolt','Heavy Bolt',{unlock:'heavybolt'},'Weapon art: a heavy bolt that throws its mark back and staggers him. Needs a crossbow.'],['arch_bolt2','Siege Bolt',{heavyboltDmg:.3,heavyboltStun:.5},'Heavy Bolt hits 30% harder and staggers half a second longer.']]]};
/* side branches (the owner, 2026-12-03: "Can you make skill tree path not fixed just two paths per proficiency?"): each tree's own
   shape past its two paths, a branch off one node of a pair, out on that node's side (BRANCH_OUT of a pair's spread from the slice's
   middle), its nodes one after another, each on the next ring of bonus nodes past the last but one with no pair on it or beside it, a tier on,
   linked to the one before alone: a lane of its own that ends in a notable (or an upgrade of the active it grows from). One or two a
   tree, off different tiers and sides, so no two trees are the same shape. Every node can be taken, as the rest; the characters who
   spend their own points never take them (world/characters.js autoTree), their builds as they were. Each [from, node…], a node
   [id, kind, name, effects, what it does] as PROF_TREE's */
const BRANCH_OUT=1.6;
const TREE_BRANCH={
  oneh:[['oneh_riposte',['oneh_feint','s','Feint',{crit:.02}],['oneh_parry','s','Parry',{block:.03}],['oneh_counter','n','Counterstroke',{block:.04,crit:.04,dmgPct:.04},'Your guard holds 4% better, +4% crit chance and +4% damage.']],
    ['oneh_dash',['oneh_footwork','s','Footwork',{spd:.03}],['oneh_flow','s','Flowing Cuts',{cd:-.03}],['oneh_tempo','u','Tempo',{dashCd:.15,whirlCd:.15},'Blade Dash and Whirlwind come back 15% sooner.']]],
  twoh:[['twoh_hide',['twoh_neck','s','Thick Neck',{hp:8}],['twoh_brace','s','Braced Stance',{dr:.015}],['twoh_unmoved','n','Unmoved',{dr:.04,hpPct:.04},'Take 4% less damage. +4% health.']],
    ['twoh_quake',['twoh_momentum','s','Momentum',{dmgPct:.02}],['twoh_tremor','u','Tremors',{quakeR:.2,leapR:.15},'Earthquake reaches 20% farther, and Leap Slam lands in a 15% wider circle.']]],
  block:[['block_rear',['block_cover','s','Covering Guard',{block:.015}],['block_shelter','n','Shelter',{tHp:.03,block:.02},'Troops get +3% health. Your guard holds 2% better.']],
    ['block_line',['block_rim','s','Weighted Rim',{block:.01,dmgPct:.015}],['block_bash','s','Rim Strike',{dmgPct:.02}],['block_fighter','n','Shield Fighter',{block:.03,dmgPct:.03},'Your guard holds 3% better. +3% damage.']]],
  fist:[['fist_grapple',['fist_clinch','s','Clinch',{grabCd:.1},'You grapple 10% more often.'],['fist_hipthrow','s','Hip Throw',{grabDown:.1},'A throw puts them down more surely.'],['fist_wrestler','n','Wrestler',{grabCd:.15,grabDown:.15,hp:8},'You grapple 15% more often, and a throw puts them down more surely. +8 health.']],
    ['fist_jab',['fist_forearm','s','Forearms',{kGrip:.15,dmg:.2}],['fist_table','n','Table Champion',{kGrip:.2,kBreath:.5,fistPct:.03},'At arm wrestling you push harder and breathe longer. Bare-handed blows land 3% harder.']]],
  archery:[['arch_marks',['arch_wind','s','Read the Wind',{crit:.015}],['arch_long','s','Long Shot',{vis:.03}],['arch_sniper','n','Sniper',{crit:.04,dmgPct:.04},'+4% crit chance, +4% damage.']],
    ['arch_barbed',['arch_fletch','s','Fletcher',{dmgPct:.02}],['arch_storm','u','Arrowstorm',{volleyR:.2,volleyDmg:.15},'Rain of Arrows covers 20% more ground and hits 15% harder.']]],
  spell:[['spell_mind',['spell_lore','s','Old Lore',{mp:6}],['spell_runes','s','Runes',{mpRegen:.06}],['spell_scholar','n','Scholar',{sk:{spell:2},mpPct:.06},'+2 Spellcraft. +6% mana.']],
    ['spell_nova',['spell_rime','s','Rime',{mp:5}],['spell_shatter','u','Shatter',{novaDmg:.15,novaR:.15},'Frost Nova bites 15% harder and reaches 15% farther.'],['spell_winter','n','Winter’s Heart',{mpPct:.05,dr:.02},'+5% mana. Take 2% less damage.']]],
  athl:[['athl_fleet',['athl_pace','s','Steady Pace',{travel:.015}],['athl_runner','n','Runner',{spd:.04,sp:6},'Move 4% faster in battle. +6 stamina.']]],
  ride:[['ride_saddle',['ride_care','s','Horse Care',{travel:.015}],['ride_steed','n','Warhorse',{hp:8,spd:.03},'+8 health. Move 3% faster in battle.']],
    ['ride_horse',['ride_steady','s','Steady Lance',{kLance:.35}],['ride_beat','s','Hoofbeat',{kSpur:.3,kSeat:.3,sp:3}],['ride_tilt','n','Tilt Champion',{kTilt:.3,kPurse:.5,hp:4},'At the joust the shield and the helm are easier to strike, and a win pays more. +4 health.']]],
  wood:[['wood_wild',['wood_herb','s','Herb Lore',{regen:.1}],['wood_grove','n','Grove Keeper',{regen:.2,sk:{wood:1}},'+1 Woodcraft. Heal 0.2 health a second in battle.']]],
  hunt:[['hunt_master',['hunt_snare','s','Snares',{food:.02}],['hunt_spoor','s','Spoor',{vis:.02}],['hunt_hounds','n','Houndmaster',{crit:.03,food:.03},'+3% crit chance. Your band eats 3% less.']]],
  surv:[['surv_iron',['surv_tough','s','Toughened',{hp:5}],['surv_endure','n','Enduring',{hp:8,regen:.15},'+8 health. Heal 0.15 health a second in battle.']]],
  scout:[['scout_vanish',['scout_sign','s','Hide Sign',{travel:.01}],['scout_shade','s','Shadow Walk',{vis:.02}],['scout_phantom','n','Phantom',{travel:.02,vis:.03},'Travel 2% faster. See 3% farther.']],
    ['scout_map',['scout_stars','s','Star Reckoning',{travel:.01}],['scout_chart','n','Chartmaker',{travel:.02,sk:{scout:1}},'+1 Scouting. Travel 2% faster.']]],
  lead:[['lead_presence',['lead_word','s','Word of Command',{morale:1}],['lead_order','s','Ordered Ranks',{tHp:.015}],['lead_trust','n','Veterans’ Trust',{tDmg:.02,morale:1.5},'Troops deal 2% more damage. Morale never falls below 1.5 more.']],
    ['lead_banner',['lead_colours','s','Colours',{morale:1}],['lead_rally2','u','Rally Point',{bannerR:.2,bannerDur:2},'War Banner covers 20% more ground and lasts 2 seconds longer.']]],
  tact:[['tact_command',['tact_outriders','s','Outriders',{vis:.02}],['tact_ambush','n','Ambusher',{tDmg:.04,vis:.03},'Troops deal 4% more damage. See 3% farther.']]],
  med:[['med_fire',['med_poultice','s','Poultice',{regen:.15}],['med_bandage','s','Bandager',{tHp:.02}],['med_hospital','n','Field Hospital',{tHp:.04,regen:.2},'Troops get +4% health. Heal 0.2 health a second in battle.']]],
  eng:[['eng_drill',['eng_carpenter','s','Carpenter',{sk:{eng:1}}],['eng_palisade','n','Palisades',{tHp:.04,sk:{eng:1}},'+1 Engineering. Troops get +4% health.']]],
  pers:[['pers_warden',['pers_gossip','s','Gossip',{sk:{pers:.8}}],['pers_courtier','n','Courtier',{hire:.03,morale:2},'Hiring troops costs 3% less. Morale never falls below 2 more.']]],
  trade:[['trade_lender',['trade_scales','s','True Scales',{loot:.02}],['trade_contracts','s','Contracts',{hire:.015}],['trade_banker','n','Banker',{loot:.05,hire:.02},'Take 5% more gold from battles. Hiring troops costs 2% less.']]],
  stew:[['stew_lord',['stew_clerks','s','Clerks',{food:.02}],['stew_keep','n','Warden of the Keep',{tHp:.03,morale:2},'Troops get +3% health. Morale never falls below 2 more.']]],
  smith:[['smith_friend',['smith_scrap','s','Nothing Wasted',{smithy:.06}],['smith_guild','n','Guild Mark',{smithy:.1,hire:.03},'Work at a smithy costs 10% less. Hiring troops costs 3% less.']]],
  thief:[['thief_wire',['thief_springs','s','Springs',{kTrap:.2}],['thief_files','s','Good Files',{kGive:.2}],['thief_tools','n','Fine Tools',{kLock:.25,kGive:.25,loot:.03},'Locks give easier and your picks stand more. Take 3% more gold from battles.']]]};
const TREE_PATH={
  oneh:[{learn:.1,hp:3},{dmgPct:.02},{hp:4},{dmg:.5}],twoh:[{learn:.1,hp:3},{dmgPct:.02},{dr:.01},{hp:4}],block:[{learn:.1,hp:4},{block:.012},{dr:.008},{hp:5}],
  fist:[{learn:.1,hp:4},{fistPct:.03},{sp:5},{fistCd:-.02}],archery:[{learn:.1,crit:.012},{dmgPct:.025},{spd:.02},{sp:4}],spell:[{learn:.1,mp:5},{mpRegen:.08},{mp:8},{mpPct:.03}],
  athl:[{learn:.1,sp:4},{spd:.015},{sp:5},{spRegen:.04}],ride:[{learn:.1,travel:.01},{sp:4},{travel:.015},{hp:3}],wood:[{learn:.1,travel:.01},{hp:4},{vis:.015},{dr:.007}],
  hunt:[{learn:.1,food:.015},{crit:.007},{food:.02},{dmgPct:.015}],surv:[{learn:.1,hp:4},{food:.02},{regen:.1},{hp:4}],scout:[{learn:.1,vis:.015},{travel:.01},{vis:.02},{crit:.007}],
  lead:[{learn:.1,morale:2},{tHp:.02},{tDmg:.02},{morale:2}],tact:[{learn:.1,tDmg:.015},{loot:.02},{tHp:.015},{loot:.02}],med:[{learn:.1,regen:.15},{hp:5},{mp:5},{regen:.15}],
  eng:[{learn:.1,train:.015},{tHp:.01},{food:.015},{train:.015}],pers:[{learn:.1,hire:.01},{morale:1.5},{hire:.015},{loot:.015}],trade:[{learn:.1,loot:.01},{hire:.01},{loot:.015},{food:.015}],
  stew:[{learn:.1,food:.01},{tHp:.01},{food:.015},{morale:1.5}],
  smith:[{learn:.1,kHeat:.05},{hp:4},{smithy:.02},{dmgPct:.015}],thief:[{learn:.1,kLock:.05},{loot:.01},{kGive:.06},{sp:4}]};
// (a bonus node's name, by its first effect other than learning)
const PATH_NAME={hp:'Hardiness',dmg:'Weight',dmgPct:'Edge',dr:'Grit',block:'Firm Grip',crit:'Keen Eye',spd:'Light Step',mp:'Deep Well',mpRegen:'Quickening',
  mpPct:'Wellspring',fistPct:'Hard Knuckles',fistCd:'Fast Hands',sp:'Long Breath',spRegen:'Second Breath',travel:'Road Legs',vis:'Far Look',food:'Thrift',regen:'Mending',
  morale:'Heart',tHp:'Steady Ranks',tDmg:'Sharp Ranks',loot:'Keen Purse',hire:'Fair Word',train:'Good Teacher',kHeat:'Hot Coals',smithy:'Smith’s Price',kLock:'Nimble Hands',kGive:'Light Touch'};
// (trees no one but your hero grows: what they give is played by hand; world/characters.js autoTree leaves them)
const TREE_YOURS=['smith','thief'];
/* the nodes, by id: prof, tier (a bonus node its tier below's, hub true), the other of its pair (pair), links (the nodes it joins),
   entry (its first pair: open from the middle), ring (its place out from the middle: data/tree.js's layers, ui/talents.js draws by it). Each past begins with its origin (a node of no tree: its small head
   start: what its old attributes gave, attr, as their bonuses); your race its own (r_<race>, never on P.tree: state.js tmOf, from
   data/races.js attr); a companion, a lord or a chieftain with 'start' (nothing) */
// Reading who watches you on the map (the owner, 2026-11-15: "make an eye detection unlock via skills"; world/worldobject.js
// detectSkill): none of it at first; the Scouting tree's perk seen (Scout's Eye) shows who has seen your army (an eye over each, your
// own over you, your army's ring by them), near (Tracker) also who is close to spotting you, how close, and where a search last saw you.
// on false: all of it, as before
const DETECT_SKILL={on:true,seen:'watch',near:'sense'};
const TREE={start:{id:'start',n:'Start',t:'start',m:{},links:[],d:'Where a companion, a lord or a chieftain begins: nothing yet.'}};
// (halved, 2026-11-13, the owner: "starting hero seems too strong"; was soldier str 3, hp 10; guard str 1, cha 1, block .03;
// woodcutter str 2, hp 8, sp 10; exile agi 2, vis .05; apprentice int 1, agi 1, mp 5, sp 5; hedge int 2, mp 10; merchant cha 2,
// hire .05; nobody sp 10)
const ORIGINS={
  soldier:{n:'Soldier',m:{attr:{str:2},hp:5}},
  guard:{n:'Guard',m:{attr:{cha:1},slots:1,block:.02}},
  woodcutter:{n:'Woodcutter',m:{attr:{str:1},hp:4,sp:5}},
  exile:{n:'Exile',m:{attr:{agi:1},sk:{archery:1},vis:.03}},
  apprentice:{n:'Apprentice',m:{attr:{agi:1},mp:3,sp:3,sk:{med:1}}},
  hedge:{n:'Hedge Mage',m:{attr:{int:1},mp:5,sk:{spell:1}}},
  merchant:{n:'Merchant',m:{attr:{cha:1},hire:.03,sk:{trade:1}}},
  nobody:{n:'Nobody',m:{sp:5}}
};
const originOf=bg=>'o_'+(ORIGINS[bg]?bg:'soldier');
(()=>{
  for(const prof in PROF_TREE){PROF_TREE[prof].forEach((pair,tier)=>pair.forEach(([id,t,n,m,d],i)=>{
    TREE[id]={id,t,n,m:nodeMods(m),...(m.attr?{attribute:Object.keys(m.attr)[0]}:{}),d:d||'',prof,tier,pair:pair[1-i][0],side:i?1:-1,links:[],entry:tier===0}}))}
  // (the bonus nodes: a run of PATH_RUN between each two tiers, its first joining both below, its last both above; PATH_TAIL past the
  // last tier; each a ring of its own, the next of TREE_PATH's in turn (a repeat named II, III…); the tiers' rings between them)
  const link=(a,b)=>{TREE[a].links.push(b);TREE[b].links.push(a)},ROMAN=['','',' II',' III',' IV',' V',' VI',' VII',' VIII',' IX',' X',' XI',' XII'];
  for(const prof in PROF_TREE){const T=PROF_TREE[prof],B=TREE_PATH[prof]||[{hp:4}],seen={};let n=0,ring=0;
    const bonus=(tier,from)=>{const m={...B[n%B.length]},f=PATH_FADE[Math.min(tier,PATH_FADE.length-1)];if(n>=B.length)delete m.learn;for(const k in m)if(k!=='learn')m[k]=+(m[k]*f).toFixed(3);n++;const id=prof+'_p'+n,key=Object.keys(m).find(k=>k!=='learn')||'hp',nm=PATH_NAME[key]||'Practice';seen[nm]=(seen[nm]||0)+1;
      TREE[id]={id,t:'b',n:nm+(ROMAN[seen[nm]]||''),m,d:'',prof,tier,hub:true,ring:++ring,links:[]};for(const f of from)link(f,id);return id};
    T.forEach((pair,t)=>{if(t)ring++;for(const [id] of pair)TREE[id].ring=ring;
      const lo=pair.map(([id])=>id);let last=lo;const run=t<T.length-1?PATH_RUN[Math.min(t,PATH_RUN.length-1)]:PATH_TAIL;
      for(let r=0;r<run;r++)last=[bonus(t,last)];if(t<T.length-1)for(const [hi] of T[t+1])link(last[0],hi)})}
  // (the weapon arts: each off its node, on its side, the art a ring and a tier on, its upgrade one more of each)
  for(const prof in TREE_ARTS)for(const [from,...two] of TREE_ARTS[prof]){const F=TREE[from];let prev=from;
    two.forEach(([id,n,m,d],j)=>{TREE[id]={id,t:'w',n,m:nodeMods(m),d,prof,tier:F.tier+1+j,ring:F.ring+1+j,side:F.side,art:true,links:[]};link(prev,id);prev=id})}
  // (the side branches: each off its node, on its side, a tier on each, on the next ring of bonus nodes but one with no pair on it or
  // beside it, so a pair's name never runs under a branch's node)
  for(const prof in TREE_BRANCH){const T=PROF_TREE[prof],pr=new Set(T.flat().map(([id])=>TREE[id].ring));
    for(const [from,...ns] of TREE_BRANCH[prof]){const F=TREE[from];let prev=from,ring=F.ring;
      ns.forEach(([id,t,n,m,d],j)=>{if(TREE[id])throw new Error('tree: '+id+' twice');ring+=2;while(pr.has(ring)||pr.has(ring-1)||pr.has(ring+1))ring++;
        TREE[id]={id,t,n,m:nodeMods(m),d:d||'',prof,tier:Math.min(F.tier+1+j,T.length-1),ring,side:F.side,lane:F.side*BRANCH_OUT,branch:true,links:[]};link(prev,id);prev=id})}}
  for(const bg in ORIGINS){const O=ORIGINS[bg];TREE['o_'+bg]={id:'o_'+bg,t:'origin',bg,n:O.n,m:nodeMods(O.m),links:[],d:''}}
  for(const r in RACES)TREE['r_'+r]={id:'r_'+r,t:'race',n:RACES[r].n,m:nodeMods({attr:RACES[r].attr}),links:[],d:''}
  // describe the small nodes from their effects
  for(const id in TREE){const N=TREE[id];if(!N.d)N.d=(N.t==='origin'?'Where a '+N.n.toLowerCase()+' begins. ':'')+describeNode(N.m)}
})();
// (a node's effects with an old attribute's made into its bonuses, attr gone)
function nodeMods(m){if(!m.attr)return m;const o={...m};delete o.attr;return attrMods(m.attr,o)}
function describeNode(m){
  const L={fistPct:'{%} bare-handed damage',hp:'+{} health',dmg:'+{} damage',reach:'+{} reach',sp:'+{} stamina',mp:'+{} mana',slots:'+{} unit slot',prison:'+{} prisoners',morale:'+{} minimum morale',
    hpPct:'{%} health',dmgPct:'{%} damage',cd:'{%} swing time',spd:'{%} battle speed',crit:'{%} crit chance',block:'{%} less blocked damage',dr:'{%} less damage taken',
    mpPct:'{%} mana',mpRegen:'{%} mana regeneration',spRegen:'{%} stamina regeneration',travel:'{%} travel speed',vis:'{%} vision',tHp:'{%} troop health',tDmg:'{%} troop damage',food:'{%} less food eaten',
    hire:'{%} cheaper hiring',train:'{%} cheaper training',loot:'{%} battle gold',fistCd:'{%} bare-handed swing time',regen:'+{} health per second',
    kLock:'a lock’s right place {%} wider',kPick:'+{} pick for every lock',kGive:'picks stand {%} more strain',kHush:'guards {%} slower to be sure of you',kTrap:'a trap’s safe part {%} wider',kTry:'+{} try at a guard’s keys',kThrow:'+{} throw at dice',
    kHeat:'iron stays hot {%} longer',kMark:'the right heat {%} wider',smithy:'{%} cheaper smith’s work',kSeat:'a wild horse throws you {%} less',kGrip:'{%} harder push at arm wrestling',kBreath:'{%} more breath at arm wrestling',
    kLance:'{%} steadier lance at the joust',kSpur:'the moment to spur {%} longer',kTilt:'shield and helm {%} easier to strike at the joust',kPurse:'{%} bigger purse at the joust'};
  const out=[];
  if(m.learn)out.push(Math.round(m.learn*100)+'% faster learning of this proficiency');
  if(m.sk)for(const k in m.sk)out.push('+'+m.sk[k]+' '+SKILLS[k].n);
  for(const k in L)if(m[k]){const v=m[k],pc=Math.round(v*100);out.push(L[k].replace('{}',v).replace('{%}',(pc>0?'+':'')+pc+'%'))}
  return out.join(', ')+'.';
}
