# Blank hero body parts

The approved Parchment and Plum blank base is split into 15 independently pivoted transparent PNGs: head, chest, pelvis, and paired upper arms, forearms, hands, thighs, shins and feet. The pelvis retains the source's plain modesty shorts. L/R refer to screen sides, not anatomical sides.

Open [viewer.html](viewer.html) directly in a browser to select, rotate and hide parts or preview a gentle idle. It embeds its artwork locally and works without a server. This is a standalone source-resolution review rig, not a Sprite Studio project or a replacement for live game sprites.

[Parts sheet](parts-preview.png) · [Skeleton overlay](skeleton-preview.png) · [Download ZIP](hero-base-parts.zip)

`manifest.json` defines cropped PNG dimensions, common-frame offsets, crop-local pivots, rest positions, parent-relative translations and draw order. `skeleton.json` contains the bone hierarchy and 16 empty sockets for facial features, ears, hair, helmet, body armor, belt, weapon, shield and boots. Sockets contain no invented artwork. Eye/brow sockets are separate for each side.

To assemble the exact neutral image, composite each PNG at its `offset` in `manifest.order`. For poses, compute each bone's world transform as `parentWorld × translate(local) × rotate(angle)` and draw its PNG at negative `pivot`. Angles use screen coordinates, with positive rotation clockwise. A part's visibility does not hide its children.

The original 1312 × 1199 image is preserved in `doc/concepts/characters/hero-blank-base-2026-11-29.png`. Export removes only alpha values at or below 8, including distant nearly invisible generation artifacts, then crops with a transparent margin to 557 × 887. Visible RGB, proportions and resolution are retained; PNGs are not resized. Neutral assembly matches this cleaned frame exactly, including alpha. The review thumbnails are scaled only for viewing.

Source slices do not include hidden joint caps or newly painted limb ends. Large rotations can expose seams; production animation needs those surfaces and deliberate native-grid frames. Do not treat this high-resolution illustration as a finished 32px animation sheet or shrink it automatically into one.

Rebuild with `python prototype/art/concepts/parchment-plum-hero-base/build.py` (Pillow required). `validation.json` records the pixel reconstruction, coverage, pivot and transparency checks. The ZIP includes the parts, manifest, skeleton, neutral assembly, previews, standalone viewer and these notes.

Focused browser verification: `CHROMIUM_PATH=/usr/bin/chromium node prototype/art/concepts/parchment-plum-hero-base/check.cjs` (Playwright required). It checks neutral pixel reconstruction in the browser, parented limb movement, visibility, reset, idle motion and desktop/phone layout. `HERO_ARTIFACTS` chooses the report/screenshot directory.
