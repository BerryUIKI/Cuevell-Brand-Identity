# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

Cuevell Brand Identity v1.0 and the Cuevell Product Design System (Desktop 1.0): brand assets, design tokens, an offline brand specimen, and interactive design studies for every Desktop surface (Home, Chat, Native, Canvas, Agent, Creative Library, Models, Settings) plus a 13-page landscape Product Design System guide/PDF.

This is a **design reference repository, not application code**. It contains no build system and no application runtime. The studies are local, browser-based interaction prototypes with fictional/sample data — no sign-in, uploads, generation, billing, inference or durable storage. The application implementation lives in the sibling repo `Cuevell` (see `design-system/ENGINEERING.md` for implementation gaps and linked PRs/issues).

Authoritative docs: `README.md` (brand guidelines, graphic selection, color, typography, production commands), `DEVELOPERS.md` (asset selection, web integration, handoff checks), `design-system/README.md` (surfaces, foundations, review gates), `design-system/ENGINEERING.md` (engineering handoff: what is implemented vs. remaining gaps), `design-system/desktop/HANDOFF.md` (Models/Settings handoff and confirmed Settings decisions), and each study's `design-system/<study>/README.md`.

## Branches

- `main` — brand identity 1.0 only (assets, tokens, specimen, handbook).
- `design/models-settings` — the cumulative **design baseline** (current checkout branch): all eight Desktop studies, the connected shell, and the Product Design System. Design work branches from and targets this branch (PRs #3–#6 all merged into it), not `main`. Sync and keep it current before design work.

## Commands

There is no `package.json`. Tooling is Python + shell; `uv run` pulls dependencies on demand (uv is not installed on every machine — fall back to a venv with the same packages if needed).

Brand production (run from the repository root):

```bash
uv run --with fonttools --with uharfbuzz --with resvg-py python export.py   # regenerate logo/mark/icon SVGs from the Manrope study
python package_icons.py                 # regenerate icon PNG/ICO/ICNS exports
uv run --with fonttools --with uharfbuzz --with resvg-py python applications.py   # application artwork (banner, social, poster, desktop)
python contrast.py                      # check all 12 light/dark fg/bg pairings from tokens.css (≥4.5:1) — stdlib only
uv run --with fonttools --with uharfbuzz --with resvg-py python crops.py      # crop studies
uv run --with reportlab --with fonttools --with resvg-py --with pypdf python book.py   # build the 16:9 brand handbook PDF
python bundle.py                        # build + verify the standalone asset ZIP (SHA256SUMS, link check)
```

Design-system review and export (Playwright + Chrome/Edge):

```bash
cd design-system && python review_shell.py        # connected Desktop: navigation, tabs, theme, drafts, recovery
python export_product.py                          # regenerate Cuevell-Product-Design-System-1.0.pdf from product.html (13 articles)
cd desktop && python review.py                    # Models + Settings study; BROWSER=chrome|msedge, CAPTURE=1 to rewrite 15 PNGs
cd home && python review.py                       # (same pattern for chat, native, canvas, work, library)
python review.py                                  # repository root: static brand specimen
```

`contrast.py` runs with plain `python3` (stdlib only). The other scripts need Playwright (`python -m playwright install` or `uv run --with playwright`) and a Chrome/Edge channel; `export_product.py` asserts 13 `<article>` sections, all images loaded, and every page ≤ 900px tall before writing the PDF. Do not hand-edit generated PDFs/ZIPs — regenerate them.

## Structure

- `tokens.css` (root) — the single source of truth for brand + Desktop tokens: brand colors (`#0038ff`, `#08086b`, `#111111`), light/dark surfaces via CSS `light-dark()`, fonts (Manrope display, Geist UI, Geist Mono data), geometry (`--cv-card`, `--cv-control`, `--cv-grid-gap`, `--cv-header`). `data-theme="light"|"dark"` overrides; `color-scheme` drives system following. `design-system/` studies import it via relative paths.
- `assets/` — approved logo/mark SVGs (`logo-*`, `mark-*`, `icon.svg`), platform icons (`cuevell.ico`, `cuevell.icns`, `icon-16/24/32/48/1024.png`), `social.png`. Consumed by `Cuevell`, `Cuevell-Website` (byte-identical parity is checked there) and packaged into the ZIP.
- `studies/type-01/` — original brand studies + the bundled fonts (`manrope.ttf`, `geist.ttf`, `geistmono.ttf`) with their OFL notices; `studies/crops-04/` and `studies/graphics-03/` — graphic treatments and archive. `index.html` is the offline brand specimen.
- `design-system/index.html` + `shell.js` + `shell.css` + `bridge.js` + `embedded.css` — the connected Desktop shell: mounts each study in an iframe on demand (`?workspace=<id>`), shared theme via `postMessage`, persistent workspace tabs, session drafts, welcome onboarding and failed-tab recovery. Each standalone study (`design-system/<study>/index.html`) still works independently.
- `design-system/product.html` + `export_product.py` + `Cuevell-Product-Design-System-1.0.pdf` — the 13-page landscape Product Design System guide.
- `design-system/desktop/` — the Models + Settings study (`desktop.js`, `settings.js`, `billing.js`, `local.js`, `desktop.css`) with 16 Models scenes and 12 Settings sections; screenshots `*1440.png` / `*960.png` are the review references.
- `design-system/<study>/` — `index.html`, JS/CSS, `README.md` walkthrough, `review.py` and reference PNGs. `design-system/home/icons.js` is the shared Lucide icon set (rendered from lucide-react 0.474.0, `Lucide-LICENSE.txt`).

## Rules

- **Design language is fixed.** Use `tokens.css` and the Home icon set. Manrope = display type, Geist = controls/prose, Geist Mono = machine values (seeds, dimensions, costs). Reserve blue for focus and selection. Use semantic tokens (`bg`, `panel`, `text`, `secondary`, `line`, `focus`), never raw hex in new UI. Follow the system theme until the user overrides it. Keep Chat/Native/Canvas equally legible; Agent is a separate entry; Native is not a Home primary card (Home leads with Chat, Canvas, Agent). User-visible text says **Agent** (route/file identifiers may stay `work`).
- **Sample state only.** Studies use fictional records, illustrative prices/hardware/compatibility and simulated browser-local state. Never wire real accounts, credentials, remote catalogs, installs, inference, payment or production changes into a study. The simulation never grants real authority.
- **Approved decisions are recorded, not re-litigated.** Models/Settings visual approval, Home entry priority, Agent naming and the Settings decisions in `design-system/desktop/HANDOFF.md` are settled. Read `HANDOFF.md` before changing those surfaces.
- **Asset hygiene.** Keep original vector paths and the wordmark outline intact; do not retype, rotate, re-color or add effects to the mark. Preserve transparent edges and aspect ratio. Fonts ship with their OFL notices; keep the MIT `LICENSE` and third-party font notices when redistributing.
- **Screenshots are evidence.** The committed PNGs (`overview.png`, `*1440.png`, `*960.png`, study captures) are referenced by docs; refresh them with `CAPTURE=1` only when the visual change is intended, and keep the referenced filenames stable.
- **Keep visual approval separate from release acceptance** — production readiness needs device/account/permission/ledger evidence tracked in the `Cuevell` repo issues.
- Git: small, signed commits pushed frequently; English for all repo-facing text; Conventional Commits (`design:`, `docs:`, `feat:`, `fix:`). PRs target `design/models-settings`. Do not mix work from other agents or publish private infrastructure details.
