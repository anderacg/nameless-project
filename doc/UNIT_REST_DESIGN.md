# Where your men rest: each kind in its own place

Status: **all four steps are built**: going in, staying, coming out and camps (2026-12-23; §7 to §9), the look and speed (2026-12-24; §10); an army too big for its beds split, a big camp's guard and a lord's guard at home (2026-12-27; §12). Not yet seen on a real phone. The owner: "Can you make unit rest according to its type, right now all units walk into the building including mount units."

**Words used here:** a **holding** is a hamlet, village, town, city, fort or castle; to **stay** is to take lodgings in one (`world/stay.js`); the **picket line** is a rope between stakes that horses are tied to.

## 1. What happens today

- **One point for everyone.** An army going into a holding walks, man by man, to one spot 12 px below the holding's middle and fades there (`world/gatefile.js` `GateFile.start`, `gateGoal`). Foot, riders, your hero and a lord's whole host all vanish at the hall's front, horses and all.
- **In a straight line.** They keep to no street and walk round nothing. Tried with 18 men (5 of them knights): in Wardmoor (village) 11 of the 18 pass through a building that is not the hall, in Brookford (town) 9, in Oakstead (city) all 18, over as much as 436 px.
- **Every army does it:** yours, companions' parties, lords, patrols, caravans, refugees.
- **In camp too.** The men about your camp are drawn as they march (`CampSite.folkOf`): a knight sits on his horse at the fire, another on his by a tent's door.

**What we have to build on:**

| Have | Where |
|---|---|
| Barracks and stable chosen for each holding, by the gate | `HoldSpots.barracks(t)`, `HoldSpots.stable(t)` |
| Every building's door | `LotDoors.at(t, l)` |
| A stable model with a fenced yard and one grazing horse | `gfx/stable3d.js` |
| A rider's figure on foot, a horse without a rider | `sprites.js` `afoot`, `people.js` `figHorse` |
| A way round buildings and through gates, by tiles | `router.js` `findPath` |

**What is missing.** One test world of 24 holdings: every village, town, city and castle has both a barracks and a stable. **None of the 10 hamlets has a stable; of 3 forts, 2 have a barracks and 1 a stable.** So the picket line is needed, not only a nicety.

## 2. Who rests where

