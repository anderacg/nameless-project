# Ashmark 3D world roadmap

**Next batch — Shadows, fog and lighting (priority 1).** Start with items 1 and 4 in the [mobile optimization plan](#mobile-optimization-plan). Measure a crowded holding by day and at night before changing the renderer.

**Next model batch — Battlefield debris and fallen equipment (priority 4).** Check existing models before replacing remaining sprites. Verify transport, shoreline effects, siege equipment and busy town streets on a phone.

## Priorities

| Priority | Focus | Planned work | Expected impact |
| --- | --- | --- | --- |
| 1 | Mobile performance | Reduce shadow refresh costs and repeated fog uploads. Use phone measurements to prioritize the remaining work. | Very high |
| 2 | Bridges and boats | Check the new arches and trestles, boat alignment and rig clearance on a phone. | High |
| 3 | Terrain and water | Blend ground around buildings, connect gates with worn paths and vary vegetation placement. | High |
| 4 | Remaining 3D models | Review battlefield debris and fallen equipment. | High |
| 5 | Lighting and atmosphere | Improve contact shadows and check how objects read at night and in different weather. | High |
| 6 | Characters and animation | The [on-foot player](WORLD_3D_DESIGN.md#player-hero) has a 3D rig. Check mobile scale and motion before extending it to riders and troops. | Very high |
| 7 | Siege and battle effects | Refine destruction, debris and battle effects while keeping their cost bounded on mobile. | Medium |

## Mobile optimization plan

These six items belong to roadmap priority 1. The numbers rank the work. Start fog and lighting alongside shadows because both need the same day and night comparisons.

### Shipped

- [x] [Visibility and geometry](WORLD_3D_DESIGN.md#mobile-rendering) in `56215aaa`. Skip hidden wall instances, clip terrain, compress height textures and simplify distant trees.
- [x] [Terrain streaming](WORLD_3D_DESIGN.md#terrain-streaming) in `2372c70e`. Prioritize the camera centre and spread mesh creation across frames.
- [x] Shadow controls in `a5b97c01` and `d77a3bdf`. Low disables shadows by default. Medium and High enable them. When enabled, the last adaptive quality step keeps a 512 px sun shadow map.

### Planned work

| Rank | Focus | Expected impact | Visual risk |
| --- | --- | --- | --- |
| 1 | Shadow refreshes | Very high | Low |
| 2 | Terrain level of detail | Very high | Medium |
| 3 | Wall and building batching | High | Low |
| 4 | Fog and lighting textures | High | Low |
| 5 | GPU memory | High | Low |
| 6 | Adaptive quality recovery | Medium | Low |

**Next batch**

- [ ] **1 — Shadows.** Measure frames with and without a sun shadow refresh. Try simpler shadow geometry for trees and buildings, fewer distant vegetation shadows and contact shadows for small props. Check the existing shadow cache when the sun moves, a gate opens or a wall falls. Respect the Shadows setting in every scene.
- [ ] **4 — Fog and lighting.** Measure both `Veil3D` texture uploads. Reuse unchanged regions and separate static fog from moving light effects where practical. Verify that scouting reveals land immediately and that moving lamps, fire, weather and dusk leave no stale pixels.

**Follow-up batches**

- [ ] **2 — Terrain.** Compare the current 4 px grid with 8 px and 16 px grids at greater distances. Check chunk seams, cliffs, shorelines, bridge approaches and tap accuracy while zooming and rotating.
- [ ] **3 — Walls and buildings.** Group compatible visible sections by material and try shared texture atlases. Keep individual damage, gate movement, discovery and night lighting intact. Count draws during a siege as well as in peacetime.
- [ ] **5 — GPU memory.** Track texture and geometry counts across repeated journeys between holdings. Bound terrain and model caches by device budget, reuse temporary buffers and release unused resources without disposing shared assets still in view.
- [ ] **6 — Adaptive quality.** Let `Pace3D` recover one step at a time after sustained headroom. Use separate thresholds and a cooldown to prevent rapid switching. Preserve the player's resolution and shadow choices.

### Verification

An earlier software WebGL run at Elderwell recorded 221 draw calls and 266,994 triangles on an ordinary frame, rising to 441 calls and 541,444 triangles on a shadow refresh. Visible walls accounted for 127 main-view draws. These counts predate the latest shadow changes. Recheck the baseline on a phone before estimating FPS gains.

- [ ] Compare the same save, camera angle, zoom and preset before and after each change. Use Settings → Developer tools → Frame timings in portrait and landscape. Record median and worst frame times, slow frames and the adaptive quality step.
- [ ] Check a crowded holding, fast travel, newly explored land and a camera jump. Compare shadows on and off. Measure shadow passes separately because the on-screen draw count covers the main view.
- [ ] Record the device, results, visual regressions and commit for each completed item. Keep character designs, close-up trees and pixel-art resolution unchanged during the next batch.

## Water and transportation checklist

Already shipped in `a542d4f6` are 3D fishing boats, trade cogs, timber piers and moorings. See [the renderer notes](WORLD_3D_DESIGN.md#boats-and-port-piers). The checklist below tracks the follow-up work.

- [ ] **1 — Measure.** Record frame timings at a busy port and a bridge on the same phone, camera angle and graphics preset before and after the changes.
- [ ] **2 — Diagnose.** Compare the 13 failures in the 2D `ships` suite with the baseline at `919f19d7`. Separate rendering defects from outdated pixel expectations and timing variation.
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

Check existing coverage before replacing each remaining sprite. Review battlefield debris and fallen equipment. Follow up with caravan driver and boat crew proportions and rowing animations under priority 6.

When a batch ships, record its commit, check off completed tasks and update the next proposed batch at the top. Keep the priority numbers stable so they can be referenced in future sessions.
