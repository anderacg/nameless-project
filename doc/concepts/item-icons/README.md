# Semantic item illustrations

The 2026-11-29 generated master, `semantic-transparent-2026-11-29.png`, contains 30 item illustrations in five columns and six rows. The artwork follows the existing painted fantasy item icons. It is bundled locally; the game does not request artwork from a web service.

Run `python prototype/art/ui/build-item-icons.py` from the repository with ImageMagick available. The exporter removes adjacent-cell fragments, preserves the main illustration, and centers each crop on a transparent 256 × 256 cell in `prototype/art/ui/items-semantic.png`. It does not resample the illustrations.

Cell order is in the exporter's `NAMES` table. Runtime crop definitions live in `prototype/js/ui/icons.js`; item data selects them through the optional `art` field. Legacy `icon` keys remain available to combat rules. The `itemicons` suite checks every item definition and both rendering paths.

The second visual pass adds `loot-source-2026-11-29.png`, a generated six-column, four-row master. Run the same exporter with `--loot` to build `items-loot.png`. Significant disconnected components are retained for paired earrings and gauntlets. This sheet distinguishes raw materials and named monster rewards from their previous generic equipment icons. The registered dimensions and transparent corners are covered by `itemicons`; item definitions select the illustrations using `art`.
