# Asset & Library Credits

All visual assets and third-party code in this concept prototype are either custom-generated locally or vendored under permissive open-source licenses. **No assets, logos, images, or marketing copy were scraped or hotlinked from hoka.com.**

## 1. Vendored Libraries
| Library | Version | License | Location | Purpose |
|---|---|---|---|---|
| `qrcode-generator` by Kazuhiko Arase | 2.0.4 | MIT ([License](assets/vendor/LICENSE-qrcode-generator.txt)) | `assets/vendor/qrcode.js` | Standards-compliant QR code matrix generation for F1 store reservations and B-08 pick-up orders |

## 2. Generated Visual Assets
| Asset | Author / Origin | Location | Notes |
|---|---|---|---|
| Parametric SVG shoe silhouettes (Road, Trail, Lifestyle/Slide) | Custom-authored inline SVG generator | `assets/js/ui/shoeSvg.js` | Dynamically recolored per colorway hex; includes accessible `<title>`/`aria-label` |
| UI & AI Sparkle SVG icons | Custom-authored inline SVG paths | `assets/js/ui/icons.js` | Replaces all prototype emojis for consistent cross-platform rendering |
| Wordmark ("HOKA") | Plain styled typographic text | `assets/css/base.css` | Heavy italic CSS typography (`Impact`/`Arial Black`); no official logo image file used |
| Store locator SVG schematic map | Custom-authored inline SVG | `assets/js/pages/stores.js` | Illustrative Jabodetabek–Bandung corridor map plotted from sample store coordinates |
