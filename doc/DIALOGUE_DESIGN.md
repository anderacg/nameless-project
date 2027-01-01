# Dialogue: talking with people: design

Status: **phase 1 built** (2026-10-28): `story/conversation.js` (`Conversation`, `Speaker`: `LordSpeaker`, `FolkSpeaker`, `GuardSpeaker`, `WorkerSpeaker`; `TalkMemory`, saved as `talk`), `data/dialogue.js` (`DIALOGUE` greetings, `TALK_PIC` portraits), the window's styles (style.css 8e). A lord, a townsperson, a guard and a worker now talk in one window: face, name and standing, what was said this visit (quoted), replies numbered 1–9 (keys answer), their own blocks, the bottom bar; their content as before, plus a greeting by memory (first meeting, again). Tests: conversation, lorddialogue, news. **Phase 2 built** (2026-10-28): each lord has a temper (`TEMPERS`, drawn once from the stream `talk` at your first meeting, kept on the lord), which picks his greeting and makes the checks easier or harder; named on his card once your Insight is sharp (2) or another lord told you (asking about other lords tells their manner too). Three checks (`DIALOGUE.checks`), once a day each, the odds read by Insight and the outcome on the button: **praise his deeds** (relation +4 / −3), **ask a favour** (his soldiers lent though he is no friend yet; a failure costs relation), **threaten him** (only with the stronger army: 60 gold from his realm's treasury, relation −8; failing, relation −12 and honour −5). Failing a check is a slight he remembers for a week; a threat, won or lost, for a month: he greets you with it. Outcome gained a `rel` handler. **Phase 3 built** (2026-10-28): companions (`CompanionSpeaker`; their words in `DIALOGUE.comps`). From the Army's Role tab (approval now in words, the number in its tip), **Talk with** a companion: a greeting by approval, their story, what they think (of the last deed they cared about, kept by `mood` as `c.deed`; else by approval), and, at approval 3 or more, their **wish**, once: Brann's old score (clear a hideout near Karn Hold), Elske's bread for the hungry (grain and cloth to the poorest holding near), Tavi's far edge of the map (the farthest holding); done, approval +3 and experience (Outcome gained `approve`). Turning angry (approval −3), they warn you before they leave. **Banter**: about once in two or three days on the road, two companions in your band speak (`DIALOGUE.banter`, the stream `talk`). **Phase 4 built** (2026-10-28): your captor speaks (`CaptorSpeaker`: their chief, the lord himself, the realm's captain or the ransom broker; their first words in `DIALOGUE.captor`; what happened told over their words; pay, persuade, serve and your realm as replies; a failed persuasion is your words and theirs), and a story's page step may name who speaks (`page.who`: `{name, pic, sub}`): `ChoicePage` draws their head and frames the text as theirs; the Wounded Traveller's family and Ander speak so on its pages (`Wounded.speaker`). Not done: the opening story's roadkeeper (OPENING_STORY_DESIGN.md is not built yet: its conversation will be written as one when it is), the captive's cage (a place, not a talk). The owner's answers (§10): both hand-written and world-built lines; the existing portraits for now, swappable (`TALK_PIC`); tempers hinted, named once known; companion approval in words; phase 1 for lords, townsfolk, guards and workers.

**Dialogue and choices, improved (2026-11-09; the owner: "Improve the dialogue and choices systems"):**
- **The audience tidied** (`Conversation#answers`, `Speaker#topics`): a lord's first page is his topics (Talk with him: rumours, other lords, his house; Ask him for something: his soldiers, his company; Sway him: his regard, a gift, tribute; Work: his job and the board's), each opening its replies, its bar's Back to the topics (Esc too); a reply that cannot be chosen now is folded into one *Not now* line with its reason, not a greyed button; a check's odds a small chip (`Conversation.odds`: "odds?", "likely" / "a long chance", the number, by Insight). The gift and the friend's loan are replies now (`relReplies`), the job card only under Work. A story's page (road encounters, quest chains, letters, gatherings: `ChoicePage`) takes number keys like a talk (`CHOICE_KEYS`: no more than four keyed). Wording: "an Ashgor Horde army" (`an()`), the toll's refusal ("impostors: …, the lord's own: …").
- **Lords remember** (`LordSpeaker#remarks`, `DIALOGUE.remember`): after his greeting, at most two lines a visit, each said once (`TalkMemory` `said`): one of your line he knew who fell ("You have the look of Aldric Ashby…" for kin; a stranger under their banner), his house's grudge, its mourning, a wedding or a child (names only to a close friend, and then learned), his taking up of the place, your last deed toward him in his own words ("you let me go"; none naming a lord you do not know), the war his realm is in (yours, a foe you share, or his alone), your name on a first meeting. One of your line before you is not you: he greets you as a stranger, your threats and slights forgotten (`TalkMemory.mine`, the generation `gen` that met him).
- **Deeper persuasion** (`DIALOGUE.ways`, `LordSpeaker#aims`, `#attempt`): an aim (win his regard, his soldiers, his company, tribute) opens the ways to put it (praise him, speak of honour, of what he gains, ask as a friend (his liking Warm), lean on him (your army the stronger)); his temper takes to each or not, the one that suits him marked once your Insight is rough or his manner known. The roll: under the odds won, within `DIALOGUE.part` more won in part (each aim's lesser outcome: relation +2, two soldiers, two days, 25 gold), else lost; his answer by temper for each.
- **Encounters as talk** (`ChoicePage#exchange`): each choice made on a story's page is kept on it as a talk's lines: your words (a choice's `words`, else `DIALOGUE.says` by its label, else what you did) and what came of it.
Tests: conversation (topics, Not now, Esc, ways, won in part, remarks, your line, a road page's exchange and keys), lorddialogue, hosts, pronouns.
- **Edge cases** (checked 2026-11-09): asking by a way says what you ask, then how you put it (`ask`; his regard has no ask: the way is the asking); leaning on him costs his liking won or lost (`DIALOGUE.ways.fear.cost`, not for tribute), and he remembers it in his words ("You leaned on me"); the way marked as suiting him is one open to you; an aim with no way open is not tried. What he remembers: kin words only to kin of the one of your line he knew (else you are a stranger under their banner, their pronouns theirs, none known: they); never what you said to him this visit, nor the grudge he named; your name once to each of your line, the war once a month (`DIALOGUE.remember.month`); the last `keep` of what was said remembered. A story page's exchange starts afresh with a new subject or world (an encounter's number is not enough), and once begun tells a result that came of no choice (a fight's end) too. The number keys stay the game's on the map.

**The dialogue box (built 2026-12-04, D1–D4; §11):** talk shown as in an RPG: a box along the bottom, the speaker's painting on its left (none painted: their sprite), their words in its middle, numbered choices on its right, the strip under them; the world in sight above, the camera eased between you and them and lifted clear of the box, a gold ring round them. A presentation only (`ui/dialoguebox.js` `DialogueBox`, the view from `Conversation#view` and `ChoicePage#talk`; tunables `DIALOGUE_BOX`, data/dialogue.js); what is said stays as built, but for a townsperson's two new questions (§11.6). Words typed as spoken (Settings → Interface, Typing dialogue); your choice echoed over their answer, the rest of the talk in the Log; a lord's facts behind **i**. `DIALOGUE_BOX.on` false brings the old window back. Tests: `tests/dialoguebox.js`. The owner's answers: §11.9.

## 1. Today

Talk is scattered, each place with its own page and its own words:

| Who | Where | What it is now |
|---|---|---|
| A lord | `world/realms.js` `lordMeet` | one fixed panel: his facts, Ask for rumours, Ask about other lords, his job, relation, Attack, Leave |
| Townsfolk, a guard | `scene/scene.js` `sceneTalk`, `sceneSay` | one line of gossip in a box, Back |
| A shop's keeper | `sceneTalk` | a greeting line, then the shop |
| A worker | `world/folk.js` `workerMeet` (from `ui/estate.js`) | its own page |
| A captor | `world/captivity.js` `Captivity.open` | its own page of choices |
| A road encounter | `story/encounter.js`, `world/encounters.js` | `Choice`s on a `ChoicePage`, with odds (ENC_STAT) and outcomes |
| A companion | `data/progression.js` `react` | reactions to your deeds, logged; no talk |

There is no conversation: no lines back and forth, no memory of what was said, no personality, no checks of your words except on the road.

## 2. The idea

**One way to talk with anyone**: a conversation window with the speaker's portrait and name, what they say, and your replies as choices. Replies can be plain questions, or checks (persuade, intimidate, flatter, lie) with their odds read by Insight, and they have outcomes (relation, honour, gold, knowledge, a quest). People remember what you said to them, and speak in their own manner.

Keep it short (OPENING_STORY_DESIGN.md: "two or three sentences and clear action labels"): a few lines a time, more as questions, never a wall of lore.

## 3. The pieces (OOP; the story system's parts reused)

| Piece | File | What it owns |
|---|---|---|
| `Conversation` | `story/conversation.js` (new) | one talk with one speaker: the topic now, the lines said this visit (the transcript), the replies offered, going back, leaving; its result lines |
| `Speaker` | `story/speaker.js` (new) | wraps whoever talks (a lord, a companion, a townsperson, a guard, a worker, a captor, an encounter's leader): name, portrait, role, manner (§5), relation, memory key, the topics it has |
| `Topic` | `data/dialogue.js` (new), `defineKind('topic', id, …)` | a subject: who has it (`who`), when (`when`), what the speaker says (`say`, by manner), the replies (`replies`), where they lead (`next`) |
| `Reply` | a `Choice` (`story/choice.js`) | one answer: label, `when`, `need`, `odds` (ENC_STAT, read by Insight), `out` (an `Outcome`), `next` (a topic, or back, or leave) |
| `TalkMemory` | `story/talkmemory.js` (new) | what each person remembers of you: met, topics asked (and the day), favours, slights, promises; read by `when` and by the manner |
| The window | `ui/conversation.js` (new) | the frame rule: header (portrait, name, role, relation tag), the transcript (the last few exchanges), the replies (keys 1–9), bottom bar from `nav()` (Back to the topics on the left, Leave on the right; Esc follows it) |

Topics are plain data in one table, as the game's other tables are; the classes run them. An `Outcome` (`story/outcome.js`) does what a reply does, so a reply can be shown before it is chosen ("+5 relation", "costs 50g"), as road encounters' choices are.

## 4. What you can say

**Common topics** (the speaker's role decides which it has):

| Topic | Who | Replies, outcomes |
|---|---|---|
| Greeting | everyone | by manner and relation; first meeting vs again (memory) |
| News and rumours | lords, townsfolk, innkeepers, prisoners | today's `rumourSay` (once a day each) |
| Other lords | lords | today's `lordTies` (known to you after: KNOWLEDGE) |
| Work | lords, headmen | the job board's or the lord's job (`lordJobHtml`'s, as a reply) |
| Directions | townsfolk, guards | where a holding, a lord or a site is (marked) |
| About them | lords, companions | their story, their realm, their view of you |
| Persuade, flatter, threaten | lords, captors, encounter leaders | a check (ENC_STAT, Insight reads the odds); outcomes by manner (§5) |
| Leave | everyone | closes; some people remember a rude goodbye |

**Checks** use what exists: Charisma, Persuasion, renown, honour, relation, your army's power for threats, Silver Tongue. A failed check costs something (relation, a harsher price, a chance closed for the day), never nothing, so it is a real choice.

## 5. Manner: people speak as they are

Each lord gets a **temper** (seeded once from the story stream, `rngOf('lords')`: no `Math.random` in content), each townsperson and guard a manner by their holding's culture and their role:

| Temper | Speaks | Moved by | Put off by |
|---|---|---|---|
| Proud | formal, short | your renown, rank | flattery, threats |
| Honourable | plain, fair | your honour, oaths kept | lies, a broken promise |
| Greedy | warm to gold | gifts, a share | asking favours for free |
| Cunning | asks back | information, a trade | being read too easily (Insight) |
| Kind | gentle | appeals to mercy | cruelty you are known for |

The temper picks the line's variant (`say: {proud: …, kind: …}`, a plain default for the rest) and which check is easier. Shown on his card once you know him (Insight, or asked about by another lord).

## 6. Memory

`TalkMemory` keeps, per person (a lord by id, a companion by id, a holding's townsfolk as one):

- met (the day), last talked (the day);
- topics asked today (no second rumour the same day: memory, not a flag in each topic);
- deeds remembered: a favour done, a slight, a promise made and whether it was kept;
- lines it changes: "We meet again", "You still owe me", "You lied to me once".

Saved with the world (`Saves.add({key: 'talk', defaults: …})`); forgotten slowly (a slight fades over weeks).

## 7. Where it goes

| Today | With conversations |
|---|---|
| `lordMeet` panel | a conversation with the lord: greeting, News, Other lords, Work, About him, Persuade…, Attack, Leave (his facts on the header card) |
| `sceneSay` gossip | a short conversation: greeting, News, Directions, Leave |
| A shop's greeting | the greeting as one line, then the shop as today |
| A worker's page | a conversation with the worker, Recruit as a reply |
| Captor's page | later (phase 4): the captor speaks; ransom, persuade, serve as replies |
| Road encounters | stay `ChoicePage`s (they are events, not talks); an encounter's leader may open a conversation (talk your way through) |
| Companions | phase 3: talk at camp or on the road |

## 8. Companions (phase 3)

- Talk to a companion from the Army page or at camp: their story, what they think of your deeds (`react`), their wish (each has one: a place, a person, a cause).
- **Approval**: their `react` grows into an approval number; high, they open up (a personal quest); low, they warn you, then leave.
- **Banter**: now and then on the road two companions speak (a line each, in the log or a small bubble), by who they are and what you did lately.

## 9. Phases

| Phase | What | Effort |
|---|---|---|
| 1 | The core: `Conversation`, `Speaker`, `Topic` registry, `TalkMemory` (saved), the window (desktop and phone); lords' and townsfolk's talk moved into it, same content (no new words yet) | M |
| 2 | Lords' tempers; checks with outcomes (persuade, flatter, threaten), failures that cost; the memory's lines | M |
| 3 | Companions: talk, approval, a wish each, banter | M–L |
| 4 | Story and captors as conversations: the opening's roadkeeper, a quest chain's page step as a talk, the captor's page | M |
| Later | culture voices for townsfolk, barks on the map, a lord's offer to buy you from captors, voiced pages for the main quest | — |

**Tests:** `conversation` (topics, replies, back and leave, the frame rule, keys, phone width), `talkmemory` (once a day, remembered across a save), `lordtalk` (the old panel's actions all reachable, same results), and in phase 2 a check's odds and costs. **Fingerprints:** none should move (talk changes no simulation) unless a reply's outcome is chosen.

## 10. For the owner to decide

1. **How much is written:** hand-written topics only (richer, slower to grow), or hand-written plus procedural lines built from the world (news, a lord's war, a holding's shortage: more to say, plainer)? *Suggested: both; hand-written for people's character, procedural for news.*
2. **Portraits:** the existing pixel portraits (`portrait`, `personPic`) in the header, or bigger busts? *Suggested: the existing ones, larger.*
3. **Tempers shown:** told plainly once known, or only hinted in how they speak? *Suggested: hinted, named once your Insight or another lord tells you.*
4. **Companion approval:** a number you see, or only words ("Brann trusts you")? *Suggested: words, with the number in the tooltip.*
5. **Phase 1 scope:** lords and townsfolk only, or workers too?

Named faces (2026-10-30): TALK_PIC.lord resolves the speaker record through lordPic, keeping identity by name across allegiance and captivity. The four companions and twenty founding lords use detailed individual art, with compact WebP copies for the game; extra generated lords retain stable varied sprite portraits. The same resolution serves the journal and prison cards. Tests: portraits and conversation.

## 11. The dialogue box (designed 2026-12-04, built the same day)

The owner (2026-12-04): "Research and design the new dialogue system when you interact with lords, npc such as town folk etc. i want it to be like rpg game where the dialogue is show in below box with selectable choice alongside at its right".

Captors too (2027-01-01, the owner: "the text choices should use the same dialogue system"): whoever takes you, the guard of your cage and whoever lets you go speak in it (`CaptorSpeaker`, `GaolerSpeaker`, `FreedSpeaker`; CAPTIVITY_DESIGN.md, "Lived in real time").

What is said stays as built (§1–§10: speakers, topics, checks, memory). This is how it is shown: a box along the bottom of the screen, the speaker on its left, your choices on its right, the world still in sight above.

![The box on a phone (844×390): a lord's topics, a way to sway him with odds, a townsperson, the lord's facts card](concepts/dialogue-box-phone-2026-12-04.png)

![The box on a desktop (1440×810)](concepts/dialogue-box-desktop-2026-12-04.png)

The mock-up is static HTML over a real map shot and the painted portraits; no game code yet.

### 11.1 What is wrong today

Measured on a phone (844×390), 2026-12-04:
- **A lord fills the screen.** His facts (level, renown, skills, "power 169 vs your 32") and the lines said come first. Only 2 of his 5 topics show before the bar; the rest need a scroll.
- **Small faces.** The header's portrait is a 48 px sprite, though 121 painted busts are in the game (`art/portrait/game`, 256 px).
- **A townsperson's one line is a whole window.** It covers the street they stand in.
- **No sense of a talk.** Lines are a list, not spoken: no pacing, no turn-taking, the place hidden behind the window.

### 11.2 The box

**Phone (844×390):**
- **Size:** 184 px tall, 10 px from the edges; the top 200 px of the screen stays the world.
- **Three columns:**
  - **Bust** (150 px): the speaker's painted portrait, standing 34 px above the box's top edge. Under it, a tag for how they stand with you (Warm, Stranger, Hostile), in its colour.
  - **Speech** (the rest):
    - a name plate: the name in the display face, then what they are ("Lord of the Vale Crown · 12 soldiers"; "farmer of Ashby · townsfolk");
    - an **i** button (a lord, a captor): his facts card, over the world above the box (realm, holding, army and power against yours, level, renown, skills, manner once known, regard);
    - their words in 15.5 px. Your own last choice shows above them, small, in your colour ("You  Win his regard.").
  - **Choices** (318 px): numbered rows of 30 px, 4 in sight, more by scrolling.
    - A topic row ends in ›.
    - A check's row carries its odds chip (likely, 62%, a long chance), coloured.
    - A cost shows after the label ("A gift 50 gold").
    - *Not now* stays one dashed row at the end, with its reason.
    - The first row is lit; arrows or the wheel move the light, Enter or Space picks it.
- **The strip** (34 px, under speech and choices): Back on the left (on a topic's page; Esc), Log, a one-line hint, the way out on the right (Leave; Esc when there is no Back).

**Desktop:** the same box, 250 px tall and no wider than 1100 px, centred; a 220 px bust and larger type.

**Buttons scale with the box (built 2026-12-04; the owner: "Make sure the button scale with box"):** every choice row is as wide as the choices' column, a label too long for it ends in …; a row's height and type follow the box's height (`--row` a fifth of it, 30–46 px; `--bfs` 12–17 px), the strip's buttons too, over the panels' own button sizes (game-panels.css). A phone's rows 34 px, a desktop's 46.

**Frame rule:** the box keeps its parts: the plate is the header, the rows are the content (only choices), the strip is the bottom bar from `nav()` (Back left, way out right; Esc follows it). It is a dock at the bottom, not a centred window: the adaptation this section asks the owner to approve (§11.9).

### 11.3 How a talk goes

- **Words appear as spoken.** A typewriter at about 60 characters a second (`DIALOGUE_BOX.cps`); a tap on the speech, Space or Enter shows the rest at once. The choices are there from the start, so a player who reads fast answers at once.
- **Pages, not scroll.** Words longer than the speech column split at a sentence into pages (▼ and "1/2" in the corner); a tap goes on. The greeting and his remarks (`LordSpeaker#remarks`) are pages of one turn.
- **Turn-taking.** Your choice shows as your line ("You  Ask about other lords."; a choice's `words` when it has them), then theirs. The box shows the last exchange only; the **Log** button opens the whole talk (`TalkMemory`'s lines this visit, kept as today: `TALK.lines`).
- **Topics** (`Speaker#topics`) work as today: a topic's row opens its replies in the same column, the strip gains Back.
- **Checks:** the odds chip as today (`Conversation.odds`, by Insight). The die (`ui/dice.js` `Dice`) rolls over the world above the box, not over it; the answer comes as his words.
- **Keys** as today: 1–9 answer (`Conversation.key`), Esc follows the strip.
- **The world waits:** the clock stops while the box is open; the box counts as an open window for everything that asks.

### 11.4 Around the box

- **The speaker is marked on the map:** a gold ring round their army or figure (in the streets, the person). On the phone the camera eases so they stand in the strip of world above the box.
- **The map's controls step back:** the bottom buttons and Nearby hide while the box is open (they would sit under it); the party card stays.
- **A light dim** at the bottom of the world (the mock-up's gradient), so the box reads as in front.

### 11.5 Who speaks in it

| Who | Today | In the box |
|---|---|---|
| A lord | `lordMeet` → `Conversation` (`LordSpeaker`) | all of it; his facts behind **i** |
| Townsfolk, a guard | `sceneTalk` → `FolkSpeaker`, `GuardSpeaker`: one line | the box over the street; their few replies (§11.6) |
| A worker | `WorkerSpeaker`, in the estate's rail | the box over the estate (its rail stays for the estate's own pages) |
| A captor | `CaptorSpeaker` | the box; pay, persuade, serve as rows |
| A companion | `CompanionSpeaker` (Army → Role → Talk with) | the box over the camp or map |
| A story page with a speaker | `ChoicePage` with `page.who` | the box: the page's text as their words, its choices as rows |
| A story page with no speaker | `ChoicePage` | stays a window (it is a narrator, not a person) |
| A shop's keeper | a greeting line, then the shop | built (2026-12-04): the shop first, the keeper over it with Talk; in the box their wares a row back to the shop |

### 11.5.1 Everyone on the map talks, or calls out (built 2026-12-04)

The owner, 2026-12-04: "all living like town folks should interact the same as NPC, bring dialogue system. If some busy and not bring the dialogue, just add a text callout above their head like they saying and ensure player cannot spam clicking with them".

A word over someone's head is `ui/speech.js` (`Speech`; numbers `SPEECH`, data/dialogue.js):
- a pale bubble over their head, in Arial, its line broken into rows;
- shown for a time that grows with the line's length, then faded;
- while it shows, and a second after, a click on them does nothing.

The owner, 2026-12-05: "you cannot interact with person if you are far away, same as when you click at townfolks and it popup the message above"; "the box callout above town folks will happen only when that person dont have much things to interact such as townfolks that has no quests or information, just a bland props in the world". So:
- a click on anyone far walks you up to them first (`world.js` `approach`, the chase); nothing is said from afar. A townsperson by their holding's middle does not open its window after (`G.lastTown`);
- a townsperson talks only when they have something for you today (`TownDweller#knows`, by a hash of them and the day): the holding's jobs (a quarter of folk, while it has some: `TOWNFOLK.knows.work`) or news (`knows.news`, three in ten). Their talk asks only what they know. Everyone else, and the busy, call out instead.

| Who, on the map | Near, free, with something for you | Busy, or nothing for you |
|---|---|---|
| A townsperson (`TownDweller`) | a talk (`FolkSpeaker`): news, and work if they know of it | a word over the head. Busy: at work at their post (a smith at the anvil), a child at play, or hurrying home |
| Hunters (`HunterBand`) | a talk (`HunterSpeaker`): what they are about, **Any game about?** (the nearest wild herd and which way), news and work | stalking: they hush you |
| Refugees | a talk (`PieceSpeaker`, role `refugee`): their plea; feed, settle, volunteers and rob as its replies | (none) |
| A caravan | a talk with its master (role `merchant`): the news of its road; its trade and your deeds under it, the same talk after each deed | (none) |
| A camp's person (`CampDweller`) | a talk (role `camper`): what they do as you come up; their place in the camp's page is their reply (`cf-go`) | at a chore: a word over the head |

Estate workers, lords, patrols, the streets' people and the keepers already talked in the box.

A talk open on the map pauses the world until you leave it, as a lord's does (`Conversation.pauses`, main.js `stepSimulation`; the owner, 2026-12-05: "Talking to anyone will pause the game (like lord interaction)"). A word over a head does not.

### 11.6 Townsfolk get a little more to say

A townsperson today says one line of gossip (`sceneGossip`). In the box they answer a few rows, from what the game already knows:
- **What news?**: today's gossip (`sceneGossip`), one a visit;
- **Ask about work**: browse local jobs, read the terms, and accept directly. Once one is picked, the rows are Accept and **What other jobs are there?** (back to the list), not the list again (the owner, 2026-12-05: "If selected quest, then the choice still have quest to select"). The dialogue and notice board share the same offers. Accepted jobs follow the usual journal and turn-in rules. Nearby outdoor residents offer this conversation too;
- **Where is …?**: the market, the tavern, the lord's hall (the scene's own buildings): the place marked on the street;
- a row for what you know that they would care about (a burnt bridge, a beast abroad), when there is one;
- **Goodbye** is the strip's Leave.

Their words by trade and culture later (§9 "Later").

### 11.7 Classes

- **`DialogueBox`** (new, `ui/dialoguebox.js`): the presentation. It owns the dock's element, the typewriter and pages, the lit row, the log's page, the ring on the map, and hiding the map's controls. `show(view)`, `say(lines)`, `close()`. No game rules.
- **`Conversation`** keeps the content and gives the box a **view**:
  ```
  {speaker:{pic,name,sub,tag,facts}, said:[{who,text}], rows:[{key,label,note,odds,cost,act,arg,topic}], not:[{label,why}], back, close}
  ```
  `Conversation#show` sends the view to `DialogueBox.show` where today it builds HTML for `showPanel`; `#html` stays for the estate's rail and the tests until each place moves.
- **`ChoicePage`** gives the same view when its page has `who`.
- **Tunables** in one table, `DIALOGUE_BOX` (`data/dialogue.js`): `{on:true, cps:60, phone:{h:184,pic:150,col:318}, desk:{h:250,pic:220,col:400,max:1100}, rows:4, dim:.55}`. `on:false` gives today's window.
- **Styles:** a new `style.css` section, "Dialogue box".
- **Selectors kept** for the tests: `.talk-line`, `.talk-replies [data-key]`.

### 11.8 Phases

| Phase | What | Effort |
|---|---|---|
| D1 | `DialogueBox` and the view; lords, townsfolk, guards, captors and companions in it, the same content; the bust, plate, rows, strip, keys, Esc, **i** facts card | M |
| D2 | Typewriter, pages, your line shown, the Log | S |
| D3 | Story pages with a speaker, shop greetings, workers; townsfolk's rows (§11.6) | M |
| D4 | The ring and camera on the speaker, the map's controls hidden, the dim; the die above the box | S–M |

**Tests:** a new `dialoguebox` suite:
- at 844×390 and at desktop size the box fits, nothing overflows, the rows sit right of the speech, 4 rows in sight;
- the keys (1–9, arrows, Enter), Esc and Back follow the strip;
- the typewriter finishes on a tap and pages go on;
- the frame strip's Back on the left and way out on the right;
- `DIALOGUE_BOX.on=false` gives today's window.

`conversation`, `lorddialogue`, `captivity`, `hosts` and `pronouns` keep passing, their selectors kept. **Fingerprints:** none move (presentation only; the townsfolk's rows draw on the `talk` stream, which no fingerprint reads).

### 11.9 For the owner to decide

**Answered (the owner, 2026-12-04):** "1. Portraits (if no portrait use sprite) 2. On with toggle 3. Ok 4. Ok 5. Ok 6. Ok 7. Ok". So: the painting in the box (`TALK_ART`; with none, the sprite of `TALK_PIC`); typing on at 60 a second, a setting to turn it off; your line echoed; the facts behind **i**, larger on a wide desktop; the dock; Not now one dashed row; the map's controls hidden while the box is up.

**Keepers and the box everywhere (built 2026-12-04; the owner: "Make sure the dialogue is apply every where, like people in building as well"; asked, "Shop first, Talk button"):** §11.5's shop row as built: each place of a holding (`ui/town.js` `PLACES`) with a keeper (`KEEPERS`, data/dialogue.js) shows them over its page (`keeperHead`: face, name, today's greeting, Talk); Talk opens `KeeperSpeaker` (a `FolkSpeaker`: news and work) in the box, its first reply their wares (back to the page), then their question (`KeeperSpeaker.TELL`). The street scene's keepers open their place with the box over it. `PieceSpeaker` gives a one-page speaker the box: the priest, a watch's captain (world/patrols.js), a lord's offer and a marshal's call (world/hosts.js). A worker opened from an estate's window speaks in the box, Back to its people (no longer its rail). Still windows: pages with no one speaking (a site, a narrator's story page), and the story pages with someone speaking that have a body of their own. Tests: `tests/keepers.js`; `scenes`, `patrols`, `estateui` updated.

**As built:** the box is the panel itself (`.panel.talkbox`, style.css 8g; its parts placed by a grid over the conversation's own markup, so every test's selector still finds them); sized by the game screen (container units), stacked on a narrow one. Typing marks the unsaid letters with a CSS highlight, so the text itself is whole from the start. A tap on the text shows it all, then turns to the next part (▼ i/n). The Log keeps the talk's earlier lines in the box, hidden until opened. A story page with someone speaking (`page.who`) and no body of its own opens in the box too, its choices numbered on the right.

1. **The bust:** in the box's left as drawn, or a larger half-figure standing above the box (more of the world covered)? *Suggested: in the box.*
2. **Typewriter:** on at 60 characters a second, faster, or off (a setting)? *Suggested: on, with a setting to turn it off.*
3. **Your line shown** above theirs ("You  Win his regard."): yes or no? *Suggested: yes, one line.*
4. **A lord's facts:** behind **i** as drawn, or always in sight on desktop? *Suggested: behind **i** on the phone, in sight on a wide desktop.*
5. **The frame rule:** a dock at the bottom with its strip as the bar, instead of a centred window? *Suggested: yes, for talk only.*
6. ***Not now*:** one dashed row with the reason, as today? *Suggested: yes.*
7. **The map's controls** hidden while talking? *Suggested: yes.*
