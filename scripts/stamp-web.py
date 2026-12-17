#!/usr/bin/env python3
"""Stamp the pages' script and stylesheet links with a version tag: src="js/x.js?v=1a2b3c4d".

The tag is the file's own content (CRC-32, carriage returns left out, so a CRLF and an LF checkout agree).
A changed file gets a new address, so a reload fetches it at once instead of waiting for the host's cache
to run out; an unchanged file keeps its address and its cached copy.

Run it after changing any script or stylesheet, before committing:  python scripts/stamp-web.py
Check only (exit 1 if a tag is out of date):                         python scripts/stamp-web.py --check
"""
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


def main():
    check = "--check" in sys.argv[1:]
    stale, total = [], 0
    for page in PAGES:
        text, count = stamped(page, stale)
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
