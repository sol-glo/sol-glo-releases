# sol-glo.app

The website, served by GitHub Pages from this repository's `docs/` folder. It's static HTML and CSS with a few
scripts of its own, no tracking, no cookies, and nothing loaded from another site. The fonts, Inter, Sora and (on Home) Fraunces, are
served from `docs/fonts/` under the SIL Open Font License; see the OFL files beside them. They are cut down to Western European letters, punctuation and arrows (107 KB in place of 478): `python -m fontTools.subset <font> --unicodes="U+0020-007E,U+00A0-017F,U+0192,U+02C6,U+02DA,U+02DC,U+2010-2015,U+2018-201E,U+2020-2022,U+2026,U+2030,U+2032,U+2033,U+2039,U+203A,U+2044,U+20AC,U+2122,U+2190-2193,U+2212,U+2713,U+2715,U+FFFD" --flavor=woff2 --layout-features=kern,liga,calt,ccmp,locl,mark,mkmk --name-IDs=*`. A character outside these shows in the system's own font.

## Editing

- Page text lives in `site-src/pages/*.html`: a few header lines (`title`, `description`, `path`, and optionally
  `scripts`, `connect`, `robots`, and for Home `first`, `styles`, `media`, `wide`), a blank line, then the page's HTML. `build.py`'s docstring explains each header.
  The shared header, aurora and footer are in `site-src/layout.html`; the look is `docs/assets/site.css`.
- Files in `site-src/static/` are copied into `docs/` as they are: `assets/site.js`, the front's
  `assets/front-first.js` and `assets/front.js`, `assets/stages.js` for the part below it, and the Yahoo sign-in page's
  script, `oauth/yahoo-forward.js` (tests: `node --test site-src/tests/oauth_yahoo.test.mjs`).
- Then run `python site-src/build.py`, which writes `docs/`, `docs/sitemap.xml` and `docs/robots.txt`. Two locks keep
  every page free of anything from another site:
  - Each page carries a Content-Security-Policy. The browser loads only this site's own files and runs only the page's
    own script files. The only place a page may connect to is the GitHub API, for the version line.
  - The build checks against an allow-list. Every file a page, the layout, `site.css` or the favicon loads must be a
    path on this site. A link may go only to this site, support's mailto, or a host in `LINK_HOSTS`, matched exactly.
    Inline scripts, event handlers, frames, objects, embeds, forms, `<base>`, `<meta http-equiv>` and `@import` are
    refused, and the build stops.
- Tests: `python -m unittest discover -s site-src/tests` and `node --test site-src/tests/*.mjs`.

## The front of Home

The moving front is `<section id="front">` in `site-src/pages/1-home.html`, with `docs/assets/front.css`,
`site-src/static/assets/front-first.js` (runs in the head: can this browser play it, and which scene is the visitor's
hour), `site-src/static/assets/front.js` (the show) and the files in `docs/assets/front/`.

- **Weight.** First come the words, the app and one scene, that of the visitor's hour; each other scene comes before its
  turn. A scene has three cuts: whole (2560 x 1440), `-m` (1440 x 810) and `-p` for upright windows (its left three fifths).
- **Sound** plays only when asked for: `media-src 'self'` is in Home's Content-Security-Policy and in no other page's.
  "Soft Day" is there twice, as Ogg and as M4A for browsers without Ogg.
- **Stillness.** Less motion wished, or paused: everything stands. Out of sight or in a hidden tab nothing moves or plays.
  Without script, or without `front.js`, the page shows a scene, the words, the app's picture and the download.
- **The version.** `data-version` is filled in from the newest entry on What's new. `SINCE` at the top of `front.js` says
  from which version on the app does a thing: which song rain and fog play, and whether rain and snow fall behind the mail
  too. The show and its words follow by themselves; if a thing comes later than planned, only its number there moves.
- **No inline styles**, not in the page and not in what the script writes: the policy refuses them. Set them by `.style`.
- To look at one chapter: `/?h=19#weather` (the hour, then `open`, `hours`, `places`, `weather`, `hour`, `flight`, `song`
  or `all`).
- Fraunces is cut down to Western European letters, with its axes held to what the page uses (roman 380 to 600, italic
  600 to 640, all optical sizes), by `fontTools.varLib.instancer` and `fontTools.subset`; its license is beside it.

## Home, below the front

Eight stages, `<section class="band">` in `site-src/pages/1-home.html`: a title, a sentence or two, and pictures that take turns
or a small show in CSS. The look is `docs/assets/stages.css`, the turns are `site-src/static/assets/stages.js`. What a stage no
longer explains stands in Help: a line that leaves Home goes there first.

- **Stillness.** Nothing moves out of sight, in a hidden tab, after a press on Pause, or when less motion is wished.
- **A picture is asked for** only when its stage is near, or its turn comes.

## The version line and What's new

`assets/site.js` asks the GitHub API for the newest release and fills in any `data-release` element with the
version, date and file size. Without JavaScript, or if the API can't be reached, Home and Download keep the plain
line they were built with.

What's new (`/whats-new/`) is only the list written in `site-src/pages/9-whats-new.html`: it runs no script and
makes no request, because the GitHub releases carry no notes. Add each new version's entry there when it ships.
An entry says what is new and nothing else: no list of limits under it, and no address to write to. A test holds the page to both.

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
