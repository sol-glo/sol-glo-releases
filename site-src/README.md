# sol-glo.app

The website, served by GitHub Pages from this repository's `docs/` folder. It's static HTML and CSS with two small
scripts of its own, no tracking, no cookies, and nothing loaded from another site. The fonts, Inter and Sora, are
served from `docs/fonts/` under the SIL Open Font License; see the OFL files beside them. They are cut down to Western European letters, punctuation and arrows (107 KB in place of 478): `python -m fontTools.subset <font> --unicodes="U+0020-007E,U+00A0-017F,U+0192,U+02C6,U+02DA,U+02DC,U+2010-2015,U+2018-201E,U+2020-2022,U+2026,U+2030,U+2032,U+2033,U+2039,U+203A,U+2044,U+20AC,U+2122,U+2190-2193,U+2212,U+2713,U+2715,U+FFFD" --flavor=woff2 --layout-features=kern,liga,calt,ccmp,locl,mark,mkmk --name-IDs=*`. A character outside these shows in the system's own font.

## Editing

- Page text lives in `site-src/pages/*.html`: a few header lines (`title`, `description`, `path`, and optionally
  `scripts`, `connect`, `robots`), a blank line, then the page's HTML. `build.py`'s docstring explains each header.
  The shared header, aurora and footer are in `site-src/layout.html`; the look is `docs/assets/site.css`.
- Files in `site-src/static/` are copied into `docs/` as they are: `assets/site.js`, and the Yahoo sign-in page's
  script, `oauth/yahoo-forward.js` (tests: `node --test site-src/tests/oauth_yahoo.test.mjs`).
- Then run `python site-src/build.py`, which writes `docs/`, `docs/sitemap.xml` and `docs/robots.txt`. Two locks keep
  every page free of anything from another site:
  - Each page carries a Content-Security-Policy. The browser loads only this site's own files and runs only the page's
    own script files. The only place a page may connect to is the GitHub API, for the version line.
  - The build checks against an allow-list. Every file a page, the layout, `site.css` or the favicon loads must be a
    path on this site. A link may go only to this site, support's mailto, or a host in `LINK_HOSTS`, matched exactly.
    Inline scripts, event handlers, frames, objects, embeds, forms, `<base>`, `<meta http-equiv>` and `@import` are
    refused, and the build stops.
- Tests: `python -m unittest discover -s site-src/tests`.

## The version line and What's new

`assets/site.js` asks the GitHub API for the newest release and fills in any `data-release` element with the
version, date and file size. Without JavaScript, or if the API can't be reached, Home and Download keep the plain
line they were built with.

What's new (`/whats-new/`) is only the list written in `site-src/pages/9-whats-new.html`: it runs no script and
makes no request, because the GitHub releases carry no notes. Add each new version's entry there when it ships.

## Download link

Every Download button points at
`https://github.com/sol-glo/sol-glo-releases/releases/latest/download/SolGlo-win-Setup.exe`. That is the installer
name Velopack gives the pack id `SolGlo`, so the link always gets the newest release, with no version written in it.
The portable zip is `.../latest/download/SolGlo-win-Portable.zip`.

## Going live

1. `docs/CNAME` holds `sol-glo.app`.
2. Repository Settings > Pages: deploy from the branch `main`, folder `/docs`; custom domain `sol-glo.app`; then
   Enforce HTTPS once the certificate is issued.
3. `docs/.nojekyll` must stay: without it, Pages skips folders starting with a dot, and `/.well-known/` would be lost.

## Microsoft's domain proof

`docs/.well-known/microsoft-identity-association.json` is Microsoft's publisher domain verification. Its
`applicationId` is the Sol-Glo app registration's Application (client) ID, which is public by design. Microsoft finds
it at `https://sol-glo.app/.well-known/microsoft-identity-association.json`. The file lives only in docs/ (the build
does not write it); site-src/tests/test_domain_proof.py checks its shape.
