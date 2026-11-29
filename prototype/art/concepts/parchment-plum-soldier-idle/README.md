# Blue swordsman idle

Native 32 × 32 soldier based on the [world swordsman artwork](../parchment-plum-world/assets/unit-swordsman.png): blue cloth, gold-edged shield with ivory cross, silver open-face helmet and raised short sword. Drawn directly with integer-coordinate shapes in `draw.py`, without downsampling artwork.

- `idle.png`: single transparent idle frame.
- `idle-sheet.png`: 128 × 32 transparent strip, four 32 × 32 frames from left to right.
- `asset.json`: frame durations (350, 150, 350, 150 ms), looping and ground anchor (17, 31).
- `preview.png`: exact nearest-neighbor 12× enlargement.
- `idle-preview.webp`: animated 8× preview; use the PNG strip for runtime alpha.

Two unique poses across four timed entries provide a small one-pixel breathing motion, with foot soles fixed. This is one baked sprite, without separate equipment layers or other directions. Review only, not loaded by the game. Run `python draw.py` with Pillow installed to reproduce the files; use nearest-neighbor sampling.
