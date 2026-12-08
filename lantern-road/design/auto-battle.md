# A crossing at Mill Ford

The donkey is halfway into the ford when a raider lifts an axe. The Cart Guard is already walking to meet him. Behind the cart, the Trail Archer turns toward a slinger on the bank. The player can see what the escort is about to do and decide whether that is enough. The far bank stays in sight.

```mermaid
flowchart LR
    A[Cart advances] --> B[Enemy signals a target]
    B --> C[Escort previews an order]
    C -->|Watch| D[Escort acts automatically]
    C -->|Issue order| E[Escort acts early]
    C -->|Aim hero| F[Pause and confirm a target]
    F --> G[Resolve the threat]
    D --> G
    E --> G
    G -->|Road ahead| A
    G -->|Reach far bank| H[Resume route travel]
    G -->|Last heart lost| I[Rescue return]
```

## Battlefield scale

![Small unit sprites escort the cart across Mill Ford, with company orders on the left.](mill-ford-sprite-battle.png)

Use a top-down three-quarter camera. Start with 24-pixel-tall escorts on a 32-pixel grid, with room up to 32 pixels for a hero’s helmet or banner. Give each unit one identifying shape, such as the Knight’s blue shield, the archer’s curved bow or a goblin’s red hood. Frame the cart, the threatened wheel and the next approach together. On a phone, move orders beneath the field and let the player select a marked threat through the tray.

## Who does what

The cart follows the road. The escorts move, select targets and use their basic attacks on their own. A company order directs one coordinated response. The hero has a separate signature action. Put the destination, the cart's three hearts and pause above the field. Ordinary enemies need a readable attack warning. Only a boss needs a persistent health bar.

### The action panel

Show three illustrated company orders. At a threat, highlight the escort's intended response. A short rim fills on that tile while the matching shield, arrow or rope mark appears at the point of action. At the end of the warning, the escort carries out the order automatically. Selecting another available tile previews its target on the field. The large button beneath issues the selected order immediately. An early order consumes the same opportunity as the automatic one. If a target disappears before commitment, return to the automatic response.

| Order | When it can help | What the player sees |
| --- | --- | --- |
| Brace | A damaging strike is aimed at the wheel and the guard is in reach. | The guard plants a shield at that wheel. One blow hits the shield and the cart keeps all its hearts. |
| Volley | A raider is exposed within bowshot. | The archer and available escorts focus the marked raider. An interrupted windup disappears. |
| Cut free | A hook or web has attached to the axle. | The nearest available escort cuts the line. The cart rolls again. Until a line attaches, the rope tile is dim. |

After a response, that escort briefly recovers. If nobody can answer a warning in time, show an open shield mark beside the threatened wheel. This is the moment to use the hero. A tap on **Intercept**, **Rally** or **Snare** pauses the fight and marks valid attackers or ground positions. Confirm to resolve and resume. Cancel returns to the same instant. For the first playtest, give the hero one use per crossing. Refresh it at the next encounter.

## First crossing, about 35 seconds

| Beat | On the field | In the panel |
| --- | --- | --- |
| Enter the water, 0–6 s | The cart rolls right. The guard takes the front wheel and the archer hangs back. Wheel tracks lead to the opposite bank. | Three full hearts. The destination is the far bank. |
| First rush, 6–13 s | A lone Ford Raider raises his axe. A chevron points to the wheel and the guard steps across. | Brace lights. A player can watch the first block happen by itself. |
| Second approach, 13–25 s | After the first strike resolves, a Bank Slinger winds up. Its landing mark warns the player while the guard recovers. | Volley highlights if the slinger is exposed. The Knight can intercept instead and preserve the archer's action. |
| Clear the bank, 25–35 s | The cart climbs out. Surviving raiders fall behind. Remaining hearts carry forward. | The tray folds away and route travel resumes. |

An unblocked damaging strike cracks one heart and briefly marks the wheel that was hit. The cart reaching the exit with at least one heart wins. Losing the last heart stops the crossing and opens the rescue return to the hamlet. The first crossing should usually succeed on automatic orders. For playtesting, watch whether a new player can explain one blocked hit and recognize where the next one will land.

## How later encounters vary

On a goblin road, a food thief can draw the guard away while a spearman blocks the lane. Letting the thief escape can cost a meal and save the cart a heart. A spider at a wooded crossing makes Cut free valuable. At the watchtower the Reeve's raised pennant previews a whole flank. If the miller owes the company a favor, a one-use sluice action appears above the orders and washes out that approach. The bridge route supplies a barricade in the same slot.

## Screen layout and controls

On PC, give roughly one quarter of the width to the order panel on the left. Keep the hero portrait, signature action and order controls there throughout the encounter. The rest of the screen shows the cart, the next threat and the exit. On a portrait phone, keep the wheel and incoming attack in the same camera frame and put those controls in a bottom thumb tray. Use at least 48 CSS pixels per touch target. When aiming on a phone, offer the marked target in the tray as well as on the field.

Give each warning its own silhouette and direction. Color reinforces the mark. With reduced motion, replace camera nudges, pulses and screen shake with a fixed target outline and a filling rim. Pausing freezes movement, impact timing and order recovery together.
