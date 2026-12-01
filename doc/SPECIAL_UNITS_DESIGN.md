# Special units

The owner, 2026-12-01: "Add special units for each race or factions? Or even bosses or special enemy. Like wolf tamer or beast tamer". I proposed six; the owner: "Work on all of your suggestions (units)" and "Hold on the new sprite" (so they are drawn at today's 16-px figure scale, not the 32×32 draft). Bosses are another agent's work.

## 1. What and why

A special is a troop with a new way to fight, not new numbers. Each one passes this filter:

- **New behaviour, not new numbers.** Its stats sit inside today's troops' (no unit card bar moves).
- **A counter you can read.** You can see what it does, and what beats it.
- **Built from existing systems.** Beasts and their kinds, the charged skills, a weapon art's pin, the War Banner's ward, a War Cry's spur.
- **Fits a people or a region.** One for each of the four peoples, two for the outlaws and goblins.
- **Readable at sprite size.** A piece of its own on the 16-px figure: a wolf pelt, a white surcoat, antlers, a whip, a net.
- **Out of random army generation at first.** No world's army holds one, so worlds and the recorded fingerprints do not move.

## 2. The six

| Side | Unit | What it does | Counter |
|---|---|---|---|
| Orcs | **Warg Master** | Brings 2 or 3 wolves bound to him. They fight round him, set on his foe, never past his leash. His charged **Howl** (0.6 s) spurs him and his wolves (a War Cry's: 30% harder, 25% faster) for 5 s. | Kill him: the pack scatters (routs off the field). |
| Humans | **War Priest** | Chants **Healing Light** (the hero's skill, 1.1 s) and a **Blessing** (0.9 s): his men within 70 px take 25% less damage for 8 s (the War Banner's ward). | Stun him mid-chant (a stun breaks any chant), or shoot him: 40 health, leather. |
| Dwarves | **Runesmith** | Readies a **Rune of Binding** (0.8 s) where foes stand thickest, up to 150 px off: 30 px round, 6 s. A foe standing in it is slowed to half pace and takes 20% more damage (as cracked armour). | Step out of it, or rush him. |
| Elves | **Beastcaller** | **Calls a wild hart** (1.2 s chant, 2 at once) that runs down shooters first. **Vines** (0.5 s) root the foe nearest his aim, a rider first, for 2.5 s. | Cavalry reach him fast: 36 health. His harts run when he falls. |
| Bandits, goblins (enemy only) | **Beast Tamer** | A cave bear on a chain fights beside him (the chain drawn). | Kill the tamer: the bear breaks loose. For 8 s it falls on whoever is nearest, either side's (it walks up to and strikes its own side's men itself), then runs. |
| Bandits, goblins (enemy only) | **Netter** | **Throws a net** (instant, 18 to 90 px): the man hit is pinned where he stands for 2 s (the spider's web projectile, so also slowed). | A friend standing beside the pinned man cuts him free three times as fast. Focus the netter: 30 health. |

Every distance is multiplied by a man's size on the map in a fight on the map (`meleeK`, 3).

## 3. The shared pieces

- **Bound beasts** (`battle/specials.js` `Bond`): a special's beasts, spawned with the armies (`Specials.muster`, from `setup.js` `createUnits`). Their group (`g.bound`) is his to lead: no AI captain orders it (`commander.js` `groups`, the stall watch), and it is never yours to order (`setup.js` `createGroups`: not a player group). Each think (0.3 s) it is set on his foe (his target, else the nearest foe he sees within 90 px; a hart: a shooter first), else walks to his heel, and comes back at a run past 150 px. When he falls, `lose` decides: `scatter` (the pack routs) or `loose` (the bear's rage, then it runs). A beast that dies is no loss of your band (`attacks.js` `fell`). A Beastcaller's harts are made in the fight (`Bond.make`, `summon`, `Specials.spawn`).
- **Their skills** (`data/specials.js` `TROOP_SKILLS`, kind `'troop'`): in `ABILITIES`, but never in `HSKILLS` (the hero's skills), so no skill tree or slot lists them. Cast through the one path: `chooseAbility`, `castAbility`, `chantStep` (`battle/abilities.js`); their casts join `CAST` and `ABILITY_WHEN` as the weapon arts do. Charged ones are in `SPECIALS.chant` (`chantOf` reads it beside `SKILL_CHANT`, so the heroes' table and its tests stay as they were).
- **Troop casters** (`CasterActor`, `actors.js` `Actor.of`, `u.caster`): a troop whose kind has `actives` keeps a champion's state (`ChampionMind.stateOf`: cooldowns, mana), stands while it charges or chants, and thinks every 0.3 s as a champion does. The priest gets his mana back (`mpRegen`).
- **Field effects** (`SpecialField`, `B.specials`, stepped by `battle.js` after the weapon arts' marks): the runes lying on the field; nets cut free by a friend beside the pinned. Vines and nets pin with `ArtMarks.pin` (its `k` the look). Nothing is set, and the battle steps as before, when no special or bound beast is in it.
- **Looks** (`gfx/people.js` `PEOPLE_LOOK`, a `sig` of signature pieces and a `temper` on the troop itself; `gfx/specialfx.js`): the Warg Master in furs under a wolf's pelt with a wolf mantle; the War Priest in a white surcoat with his side's cross, a white hood and a staff; the Runesmith horned, in iron, his hammer's rune lit, a satchel; the Beastcaller hooded in green under antlers (`dollfigs.js` `DOLL_HELM.antlered`); the Beast Tamer an outlaw with a whip (`weapons.js` head `whip`); the Netter hooded with a net in his fist (head `net`); the goblins' own. Effects: a rune's ring on the ground, the tamer's chain, a net or vines on the pinned (all drawn in Light too: you must see them); a howl's waves, a blessing's ring and motes, leaves where a hart comes or vines burst (none in Light). Drawn only, the stream `fxr`, never `Math.random`.

## 4. Where they appear

- **Never in the world's armies.** Not in world generation, `armyOf`, lords' rosters or bands' lists: they come only to the fight, and go with it. `worldprint` holds.
- **Enemy lords** (`SPECIALS.enemy.lord`): a lord of level 4 or more leading 12 or more brings his people's special to a fight 60% of the time; two from level 8. Decided at the battle's start from the fight's own stream (`Specials.stream`: who it is against and the day; no `Math.random` drawn), so the same fight brings the same specials.
- **Bands** (`SPECIALS.enemy.band`): a bandit or goblin band of 12 or more (a camp too) brings a Beast Tamer or a Netter half the time, two from 24.
- **Not** in a cave, a ruin's cellars, a siege or a tournament (`Specials.closed`).
- **Your side:** the four peoples' are hired at a barracks of a town of that people (`core/recruitment.js` `specialHires`, `specialWhy`; `ui/town.js` the barracks desk): War Priest 150g from level 5 and renown 40; Warg Master 170g, Runesmith and Beastcaller 160g, from level 6 and renown 50. At most 2 of each in your band (the wounded counted). The desk's row says what it does; its unit card says what it does and its counter (`ui/unitcard.js`).
- A special killed is never taken prisoner (`resolution.js` `takePrisoners`).

## 5. Numbers

All in `data/specials.js` `SPECIALS` (kinds, enemy, chant, troops, bond, loose, howl, bless, rune, call, vines, net) and the soldiers' own in `ST` there (`warg_master`, `war_priest`, `runesmith`, `beastcaller`, `band_tamer`, `band_netter`, `gob_tamer`, `gob_netter`); the called hart's in `SPECIALS.troops`, made into `ST.hart` when first called (as a hunt's game is), so no roll of the world's beasts lists it. `SPECIALS.on=false`: none of it, every battle as before, none for hire.

## 6. Status

Built 2026-12-01 (`tests/specials.js`). Left for later:

- Allied lords do not bring theirs (only the enemy's side).
- An army that rides into a fight on the map after it began (`WorldBattleArea.join`) brings no special.
- No hawks (the brief's "hart or hawks"): no small bird is drawn in battle yet.
- The specials' portraits are the generated ones.
- Into the random armies later, once the owner has played with them.
