# Settings audit and layout

Implemented 2026-12-01. The title menu and in-game menu use the same settings screen. Existing preference keys, defaults and simulation rules are retained.

## Audit

The previous page put graphics, combat, audio, controls and developer tools in one continuous list. Descriptions were long, audio offered five coarse volume steps, and every option rebuilt the page without retaining its scroll or focus. Manual deployment looked available even while Assisted command made it irrelevant. The controls reference was a single dense paragraph.

## Sections

| Category | Choices |
| --- | --- |
| Gameplay | Assisted/manual command, starting battle speed, manual deployment, automatic skills, keep formation, fog of war |
| Graphics | Quality preset, render scale, frame-rate limit, ambient wildlife, combat effects |
| Audio | Sound on/off, master/music/effects volume |
| Interface | HUD style, activity hints, individual health, order paths, map zoom, tile grid |
| Accessibility | Screen shake and flashes, blood effects |
| Controls | Grouped keyboard/mouse/touch reference using the existing help tables |
| Advanced | Collapsed developer console, frame timings and developer mode |

One section is visible at a time. Desktop uses a category rail; phones and short landscape screens use a horizontally scrollable category strip. The choice area scrolls independently, keeping the header and Back/Resume navigation visible. Plum surfaces and brass selected states follow the current fieldbook materials. Touch controls have generous hit areas; volume sliders show exact percentages and support native keyboard adjustment.

Changes apply and save immediately, stated in the header. Changing an option preserves the active category, scroll, open reference groups and focus. Tabs support arrow keys, Home and End, with tab/panel associations and selected states. Reset section asks for a second confirming press and restores only that category's preferences. Switching categories or editing an option cancels a pending reset. Muting keeps volume levels, with an explanation. Deployment controls are disabled with an explanation while Assisted command is selected.

No invented display modes or key rebinding are offered: controls remain a reference, and browser/device reduced-motion preferences are respected by the existing effects. Internal ring-cut and obsolete battle-start-pause flags stay out of player settings. Developer preference defaults are not changed.

## Checks

`settingsui` covers category navigation, accessibility states, immediate persistence, focus/scroll retention, precise sliders, scoped reset and deployment availability. `audio`, `quality` and `render` cover existing preference behavior. Responsive checks cover desktop, portrait phone and landscape phone layouts. World and battle generation and recorded fingerprints are unchanged.

Validation result: `settingsui` 19/19, `quality` 16/16 and `render` 10/10 pass. All 21 category/viewport combinations pass without runtime errors. `audio` passes 43 checks and fails one battle sound-on/off fingerprint comparison; replaying the unchanged HEAD settings and audio test produces the identical failure (`506485ce @45.1s` versus `bfdb1025 @47.2s`). No fingerprint was re-recorded. Screenshots and reports: `/workspace/artifacts/settings-audit-2026-12-01/`.
