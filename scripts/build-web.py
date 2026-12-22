#!/usr/bin/env python3
"""Collect the static game's dependencies into dist/site and dist/ashmark-web.zip.

--bundle: each page's run of script tags joined, in order, into one file of minified code (js/ashmark-<hash>.js), so a phone
fetches one file, not 400 (the review of 2026-12-20: 7.8 MB of source, a third of it comments). Needs Node and terser
(npm install --no-save terser@5; scripts/minify.cjs). Each file in it still runs as a script of its own (LOADER)."""
import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
SITE = DIST / "site"


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        # Preconnects and remote fonts are optional network resources.
        if tag == "script" and attrs.get("src"):
            self.paths.append(attrs["src"])
        if tag == "link" and attrs.get("rel") in {"stylesheet", "icon", "apple-touch-icon", "manifest"}:
            self.paths.append(attrs["href"])


def dependencies():
    pending = ["index.html", ".nojekyll", "sw.js", "prototype/Ashmark.html",
               "prototype/wiki.html", "prototype/manifest.webmanifest",
               "prototype/art/portrait/portraits.json",
               # Background painting and terrain caching use workers outside the script tags.
               "prototype/js/gfx/paintworker.js", "prototype/js/gfx/artkeepworker.js",
               # The graphics setting loads Three.js on demand.
               "prototype/vendor/three/three.min.js", "prototype/vendor/three/LICENSE"]
    for folder in ("characters", "pasts"):
        pending.extend(path.relative_to(ROOT).as_posix() for path in
                       (ROOT / "prototype/art/portrait/game" / folder).glob("*.webp"))
    files = set()
    while pending:
        name = pending.pop()
        if name in files:
            continue
        source = (ROOT / name).resolve()
        source.relative_to(ROOT)
        if not source.is_file():
            raise SystemExit(f"Missing deployment dependency: {name}")
        files.add(name)
        paths = []
        if source.suffix == ".html":
            parser = Links()
            parser.feed(source.read_text(encoding="utf-8"))
            paths = parser.paths
        elif name == "prototype/js/ui/icons.js":
            # Icon sheets are requested by the game relative to Ashmark.html.
            icons = re.findall(r"""["'](art/ui/[^"']+\.(?:png|svg|webp))["']""", source.read_text(encoding="utf-8"))
            pending.extend("prototype/" + path for path in icons)
        elif name == "engine/face arts/painted/painted-data.js":
            # The painted portraits' atlases are WebP files beside it, loaded by painted-engine.js, the PNGs for a browser
            # without WebP (painted-sheets.js, the same as data, is for a page opened from disk only)
            paths = re.findall(r'"(?:file|web)":"([^"]+\.(?:png|webp))"', source.read_text(encoding="utf-8"))
        elif name == "prototype/art/portrait/portraits.json":
            paths = [entry["game_file"] for entry in json.loads(source.read_text())["portraits"] if entry.get("game_file")]
        elif source.suffix == ".webmanifest":
            paths = [icon["src"] for icon in json.loads(source.read_text())["icons"]]
        elif source.suffix == ".css":
            # Read quoted data URLs as a whole, including embedded SVG filters.
            matches = re.findall(r"""url\(\s*(?:"([^"]*)"|'([^']*)'|([^'"()\s]+))\s*\)""",
                                 source.read_text(encoding="utf-8"))
            paths = [double or single or bare for double, single, bare in matches]
        for path in paths:
            url = urlsplit(path)
            if url.scheme or url.netloc or not url.path:
                continue
            target = (source.parent / unquote(url.path)).resolve()
            pending.append(target.relative_to(ROOT).as_posix())
    return sorted(files)


# A page's scripts: each tag, its local file (repository path) or None (inline, remote, async, defer or a module)
SCRIPT = re.compile(r"<script\b([^>]*)>(.*?)</script>", re.S | re.I)
BUNDLED_PAGES = ("prototype/Ashmark.html", "prototype/wiki.html")
# A file this large stays its own file between the joined ones (none today; the painted portraits' sheets were one till they
# became PNG files, 2026-12-20): the joined file is new with every change of the code, and a phone would fetch it all again
KEEP_APART = 1_000_000


def local_script(page, attrs):
    src = re.search(r"""\bsrc\s*=\s*["']([^"']+)["']""", attrs)
    if not src or re.search(r"\b(async|defer)\b|type\s*=\s*[\"']?module", attrs):
        return None
    url = urlsplit(src.group(1))
    if url.scheme or url.netloc:
        return None
    return (ROOT / page).parent.joinpath(unquote(url.path)).resolve().relative_to(ROOT).as_posix()


