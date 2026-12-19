"""Builds the static site in docs/ (served by GitHub Pages) from site-src/.

    python site-src/build.py

Each page in site-src/pages/ starts with header lines ("title: ...", "description: ...", "path: /download/", and
"draft: yes" for a page not yet approved, which shows a Draft banner), then a blank line, then its HTML body. The header,
the aurora and the footer come from layout.html, so they're the same on every page.

No scripts, no tracking, nothing from another site. Two locks make that so:
  1. layout.html carries a Content-Security-Policy, so the browser itself loads nothing from anywhere else.
  2. check() below is an allow-list: every file a page loads must be a path on this site, and a link may point only
     at this site, support's mailto, or a host in LINK_HOSTS (matched exactly). Scripts, handlers, frames, objects,
     embeds, forms, <base>, <meta http-equiv> (other than the CSP) and @import are refused. It runs over every page,
     layout.html and site.css; the build stops if anything fails.
  Tests: python -m unittest discover -s site-src/tests
"""
import html, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT.parent / "docs"
NAV = [("/", "Home"), ("/download/", "Download"), ("/help/", "Help"), ("/privacy/", "Privacy"), ("/terms/", "Terms"), ("/contact/", "Contact")]
DRAFT = ('<p class="draft" role="note"><strong>Draft.</strong> This page is not final and has not been approved. '
         'Nothing on it is a promise until it is.</p>\n')

CSP = "default-src 'self'; script-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"
CSP_META = f'<meta http-equiv="Content-Security-Policy" content="{CSP}">'
# Hosts a link (<a href>) may lead to. Matched exactly: "github.com" does not admit "github.com.evil.example".
LINK_HOSTS = {"github.com", "sol-glo.app", "account.microsoft.com", "myaccount.google.com", "developers.google.com",
              "support.microsoft.com", "help.yahoo.com", "login.yahoo.com"}
MAILTO = {"mailto:support@sol-glo.app"}

REFUSED = [(r"<\s*script\b", "a script"), (r"<\s*iframe\b", "a frame"), (r"<\s*frame\b", "a frame"),
           (r"<\s*object\b", "an <object>"), (r"<\s*embed\b", "an <embed>"), (r"<\s*applet\b", "an <applet>"),
           (r"<\s*base\b", "a <base>"), (r"<\s*form\b", "a form"), (r"<\s*portal\b", "a <portal>"),
           (r"\son[a-z]+\s*=", "an event handler"), (r"javascript\s*:", "a javascript: URL"),
           (r"vbscript\s*:", "a vbscript: URL"), (r"@import\b", "an @import")]
ATTR = re.compile(r"""(?<![\w-])(href|src|srcset|data|action|formaction|poster|xlink:href|background|ping)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)""", re.I)
TAG = re.compile(r"<\s*([a-z][\w:-]*)([^>]*)>", re.I)
CSS_URL = re.compile(r"""url\(\s*(["']?)([^"')]*)\1\s*\)""", re.I)

def local(url):
    """A path on this site (or a fragment): "/x", "#x". Not "//host"."""
    return (url.startswith("/") and not url.startswith("//") and "\\" not in url) or url.startswith("#")

def link_ok(url):
    if local(url) or url in MAILTO:
        return True
    m = re.fullmatch(r"https://([a-z0-9.-]+)(?:[/?#][^\s]*)?", url)
    return bool(m) and m.group(1) in LINK_HOSTS

def check(text, name, csp_ok=False):
    """The list of reasons `text` (HTML or CSS) may load or run something from elsewhere; empty when clean."""
    problems = [f"{name}: has {what}" for pattern, what in REFUSED if re.search(pattern, text, re.I)]
    for m in re.finditer(r"<\s*meta\b[^>]*http-equiv[^>]*>", text, re.I):
        if not (csp_ok and m.group(0) == CSP_META):
            problems.append(f"{name}: has a <meta http-equiv> ({m.group(0)[:60]})")
    for m in TAG.finditer(text):
        tag = m.group(1).lower()
        for am in ATTR.finditer(m.group(2)):
            attr, value = am.group(1).lower(), html.unescape(am.group(2).strip("\"'")).strip()
            if attr == "srcset":
                urls = [part.strip().split()[0] for part in value.split(",") if part.strip()]
            else:
                urls = [value]
            for url in urls:
                ok = link_ok(url) if (attr == "href" and tag == "a") else local(url)
                if not ok:
                    problems.append(f"{name}: <{tag} {attr}=\"{url[:80]}\"> leads off the site")
    for m in CSS_URL.finditer(text):
        if not local(html.unescape(m.group(2)).strip()):
            problems.append(f"{name}: url({m.group(2)[:80]}) leads off the site")
    return problems

def build():
    layout = (ROOT / "layout.html").read_text(encoding="utf-8")
    problems = check(layout, "layout.html", csp_ok=True)
    if CSP_META not in layout:
        problems.append("layout.html: the Content-Security-Policy meta is missing or changed")
    problems += check((OUT / "assets" / "site.css").read_text(encoding="utf-8"), "site.css")
    problems += check((OUT / "favicon.svg").read_text(encoding="utf-8"), "favicon.svg")
    for page in sorted((ROOT / "pages").glob("*.html")):
        head, body = page.read_text(encoding="utf-8").split("\n\n", 1)
        meta = dict(line.split(": ", 1) for line in head.splitlines())
        path = meta["path"]
        problems += check(head + "\n" + body, page.name)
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
