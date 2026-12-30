#!/usr/bin/env python3
"""Inline app.js into index.html so the final page is one self-contained file."""
from pathlib import Path
import re

root = Path(__file__).resolve().parent
html = (root / "index.html").read_text(encoding="utf-8")
js = (root / "app.js").read_text(encoding="utf-8")
new_html, count = re.subn(
    r"(<script>\n).*?(\n</script>\n</body>)",
    lambda m: m.group(1) + js + m.group(2),
    html,
    flags=re.S,
)
if count != 1:
    raise SystemExit(f"Expected one inline script block, found {count}")
(root / "index.html").write_text(new_html, encoding="utf-8")
print(f"Built index.html ({len(new_html):,} chars)")
