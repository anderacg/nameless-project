# Desktop main-menu background

2026-12-01: implemented the approved epic kingdom direction as a local static WebP (`prototype/art/ui/menu-world.webp`). A dawn valley, castle, bridge, mountains and traveler establish adventure; darker woodland at the left supports the existing menu. CSS uses centered cover cropping with a plum shade behind the buttons. The scene has no animation, procedural scene allocation or remote image request. Title and emblem still use their existing small static canvases; phone menu, button actions and keyboard navigation are retained.

Source: generated final export `/workspace/generated_images/exec-bcf7d52b-dabb-464d-9484-3e4586bf3876.png`; runtime WebP uses quality 91. Validation: targeted `mainmenu` and desktop/phone layout checks.

Validation result: desktop (1600 × 900) and portrait phone (390 × 844) reviewed; desktop loads the local background with no scene allocated and no world generated. The `mainmenu` suite passes 26 assertions; its final error assertion reports an unrelated `genSketch` failure at `world/worldgen.js:1037` while opening the world preview (the preceding loop is swallowed by an inline comment on line 1035). No generator code or fingerprints were changed.