| Kind | In a holding | In camp |
|---|---|---|
| **Foot** (spears, swords, bows, crossbows) | The barracks. When its beds are full, the other houses, in turn | Sit by the fire or at their tents |
| **Riders** | Ride to the stable, get down at its gate, then walk to the barracks | On foot like the rest |
| **Horses, rams, harts** | The stable's yard; when that is full, or there is no stable, a picket line beside it | A picket line at the camp's edge, saddles off |
| **Wolves and wargs** (ridden, or a Warg Master's pack) | A picket of their own, away from the horses | The same, on the far side from the horses |
| **Your hero, companions, a lord** | The hall; a paying guest goes to the tavern where there is one. The mount goes with the others | By the fire, dismounted |
| **Priests, mages, runesmiths** | With their leader | By the fire |
| **Big or flying mounts** (griffin, drake, marsh strider) | Open ground beside the stable, never indoors | Beside the picket line |
| **Trolls and other giants**, if an army has one | Outside the gate, lying down | At the edge |
| **Caravans** | The wagon to the market or the stores; its guards as foot | (not changed) |
| **Refugees** | The houses | (not changed) |

**A place that is missing** falls to the next in its row: barracks, then houses, then the hall. Riders never fall back to "ride in at the door".

**How many a holding takes does not change** (`quarter`: a village 30, a city 300). An army too big still camps by the gate, now with its horses picketed there.

## 3. How it looks

1. **Going in.** The army goes through the gate and splits: foot to the barracks, riders to the stable, you to the hall. Each group follows the streets to its own door. Men fade at a door, never in the open. A horse does not fade: it goes to its place in the yard and stands.
2. **While you stay.** Your horses are in the yard or on the picket line, in their own coats. By day two or three of your men are about: one sits by the barracks door, one sees to a horse. At night one man keeps watch.
3. **Coming out.** The foot come out of the barracks door and the riders out of the stable, already mounted. They meet at the gate, where you stand.
4. **In camp.** Nobody is mounted. Horses stand on the picket line, heads down, away from the fire and off the road. When you break camp the riders fetch their horses last.

**Limits, so it stays quick on a phone** (all in one table):

| Limit | Value to start with |
|---|---|
| Men drawn walking in | 80, as today |
| Longest walk in | 12 s; anyone still on the street then goes in at the nearest door |
| Horses drawn in a yard | 5 (was 6: the stable's own horse keeps a place) |
| Horses drawn on a picket line | 8 |
| Of your men about while you stay | 3 |
| Holdings showing resting horses at once | Those near you, as the townsfolk are |

## 4. How it is built

- **`REST` (new, `data/rest.js`):** plain data. The kinds of §2, each with its places in order for a holding and a camp, and the limits of §3.
- **`Billets` (new, `world/billets.js`):** answers "where does this man of this army rest here?" once, as the army goes in. `restKind(u)` reads what the units already say of themselves (`mounted`, `beast`, `big`, the mount's kind), so a new unit type needs no new line. It gives each man a door and each mount a spot.
- **`GateFile` (changed):** each man has his own way (a few points) and his own end (fade, or stand), in place of the one shared point. One way is found per group, not per man.
- **`CampSite` (changed):** its people on foot; the picket line laid out with the tents, on ground a tent could stand on.
- **Drawn only.** Nothing is saved, and prices, room, rest and fights stay as they are. So the world's and the battles' fingerprints must hold.
- **Both views** use figures we already have. No new 2D pictures are made (the owner's plan to capture 2D from the 3D models is its own job, not started).

## 5. Steps

| Step | What you see | Check |
|---|---|---|
| **0** | Nothing new: `GateFile` gives each man his own way and end, all still at today's point | `gatefile`, `stay` and fingerprints unchanged |
| **1. Going in** | Foot to the barracks, riders to the stable and then on foot, you to the hall, all by the streets | New suite `billets`: for each kind of holding, with and without a stable, no rider ends at a house door and no way crosses a building |
| **2. While you stay, and coming out** | Horses in the yard or on the picket line; men come out of the doors they went in by | Yard and picket limits; leaving early loses nobody |
| **3. Camps** | Riders on foot by the fire, horses picketed; the same for an army camped by a gate | `camp`, `campfolk`, `camppacking`, `campattack` |
| **4. Look and speed** | Pictures by day and night, in a village, a city, a hamlet and a camp; a big army on a slow phone's speed | By eye in 3D and 2D; frame times before and after |

Each step can go live by itself. Step 1 alone fixes what the owner saw.

## 6. Decided

The owner, 2026-12-23: "Go with your recommendations first". Both suggestions below stand.

1. **Riders caught in camp by a surprise attack.** With their horses on the picket line, should they start the fight on foot and have to reach them? **Suggested: no, for now.** They start mounted, as today. It would make night attacks much harder on cavalry, which is a change of balance and not of looks.
2. **Holdings with no stable.** Should resting there be worse for riders, or cost more? **Suggested: no.** The picket line is only how it looks.

## 7. Step 1 as built

- **Where:** `data/rest.js` (`REST`, all its numbers), `world/billets.js` (`Billets`: each man's place), `world/gatefile.js` (`GateFile`: walks them there). `REST.on=false` brings back the one shared point.
- **Every army that is drawn man by man:** yours, a companion's, a lord's, patrols, caravans, refugees (these go to the houses).
- **Beds:** the barracks takes 40, a house 12, then the next house; with no place left, the hall's front as before.
- **Riders** get down before the stable, half a second each, and walk to their bed. The horse is then led in at the stable's door.
- **No stable:** mounts are tied side by side before the barracks, on clear ground.
- **Wolves and wargs** stand 48 px to one side of the horses; griffins, drakes and striders 48 px to the other.
- **One way for each man,** not for each group as §4 has it: found as he sets off, so the work is spread over the time they file in.
- **Speed of the walk:** it is quickened, up to three times, so the longest takes about 12 s; anyone still out after 30 s goes in at the nearest door.
- **Checked:** all 24 holdings of one test world, in the 3D view: nobody stepped into a building on his way; all were in after 5 to 16 s. Suite `billets`.

**Not in step 1:** a caravan's wagon goes where its men go, not to the market; people of a quest or an event still walk straight to the hall.

## 8. Step 2 as built

- **Where:** `world/quarters.js` (`Quarters`: what stands inside while an army rests), `world/gatefile.js` (`comeOut`, `outStep`), `gfx/stable3d.js` (`pens`, `lap`), numbers in `REST`.
- **Your mounts stay in sight.** In the 3D view 5 stand in the stable's yard, led in by its gate; the stable's own horse makes room at the rail. The next 8 are tied in a line beside it, on clear ground, else between the houses off the road. Any more go in at the stable's door.
- **In 2D** the stable has no yard, so they stand in the line.
- **No stable:** 8 at most stay tied; the rest fade once all are in, as in step 1.
- **Men about:** by day two by the barracks' door and one at a horse; by night one on watch. Only yours, not a lord's.
- **Lords and companions** resting inside near you have their mounts out too, in the places yours leave.
- **Never saved.** It is laid out again when a game is loaded, you come near, your men change or the view does.
- **Coming out:** each man from his bed's door, each rider mounted from where his horse stood, one after another at a door. They walk round the buildings to their places in the march. Any still out after 14 s fade into their places.
- **They meet where you stand,** which is by the hall in a holding with no gate, as before.
- **For the world your army is out at once,** as it was: only what you see walks. A fight as they come out puts every man in his place.
- **Leaving early:** those still going in turn back from where they are.
- **Checked:** the test world's holdings in 3D and 2D: a place for mounts in every one, none in a building; all out in 1 to 8 s. By eye: a village by day and night, a hamlet, a city in both views. Suites `quarters`, `billets`, `barracks3d`.

**Not in step 2:** nobody sat or groomed, they stood (now they do: §10); not yet seen on a phone.

## 9. Step 3 as built

- **Where:** `world/picket.js` (`Picket`: a camp's lines of mounts), `world/campsite.js` (`folkOf`, `up`, `packWalk`), `world/gatefile.js` (`camps`, `campMen`), `gfx/marchdraw.js` (`marchDraw`), `gfx/siege3d.js` (`picket`: the rope and stakes), numbers in `REST.camp`.
- **In your camp nobody is mounted.** You and your men about the fire are on foot. This holds when you stay in a holding and your army camps by its gate too.
- **The picket line:** a rope between two stakes at the camp's edge, 8 horses, rams or harts to both sides of it. Yours stands first, then those of the riders who are up.
- **Wolves and wargs** have a line of their own, 4 at most, looked for on the far side of the camp. The army's own beasts (a Warg Master's wolves) stand there too.
- **Griffins, drakes and striders** stand loose, 2 at most, out by the line.
- **Where a line goes:** the nearest ground to the fire where all its places fit: ground a tent could stand on, 26 px from a tent, off the road. Open ground is tried before a wood's.
- **When:** from the moment the fire burns. While the tents go up your men stand by, mounted, as before.
- **Breaking camp:** the men strike the tents; then those on foot gather at the fire and each rider walks to his mount.
- **A fight in your camp** is as it was: the camp is empty and its riders start mounted (§6).
- **A lord or a companion camped by a gate:** some of his men are about his fire, on foot. The rest stand in their ranks on foot, he among them, and their mounts are on his camp's line. His men and mounts are drawn only where you can see them.
- **Not changed:** an encampment or a siege camp, which have no men of their own drawn.
- **Never saved.** Laid out again when the camp, its tents or its men change.
- **Checked:** by eye in 3D and 2D: your camp by day and night with horses, wolves and a griffin; packing; a lord's camp by a hamlet's gate. Suite `picket`. Not checked: a phone, a companion's camp by eye.

## 10. Step 4 as built

The owner, 2026-12-24: "Go step 4".

- **Where:** what each man is at is `REST.ease` (`data/rest.js`), set by `CampSite.folkOf` and `Quarters.about` as a stance of `gfx/rig3d.js` `RIG_CLIPS`; drawn by `gfx/unit3d.js` and `gfx/hero3d.js` `march`, and in 2D by `gfx/marchdraw.js` `loweredPic`.
- **Round the fire** you and your men sit, cross-legged, with knees up or warming their hands, each turned to the fire. Those by their tents stand, sit or kneel. Weapons and shields are put by.
- **The watch** by night is on his feet with his weapon, his back to the fire.
- **In a holding** one man stands by the barracks' door, one sits by it, and one grooms a horse (`tend`, a new round of the 3D figure). By night only the watch.
- **In 2D** a seated man is his standing picture let down on its legs, as a camp's folk are.
- **Room for each:** the two by the door take the first places clear of the mounts (`REST.about.at`), and tied mounts are a row's step (9 px) apart in every holding of the test world. Before, some stood 4 px apart in small places.
- **Speed on a slow phone:** a few ways a frame are looked for as men go in (`REST.ways`), and a holding's doors are made ready one at a time as you come near (`Billets.ready`, `REST.ready`). The first man in at a city used to hold a frame up for 155 to 245 ms.
- **Measured** in the 3D view with 146 men, 844×390, the computer slowed 4 times, against the same with `REST.on` off:

| | Middle frame, on | Off | The rest system's worst frame |
|---|---|---|---|
| Going into a city | 100 ms | 102 ms | 13 ms, once |
| Coming out | 112 ms | 99 ms | 6 ms |
| Your camp | 41 ms | 38 ms | 1 ms |

  This container draws with no graphics chip, so the frames are far slower than a phone's; only the difference between on and off counts, and it varies by some 10 ms from run to run.
- **Checked by eye:** 3D: a camp by day, dusk and night, a village and a city by day and night, a hamlet by day; 2D: a camp by day and night, a village by day. Suites `quarters`, `campfolk`, `billets`, `gait3d`.

**Not checked:** a real phone; a companion's camp by eye.

## 11. Men at drill, as built

(The owner, 2026-12-25: soldiers visibly drilling at the barracks' yard and in your camp, archers at targets, foot at dummies: "Ok".)

- **Who:** by day a few of your soldiers who are not among those at their ease. A bowman goes before the butt; a man of the line to the straw man or to spar. No beast, no hero, no companion.
- **In a holding you stay in** (`world/drill.js` `Drill.yard`, kept on the stay as `q.drill`): two spar a few steps before the barracks' door, in both views. In the 3D view, where the barracks stands as its own model, one more strikes the yard's straw man and a bowman shoots at its butt from the far rail (`gfx/barracks3d.js` `Barracks3D.drills` gives the places, turned with the building). The men about the door keep clear of them.
- **In your camp** (`Drill.of`, `Drill.ground`): a ground of its own at the camp's edge, a straw man and a butt put up on the nearest fit ground: where a tent could stand, out of a wood, clear of the tents and the picket lines, with no tree or rock on it or in the bowman's way. Needs more than 6 figures in your march. The two things stand by night too; the men are there by day only. None while the tents go up or are packed, nor while a fight has the camp.
- **What they do** (`Drill.clip`): each on the game's clock, off the others' beat. At the straw man: a swing, an overhead blow, a thrust in turn, then on guard. Before the butt: draw, hold, loose, take the next arrow, stand. Sparring: each strikes in his turn and the other's guard goes up as the blow lands. A man with a spear or the like stands his weapon's length further back. With reduced motion they stand on guard.
- **Drawn:** 3D by the same rig clips a fight uses (`gfx/unit3d.js` `march`), weapons in hand; the camp's things are two models (`gfx/siege3d.js` `dummy`, `butt`). 2D by the sprites' attack and guard frames (`gfx/marchdraw.js`, `Drill.pose`), the camp's things drawn small. They fade out as it darkens (`DRILL.dark`, `fade`).
- **Rules kept:** drawn only: nothing saved, no chance drawn, no man leaves your army's count. A pitched camp's things block nobody (as its tents), so the dummy and butt are no obstacle. Numbers: `data/rest.js` `DRILL`. Off with `DRILL.on` or `REST.on`.
- **Checked by eye:** 3D: a city's barracks yard by day, a camp by day; 2D: a camp by day. Suites `drill` (new), `quarters`, `picket`, `campfolk`, `billets`, `barracks`, `barracks3d`, `siege3d`, `gait3d`.

**Not checked:** a real phone; the yards of the dwarf, orc and elf barracks by eye (their places come from the same model coordinates).

## 12. An army too big for its beds, a camp's guard, and a lord's guard at home, as built

(The owner, 2026-12-27: "When the lord garison in his palace then it should be more guards etc", "I want to make a realistic display where your army will require to stay military camp ( if there are hundreds or the normal castle, forts, stronghold, keep or that structure cannot handle many units there). Some of them may display as guards or patrol around that stayed area".)

- **Your army, split** (`world/stay.js` `StaySplit`): a holding quarters its kind's number of men (`HOLDING_TYPES` `quarter`: hamlet 12, village 30, town and fort 120, castle 200, city 300). An army over that used to camp by the gate whole. Now the beds fill first (companions, men on foot, then riders) and only the rest camp, with as many tents as those men need. No man is seen in both. Lose men until all have beds, and the camp is struck. The price is as it was: you alone pay while a camp stands by the gate.
- **A camp's guard** (`world/campguard.js` `CampGuard`, `CAMP_GUARD` in `data/wallwatch.js`): a camp of 24 men or more sets sentries past its tents, in pairs looking out, a man for every 16, 8 at most. From 50 men two more walk round it, standing a while on each side; where rock or water bars the way they go there and back. One of each pair has a torch at night. They are the army's own men on foot, others than those by the fire and at drill. Every such camp has them: yours in the field, yours by a gate, a lord's or a companion's by a gate. A tap on a man of a lord's camp is a tap on the lord.
- **A lord at home** (`world/guestwatch.js` `GuestWatch`, `GUEST_WATCH`): while he rests inside, men of his own army stand guard at the holding's lord's house beside its household: more before the door, at the house's corners, up on it and on the round of it; one for every 10 men he has inside, 2 to 10. Bowmen go up on the house first. They wear his colours and leave with him. A tap on one names his lord; one slain is off that lord's army, not off the garrison (`GuardTalk.fell`). A companion's party inside does the same, and so do you while you stay: your own men are no foe of yours. With several inside, the one with the most men has his there.
- **A camp's ground is cleared** (`CampSite.cleared`): what grows in its fire, on the seats round it or under a tent is not drawn while it stands (a bush stood in the fire at Brookford).
- **A lord's and a companion's army too** (2026-12-28; it camped whole before, a hamlet's beds empty): `StaySplit.of`, each such army near you. As many of his men as the holding has beds go in at the gate, foot first; the rest pitch camp. He stays out by his camp, to be met or attacked as before, and all his men fight. The bedded are seen about the holding, not in his ranks outside, and count as the guard at its lord's house. As he marches they come out of the gate to their places. Seen only: his cost, his strength and the world's sums are the same (`tests/campguard.js`).
- **Rules kept:** drawn only, but for the slain: nothing saved, no chance drawn.
- **Checked:** suites `guestwatch`, `campguard` (new), `townwatch`, `guardtalk`, `guardafter`, `gatefile`, `quarters`, `picket`, `drill`, `stay`.

## 13. Doors, and getting down at them, as built

2027-01-02, the owner: "Can you also make animations for buildings like door opening when someone get in?" and "for mount units there should be a place for dismount and get into building". Men filing in and out go through doors that open for them; a rider lodged in a house gets down by its door. Your hero, calling at a building, gets down at the rail by its door and walks in (`world/doorstep.js`). The README has the parts under "Doors and gates open".

## 14. The garrison at drill, and the workers' rest, as built

(2027-01-02, the owner: "Btw, the workers or training guards at barracks etc should also get some rest right?")

- **Who drills** (`world/drillguard.js` `DrillMan`, a `TownMan`; `data/rest.js` `DRILL_WATCH`): a share of the garrison (`share` .3, `least` 3), no more than the ground has places for. They are beside the watch: the sentries at gate, hall and barracks are others, and none of them leaves his post for this.
- **By day** each has a place on the drill ground: a straw man, a butt, a side of the sparring ring. They rest in turns (`DRILL.turns`: one in `of` 3, `sit` 24 s), on the seats by the fire, walking there and back. Your own men who drill there keep the same turns (`Drill.sits`).
- **By night** (`hours`) they go in at the barracks' door, and come out by it at dawn. With no barracks' door to use, by the ground's gate.
- **Workers** (`world/folk.js` `FIELD.rest`, `noonRest`): at midday (`hours`) field and workshop hands stop and sit by their work, then take it up again. At night they were at home already.
- **Rules kept:** drawn only, nothing saved, no chance drawn from the world's own; in the 3D view. `DRILL_WATCH.on`, `FIELD.rest.on` false: as before.
- **Checked:** suites `drillground` (new), `drill`, `townwatch`, `townfolk`; by eye a village's drill ground by day.
