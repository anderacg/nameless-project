# Semantic item illustrations

The 2026-11-29 generated master, `semantic-transparent-2026-11-29.png`, contains 30 item illustrations in five columns and six rows. The artwork follows the existing painted fantasy item icons. It is bundled locally; the game does not request artwork from a web service.

Run `python prototype/art/ui/build-item-icons.py` from the repository with ImageMagick available. The exporter removes adjacent-cell fragments, preserves the main illustration, and centers each crop on a transparent 256 × 256 cell in `prototype/art/ui/items-semantic.png`. It does not resample the illustrations.

Cell order is in the exporter's `NAMES` table. Runtime crop definitions live in `prototype/js/ui/icons.js`; item data selects them through the optional `art` field. Legacy `icon` keys remain available to combat rules. The `itemicons` suite checks every item definition and both rendering paths.

The second visual pass adds `loot-source-2026-11-29.png`, a generated six-column, four-row master. Run the same exporter with `--loot` to build `items-loot.png`. Significant disconnected components are retained for paired earrings and gauntlets. This sheet distinguishes raw materials and named monster rewards from their previous generic equipment icons. The registered dimensions and transparent corners are covered by `itemicons`; item definitions select the illustrations using `art`.

## Portrait-catalog equipment artwork (2026-12-01)

The complete wearable portrait catalog now has 39 dedicated inventory illustrations: 17 armor styles and 22 headgear styles. Their illustrated masters are `armor-styles-source-2026-12-01.png` and `helmet-styles-source-2026-12-01.png`. The padded jack, riveted brigandine, plate constructions, cultural armor, visor shapes, horns and wing ornaments are distinct objects rather than shared generic silhouettes.

Run `python prototype/art/ui/build-equipment-icons.py`. It reads the existing catalog order, retains each complete connected illustration by its grid-center assignment, removes soft backdrop glow and stray components, fits it inside 224 × 224, and centers it in a transparent 256 × 256 cell. Runtime atlases are `equipment-armor.png` (1536 × 768) and `equipment-helmets.png` (1536 × 1024), sheets 11 and 12 in the shared icon registry. The last cells are intentionally empty.

`equip_<portrait_part>` keys (hyphens replaced by underscores) select artwork for each `a_` item and its damaged `ad_` equivalent. Legacy `icon`, portrait keys, stats, silhouettes and availability remain unchanged. Inventory/shop SVGs and ground-loot canvases use the same local atlas mapping. No live artwork service is required. The `itemicons` suite checks unique coverage, intact/damaged agreement, transparent margins, dimensions and both rendering paths; `uiicons` and `equipment` cover shared rendering and equipment behavior. Character sprite work remains paused.

The rivet-banded style uses the corrected `rivet-banded-source-2026-12-01.png` master: a closed visor with paired eye slits and reinforcing bands, matching its enclosed equipment style. The builder replaces that one grid cell while retaining the rest of the helmet atlas.

## Weapon artwork (2026-12-01)

Seventeen matching illustrations now cover all ten ordinary weapon families, shield/tome/torch off-hands, and the four named monster weapons. The source is `weapon-styles-source-2026-12-01.png`, six columns by three rows with the final cell empty. The ordinary dagger, arming sword and two-handed sword have separate proportions; bow and crossbow have distinct constructions; a warhammer uses a hammer head rather than the bone club silhouette.

Run `python prototype/art/ui/build-weapon-icons.py`. It reuses the equipment exporter's connected-silhouette cleanup and consistent padding, without rebuilding the armor sheets. `equipment-weapons.png` is a 1536 × 768 transparent atlas, registered as sheet 13 under `weapon_<family>` keys. All seven material tiers and their damaged forms inherit the base weapon illustration. Material color cues remain; stats, combat icon keys, grips and shot properties are unchanged. Named fang, tiger-claw, troll-bone and wyrm-tooth weapons retain their identity and use distinct illustrations. Inventory/shop SVGs and dropped-loot canvases share the same artwork. Character sprites remain paused.