def runs(page, html):
    """The page's runs of local script tags, one after another with only space between: [(start, end, files)]."""
    out, cur = [], None
    for m in SCRIPT.finditer(html):
        f = local_script(page, m.group(1)) if not m.group(2).strip() else None
        if f and (ROOT / f).stat().st_size > KEEP_APART:
            f = None
        if f and cur and not html[cur[1]:m.start()].strip():
            cur[1] = m.end()
            cur[2].append(f)
        else:
            if cur:
                out.append(cur)
            cur = [m.start(), m.end(), [f]] if f else None
    if cur:
        out.append(cur)
    return [r for r in out if len(r[2]) > 1]


def minified(files):
    try:
        res = subprocess.run(["node", str(ROOT / "scripts/minify.cjs")], input=json.dumps(files), capture_output=True,
                             text=True, cwd=ROOT, check=False)
    except FileNotFoundError:
        raise SystemExit("--bundle needs Node (nodejs.org) and terser: npm install --no-save terser@5")
    if res.returncode:
        raise SystemExit("Minifying failed: " + res.stderr.strip())
    return json.loads(res.stdout)


# The joined file's head: each file's code (a string) run as a script of its own, in order, so the game's files keep what separate
# script tags give them (a later file's let, const or class not there yet: typeof X is 'undefined', not an error; an error stops
# only its own file), each named by its own path (sourceURL) in an error's stack. In a worker (gfx/paintworker.js boots the page's
# scripts) each is loaded the worker's way. ASHMARK_BUNDLE[its name]: the files in it (gfx/worldart.js, artkeep.js find their
# workers by it)
LOADER = ("'use strict';(self.ASHMARK_BUNDLE=self.ASHMARK_BUNDLE||{})[NAME]=FILES;(F=>{const W=typeof importScripts==='function';"
          "for(const[n,c]of F){const t=c+'\\n//# sourceURL='+n;if(W){const u=URL.createObjectURL(new Blob([t],{type:'text/javascript'}));"
          "try{importScripts(u)}finally{URL.revokeObjectURL(u)}}else{const s=document.createElement('script');s.text=t;"
          "(document.head||document.documentElement).appendChild(s);s.remove()}}})")


def bundles():
    """Each page's runs joined: {page: new html}, {bundle path: text}, the files now in a bundle."""
    pages, made, used = {}, {}, set()
    plan = {page: runs(page, (ROOT / page).read_text(encoding="utf-8")) for page in BUNDLED_PAGES}
    code = minified(sorted({f for rs in plan.values() for _, _, files in rs for f in files}))
    for page, rs in plan.items():
        html = (ROOT / page).read_text(encoding="utf-8")
        for start, end, files in reversed(rs):
            rels = [os.path.relpath(f, Path(page).parent).replace(os.sep, "/") for f in files]
            body = ",\n".join(json.dumps([r, code[f]], ensure_ascii=False) for r, f in zip(rels, files))
            name = "prototype/js/ashmark-" + hashlib.sha256(body.encode()).hexdigest()[:10] + ".js"
            text = (LOADER.replace("NAME", json.dumps(Path(name).name)).replace("FILES", json.dumps(rels, separators=(",", ":")))
                    + "([\n" + body + "\n]);\n")
            made[name] = text
            used.update(files)
            rel = Path(name).relative_to(Path(page).parent).as_posix()
            html = html[:start] + f'<script src="{rel}"></script>' + html[end:]
        pages[page] = html
    return pages, made, used


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--bundle", action="store_true", help="join and minify each page's scripts (needs Node and terser)")
    args = ap.parse_args()
    files = dependencies()  # Validate every required file before replacing output.
    pages, made, used = bundles() if args.bundle else ({}, {}, set())
    files = sorted(set(files) - used - set(pages) | set(made) | set(pages))
    if SITE.exists():
        shutil.rmtree(SITE)
    SITE.mkdir(parents=True)
    for name in files:
        target = SITE / name
        target.parent.mkdir(parents=True, exist_ok=True)
        if name in pages or name in made:
            target.write_text(pages.get(name) or made[name], encoding="utf-8", newline="")
        else:
            shutil.copyfile(ROOT / name, target)
    if made:
        size = sum(len(t.encode()) for t in made.values())
        print(f"Joined {len(used)} scripts into {len(made)} files ({size / 1e6:.1f} MB)")
    with ZipFile(DIST / "ashmark-web.zip", "w", ZIP_DEFLATED) as archive:
        for name in files:
            archive.write(SITE / name, name)
    print(f"Ready: {len(files)} files in dist/site; archive: dist/ashmark-web.zip")


if __name__ == "__main__":
    main()
