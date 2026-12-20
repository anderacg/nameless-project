# Game-development skills (third party)

All 83 skills of [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills)
(82 and its `router`; commit 4a1a306, 2026-12-20; Apache-2.0: `LICENSE`, `NOTICE`), copied unchanged.
AGENTS.md has the collection's one line: for a game-development task, load `router` first and
follow the skill it points to. Claude Code also loads a skill when a task matches its description.

**AGENTS.md wins.** These are general game-making advice. Where one disagrees with the owner's rules
(house style, tests, saves with no migration, seeded streams in the generator, the frame rule for
windows), follow AGENTS.md. Ashmark is plain JS on a canvas, a custom engine: the router's
"custom or unsupported engine" case (stay with it, map the task to the project's own code). The
Godot, Unity, Unreal, Roblox and other engine skills give ideas only.

| Group | Skills |
|---|---|
| Router | `router` |
| Disciplines | `ai-behavior-trees-utility-ai`, `audio-design`, `camera-systems`, `create-game-assets`, `dialogue-systems`, `game-ai`, `game-feel`, `game-ui-ux`, `game-visuals`, `input-systems`, `level-design`, `performance-optimization`, `physics-tuning`, `procedural-gen`, `save-systems`, `shader-programming` |
| Genres | `card-game`, `fps-shooter`, `platformer`, `puzzle`, `roguelike`, `rpg`, `survival-crafting`, `tower-defense`, `visual-novel` |
| Workflows | `game-docs`, `game-jam`, `game-loop`, `itch-publish`, `prototype-fast`, `steam-publish` |
| Web | `web-game-playtest`, `phaser-core`, `phaser-arcade-physics`, `pixijs-rendering`, `threejs-scene-setup`, `threejs-materials-lighting`, `threejs-gltf-loading` |
| Godot | `godot-*` (16) |
| Unity | `unity-*` (9) |
| Unreal | `unreal-*` (6) |
| Other engines | `bevy-ecs`, `defold-core`, `ebitengine-game`, `love2d-core`, `pygame-core`, `roblox-*` (8) |

Most useful here: `web-game-playtest` (beside `tests/run-progress.cjs`), `game-ai` and
`ai-behavior-trees-utility-ai` (lords, bands, watches, beasts), `performance-optimization`,
`procedural-gen`, `rpg`, `game-feel`, `game-ui-ux`, `game-visuals`, `shader-programming`.
