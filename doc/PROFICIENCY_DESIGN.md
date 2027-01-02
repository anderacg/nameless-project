# Proficiency: how your hero grows (design)

The owner, 2026-11-08:
- "Change the name Discipline to Proficiency, Basic to Trait."
- The skill page: 1. Proficiency, 2. Tree, 3. Trait, 4. Skill Bar.
- "Your proficiency grows as you do certain actions or doing something like the current system do. And the level progress will just based on your proficiency progress."
- "A proficiency cap for each at 99 max then we calculate the level based on that. The hero, lords, companions will start at 0; companions or lords may grow their own way."
- The combos now in Basics "should be unlocked via skill tree instead."
- Old saves: "wipe old save for now". No switch back: "revamp to new".

Status: **built** (2026-11-08). Numbers in `PROF` (`data/progression.js`).

## 1. What exists today

| Part | Where | How it grows |
|---|---|---|
| **Level** | `world/characters.js` `gainXp`, `LV_XP = level × 60` | Flat experience from battles, quests and finds. |
| **Tree points** (`P.tp`) | `Character#levelled` | One per level. |
| **Disciplines** (19) | `data/progression.js` `SKILLS`, `Character#train` | By use, 0 to 10 (`SK_XP = (level+1) × 20`). A knack (`P.apt`) makes one rise faster. A past starts a few at 1 or 2. |
| **Basics** | `ui/talents.js` `SPECIAL` | Combo, Third Blow at weapon discipline 3, finisher choice at 6, Dodge Roll, Shove, Shield Bash. |
| **Skill bar** | `ui/talents.js` | Ten slots for the active skills the Tree unlocked. |

## 2. The model

**What you do → your Proficiencies rise (0 to 99) → their rising fills your level → each level gives one Tree point.**

## 3. Names

- **Discipline → Proficiency** and **Basics → Traits** wherever the player reads them: the tabs and help lines, the messages, the loading tips, companion notes, unit cards, the wiki and the README.
- **Unchanged:**
  - The battle stance "Discipline" (hold ground, F): the owner, "leave it alone".
  - Code names (`SKILLS`, `P.sk`).

## 4. Proficiencies

### 4.1 Growth
- Each proficiency runs **0 to 99** (`PROF.max`). *(2026-11-08, the owner: no top for now, at most 9999. A made character still starts at no more than 99 (`PROF.made`), and the effects made for 99 (prices, Survival's food, Blocking's stamina, sight) read no further (`skillSafe`); the rest grow on.)*
- It rises **by use, as now**: the existing `train(...)` calls stay.
- **Pace:** reaching 99 takes about as much practice as reaching 10 does today. A level needs `PROF.xp0 + PROF.xpUp × level` practice (4 + 0.145 × level; 0 to 99 is 1099, as 0 to 10 was 1100), so early levels come quickly and later ones slowly.
- **A knack** (your race's or past's) still makes its proficiency rise faster, as today.

### 4.2 What a level is worth
- Every effect is measured in **power**: `skill(k) = level / PROF.per + Tree and gear bonuses`, with `PROF.per` = 9.9. So 99 gives today's 10, and every level in between counts a little; there are no steps of ten.
- Tree nodes and gear keep their "+1 One-Handed" in power, worth 10 proficiency levels.
- The descriptions read in tens of levels: "+0.6 damage per 10 levels".

### 4.3 Where you start
- **Everyone starts at 0** (the owner): your hero, companions, lords.
- **A past's head start** (e.g. a Veteran's One-Handed) becomes a **free starting proficiency**:
  - `PROF.pastPer` = 10 levels per point of today's bonus, so the Veteran starts at One-Handed 20.
  - It **does not count toward your level**: every past begins at level 0.

### 4.4 Battle and quest rewards
Today's flat experience becomes practice (`PROF.reward`, the share of the old amount):
- **A won battle:** the weapon proficiency your hero fought with, plus Leadership and Tactics.
- **A lost battle, or one fled:** the same, smaller.
- **A tournament:** your weapon and Athletics.
- **A monster or lair slain:** your weapon.
- **A quest:** trains what fits its kind (`QUEST_TRAIN`):
  - Persuasion for talks, envoys and surrenders;
  - Scouting for searches, rescues and missing people;
  - Trade for deliveries and caravans;
  - your weapon and Leadership for fights;
  - Medicine for the sick.
- **The hermit's lore, a ruin's carvings:** Scouting and Tactics.

## 5. Level from proficiency

- **Progress** = the sum, over all proficiencies, of each one's level gained × its **weight** (`PROF.weight`), counting part of a level as its bar fills. So your level bar moves with every hit or sale.
- **Starting levels from your past aren't counted.**
- **Level n** needs `PROF.step × n(n+1)/2` progress (`step` = 50), where a proficiency at level L gives `L(L+1)/2` × its weight. Level 10 needs 2750: one proficiency from 0 to about 74. Every proficiency at 99 (weights as below) is 17.2 × 4950 = 85140, about level 57.
- **Weights** (the owner: "go with your recommendations") make the proficiencies that rise very easily count less:

  | Weight | Proficiencies |
  |---|---|
  | 1 | One-Handed, Two-Handed, Blocking, Archery, Spellcraft, Unarmed, Leadership, Tactics, Medicine, Engineering, Persuasion, Hunting |
  | 0.8 | Riding, Woodcraft, Survival, Stewardship, Athletics |
  | 0.6 | Scouting, Trade |

