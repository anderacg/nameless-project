# Painted skill artwork — 2026-12-01

Implemented 42 transparent skill illustrations in the same material style as the equipment artwork: 19 proficiencies, ten core hero abilities, four basic moves and nine passive-effect families. Proficiency symbols show disciplines; ability symbols show the action rather than a generic inventory object. Blue/teal marks distinguish protection and movement, green marks recovery, purple marks mana, and warm impacts distinguish offensive skills.

Masters: `proficiencies-source-2026-12-01.png` (six columns/four rows) and `abilities-source-2026-12-01.png` (six columns/three rows). Run `python prototype/art/ui/build-skill-icons.py`. The builder retains meaningful disconnected components such as arrows, slash strokes and sound arcs, removes low-opacity backdrop haze and tiny fragments, and fits each symbol in a consistently padded transparent 256 × 256 cell.

Runtime atlases are `prototype/art/ui/skills-proficiencies.png` (1536 × 1024) and `skills-abilities.png` (1536 × 768), registered as sheets 14 and 15 in `ui/icons.js`. `SKILL_ART` and `skillIconName` provide a shared semantic mapping. Artwork is local; no runtime generation or external image service is involved.

Skills page: proficiency rows and tree headings/lists use discipline artwork. Tree nodes use the active skill, move, proficiency or passive-effect illustration appropriate to their effects. Assigned slots, known-skill rows, the assignment picker and companion active-skill pages use the same ability illustration. Empty slots keep their neutral symbol. Basic trait cards have separate combo, dodge, shove and bash art. Company proficiency summaries and battle skill commands share the same family. Existing command modifiers, tooltip text, cooldown overlays, learning rules, costs, persistence and character sprites are retained.

Checks: `skillart` covers coverage, semantic mapping, slots, companion proficiencies, traits, command modifiers, native dimensions, transparency and small-size rendering. Existing `talents`, `talentrules` and `uiicons` provide targeted regressions. The legacy `talents` artwork assertions now expect the new semantic keys.

Validation note: the focused artwork, shared-icon and talent-rule suites pass, as do desktop, portrait-phone and landscape-phone layout checks. The full legacy `talents` suite times out on both the unchanged HEAD and this revision during its save/reset sequence; diagnostic runs reached 57 and 55 passing assertions respectively, with no assertion failures or runtime errors before timing out. This revision does not alter those save/reset paths. Responsive screenshots use `?test=skillart&v=1`, since ordinary test mode intentionally fixes the game to 576 × 360.

## Window material update

Shared fieldbook windows now use matte plum covers, headers and control faces with restrained brass edges. Skills content uses a warm parchment page and dark ink for readable labels and descriptions. This replaces the oak-board backgrounds on headers, tabs, slots, navigation and selection cards without adding texture downloads. Selected/primary controls use a warm brass fill, hover brightens the plum, pressed controls depress slightly, and keyboard focus remains visible. The same materials apply to skill assignment menus through the shared fieldbook shell; layouts and skill artwork are retained.

Remote integration: the nine newer weapon arts use matching existing painted action/weapon symbols through the same shared mapping. Their gameplay definitions, charged-skill behavior and learning rules are preserved.

## Generic attribute and stat symbols

`STAT_ICON` in `ui/icons.js` gives each attribute and stat family one shared painted symbol, reusing bundled artwork. Strength, Agility, Intellect and Charisma retain their identity as presentation metadata on tree nodes; their numeric effects are unchanged. Flat, percentage and recovery bonuses share the appropriate stat family. Small bonus nodes now show their stat symbol in the selected slice; distant slices and the full-wheel overview keep their lightweight rendering. Named abilities retain action artwork.

Character bonus summaries, fieldbook values/meters and unit-card stat rows use the same mapping. Health, stamina and morale reuse the campaign HUD pictures. No new images or downloads are needed. `staticons` checks attribute metadata, all-node coverage, stat families, screen consistency, numeric readouts and selected-slice rendering; `skillart` and `uiicons` check the underlying artwork.
