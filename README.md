# Pankti corporate site

Single page marketing site for Pankti. Plain HTML, CSS and JavaScript with no framework and no
build step.

- Live: <https://www.pankti.site/>
- Apex: <https://pankti.site/> redirects to `www`
- Repository: `github.com/anantanandgupta/pankti-corp` (public)

This repository is self-contained. There is no parent project and no sibling folder.

## Quick start

Requires Node 20 or later. Nothing to install for the preview.

```bash
npm start
```

Open <http://localhost:8080/>.

- `PORT=4000 npm start` changes the port.
- `npm install` is needed only for the formatting scripts.
- If Node is unavailable, `python3 -m http.server 8080 --directory docs` serves the same folder. It
  does not send the content security policy, so use it only as a fallback.

## Publishing

`docs/` is the published root. GitHub Pages is set to "Deploy from a branch", branch `main`, folder
`/docs`.

| Branch  | Role                                  |
| ------- | ------------------------------------- |
| `main`  | Live. A merge here publishes the site |
| `stage` | Integration. Work lands here first    |

1. Commit and push on `stage`.
2. Merge `stage` into `main`.
3. Pages rebuilds `main` / `docs`, and the site updates shortly after.
4. Check the live page and the apex redirect.

Pages caches the page briefly, so a hard reload may be needed to see a change.

## Preview on the Pankti host

This machine runs Docker, Portainer and Nginx Proxy Manager. The `pankti_www` container mounts
`docs/` read-only and Nginx Proxy Manager serves it at <https://www.pankti.com/>.

`deploy/stack.yaml` records that stack, including its absolute host paths. On another machine, use
either the Node preview above or an equivalent container:

```bash
docker run --rm -p 13503:80 \
  -v "$PWD/docs:/usr/share/nginx/html:ro" \
  -v "$PWD/nginx.conf:/etc/nginx/conf.d/default.conf:ro" \
  nginx:alpine
```

`nginx.conf` is also the reference for the production security headers.

## Repository layout

```text
docs/                    published root
  index.html             the page
  assets/css/site.css    tokens, layout, components, responsive rules
  assets/js/site.js      masthead hairline and the line spacing lab
  assets/fonts/          Inter Variable, SIL Open Font License 1.1
  assets/brand/          wordmarks and logo mark
  assets/img/            WebP previews, favicons, social card
  CNAME                  www.pankti.site
  .nojekyll
  robots.txt
  sitemap.xml
assets-src/a4/           six 300 DPI source PNGs
scripts/serve.mjs        local preview server
scripts/export-images.sh regenerates the WebP derivatives
scripts/og-card.html     source for the social card
deploy/stack.yaml        Pankti host stack, absolute paths, example only
nginx.conf               host server block and header reference
package.json             preview and formatting scripts
AGENTS.md                instructions for agents working in this repository
```

Only `docs/` is published. Everything else is tooling.

## The page

One document, no navigation and no second page. Sections in order: hero, what Pankti is, six design
decisions, how a page becomes a product, a line spacing lab, studio notes, store link, footer.

Design tokens are at the top of `docs/assets/css/site.css`: cream canvas, ink text, amber accent,
Inter for UI and a system serif for display headings. Breakpoints at 640, 900 and 1160.

The content security policy blocks inline style and script, so all styling goes in the stylesheet.
`site.js` only adds the masthead hairline and the 6, 8 and 10 mm spacing demo.

## Images and social card

The page previews are WebP derivatives of the 300 DPI A4 exports in `assets-src/a4/`. Regenerate
them with:

```bash
./scripts/export-images.sh
```

Each source produces an 800 and a 1600 pixel wide copy. The script needs `sips` and `cwebp`, which
are available on macOS. The derivatives are committed, so the site works without running it.

The social card is rendered from `scripts/og-card.html` at 1200 by 630. On macOS with Chrome for
Testing:

```bash
"/Applications/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing" \
  --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1200,630 --user-data-dir="$(mktemp -d)" \
  --screenshot="$PWD/docs/assets/img/og-pankti.png" \
  "file://$PWD/scripts/og-card.html"
```

## Local server

`scripts/serve.mjs` serves `docs/` on `127.0.0.1` and mirrors the production headers, so a policy
mistake shows up locally:

- `Content-Security-Policy` identical to `nginx.conf`
- `X-Content-Type-Options`, `Referrer-Policy`
- `Cache-Control: no-store`
- dotfiles refused, directory listing disabled, path traversal refused
- correct content type for html, css, js, webp, png, svg, woff2, ico, json, xml and txt

## Checks

```bash
npm run format:check
curl -I http://localhost:8080/
curl -I https://www.pankti.site/
curl -I https://pankti.site/
curl -sSI https://pankti.site/some/path | grep -i location
```

View the page at 390x844, 768x1024 and 1440x900. Check that
`document.documentElement.scrollWidth` equals `clientWidth` at each width, that the spacing buttons
work from the keyboard, that reduced motion is respected, and that the page is complete with
JavaScript disabled.

## Domains and DNS

| Record  | Name  | Value                       |
| ------- | ----- | --------------------------- |
| CNAME   | `www` | `anantanandgupta.github.io` |
| A, AAAA | `@`   | GitHub Pages addresses      |

DNS is managed in Cloudflare, all records DNS only. GitHub Pages redirects the apex to `www`. The
apex mail records (MX to `mail.inpos.in`, SPF, DMARC, DKIM) are separate and must not be touched.

The local domain `www.pankti.com` resolves to `127.0.0.1` through dnsmasq and is served by Nginx
Proxy Manager. It exists only on the Pankti host.

## Placeholders

| Where         | Placeholder                  | Needs                          |
| ------------- | ---------------------------- | ------------------------------ |
| Footer        | `Bengaluru, India`           | Confirmed city                 |
| Footer        | `Pankti`                     | Legal name, if it differs      |
| Updates       | Month headings               | Real dates or confirmation     |
| Closing block | `https://store.pankti.site/` | That host does not resolve yet |

The contact address is `support@pankti.site`.
