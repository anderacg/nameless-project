# The questbook: hand-written quests in one place: design

Status: **phases 1 and 2 built** (2026-10-28).

- **Phase 1:** `js/data/questbook/` (`book.js`: `QUESTBOOK`, `QUEST_CHECKS`, `QUESTBOOK_OFFER`; `samples.js`: the first entries); `js/story/questbook.js` (`Questbook`, `BookBandQuest`, `BookBeastQuest`): each entry compiled into a quest chain kind at load, so several steps, choices and branches work; once and cool. Givers: board, tavern, lord, road. Goals: visit, deliver, clear, beat, hunt, escort; paying is an option's `gold`. Conditions: level, renown, honor, rel, realm, war, kind, culture, day, has, done, comp, gold, and `not`. Console: `book`, `book <id> [step]`.
- **Phase 2:** a deadline for the whole entry (`fail: {days, say, out}`: its days left on its note in your Quests; the day passed, what it waits on is dropped and it fails, `Questbook.expire`, the quest chain ended `expired`); a step's own stage name (`stage`); two more goals: **rescue** (`held`: lair, the nearest hideout, the default; band, a band set near that carries the captive; holding, the prison of the nearest holding of another realm, ransomed at its Prison: story/steps.js `HeldQuest`) and **kill** (`lord`: a name, or 'enemy': the nearest free lord of a realm at war with the giver's realm; `BookLordQuest`, done when you beat him); two more givers: **temple** (the priest in a holding's Temple, in its town window: ui/town.js `Temple`; in the streets till 2026-12-19) and **comp** (a companion's talk, `giver.comp`, its line `giver.ask`: story/conversation.js `CompanionSpeaker`), with the condition `approve` and the outcome `approve` as a plain number (that companion's). Three more samples: the taken pilgrim (temple: a rescue), Elske's fever-house (Elske: a heal check, a visit, her approval), the enemy's champion (lord: an enemy lord to beat within 30 days).
- **Tests:** questbook (every entry linked, walked through every branch with each check won and lost, saved and loaded at each step; the givers' offers; once and cool; the deadline; a lord beaten; a rescue freed; the console).
- **Phase 3 (the owner's: one way to write any story, §10):** built (2026-10-28). The step forms moved into the story system itself (`story/forms.js` `Stories`, `defineStory`); the questbook keeps only its entries and who offers them; the Wounded Traveller is a `defineStory` too.
- **Left:** more entries.

The owner's answers in §9; phases in §8.

## 1. Today

Quests are classes, each kind next to the system it belongs to: the jobs in `world/quests.js` (`JobQuest`: bounty, beast, clear, supply, hunt, courier, troops, lordkill, raid), the story steps in `story/steps.js` (`StepQuest`: visit, deliver, lair, held), the escort in `world/escort.js`, the stash in `world/captivity.js`; a story of several steps is a `QuestChain` (`story/questchain.js`, its data in `data/jobchains.js`). A new hand-written quest today means a new class or a new chain.

## 2. The idea

Keep the **mechanics** where they are; put hand-written **content** in data. A quest is an entry (who offers it, when, its steps, its checks, its rewards, its words); one runner plays any entry with the step kinds that already exist. Adding a quest is adding an entry; adding a new kind of giver, goal or check is one `define…` call, never an edit to the runner.

## 3. Where it lives (recommended)

| File | What |
|---|---|
| `js/data/questbook/book.js` | `QUESTBOOK = {}`, first of the folder |
| `js/data/questbook/<theme>.js` | entries, one file per theme or region (`vale.js`, `karn.js`, `roads.js`, `taverns.js`…): `Object.assign(QUESTBOOK, {...})`. A new file is one `<script>` tag in `Ashmark.html` and `wiki.html` after `book.js` (tests/structure.js checks both) |
| `js/story/questbook.js` | the runner: `Questbook` (offers, starts, plays an entry), `BookQuest`, and the registries below |
| `tests/questbook.js` | one generic test that walks every entry through every branch |

Why a folder: entries stay plain data (the house rule: tables are data), files stay short and themed, and two people (or agents) can add quests without touching the same file. Each entry's id is global and unique (the test checks it).

## 4. An entry

```js
Object.assign(QUESTBOOK,{
  millers_debt:{
    title:'The miller’s debt', cat:'side',
    giver:{by:'tavern', at:{kind:['village','town']}},          // who offers it, and where (a giver kind: §5)
    when:{level:2, notAt:{war:true}},                            // who may be offered it (conditions: §5)
    once:true,                                                   // once a game (else again after cool days)
    text:'The miller of {town} owes the Red Vipers. Pay it, or end them.',
    steps:{
      start:{goal:'visit', to:{town:'{town}', lot:'house'}, say:'He shows you their mark, cut into his door.', next:'what'},
      what:{choose:[                                             // a page of choices
        {label:'Pay his debt', goal:'pay', gold:80, next:'paid'},
        {label:'Talk them out of it', check:{stat:'talk', base:.3}, win:'talked', lose:'fight'},   // a check (§6)
        {label:'Hunt the band', next:'fight'}]},
      fight:{goal:'beat', band:{name:'Red Vipers', near:'{town}'}, next:'won'},
      talked:{end:{reward:{rep:4, honor:2}, say:'They let the debt go, for now.'}},
      paid:{end:{reward:{rep:3}}},
      won:{end:{reward:{gold:60, rep:6, xp:80}, say:'The Vipers will trouble no one again.'}}},
    fail:{days:20, say:'The Vipers burned his mill.', out:{rep:-2}}
  }
});
```

- **steps** are named; each is a **goal** (a step kind does it), a **choose** (a page of choices), or an **end** (its reward, an `Outcome`: gold, rep, honor, xp, items, relation, approval, a quest chain to start…).
- **{town}, {lord}, {band}…** are filled from where it was offered (its context).
- One step: it is a single quest of that kind in your Quests. Several: a `QuestChain` made from the entry, its steps the step quests in turn, its pages `ChoicePage`s; the Quests window shows it as one quest with its stages.

## 5. Dynamic: three registries (the owner: "so that I can add others")

Every part an entry names is looked up in a registry (`Kinds`, story/kinds.js, as every kind is), so adding one is one call in any file:

| Registry | Call | What it says | Built in phase 1 |
|---|---|---|---|
| **Givers** | `defineGiver(id, {offers(t), card(entry, t), place})` | where the offer shows (a card in a place, a page on the road, a lord's talk), and where it may stand | `board` (the notice board), `tavern` (a card in the Tavern), `lord` (a reply in his conversation), `road` (a road encounter's page) |
| **Goals** | `defineGoal(id, {start(step, ctx), words(step)})` | what a step asks and which existing step kind does it | `visit`, `deliver`, `clear`, `rescue`, `escort`, `beat` (a band), `kill` (a lord), `hunt`, `pay`, `bring` (items) |
| **Conditions** | `defineCond(id, (v, ctx) => bool)` | the `when` of an entry, a step or a choice | `level`, `renown`, `honor`, `rel`, `realm` (yours), `war`, `kind` (the holding's), `culture`, `day`, `has` (an item), `done` (another entry finished), `comp` (a companion in your band) |

A future giver (a temple, a companion's wish, a letter) or goal (win the tournament, survive a siege) is one `define…` with its code; every entry may then use it.

## 6. Checks (the owner: yes)

A choice with `check:` rolls by the stats that help, the same way the road's encounters do (`ENC_STAT` in data/encounters.js, `Choice.odds`: its chance, its roll, Insight reading the odds on the button):

- `check:{stat:'talk'}` names an entry of a new table, `QUEST_CHECKS` (data/questbook/book.js), shaped as ENC_STAT's (`{base, parts:[[stat, per point]], cap}`): `talk` (Persuasion, Charisma), `threaten` (Charisma, your renown, your army's power), `sneak` (Agility, Scouting), `heal` (Medicine), `track` (Scouting, Survival), `lift` (Strength, Athletics), `lore` (Intelligence), `haggle` (Trading).
- An entry may set its own `base` or `cap`, or a whole check inline (`check:{base:.2, parts:[['cha',.05]], cap:.8}`).
- `win` / `lose`: the next step on each; a lost check always costs something (its `lose` step, or `cost:` an outcome).
- Its odds on the button by Insight, as everywhere ("a fair chance", "about 45%").

## 7. Tools and tests

- **Developer console:** `book` lists the entries, `book <id>` offers and takes one where you are, `book <id> <step>` jumps to a step.
- **tests/questbook.js:** every entry's ids unique, every `next` / `win` / `lose` names a step of its own, every giver, goal, condition and check it names registered; every entry walked through each branch (a check forced won and lost, as tests/kinds.js walks the road's encounters), each end reached and paid. A new entry is tested without writing a test.
- **Saves:** a running entry is a quest or a quest chain as today (P.quests, W.story.threads), its entry's id kept; an entry removed from the book later: its running quest closes quietly on load.

## 8. Phases

| Phase | What | Effort |
|---|---|---|
| 1 | The folder and `QUESTBOOK`, the runner, the three registries with the built-in givers, goals and conditions, one-step entries, checks (`QUEST_CHECKS`), the console command, the generic test; two or three sample entries | M |
| 2 | Several steps and choices (the quest chain built from an entry), fail days, once and cool-down, the Quests window's stages | M |
| 3 | The Wounded Traveller rewritten as an entry (its chain retired), more entries | S–M |

## 9. The owner's answers (2026-10-28)

1. **Givers:** dynamic, so others can be added later (registries, §5).
2. **One file or a folder:** easy to extend: a folder of themed files, each adding entries to one table (§3).
3. **Checks:** yes (§6).

## 10. One way to write any story (phase 3, the owner's: "why a new thing when the story and quests can be refactored")

The questbook's forms are not its own: they belong to every story. So:

| Part | Where | What |
|---|---|---|
| The step forms | `story/forms.js` `Stories`, `defineStory(id, spec)` | a story's steps as a **goal**, a **choice** (with checks) or an **end**, beside the quest chain's own steps (`start`, `until`, `how`, `then`, kept as written); any field a function of the quest chain; `remember` on any step; words `{town} {realm} {lord} {you} {to}` and `{key}` for its memory's other fields; outcomes with plain numbers and `once` (a reward the first time in a game, another after) |
| The story's own fields | the same | `fail` (a deadline for the whole of it: `memory.due`; passed, failed, `expired`), `resume` (`{key: step}`: picked up again at that step in a new quest chain, not archived), `speaker` (who speaks on its pages) |
| Goals and conditions | the same | `defineGoal`, `defineCond`: visit, deliver, escort (its `on: {captured, lost}`: carried off by those who beat you, `memory.held`; or by no one), track (go to where a trail starts; there the nearest hideout of its band is found: `memory.site, lair, lx, ly`), clear, beat, hunt, rescue (by default the one the story remembers holds him), kill |
| Its step kinds | `story/steps.js` | `band` (`BandQuest`), `beasts` (`BeastsQuest`), `foe` (`FoeQuest`), with visit, deliver, lair, held |
| Checks | `data/jobchains.js` `QUEST_CHECKS` | the checks a choice may name |
| The questbook | `story/questbook.js`, `data/questbook/` | the entries (each a `defineStory`) and who offers them: givers, offers, once and cool |
| The Wounded Traveller | `story/wounded.js` | a `defineStory`, every step in the forms: its escort an **escort** goal (its ends by `key`: carried off, home on his own, Ander loose), its pages (family, trail, thanks) **choices**, its trail a **track** goal, its clear, back and call goals, its rescue a **rescue** goal (by `key`: freed, or on to his walk home) picked up again by `resume: {freed: 'escort'}`. Only what is not a step stays its own code: the healed traveller's offer on the road, Ander wandering the taverns, the heirloom and Ander joining |

A new story is written once, in one format: plain data for a simple one, with functions and `remember` where it needs them, its pages and goals the same either way.


## 11. Local progression and valid places (built 2026-12-02)

The existing board and story forms now carry a short local progression chain. Existing procedural jobs and older authored entries remain available; this is a progression spine, not a replacement for every mid- or late-game activity.

| Entry | Offered when | Work and consequence |
|---|---|---|
| A place in the valley | An accessible friendly holding has a valid destination | Inspect a real pasture or farm edge: stay there 8 seconds while a timer runs over you (leaving starts it over; it counts once you stand on the mark, not on the way in, and shows real seconds at the speed set: 2026-12-13). Then report to the reeve (else the steward or the captain) in their talk, from the holding's notice board; arriving does not complete it. Without an estate, inspect the holding approach, labelled as such. No combat, goods or deadline; 35 gold, 40 XP, local regard, renown and grain. |
| Keep the valley working | Introduction completed here; level 3 | Clear an existing reachable hideout within 40 tiles, at most 1.2 times company power; or deliver 12 grain and 3 tools. Clearance uses the existing 20-day suppression of new local bandit trouble. Supplies enter town stores and add up to two garrison soldiers within capacity. |
| The shadow over the valley | Regional work completed here; renown 20; an existing living boss home within 100 tiles is reachable | Clear that exact boss home, retaining normal guards, phases and loot. Local trouble is suppressed afterward. No boss nearby means no expedition offer. |

The introductory offer sorts first within the existing two-entry authored offer cap. Accepting these entries tracks their main objective. Deferring leaves them available. Only success records progression; the existing saved quest-chain `once` dictionary stores global and holding-specific success markers, independent of the bounded archive. Old saves default through the existing chain store; no migration is needed. Each new entry succeeds once per game, with later steps tied to the original holding. Its exact-site expedition closes without reward or penalty if its target disappears; ordinary lair jobs retain their existing survivor retargeting.

`world/road.js` owns `EncounterSites` and `EncounterContext`. Player-facing road spawns (`roadSpawnAt`) check conditions and weather at the destination, terrain rules, physical footprints, reachability and every grounded scene piece. Herders and stray flocks require an actual working pasture; miners require a mine; muddy farm carts require a farm as well as their existing mud rule. Missing, building or ruined lots cannot anchor them. Stray sheep stay within the pasture search area. Failed full-scene setup removes its parent and any children and restores the daily count and kind cooldown. Encounter IDs and random draws are not rewound. Source holding and estate are saved as plain provenance. No suitable site means skip, without a fabricated estate.

The low-level `roadSpawn` factory remains for isolated behavior tests; natural selection, story outcomes, quest-chain starters and developer spawning use the validated wrapper. This does not relocate existing saved encounters or change world generation. Placement checks read ground and collision data without forcing terrain painting.

Quest staging uses reachable, clear ground from its actual giver or hideout. New monster contracts respect the destination's regional species, habitat, level and count limits; new bounty strength uses regional tier rather than days survived. Already existing enemies retain their identity and strength. Rewards retain their existing capped scaling.

Checks: `questplacement`, `questprogression`, `questregions`, with existing questbook branches, causes and danger suites. The quiet-board test accounts for the new introductory notice; the goods-purse assertion checks total value after existing goods rounding, without changing reward code.

## Campaign tutorial and ambitions

New campaigns can start **Make a Name** and choose an ambition on the New World page. The Quests journal’s Main tab offers either later. Make a Name tracks the first notice board job or its existing route and records combat, water, camp and recruitment from normal play. The first paid job unlocks a small supply reward. Optional lessons can be completed in any order, and the player can skip the guide from its journal entry.

**Slay the Apex Beast** binds a named dragon to a seeded, reachable wild site. The settlement report leads to a local trail beast that teaches the telegraphed sweep. The dragon adds ranged impacts and a final rage phase, with a fixed level and a recovery window after attacks. A search marker is removed when the quest sees its target. The hunt is independent of the roaming mythic dragon’s life cycle.

**Break the Rival Lords** selects two reachable lords from the generated roster. The scouting report gives their companies fixed endgame levels and different troop mixes. Players can challenge them in the field or defeat them in ordinary battles. A permanent loss or change of allegiance can pass the feud to another reachable claimant. Both named victories are needed, and each counts once.

**Become a Ruler** takes 150 renown, 40 local reputation at a seat of rule, and 25 honor with every surviving realm. Each realm must be at peace with the hero, who must be free of mercenary contracts. The quest prefers a reachable fief the hero already holds. Otherwise it marks a free settlement away from the starting area when one is available. In a world without free settlements, the quest can wait for the hero to establish a fief. Accepting the crown at the secure seat transfers a free settlement to the player's banner and records the title in the Realms journal.

Quest stages, sightings and the rival roster use ordinary quest records. Permanent completion uses quest-chain milestones. The dragon and promoted lords use the normal world saves. The company’s estimated readiness updates as it grows. Each completed ambition is archived and pays a campaign reward. The world remains playable afterward.
