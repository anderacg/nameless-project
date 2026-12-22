#!/usr/bin/env python3
"""Stamp the pages' script and stylesheet links with a version tag: src="js/x.js?v=1a2b3c4d".

The tag is the file's own content (CRC-32, carriage returns left out, so a CRLF and an LF checkout agree).
A changed file gets a new address, so a reload fetches it at once instead of waiting for the host's cache
to run out; an unchanged file keeps its address and its cached copy.

It also writes the game page's asset list (<script id="gameassets"> in Ashmark.html): every other file the
game asks for while it runs (pictures, the painting workers, the 3D library), each with its stamp, so the
launch screen (prototype/js/core/boot.js) downloads them first and keeps them on the device.

Run it after changing any script or stylesheet, before committing:  python scripts/stamp-web.py
Check only (exit 1 if a tag is out of date):                         python scripts/stamp-web.py --check
"""
import importlib.util
import json
import os
import re
import sys
import zlib
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
PAGES = sorted((ROOT / "prototype").glob("*.html"))
# A local script, or a local stylesheet (the pages write these two forms only).
LINK = re.compile(r'(<script src="|<link rel="stylesheet" href=")([^"]+)(")')


def stamp(path):
    return "%08x" % zlib.crc32(path.read_bytes().replace(b"\r", b""))


def stamped(page, stale):
    local = []

    def tag(match):
        url = urlsplit(match.group(2))
        if url.scheme or url.netloc or not url.path:
            return match.group(0)
        target = (page.parent / unquote(url.path)).resolve()
        if not target.is_file():
            raise SystemExit(f"{page.name}: {url.path} is not a file")
        local.append(url.path)
        new = url.path + "?v=" + stamp(target)
        if new != match.group(2):
            stale.append(f"{page.name}: {url.path}")
        return match.group(1) + new + match.group(3)

    with open(page, encoding="utf-8", newline="") as f:
        text = f.read()
    return LINK.sub(tag, text), len(local)


# The game page's asset list: a JSON array, one entry a line.
ASSETS = re.compile(r'(<script type="application/json" id="gameassets">)(.*?)(</script>)', re.S)


def assets(page):
    """The files the game asks for while it runs, ["path", "stamp"] as the page names them: every file of the site
    (build-web.py's dependencies) that is not a page, a script or stylesheet of a page's own tags (stamped there),
    nor a PNG with a WebP beside it (asked for only by a browser without WebP)."""
    spec = importlib.util.spec_from_file_location("build_web", ROOT / "scripts/build-web.py")
    build = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(build)
    tagged = set()
    for other in PAGES:
        for _, path, _ in LINK.findall(other.read_text(encoding="utf-8")):
            url = urlsplit(path)
            if not (url.scheme or url.netloc):
                tagged.add((other.parent / unquote(url.path)).resolve())
    out = []
    for name in build.dependencies():
        path = ROOT / name
        if (path.suffix in ("", ".html") or path.parent == ROOT or path.resolve() in tagged
                or path.suffix == ".png" and path.with_suffix(".webp").is_file()):
            continue
        out.append([os.path.relpath(path, page.parent).replace(os.sep, "/"), stamp(path)])
    return out


def listed(page, text, stale):
    """The page's text with its asset list written anew (a page without one: as it is)."""
    block = ASSETS.search(text)
    if not block:
        return text
    nl = "\r\n" if "\r\n" in text else "\n"
    new = "[" + nl + ("," + nl).join(json.dumps(a, ensure_ascii=False, separators=(",", ":")) for a in assets(page)) + nl + "]"
    if new != block.group(2):
        stale.append(f"{page.name}: the asset list")
    return text[:block.start(2)] + new + text[block.end(2):]


def main():
    check = "--check" in sys.argv[1:]
    stale, total = [], 0
    for page in PAGES:
        text, count = stamped(page, stale)
        text = listed(page, text, stale)
        total += count
        if not check:
            with open(page, "w", encoding="utf-8", newline="") as f:
                f.write(text)
    if check and stale:
        print("\n".join(stale))
        raise SystemExit(f"{len(stale)} version tags out of date: run python scripts/stamp-web.py")
    print(f"{total} links in {len(PAGES)} pages: " + ("all current" if not stale else f"{len(stale)} stamped"))


if __name__ == "__main__":
    main()
