# Hero facial layers — 2026-11-30

Implemented in Sprite Studio for the existing male and female outlined bases, in front and gentle three-quarter views. The blank head source is preserved.

Eight head-child layers: left/right eyes, left/right brows, left/right ears, nose and mouth. Classic, keen and gentle eyes; rounded and tapered human ears; soft and button noses; neutral and smiling mouths. Ears stack beneath the head and hair covers facial artwork naturally. Far-side features narrow with the three-quarter view. Pixel artwork uses transparent backgrounds and muted plum contours.

Pose exposes the choices and an Add classic face shortcut. Each feature can be posed, hidden, reordered, painted in Solo and exported separately, using the same tool workflow as hair. Projects preserve independent painted edits by feature choice and view; the bundled offline tool includes all artwork. No game simulation or portrait generator changes.

## Human feature revision

Replaced the first coarse pixel patterns with illustrated human eyelids, visible sclera and irises, folded ears with lobes, a shaded nose and closed shaped lips. Source: `hero-human-face-source-2026-11-30.png`. The extraction builder isolates eight connected transparent layers and excludes the source glow, so it cannot produce square backgrounds or detached flecks. Runtime fitting uses a three-pixel detail grid to match the sprite scale.

Male eyes trim the outer lash extensions, brows are fuller and lips thinner; the female base uses softer brows and fuller lips. Front nose/mouth align to the eyes; turned features retain the authored sockets and narrower far-side eye. The original head and body outlines are unchanged. All independent customization, posing, project storage and exports remain available. Tapered human ears retain the earlier `pointed` storage key.

## Current chibi reference revision

The owner's anime sprite reference supersedes the realistic human feature treatment above. Current artwork uses large dark irises, small cream sclera wedges, a chunky curved upper lid, separate thin brows, small rounded ears with one simple inner fold, a tiny nose hook and a short mouth mark. No rendered nostrils, long nose bridge, lipstick or realistic lash detail.

Source: `hero-chibi-face-source-2026-11-30.png`; the earlier human illustration remains archived. The same eight transparent layers, choices, sockets, saved edits and exports are retained. Male/female and front/turned previews are verified at source scale, with the far eye narrowed and feature spacing fitted to the existing head. The large eye to small nose/mouth proportions are checked for each base and view.

## Head angle and surface alignment

Corrected the front face's rightward offset using the head artwork center. A shared `faceSurface` layout now supplies facial placement and default rest pivots. Turned features project across a curved head surface: near-side volume is preserved, far-side details compress, and the eye/brow baseline follows the slight head tilt. Mouth and nose follow that centerline, while ear exposure follows the near/far sides. A column-based raster projection keeps the existing sharp sprite pixels and transparent outlines. Head/body source artwork and user-authored custom rest pivots are preserved. Checks cover centering, turned perspective and matching facial pivots on both bases and views.
