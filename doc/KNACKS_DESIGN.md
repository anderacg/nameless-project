# The mini games

The owner, 2027-01-01: "Add mini game for breaking the prison or any other circumstances like lock picking etc. please comes up with ideas first"; of the five ideas: "Go all". Built the same day.

## What they are

A check the game would roll for, done by your own hand instead. Each takes about ten seconds and one thumb, in a 3D close-up over the screen. The close-up replaces the map's drawing while it is up, so a phone never draws both.

- **Your skills make it easier.** The chance the roll would have had sets how easy the game is (`Knack` `e`, 0.05 to 0.95).
- **"Leave it to chance"** is the roll as it always was, with its chance on the button. Once you have begun there is no roll to fall back on, only Give up.
- **Where no game can be shown** (the 3D view not up, `KNACK.on` off, every test page) each place rolls as it did.
- **Time:** in a cage the map runs on behind it at 1x. In a place's window the game waits, as it does there.

## The games (`ui/knackgames.js`, numbers `KNACK` in `ui/knack.js`, scenes `gfx/knack3d.js`)

| Game | How | Lost when |
|---|---|---|
| Lock | Drag the pick to feel for the place, hold to turn; the nearer, the farther it turns | Held against the strain, a pick breaks; 2 to 4 of them |
| Bars | Hold to file, let go when the guard turns | He looks while you file |
| Keys | Tap as the ring passes | Three misses |
| Trap | Hold and let go to keep the needle in the green | Too long out of it |
| Iron | Strike while it glows orange, five times | Fewer than three clean |
| Horse | Lean against its bucks | It throws you |
| Arm | Push when the other tires, breathe when they bear down; called after 16 s | Your hand goes down |
| Dice | Three dice, keep some, throw the rest once; the most wins | Fewer than theirs; level, the stakes go back |
| Joust (`ui/joust.js`, `JOUST`; `gfx/joust3d.js`) | Spur on the hoofbeat, then drag the lance's point onto the shield or helm; three courses, about 9 s each | They have more points, or throw you |

The joust is played on the map itself: a game whose `map` is true lets the map draw and puts its own view over it after (`Knack.over`).

## The sneak out (`world/sneak.js`, `SNEAK`)

With the cage open by your own hand you still have to get away, on the map itself and in real time.

- **Guards:** 3 to 5 walk rounds about the cage and stop to look about. Each one's sight lies on the ground, cut off by buildings, walls and rock.
- **Seen:** in it, red grows out toward you; when it reaches you they shout and run at you. The dark, a bush or wood, distance and standing still slow it.
- **Away:** past the dashed ring, 7.5 tiles out, seen or not. Caught, it is the failed try it always was. You stay where you walked to (from inside a town's wall you come out beyond it).
- **Run for it**, under the minimap, leaves the rest to a roll.
- **How hard** (simulated players, 16 tries each): walking straight out works about half the time; going round their sight almost always with fair odds, and about two times in three with poor ones.

## Where they are played

| Place | Game | What it changes |
|---|---|---|
| Your cage (`world/captivity.js` `breakOut`) | Lock, bars or keys, your choice, then the sneak | The chance of the whole is split between the two |
| A friend's cell (`world/prisons.js` `pick`) | Lock | As the roll |
| A chest in a ruin or crypt (`ui/knackplay.js` `chest`) | Lock; one in three has a trap | Well done: 40% more gold. Else the chest as it always held; a trap set off also costs 15 to 25% health, never your life |
| A hideout's stash (`stash`) | Lock | Well done: 25% more gold. Seen at it, they come |
| The smithy, a piece made (`forged`) | Iron | Up to 40% of the fee back, more by Smithing |
| The smithy, a day's work (`anvil`) | Iron | 6 to 16 gold, more by Smithing, once a day at each |
| The smithy, old locks (`locks`) | Lock | Practice only, once a day at each |
| A runaway horse (`horse`) | Horse | As the roll |
| Gamblers on the road (`Choice` `knack`) | Dice | As the roll; level, the stakes go back |
| The tavern's table (`table`) | Dice or arm | A stake of 10, 25 or 50 (100 once you are good), three games a day in all |
| A tilt yard (`Joust.begin`) | Joust | 15 gold to ride, 60 and renown to win, once a day at each (doc/TOURNAMENTS_DESIGN.md) |

A choice with odds anywhere in the stories can have a game: give it `knack: 'dice'` (or another kind) beside its `odds`.

## Growing (`ui/knackgrow.js`, numbers `KNACK_GROW`; built 2027-01-02)

The owner: "Add skills and progression relevant to these minigames allow growing and etc". The games use the growth the hero already has: a proficiency rises by doing, and its tree takes skill points.

- **Two new proficiencies**, each with a tree of its own: **Thievery** (locks, bars, keys, traps, dice) and **Smithing** (the anvil). Riding (the joust, a wild horse) and Unarmed (the arm) gain a side branch each. 21 proficiencies in all.
- **Practice**, once as a game ends, shown on its last page with how far it is to the next level: more the harder the game was for you; lost, 40%; left to the roll, 20%; given up, none. The burst rule of every proficiency holds (over and over within an hour teaches less).
- **What the trees give** (`data/tree.js`, the `k…` effects, read by `Knack#gift`): a wider place, a pick more, picks that bear more; a slower guard, at the bars and on the sneak out; one more try at the keys; a wider safe band; one more throw; iron that stays hot, a wider right heat; a surer seat; a harder push and more breath; a steadier lance, a longer moment to spur, easier marks, a bigger purse. `smithy` makes a smith's work cheaper. Ordinary bonuses stand between them. A whole thing (a pick, a try, a throw) is never given in part (`TREE_SCALE.whole`).
- **Easier by the level too:** Thievery and Smithing are parts of the checks (`ENC_STAT` `chk:lock`, `chk:trap`, `chk:forge`) and of breaking out (`CAPTIVITY`, `PRISON.brk`). Nothing that helped before was taken away.
- **Better locks:** a chest's lock is plain, good or a master's, by how dangerous its place is and how late in the game: harder, with more gold behind it (40%, 70%, 110% more) when picked. Broken open, the chest is as it always was.
- **The smithy:** the wage and the part of the fee that comes back grow with Smithing. **Old locks to practise on**, once a day at each smithy: no gold, a third of the practice.
- **The tavern:** a 100 gold stake from Unarmed or Thievery 25; at the arm, against a stronger one.
- **The lists:** your wins at the joust are counted (`P.joustWins`): known at 3, a favourite at 8, champion at 15. Each pays more and brings better riders.
- **No gold from nothing:** a piece made and sold again still loses gold for a master smith with the whole tree (`tests/knackgrow.js` prints the best case).
- AI characters do not take these trees (`TREE_YOURS`).

## Tests

`tests/knackgrow.js`: practice, the trees' effects in each game, locks, smithy, tavern, lists. `tests/knacks.js`: a plain player for each game, easy against hard; the panel; every place above; the sneak out, seen and caught. `tests/joust.js`: the joust and its yards.
