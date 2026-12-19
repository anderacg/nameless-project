# Ambition: rising to rule

The owner, 2026-12-04: "Add ambition, become a ruler where you make everyone respect you and let you become the ruler."

The owner's answers:
- **Path:** both paths (win an existing realm's crown, or proclaim your own).
- **Old ruler:** depends on support.
- **What ruling gives:** war and peace; lords answer you; taxes and fiefs; duties and risk.
- **After that:** "you will face the army of monsters and beasts which will invade the lands after sometimes."

Code:
- `js/world/crown.js` (`Crown`)
- `js/world/invasion.js` (`Invasion`)
- `js/ui/crown.js` (`CrownUI`, the Journal's Crown)

Numbers: `js/data/crown.js` (`CROWN`). Tests: `tests/crown.js`.

Status (2026-12-04): §1–§7 built.

## 1. Rulers

Each realm has a ruler: one of its lords, kept in `Crown.rulers` by realm.
- The ruler is the realm's most renowned lord; on a tie, the first listed (no draw, so the world's fingerprints hold).
- When he is gone for good, the next one rules, and the news tells it.
- His title comes from his realm (`CROWN.titles`):
  - Vale Crown: King or Queen;
  - Karn Clans: High Thane;
  - Sylvan Court: High Lord or High Lady;
  - Ashgor Horde: Great Khan;
  - Salt League: Doge or Dogaressa;
  - a realm made in play: King or Queen;
  - rebels: their parent realm's title.
- His talk names him by his title.

## 2. Respect

Your respect with a realm is four things:
- your renown;
- your honour with the realm;
- its people's standing of you (the mean `standingAt` over its holdings);
- its lords' regard.

How each lord stands (`Crown.backing`):
- **Backs you:** his regard for you is `claim.back` (30) or more, and higher than his bond with his ruler (`lordRel`).
- **Loyal:** his regard is `claim.oppose` (0) or less, or he likes his ruler at least as much as you. He stands with the ruler.
- **Wavering:** anyone else.

## 3. Claiming a realm's crown

A claim needs all four:
- renown 250;
- honour 30;
- the people's standing 20;
- backers making up at least `claim.war` (a third) of the lords.

The Journal shows each step, the lords by side, and what pressing the claim would bring.

How it ends depends on support:
- **Backers `claim.peace` (60%) or more:** the ruler yields.
  - You rule the realm (`P.fac`; `Crown.rules`).
  - He stays one of its lords, his regard −20.
  - Your backers' regard +10; your renown +50.
- **Fewer, but at least `claim.war`:** civil war.
  - You take the crown.
  - The ruler, the loyal and the wavering break off as "Loyalists of <ruler>". This is a realm made in play (`Legacy.realms`), in the parent's colour, darker.
  - They take the holdings nearest the ruler, a share as their number, at least one.
  - They are at war with you and with the parent's foes.
  - A civil war needs two holdings or more to split.
  - When the Loyalists fall, their lords bend the knee to your realm (`Crown.fell`, called by `Realm#fall`) and are not lost with it.

## 4. Proclaiming your own realm

You need 2 holdings of your own and renown 200. The realm made is "Kingdom of <seat>":
- its seat is your home holding;
- it flies your banner's colour;
- its peoples are yours and your holdings';
- it is at war with whoever was hostile to you.

Your own holdings stay yours to run (owner `'player'`), but they are the realm's land: `Realm#holds` and `fiefs`. So:
- its lords defend them and rest and recruit there;
- it falls only when they are lost too.

Lords of other realms may swear to the realm you rule, in their talk ("Ask him to swear to you"). A lord swears when:
- his regard for you is 40 or more;
- it is 15 more than his bond with his ruler;
- he is not a ruler himself.

When he swears:
- he joins your realm with his men;
- his house's seat comes with him, while his old realm keeps another holding; it then goes to war with you;
- your honour with his old realm drops 10, and its lords think less of you.

## 5. Ruling

What ruling gives you:
- **War and peace.** The Journal lists the other realms: declare war, offer peace, propose an alliance. Since 2026-12-19 each goes by letter (courier or messenger bird) and holds when it arrives or its answer comes back: doc/LETTERS_DESIGN.md.
  - Declaring war costs honour with that realm: 5, or 15 when breaking a fresh truce (10 days) or an alliance.
  - An offer of peace is taken by odds: a base, more the longer the war, the more holdings you hold over them, and the wearier they are. Refused, you wait 3 days.
  - An alliance needs a foe in common, or their ruler's regard for you at 30.
  - The day's diplomacy (`Realm#dayWith`) rolls nothing for your realm but their wars on you.
- **Lords answer you.** Call your lords: the free ones of your realm (6 men or more, not besieging or defending) ride to your host, for 6–10 days each.
  - Your host holds 6 lords (`Host.most`), not 3.
  - Each called lord's regard drops 1.
- **Taxes and fiefs.**
  - Each day a quarter of what the realm's own holdings pay it comes from its treasury to you. Your own holdings pay you as before, not the realm.
  - Grant any holding of the realm to one of its lords: his regard +15, the landless others' −3, and the one it was taken from −15.
  - A holding of your own, granted, becomes the realm's.
- **Duties and risk.** Each day each lord's regard drifts:
  - +0.35 for each holding he holds;
  - −0.15 when he has none while another has one;
  - −0.6 while the treasury is in debt;
  - −0.25 for each war past the first.

  This comes on top of the usual 2% a day toward 0. At −20 or less he plots, and you are told:
  - each day a plotter may defect (4%) to the realm whose ruler he likes best, with his holdings;
  - with two or more plotting, they may rise (5% a day) as "Rebels of <leader>", with their holdings, or else the realm's holding nearest their leader.

Your rule ends when your realm falls, or when you leave it.

## 6. The beasts' invasions

The first tide comes 30 days after your crowning (`Crown.next`), then one every 25–40 days while you rule.

A tide:
- **Where it comes from:** wild land at least 500 px from every home (else 250), nearest your realm's holdings.
- **Its bands:** 3–4 bands, more each tide. Each band is one kind, from wolves, trolls, giant spiders, dire boars, cave bears, scorpions, bog slimes and tigers.
- **Their strength:** many of each (`invade.n`), their level the season's plus 2, more and stronger each tide.

Each band (a `W.monsters` entry with `inv` and `tgt`):
- marches by the roads on the nearest holding it can reach, yours and your realm's first, and never one sacked lately;
- keeps marching far from you too (`BEAST_MIND.farStep`);
- falls on armies it meets, as any beast does, and on you.

At the walls a band assaults: its strength against the garrison's and the lords' inside, the defence counting 1.3 times.
- **Won:** the holding is sacked (estates burnt, stores plundered, garrison cut to a third, the lords inside halved), and the band marches on, fewer.
- **Lost:** the band is cut down.

When all its bands are gone, the tide is turned: renown +40, honour +10 with every realm, and your lords' regard +6.

## 7. The Journal's Crown

A Journal section that follows the frame rule: inner pages have Back on the bar, and Esc follows it.

- **Not ruling:**
  - Proclaim your realm (its steps, greyed with why);
  - each known realm's crown: its ruler and your steps done;
  - its page: each step, its lords by side, what pressing the claim brings, and Press your claim.
- **Ruling:**
  - your title and since when;
  - the treasury and your share;
  - the beasts (a tide out, or when hunters fear one);
  - Call your lords;
  - your lords: regard, holdings, plots;
  - the realm's holdings, each with Grant (its page: your lords to choose from);
  - the other realms: war, peace, alliance.
- A claim, a proclamation, a war or an alliance asks first, on a page with Confirm.

## The Hero's Ambition

The Hero's Ambition **Become a Ruler** (`world/campaignquests.js`, doc/QUESTBOOK_DESIGN.md) is a lighter path built alongside this one: a seat of your own proclaimed (`P.crown`), with no realm. A crown taken here (a claim, or a realm proclaimed; the `crown:taken` event) fulfils it too.

## Saves

- `crown` (order 346): rulers, the realm you rule, since, grants, plotters, peace refusals, the next tide.
- `invasion` (order 347): the tide's number and the one out.
- Realms made in play are kept with `legacy`.
- A save from before has none of these: rulers are picked as on day 1, and you rule nothing.
