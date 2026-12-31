<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/logo-reverse.svg">
  <img src="assets/logo-primary.svg" width="300" alt="Cuevell">
</picture>

# Brand guidelines · 1.0

[Download the complete ZIP](Cuevell-Brand-Identity-1.0.zip) · [Landscape PDF](Cuevell-Brand-Identity-1.0.pdf) · [Developer guide](DEVELOPERS.md)

**Direct the work. Edit any detail.**

Cuevell is an AI-native creative workspace for experienced creators. A creator can direct a campaign, pause to refine one image by hand and return that revision to the larger task. That freedom to change how you work is the idea behind the identity.

[Visual specimen](index.html) · [Vector and raster assets](assets) · [Design tokens](tokens.css) · [Light study](studies/type-01/light.png) · [Dark study](studies/type-01/dark.png)

## Choosing a graphic

Use one composition per surface. Keep the full signature intact and crop only the supporting artwork. The product canvas stays neutral.

| Treatment | Use it when | Example |
| --- | --- | --- |
| C · Solid crop | A small or brief impression needs instant recognition. Keep both planes and the white seam visible. | [Launch artwork](studies/crops-04/03-solid.png) |
| A · Macro crop | A page needs generous space around a headline. Let the outer shoulder run off the edge. | [Editorial layout](studies/crops-04/01-macro.png) |
| A+B · Flowing shoulder | A wide or tall format needs movement without overlapping lines. | [Banner](studies/crops-04/banner.png) and [poster](studies/crops-04/poster.png) |
| Original 0.2 fan | A large campaign image can carry a denser pattern. | [Social preview](applications/social.png) |

Keep [B · Flow](studies/crops-04/02-flow.png) available for experiments. Check intersections at final size before reuse. The [seven-piece studies](studies/graphics-03/) remain in the archive. All treatments share the same master logo.

## Application library

![GitHub banner](applications/github.png)

| Use | Raster | Vector |
| --- | --- | --- |
| Mark construction | [1440 × 900](applications/construction.png) | [SVG](applications/construction.svg) |
| Repository banner | [1600 × 480](applications/github.png) | [SVG](applications/github.svg) |
| Social preview | [1280 × 640](applications/social.png) | [SVG](applications/social.svg) |
| Portrait poster | [1080 × 1350](applications/poster.png) | [SVG](applications/poster.svg) |
| Light desktop | [3840 × 2160](applications/desktop-light.png) | [SVG](applications/desktop-light.svg) |
| Dark desktop | [3840 × 2160](applications/desktop-dark.png) | [SVG](applications/desktop-dark.svg) |

[Windows ICO](assets/cuevell.ico) · [macOS ICNS](assets/cuevell.icns) · [Original study](studies/type-01/archive)

The two terminal tips now share the same right edge. Tracking opens by 1.05 units per glyph at the 90-unit master height. Keep the original studies for comparison. The campaign graphic repeats the C outline at successive angles. Keep it away from interface controls and body text. Use the vector for other sizes and inspect dense lines after scaling.

## 01 / The open C

Two independent shapes share a diagonal edge. Together they form the initial C. Like pieces of a tangram, each has a precise shape and gains meaning through its relationship to the other. One stands for the creator's hand, the other for delegated work. The open right side leaves room for the next decision.

The diagonal belongs to the mark. Keep the surrounding workspace flat and quiet. Save expressive color and motion for artwork and campaign examples.

| Background | Horizontal logo | Standalone mark |
| --- | --- | --- |
| White or near-white | [Primary](assets/logo-primary.svg) | [Primary](assets/mark-primary.svg) |
| Single ink on light | [Ink](assets/logo-ink.svg) | [Ink](assets/mark-ink.svg) |
| Dark or electric blue | [Reverse](assets/logo-reverse.svg) | [Reverse](assets/mark-reverse.svg) |

Use the horizontal logo at first contact. Use the mark alone when the name is already present. The outlined wordmark preserves the approved Manrope study without requiring font installation. Do not retype it, change the gap, rotate either piece or add highlights, shadows or gradients.

### Placement

