# Commander mode: your armies from above

Status: **step 1 built** (2026-12-28). The owner: "And how about the gameplay like using high commander mode where you can control army in big picture etc." Next: step 2 (sieges, defence, joint attacks, your vassals' armies) and step 3 (the region view).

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
- **Ways**: a dashed line with an arrow and "about 6 h", along the way the army will really walk (`Router.plan`). Red for an attack, green for an escort. Dotted while the order is on its way.
- **Foes and friends your far armies see** and you do not: a dot each, and you can tap them.
- **A tap** with no army chosen, or your own band, travels as it always did. A drag moves the map. Esc lets go of the army first.
- **Drawn over the finished picture** in CSS px, so it is the same in 2D, in 3D (each point lifted to the land's height) and on the paper map.
- **The bar** at the foot of the map: who, what they do, how long, the orders.
- **Armies** (a button beside Legend): a row an army: flag, leader, men, order, time. A tap shows it on the map and chooses it. With one army it says how to have another, with the way to do it.

Tests: `tests/armyorders.js`.

## 3. Step 2, next

[Play the three-front siege](concepts/holding-architecture/three-fronts.html) or read [the design and integration notes](concepts/holding-architecture/THREE_FRONTS.md). This standalone study tests simultaneous orders, finite garrisons and a commander who shifts reserves. Live campaign integration is pending.

- **Besiege** and **Defend**: two more rows in `ARMY_ORDERS`; an army before a wall, or inside one.
- **Attack together**: two armies sent at one foe wait for each other. Until then each weighs the foe alone.
- **Orders to your vassal lords**, who may refuse: by their honour with you, their own war, their losses. By letter, with an answer.
- **Meeting points** for armies on the march.

## 4. Step 3, later

- **The region view**: whose land it is, where their hosts were last seen, your holdings' food and guards, on the same map.
