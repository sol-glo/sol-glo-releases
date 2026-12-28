"""Builds the static site in docs/ (served by GitHub Pages) from site-src/.

    python site-src/build.py

Each page in site-src/pages/ starts with header lines, a blank line, then its HTML body:

    title: ...              the <title> and the Open Graph title
    description: ...        the meta description
    path: /download/        where it is served ("/404.html" and "/oauth/yahoo.html" style paths are written as is)
    scripts: /a.js /b.js    optional: the page's own scripts (default /assets/site.js; "none" for none)
    connect: none           optional: the page may make no network request at all (default: the GitHub API only)
    robots: noindex         optional: kept out of search engines and the sitemap
    chrome: none            optional: no header or footer, and no link but to /help/ (the sign-in hand-back page)
    first: /a.js            optional: one small script that runs before the page is drawn (Home's front)
    styles: /a.css          optional: the page's own stylesheet, after site.css
    media: self             optional: the page may play this site's own sound files (default: none at all)
    wide: yes               optional: the page brings its own .wrap, so that a part of it may fill the window

  {{version}} in a page becomes the newest version on What's new, which is the one that is out.

The header, the aurora and the footer come from layout.html. Files in site-src/static/ are copied to docs/ as is.
No tracking and nothing from another site. Two locks make that so:
  1. Every page carries a Content-Security-Policy (csp() below): the browser loads only this site's own files, runs
     only the page's own script files, and talks to nothing but the GitHub API (or nothing at all).
  2. check() below is an allow-list: every file a page loads must be a path on this site, and a link may point only
     at this site, support's mailto, or a host in LINK_HOSTS (matched exactly). Inline scripts, handlers, frames,
     objects, embeds, forms, <base>, <meta http-equiv> (other than the CSP) and @import are refused. It runs over every
     page, layout.html, site.css and the favicon; the build stops if anything fails.
  Tests: python -m unittest discover -s site-src/tests   (and node --test site-src/tests/oauth_yahoo.test.mjs)
"""
import html, pathlib, re, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT.parent / "docs"
SITE = "https://sol-glo.app"
CHROME = re.compile(r"<!--chrome-->\n(.*?)<!--/chrome-->\n", re.S)
NAV = [("/", "Home"), ("/help/", "Help"), ("/whats-new/", "What's new"), ("/contact/", "Contact")]
API = "https://api.github.com"
# Hosts a link (<a href>) may lead to. Matched exactly: "github.com" does not admit "github.com.evil.example".
LINK_HOSTS = {"github.com", "peritune.com", "creativecommons.org", "sol-glo.app", "account.microsoft.com", "myaccount.google.com", "developers.google.com",
              "support.microsoft.com", "help.yahoo.com", "login.yahoo.com", "console.cloud.google.com", "support.google.com"}
MAILTO = {"mailto:support@sol-glo.app"}
CSP_META = '<meta http-equiv="Content-Security-Policy" content="{{csp}}">'
VERSION = re.compile(r"<h2>Sol-Glo (\d+\.\d+\.\d+)<")
LAYOUT_VALUES = {"{{url}}"}  # the canonical link, which build() fills with this site's own address

REFUSED = [(r"<\s*script\b", "a script"), (r"<\s*iframe\b", "a frame"), (r"<\s*frame\b", "a frame"),
           (r"<\s*object\b", "an <object>"), (r"<\s*embed\b", "an <embed>"), (r"<\s*applet\b", "an <applet>"),
           (r"<\s*base\b", "a <base>"), (r"<\s*form\b", "a form"), (r"<\s*portal\b", "a <portal>"),
           (r"\son[a-z]+\s*=", "an event handler"), (r"javascript\s*:", "a javascript: URL"),
           (r"vbscript\s*:", "a vbscript: URL"), (r"@import\b", "an @import")]
ATTR = re.compile(r"""(?<![\w-])(href|src|srcset|data|action|formaction|poster|xlink:href|background|ping)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)""", re.I)
TAG = re.compile(r"<\s*([a-z][\w:-]*)([^>]*)>", re.I)
CSS_URL = re.compile(r"""url\(\s*(["']?)([^"')]*)\1\s*\)""", re.I)


# What an unfinished merge leaves behind: the page would show it.
CONFLICT = re.compile(r"^(?:<{7} .*|={7}|>{7} .*)$", re.M)


def local(url):
    """A path on this site (or a fragment): "/x", "#x". Not "//host"."""
    return (url.startswith("/") and not url.startswith("//") and "\\" not in url) or url.startswith("#")


def link_ok(url):
    if local(url) or url in MAILTO:
        return True
    m = re.fullmatch(r"https://([a-z0-9.-]+)(?:[/?#][^\s]*)?", url)
    return bool(m) and m.group(1) in LINK_HOSTS


def check(text, name, layout=False):
    """The list of reasons `text` (HTML or CSS) may load or run something from elsewhere; empty when clean."""
    problems = [f"{name}: has {what}" for pattern, what in REFUSED if re.search(pattern, text, re.I)]
    for m in re.finditer(r"<\s*meta\b[^>]*http-equiv[^>]*>", text, re.I):
        if not (layout and m.group(0) == CSP_META):
            problems.append(f"{name}: has a <meta http-equiv> ({m.group(0)[:60]})")
    for m in TAG.finditer(text):
        tag = m.group(1).lower()
        for am in ATTR.finditer(m.group(2)):
            attr, value = am.group(1).lower(), html.unescape(am.group(2).strip("\"'")).strip()
            urls = [p.strip().split()[0] for p in value.split(",") if p.strip()] if attr == "srcset" else [value]
            for url in urls:
                ok = link_ok(url) if (attr == "href" and tag == "a") else local(url) or (layout and url in LAYOUT_VALUES)
                if not ok:
                    problems.append(f"{name}: <{tag} {attr}=\"{url[:80]}\"> leads off the site")
    for m in CONFLICT.finditer(text):
        problems.append(f"{name}: holds a merge conflict marker ({m.group(0)[:20]})")
    for m in CSS_URL.finditer(text):
        if not local(html.unescape(m.group(2)).strip()):
            problems.append(f"{name}: url({m.group(2)[:80]}) leads off the site")
    return problems


