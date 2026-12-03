# SEVRAN — Deployment & Operations Guide

SEVRAN is a zero-dependency, bilingual (`en` LTR / `fa` RTL) static portfolio built with semantic HTML5, modular CSS3, and Vanilla JavaScript.

## Architecture & Build Output

- Source files live in `index.html`, `404.html`, `favicon.svg`, `robots.txt`, and `assets/`.
- `node scripts/build.mjs` compiles a clean, reproducible `dist/` directory containing minified CSS and SVG assets, `index.html`, `404.html`, `robots.txt`, `_headers`, and unmodified `assets/js/` modules. Development-only files (`tests/`, `scripts/`, `.env*`, CI configs) are excluded from `dist/`.

## Environment Configuration

Copy `.env.example` to `.env` only when local overrides are needed (never commit `.env`):

- `NODE_ENV` — Runtime mode (`production` | `development`).
- `SITE_URL` — Optional public canonical origin without trailing slash (for example `https://sevran.dev`). When provided during build, `dist/index.html` receives `<link rel="canonical">` and `<meta property="og:url">`, `dist/sitemap.xml` is generated, and `dist/robots.txt` references the sitemap.
- `HOST` / `PORT` — Bind host and port for local `dist/` preview (`127.0.0.1:4175` by default).

## Commands

Run with `npm run <script>` (or `npm.cmd run <script>` on Windows PowerShell if script execution policy restricts `.ps1` wrappers):

- `npm run lint` — Validates JavaScript syntax, CSS brace balance, JSON configs, and JSON-LD.
- `npm test` — Runs the `node:test` suite covering bilingual parity, HTML i18n bindings, RTL/LTR switching, mobile drawer behavior, and project rendering security.
- `npm run build` — Produces the clean `dist/` bundle.
- `npm run security` — Scans for secret patterns, unsafe DOM sinks, `rel="noopener noreferrer"` attributes, and `dist/` leakage.
- `npm run preview` — Serves `dist/` locally with production security and caching headers.
- `npm run verify` — Executes `lint`, `test`, `build`, and `security` sequentially.

## Recommended Static Hosting Platforms

Because SEVRAN has no backend runtime or database, deploy `dist/` to any static edge CDN:

1. **Cloudflare Pages** (recommended for global edge + native `_headers` support):
   - Build command: `node scripts/build.mjs`
   - Build output directory: `dist`
2. **Vercel** (`vercel.json` preconfigured):
   - Import repository; `vercel.json` configures `buildCommand`, `outputDirectory`, and security/cache headers.
3. **Netlify** (`netlify.toml` + `_headers` preconfigured):
   - Build command: `node scripts/build.mjs`
   - Publish directory: `dist`
4. **GitHub Pages**:
   - Publish the contents of `dist/` (note: GitHub Pages does not apply `_headers` or `vercel.json` custom response headers).