- Let H be the height of the C. Leave at least H/4 on all four sides of the lockup. At H = 40 px, leave 10 px clear.
- Recommended starting minimums are 120 px wide for the full logo and 24 px wide for the mark. Switch to the [app icon](assets/icon.svg) for smaller slots. Keep the existing inset.
- Use the exact [16](assets/icon-16.png), [24](assets/icon-24.png), [32](assets/icon-32.png) or [48](assets/icon-48.png) pixel export at native scale. At 16, 20 and 24 px the icon uses an 11-unit left seam. The standard master uses 5 units. Check on the target display. Never add a second rounded frame.
- For print, proof the monochrome vector at actual size. On busy artwork, move the logo to a solid margin.

## 02 / Color

| Role | Value | Use |
| --- | --- | --- |
| Electric blue | #0038FF | Upper plane, icon field, campaign emphasis |
| Deep blue | #08086B | Lower plane of the primary mark |
| Ink | #111111 | Wordmark, single-color artwork |
| White | #FFFFFF | Reversed artwork |

| Desktop token | Light | Dark |
| --- | --- | --- |
| Background | #FAFAFA | #111111 |
| Panel | #FFFFFF | #191919 |
| Text | #141414 | #FAFAFA |
| Secondary | #666666 | #AAAAAA |
| Divider | #DEDEDE | #333333 |
| Focus | #0038FF | #86A3FF |

Follow the system initially. Offer explicit light and dark overrides. Keep the main action black or white. Pair a focus ring with a visible selection indicator and use labels for errors. Dividers are decorative. Never rely on them alone to identify a control. The twelve foreground and surface combinations checked by [contrast.py](contrast.py) range from 5.50 to 18.42 to one. Check artwork overlays separately.

## 03 / Typography

| Role | Family | Weight | Size / line height | Tracking |
| --- | --- | --- | --- | --- |
| Campaign headline | Manrope | 740 | 57 / 62 px | -0.055 em |
| Section title | Geist | 570 | 23 / 30 px | -0.035 em |
| Interface | Geist | 400–600 | 15 / 23 px | normal |
| Body | Geist | 400 | 16 / 25 px | normal |
| Parameters | Geist Mono | 400 | 13 / 20 px | 0.03 em |

Use system fonts for Chinese and other missing glyphs. Restore normal tracking for CJK, test line breaks in the target locale and keep editable prompts proportional. Use monospaced numerals for seeds, dimensions and comparable costs. Check 0/O and 1/l/I at actual size.

## 04 / Applications and voice

- **Desktop** — let the artwork carry color. Keep Chat, Native and Canvas equally legible. Agent has a separate entry. The [interactive study](studies/type-01/index.html) demonstrates typography only.
- **Website** — lead with one direct headline, one example and one clear next action. Use blue for a single phrase. Give artwork an uninterrupted field.
- **Social and release images** — show a recognizable result first. Place a small mark in a clear corner and keep the title readable in a thumbnail. Avoid decorative paper textures.
- **Writing** — name the action, its scope and its consequence. Prefer “Send 3 images to Canvas” to “Sync now”. State the payer, maximum cost and pending steps before approval. Never imply that an uncertain remote job has stopped billing.

## 05 / Production

Open index.html locally for an offline specimen. Run the following from the repository root to regenerate the artwork and check contrast.

~~~sh
uv run --with fonttools --with uharfbuzz --with resvg-py python export.py
python package_icons.py
uv run --with fonttools --with uharfbuzz --with resvg-py python applications.py
python contrast.py
uv run --with fonttools --with uharfbuzz --with resvg-py python crops.py
uv run --with reportlab --with fonttools --with resvg-py --with pypdf python book.py
python bundle.py
~~~

Keep the original vector paths and check small exports after each change. Compare the studies at 100% scale before release. The slogan and minimum sizes are working recommendations for this edition.

The repository uses the [MIT license](LICENSE). Bundled fonts retain their own OFL notices. Sources and notices are [Manrope](https://github.com/google/fonts/tree/main/ofl/manrope) ([license](studies/type-01/fonts/manrope-OFL.txt)), [Geist](https://github.com/google/fonts/tree/main/ofl/geist) ([license](studies/type-01/fonts/geist-OFL.txt)) and [Geist Mono](https://github.com/google/fonts/tree/main/ofl/geistmono) ([license](studies/type-01/fonts/geistmono-OFL.txt)).
