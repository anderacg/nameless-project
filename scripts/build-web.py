#!/usr/bin/env python3
"""Collect the static game's dependencies into dist/site and dist/ashmark-web.zip."""
import json
import re
import shutil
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
    pending = ["index.html", ".nojekyll", "prototype/Ashmark.html",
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


def main():
    files = dependencies()  # Validate every required file before replacing output.
    if SITE.exists():
        shutil.rmtree(SITE)
    SITE.mkdir(parents=True)
    for name in files:
        target = SITE / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / name, target)
    with ZipFile(DIST / "ashmark-web.zip", "w", ZIP_DEFLATED) as archive:
        for name in files:
            archive.write(SITE / name, name)
    print(f"Ready: {len(files)} files in dist/site; archive: dist/ashmark-web.zip")


if __name__ == "__main__":
    main()
