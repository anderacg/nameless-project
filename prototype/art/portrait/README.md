# Unit and character portraits

121 original PNG portraits: 101 unit IDs and 20 individually named founding lords. The four companion portraits have distinctive faces, ages, hair and expressions; the lords have personal faces, dress and faction details. Sources are 1254 × 1254. `hum_sword.png` is the unchanged approved style reference.

Open [index.html](index.html) to browse and filter the collection, including Companions and Lords. [portraits.json](portraits.json) maps IDs to names, races, tags, source files, dimensions, checksums and character identity notes.

`game/` keeps the legacy 256 × 256 WebP portraits, including the original named characters and corrected animal poses. `gamecopies.py` maintains those files and `js/data/unitportraits.js`. Full PNG sources stay in the art library. Portrait identity follows a lord's name through allegiance changes and captivity.

Animal composition: wolves, bears, boars, tigers, griffins and dragons use grounded quadruped poses with visible bodies and legs. Humanoids keep their bust portraits; other creatures retain anatomy suited to their species.

## Painted character and background artwork

`game/characters/` contains 36 local 384 × 384 WebP portraits. Named lords and companions use their own portraits in dialogue and character cards. Four hero portraits match specific race, gender and past combinations. Encounter cards and the boss HUD use the artwork of the named foe.

The twelve `town-` paintings show human, dwarf, elf, and orc civilians in everyday clothing. Dialogue and staff cards pick a matching portrait by race, gender, and trade. Children use civilian sprites. Military roles have their own portrait lookup.

`game/pasts/` contains the eight 720 × 267 WebP background scenes used by New Game and the legacy background chooser. Their [source illustrations](../concepts/hero-backgrounds/) are kept separately from the deployed copies.

The legacy portrait export script owns the files directly under `game/`. The deployment script includes the two subfolders with the game.
