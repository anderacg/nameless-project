# A fight drawn as a cut of the map

The owner, 2026-11-26: "How about make it into a small battle map square based on what we already have but we use a place as actual place like x * y tiles, like create a copy version of the area and battle in a separate map?", then "I want style 2" (a separate field copying the area), then, seeing a field repainted in the battle art: "I mean the separated should remain the same map detail just a cut version in the battle ring right? Keep all element the same and draw only ring's picture".

**Status:** taken out 2026-12-28 (the owner: "can we just remove the battle rings concept then, make it like rts game?"; doc/OPEN_WORLD_FIGHTS_DESIGN.md §4). Fights on the map have no ring now, and the whole map is drawn. `RING_CUT`, `RingCut`, `PREFS.separate`, its console command and `tests/ringcut.js` are gone; a saved choice does nothing. What follows is how it was (built 2026-11-26). The still ground (`FIGHT_SNAP`, `tests/fightsnap.js`) stays, off.

## 1. What it is

- **The fight:** a fight on the map as before: the same rules, its men at their map size, its ring, its arrivals, the world running round it (armies riding in, the clock).
- **What is drawn:** the map's picture inside the ring only, every element and every feature as the map draws it (the owner, 2026-11-26: "Can you also include all feature in separated battle?"): the ground, woods, water, roads, buildings, banners and labels, its fires, flags, water and leaping fish live, the fog of what your men do not see; whoever moves inside it, its men and its fallen.
- **What is not:** whoever moves outside the ring (other parties, herds, folk, critters, other fights). Past the ring's edge the dark (`RING_CUT.col`), soft over `RING_CUT.feather` px from `RING_CUT.pad` px past the ring.
- **The still ground** (`FIGHT_SNAP`, `FightSnap`: the ring's ground drawn once and kept) is off since every feature came back: it froze the fires, flags and fish, and saved little. The developer console's Still ground turns it on.

## 2. Measured

30 a side, 844 x 390, headless Chrome, a fight in a village with the map revealed: 15.6 ms a frame ring only against 17.1 the whole map (the drawing 12.3 against 13.8), measured with the fog left out and the ground kept still; with every feature back, about the whole map's less the movers outside the ring. Most of a fight's drawing in a village is each man's depth: what stands in front of him drawn again over him (`depth.js` `worldOverdraw`, about half the frame).

At a phone's size (844 x 390 at 3x, 2026-11-27): the dark past the ring was a gradient laid over the whole screen, 2.3 ms of an 11 ms drawing. Now `RingCut.draw` lays the gradient only on the feather's band and the flat dark past it, and nothing when the view is all inside the ring: 0.36 ms, the same picture (`tests/ringcut.js` compares it with the whole-screen gradient at three scales).

## 3. Tried first (2026-11-26, taken out)

A separate field in the field battle's own art, its grid copied from the map (`CopyBattleSetup`): the battle's update a quarter of the map's, but it looked like a field, not the map. Kept from it: `worldbattle.js` `worldGrid`, the map read into a field's grid (moved out of `WorldBattleArea#terrain`, its behaviour kept).
