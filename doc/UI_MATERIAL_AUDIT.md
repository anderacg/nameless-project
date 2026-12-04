# Shared UI material audit

Implemented 2026-12-01. The Parchment and Plum window style is the common material family for player UI. The old fieldbook-only selector left many windows with wood textures and thicker iron rims; several popups and HUD controls had their own unrelated brown fills.

| Surface | Shared treatment |
| --- | --- |
| Settings, Army, inventory, skills and Journal | Plum cover, thin brass frame, consistent control states |
| Town rails, legacy dialogs, save/load and new-game windows | Same cover, headers, navigation and choice frames |
| Game-menu tiles and rail selections | Plum controls, brass selected/hover/focus feedback |
| Equipment comparison, slot menus and purchase previews | Same popup surfaces and controls outside the window shell |
| Campaign and battle HUD | Shared plum colors and brass highlights; existing positions, compact scales and Ink/Forged shapes retained |
| Loading plaque, tooltips, hints and toasts | Same color family and readable surface contrast |
| Dice prompt | Plum card and brass frame replacing the cracked wood board; die artwork and roll behavior retained |

`prototype/game-panels.css` owns the shared colors and alpha. Main covers use `#332937e6` (about 90% opacity), HUD covers around 85%, and headers/controls around 96%. Only backgrounds use alpha: text and icons stay fully opaque. Nested layers are light tints or transparent rather than stacks of opaque brown fills. Illustrated parchment pages retain a nearly solid light surface for dark-text contrast. No blanket opacity, additional background downloads or new blur filters are used.

Dedicated illustrations, the full-screen death scene, minimap cartography, health/status colors and world artwork remain meaningful content rather than being recolored as controls. The CSS changes do not change actions, window dimensions, keyboard navigation, persistence or simulation rules. Ink and Forged retain their intentional shape differences while sharing colors.

Validation: `uimaterials` checks legacy and fieldbook windows, settings, external popups, dice and HUD material/alpha/state contracts. Existing `paneltheme`, `settingsui`, `campaignhud` and phone battle HUD checks cover behavior and geometry. Desktop, portrait phone and landscape phone screenshots cover actual representative windows.

Results: `uimaterials` 27/27, `paneltheme` 31/31, `settingsui` 19/19, `campaignhud` 37/37 and `mobilebattlehud` 39/39 pass (153 assertions). Seven real windows at 1440 × 1000, 390 × 844 and 844 × 390 pass 21 frame/navigation checks without runtime errors. Screenshots and reports are in `/workspace/artifacts/ui-material-audit-2026-12-01/`. No simulation or fingerprint values were changed.

## Battle follow-up and removal audit

The follow-up found that the desktop battle speed panel and the newly merged boss bar still read the old HUD material. They now share the same translucent plum surface, brass frame and control palette as the phone dock. Armed attack commands have an explicit brass state with dark text. Boss health, phases and warning colors keep their combat meaning. Shared HUD tokens also cover callouts and secondary controls without adding a solid backdrop to the whole command area.

Removed `prototype/art/ui/title-cloth.png` (2,682,033 bytes, no runtime reference) and `oak-boards.png` (2,348,598 bytes, replaced by the shared gradient after removing its final campaign CSS reference): 5,030,631 bytes total. All 18 remaining runtime images/SVGs in `art/ui/` have production references. `forged-rim.png` stays because canvas minimaps and world service markers still draw from it. Icon sheets, item/skill artwork, concept/source packs and build scripts remain in use or are intentionally retained design sources.

Removed the uncalled `MenuArt.menuBanner` painter, obsolete menu animation fields, redundant panel/control skin declarations, duplicate phone-frame override, and superseded dice-board SVG noise/crack and wood-gradient CSS. `MenuArt.MenuScene`, emblem and title stay because fieldbook artwork and the main menu still call them. No animation, portrait, inventory, battle or UI action rules were removed.

Asset reference report and battle screenshots: `/workspace/artifacts/battle-ui-cleanup-2026-12-01/`. The reference audit excludes tests and does not infer that dynamic CSS classes or individual atlas cells are unused from a text search alone.

The portrait boss header now reserves space beside the minimap so the full name fits. On compact screens, combat notifications sit below the boss bar and show only the newest message in two lines; optional activity guidance does not cover it. The underlying event history is retained.

Follow-up validation: `uimaterials` 35/35, `paneltheme` 31/31, `settingsui` 19/19, `campaignhud` 37/37, `uiicons` 24/24, `dice` 13/13 and `mobilebattlehud` 39/39 pass (198 assertions). Eleven core windows pass 33 desktop/portrait/landscape frame and navigation checks. Real ordinary and Wolf Mother battles are reviewed at 1440 × 1000, 390 × 844 and 844 × 390, with touch-device phone layouts, full boss names, non-overlapping notifications, no missing artwork and no runtime errors. Normal main-menu startup also passes at desktop and phone sizes with no world generated. No simulation fingerprints were re-recorded.

## Pre-push reference check — 2026-12-02

A second reference scan found no production references to `title-cloth.png`, `oak-boards.png`, `MenuArt.menuBanner`, the removed menu animation fields or `--ui-oak`. It found one obsolete `--ui-rim` style-property setter and parser branch in `InkHud`, plus tests and comments that still expected the retired window skin. Removed that unused property and updated the checks to assert the shared plum cover in both layout variants. Live canvas rim artwork and generated Ink HUD frames remain intentionally referenced. Historical removal notes are documentation, not runtime loads.

Reference-check validation: the runtime scan reports zero matches for the seven retired image/function/property names listed in `runtime-reference-scan.json`. `uimaterials` passes 35/35. `inklook` passes 31 checks and retains one existing exact tag-spacing failure; routing the unchanged HEAD `InkHud` code through the same test produces the identical failure. Theme switching and the revised window-frame checks pass. No changes were pushed during this pre-push audit.

Gold selected and pressed controls use dark plum ink for both their main labels and supporting text. Hero backgrounds, save slots, dialogue choices, menu tiles, settlement navigation and battle cards share that treatment. Dialogue odds use dark green or red, and battle counts on their own dark badges retain light text. Battle HUD button rules apply outside the overlay so open panels use their own contrast settings.
