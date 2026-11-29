# Parchment and Plum world artwork

Sixteen isolated transparent world sprites matching the saved [Ashmark concept](../../../../doc/concepts/ashmark-parchment-plum-2026-11-28.png). These accompany the [UI asset pack](../parchment-plum-ui/README.md).

## Contents

- Units: blue swordsman, spearman, green archer, ivory healer and burgundy bandit.
- Wildlife: wolf, deer and sheep.
- Structures: castle, cottage, windmill and stone bridge.
- Environment: oak, pine, mossy rocks and wheat.

`assets/` contains the individual PNGs; `manifest.json` records actual dimensions and source regions. `preview.png` displays all sixteen. Each asset is one static, baked image. They have binary alpha and a one-pixel clear border; the bridge opening is transparent. No text, UI plates, terrain tiles or health bars are baked in.

## Scale and integration

These are generated source-resolution artwork, not native 32 × 32 sprites. Their scene scale is not normalized: units, trees and buildings occupy separate illustration cells. No downsampling was used to create these exports. Choose actual world footprints and author final low-resolution frames before replacing live sprites; direct shrinking previously distorted the faces and equipment. Do not treat source PNG dimensions as collision bounds or world footprint sizes.

Animation, directional views, skeletons, separated body/equipment layers, windmill sails, wheat wind motion and separate flags are not supplied in this static pack. The existing world and battle sprites are unchanged. This pack is ready for artwork review, not a complete animated runtime sprite set.

## Reproduction

Run `python export.py` with ImageMagick on PATH. The preserved source is `doc/concepts/parchment-plum-world-source-2026-11-28.png`. The script splits the sheet at its four-by-four cell boundaries, clears faint generation fringes, trims empty gutters and adds a one-pixel transparent border without resampling. All artwork is stored locally.
