# Ashmark garrison, guard and lord design review

Reviewed [codex at 3e08b986](https://github.com/anderacg/nameless-project/commit/3e08b986c43ab7a0204ca3c37c6927101009305c). **Open review.** The examples below come from code inspection and isolated JavaScript checks with simulated holdings and parties. Full battles, save reloads and phone play remain to be checked in game.

**Recommended order.** Address A–C before the next [character animation batch](WORLD_3D_ROADMAP.md#character-and-combat-batches). A guard who appears twice, rejoins after release or disappears from the wrong post can look like an animation fault. D covers the fine and hostility rules. E and F are optional gameplay proposals.

## Existing rules to preserve

- [Day and night patrols](../prototype/js/world/patrols.js) leave the garrison when dispatched. Only survivors return to its count. A [sortie](../prototype/js/world/defence.js) draws from the same reserve.
- [Guard losses](../prototype/js/world/guardtalk.js) depend on who supplied the guard. Estate guards belong to the estate, visiting lords supply their own men, and household posts are separate from the regular garrison.
- [Nearby guards](../prototype/js/world/watchcall.js) can run in from their posts. [Runners](../prototype/js/world/guardrun.js) can raise the alarm on reaching shelter. A previously beaten ground guard can yield. A player can take, release or kill a surrendered guard.
- The holding saves post vacancies, [wounds](../prototype/js/world/wounds.js) and memories of defeat. A fight can frighten civilians, hurt production and lower prosperity. These consequences also matter after withdrawal.

## Findings and proposed fixes

### A — Garrison strength and identity · Critical

1. **More guards than soldiers.** With two available soldiers, a sample gate assigned two guards and the drill yard independently assigned two trainees. [WallWatch](../prototype/js/world/wallwatch.js#L32), [TownWatch](../prototype/js/world/townwatch.js#L24) and [DrillMan](../prototype/js/world/drillguard.js#L13) each calculate staffing. Allocate posts from one available count per holding. Fill essential gate and watch duties first, then training and rest. Reserve soldiers already fighting once. Patrols and sorties have already been deducted.
2. **Two posts can share one history.** The first [drill slot](../prototype/js/world/drillguard.js#L17) and first [outer tower door](../prototype/js/world/wallwatch.js#L59) can both be `d0`. A vacancy, wound or remembered defeat can affect the wrong guard. Give new drill posts a distinct prefix. For old saves, preserve each ambiguous record once, document the fallback and avoid copying it to both posts. Include the supplying lord in guest identity so a new arrival cannot inherit another lord's wounds.
3. **One death can cost two troops.** [siegeFallen](../prototype/js/world/siege.js#L36) rounds each contingent's share separately. With eight garrison soldiers and eight lord soldiers, one death removes one from each. Use actual losses by contingent where available. For aggregate losses, assign whole shares, then distribute the remainder by largest fraction with stable ties. Respect the surviving defender minimum and never charge more than the eligible force can lose.
4. **A failed assault can create defenders.** [garWorn](../prototype/js/world/realms.js#L285) applies a minimum of two even to a garrison of one. Both lord and [companion assaults](../prototype/js/world/armysiege.js#L64) use it. Cap survivors at the starting count. Keep recruitment separate.

**Check A.** Try empty, one- and two-person garrisons at a shift change and during a sortie. Count only regular garrison posts. Wound the first trainee and check the tower guard after a reload. Split one and three losses across two equal forces, then an uneven force with two lords. Verify the total and each remaining roster after withdrawal and defeat.

### B — Surrender and recovery · Critical

5. **A released guard can rejoin immediately.** [Release](../prototype/js/world/guardtalk.js#L130) marks a runner spared and disarmed. The [nearby fighter list](../prototype/js/world/guardtalk.js#L99) excludes kneeling guards but still selects that runner once standing. Use the same eligibility rule for the initial group and reinforcements. A spared guard should walk home unarmed, stay silent and remain out of combat until recovered and reassigned.

**Check B.** Release a guard, attack another beside him and verify he stays out. Repeat with a wounded guest guard. Confirm one mercy reward, no alarm from the spared runner and no loss from the wrong roster. Taking or killing a surrendered guard should remove him once. Check the saved post state after reload.

### C — Lords defending personal holdings · High

6. **A lord accepts an order he cannot carry out.** When the player rules a realm, [Realm.holds](../prototype/js/world/realms.js#L128) includes the ruler's personal fiefs. [Defend](../prototype/js/world/lordorders.js#L28) accepts the target. [LordParty.shelterWhy](../prototype/js/world/parties.js#L73) compares the owner directly with the lord's faction and rejects entry even with spare beds. Use the realm rule consistently for entry, [remaining inside](../prototype/js/world/brains.js#L40), [siege decisions](../prototype/js/world/realms.js#L254) and [host duty](../prototype/js/world/hosts.js#L167). Keep closed gates, capacity and hostility checks.

**Check C.** Send the same lord to a realm castle and a personal castle while crowned. With room and open gates he should enter, stay and count once in defence. Test a full castle, an active siege, a change of owner and loss of the crown. An unrelated lord should gain no access.

### D — Fines and hostility · High

7. **The quoted fine can expire before payment opens.** With a peaceful faction and no prior fine, attack a guard and kill one on day 1. The [penalties](../prototype/js/data/wallwatch.js#L101) and [faction rules](../prototype/js/data/factions.js#L25) produce a 30 gold fine expiring on day 6 and hostility through day 22. [Guards](../prototype/js/world/guardtalk.js#L86) withhold payment during hostility and [patrols](../prototype/js/world/patrols.js#L114) start a fight. With no early reconciliation, there is no payment window.

**Proposal.** Keep ordinary local fines payable. For a hostile assault, announce the hostility and defer collection until peace, then allow the normal payment window. Paying a town fine should leave a realm war intact. Decide explicitly whether victory over a patrol should still clear its town's debt.

**Check D.** Compare a minor crime, a first assault, repeated attacks and a wartime fight. Verify the amount, expiry, peace transition and payment through both guards and patrols. A blocked payment should never be presented as immediately available.

## Further design proposals

- **E — Settlement readiness.** Separate sight from hearing. A shout may alert a guard behind a shut gate. Confirm a route before pursuit. Escalate from investigation to reinforcement and temporary lockdown when attacks recur. Draw extra guards from A's reserve. Stand down after danger passes. Test a closed gate, an unseen attacker and a sleeping shift.
- **F — Regional response.** Let a reported attack on a lord's household or estate influence that lord's next patrol or relief order. Respect travel time, existing commitments, army strength and recovery. One incident should generate one response. Test two nearby lords, an unreachable holding and a siege already in progress.

## Focused verification

Use the relevant suites in [prototype/tests](../prototype/tests) as starting points. Add the missing edge cases above as each batch is implemented.

| Batch | Suites |
| --- | --- |
| A | `garrison`, `drillground`, `wallwatch`, `townwatch`, `siegelosses` |
| B | `guardyield`, `guardafter`, `guestwatch`, `wounds`, `watchcall` |
| C | `crown`, `lordorders`, `garrison` |
| D | `guardtalk`, `guardhostile`, `patrols` |
| E–F | `watchcall`, `watches`, `sally`, `defence`, `lordorders` |

Keep distant holdings on aggregate counts. Reconcile assignments when staffing or duty changes. Avoid a new per-soldier update across the world.
