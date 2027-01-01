# Commander mode: your armies from above

Status: **step 1 built** (2026-12-28), **step 2 built** (2026-12-29: Besiege and Defend, Attack together, orders to your lords, and the three-front siege: the first version, then breaches as fronts and the garrison's sortie on your camp, then the same plates when you defend a wall, then the inner-ward stage), **step 3 built** (2026-12-30: the region view, §4). The owner: "And how about the gameplay like using high commander mode where you can control army in big picture etc." Supply lines and the fight inside the keep built (2026-12-30; the owner: "Go commander mode").

## 1. What it is

You zoom out, see your armies on the map, tap one and tap where it should go. It marches there by itself. You stay on the map too: zoom in to walk, talk and lead a fight yourself.

It adds no second game: the same world, the same clock, the same parties. An army is a companion's party (`world/parties.js` `CompanionParty`), so it walks, eats and fights by the rules it always had.

## 2. Step 1 as built

### The orders (`data/armyorders.js` `ARMY_ORDERS`)

| Order | Given by a tap on | What the army does |
|---|---|---|
| Go | the land, a holding | marches there, then holds |
| Attack | a band, a beast, a hostile party | goes after it, fights it, then holds |
| Escort | a friend: a caravan, a lord, a patrol | keeps `ARMY_RULES.by` px from them |
| Return | your own marker | comes back and joins your band |
| Hold | its button | stands where it is, goes back to its post after a fight |
| Patrol | its button | patrols the land of the holding nearest **it** |
| Follow | its button | marches in your host, still an army of its own |

Cancel calls back an order still on its way; else the army does again what it did before the last one. Stay in town stays on the companion's page.

- **They march** by the router's ways (`Router.travel`) at their own pace, in a column by the road. No army is ever moved any other way.
- **They use their heads.** A foe more than `dare` (1.2) times as strong is too strong: an army sent at it stops before it and sends word. One that comes near an army is kept away from; if it stands across the way for `wait` (8) hours, the army gives up and holds.
- **They do not run off.** Going, an army turns only on weak foes it all but walks into (`leash`); holding or escorting, on those near its post or its ward; attacking, on nobody but its mark.
- **An attack ends**: won; the foe gone; no word of it for `word` (12) hours or nothing where it was last seen; or after `chase` (48) hours. A foe is seen by the army's own scouts (`see`, 90 px; woods hide it to about half that, but not from an army already after it) or by you.
- **Word comes back** as one plain line in the log each: arrived, a foe met and beaten (only when you are too far to see it), broken, kept off, lost, cannot go.
- **An order takes time.** To an army in your sight: at once. Farther off: by bird, as fast as a letter's (`world/dispatches.js` `Dispatches.hours`; at least an hour). Till it comes the army does what it did, and its bar, its row and its line say the order is on its way. A courier would be slower than an army on the march, so the birds take them.
- **Saved** with the party: `order`, `aim`, `next`. An older save has none and goes on as it was.

The mind is `CompanionBrain` (`world/brains.js`), as before; it hands each moment to `ArmyOrders` (`world/armyorders.js`) for the new orders.

### Seen from above (`ui/highcommand.js` `HighCommand`)

- **Markers**: a ring in your colour with the flag, the leader and the men; the chosen one is bigger, with a gold rim. In the country and the realm always (your own band too); in the march once you have a second army; in the street only for the one chosen. Those standing together are set side by side. Each is 48 CSS px to hit.
- **The marker's ring tells of fights** (the owner, 2027-01-01: "Yes, build it for my hero and all armies"; `ui/armythreat.js` `ArmyThreat`, `ARMY_THREAT`; `tests/armythreat.js`). It fills from gold to red for the foe the army will meet first; a pointer to each foe its scouts see, bigger for a stronger one, and their number; redder when together they outmatch it. In a fight: who is winning, your side's share in gold, each enemy side's in its colour. Off the screen with a fight on it or near: a small marker at the edge, a tap shows the army.
- **Ways**: a dashed line with an arrow and "about 6 h", along the way the army will really walk (`Router.plan`). Red for an attack, green for an escort. Dotted while the order is on its way.
- **Land never seen** (the owner, 2027-01-01; `world/unknown.js`): an army can be sent there. A ring marks the place; the way is drawn on land you know, then straight to the mark; its order says "Going to unknown land". If it cannot get there it holds as near as it can and says so. What its scouts see on the march becomes known to you, sites too (`world/fog.js` `armiesReveal`).
- **Foes and friends your far armies see** and you do not: a dot each, and you can tap them.
- **A tap** with no army chosen, or your own band, travels as it always did. A drag moves the map. Esc lets go of the army first.
- **Drawn over the finished picture** in CSS px, so it is the same in 2D, in 3D (each point lifted to the land's height) and on the paper map.
- **The bar** at the foot of the map: who, what they do, how long, the orders.
- **Armies** (a button beside Legend): a row an army: flag, leader, men, order, time. A tap shows it on the map and chooses it. With one army it says how to have another, with the way to do it.

Tests: `tests/armyorders.js`.

## 3. Step 2

### Besiege and Defend, as built (2026-12-29; `world/armysiege.js` `ArmySiege`, numbers `ARMY_SIEGE` in `data/armyorders.js`)

- **A tap on a holding** gives the order that fits it: a hostile realm's, Besiege; yours or your realm's, Defend; any other, Go. A tap never starts a war.
- **Besiege.** The army marches there and camps outside a gate, its tents beside it. The gates shut, the holding lives on its stores, its realm's lords hear of it. Its rules are a lord's siege's: as many days to get ready (`CastlePlan.siegeDays`), the same dice, the same losses.
  - Ready, it storms by itself if it is the stronger (`dare`, 1.15). Else it sends word once and waits for hunger: stores empty, a guard a day, and the last surrenders.
  - **Storm**, in Patrol's place on its bar, makes it try whatever the odds. The bar says how a storm would go.
  - Won, you choose the holding's fate in the same window as after your own siege; it goes in and defends it while it stays yours. Thrown back, it has lost over half its men and holds before the walls.
  - Several armies before one holding are one siege, their strength together. Driven more than `camp` px off its camp, its siege is lifted.
- **Defend.** The army goes in by the gate and its men stand with the garrison (`insideTroops`): in the dice, in what they eat, and beside you in a fight on the walls. No beds for all: it camps by the gate, and goes in when a foe marches on it. It rides out at raiders by its homes that it can beat, and with the lords inside at besiegers they are a match for. The holding lost, it cuts its way out with about half its men.
- **A lord who rides to relieve a holding** you besiege this way goes for the army and fights it.
- **Your own siege leads.** At a holding your army besieges you take over its days; it waits for your word and storms beside you.
- Saved with the party, in `aim` (`sd`, the days; `storm`).

Tests: `tests/armysiege.js`.

### Attack together, as built (2026-12-29; `ArmyOrders.gather`, numbers `ARMY_RULES.pact`)

- **Two or more armies sent at one foe** are a pact: no new order, the same Attack on the same foe. The game says so when the second is sent, and each one's bar names the others ("with Elske", "waiting for Elske").
- **The first to come up waits** in sight of the foe, `back` px off, and follows it as it moves. A foe too strong for it alone that comes at it, it falls back from, and keeps its order.
- **The others come up beside the one that waits.** All there, they go in at the pace of the slowest, and are in the fight from its first moment.
- **Together they weigh the foe**: what one alone would not dare, they may. Too strong for all of them, each holds off and says so.
- **The wait has an end**: `wait` hours, then it goes on by itself, by its own strength. One sent elsewhere leaves the others alone again. An order still on its way by bird counts as coming.
- Nothing more is saved: the pact is their orders.

Tests: `tests/armypact.js`.

### Orders to the lords who serve you, as built (2026-12-29; `world/lordorders.js` `LordOrders`, numbers `LORD_ORDERS` in `data/armyorders.js`)

- **Who.** The lords of the realm you rule (`Crown.rules`), in the field: not beaten, not held. You rule none: nothing of this shows.
- **On the map.** Each has a marker in the realm's colour beside your armies', and a row in the Armies window ("The lords who serve you"). One chosen, a tap on a foe's holding is **Besiege**, on one of the realm's **Defend**, on you **Join me**; his bar has Join me, Release and Cancel.
- **By letter.** The order goes as an army's does: a bird, with its hours; in your sight he has it at once. Cancel calls back a letter not yet read.
- **He answers**, and the answer flies back: he rides, or he will not, and says why.
  - His regard for you is `refuse.rel` or lower.
  - His own war: a siege he keeps, a holding he is besieged in, one he rides to relieve.
  - His losses: fewer than `refuse.men` men, or under `refuse.share` of his full company (he will still defend).
  - The walls: his might, with the lords sent there already, under `refuse.odds` of what they hold.
- **Obeying**, the order is his aim each time he thinks (`LordOrders.think`, from `lordThink`). To besiege he marches and lays siege as any lord does; to defend he rides to it and rests there, or to its relief. A lord in a marshal's host leaves it. It costs `cost` of his regard.
- **Lords sent at one holding storm it together** (`LordOrders.beside`, in `Host.besiegers`): one roll with all their strength.
- **It ends** with a line of news: the holding taken, or lost; his siege beaten off (and theirs who stormed with him); `days` up; his men too few; he beaten. Release ends it too. Then he thinks for himself again.
- **Join me** is the call to your host (`Host.lead`), for one lord, by letter. A lord with an order is left out of the realm's own campaigns.
- Saved: `lordorders` {on, list, back}. Not built: a lord sent at an army on the map; lords' and your own armies' sieges of one holding are still two sieges.

Tests: `tests/lordorders.js`.

### The three-front siege, as built (2026-12-29; `battle/siegefronts.js` `SiegeFronts`, `SiegePlan`, `Sortie`, numbers `SIEGE_FRONTS`)

The owner: "Ok" to the plan, then "Make the plan screen use 3d screen"; "Go" to breaches as fronts and the sortie. An assault on a walled holding now has **fronts**: places on the real wall where it can be gone at.

- **The fronts come from the castle as it stands.** The main gate, where your ram goes. Each stretch of wall your ladders stand against: `RingWorks#setLadders` now raises a second flank at least `flank` (10) half tiles from the first, across the gate from it where the ground allows. Each army of yours camped at another gate gets one more ladder on its own side, and its foot storm there.
- **The plan is made on the 3D field, not in a window.** When the armies stand ready the view draws back over the walls. A plate stands over each front with its name, your men against theirs, and "their reserve" on the one the garrison's reserve stands behind. Each group sent to a front is named on its plate. A slim bar above the battle's own holds what a plate cannot: Reserve, Captain, and Begin the assault.
  - Tap a group's name (or its card), then a front, Reserve or Captain.
  - It opens with the plan the captain would make: the nearest half of your foot at the gate when a ram is brought, the rest by turns at the ladders.
  - The view holds your own men and the fronts on your side; an army's own ladder round the wall may stay at the view's edge, its plate paler. Plates keep clear of each other, the map's ring and the bars. On a phone on its side the tally bar steps aside while you plan, and a plate is one line and its names.
  - In the fight the plates stay, without the names. Tap one with a group chosen to send it there. With none chosen the plan opens and holds the fight until Resume (Esc). The Orders drawer has an "Assault plan" button too.
- **What a front means for a group.**
  - Foot: the captain leads it, but only at that front's ram or ladders (`Commander#siege`).
  - Shooters and riders: they stand `back` (5) half tiles out from it, yours to order.
  - Reserve: it holds where it stands until you order it.
  - Captain: he sends it where he sees fit, as before.
    - Your shooters with him look for a place to shoot from on your own side of the town only (`SiegeFronts#yours`), not round at the wall an army of yours is at.
  - Attack, Hold and Fall back take a group off its front.
- **The garrison answers.** Its reserve is one group by the stairs. Every 2 s it looks at how many stormers stand near each front. A man counts for the gate or ladder nearest him. It runs to the stairs nearest the front most pressed, when that front has 4 or more and half as many again as the one it stands behind (`WallGarrison#shift`). A feint at one front draws it from another.
- **A breach is a front of its own.** The fronts last the whole fight.
  - A stretch of wall your engines bring down, or another gate broken open, gets its own plate ("South wall breach"; a gate's reads "open"). The gate your ram broke stays a front, now a way in.
  - A group you sent to a front by hand keeps it. A group once inside is its captain's.
  - The captain answers a new way in: of his foot within `breach.near` (24) half tiles and not yet up or in, the nearest `breach.share` (half, one group at least) go to it (`SiegeFronts#answer`).
  - The garrison's reserve runs to hold the inside of the way in most pressed (`WallGarrison#shift`, `RingWorks#hold`). An inner ward: its own stage, below.
- **Your camp.** Behind where you formed up stands your siege park (`SiegeFronts#campAt`): stores, shot, spare ladders and your banner, on clear ground (never in a farm's yard or a wood). Your reserve stands before it.
- **The sortie** (`Sortie`, numbers `SIEGE_FRONTS.sortie`). The changed rule from Codex's study: a sortie that holds your camp burns it and shakes your men; it does not end the battle.
  - Before the assault the garrison tells off half its reserve's foot (4 to 14 men) behind a gate other than the ram's, the one nearest your camp. You can see them there. No second gate, or too few men to spare: no sortie.
  - It stands down, back into the reserve, when the wall is broken, its gate is opened, or your men stand before its gate.
  - After `after` (8) s of the fight it may come out, when your foot by the camp are fewer than half its men (shooters do not count).
  - Out, it makes for the camp. Holding it `hold` (8) s with more men there than you: the camp burns. Then no ladder thrown down is raised again, the engines by it are lost, and every company of yours loses nerve (`shock`).
  - Then it goes for the ram while its gate is shut, then your ladders one by one.
  - Under `flee` (0.4) of its men it runs home by its gate and is the reserve again.
  - While it is out a red plate stands over your camp ("sortie", "burning", "burnt"). Tap it with a group chosen to send that group back to the camp.
- **Your own defence of a wall** (the owner, 2026-12-29: "Go for the same plates when you defend a wall"; `SiegeFronts` with `def`, numbers `SIEGE_FRONTS.def`). A lord's assault on a holding you stay in (`world/wallstand.js`) has the same fronts, his: the gate his ram comes to, each stretch his ladders go up against, each breach his engines make.
  - The plan opens on the field when his army stands ready: "Plan the defence", Reserve, Captain, "Begin the defence". Every group starts as its captain's, where the muster put it (shooters on the walk, foot in the court).
  - Where the fight begins with no muster (a lord's assault on the map, `SEAMLESS`), the plan opens at the fight's start and holds it until you begin it (`SiegeFronts.stand`).
  - A plate reads your side (your men and the garrison by that front) against his, and names "the garrison's reserve" where it stands.
  - A group sent to a front is yours to order and stands there (`SiegeFronts#man`): shooters on the walk's free posts within `posts` (14) half tiles of it; every group goes up where ladders come; foot at a gate or a breach stand `in` (3) half tiles inside it, behind the garrison's line. No post free: inside, behind that stretch.
  - Reserve: in the court where your foot stood (`RingWorks#yard`). Captain: his again. Hold, Attack and Fall back take a group off its front, as in an assault.
  - The garrison's reserve goes to the front most pressed, as it does against you. His captain is unchanged: none of his groups is given a front.
  - No camp and no sortie in a defence.
  - **Shooters keep the wall** (the owner, 2026-12-29: "Make sure the archers are placed on the wall for advantage, only retreat when they got attacked by melee"; `RingWorks#keeps`, `perchStep`, numbers `RING_FIGHT.perch`).
    - The advantage is the wall's own: reach 8% longer a level up (`RING_FIGHT.high`), half the harm from shots loosed below (`SIEGE_WALL.cover`).
    - Your shooters at posts on the walk stay there. Their captain gives them no order, and blades at the wall's foot do not make them back off. Sent to a front by hand, the same.
    - They leave when blades are up on the walk within `near` (3) half tiles of a man or a post of theirs, or a blade has just struck one of them: at a run to the court, with a line of text.
    - The walk by their posts clear of foes for `clear` (5) s, the posts standing and half or more free: up again. Only while they are their captain's or still where they fell back to; an order of yours ends it.
    - Captain, for shooters standing in the court: he sends them up to the free posts nearest the stormers.
    - The garrison's own squads keep their rule (FORTIFICATIONS_DESIGN §11.3).
- **The inner ward** (the owner, 2026-12-29: "Go for the inner-ward stage"; `SiegeFronts#chain`, `lineNow`, `advance`, numbers `SIEGE_FRONTS.stage`). Each ward a stormer passes on his way to the banner is a stage of its own.
  - The stages are found from the castle: the ward with a gate that the banner stands in, and before it any ward its gate opens into (`chain`). One such ward: "Inner". Two: "Middle", then "Inner". The banner in no ward: no stage but the outer wall's.
  - A way through the outer wall made, the fronts are the first ward's: its gate ("Inner gate": open until the garrison shuts it, then the ram's), each stretch of the ladders raised against its wall ("Inner wall ladders"), each breach of it. A breach of the outer wall counts only where it opens into that ward (`gapIn`).
  - The fight is held and the plan opens again on the field: "Storm the inner ward", Resume. One line of text tells it ("The outer wall is yours. The garrison falls back to the inner ward."). `stage.stop` false: no stop, the fronts move on.
  - Your groups on a front of the wall passed go back to their captain and his plan is made anew; your reserve stays. An army's groups take the nearest front again.
  - A ward is passed, for good, when its gate is rammed open, a stretch of its wall is down, or a stormer stands on the ground within it (`past`). Then the next ward's stage, if there is one.
  - The captain (`Commander#siege`, `SiegeFronts#wayIn`): a group on the ward's gate goes to the ram's place before it; one on its ladders to a ladder's foot, then at the foe of that ward nearest (`prey`), so up by it. A group already inside the ward, a way through made, or no foe left in it: on to the banner. The ram's gate is the stage's (`RingWorks#ramGate`).
  - The banner is taken from inside the ward alone: a stormer outside its wall or up on its walk does not count at it (`RingWorks#flagBy`).
  - The garrison's reserve goes to the ward's front most pressed, by the ward's own stairs.
  - **Your defence.** The outer wall lost: "Fall back to the inner ward!", the plan open ("Hold the inner ward"). Your groups their captain has, and those on a front of the wall lost, go at a run to the ward's gate, yours to order there: shooters up on the ward's walk by its stair, foot inside its gate; your reserve to its court (`fallBack`). This is an order, so your shooters do leave the outer wall for it.
  - The garrison keeps the ward's gate open for men of yours still outside, up to `lines.yours` (60) s, unless one of his is within 5 half tiles of it (`WallGarrison#wardStep`, `SiegeFronts#late`). Who is not in by then is shut out.
  - A group told onto a walk gathers at a post when the middle of its posts is off the walk (round a corner, either side of an open gate), so its way leads up the stairs (`RingWorks#man`). At a ward's gate, which has no walk over it, the posts are taken from the side of the ward's stair.
- The keep's own fight: "The fight inside the keep", below.
- Off with `SIEGE_FRONTS.on` false: no fronts, no plan, the ladders as before. None in the lab or a sandbox.

Tests: `tests/siegefronts.js`, `tests/wallfronts.js` (your defence), `tests/wallperch.js` (shooters keep the wall), `tests/wardfronts.js` (the inner-ward stage).

### Supply lines, as built (2026-12-30; `world/supplylines.js` `SupplyLines`, `ui/supplyview.js` `SupplyView`, numbers `SUPPLY_LINES` in `data/armyorders.js`)

The owner: "Go commander mode". A besieged holding's stores run down; now the besieger's do too.

- **Every siege camp has a supply line:** yours, each army of yours camped before a wall, each lord besieging.
  - **Its base** is the nearest holding of its own side by the road that is not besieged, sacked or raided and has `spare` (2) days of its own food. It keeps that base while the base has a day of food left.
  - You and your armies with no holding of your side: the nearest holding not hostile to you, where the food is bought at its market price from your gold.
  - **Its line** is the real way from the base's gate to the camp (`Router.plan`), planned once and again when the base, the camp or the ways change. No base: no line, and the camp lives on what it has.
- **Stores.** A camp is pitched with `start` (3) days of food and eats one a day. An open line brings up to `bring` (2) days a day, to `store` (5) at most.
  - An army's or a lord's food is a number on its siege. What comes is taken out of the base's stores: `ration` (a quarter) a man a day, as a garrison eats.
  - Your own camp: the wagons bring your band's food into your packs (up to 5 days of it), free from a holding of your side, bought elsewhere. One line in the log each day. Your band eats as it always did.
- **Cut.** A hostile party with `men` (6) fighters or more within `cut` (26) px of the line cuts it. So does the base lost: taken, besieged or out of food (another is found, the day's wagons lost).
  - A line cut `half` (12) hours of a day or more brings nothing that day.
  - Said once when it is cut ("Elske's supply line is cut by the bandits near Ashford.") and once when it opens. A lord's line is told to you when it is you or an army of yours that cuts it.
- **Hunger** (no food left): the siege's days stand still. Past `desert` (2) hungry days a share `loss` (a tenth) of the men leave each day, never under `least` (6). At `lift` (5) hungry days an army lifts the siege and falls back to its base (or holds where it stands), and a lord goes home; both with a line of news. Your own siege is never lifted for you: a hungry band builds nothing that day.
- **Lords.** A lord of a realm with no holding left lives off the land: no line, no hunger. A lord riding to relieve a holding your armies besiege, too weak to fight them (`ARMY_RULES.dare`), stands on their supply line instead, at its middle (`sit`).
- **You.** No new order: Go or Hold on a foe's line cuts it.
- **Seen from above:** a line of yours is thin wheat dots from base to camp with a small wagon rolling along it; cut, it is red and sparse from the foe to the camp, with a cross where it is cut. A lord's line is pale, and drawn only where his camp is known: before a holding of yours, or seen by you or an army of yours.
  - The army's bar and its row in the list: "food for 3 days, from Ashford", "supply cut near Ashford: food for 2 days", "hungry, day 2". Your siege's page says where your food comes from, or who cuts it.
- **Saved** with what it belongs to (your siege, the army's aim, the lord); an old save's sieges start with `start` days. Off with `SUPPLY_LINES.on` false. The older test suites run with it off (`tests/harness.js`).
- **Not built yet:** wagons on the road that can be attacked; a relief lord on the line of another lord's siege; AI lords sent on purpose to cut a line.

Tests: `tests/supplylines.js`.

### The fight inside the keep, as built (2026-12-30; `world/keepfight.js` `KeepFight`, numbers `KEEP_FIGHT`; the hall: `battle/interior.js` `INTERIOR.hall`, `gfx/hall.js`)

A walled holding you besiege does not fall with its walls.

- **Kept back.** As you storm the walls, the garrison keeps its best back in the keep: `share` (a fifth) of the defenders, `most` (12) at most. They are not on the walls that day (`KeepFight.reserve`, `siege.js` `startAssault`).
- **Shut in.** The walls won, those kept back, the walls' men who lived and any lord inside shut themselves in (`holders`, `shut`; `siegeWon`). Fewer than `least` (3) and no lord: they yield at once and the holding is yours, as before.
- **The siege goes on** against the keep: `P.siege.keep` (`list`: their kinds, `day`, `asked`), saved with your siege and gone with it. The siege's page is the keep's (`show`):
  - **Storm the keep:** you and up to `INTERIOR.men` (8) of your band, chosen as for a cave, fight in its hall against the holders and the lord himself.
  - **Storm (auto):** the same by the dice.
  - **Call on them to yield:** once a day. The odds grow with the days shut in and with hunger; a lord inside halves them (`KEEP_FIGHT.yield`).
  - **Wait in camp:** hunger thins them as it did the garrison.
  - **Lift the siege.**
- **The hall** is an interior fight (kind `keep`, style `hall`): three or four rooms in a row, the lord's seat in the deepest.
  - Long tables and benches, barrels and a weapon rack stand on whole battle cells and block the way (terrain `fur`: solid, no cover from arrows).
  - A barricade of tables bars the first doorway but for a gap.
  - Hearths light it; banners in the realm's colour hang on the north wall. Dwarves, orcs and elves have their own stone and wood (`INTERIOR.hall.looks`).
  - In the 3D view every piece is a model (`Hall3D`) and every fire a real flame (also in caves and hideouts now).
- **Its ends.** Won: its lords are beaten and the holding is yours to decide. Beaten inside: your men in the court drag you out, you are no one's captive, your prisoners stay, and the siege goes on against those left. You may walk out freely.
- None is made up: the holders are the garrison's own, and those slain stay slain.
- **Not built:** an army's or a lord's storm takes a holding whole, as before.
- Off with `KEEP_FIGHT.on` false.

Tests: `tests/keepfight.js`.

### The stand in your keep, as built (2026-12-30; `world/keepstand.js` `KeepStand`, numbers `KEEP_STAND`)

The mirror of the fight inside the keep. You defend a walled holding from inside ("Defend the walls") and lose the walls: it no longer falls with them.

- **You fall back.** You, what is left of your band and the best of the garrison still standing (`most`, 10 at most) shut yourselves in the keep. They are the holding's garrison from now. No defeat's cost is paid yet: no one is taken, your prisoners stay, the holding is not his. Your band's morale drops a little (`mood`).
  - Fewer than `least` (3) to hold it, or a holding with no walls: it falls with its walls, as before.
- **He storms, or he waits** (the owner, 2026-12-30: "Fix"). He comes for the hall at once when his best are a match for it: their strength at least `dare` (0.8) of yours. Otherwise he sits down to starve you.
  - **Shut in.** The keep has food for `food` (3) days. After that, each day one of the garrison slips away and your band's morale drops (`hungry`, 8).
  - He comes as soon as he dares, and on day `days` (6) whatever the odds.
  - The page while he waits: **Sally out** (your stay ends and you meet his whole army before the gate, with no calling it off), **Abandon the keep**, and **Wait in the keep** on the bottom bar. Your stay goes on while you wait; no lodging is paid.
  - Whoever beats him at the walls frees you: the siege is broken and you come out. If another lord of his side still besieges the holding, the stand goes on against that one.
- **The lords inside stand with you.** Each lord of the holding's side who is inside it fights in the hall in person, with `house` (3) of his best. Only those of them who fall come off his army; the rest of his men were not in the fight.
- **Saved.** The stand is kept in a save. A game loaded there opens the keep's page again at your stay's next moment.
- **When he storms.** The keep's page (`show`):
  - **Hold the hall:** you and up to `INTERIOR.men` (8) of your band, chosen as for a cave, with the garrison's kept men beside you.
  - **Hold (auto):** the same by the dice.
  - **Abandon the keep** (bottom bar, not on Esc): the walls' defeat as it was. The holding falls, and you are taken or get away in the rout.
- **The fight** is the keep's hall with the sides turned (`battle/interior.js`: the encounter's `hall`, the battle's `stormer`).
  - You and your band stand in the room behind the barricade, facing the door; the garrison's men are the reserve, in the rooms behind you.
  - He comes in by the door with his best, `odds` (1.25) for each of you, between 6 and 22 (`storm`), and leads them himself. The rest of his army holds the court and is not in the fight.
  - The garrison's men come when they see or hear the fight; his captain goes looking, room by room.
  - There is no way out.
- **Its ends.** Won: he is beaten as a lord beaten anywhere, the siege is broken and you are back in your lodgings. Lost: the holding falls, and what becomes of you is any defeat's.
- None is made up: his stormers are his own soldiers and those slain stay slain; the garrison's fallen are its own.
- Off with `KEEP_STAND.on` false.

Tests: `tests/keepstand.js`.

### The keep holds, by the dice (2026-12-30; `world/keephold.js` `KeepHold`, numbers `KEEP_HOLD`)

The owner, 2026-12-30: "Fix", to "When an army or a lord storms an enemy holding without you, it still takes it whole". A walled holding stormed without you no longer falls with its walls.

- **Who.** A lord who storms by the dice (`world/realms.js` `resolveSiege`), and your own armies' storm (`world/armysiege.js` `storm`).
- **The door shuts.** A share of those who held the walls (`KEEP_FIGHT.share`, 12 at most) shut themselves in the keep and are the garrison from now. The lords and armies inside keep `held` (0.6) of their men. Fewer than 3 and no lord inside: the holding falls whole, as before.
- **Each day after,** the besiegers' best go up the stair (as many as would storm your own keep) against the holders, each holder worth `mul` (3) in the hall.
  - Won: the holding falls, as it always did.
  - Thrown back: the holders are worn (`worn`, 0.7 of them left).
  - Either way the stair costs the besiegers `cost` (0.1) of their men.
  - On day `days` (4) the keep yields, its stores gone.
- **So a stormed holding can still be relieved.** Beat the besieger, or make him leave, and it is saved with the keep's few as its garrison. A fief of yours tells you so: "Your fief can hold 4 days more: relieve it." The rumour of the siege says how long the keep can hold.
- **Yours to take a hand in.** Make camp before a keep your army holds the walls of, and your siege's page is the keep's: storm it yourself, call on it to yield, or wait.
- **Not here:** a holding you stay inside whose walls you left to the garrison falls whole, as before. A holding with no walls has no keep.
- Kept in a save. Off with `KEEP_HOLD.on` false.

Tests: `tests/keephold.js`, `tests/armysiege.js`.

### Next

[Play the three-front siege](concepts/holding-architecture/three-fronts.html) or read [the design and integration notes](concepts/holding-architecture/THREE_FRONTS.md). This standalone study tests simultaneous orders, finite garrisons and a commander who shifts reserves. A first version is in the campaign (above).

- **Meeting points** for armies on the march.

## 4. Step 3: the region view, as built

Built 2026-12-30 (the owner: "Go commander mode"). Code: `ui/regionview.js` `RegionView`, `world/sightings.js` `Sightings`, numbers in `data/armyorders.js` `REGION_VIEW`. Tests: `tests/regionview.js`.

**When it shows.** At the Country and Realm stops, where the armies' markers always show. A **Region** switch stands in the map's bar there; it is on at first and remembered on the device. In the street and on the march nothing of it shows. `REGION_VIEW.on` false turns all of it off.

**Whose land.** The paper map already tints each realm and draws its borders. The region view marks your realm's land over that: a light tint of your colour, a rim round it, and thin red stripes over the land of a holding of yours that is besieged, raided or sacked. The rim and the stripes are the same width on the screen at every stop. A foe's holding you besiege gets a dashed ring. The marked land is kept: its tint as a picture, its rim and the striped land as shapes. They are made again only when land changes hands or a siege starts or ends (checked every 0.6 s), never per frame.

**Where their hosts were last seen** (`Sightings`).
- Worth a mark: a foe's lord in the field, a marshal on campaign, an invasion's host, a band of 12 men or more.
- Seen by: your own sight, the scouts of an army of yours (`ARMY_RULES.see`, 90 px), or the watch of a holding of yours or your realm's (`DEFEND.see`, 110 px, the reach the land's defence already uses; 55% of it into woods).
- Seen now: a solid mark in its realm's colour with its name ("A host of" dropped on the map) and its men counted. Its words stand over the mark, or under it where an army's marker and its name stand there. Out of sight: a paler mark where it was last seen with its age ("two days ago") and its strength in the game's rough words ("about a score"). It fades and is forgotten after 6 days, or at once when the host is no more.
- If it was besieging or marching on a holding when seen, a thin dashed arrow points there.
- At most 24 marks are kept. They are saved (`sightings`); an older save has none.
- A mark gives a host no number of its own (lords are known by their id), so the world's fingerprints do not move.

**Your holdings' food and guards.** Each holding of yours and of the realm you rule has a plate: food for N days and guards n of their room. A troubled one is red, taller and placed first, with one word: Besieged, Sacked, Raided, Host marching, Hungry (under 3 days) or Under-manned (under half). A plate stands beside its holding's mark, in the first of eight places that is on the screen and clear of the other plates, the armies' markers, the hosts' marks and every holding's mark as the paper draws it (its icon at that stop, its name under it, its province's word over it). With no clear place it is left out; the list has them all. A tap takes a plate within 44 px.

**From reading to ordering.** No new order kinds.
- A tap on a plate opens that holding's card: its food, guards and trouble, the hosts marching on it, and **Send (army) to defend** for each army of yours and each lord who serves you (the chosen one first). For a foe's holding you besiege: **Send (army) to besiege**. Also **Go there yourself**.
- A tap on a host's mark with an army chosen: **Attack** while the host is seen, **Go** to where it was last seen. With none chosen it opens the host's card with the same choices for each army.

**The Armies window** has two more pages beside Armies: **The realm** (your holdings, the worst first: trouble, food, guards) and **Seen** (the hosts and how long ago). A row glides the map there. Each page shows 8 rows at most.

**Speed.** What it shows is looked up every 0.4 s, and the words are measured then. A frame only places the plates and draws: the land, a few shapes and words for each mark and plate, no new lists. While the camera moves the land is drawn afresh (its picture, its rim, its stripes). Once the camera stands a frame, all of it is kept as one picture of the view and laid from that, so a map you are reading costs one picture a frame. Measured in the test browser (drawn by the CPU, a 390 x 844 view at 2 px a point, the Country stop): without the kept picture the land took about a third of the frames; with it, the frames with the layer on and off are within the measure's noise.

**Left for later.**
- A plate can stand under the round minimap's ring or another part of the HUD: it is laid clear of what is on the map, not of the HUD.
- The holdings of a realm you serve but do not rule have no plates (their land is marked, and their watch reports hosts).
- A mark tells what was seen, not what was heard: news and rumours of a host do not make one.
