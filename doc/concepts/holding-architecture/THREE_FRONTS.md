# Three fronts at Anvilcrag

Can a commander hold a supply route while fighting for two other approaches with a limited roster?

Select a company, then order it to a post. Commit the reserve or keep it back. Switch sides and try to punish the same choice.

This is an isolated playable study. Keep the idea if a split attack makes the garrison move a real reserve and abandoning a junction can cut an advance. Retune if repeat waves create troops, a timer can capture an empty post on its own, or a single route wins regardless of how the other companies move.

## Play the study

Open [Three fronts](three-fronts.html) from the holding architecture folder. It runs locally in a browser with its five neighboring style and script files. Use **Attack** to start with a split deployment or **Defend** to lead the garrison. The simulation starts paused. Pick a company, then tap a destination. A gold outline marks its order. Captain delegates a single company. A manual order takes it back. Set the pace to half speed for a first playthrough.

| Route | Tactical use | Counterplay |
| --- | --- | --- |
| West ladders and foundry | Bypass the gate and threaten the hall from the west. Climbing takes five seconds. | Move reserves through the foundry while the rangers climb. |
| Gatehouse and market | Use archers from camp to support the vanguard. The market connects both flanks. | Exploit the gatehouse cover. Retake the market to sever a single supply route. |
| East breach and barracks | Reach the hall quickly through an existing breach. | Reinforce through the barracks or send troops out through the breach toward camp. |

All three routes join at the great hall. The citadel has a single defended approach. There is no path through the rear cliff or the civilian shelter. The connectors are tactical routes. This map compresses the surface and interior into a single fight.

## Structure materials

Use the header selector on a phone or the swatches below the company controls on desktop. Highland uses cut stone and copper roofs. Frostpeak adds snow caps and slate. Sunstone uses sandstone, flat parapets, and palms. Open with `?style=frost` or `?style=dune` to start in a different climate. Each treatment shares the same roads, ownership markers, troops and objectives.

The static canvas redraws on a material change. The foundry has twin furnaces, the barracks has a shield rack, and the market has striped awnings. The moving canvas carries flags, selection and soldiers. The climate is cosmetic.

## Who holds a post

Four besieging companies field 49 soldiers. Six defending companies field 53. A soldier belongs to one company, a posted guard detail or the casualty list. Moving companies carry those same soldiers. Three infantry can stay behind when their company moves on. Recall transfers the actual survivors at that location. Neither side receives free reinforcements.

Two or more surviving soldiers take an uncontested enemy post. An empty friendly banner retains the route until another force arrives, but contributes no defense. Contested territory stops supply immediately. A different friendly path keeps a flanked force connected. An isolated unit loses morale faster in melee and cannot recover normally. To capture the opposing base, the assailant needs a connected approach. Either side can also win by eliminating all opposing field companies. Posted guards alone cannot command an army.

## Commander decisions

Every two simulated seconds the commander checks local attackers, forces already moving to each landing, and friendly strength. The Guard moves from the hall to reinforce the largest reachable deficit. The Hearthguard protects the citadel and responds to a threatened hall. Bowmen favor adjacent targets. Other defenders look for a weak neighboring post and can sortie into a lightly held camp after ten seconds. A routed company needs a friendly exit and time to rally. Manual orders and captain orders share the same route checks.

## Connection to Ashmark

This is a design test for [Commander step 2](../../COMMANDER_DESIGN.md), separate from the live campaign. Its clock, full visibility, travel in seconds and deterministic company damage are stand-ins. The next implementation should use existing systems.

1. Use the selected companion party in HighCommand. Add Besiege, Defend and a shared rendezvous to ArmyOrders. Keep the existing scout reports, bird delivery time, refusal checks, food and Router travel. A late company joins from its real approach.
2. In a fight, resolve each route from actual gates, ladders, passable breaches, stairs and holding roads. Preserve the main gate width, terrain and siege readiness. Invalidate affected paths when a crossing changes. A marker never opens a wall.
3. Give each participating formation one BattleControl. Assign a captain or take manual control. Convert post orders to stand, advance, cover and withdraw orders. Reuse normal weapon range, line of sight, morale, injuries, command powers and ammunition. Resolve simultaneous battles on one clock.
4. Zooming in hands movement to the hero while captain orders continue. Reserve the hero and up to eight eligible troops for an interior party. Remove their strength from the surface immediately. A separated party can fight its way out. Resolve fleeing guards through the current world escape system. Never regenerate missing soldiers.
5. Keep gate damage separate from territorial control. Record surviving soldier identities and held sites once. Hand surrender, prisoners, conquest and losses back to the existing campaign resolution. Profile the same phone view with all three approaches active before increasing the roster.

## Result

Provisional keep. A gate-only rush exposed the siege camp to a successful sortie. A divided assault with captains could win. Reinforcing the hall before delegating also produced a defensive win. These deterministic scenarios show that choices matter. Human playtesting is still needed for balance and clarity.

Run `node three-fronts.test.cjs` to check both victories, the exposed camp, supply cuts, officer orders, reserve movement, guard transfers and roster conservation.
