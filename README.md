# Pankti corporate site

Single page marketing site for Pankti, served at `https://www.pankti.com/` through the local
Nginx Proxy Manager. Plain HTML, CSS and JavaScript. There is no framework, no build step and no
router: `index.html` is the whole page and the workspace root is the document root.

## URLs

| Target                       | Address                 |
| ---------------------------- | ----------------------- |
| Local domain (HTTPS via NPM) | https://www.pankti.com/ |
| Container directly           | http://127.0.0.1:13503/ |

`pankti.com` is the local domain: every `*.pankti.com` name resolves to `127.0.0.1` through the local
dnsmasq resolver. `pankti.site` is the public domain, and nothing in this workspace is published
there yet. TLS is terminated by Nginx Proxy Manager using certificate 22, `*.pankti.com local CA`.

The Foundry is currently served at `www.pankti.site`. The plan is for it to move to
`foundry.pankti.site` later, after which this site takes `www.pankti.site`. No move, DNS record or
hosting change has been made. The canonical link, `og:url` and `og:image` stay on the local domain
until the site is published.

The site is served by the `pankti_www` container from the `pankti_web` Portainer stack. The
workspace is bind-mounted read-only at `/usr/share/nginx/html`, and `nginx.conf` is mounted at
`/etc/nginx/conf.d/default.conf`. There is no watcher: edit a file, refresh the browser.

## Files

```text
index.html               the page
assets/css/site.css      tokens, layout, components, responsive rules
assets/js/site.js        masthead hairline and the line spacing lab
assets/fonts/            self-hosted Inter Variable (SIL Open Font License 1.1)
assets/brand/            Pankti wordmarks copied from foundry-web
assets/img/              favicons, OG image and the WebP page previews
nginx.conf               server block mounted into the container
deploy/stack.yaml        source of truth for the pankti_web stack
scripts/export-images.sh regenerates the WebP previews from the A4 exports
```

## Images

The page previews are WebP derivatives of the 300 DPI A4 exports in
`pankti-extras/design-assets/templates-a4/`. Regenerate them after the templates change:

```bash
./scripts/export-images.sh
```

Each template produces an 800 and a 1600 pixel wide copy. The sources are never served.

The social card is generated from `scripts/og-card.html`, which is kept out of the public tree by
the 404 rule in `nginx.conf`. Render it at 1200 by 630 with headless Chrome:

```bash
"/Applications/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing" \
  --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1200,630 --user-data-dir="$(mktemp -d)" \
  --screenshot="$PWD/assets/img/og-pankti.png" \
  "file://$PWD/scripts/og-card.html"
```

## Editing rules

- Keep the page a single document. No navigation, no second page, no router.
- Keep all styles in `assets/css/site.css`. The content security policy blocks inline style and
  script, including `style="..."` attributes in the HTML.
- Page geometry in copy is always in millimetres.
- No em dashes in copy, comments or documentation.

## Placeholders

These values are deliberate placeholders and must be replaced before the site is published:

| Where         | Placeholder                  | Needs                                                      |
| ------------- | ---------------------------- | ---------------------------------------------------------- |
| Closing block | `hello@example.com`          | Real contact address                                       |
| Footer        | `hello@example.com`          | Real contact address                                       |
| Footer        | `Bengaluru, India`           | Confirmed city                                             |
| Footer        | `Pankti`                     | Legal name, if it differs                                  |
| Updates       | Month headings               | Real dates or confirmation                                 |
| Closing block | `https://store.pankti.site/` | Confirm it is the public store, which does not resolve yet |

The update entries describe real design decisions, but the month headings are placeholders.

## Stack

The stack is deployed through Portainer as `pankti_web` from `deploy/stack.yaml`. The container
joins `proxy-network`, so Nginx Proxy Manager forwards to `pankti_www:80` by container name. Port
`13503` is published only for direct checks.

If `deploy/stack.yaml` changes, update the Portainer stack with the same content. The file is the
source of truth; Portainer holds the live copy.

## Checks

```bash
curl -I http://127.0.0.1:13503/
curl -I --resolve www.pankti.com:443:127.0.0.1 https://www.pankti.com/
npx prettier --check index.html assets/css/site.css assets/js/site.js
```

There is no `package.json` in this workspace, so `npx prettier` fetches Prettier on first use. The
foundry workspace already has it under `foundry-web/node_modules/.bin/prettier`.

View the page at 390x844, 768x1024 and 1440x900. Check that `document.documentElement.scrollWidth`
equals `clientWidth` at each width, that the spacing buttons work from the keyboard, and that the
page is complete with JavaScript disabled.