- **Repeats:** the same cheap action again and again gives less. A proficiency's practice within the same in-game hour shrinks after `PROF.burst` uses (×0.5, then ×0.25). It recovers the next hour.
- **Each new level** gives **one Tree point** (the owner: "1 per level"). The toast reads "Level 7: +1 tree point", with the proficiency that did it.
- **No more flat experience.** `gainXp` for the hero and companions now trains (§4.4).

## 6. Companions and lords

- **Companions** level the same way as your hero (the owner: "based on yours"). One who joins grown in a story (Ander) keeps his level, and what he was good at is a free start, as a past's. They train their fighting proficiencies by use, plus their share of battle rewards. Their Skills window gets the same four tabs.
- **Lords and chieftains** grow their own way (the owner: "yes"). They keep today's levelling: their experience by wins and time, and a level's Tree point spent at once by their class. Their proficiencies start at 0 and grow with their level, so a lord of level n has his class's proficiencies at about 5 × n (half his level in power, as today).

## 7. The skill page

Tabs, in the owner's order: **Proficiency · Tree · Trait · Skill bar**. It opens on Proficiency.

- **Header:** "Skills · Level 7 · 1 tree point".
- **Proficiency:**
  - **Top:** the level bar ("Level 7 · 61% to 8"). The proficiency that raised it most lately is named.
  - **Rows**, grouped: Fighting, Command, The road, Trade and rule. Each shows its name, its level out of 99 with its bar, "+n" from the Tree and gear, the knack mark, what it does now, and its weight toward your level when that is under 1.
- **Tree:** as today, plus the combo's nodes (§7.1).
- **Trait:** the innate moves plus your race's and your past's traits, all in one place:
  - Moves: the two-blow combo, Dodge Roll, Shove, Shield Bash.
  - Race: an elf's forest pace, a dwarf's hills and frost, an orc's heat and swamp, a human's roads.
  - Past: what it gave you, and its knack.
- **Skill bar:** as today.
- **Frame:** header, choices only, the bottom bar from `nav()`, Esc follows the bar. It works at phone landscape (844×390).

### 7.1 The combo's upgrades on the Tree (the owner)
- Today the Third Blow comes at weapon discipline 3, and the finisher choice at 6.
- They become **Tree nodes**, off the Might spine, near Brute Force:
  - **Third Blow** (an ability node: the combo ends in a third, heavier blow);
  - then two exclusive **notables**, **Stunning Finisher** and **Crushing Finisher**. Taking one locks the other, as the choice does today.
- The same for every weapon, as the combo is.
- `COMBO_UP` and the finisher choice button go.

## 8. The owner's answers

| # | Question | Answer |
|---|---|---|
| 1 | Battle and quest rewards | Turn them into practice (§4.4). |
| 2 | Level from proficiency | Cap 99 each, level calculated from them. Everyone starts at 0. Companions and lords may grow their own way. |
| 3 | Easy proficiencies | Weights and fewer repeats (§5). |
| 4 | Ceiling | Answered by 99. |
| 5 | Tree points | One per level. |
| 6 | A past's head start | Free, and not counted toward level. |
| 7 | Companions | The same as the hero. |
| 8 | Lords and chieftains | Their own levelling. |
| 9 | Trait tab | Moves plus race and past traits. The combos move to the Tree. |
| 10 | The stance "Discipline" | Leave it alone. |
| 11 | Old saves | Wipe them: a save from before is refused, with a notice, and a new game starts. |
| 12 | Off switch | None: the new way only. |

## 9. What changes in code

