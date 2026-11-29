# Outlined blank hero body parts

The base uses **15 complete, individually outlined pieces**, rather than slices from the assembled picture: head, torso including neck, pelvis with plain shorts, and paired upper arms, forearms, hands, thighs, shins and feet. Every silhouette closes with a muted plum contour. Rounded ends overlap at shoulders, elbows, wrists, hips, knees and ankles. L/R refer to screen sides.

[Parts sheet](parts-preview.png) · [Skeleton overlay](skeleton-preview.png) · [Pose and layer viewer](viewer.html) · [Download ZIP](hero-base-parts.zip)

The viewer embeds all PNGs and works offline. Select a part to rotate it, change its visibility, or move it backward/forward in the stack. Reset rig restores the default pose and order. Individual visibility does not hide children. This standalone review rig is separate from Sprite Studio and live game rendering.

`manifest.json` version 2 defines PNG dimensions, crop-local pivots, frame-space rest positions, parent-local translations, bind angles, local angles and the default back-to-front `order`. `layer` is the part's index in that default order. **Overlapping pixels are intentional.** The simple `offset` is only a convenience for upright pieces; use the transforms for angled limbs.

For each part, compute `world = parentWorld × translate(local) × rotate(localAngle + poseAngle)`, then draw the PNG at negative `pivot`. For independent neutral composition, translate to `rest` and rotate by `bindAngle`. Positive angles rotate clockwise in screen coordinates. Render parts in `order`, from back to front. The torso covers shoulder attachments; pelvis covers hip attachments; the head covers the neck. Forearms and hands sit over their upstream segments. Knees and ankles overlap rather than meeting at exposed cut edges.

`skeleton.json` contains the same hierarchy and 16 empty sockets for eyes, brows, nose, mouth, ears, hair, helmet, armor, belt, weapon, shield and boots. Bind sockets through their parent's world transform. The sockets do not include fabricated facial artwork.

The redrawn whole-part source is preserved in `doc/concepts/characters/hero-outlined-parts-2026-11-29.png`. The previous approved assembled blank source remains beside it. Each complete illustration is isolated, fitted to its intended rig segment with nearest-neighbor sampling, and given a continuous exterior plum contour. The assembly is 610 × 940 rig pixels. This corrects the earlier cut-based pack; neutral pixels are no longer expected to equal the old flattened illustration.

The pack supplies closed shapes and hidden attachment ends for layered posing. Production native-grid directional animations still need to be authored and reviewed. It is not a finished 32px animation sheet.

Rebuild with `python prototype/art/concepts/parchment-plum-hero-base/build.py` (Pillow required). `validation.json` checks the full contour of every part, transparent margins, pivot coverage, parent overlap and rest transforms. Run `CHROMIUM_PATH=/usr/bin/chromium node prototype/art/concepts/parchment-plum-hero-base/check.cjs` for focused Playwright checks of composition, posing, visibility, stack order, idle, reset and desktop/phone layouts. `HERO_ARTIFACTS` selects the report folder.
