# Pankti corporate site

This repository is the Pankti corporate site. It is a standalone workspace: everything needed to
develop, preview and publish it is inside this folder. There is no parent project, no sibling
workspace and no build system.

Read this file before changing anything.

## What the site is

- One page: `docs/index.html`.
- Static HTML, CSS and JavaScript. No framework, bundler, router or second page.
- `docs/` is the published root. Everything outside `docs/` is tooling and is never served.
- Live at `https://www.pankti.site/`. The apex `pankti.site` redirects to `www`.

## Requirements

- Node 20 or later for the preview.
- Nothing else. No Docker and no `npm install` are needed to preview the site.
- Python 3 as a fallback if Node is unavailable.

## Preview

Two setups are supported. Which one you use depends on the machine, not on the branch, and neither
changes the site.

Pankti host with Docker and the local reverse proxy:

- The `pankti_www` container serves `docs/` at `https://www.pankti.com/`.
- If that host resolves locally, you are on this machine. Use it and do not run `npm start`.

Any other machine:

- Run `npm start` and open `http://localhost:8080/`.
- Use `PORT=4000 npm start` for another port.

Publishing is identical on both.

## Rules

- No implementation until the developer says `go ahead`. A description of a problem is not approval.
- Work on `stage`. Merge `stage` into `main` to publish. Never push to `main` directly.
- Do not change DNS, Pages settings or the custom domain without explicit instruction.
- Do not start the preview server for development. The developer runs it. A short-lived check is
  fine if it is stopped immediately.
- No em dashes in copy, comments or documentation.
- Geometry in copy is in millimetres.
- One page only. No navigation, no second page, no router.
- All styles live in `docs/assets/css/site.css`. No inline style or script, because the content
  security policy blocks both. Use the stylesheet, or CSSOM from `site.js`.
- UK spelling in copy.
- Plain, specific claims. Do not invent milestones, customers or numbers.

## Publishing

1. Commit on `stage` and push.
2. Merge `stage` into `main`.
3. GitHub Pages builds `main` / `docs`. The site updates within about a minute.
4. Verify `https://www.pankti.site/` and the apex redirect.

Pages caches briefly. Use a hard reload when checking a change.

## Repository layout

```text
docs/                    published root, served by Pages and by the local preview
  index.html
  assets/css/site.css
  assets/js/site.js
  assets/fonts/          Inter Variable, SIL Open Font License 1.1
  assets/brand/          wordmarks and logo mark
  assets/img/            WebP previews, favicons, social card
  CNAME                  www.pankti.site
  .nojekyll
  robots.txt
  sitemap.xml
assets-src/a4/           six 300 DPI source PNGs for the image pipeline
scripts/serve.mjs        local preview server, Node built-ins only
scripts/export-images.sh WebP derivatives from assets-src/a4
scripts/og-card.html     source for the social card
deploy/stack.yaml        original host stack, absolute paths, example only
nginx.conf               host server block and production header reference
package.json             preview and formatting scripts
```

## Assets

- `docs/assets/img/` holds the committed 800 and 1600 pixel WebP derivatives. They are what the
  page loads.
- `assets-src/a4/` holds the six 300 DPI sources used by the page.
- `scripts/export-images.sh` regenerates the derivatives. It needs `sips` and `cwebp`, so it runs on
  macOS. On other systems, adapt it to ImageMagick or use the committed derivatives.
- Fonts are self-hosted with the OFL licence beside them.
- The social card is rendered from `scripts/og-card.html` at 1200 by 630 with headless Chrome.

## Checks

- `npm run format:check` after `npm install`, or `npx prettier@3 --check .`.
- `curl -I http://localhost:8080/` while the preview runs, or `https://www.pankti.com/` on the host.
- View 390x844, 768x1024 and 1440x900. Check `document.documentElement.scrollWidth` equals
  `clientWidth`, the spacing buttons work from the keyboard, reduced motion is respected, and the
  page is complete with JavaScript disabled.
- Lighthouse accessibility, best practices and SEO should all be 100 before a release.

## Placeholders

| Where         | Placeholder                  | Needs                          |
| ------------- | ---------------------------- | ------------------------------ |
| Footer        | `Bengaluru, India`           | Confirmed city                 |
| Footer        | `Pankti`                     | Legal name, if it differs      |
| Updates       | Month headings               | Real dates or confirmation     |
| Closing block | `https://store.pankti.site/` | That host does not resolve yet |

The contact address is set to `support@pankti.site`.
