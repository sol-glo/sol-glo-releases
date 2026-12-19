# sol-glo.app

The website, served by GitHub Pages from this repository's `docs/` folder. It's static HTML and CSS: no scripts, no
tracking, and nothing loaded from another site (the fonts, Inter and Sora, are served from `docs/fonts/` under the SIL
Open Font License; see the OFL files beside them).

## Editing

- Page text lives in `site-src/pages/*.html`: a few header lines (`title`, `description`, `path`), a blank line, then
  the page's HTML. The shared header, aurora and footer are in `site-src/layout.html`; the look is `docs/assets/site.css`
  (the colors and glass of the app's main-window mockup).
- Then run `python site-src/build.py`, which writes `docs/`. Two locks keep every page free of anything from another
  site: a Content-Security-Policy in `layout.html` (the browser loads only this site's own files and runs no scripts),
  and an allow-list in the build. Every file a page, the layout, `site.css` or the favicon loads must be a path on this
  site; a link may go only to this site, support's mailto, or a host in `LINK_HOSTS`, matched exactly. Scripts, event
  handlers, frames, objects, embeds, forms, `<base>`, `<meta http-equiv>` and `@import` are refused, and the build
  stops. Tests: `python -m unittest discover -s site-src/tests`.
- Every page not yet approved has `draft: yes` in its header, which shows the amber **Draft** banner. Mark approves
  the privacy policy and the terms before they go live; then remove `draft: yes` and rebuild.
- The download page shows "Coming soon" until the first release; its comment says what to swap.

## Going live (when Mark says DNS is set)

1. Add `docs/CNAME` containing `sol-glo.app`.
2. Repository Settings > Pages: deploy from the branch `main`, folder `/docs`; custom domain `sol-glo.app`; then
   Enforce HTTPS once the certificate is issued.
3. `docs/.nojekyll` must stay: without it, Pages skips folders starting with a dot, and `/.well-known/` would be lost.

## Microsoft's domain proof

`docs/.well-known/microsoft-identity-association.json` is the slot for Microsoft's publisher domain verification. Its
`applicationId` is all zeros until Mark has the app registration's Application (client) ID: replace it with that, and
Microsoft finds it at `https://sol-glo.app/.well-known/microsoft-identity-association.json`.

## Download link

The Download button points at
`https://github.com/sol-glo/sol-glo-releases/releases/latest/download/SolGlo-win-Setup.exe`, the installer name
Velopack gives the pack id `SolGlo` (the release workflow in the app's repository). It works once the first release is
published.
