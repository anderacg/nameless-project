# Letters: war and peace by courier and bird

The owner, 2026-12-19: "Once you encounter a lord you can send a message to them for declare a war etc. same goes for them. The message can be from courier or pigeon or Messenger birds. … But the message should take time to travel like base on distance."

Then: "Go, write the design doc and build the first step."

Code:
- `js/world/dispatches.js` (`Dispatches`: letters on their way, their arrival, the lords' own letters)
- `js/ui/dispatches.js` (`LettersUI`, the Journal's Letters)

Numbers: `js/data/dispatches.js` (`DISPATCH`). Tests: `tests/dispatches.js`.

In code a letter of state is a *dispatch*. The name `Letter` is taken by the sealed letter a road messenger carries (`world/letters.js`), which is something else: an item in your bag.

Status (2026-12-19): step 1 (§1–§8) built. §9 is for later.

## 1. What was there before

- **War and peace between the realms** (`Realm#dayWith`) are rolled each day and start at once.
- **A free company** (you serve no realm) is at war with a realm only while that realm is *hostile* to you (`P.hostile`, a `Timed` map, days per realm). You make it hostile by attacking its holding, lord, caravan or patrol. That costs honour and starts at once (siege 20 honour and 60 days; a lord 15 and 20 days; a caravan or patrol 10 and 20).
- **A ruler** (`Crown.rules`) declares war, offers peace and makes alliances from the Journal's Crown (`Crown.declare`, `offerPeace`, `ally`). Each took effect at once.
- **News already travels:** word of your realm's affairs comes by rider, a day for every `WORLD_LOG.tiles` tiles (`world/worldlog.js`).

Step 1 makes war, peace and alliances with *you* travel by letter. Wars between two other realms stay as they were.

## 2. Two ways to send

| | Courier (a rider) | Messenger bird |
|---|---|---|
| Speed | a rider's pace (`WORLD_LOG.tiles` tiles a day), slowed by winding roads (`DISPATCH.courier.road`) | `DISPATCH.bird.pace` times a rider's, in a straight line |
| From | wherever you are | a holding with a loft (tier `DISPATCH.bird.loft` or more: town, fort, castle, city) within `DISPATCH.bird.reach` tiles of you |
| To | the ruler, wherever he is when the rider sets out | the realm's court: its ruler's house seat, else its greatest holding with a loft |
| Cost | `DISPATCH.courier.cost` gold | `DISPATCH.bird.cost` gold |

The time is fixed when the letter is sent (`due`, in `Clock.hours`), at least `minHours`. A letter on its way is saved.

Letters to you:
- They come by bird when you have a loft of your own (a holding of yours, or of the realm you rule). The bird lands at your loft nearest you, and a rider brings the letter on from there.
- Otherwise they come by courier, straight to you.

## 3. What can be said

| Letter | Who may send it | When it arrives |
|---|---|---|
| **Declare war** | a free company, a ruler; a realm to you | at war (see §4) |
| **Offer peace** | a free company or a ruler at war; a realm at war with you | the reader decides; a reply goes back |
| **Propose an alliance** | a ruler at peace; a realm at peace with the realm you rule | the reader decides; a reply goes back |

**Who may write:**
- You write to a realm's ruler. You may write to a realm only once you have met (or heard of) one of its lords: `KNOWLEDGE.lords` holds one of its lords.
- If you serve a realm but do not rule it, its war and peace are your liege's. The Letters page says so and offers nothing.

**One at a time:** between you and a realm, only one letter of a kind can be on its way or waiting for an answer.

## 4. Arrival

**Declaring war:**
- **A free company:** the realm turns hostile for `DISPATCH.war.days` days. You lose `DISPATCH.war.honor` honour with it, far less than a surprise attack costs (§5).
- **A ruler:** the realm you rule and theirs go to war (`Crown.declare`: `CROWN.diplo` honour, more for breaking a truce or an alliance).
- **A realm declaring war on you:** at war the hour its letter reaches you. If you rule, it is `setRel`; if you are a free company, hostility for `DISPATCH.war.days` days.
- A letter that is no longer true when it arrives does nothing; the log says so. Examples: the realm fell, you already went to war, or you took service with it.

**Peace or an alliance:**
- The reader decides when the letter arrives, and the answer rides back. Nothing changes until the answer reaches the one who asked.
- **Peace for a ruler** uses `Crown.peaceOdds`.
- **Peace for a free company:** `DISPATCH.peace.base`, plus your honour with them times `DISPATCH.peace.honor`, plus `DISPATCH.peace.siege` while you besiege one of their holdings, clamped to `DISPATCH.peace.min`–`max`.
- **An alliance** follows `Crown.allyOk`.
- A refusal is a letter too: "The Sylvan Court refuses your offer of peace." If it was peace, you cannot ask again for `CROWN.diplo.wait` days.

**Their offers to you:**
- A peace or alliance offer waits in the Letters page for `DISPATCH.answer` days.
- **Accept** sends your answer by courier or bird. It takes effect when it reaches them, and the log tells you.
- **Refuse**, or letting the offer lapse, sends nothing.

## 5. Declared or by surprise

- The old ways to go to war stay as they were: attacking a holding (the siege's Attack, the town window's Siege camp), a lord, a caravan or a patrol. That is a surprise attack: the realm turns hostile at once, at today's higher cost.
- A declared war costs less honour, but they get the travel time to prepare.
- Once a declaration has arrived, the realm is already hostile. The surprise costs no longer apply (they never applied to a realm already hostile).
- The town window's Siege camp says so: "Declared by letter first, war costs N honour."

## 6. Face to face

When you talk with a lord in person, nothing travels.
- If you are a free company or a ruler, his talk has **Declare war on the <realm>**: the same as a letter that has arrived, at once.
- You may say this to any lord, not only the ruler. He speaks for his realm.
- Peace is still made by letter. A lord at war with you does not stop to talk.

## 7. The realms' own letters (`Dispatches.day`, after the Crown in the day)

Each day, for each standing realm that has no letter of that kind already on its way to you:
- **War on the realm you rule:**
  - Before, the day's roll (`Realm#dayWith`, the same `WAR_RATE`) made war at once. Now it sends a declaration.
  - No new random draw was added.
- **War on a free company:**
  - It can come once your honour with a realm is `DISPATCH.ai.war.honor` or worse and you are not hostile.
  - The chance is `DISPATCH.ai.war.chance` a day.
- **Peace to you:**
  - It can come when the realm has been at war with the realm you rule for `DISPATCH.ai.peace.after` days or more, or is hostile to your free company with more than that many days left.
  - The chance is `DISPATCH.ai.peace.chance` a day.
- **An alliance to the realm you rule:**
  - It can come from a realm at peace with you that shares a foe with you.
  - The chance is `DISPATCH.ai.ally.chance` a day.

The world's fingerprints hold: a draw is made only when one of these can happen, and in a new world none can.

## 8. The Journal's Letters

The page follows the frame rule (the Journal's header and bar; Back on inner pages; Esc follows the bar). It is laid out for a phone held either way.
- **Waiting for your answer:**
  - their offers, each with "answer by day N";
  - Accept by courier or by bird (each with its days and cost, greyed with the reason when you cannot);
  - Refuse.
- **On their way:**
  - your letters, each with the day and hour it should arrive;
  - letters awaiting a reply say "Waiting for their answer".
- **Write:** one row per realm you may write to, with:
  - its ruler and where you stand with it;
  - Declare war, Offer peace, and (ruling) Alliance, each greyed with the reason when not possible.
  - A choice opens its page: what it does and costs, then Send by courier and Send by bird.

The Crown's Declare war, Offer peace and Alliance now open the same pages: a ruler's diplomacy goes by letter too.

## 9. Later

- **Couriers on the map:** couriers as figures on the roads, which you or a realm can catch and rob. They would tie into the sealed letters of `world/letters.js`. Birds lost in a storm (`world/weather.js`).
- **More to say:** tribute (demanded or offered, gold carried by a courier only), a prisoner's ransom, a challenge.
- **Wars between the realms by letter too:** a declaration rides before the armies.
- **A vassal's letters:** asking your liege for war or peace.
