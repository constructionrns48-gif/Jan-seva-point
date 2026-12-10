#!/usr/bin/env python3
"""Refresh <lastmod> in sitemap.xml from each page's last *content* change.

The site bumps a cache/build token (e.g. 20261210-3) in every HTML file on each
release, so the last commit date is not a usable lastmod: it would mark all 224
pages as changed on every release. This script ignores those tokens and takes
the date of the most recent commit that actually changed a page.

Only <lastmod> values are touched: URLs are never added, removed or reordered.
Run from the repository root. Safe to run repeatedly; it is a no-op when the
dates already match.
"""
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITEMAP = ROOT / "sitemap.xml"
SITE = "https://jansevapoint.shop/"
VERSION_TOKEN = re.compile(r"\b\d{8}-\d+\b")
MAX_COMMITS = 40


def git(*args: str) -> str:
    return subprocess.run(
        ["git", *args], cwd=ROOT, capture_output=True, text=True, check=True
    ).stdout


CHROME = re.compile(r"<(header|nav)\b[\s\S]*?</\1>", re.I)


def normalise(text: str) -> str:
    """Strip release tokens and site-wide chrome so only page content counts."""
    text = CHROME.sub("", text)
    return VERSION_TOKEN.sub("V", text)


def blob(rev: str, path: str) -> str | None:
    try:
        return git("show", f"{rev}:{path}")
    except subprocess.CalledProcessError:
        return None


def content_change_date(path: str) -> str | None:
    """Date of the newest commit whose version of `path` differs from its parent's."""
    log = git("log", f"--max-count={MAX_COMMITS}", "--format=%H %cs", "--", path).strip()
    rows = [line.split() for line in log.splitlines() if line.strip()]
    if not rows:
        return None
    current = normalise(blob(rows[0][0], path) or "")
    for i in range(len(rows) - 1):
        parent = normalise(blob(rows[i + 1][0], path) or "")
        if parent != current:
            return rows[i][1]
        current = parent
    return rows[-1][1]


def main() -> int:
    text = SITEMAP.read_text(encoding="utf-8")
    entries = re.findall(r"<url>.*?</url>", text, re.S)
    if not entries:
        print("no <url> entries found", file=sys.stderr)
        return 1

    changed = 0
    unresolved: list[str] = []

    def fix(match: re.Match) -> str:
        nonlocal changed
        block = match.group(0)
        loc = re.search(r"<loc>(.*?)</loc>", block)
        if not loc:
            return block
        url = loc.group(1).strip()
        if not url.startswith(SITE):
            return block
        rel = url[len(SITE):].split("?")[0].split("#")[0]
        if not rel or rel.endswith("/"):
            rel = (rel + "index.html") if rel else "index.html"
        if not (ROOT / rel).exists():
            unresolved.append(rel)
            return block
        date = content_change_date(rel)
        if not date:
            unresolved.append(rel)
            return block
        new_block, n = re.subn(r"<lastmod>.*?</lastmod>", f"<lastmod>{date}</lastmod>", block)
        if n == 0:
            new_block = block.replace("</loc>", f"</loc><lastmod>{date}</lastmod>", 1)
        if new_block != block:
            changed += 1
        return new_block

    updated = re.sub(r"<url>.*?</url>", fix, text, flags=re.S)
    if updated != text:
        SITEMAP.write_text(updated, encoding="utf-8")

    print(f"entries: {len(entries)}, lastmod changed: {changed}")
    if unresolved:
        print("no date resolved for: " + ", ".join(sorted(set(unresolved))), file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
