# Ashmark 3D world roadmap

**Current batch — Mobile performance (priority 1).** The [first pass](WORLD_3D_DESIGN.md#mobile-rendering) shipped in `56215aaa`. The [second pass](WORLD_3D_DESIGN.md#terrain-streaming) prioritizes the camera centre after a jump and spreads terrain mesh creation across frames. On a phone, use Settings → Developer tools → Frame timings to compare a crowded holding, fast travel, new land and a camera jump. Check both portrait and landscape before changing the graphics presets.

**Next proposed batch — Water and transportation.** Start with priority 2, then take the shoreline work from 3 and the ferry work from 4. Check mobile performance from priority 1 before and after the batch. Caravans and wagons follow the water work.

## Priorities

| Priority | Focus | Planned work | Expected impact |
| --- | --- | --- | --- |
| 1 | Mobile performance | Profile crowded scenes, fast travel, exploration and camera jumps on a phone. Use the results to decide where to reduce distant detail. | Very high |
| 2 | Bridges and boats | Investigate bridge rendering, improve clearance and refine ship movement. | High |
| 3 | Terrain and water | Add shoreline foam and ripples, blend ground around buildings, connect gates with worn paths and vary vegetation placement. | High |
| 4 | Remaining 3D models | Start with ferry rafts, ropes and landings. Continue with caravans, wagons and cargo. | High |
| 5 | Lighting and atmosphere | Improve contact shadows and check how objects read at night and in different weather. | High |
| 6 | Characters and animation | Improve character silhouettes and animation while keeping pixel density consistent across models. | Very high |
| 7 | Siege and battle effects | Refine destruction, debris and battle effects while keeping their cost bounded on mobile. | Medium |

## Water and transportation checklist

Already shipped in `a542d4f6` are 3D fishing boats, trade cogs, timber piers and moorings. See [the renderer notes](WORLD_3D_DESIGN.md#boats-and-port-piers). The checklist below tracks the follow-up work.

- [ ] **1 — Measure.** Record frame timings at a busy port and a bridge on the same phone, camera angle and graphics preset before and after the changes.
- [ ] **2 — Diagnose.** Compare the 13 failures in the 2D `ships` suite with the baseline at `919f19d7`. Separate rendering defects from outdated pixel expectations and timing variation.
- [ ] **2 — Improve ship movement.** Check turns, wakes, sail furling and passage under low bridges. Review the current hull compression from multiple angles on an actual crossing.
- [ ] **3 — Improve the shoreline.** Add subtle ripples and foam. Check waterlines around piers and bridge supports at different zoom levels.
- [ ] **4 — Model ferry crossings.** Replace the flat raft, rope and landing art in the 3D view. Keep the existing crossing routes and 2D fallback.
- [ ] **Verify.** Check fishing, trade, moorings and a ferry crossing in play. Record remaining issues and the relevant test results.

## Later model conversions

Check existing coverage before replacing each remaining sprite. After caravans, review military camps and siege equipment, town decorations and street furniture, resource deposits and harvesting sites, then battlefield debris and fallen equipment.

When a batch ships, record its commit, check off completed tasks and update the next proposed batch at the top. Keep the priority numbers stable so they can be referenced in future sessions.