def bare_check(text, name):
    """A page with "chrome: none" may hold no link but to this site's Help, and no header or footer."""
    found = [a for a in re.findall(r"<a\b[^>]*>", text, re.I) if not re.fullmatch(r'<a href="/help/[\w#/-]*">', a)]
    found += re.findall(r"<(?:header|footer|nav)\b", text, re.I)
    return [f"{name}: a page without the header and footer may link only to /help/: {x}" for x in found]


def csp(scripts, connect, media=None):
    script_src = "'self'" if scripts else "'none'"
    return ("default-src 'none'; script-src " + script_src + "; style-src 'self'; img-src 'self'; font-src 'self'; "
            "connect-src " + ("'none'" if connect == "none" else API) + ("; media-src 'self'" if media == "self" else "") + "; object-src 'none'; base-uri 'none'; form-action 'none'")


def build():
    layout = (ROOT / "layout.html").read_text(encoding="utf-8")
    problems, sitemap = check(layout, "layout.html", layout=True), []
    if CSP_META not in layout:
        problems.append("layout.html: the Content-Security-Policy meta is missing or changed")
    static = ROOT / "static"
    for src in static.rglob("*"):
        if src.is_file():
            dst = OUT / src.relative_to(static)
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(src, dst)
    version = VERSION.search((ROOT / "pages" / "9-whats-new.html").read_text(encoding="utf-8")).group(1)
    for page in sorted((ROOT / "pages").glob("*.html")):
        head, body = page.read_text(encoding="utf-8").split("\n\n", 1)
        meta = dict(line.split(": ", 1) for line in head.splitlines())
        path = meta["path"]
        problems += check(head + "\n" + body, page.name)
        scripts = meta.get("scripts", "/assets/site.js").split()
        if scripts == ["none"]:
            scripts = []
        first, styles = meta.get("first", "").split(), meta.get("styles", "").split()
        for s in styles:
            if not re.fullmatch(r"/[\w/.-]+\.css", s) or not (OUT / s.lstrip("/")).is_file():
                problems.append(f"{page.name}: stylesheet {s!r} is not a file of this site")
            else:
                problems += check((OUT / s.lstrip("/")).read_text(encoding="utf-8"), s)
        for s in scripts + first:
            if not re.fullmatch(r"/[\w/.-]+\.js", s) or not (OUT / s.lstrip("/")).is_file():
                problems.append(f"{page.name}: script {s!r} is not a file of this site")
        nav = "\n".join(
            f'<li><a href="{href}"{" aria-current=\"page\"" if href == path else ""}>{label}</a></li>' for href, label in NAV)
        url = SITE + (path[:-5] if path.endswith(".html") and path != "/404.html" else path)
        robots = meta.get("robots", "index")
        text = (layout.replace("{{title}}", html.escape(meta["title"]))
                      .replace("{{description}}", html.escape(meta["description"]))
                      .replace("{{url}}", html.escape(url))
                      .replace("{{robots}}", '<meta name="robots" content="noindex">\n' if robots == "noindex" else "")
                      .replace("{{csp}}", csp(scripts, meta.get("connect"), meta.get("media")))
                      .replace("{{styles}}", "".join(f'<link rel="stylesheet" href="{s}">\n' for s in styles)
                               + "".join(f'<script src="{s}"></script>\n' for s in first))
                      .replace("{{main}}", "wide" if meta.get("wide") == "yes" else "wrap")
                      .replace("{{scripts}}", "".join(f'<script src="{s}" defer></script>\n' for s in scripts))
                      .replace("{{nav}}", nav)
                      .replace("{{body}}", body.strip().replace("{{version}}", version)))
        if meta.get("chrome") == "none":
            # A page that handles a sign-in code carries nothing else that navigates: no header, no footer,
            # and no link but to this site's Help.
            text = CHROME.sub("", text)
            problems += bare_check(text, page.name)
        text = CHROME.sub(lambda m: m.group(1), text)
        target = OUT / path.lstrip("/") if path.endswith(".html") else OUT / (path.strip("/") or ".") / "index.html"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(text, encoding="utf-8", newline="\n")
        if robots != "noindex" and path != "/404.html":
            sitemap.append(url)
        print(f"{page.name} -> {target.relative_to(OUT.parent)}")
    (OUT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"<url><loc>{html.escape(u)}</loc></url>\n" for u in sitemap) + "</urlset>\n", encoding="utf-8", newline="\n")
    (OUT / "robots.txt").write_text(f"User-agent: *\nDisallow: /oauth/\n\nSitemap: {SITE}/sitemap.xml\n", encoding="utf-8", newline="\n")
    for extra in ("assets/site.css", "favicon.svg"):
        problems += check((OUT / extra).read_text(encoding="utf-8"), extra)
    if problems:
        print("\n".join(problems), file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    build()
