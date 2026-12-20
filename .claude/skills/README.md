# Game-development skills (third party)

Twelve skills from [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills)
(commit 4a1a306, 2026-12-20; Apache-2.0: `LICENSE`, `NOTICE`), copied unchanged. Claude Code
loads one when a task matches its description.

**AGENTS.md wins.** These are general game-making advice. Where one disagrees with the owner's rules
(house style, tests, saves with no migration, seeded streams in the generator, the frame rule for
windows), follow AGENTS.md. Their Godot, Unity, Unreal and Roblox examples are for the ideas only:
Ashmark is plain JS on a canvas.

| Skill | For Ashmark |
|---|---|
| `web-game-playtest` | playing the game in a browser with real inputs (alongside `tests/run-progress.cjs`) |
| `game-ai`, `ai-behavior-trees-utility-ai` | lords, bands, watches and beasts: perception, steering, choosing |
| `performance-optimization` | measuring before fixing; frame budgets on a phone |
| `game-feel` | hits, shake, hit-stop in fights |
| `game-ui-ux` | HUD, menus, safe areas on a phone |
| `camera-systems` | the map's and the 3D view's camera |
| `procedural-gen` | the world generator (seeded streams) |
| `save-systems` | what to save, slots, safe writes |
| `game-visuals`, `shader-programming` | light, weather, the 3D view's shaders |
| `rpg` | stats, gear, experience and quests |

Left out: the engine skills (Godot, Unity, Unreal, Bevy, Phaser, PixiJS, three.js, Roblox and
others), the `router` (it picks among those engines), and the whole-game workflows (`game-loop`,
`game-jam`, `prototype-fast`, `game-docs`, the publishing ones), which would cut across how this
project is planned and documented.
