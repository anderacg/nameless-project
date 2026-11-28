# Native swordsman redraw

One transparent 32 × 32 idle sprite. Authored directly at native resolution using integer-coordinate pixel shapes in `draw.py`; no generated artwork is resized into this asset. The oversized helmet, short body, simple face and broad shield follow the casual unit direction.

`idle-right.png` is the game-sized asset. `preview.png` is its exact 12× nearest-neighbor enlargement. Pivot: canvas bottom-center (16, 31). Run `python draw.py` with Pillow installed to reproduce both images. The source has no external artwork dependency.

Single baked idle frame for review, without animation or separate equipment layers. Not loaded by the game. Earlier studies remain for comparison.
