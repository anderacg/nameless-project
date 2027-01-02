# Ashmark 3D world roadmap

**Next batch — Shadows, fog and lighting (priority 1).** Start with items 1 and 4 in the [mobile optimization plan](#mobile-optimization-plan). Measure a crowded holding by day and at night before changing the renderer.

**Next character batch — [5a, side hits at speed](#batch-5-combat-reactions-and-falls).** Keep a running animal in stride while showing which side was struck. Check the baseline on a phone before changing the pose.

**Remaining models (priority 4).** Audit fallen equipment and battlefield debris separately from character animation. Verify transport, shoreline effects, siege equipment and busy town streets on a phone.

## Priorities

| Priority | Focus | Planned work | Expected impact |
| --- | --- | --- | --- |
| 1 | Mobile performance | Measure shadow refreshes and fog uploads on a phone. Optimize the largest measured costs first. | Very high |
| 2 | Bridges and boats | Check the new arches and trestles, boat alignment and rig clearance on a phone. | High |
| 3 | Terrain and water | Blend ground around buildings, connect gates with worn paths and vary vegetation placement. | High |
| 4 | Remaining 3D models | Review battlefield debris and fallen equipment. | High |
| 5 | Lighting and atmosphere | Improve contact shadows and check how objects read at night and in different weather. | High |
| 6 | Characters and animation | Hero, troop and rider rigs are in use. Follow the [character and combat batches](#character-and-combat-batches) for reactions, equipment and movement. | Very high |
| 7 | Siege and battle effects | Refine destruction, debris and battle effects while keeping their cost bounded on mobile. | Medium |

## Character and combat batches

The [garrison, guard and lord review](GARRISON_GUARD_REVIEW.md) recommends addressing batches A–C before 5a. They cover staffing, surrender and defence orders. The mobile priorities remain unchanged.

These batch numbers track the character work under priority 6 and its dependencies. The world priorities and mobile ranks keep their original numbers. Reviewed against `codex` at `f097df66`. Shipped means present in the code. Phone checks remain open.

| Batch | Shipped | Commit |
| --- | --- | --- |
| 1 | Animal anatomy, folded wings, boots and weapon grips | `788cfa8f` |
| 2 | Staggered idle motion | `939454fb` |
| 3 | Mounted starts and stops, predator turns and winged landings | `a5f11605` |
| 4 | Species-specific attacks for wolves, wargs, bears, tigers, boars, griffins and dragons | `f097df66` |

### Batch 5 combat reactions and falls

- [ ] **5a — Side hits at speed.** [Units3D.hurt](../prototype/js/gfx/unit3d.js) already resolves the direction. [Beasts3D.takes and jolt](../prototype/js/gfx/beast3d.js) preserve the running stride on a light hit and pitch the body for front and rear hits. A side hit contributes zero. Add a short lean away from the struck side, combine it with the existing turn bank and limit the total angle. The impact should fade back to the current bank, with the rider still seated. Leave heavy reels, attacks, flight and dismounts in control of their own poses.
- [ ] **Check 5a first.** Extend [the beast tests](../prototype/tests/beast3d.js) with mirrored hits on a straight run, hits into and against a turn, and a return to baseline. Compare a running wolf and a mounted hero. Check front and rear hits, heavy stagger, pause and reduced motion. Preserve foot cadence, attack contact time, damage, reach and movement.
- [ ] **5b — Recovery and collapse.** [BeastRig3D](../prototype/js/gfx/beastrig3d.js) already has directional hits, reels and falls. Compare the shared poses in motion. Try a low shoulder roll for wolves and wargs, a forepaw catch for tigers, a heavy shoulder drop for bears and a short skid for boars. Check horse leg folds and rider separation, then griffin and dragon wing clearance. Keep momentum visual and settle on the existing body position. Review [foot soldiers](WORLD_3D_DESIGN.md#blows-and-motions) separately for weapon weight and clipping.
- [ ] **Check 5b.** Inspect falls on a slope, in shallows and beside a gate. Check the last pose against the fallen body, dropped equipment and loot target. Use the relevant cases in `beast3d`, `stagger`, `dismount`, `landing` and `flight`. A reaction alone must never eject a rider.

### Batches 6–11

| Batch | Already in the game | Next change and acceptance check |
| --- | --- | --- |
| 6 · Equipment | Cape sway, wind-driven flags, guard poses, sheathing and lance recoil | Add a small delay to loose gear on hard stops and turns where it reads at play zoom. Keep hands on grips, shields clear of faces and scabbards clear of saddles. Check `sheath3d`, `blows3d` and `hero3d`. |
| 7 · Ground contact | [World tracks](../prototype/js/world/tracks.js) record trails. [Foot dust](../prototype/js/gfx/vfx.js) uses a timer. | Time visible dust, shallow splashes and snow puffs to footfalls, hoofbeats and heavy landings. Cap nearby effects and keep distant ones cheap. Leave tracking, hidden units and game randomness untouched. Check `tracks`, `trackwalk` and `waterline3d`. |
| 8 · Army motion | [MarchArmy](../prototype/js/world/march.js) handles spacing, turns, pivots and jam recovery. | Watch a column turn through a gate, wheel around a corner and halt. If soldiers move in lockstep, vary visual stride phase. Keep orders, routes, spacing and army speed unchanged. Check `marchspace`, `marchjam` and `marchwheeling`. |
| 9 · Character detail | [Foot rigs](WORLD_3D_DESIGN.md#people-on-foot), [mounted rigs](WORLD_3D_DESIGN.md#mounts-and-beasts), shared textures and simpler distant models | Compare the hero, a knight and a guard at normal phone zoom and across detail transitions. Adjust silhouettes and gear where roles are hard to tell apart. Reuse the existing atlas. Check `unit3d` and `scale3d`. |
| 10 · Atmosphere | Wind, flags, weather, shoreline effects and night lighting | Compare trees, flags and cloaks in the same gust. Check rain, dusk and night for readable units and attack cues. Respect reduced motion. Check `flags3d`, `nightlights` and `sunrays3d`. |
| 11 · Mobile review | Frame timings and adaptive quality recovery | Take a baseline before 5a and repeat the affected scene after each batch. Finish with a combined pass using [the mobile checks](#verification), including a mounted charge through a crowded gate. Record remaining issues by device. |

Reuse cached poses and existing draw batches. Check for extra draws, materials and texture growth in the same scene. Keep cosmetic motion out of combat decisions, pathfinding and save data. Run only the [focused tests](../prototype/tests) for the change.

## Mobile optimization plan

These six items belong to roadmap priority 1. The ranks are estimates pending phone measurements. Start fog and lighting alongside shadows because both need the same day and night comparisons.

### Shipped

- [x] [Visibility and geometry](WORLD_3D_DESIGN.md#mobile-rendering) in `56215aaa`. Skip hidden wall instances, clip terrain, compress height textures and simplify distant trees.
- [x] [Terrain streaming](WORLD_3D_DESIGN.md#terrain-streaming) in `2372c70e`. Prioritize the camera centre and spread mesh creation across frames.
- [x] Shadow controls in `a5b97c01` and `d77a3bdf`. Low disables shadows by default. Medium and High enable them. When enabled, the last adaptive quality step keeps a 512 px sun shadow map.
- [x] [Adaptive quality recovery](../prototype/js/gfx/view3d.js) (rank 6). `Pace3D` tries one step up after 30 calm seconds. A failed 20-second trial triples the wait, up to ten minutes.

### Work and verification

| Rank | Focus | Expected impact | Visual risk |
| --- | --- | --- | --- |
| 1 | Shadow refreshes | Very high | Low |
| 2 | Terrain level of detail | Very high | Medium |
| 3 | Wall and building batching | High | Low |
| 4 | Fog and lighting textures | High | Low |
| 5 | GPU memory | High | Low |
| 6 | Adaptive recovery on phones | Shipped, verify | Low |

**Next batch**

- [ ] **1 — Shadows.** Measure frames with and without a sun shadow refresh. Try simpler shadow geometry for trees and buildings, fewer distant vegetation shadows and contact shadows for small props. Check the existing shadow cache when the sun moves, a gate opens or a wall falls. Respect the Shadows setting in every scene.
- [ ] **4 — Fog and lighting.** Measure both texture uploads when `Veil3D.sync` rebuilds after its existing reuse checks. If costly, isolate unchanged fog from moving lights. Verify that scouting reveals land immediately and that moving lamps, fire, weather and dusk leave no stale pixels.

**Follow-up batches**

- [ ] **2 — Terrain.** Compare the current 4 px grid with 8 px and 16 px grids at greater distances. Check chunk seams, cliffs, shorelines, bridge approaches and tap accuracy while zooming and rotating.
- [ ] **3 — Walls and buildings.** Group compatible visible sections by material and try shared texture atlases. Keep individual damage, gate movement, discovery and night lighting intact. Count draws during a siege as well as in peacetime.
- [ ] **5 — GPU memory.** Track texture and geometry counts across repeated journeys between holdings. Bound terrain and model caches by device budget, reuse temporary buffers and release unused resources without disposing shared assets still in view.
- [ ] **6 — Verify recovery.** Move from a busy battle to a quiet view and back. Check successful and failed recovery trials for repeated switching. Verify that resolution and shadow preferences survive. Use the existing `world3d` cases.

### Verification

An earlier software WebGL run at Elderwell recorded 221 draw calls and 266,994 triangles on an ordinary frame, rising to 441 calls and 541,444 triangles on a shadow refresh. Visible walls accounted for 127 main-view draws. These counts predate the latest shadow changes. Recheck the baseline on a phone before estimating FPS gains.

- [ ] Match the device, save, camera angle, zoom, preset, requested FPS cap and resolution. Separate first use from a warmed scene. Use Settings → Developer tools → Frame timings in portrait and landscape. Record FPS, slow frames, median and worst update and draw times, actual resolution and pace step. Log main-view draws, triangles and textures separately from GPU timing.
- [ ] Check a crowded holding, fast travel, newly explored land and a camera jump. Compare shadows on and off. Measure shadow passes separately because the on-screen draw count covers the main view.
- [ ] Record the device, results, visual regressions and commit for each completed item. Keep character designs, close-up trees and pixel-art resolution unchanged during the next batch.

## Water and transportation checklist

Already shipped in `a542d4f6` are 3D fishing boats, trade cogs, timber piers and moorings. See [the renderer notes](WORLD_3D_DESIGN.md#boats-and-port-piers). The checklist below tracks the follow-up work.

- [ ] **1 — Measure.** Record frame timings at a busy port and a bridge on the same phone, camera angle and graphics preset before and after the changes.
- [ ] **2 — Historical 2D follow-up.** The earlier `ships` report listed 13 failures against `919f19d7`. Their current status is unverified. Revisit when 2D testing resumes.
- [x] **2 — Model bridges and ship clearance.** Stone vaults and braced timber spans have real openings. Drawn ships turn into the channel and lower the rig while keeping hulls and crew at full size.
- [ ] **2 — Check ship movement on a phone.** Inspect turns, wakes and sail furling at narrow and diagonal crossings. Check extended approaches where roads turn near the bank.
- [x] **3 — Improve the shoreline.** Waves reach the painted bank. Close views add ripples at timber piles, stone cutwaters and dock posts. Zoomed-out views keep just the bank foam.
- [x] **4 — Model ferry crossings.** Timber landings, loaded rafts and guide ropes use the existing crossing routes. The 2D fallback keeps its original art.
- [x] **4 — Model caravans and cargo.** (`95020c20`) Ox carts turn with the road and show the two largest loads. Road encounters also use abandoned carts and burnt frames.
- [x] **4 — Model military camps and siege equipment.** (`ad2c5f02`) Tents rise and pack away. Siege equipment appears as it is built and follows the active battle, including wall collapse and engine destruction.
- [x] **4 — Model town decorations and street furniture.** (`b2db2f00`) Tavern tables, seating, troughs, shop goods and house fronts use shared models. Existing signs and noticeboards keep their positions.
- [x] **4 — Shape natural cave mouths.** (`bc92373b`) Uneven rock overhangs frame recessed passages.
- [x] **4 — Model resource deposits and harvesting sites.** (`56af7bdd`) Coloured veins, mine carts, quarry faces, cut blocks, timber piles and seasonal grain use shared meshes.
- [x] **4 — Redesign outposts.** Model the three stages, ownership banners, ruined towers and battle ladders.
- [ ] **Verify.** Check outpost readability and touch targets on a phone. Check ore visibility, quarry edges and crop detail changes on a phone. Check fishing, trade, moorings, ferry crossings and wagon movement in play. Record remaining issues and the relevant test results.

## Later model conversions

Check existing coverage before replacing each remaining sprite. Review battlefield debris and fallen equipment. The drover and ox in `Wagons3D.walkers` and the sailors in `Harbor3D.crew` already have models. Check proportions, foot placement and rig clearance under priority 6.

When a batch ships, record its commit, check off completed tasks and update the next proposed batch at the top. Keep the priority numbers stable so they can be referenced in future sessions.
