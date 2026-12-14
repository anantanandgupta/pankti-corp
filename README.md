# Pankti corporate site

Single page marketing site for Pankti. Plain HTML, CSS and JavaScript with no framework and no
build step. Published at `https://www.pankti.site/` from GitHub Pages, developed locally at
`https://www.pankti.com/`.

## URLs

| Target                       | Address                           |
| ---------------------------- | --------------------------------- |
| Local domain (HTTPS via NPM) | https://www.pankti.com/           |
| Public site (GitHub Pages)   | https://www.pankti.site/          |
| Apex redirect                | https://pankti.site/ (301 to www) |
| Container directly           | http://127.0.0.1:13503/           |

`pankti.com` is the local domain: every `*.pankti.com` name resolves to `127.0.0.1` through the
local dnsmasq resolver. `pankti.site` is the public domain.

## Repository and publishing

Repository: `github.com/anantanandgupta/pankti-corp` (public).

`docs/` is the published root. GitHub Pages is configured as "Deploy from a branch", branch `main`,
folder `/docs`. Everything outside `docs/` is tooling and is never served.

| Branch  | Role                                  |
| ------- | ------------------------------------- |
| `main`  | Live. A merge here publishes the site |
| `stage` | Integration. Work lands here first    |

To publish:

1. Commit and push on `stage`.
2. Merge `stage` into `main`.
3. Pages rebuilds `main` / `docs` and the site updates at `https://www.pankti.site/` shortly after.
4. Check the live page and the apex redirect.

The custom domain is set in the repository Pages settings, and `docs/CNAME` holds
`www.pankti.site`. The apex points at the GitHub Pages addresses and GitHub redirects it to `www`.
The apex mail records (MX, SPF, DMARC, DKIM) are separate and are not affected.

## Local serving

The `pankti_www` container from the `pankti_web` Portainer stack mounts `docs/` read-only at
`/usr/share/nginx/html` and `nginx.conf` at `/etc/nginx/conf.d/default.conf`. Nginx Proxy Manager
forwards `www.pankti.com` to `pankti_www:80` on `proxy-network`.

There is no watcher and no dev server. Edit a file and refresh the browser.

## Files

```text
docs/                    published root
  index.html             the page
  assets/css/site.css    tokens, layout, components, responsive rules
  assets/js/site.js      masthead hairline and the line spacing lab
  assets/fonts/          self-hosted Inter Variable (SIL Open Font License 1.1)
  assets/brand/          Pankti wordmarks and logo mark
  assets/img/            favicons, OG image and WebP page previews
  CNAME                  www.pankti.site
  .nojekyll              stops Jekyll processing on Pages
nginx.conf               local container server block
deploy/stack.yaml        source of truth for the pankti_web stack
scripts/export-images.sh regenerates the WebP previews from the A4 exports
scripts/og-card.html     source for the social card
```

## Images

The page previews are WebP derivatives of the 300 DPI A4 exports in
`pankti-extras/design-assets/templates-a4/`. Regenerate them after the templates change:

```bash
./scripts/export-images.sh
```

Each template produces an 800 and a 1600 pixel wide copy. The sources are never served.

The social card is generated from `scripts/og-card.html`, which sits outside the published folder.
Render it at 1200 by 630 with headless Chrome:

```bash
"/Applications/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing" \
  --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1200,630 --user-data-dir="$(mktemp -d)" \
  --screenshot="$PWD/docs/assets/img/og-pankti.png" \
  "file://$PWD/scripts/og-card.html"
```

## Editing rules

- Keep the page a single document. No navigation, no second page, no router.
- Keep all styles in `docs/assets/css/site.css`. The content security policy blocks inline style
  and script, including `style="..."` attributes in the HTML.
- Page geometry in copy is always in millimetres.
- No em dashes in copy, comments or documentation.
- Do not add files outside `docs/` to the page. They are not published.

## Placeholders

These values are deliberate placeholders and must be replaced:

| Where         | Placeholder                  | Needs                          |
| ------------- | ---------------------------- | ------------------------------ |
| Closing block | `hello@example.com`          | Real contact address           |
| Footer        | `hello@example.com`          | Real contact address           |
| Footer        | `Bengaluru, India`           | Confirmed city                 |
| Footer        | `Pankti`                     | Legal name, if it differs      |
| Updates       | Month headings               | Real dates or confirmation     |
| Closing block | `https://store.pankti.site/` | That host does not resolve yet |

The update entries describe real design decisions, but the month headings are placeholders.

## Checks

```bash
curl -I http://127.0.0.1:13503/
curl -I https://www.pankti.site/
curl -I https://pankti.site/
curl -sSI https://pankti.site/some/path | grep -i location
npx prettier --check docs/index.html docs/assets/css/site.css docs/assets/js/site.js
```

There is no `package.json` in this workspace, so `npx prettier` fetches Prettier on first use. The
foundry workspace already has it under `foundry-web/node_modules/.bin/prettier`.

View the page at 390x844, 768x1024 and 1440x900. Check that
`document.documentElement.scrollWidth` equals `clientWidth` at each width, that the spacing buttons
work from the keyboard, and that the page is complete with JavaScript disabled.
