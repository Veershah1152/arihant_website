# UI-SPEC — Arihant: Atelier of Thoughtful Gifting

> **Design Contract Status:** Approved from user specification (`/gsd-ui-phase`).
> **Brand:** Arihant — Atelier of Gifting (`ARIHANT`)

## 1. Visual Direction
Crisp gallery-alabaster (`#FCFCFA` / `#FFFFFF`) surfaces let gift photography command visual focus without eye strain. Deep botanical emerald (`#0F4735`) anchors primary actions and active states with calm trust, burnished gold (`#805600` / `#C59B48`) highlights ratings and curated badges, and deep burgundy (`#4F1F1D`) serves as the tertiary celebratory accent (e.g., savings callouts).

## 2. Color Tokens
| Role | Light | Dark |
|------|-------|------|
| Accent | `#C59B48` | `#C59B48` |
| Success | `#134E3A` | `#134E3A` |
| Warning | `#805600` | `#805600` |
| Primary | `#0F4735` (on: `#FFFFFF`) | `#99D3B8` (on: `#003827`) |
| Primary Container | `#D8EFE5` (on: `#06291E`) | `#134E3A` (on: `#B5EFD3`) |
| Secondary | `#805600` (on: `#FFFFFF`) | `#F7BC62` (on: `#442C00`) |
| Secondary Container | `#F9E6C4` (on: `#442C00`) | `#614000` (on: `#FFDDB0`) |
| Tertiary (Burgundy) | `#4F1F1D` (on: `#FFFFFF`) | `#FFB3AE` (on: `#51221F`) |
| Error | `#BA1A1A` (on: `#FFFFFF`) | `#FFB4AB` (on: `#690005`) |
| Background / Surface | `#FCFCFA` (on: `#191C1A`) | `#111412` (on: `#E1E3DF`) |
| Surface Container Lowest | `#FFFFFF` | `#0C0F0D` |
| Surface Container Low | `#F7F6F2` | `#191C1A` |
| Surface Container | `#F2F1EC` | `#1D201E` |
| Surface Container High | `#EAE9E3` | `#282B29` |
| Surface Container Highest | `#E1E0D9` | `#323533` |
| On-Surface Variant | `#454D48` | `#C0C9C2` |
| Outline | `#707974` | `#8A938D` |
| Outline Variant | `#D5D9D4` | `#404944` |
| Inverse Surface | `#1D221F` (on: `#F7F7F4`) | `#E1E3DF` (on: `#191C1A`) |

## 3. Typography
- **Display / Headline:** `Cormorant Garamond` (weights 500, 600, 700, italic 500)
  - `display-lg`: `56px / 64px` (`-0.5px`), mobile `32px / 38px` (`-0.25px`)
  - `display-md`: `44px / 52px` (`-0.25px`), mobile `28px / 34px`
  - `headline-lg`: `36px / 44px` (`-0.2px`), mobile `26px / 32px`
  - `headline-md`: `28px / 36px`
  - `headline-sm`: `22px / 28px`
- **Title / Body / Label:** `Lato` (weights 400, 700)
  - `title-lg`: `18px / 26px` bold
  - `title-md`: `16px / 24px` bold
  - `title-sm`: `14px / 20px` bold
  - `body-lg`: `16px / 26px`
  - `body-md`: `14px / 22px`
  - `body-sm`: `12px / 18px`
  - `label-lg`: `14px / 20px` bold (`0.4px`)
  - `label-md`: `12px / 16px` bold (`0.5px`)
  - `label-sm`: `12px / 14px` bold (`0.6px`)
- **Monospace (Order IDs, Coupons, SKUs):** `Source Code Pro` (`12px / 18px`, weight 500)
- **Numbers / Prices:** `tabular-nums`, Indian Rupee formatting (`₹2,499`) with strikethrough MRP and tertiary `Save X%`.

## 4. Layout, Elevation, Shapes & Motion
- **Container:** Centered `1280px` max-width (`px-4 lg:px-8`), `12-column` fluid grid, `48px`–`72px` section rhythm.
- **Elevation:** Flat tonal surface stepping + crisp `1px` `#D5D9D4` hairlines; subtle hover shadow only.
- **Shapes:** Tailored corners (`2px` badges, `4px` buttons/inputs, `6px` cards/tiles). `full` pill reserved strictly for circular icon actions & numeric badges.
- **Motion:** `state-change: 150ms ease-out`, `image-zoom: 400ms cubic-bezier(0.22, 1, 0.36, 1)`, `surface-enter: 250ms cubic-bezier(0.2, 0, 0, 1)`. Honors `prefers-reduced-motion`.

## 5. Storefront Homepage Section Architecture
1. Announcement Bar (`surface-container-low`, bottom hairline)
2. Primary Sticky Navigation (`h-20`, crisp white, circular `#0F4735` emblem, 7 links, Search / Account / Wishlist badge / Bag badge)
3. Editorial Hero Section (full-bleed photography with inverse-surface gradient, status badge, `display-lg` headline, primary & outline CTAs)
4. Featured Categories (8 cards, `aspect-[4/3]`, crisp `rounded-md` hairline)
5. Signature Best Sellers (`surface-container-low` band, 4-col grid, `aspect-square`, star rating, ₹ price + MRP + `Save X%`, full-width bordered `Quick Add`)
6. Personalized Gifting Editorial Split (`surface-container` bordered card, 4 promise highlights, `Customize a Gift` CTA)
7. Shop by Occasion (5 vertical `aspect-[3/4]` image tiles)
8. Featured Collections (2 wide dark-overlay editorial cards: Royal Heritage & Minimalist Luxe)
9. Why Choose Arihant (5 promise columns on `surface-container` band)
10. Testimonials (3 hairline quote cards)
11. Gifting Inspiration Gallery (`@arihant.atelier`, 6-column square grid)
12. Newsletter Invitation (`surface-container` band, email form persisted via `/api/inquiries`)
13. Footer (`inverse-surface` `#1D221F`, 5-column layout, accent section headers, Razorpay/COD notice)
