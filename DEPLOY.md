# Deploy Ashmark

Ashmark runs on a static host with no backend, Node dependencies or build tools.
The repository root now has an `index.html` that opens the game. All paths are
relative, so repository subpaths such as GitHub Pages work too.

## Upload only the game

Run from the repository root with Python 3:

```sh
python3 scripts/build-web.py
```

Upload the **contents** of `dist/site/` to your host's publishing directory, or
extract `dist/ashmark-web.zip` there. `index.html` must be at that directory's
top level. Keep the `prototype/` and `engine/` folders together; uploading only
`prototype/` will leave out the renderer. The package includes the current
working code, terrain workers, styles, UI icon sheets, home-screen manifest,
wiki and the local Three.js library and license. Open `index.html?view=3d&menu` to check the 3D build
without starting a new campaign. Tests, design docs,
reference art and development tools are excluded.

For Netlify manual deployment, drag the `dist/site` folder into its deploy UI.
For Cloudflare Pages, use Direct Upload with the site folder or ZIP.

## One joined file for the scripts (`--bundle`)

```sh
npm install --no-save --no-package-lock terser@5.31.6   # once; needs Node (nodejs.org)
python3 scripts/build-web.py --bundle
```

The same package, but each page's ~420 script tags are joined, in their order, into
`js/ashmark-<code>.js` files, each script minified on its own (`scripts/minify.cjs`):
a phone fetches 2 files instead of 419. Measured 2026-12-20, `Ashmark.html`'s game code
was 9.1 MB in 418 files (3.5 MB gzipped) and is now 5.8 MB in 2 files (2.0 MB gzipped).
Each script in a joined file still runs as a script of its own, in order, as its tag
did: the game's code reads later files' names with `typeof` while it loads, which one
long script would refuse.
The painted portraits' atlases are lossless WebP files (`engine/face arts/painted/*.webp`, 8.0 MB;
the PNG masters, 14 MB, ship too, fetched only by a browser that cannot read WebP),
fetched beside the code and kept by the browser on their own, so a change to the code
does not make a phone fetch them again (till 2026-12-20 they were 18.7 MB of base64 in
`painted-data.js`, a script every page and every map-painting worker read).
The name of a joined file is its content's code, so it needs no `?v=` tag. An error
shown in the game still names the file it came from, with the column (`main.js` `loopWhere`).

## GitHub Pages through GitHub Actions

`.github/workflows/site.yml` builds the joined package on every push to `codex` and
opens its pages in a browser (`scripts/site-smoke.cjs`): it fails on an error while they load.
It publishes it only once **Settings → Pages → Build and deployment → Source** is
**GitHub Actions**; until then it is only built, as a check, and Pages keeps serving
the branch as it is (below). Switch back to "Deploy from a branch" to undo.

## GitHub Pages from the repository

Push the desired version, then select that branch and `/ (root)` under
Settings → Pages → Deploy from a branch. No build command is needed. Open
the resulting site URL; the root index opens Ashmark automatically.

## Version tags

A static host lets a browser keep each file for a while (GitHub Pages: ten
minutes), so a reload could still run old scripts. Each script and stylesheet
link in `prototype/*.html` therefore ends with a tag made from the file's
content, such as `js/main.js?v=1a2b3c4d`. A changed file has a new address and
is fetched at once; an unchanged file keeps its cached copy.

After changing any script or stylesheet, stamp the pages before committing:

```sh
python3 scripts/stamp-web.py          # write the tags
python3 scripts/stamp-web.py --check  # only report tags out of date
```

After a deploy, reload the page once: the reload fetches the page itself, and
the page names the new files. The title's foot shows `Build`, its day and a
six-character code made from all the tags; the code changes with every build.
The two painter workers and the Three.js library are loaded by name from the
scripts and carry no tag: over plain HTTP a change to one of those three files
can still take ten minutes to arrive. Over HTTPS they are stamped in the page's
asset list and arrive with the next launch ("Kept on the device").

## Preview the exact package locally

```sh
python3 -m http.server 8000 --bind 0.0.0.0 --directory dist/site
```

On a phone using the same Wi-Fi, visit `http://YOUR-PC-IP:8000/` and use landscape
mode. Allow port 8000 through your computer's firewall if needed.

Use HTTPS for the hosted version and home-screen installation. The game stores
saves in that browser on that site's origin; changing domains or switching
browsers does not transfer saves. Google Fonts is optional and falls back to
local fonts.

## Kept on the device

Over HTTPS the launch screen downloads every file the game uses (scripts,
stylesheets, pictures, the painting workers, Three.js: about 40 MB the first
time, 35 of it pictures) and keeps it in the browser's cache storage; `sw.js`, at the site's top,
answers the game from there. The next launch downloads nothing and works
without a network. After a deploy the page is fetched first, only the changed
files are downloaded, and the old ones are dropped. If the page has not come
in 4 seconds, the kept build starts instead.

- `sw.js` must stay beside `index.html`; `scripts/build-web.py` copies it.
- A file is kept only if its bytes give its stamp, so stamps out of date keep
  nothing: the game still starts, from the network, as before.
- Run `python3 scripts/stamp-web.py` after changing a picture too: it writes
  the asset list in `prototype/Ashmark.html`, each file with its stamp.
- A local server is plain HTTP, where nothing is kept. Add `?cache=1` to try
  it there, and `?cache=0` to remove the worker and everything it kept.
- Check it in a real browser: `node scripts/cache-check.cjs` (the repository)
  or `node scripts/cache-check.cjs dist/site` (the built package).
- iOS Safari may clear a site's storage after seven days without a visit. A
  game added to the home screen keeps it.
