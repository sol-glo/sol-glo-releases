"""Builds the static site in docs/ (served by GitHub Pages) from site-src/.

    python site-src/build.py

Each page in site-src/pages/ starts with header lines ("title: ...", "description: ...", "path: /download/", and
"draft: yes" for a page not yet approved, which shows a Draft banner), then a blank line, then its HTML body. The header, the aurora and the footer come from layout.html, so they're the same on
every page. No scripts, no tracking, nothing from another site: the build refuses a page that has any.
"""
import html, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT.parent / "docs"
NAV = [("/", "Home"), ("/download/", "Download"), ("/help/", "Help"), ("/privacy/", "Privacy"), ("/terms/", "Terms"), ("/contact/", "Contact")]
DRAFT = ('<p class="draft" role="note"><strong>Draft.</strong> This page is not final and has not been approved. '
         'Nothing on it is a promise until it is.</p>\n')
FORBIDDEN = [r"<script", r"\son\w+\s*=", r"<iframe", r"https?://(?!github\.com/sol-glo/|sol-glo\.app|support\.microsoft\.com|help\.yahoo\.com|login\.yahoo\.com|account\.microsoft\.com)[\w.-]+/[^\s\"']*\.(js|css|woff2?|ttf|png|jpe?g|gif|svg|webp)"]

def build():
    layout = (ROOT / "layout.html").read_text(encoding="utf-8")
    problems = []
    for page in sorted((ROOT / "pages").glob("*.html")):
        head, body = page.read_text(encoding="utf-8").split("\n\n", 1)
        meta = dict(line.split(": ", 1) for line in head.splitlines())
        path = meta["path"]
        for pattern in FORBIDDEN:
            if re.search(pattern, body, re.I):
                problems.append(f"{page.name}: has {pattern!r} (no scripts, frames or third-party files)")
        nav = "\n".join(
            f'<li><a href="{href}"{" aria-current=\"page\"" if href == path else ""}>{label}</a></li>' for href, label in NAV)
        text = (layout.replace("{{title}}", html.escape(meta["title"]))
                      .replace("{{description}}", html.escape(meta["description"]))
                      .replace("{{nav}}", nav)
                      .replace("{{draft}}", DRAFT if meta.get("draft") == "yes" else "")
                      .replace("{{body}}", body.strip()))
        target = OUT / (path.strip("/") or ".") / "index.html" if not path.endswith(".html") else OUT / path.lstrip("/")
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(text, encoding="utf-8", newline="\n")
        print(f"{page.name} -> {target.relative_to(OUT.parent)}")
    if problems:
        print("\n".join(problems), file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    build()
