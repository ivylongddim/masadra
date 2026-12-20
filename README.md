# MASADRA 瑪薩札
世界未完，聲音不止。

Official artist site for ShaoChi's original AI music project.
The first concept album: 萬般答案 / A Thousand Answers.

## Build and validate
Node.js 22 (no third-party runtime dependencies).
```sh
node build.mjs
node scripts/validate.mjs
```
Serve `dist/` with any static web server. Relative links support both a project subpath and a custom domain.

## GitHub Pages
1. Repository Settings → Pages → Build and deployment → Source: GitHub Actions.
2. Push/merge to main to trigger Validate and deploy MASADRA. A pull request runs validation only.
3. Confirm the GitHub Pages deployment succeeds, then add custom domain `masadra.shaochi.me` in Settings → Pages.
4. At DNS provider, add only CNAME `masadra` → `ivylongddim.github.io`; do not alter root domain or resume records. After DNS verification, enable Enforce HTTPS.
5. For future edits, change content and templates, run build and validation, and merge changes through a reviewed PR.

## Source
- content/album.mjs: album catalog and confirmed links.
- content/expanded.mjs: extended preface and creative reflections.
- templates/: approved visual layout and styles.
- dist/assets/: web-specific derivatives of confirmed artwork.
- dist/: static output; regenerated in CI.

Complete lyrics and unconfirmed streaming links are intentionally not published; update after verification. Personal originals and unreleased audio are not included.

## Analytics and search / AI discovery
- GA4 uses the personal portfolio source default `G-WRZT1W5JNW`, once per page; standard page views and project-specific music events. Custom events omit query strings and user-entered values. No ad personalization signals are requested.
- Canonical URLs, social metadata, schema.org identity graph and sitemap point to `https://masadra.shaochi.me/`. The canonical domain must resolve before public indexing is verified.
- `robots.txt` permits public crawling; `llms.txt` provides a concise catalog and verified source links. These supplement crawlable HTML and do not guarantee indexing, AI citations or rich results.
- FAQs and the analytics notice are visible on the homepage. The catalog remains the source of truth; keep release status and streaming links verified.
- Once deployed, check Google Analytics Realtime by hostname and submit `https://masadra.shaochi.me/sitemap.xml` in the appropriate Search Console property. No changes to portfolio repository or DNS records.
