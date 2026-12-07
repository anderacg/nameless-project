# Expeditions by road

At each landmark the player picks a connected destination. The party follows the chosen road automatically. A node promises a stop, such as the mill or the camp. The connecting road determines what might happen on the way. This lets the player choose a plan and still discover something unexpected.

## One journey

```mermaid
flowchart LR
    A[Choose a connected stop] --> B[Confirm the road]
    B --> C[Animate travel]
    C -->|Quiet trip| D[Arrive at the stop]
    C -->|Incident| E[Stop and show the situation]
    E -->|Resolved or passed| F[Finish the ride]
    F --> D
    D -->|Visit complete| G[Reveal next roads]
    G --> A
    D -->|Final beacon lit| H[Return home]
```

Defeat during a hostile encounter uses the normal rescue ending. The cart reaching zero hearts ends the expedition.

**Example.** From the hamlet, the player sees the watermill along a quiet road and the old bridge along an exposed road. They choose the mill. The donkey starts walking and the wheels turn. On this seed the company stops at a hollow milepost. Open the cache for a meal or pass by. Either choice delivers the company to the miller, who offers the ford escort. Helping him opens the sluice during the finale. Had the road been clear, the player would have reached the same miller sooner.

## Generate a valley

1. Seed a small directed graph at departure. Start with a hamlet and end at a watchtower. For the first valley, use three intermediate layers. A typical journey visits one landmark, one camp and one approach before the watch. Offer two choices at most forks and allow branches to rejoin.
2. Pick landmarks from the valley’s terrain. Pair the mill with a running stream, the bridge with a narrow crossing, and the watchtower with a visible approach. Draw the road curve and its travel scenery from the same terrain.
3. Give each road a risk label and an incident pool. Show the destination, a local clue, and the risk before confirmation. Show upcoming landmarks faintly, with selectable neighbors outlined. A secret appears only if discovered.
4. Check paths once when generating the expedition. Every selectable road must lead to a reachable node with a route onward to the watch. Every complete route must include a camp. Repair a dead branch before offering it. Use a known-good small layout if generation runs out of attempts.

| Road | Ordinary passage | Hostile encounter | Local event | Secret |
| --- | ---: | ---: | ---: | ---: |
| Quiet mill road | 65% | 5% | 20% | 10% |
| Exposed bridge road | 55% | 25% | 15% | 5% |

These are initial playtest weights. Resolve at most one incident per road and two optional incidents per expedition. If the last road had a hostile incident, or the destination already promises combat, move the hostile weight to ordinary passage. Spent incident capacity also becomes ordinary passage. Match outcomes to the site: raiders demand a toll near a crossing, a miller’s apprentice needs help on a flour road, and a concealed cache belongs beside an old waymarker.

## Controls and timing

- **At a fork.** On phone, tap a node or its matching card, then confirm from the bottom sheet. On PC, click a node to preview it in the side panel, then confirm. The map waits for the choice.
- **On a road.** Aim for a 3–5 second ride. The cart advances along the road curve and the camera follows. Skip ride or reduced motion advances directly to the next decision. Neither consumes a secret nor skips a fight. An ordinary trip ends at the destination without a results screen.
- **At an interruption.** Stop the cart and leave the choice visible until the player acts. Secrets can be passed. A hostile incident opens a short encounter. A local event states the cost and benefit before the player commits.
- **In combat.** The party escorts and fights automatically. The player can intercept an attacker, place a rally flag, or set a snare according to the hero. Aiming an ability pauses combat. Clearing the incident resumes the selected road.
- **On return from a break.** On departure, save the chosen road, its seeded result, and the current travel phase. Save a resolved choice and its reward together. Resuming during an incident restores that decision or restarts an unfinished fight with the same setup. Resuming after collection continues the road with the reward already recorded.
