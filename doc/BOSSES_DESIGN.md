# Bosses

The owner, 2026-12-01: "Add special units for each race or factions? Or even bosses or special enemy." Three suggestions came back
(special troops, bound beasts, bosses); the owner: "Work on all of your suggestions", and "Hold on the new sprite". This is the
bosses' part. The special troops and their bound beasts are another agent's (`data/units.js`, the specials module).

## 1. What and why

Three named foes, one for each kind of dangerous place: a wolf den, the main bandit hideout and a mountain lair. Each is a fight
you seek out, with phases you can read and answer. You fight each once. It drops one piece of the beasts' finest gear for sure,
and then it stays dead.

The game's fights were all the same shape: two crowds meet, and the bigger side wins. A boss gives a place a fight with a shape:
a moment to watch for (the howl, the rage, the slam), and an answer to it (a stun, focus fire, stepping out of the ring).

No new sprites. Each boss is one of its fight's own fighters, made the boss as the fight opens. It is drawn as its kind is, only
bigger (`k`) and in its own coat (`tint`), inside a ring of its own colour (`glow`).

## 2. The three

| | Wolf Mother | Bandit King | Troll Chieftain |
|---|---|---|---|
| Home | the first wolf den found (a cave of wolves) | the main bandit hideout: the most people at its start | a troll cave among the peaks first (peaks within 3 tiles), else the first troll cave |
| Who | the pack's alpha (`alpha_wolf`), swapped in for one wolf | the hideout's chieftain, a character with his weapon arts | a troll, one of his kin beside him (`keep` 1) |
| Numbers | 6× health, 1.5× damage, 1.1× speed, drawn 1.2× | 3.5× health, 1.25× damage, drawn 1.1× | 3× health, 1.3× damage, drawn 1.3× |
| Look | washed pale, a silver ring | his ring red once enraged, embers rising | darkened, a mossy ring |
| Phases | The hunt; at 50% The howl; at 25% The last howl | The duel; at 40% Enraged | The brute; at 50% Rock thrower |
| Moves | Howl: 2.4 s wind-up, then 4 wolves come from her side's edge. A stun breaks it. | Rage: 1.3× speed, swings 0.7× the time, 1.35× damage. Call: 1.4 s wind-up, then 3 brigands come (once). A stun breaks it. | Slam (every 5 s, a man within 34 px): a 1.6 s wind-up with a 32 px ring 14 px ahead of him; lands for 2.4× damage, a 1 s stun and a throw on all inside, none outside; then he stands 1.4 s. Rock (from 50%, every 4.5 s, a man 56–220 px off, shooters first): a 1 s wind-up, an 18 px ring at the mark, a 0.9 s flight, 1.6× damage on whoever is still in the ring. |
| Counter | kill the pack fast; save a stun (War Cry, Earthquake, a leap) for the howl | wear him down, keep him busy, focus fire before 40% | step out of the ring, hit him while he stands after the slam; spread your shooters |
| Piece | Wolf Mother Pelt (cape: +26 health, +15% sight, +5% speed in battle) | Bandit King's Saber (one hand: +11 damage, 10% faster, +8% crit) | Troll Chieftain Hide (body: +58 health, 2 health a second, heavy) |

All the numbers are in `data/bosses.js` `BOSSES.kinds`. Distances are field pixels on a field of its own, and so many times more in a
fight on the map (`fightSpace()`).

## 3. Where they live

No new sites, so the world (`worldprint`) is the same. A boss belongs to a site that already exists. Its home is found the first
time a fight at a site of its kind is asked about (`Bosses.home`), then kept in the save (`W.bosses.home`, the site's index).
`W.bosses` is saved only once it has anything, so a new world's save is as it was.

- **Wolf Mother:** the first cave whose beasts are wolves (`s.id` `wolf`), not one in ruins.
- **Bandit King:** of the hideouts of bandits (not raiders, bog raiders or goblins, nor one in ruins), the one with the most people at
  its start (`lifeBase`, from its seed). A hideout's tunnels or its camp: the fight is inside or on the map as ever.
- **Troll Chieftain:** the first troll cave with peaks near it; failing that, the first troll cave.

The fight at that site is the boss's fight (`Bosses.meet`, from `startEncounter`): the panel says it is there, and a cave's list takes
the boss's fighter. Anywhere else nothing changes.

## 4. How it works

- `data/bosses.js`: `BOSSES` (`on`, `kinds`, `bar`), the three pieces in `ITEMS`, and the beasts' set (`GEAR_SETS.beast`) counting them.
- `battle/bosses.js`:
  - `Bosses`: `home`, `find`, `at`, `meet`, `say` (the panel's line), `open` (from `BattleSetup#open`: the fighter made the boss),
    `slain`, `spoils` (from the won fight's summary: the piece, for sure).
  - `BossMind`: works over the mind the fighter already has: a pack's or a brute's way (`beastmind.js`), or a chieftain's
    (`charmind.js`).
    - Each frame (`stepBattle`): its phases by its health share, its moves, the rocks in flight, its fall.
    - A move has a wind-up. The boss stands through it (`actors.js` `step`: `u.boss.holds`) while its telegraph fills, then lands,
      then may rest.
    - `BOSS_DOES` holds what a move does: `call` (a group of its own from the side's start furthest from your men), `slam` (all
      inside the ring), `rock` (lands where its ring was laid).
- The battle's event `boss` (`open`, `phase`, `begin`, `land`, `break`, `hit` (a rock come down), `fall`) is heard by:
  - `ui/bossbar.js`: the boss bar and the banners (`callout`);
  - `gfx/bossfx.js`: dust and craters, full effects only.
- `gfx/bossfx.js`:
  - `bossPic` (its coat), `bossGlow` (its ring);
  - its name is on the boss bar only: over the field the group's flag stands where a name would;
  - `bossFxGround`: a mark on the ground under the boss in its ring's colour (red once enraged), and the telegraph rings: a dashed rim
    turning and the inside filling;
  - `bossFxAir`: rocks in flight, the enraged embers, a health bar over it (a mark at each phase), the move's word and its bar.
  - Drawn by the clock, never `Math.random`. Telegraphs, marks and bars show in Light too.
- `ui/bossbar.js` `BossBar`:
  - At the top middle, under the balance of power; on a phone, at the very top. The banners move down under it.
  - Shows the name (the King's own name with it), the phase, a red health bar with a pale one easing after it, a pip at each phase,
    and a move winding up: its word and its wind-up filling, so it reads on a phone.
- Once slain: dead for good (`W.bosses.dead`, the day). If it falls in a fight you then lose or leave, it stays dead and its piece is
  carried off all the same (`battle:ended`). Auto-resolve: a win kills it and gives the piece.
- `BOSSES.on` false: none of it (no home is asked for, no boss, no bar).

## 5. Status

Built 2026-12-01: the three bosses, their phases and moves, telegraphs, the boss bar, the pieces, and dead once slain.
`tests/bosses.js`.

Not built yet:

- your men do not step out of a ring on their own (you order them);
- no note on the site's page before you go in (the fight's panel says it);
- no special music.

Its bound beasts (the howl's wolves, the King's guards) are a group of its own, made here (`BossMind#call`). The special troops'
summoning, when it lands, may take this over.
