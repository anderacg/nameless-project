# Parchment and Plum UI assets

First UI artwork pack based on the saved [responsive concept](../../../../doc/concepts/ashmark-parchment-plum-2026-11-28.png). Review assets only; the game does not load them yet. These are generated UI illustrations at their exported sizes, not native 32px character sprites.

## Contents

- Four containers: company panel, parchment panel, transparent-center minimap frame and toolbar.
- Four button backgrounds: normal, hover, selected and pressed. Each uses a 232 × 228 canvas. They are independent state illustrations, without animation frames.
- Eight transparent icons: camp tent, army helmet, skills book, bag, journal, settings, hourglass and company flag.

`assets/` holds the individual PNGs. `manifest.json` lists exact dimensions and source rectangles. `preview.png` shows the pack. Artwork has no baked text; labels and numbers belong in the UI. Empty outer gutters are trimmed, and alpha is binary to clear faint generation fringes. Exporting does not rescale source pixels.

## Integration notes

Use common icon slots and preserve image aspect ratio; avoid stretching icons to fill arbitrary rectangles. Keep touch targets independent of visible icon size. Buttons share a canvas for state swaps, but the painted bevels differ slightly between generated states and need an in-game state-transition review. Panel artwork is fixed-size; nine-slice borders and responsive layouts are not configured yet. Use nearest-neighbor sampling when displaying the pixel artwork. The minimap opening is transparent so the actual map can be drawn underneath.

Run `python export.py` with ImageMagick on PATH to reproduce the exports from the preserved sheet in `doc/concepts/parchment-plum-ui-source-2026-11-28.png`. No web artwork is loaded at runtime. This pack does not contain new world buildings, characters or animations.