| Change | Files |
|---|---|
| `PROF` table; proficiency 0–99, its practice curve, power (`skill`), weights, repeats | `data/progression.js`, `world/characters.js` |
| Level from proficiency progress; one Tree point per level; `gainXp` → practice for the hero and companions | `world/characters.js`, `battle/engage.js`, `resolution.js`, `sides.js`, `story/quest.js`, `outcome.js`, `world/sites.js`, `critters.js` |
| Starting levels at 0; a past's free start; lords' proficiencies from their level | `core/state.js`, `world/leaders.js`, `world/companions.js` |
| Combo upgrades as Tree nodes | `data/tree.js`, `battle/combat.js`, `core/talents.js` |
| The page: tabs, Proficiency rows and level bar, Trait tab, renames | `ui/talents.js`, `companionpage.js`, `unitcard.js`, `loading.js`, `style.css`, wiki |
| Old saves refused (version bump), with a notice | `core/save.js` |
| Tests: a new `proficiency` suite (0–99, the curve, power, weights and repeats, level from progress, a Tree point a level, rewards as practice, the past's free start, combo nodes, companions, lords, an old save refused); suites that expect flat experience, levels or discipline numbers brought up to date | `tests/` |
| Fingerprints: W7, W8 and B2 (the save and lords' levels) and the battle suites where heroes' numbers change. Re-recorded with reasons. The proof is the commit before. | `tests/worldprint.js` and others |

## 9b. Since built: a tree for each proficiency, and the level's choice (2026-11-08)

The owner: "make each skill tree separated by proficiency"; "when you level up you choose to upgrade health, stamina or magic". This replaces §5's and §7's Tree point:
- Each proficiency has its own tree (`data/tree.js` `PROF_TREE`): milestones (15, 35, 60, 90 for the fighting ones and Leadership; 15, 35, 60 for the rest), two nodes at each. Its points, one each 15 levels of it (`TREE_PT`), are spent freely on any node a milestone has opened that grows from the tier below (the owner: "freely spend based on their preferences"). Drawn as a tree that grows when shown.
- Each level is a choice of +10 health, +10 stamina or +10 mana (`LEVEL_UP`); the level no longer adds these by itself.
- Companions choose in their own trees; lords and chieftains choose for themselves, their trees opening as if their proficiencies were 8 × their level (`AI_TREE`).
- The skill page's Tree tab is now Skill trees: the shown one's milestones the whole page, the proficiencies switched under it (‹ ›, or the list of them all from its name). See `prototype/README.md`, "Skill trees by proficiency".

## 11. Skyrim's loop, no attributes (2026-11-08, step 1 built)

The owner: "I want a scale to be like a skyrim. You get XP from quest, battle, etc. and from proficiency. Once level up you will get skill point to be spend on the proficiency trees"; "no more cap based on the proficiency like every 15, 30"; "no cap on max how you can gain proficiency"; "nerf the buff from proficiency and attribute"; "refine background start bonus ... up to 15"; "remove attribute system and turn into bonus upgrade along journey path in tree". Asked: Skyrim-like pace, a node a quarter strong at proficiency 0, gold to unlearn, companions' points yours (theirs while away), checks by the relevant proficiency. This replaces §5, §9b's points and level choice:
- **Experience and level** (`data/progression.js` `LEVEL`; `characters.js` `gainXp`, `addXp`, `xpNeed`, `HERO_XP`): a deed gives experience (battles, quests, beasts, lore), and practice as before (`REWARD_TRAIN`); each level a proficiency reaches gives experience equal to it (`LEVEL.prof`). The next level takes 75 + 50 × your level (about level 10 in two or three hours, 30 in fifteen, 50 in forty). Each level: one skill point (`LEVEL.pts`). Your damage gains 1 a level (was 2). No health, stamina or mana to choose (`LEVEL_UP`, `P.lvUp`, `lvPick` gone).
- **Skill points** (`core/talents.js` `points`, `canTake`): one pool, spent on any tree; no milestone: a node opens once a node of the tier below in its tree is learned. Unlearning costs gold, as before.
- **A node's strength** (`TREE_SCALE`, `treeScale`, `core/state.js` `nodeScale`, `tmOf`): a quarter at its proficiency 0, whole at 100, then 0.5 × ln(level ÷ 100) more. A unit slot and a prisoner are whole at once (`TREE_SCALE.whole`).
- **Rebalanced (2026-11-13, built):** a node costs by kind (`TREE_COST` s/b 1, n/a 2, k 3), a tier opens at its proficiency's `TREE_GATE` (0, 10, 25, 45, 70), a node's strength × `TREE_SCALE.most` 0.6 (15% at 0, 60% at 100), origins halved, a tier more in every tree, per-node icons; the hero's start lower (`HERO_BASE` 46/6/0.48 s, `LEVEL.dmg` 0.5).
- **No top on a proficiency** (`PROF.max` Infinity); its power (`profPow`): .06 a level to 100 (6), then 2.5 × ln(level ÷ 100) more (10 at 500, about 12 at 1000; was a level ÷ 9.9, 10 at 99). `PROF.per` is now the levels to a point of power (16.7): a lord's, chieftain's or companion's made proficiencies give the power they gave before. The effects made for the old top read a proficiency only to 99 (`skillSafe`). Your army's unit slots: one more each 16.7 levels of Leadership past 33 (all ten at 150; was each 10 past 20).
- **Attributes are gone** (`P.attr`): your past's and race's are their bonuses (`ORIGINS` attr, `TREE.r_<race>`: half what a point gave: `ATTRS[k].fx`, `attrMods`), a node's "+2 Strength" too; a companion's (Ander's) is his own (`o.own`). Your hero starts as the old start with every attribute 2 (`HERO_BASE`). A check that named one reads the proficiency it is about (`data/encounters.js` `ENC_STAT`, `data/jobchains.js`: horse and sneaking Athletics, the mine Engineering, the wisps Spellcraft, respect and haggling Persuasion…; a story's condition, `attrCheck`: the best of `ATTRS[k].profs`).
- **Your past** grants three levels and 12.5% faster learning per point in its proficiencies (`PROF.pastPer`, `PROF.pastApt`). The largest head start is six levels and 25% faster learning.
- **Lords and chieftains** get a point a level and spend it themselves (`autoTree`: their class's nodes, else their strongest proficiency's tree); **companions** get a point a level for you to spend, spent by themselves while away leading a party; a newcomer spends what its level has given it as it joins.
- **The round tree (step 2, built; the owner: "one big circle node tree spans across each proficiency"):** every proficiency a slice of one wheel round your origin, by group (`data/tree.js` `TREE_RING`: Fighting, Body and wilds, Command, Word and coin). A path runs out from the middle: its first tier's pair open at once (`entry`), then between each two tiers a run of two bonus nodes (`PATH_RUN`; the owner, 2026-11-09: "add more attribute nodes to each proficiency"), the first joining both below, the last both above (`links`), and two more past the last tier (`PATH_TAIL`); each gives the next of its proficiency's four bonuses (`TREE_PATH`, named by `PATH_NAME`, a repeat II, III: health, damage, stamina, mana, troops, travel, thrift…; the first also its proficiency learned 10% faster). Each node has its ring out from the middle (`ring`). A node opens once a node linked to it is learned (`core/talents.js` `reach`, `canTake`); unlearning only while every other learned node is still reached from the middle (`canRefund`); `pathTo(id)` the nodes still to learn on the way. 63 tiers' pairs and 126 bonus nodes, 252 in all. Lords and chieftains walk the way to their class's nodes (`CLASS_PICK`, an active skill near the front), else their strongest proficiency's tree.
- **Its page** (`ui/talents.js` `treeSvg`, `treePos`, `TREE_ROUND`; `fieldbook.css` "the round tree"): the shown slice turned to the top, the wheel spinning to it when ‹ › or the list change it (`G.skRot`); its names beside their nodes, the other slices dim; a tap on another slice's node turns to it; ◎ the whole circle (`G.skWhole`, every slice named, a name turning back to it). No two nodes touch (the owner, 2026-11-09: "make the node not overlap"): every node evenly spaced round its ring, a pair a quarter of its slice either side of its middle, the first ring at 400 (`TREE_ROUND.r0`, `spread`). **Step 3, built:** a drag pans the wheel, two fingers, the mouse wheel or a trackpad's pinch zoom about the point under them, + and − a step (`TREE_PAN`, `twSet`, `twZoom`); the view is kept while the same slice (or the whole wheel) is shown (`G.skVB`), another slice its own view again (`treeView`); a tap still chooses, a drag never does.

## 11b. Weapon arts (2026-12-01, built)

The owner: "Now can you add more physical skill based in weapon types? It can be unlock in different node path under weapon master trees"; chosen: in today's trees, all nine, each with its own look and an upgrade later in its tree; then "Make cool effects for each" and "Also let companions and lords use weapon skills".
- **The nine** (`data/abilities.js` `HERO_SKILLS` with `wpn`, numbers `WEAPON_ARTS`): Flurry (sword: three cuts .12 s apart, .7× each, the last +25% crit; cd 7), Rending Chop (axe: 1.4×, bleeds 3% of health a second for 5 s, armour cracked +15% taken for 6 s; cd 9), Shadowstep (dagger: blink behind the nearest foe within 70, unhurt .3 s, 2× sure crit; cd 10), Impale (spear, either grip: 1.2× down a 40 px line past the reach, the first pinned 1.5 s; cd 8), Crescent Cleave (greatsword: 1.4× in a half circle, reach +10, thrown back; cd 8), Skull Crack (warhammer: 1.8× crushing, stunned 2 s, armour cracked 8 s; cd 10), Shield Charge (a shield: a 60 px rush in .3 s, those in the way .5×, down .7 s and pushed, half damage taken the while; cd 12), Piercing Shot (bow: flat through up to 4, 1.5×; an arrow; cd 8), Heavy Bolt (crossbow: 2.2×, thrown back, staggered 1 s; a bolt; cd 10). Fixed distances grow with a man's size on the map (`meleeK`).
- **On the trees** (`data/tree.js` `TREE_ARTS`, node kind `w`, cost 2): a side branch off a node of a weapon's first tiers, out on its side (`ART_OUT`), its upgrade a ring further; placed so no two face each other across neighbouring slices on one ring. Flurry off Third Blow, Rending Chop off Strength, Shadowstep off Whirlwind (One-handed); Crescent Cleave off Toughness, Impale off Leap Slam, Skull Crack off Earthquake (Two-handed); Shield Charge off Toughness (Shield); Piercing Shot off Steady Aim, Heavy Bolt off Hawkeye (Archery). An art opens at the next tier's gate (10; 25 off a second-tier node), its upgrade at the one after.
- **Companions and lords** (`WEAPON_ARTS.ai`): their points spent as before (`autoTree` never takes an art node, so their builds are unchanged); each knows the art of what it holds from its level (3; Shadowstep, Impale, Skull Crack 6; Shield Charge 4), in a free slot of its own; another weapon, another art. A companion you lead gets it the same way, not from your points (simpler, and it follows its gear as you change it).
- **Later:** a companion's art bought on its tree instead; lords' arts in auto-resolve strength.

## 11c. The trees redesigned: longer branches, dearer milestones (2026-12-01, built)

The owner: "Redesign the skill tree to make more progression and more upgrade choices for all paths, rebalance bonus points for each node, nerf them a bit since we will add more nodes, I want to make active skills or passive ones to get harder, the bonus points to attributes and certain stats to be more filler for progression"; then, on exclusive choices: "There should be no permanent lock node, just you'll take more time to complete each branch". So no node locks another: the choice is which branch you push first, and each takes many levels to finish.
- **Deeper trees** (`data/tree.js` `PROF_TREE`): One-Handed, Two-Handed, Spellcraft and Leadership 8 tiers (were 5); Archery and Unarmed 7 (were 5); Blocking, Athletics, Tactics, Medicine and Scouting 7 (were 4); Engineering, Persuasion, Riding, Woodcraft, Hunting, Survival, Trade and Stewardship 6 (were 4). 258 tier nodes (were 164) and 383 bonus nodes (were 164), 641 in all, 659 with the weapon arts' 18 (were 328 and 346). Every old id is kept, meaning what it did (most a little weaker, some on another tier).
- **A tier's two nodes:** the first its stat side (a small or a notable), the second its milestone where it has one (an active, an upgrade, a finisher, a keystone). The cheapest way to a node walks the stat sides (`core/talents.js` `pathTo`, now cheapest in points, was fewest nodes), so a character aiming for an active gathers stats on the way.
- **Actives are milestones:** each tree with actives has its first on its third tier (gate 18) and its second on its fifth (gate 45), 3 points each (were 2, on the first or second tier). Every active has two or three upgrades after it, each a direction (node kind `u`, 2 points): Whirlwind Cyclone (wider) and Bladestorm (harder); Blade Dash Swift Dash (sooner, cheaper) and Deep Cuts (harder); Leap Slam Earthshaker (wider, stuns longer) and Quick Leap (sooner, cheaper); Earthquake Aftershock (wider, staggers longer) and Faultline (harder, sooner); Rain of Arrows Arrow Hail (wider), Barbed Rain (harder) and Endless Quiver (sooner, cheaper); Fireball Inferno (wider), Searing Fire (harder) and Spellweaver (sooner, with Frost Nova); Frost Nova Deep Freeze (longer, wider), Bitter Cold (harder) and Spellweaver; Healing Light Renewal (more), Radiance (wider) and Swift Mending (sooner, cheaper); War Cry Battle Hymn (longer, wider), Fearsome Roar (flinch) and Rallying Cry (sooner, cheaper); War Banner Standard Bearer (longer, wider) and Rallying Cry. Overcharge (a keystone) trades mana for harder spells. The combo's Third Blow and the finishers are upgrades too (2 points); Crushing Finisher is on One-Handed's seventh tier now.
- **Costs and gates** (`TREE_COST`, `TREE_GATE`): small and bonus 1, upgrade 2, notable 3 (was 2), active 3 (was 2), keystone 5 (was 3), weapon art 2 (as before). Gates 0, 8, 18, 30, 45, 62, 80, 100 (were 0, 10, 25, 45, 70). Keystones are each tree's last tier: 50 to 65 points to grow a fighting tree whole (was about 30).
- **The filler** (`PATH_RUN`, `PATH_FADE`, `TREE_PATH`): runs of 2, 3, 3, 3, 4, 4, 4 bonus nodes between tiers (were 2 each), 2 past the last; each bonus × `PATH_FADE` by its tier (1, 1.2, 1.2, 0.9, 0.6, 0.5, 0.4, 0.35): near the middle about what it gave, further out much less. Small nodes are lighter further out too: every tree's but One-Handed's, Archery's, Spellcraft's and Leadership's ×0.7 from the fourth tier, and the trees off the main fights' (Blocking, Athletics, Engineering, Persuasion, Scouting, Riding, Woodcraft, Hunting, Survival, Trade, Stewardship) ×0.8 from the second.
- **The weapon arts** (`TREE_ARTS`, unchanged in what they do) still open early: Flurry off Third Blow, Rending Chop off Strength, Crescent Cleave off Toughness, Shield Charge off Toughness, Piercing Shot off Steady Aim, Heavy Bolt off Hawkeye (first tiers: the art at 8, its upgrade at 18); Shadowstep, Impale and Skull Crack re-hung off second-tier nodes (Keen Edge, Two-Handed's Stunning Finisher, Heft: the art at 18, its upgrade at 30), as Whirlwind, Leap Slam and Earthquake they hung from sit deeper now. Two-Handed's and Blocking's first tiers are ordered so no two arts face each other across neighbouring slices.
- **No locks:** every node can be taken; refunds as before. `tests/treebalance.js` grows every tree whole.
- **Old saves** (no migration): `TalentService#settle` replays a record's nodes in the order learned and keeps each only while it could be taken (known, reached, its gate met, its points there); the rest are dropped and their points come back; a slot whose skill is no longer known is emptied. Run as your save loads (`core/session.js`) and once for each companion, lord or chieftain kitted before this session (`world/characters.js` `kit`, `SETTLED`).
- **AI characters** (`CLASS_PICK`): warrior Whirlwind, Riposte, Duelist, Blade Dash; guardian Steady Guard, Banner Bearer, War Cry, Thick Skin; rider Whirlwind, Mounted Pace, Duelist; archer Rain of Arrows, Marksman, Quick Hands, Eagle Eye; caster Fireball, Flow, Keen Mind, Frost Nova. A lord of level 2 to 6 has 2 to 6 points, so most now have no active skill from their trees until they level (their weapon arts are unchanged: those come with the weapon held).
- **The page** (`ui/talents.js`): two rings of bonus nodes sit closer (`TREE_ROUND.db` 30) than a tier's or an art's (`dr` 46); a slice's view is at most `span` high (830, as One-Handed's whole slice was), moved out to show the furthest node you have or can take with two rings past it (`treeView`), so names stay as large as before and the rest is a drag away; an upgrade is drawn as its own size (`r.u`); the pane names it a Skill or Combo upgrade.
- **Fingerprints** (on 09b3c93, Linux Chromium; none re-recorded, each move noted in its test): only what hashes a character's tree moved: `worldprint` W7 (the save's lords' trees; with every tree taken out it hashes the same), `battlesetup`'s eight field cases and `battleresolution`'s eight outcomes (they hash the world's lords and a captive chieftain whole: checked part by part, only those trees moved, never a unit on the field), `attackrules` lord_losses (the allied lord's tree). `actorrules`, `battlecommands`, `aishare`, W1-W6, W8 and B2 as before.

## 11d. Side branches: a shape for each tree (2026-12-03, built)

The owner: "Can you make skill tree path not fixed just two paths per proficiency?"
- **What changed** (`data/tree.js` `TREE_BRANCH`, `BRANCH_OUT`): every tree keeps its two paths and gains one or two side branches. A branch forks off one node of a pair and runs outward on that node's side, two to four nodes long, each a tier on (its gate), linked to the one before alone. It ends in a notable or an upgrade of the active it grows from. Branches fork off different tiers and sides, so the trees no longer share one shape: One-Handed off Riposte (left, three nodes) and Blade Dash (right, three); Two-Handed off Iron Hide and Earthquake; Blocking off Rearguard and Hold the Line; Archery off Marksman and Barbed Rain; Spellcraft off Keen Mind and Frost Nova; Leadership off Inspiring Presence and War Banner; Scouting off Vanish and Mapmaker; one branch for each of the rest. 65 nodes, 26 branches.
- **Costs and strength:** as any node of its kind (small 1, upgrade 2, notable 3), the strength by its proficiency's level as ever. A tree's branches add at most 30% to what it gives grown whole (`tests/treebalance.js`).
- **The page** (`ui/talents.js` `treePos`): a branch node sits at its lane (`BRANCH_OUT` 1.6 of a pair's spread from the slice's middle), on a ring of bonus nodes with no pair on it or beside it, so a pair's name never runs under it. Branch rings keep the bonus spacing (`ringRad` counts only pairs and arts as tiers). The node's pane says "side branch".
- **AI characters** never take a branch node (`world/characters.js` `autoTree`, as with the weapon arts): their builds and every fingerprint stay as they were.
- **Old saves:** nothing to do; the branch nodes are new.

**The budget.** Four builds, their proficiencies at each level as below, each skill point spent the AI's way (the way to its aims, then its strongest tree's lowest tier). Scored as the sum of each stat in units (10 health, 5% damage or health, 3% damage taken, crit, block, speed or troop bonus, 10 mana or stamina, 2 morale, a unit slot 2…; a keystone's cost counted against it). Swordsman One-Handed 30/55/80, Athletics 12/25/40, Blocking 8/20/35, Leadership 5/15/25 at level 10/20/30, aiming for Whirlwind, Blade Dash, Duelist; Archer Archery 30/55/80, Athletics, Scouting, Woodcraft, aiming for Rain of Arrows, Marksman, Eagle Eye; Battle mage Spellcraft 30/55/80, Medicine 12/30/45, aiming for Fireball, Frost Nova, Healing Light; Captain Leadership 25/50/75, Tactics 20/40/60, One-Handed, Persuasion, aiming for War Cry, War Banner, Drill Yard. `tests/treebalance.js` measures the same in the game.

| Build | Lv | Score (all) | Without keystones | What changes (before → after) | Actives | Keystones |
|---|---|---|---|---|---|---|
| Swordsman | 10 | 0.83 → 1.58 (90%) | 0.83 → 1.58 (90%) | hp 4.3 → 5.5; dmg 0.1 → 0.3; dmgPct 0.6 → 2% | whirl,dash → whirl | 0 → 0 |
| Swordsman | 20 | 4.92 → 4.05 (-18%) | 4.92 → 4.05 (-18%) | hp 11.5 → 14.1; dmg 0.4 → 0.7; dmgPct 5.6 → 4.5%; crit 3.2 → 0%; block 0 → 1.2% | whirl,dash → whirl,dash | 0 → 0 |
| Swordsman | 30 | 11.78 → 9.41 (-20%) | 8.72 → 9.41 (8%) | hp 16.8 → 18.1; hpPct -5.1 → 0%; dmg 0.8 → 0.9; dmgPct 30.1 → 9.8%; dr -7.6 → 0%; crit 6.1 → 4.6%; block 3.1 → 4.1%; cd -6.1 → 0% | whirl,dash → whirl,dash | 2 → 0 |
| Archer | 10 | 2.82 → 1.51 (-46%) | 2.82 → 1.51 (-46%) | dmgPct 0.6 → 2.1%; crit 0.9 → 1.3%; spd 0.6 → 0.7%; cd -2.3 → 0%; sp 1.4 → 1.4 | volley → volley | 0 → 0 |
| Archer | 20 | 8 → 6.21 (-22%) | 8 → 6.21 (-22%) | dmgPct 1.6 → 5.1%; crit 5.6 → 3.5%; spd 1.6 → 4.2%; cd -3.2 → 0%; sp 4 → 7.8 | volley → volley | 0 → 0 |
| Archer | 30 | 18.94 → 12.51 (-34%) | 12.27 → 12.51 (2%) | hpPct 10.2 → 0%; dmgPct 21.4 → 6.5%; crit 10.7 → 8.5%; spd 8.2 → 5.4%; cd -4.1 → -3.1%; sp 5.1 → 11.2; slots -1 → 0 | volley → volley | 2 → 0 |
| Battle mage | 10 | 1.94 → 2.56 (32%) | 1.94 → 2.56 (32%) | mp 7.1 → 11; mpPct 0 → 3.3%; mpRegen 12.3 → 2.3% | fireball,nova,heal → fireball | 0 → 0 |
| Battle mage | 20 | 12.52 → 6.24 (-50%) | 5.37 → 6.24 (16%) | hpPct -8 → 0%; mp 15.1 → 28.6; mpPct 29 → 8%; mpRegen 60 → 9.9% | fireball,nova,heal → fireball,nova | 1 → 0 |
| Battle mage | 30 | 20.72 → 10.36 (-50%) | 11.54 → 10.36 (-10%) | hp 0 → 5.3; hpPct -10.2 → 0%; dr 2 → 0%; sp 5.1 → 0; mp 46.9 → 38.8; mpPct 38.8 → 10.3%; mpRegen 81.1 → 12.6%; regen 0 → 18% | fireball,nova,heal → fireball,nova,heal | 1 → 0 |
| Captain | 10 | 1.71 → 1.89 (11%) | 1.71 → 1.89 (11%) | tHp 0.4 → 0.8%; tDmg 0.4 → 1.4%; morale 0.5 → 2.3; loot 2.9 → 0% | cry,banner → cry | 0 → 0 |
| Captain | 20 | 9.58 → 5.04 (-47%) | 9.58 → 5.04 (-47%) | tHp 7.7 → 4.2%; tDmg 3 → 3.6%; morale 4.3 → 4.9; slots 1 → 0; loot 4.6 → 0% | cry,banner → cry,banner | 0 → 0 |
| Captain | 30 | 15.38 → 10.85 (-29%) | 12.94 → 10.85 (-16%) | dmgPct -12.2 → 0%; tHp 17.9 → 7%; tDmg 11.2 → 7.7%; morale 7.5 → 6.3; slots 1 → 0; loot 5.9 → 7.1% | cry,banner → cry,banner | 1 → 0 |
| All four | 10 | 7.3 → 7.5 (3%) | 7.3 → 7.5 (3%) | | | |
| All four | 20 | 35.0 → 21.5 (-38%) | 27.9 → 21.5 (-23%) | | | |
| All four | 30 | 66.8 → 43.1 (-35%) | 45.5 → 43.1 (-5%) | | | |

What it shows: without keystones the builds' raw stats are about where they were at level 10 and 30 and lower at 20 (−23%, the Captain most: War Cry and War Banner cost 6 points now, and Tactics' notables are further); with them, much lower from level 20 on (−35 to −38%), because the old trees gave one or two keystones by level 20 to 30 (Berserker's Oath, Arcane Surge, Lone Wolf, Warlord) and the new ones none before about level 50. Health and stamina from the filler are a little higher early (the One-Handed and Archery paths), damage and the keystones' big percentages lower. This is short of the brief's "10 to 15% less" at level 20 and 30 when keystones are counted: the owner should say if keystones should come earlier, or the filler give more.

A tree grown whole at proficiency 100 gives a little more than before (+6 to +48%), for about twice the points:

| Tree | Tiers | Nodes | Points to grow it whole | At 100, whole |
|---|---|---|---|---|
| oneh | 5 → 8 | 20 → 41 | 31 → 64 | 14.1 → 16.44 (17%) |
| twoh | 5 → 8 | 20 → 41 | 30 → 65 | 11.22 → 13.26 (18%) |
| block | 4 → 7 | 16 → 35 | 23 → 55 | 13.04 → 17.93 (38%) |
| archery | 5 → 7 | 20 → 35 | 30 → 56 | 22.64 → 24.27 (7%) |
| spell | 5 → 8 | 20 → 41 | 28 → 62 | 24.38 → 27.08 (11%) |
| fist | 5 → 7 | 20 → 35 | 30 → 57 | 20.52 → 21.66 (6%) |
| athl | 4 → 7 | 16 → 35 | 21 → 51 | 22.22 → 25.93 (17%) |
| lead | 5 → 8 | 20 → 41 | 30 → 65 | 17.4 → 25.78 (48%) |
| tact | 4 → 7 | 16 → 35 | 22 → 53 | 19.9 → 27.2 (37%) |
| med | 4 → 7 | 16 → 35 | 21 → 54 | 13.5 → 16.63 (23%) |
| eng | 4 → 6 | 16 → 29 | 19 → 41 | 15.96 → 17.33 (9%) |
| pers | 4 → 6 | 16 → 29 | 20 → 43 | 15.5 → 18.32 (18%) |
| scout | 4 → 7 | 16 → 35 | 20 → 51 | 18.4 → 26.1 (42%) |
| ride | 4 → 6 | 16 → 29 | 17 → 39 | 15.18 → 18.64 (23%) |
| wood | 4 → 6 | 16 → 29 | 18 → 41 | 17.18 → 19.98 (16%) |
| hunt | 4 → 6 | 16 → 29 | 17 → 39 | 12.4 → 16.16 (30%) |
| surv | 4 → 6 | 16 → 29 | 18 → 41 | 16.72 → 19.65 (18%) |
| trade | 4 → 6 | 16 → 29 | 17 → 37 | 14.8 → 19.55 (32%) |
| stew | 4 → 6 | 16 → 29 | 17 → 37 | 13.8 → 16.91 (23%) |


1. **Names, tabs, the Trait tab.** Display only.
2. **Proficiency 0–99 and power.** Every effect keeps today's strength at 99.
3. **Level from proficiency, Tree points, rewards as practice, repeats.** Starting at 0, the past's free start.
4. **Combo upgrades on the Tree.**
5. **Companions and lords.**
6. **Old saves refused; tests, fingerprints, docs.**

## 11f. Thievery and Smithing (2027-01-02, built)

The owner: "Add skills and progression relevant to these minigames allow growing and etc". Two proficiencies more, 21 in all, in a group of their own (Craft and cunning), each a tree of six tiers with a side branch and no active skill; a second side branch for Riding (the joust, wild horses) and for Unarmed (arm wrestling). They grow by the mini games alone: doc/KNACKS_DESIGN.md "Growing". The wheel's first ring is farther out (`TREE_ROUND.r0` 400 to 470) so that 21 slices do not touch. An older save starts both at 0.

## 11e. The skill fixes (2026-12-21, built)
The owner: "now build batch C, the skill fixes" (from the audit of skills and their effects). The rules' numbers are in `data/abilities.js` `SKILL_RULES`.
- **War Banner:** one a side (`battle/abilities.js` `Banners`, `B.banners`); a new one replaces its side's old one. Its ground is live: each frame every friend of its side within its ring is warded (`wardT` kept at `banner.linger` s), so men who come up later are warded too, and men who walk off lose it soon after. Its time runs in the battle's loop, with a hero or none (it was counted only in the hero's step). The AI plants one only when its side has none. 10 s (was 8), cooldown 20 s (was 24). The ring over a man (`gfx/vfx.js` `stateRings`) now shows when he is warded, by a banner or a Blessing.
- **Fireball** bursts where it was aimed (at most its range, 140 px) if no one is in its way (`battle/projectiles.js` `MagicBolt` `step`, `splash`; `src.burst`). Before, it flew 1.4 s and burst only on a body.
- **Bosses and big beasts:** a bleed takes a third of the share it takes from others (`bleed.big`; Rending Chop took 15-24% of a boss a chop). Stunned again within 5 s, they are stunned for less: 1/(1 + 0.6 × the stuns before) (`stun.dr`, `stun.decay`; `battle/combat.js` `stun`). A big beast's ×0.4 is kept. Wolf Mother and the Bandit King, not big, had no cut at all.
- **The second actives, stronger:** Earthquake 1.6× (was 0.9×), stunned 1 s (was 0.6), cooldown 10 s (was 12); Frost Nova 1.4× (was 0.7×), cooldown 11 s (was 14); Blade Dash 1.6× (was 1.1×). Leap Slam's landing is 1.5× its tuning (`A.dmg`; was a fixed 1.5).
- **A foe's weapon art shows itself first** (`tell`; `castAbility` `artWarn`): a short wind-up as a chant's (raised high, its bar filling), 0.2-0.35 s by the art (Skull Crack 0.35, Shadowstep 0.3), broken by a stun. Your side's and your hero's land at once.
- **Descriptions as the code is:** Keen Mind +22 mana (no Intellect); Silver Tongue 20% and Drillmaster 40% less (then a little more as the node grows); Shield Charge stuns; Frost Nova's half speed, Leap Slam's 1.5×, Earthquake's and Blade Dash's numbers stated; the tree's node pane says its numbers are full strength and what share it gives now.
- Tests: `tests/skillfixes.js`.
- **Fingerprints:** the five battle suites and `rts` (seeds 1, 2, 44) held. aishare's whole-army battle (seed 4242) moved, d7a75bd6 to 73cbce05: its lords cast their charged skill (`LORD_CHANT`: banner, quake); with `LORD_CHANT.on` false the base and this give the same. Its recorded 3450e9cc was already stale: the holdings' men riding out (cad41a22) had moved the world it begins on to d7a75bd6. Both reasons are in `tests/aishare.js`.
