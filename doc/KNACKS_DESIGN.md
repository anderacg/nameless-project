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
| The smithy, a piece made (`forged`) | Iron | Up to 40% of the fee back |
| The smithy, a day's work (`anvil`) | Iron | 6 to 16 gold, once a day at each |
| A runaway horse (`horse`) | Horse | As the roll |
| Gamblers on the road (`Choice` `knack`) | Dice | As the roll; level, the stakes go back |
| The tavern's table (`table`) | Dice or arm | A stake of 10, 25 or 50, three games a day in all |
| A tilt yard (`Joust.begin`) | Joust | 15 gold to ride, 60 and renown to win, once a day at each (doc/TOURNAMENTS_DESIGN.md) |

A choice with odds anywhere in the stories can have a game: give it `knack: 'dice'` (or another kind) beside its `odds`.

## Tests

`tests/knacks.js`: a plain player for each game, easy against hard; the panel; every place above; the sneak out, seen and caught. `tests/joust.js`: the joust and its yards.
