# Ashford Crossing

Open `ashford-3d/index.html` in a WebGL-enabled browser. No install or server is needed. This standalone Three.js scene uses the enlarged stronghold, village and 13 animated characters. The main Ashmark game has a separate entry point.

For static hosting, serve the `ashford-3d` folder with its `vendor` directory or use the single-file build below.

Tap or click to walk. Drag to orbit or tilt. Pinch or scroll to zoom. On a keyboard use WASD or the arrows to move, Q and E to turn, C for a character close-up, N for night, and R to reset the camera.

Use the arrows beside the character name or the [ and ] keys to cycle through all 13 characters. To resume controlling the hero, exit the close-up with C or the character button.

The castle button (F) returns to the stronghold. The home button (R) returns to the bridge. Tap the yard beyond the open gate to enter. Four guards patrol the grounds and four archers walk the walls. The keep interior and wall stairs are scenery.

## Editing

Edit `stronghold.js` for the walls and patrol routes, `characters.js` for the 3D rigs, outfits and pixel shading, `game.js` for the scene or `index.html` for the interface. From `ashford-3d`, use Node.js to bundle the scene into one offline file at `dist/index.html`.

    node build.cjs

The baked meshes and pixel textures are in `assets.js`. The `vendor` folder includes Three.js and its MIT license. No install is needed for the normal build.

## Optional asset extraction

The extractor depends on Ashmark's original engine scripts at revision 3e1c4800. Only use this to replace `assets.js` with a new bake. Install Playwright and its Chromium browser first.

    npm install playwright
    npx playwright install chromium
    node bake.cjs /path/to/3e1c4800/engine
    node build.cjs
