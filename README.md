# SQI — Sourcing & Quality Inspection

Static website for sqi.com.tr (İzmit / Kocaeli).

- `WEB/` — the site itself (plain HTML/CSS/JS, no build step). Upload this folder's contents to the server root.
  - English at `/`, German `/de/`, Dutch `/nl/`, Turkish `/tr/`.
  - Internal links are relative with explicit `index.html`; only `404.html` uses root paths.
- `logo/` — logo concepts and generators.
  - `python logo/build_logos.py` — rebuilds the logo SVGs.
  - `python logo/build_site_assets.py` — rebuilds the site logo, favicons, app icons and `og-image.jpg` (needs Pillow and Chrome or Edge).

Local preview: `python -m http.server 8765 --directory WEB`
