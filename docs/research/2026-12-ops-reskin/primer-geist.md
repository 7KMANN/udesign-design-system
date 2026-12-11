# Primer / GitHub and Geist / Vercel: measured values for the UDesign operations profile

Confidence: **H** = first-party docs or the component source code. **M** = computed from source tokens, or a third-party token dump that first-party values back up. **Est** = estimate, not published.

## 1. GitHub Primer (as used in Issues and Projects)

| Item | Value | Source | Conf. |
|---|---|---|---|
| Radius scale | small 3px, medium/default 6px, large 12px, full 9999px | primer.style size page | H |
| Radius in use | Buttons and ActionList items 6px. Checkboxes 3px. DataTable outer corners 0.375rem (6px). Labels and StateLabels are full pills. | primer/react CSS source | H |
| Control heights | xsmall 24, small 28, medium 32, large 40, xlarge 48 | size page | H |
| Control padding | paddingBlock 2/4/6/10/14. paddingInline condensed 8 / normal 12 / spacious 16 (xsmall 4/8/12). Gap 4 (xs, sm), 8 (md and up). | size page | H |
| Touch target | `--control-minTarget-coarse` 2.75rem (44px), `-fine` 1rem | size.css | H |
| Pointer-aware gaps | controlStack gap is 12–16px on `pointer: coarse` and 8px on fine | size page | H |
| Base size scale | 2, 4, 6, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 64, 80, 96, 112, 128 | size page | H |
| Spacing tokens | xxs 2, xs 4, sm 8, md 12, lg 16, xl 24 | space.css | H |
| Stack gap/padding | condensed 8, normal 16, spacious 24 | size page | H |
| Overlay | radius 6, padding 8 (condensed) / 16 (normal), widths 192 / 320 / 480 / 640 / 960 | size page | H |
| Layout | Content and pane padding 16px, 24px from 1280px up. Breakpoints 320 / 544 / 768 / 1012 / 1280 / 1400. Full pages max 1280. | primer.style layout | H |
| Type family | Mona Sans VF, then system sans. Mono is the system `ui-monospace` stack. | typography page | H |
| Weights | 300 / 400 / 500 / 600 only (no 700 token) | typography page | H |
| Body medium (default UI) | 14px / 1.5 (21px) | typography page | H |
| Body small / caption | 12px / 1.625, caption 12px / 1.25 | typography page | H |
| Titles | small 16px / 1.5 / 600, medium 20px / 1.625 / 600, large 32px / 1.5 / 600. Display 40px / 1.375 / 500. Code block 13px / 1.5. | typography page | H |
| DataTable density | `cellPadding` condensed 4/8px, normal 8/12px, spacious 12/16px. First and last cells are padded 16px. | Table.module.css | H |
| DataTable row height | condensed 28, normal 36, spacious 44, plus a 1px border. Computed from the 20px line box. | Table.module.css | M |
| DataTable type | 12px font (0.75rem) on a 20px line in the current main-branch source | Table.module.css | H |
| DataTable chrome | Header: muted background (`bgColor-muted`), muted text, semibold. Rows separated by a 1px default border. Hover is a translucent overlay (`#818b981a`). Numbers right-aligned. One column sorted by default. At most one row action shown, the rest in a menu. | source and docs | H |
| ActionList (menus, sidebars) | rows 28 / 32 / 40 (small / medium / large), label 14/20, description 12/16, item radius 6. Selected = translucent background plus an accent indicator line. | ActionList CSS | M |
| Projects table rows | User picks Single, Medium, Tall or Extra Tall in View options (changelog 2026-06-25). No pixel values published. | GitHub changelog | H (options) / Est (px) |
| Projects features | Group by any custom field, Slice by side panel, field sums in group headers and board columns, drag to reorder rows and columns, arrow-key navigation | GitHub Docs | H |

### Light and dark color values

| Token (light) | Value | Dark value |
|---|---|---|
| `bgColor-default` | #ffffff | #0d1117 |
| `bgColor-muted` | #f6f8fa | #151b23 |
| `bgColor-inset` | #f6f8fa | #010409 (darker than the page) |
| `fgColor-default` / `-muted` | #1f2328 / #59636e | #f0f6fc / #9198a1 |
| `borderColor-default` | #d1d9e0 | #3d444d |
| `borderColor-muted` | #d1d9e0b3 (70% alpha) | #3d444db3 |
| `borderColor-emphasis` | #818b98 | #656c76 |
| `focus-outlineColor` | #0969da | #1f6feb |
| `shadow-resting-small` | `0 1px 1px #1f23280a, 0 1px 2px #1f232808` | |
| `shadow-floating-small` | 1px ring #d1d9e040 + `0 6px 12px -3px` + `0 6px 18px` | |

Confidence for all rows: H (primer.style color page, light.css and dark.css).

### How Primer names and uses color

- **Naming pattern:** `{fgColor|bgColor|borderColor}-{role}-{emphasis|muted}`.
- **Roles:** accent, success, attention, severe, danger, open, closed, done, sponsors, neutral, draft.
- **Emphasis vs muted:** `emphasis` is a solid fill with `fgColor-onEmphasis` (white) text. `muted` is a tint background, for example `bgColor-success-muted` #dafbe1 and `bgColor-accent-muted` #ddf4ff.
- **No "subtle" variant:** the current Primitives use only emphasis and muted.
- **Display palette:** 19 hues for user-chosen category colors, each with a `-bgColor-muted` and `-fgColor` pair.
- **Projects single-select colors:** 8 named colors (gray, blue, green, yellow, orange, red, pink, purple), each option with an optional description. Up to 50 options per field.

### Status: icon + color + label

StateLabel always combines an Octicon, a color and a text label. It is a pill with a solid fill, white semibold text and a 16px line height.

- **Sizes (computed):** small 24px, medium 32px.
- **issueOpened:** `open-emphasis`, green #1f883d.
- **issueClosed (completed):** `done-emphasis`, purple #8250df.
- **Closed as not planned:** `neutral-emphasis`, #59636e.
- **pullClosed:** `closed-emphasis`, red #cf222e.
- **pullQueued:** `attention-emphasis`, yellow.
- **Draft:** `draft-emphasis`, gray.

Metadata labels are different. The Label component has a transparent background, colored text and a colored 1px border. It is a full pill, 20px (small) or 24px (large), 12px text at weight 500.

### Focus ring and dark mode

- **Focus ring:** `--outline-focus-width` 2px, `--outline-focus-offset` -2px (drawn inside the element), color #0969da, shown on `:focus-visible` only. Primer's accessibility page says not to remove it unless a border or other indicator replaces it.
- **Themes:** 9 ship: light, light-high-contrast, light-colorblind, light-tritanopia, dark, dark-dimmed, dark-high-contrast, dark-colorblind, dark-tritanopia.
- **Applying them:** the attributes `data-color-mode="light|dark|auto"`, `data-light-theme` and `data-dark-theme`. `auto` follows `prefers-color-scheme`.
- **Dark-mode structure:** in dark mode, `inset` goes darker than the page and `muted` goes lighter. Shadows become dark and opaque, and floating elements add a 1px border ring.

### Speed (GitHub Issues engineering blog, 2026)

- **How:** issue pages render first from a local cache (IndexedDB plus an in-memory layer) and refresh in the background. Likely-next issues are fetched ahead of time ("preheating"). Hover intent triggers prefetch. A service worker serves a thin HTML shell, and routes are code-split.
- **How it is measured:** the metric is "highest priority content" load time. Instant is under 200 ms, fast under 1000 ms.
- **Results:** P10 went from about 600 ms to 70 ms and P50 from about 1200 ms to 700 ms. Up to about 70% of in-app navigations became instant.

## 2. Vercel Geist

| Item | Value | Source | Conf. |
|---|---|---|---|
| Materials, on the page | `material-base` 6px (everyday use), `-small` 6px (slightly raised), `-medium` 12px (further raised), `-large` 12px | vercel.com/geist/materials | H |
| Materials, floating | `tooltip` 6px (lightest shadow, the only element with a pointer stem), `menu` 12px (lifts from the page), `modal` 12px (further lift), `fullscreen` 16px (biggest lift) | same | H |
| Shadow values | Raised card `0 1px 2px rgba(0,0,0,.16)`. Menu `0 1px 1px .02, 0 4px 8px -4px .04, 0 16px 24px -8px .06`. Modal uses the same shape with 8/16/24/32 offsets. | third-party token dump | M |
| Brand-level radius | controls 6px, surfaces 8px, hairlines 1px, pills on marketing actions only | vercel.com/design.md | H (brand guide; differs from materials) |
| Color scale structure | 10 steps per hue. 100 / 200 / 300 = background default / hover / active. 400 / 500 / 600 = border default / hover / active. 700 / 800 = high-contrast fill and its hover. 900 = secondary text and icons. 1000 = primary text. | geist/colors | H |
| Backgrounds | `background-100` is the default. `background-200` is used "sparingly". Gray-alpha is only for things that must show through (shadows, overlays). | geist/colors | H |
| Light neutrals | background #FFFFFF, secondary background #FAFAFA, text #171717, secondary text #4D4D4D, hairline #EAEAEA | design.md | H |
| Dark neutrals | background #000000, text #EDEDED, secondary text #A1A1A1, hairline #2E2E2E | design.md | H |
| Dark gray scale 100–1000 | #1a1a1a, #1f1f1f, #292929, #2e2e2e, #454545, #878787, #8f8f8f, #7d7d7d, #a0a0a0, #ededed | third-party dump | M |
| Light gray steps | Only the endpoints are confirmed: 1000 is #171717 and the hairline is about #EAEAEA | | Est |
| Typography scale | label-14 14/20 ("most common text style of all", used in menus). label-13 13/16 (secondary line; tabular for numbers). label-12 12/16 (tertiary text in busy views). copy-14 14/20 (most common paragraph style). copy-13 13/18 (when space is tight). heading-16 16/24, 20/26, 24/32, 32/40. button-14 14/20 (default button). | class roles from geist/typography (H). Sizes from design.md and the dump (M). | H / M |
| Heading letter-spacing | -0.02em below 40px. -0.04em at 24–32px. -0.06em at 40–96px. | design.md | H |
| Weights | 400 body, 450 headings, 500 labels and emphasis, 600 sparingly | design.md | H |
| Mono use | Geist Mono for code and identifiers only. Numbers use tabular figures in the sans face. | geist/typography, design.md | H |
| Control heights | buttons and inputs: small 32, medium 40 (default), large 48, plus a `tiny` size (about 24, estimate) | dump (sizes and default are confirmed by the docs) | M |
| Spacing | 4px base: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 96, 120 | design.md | H |
| Focus ring | `0 0 0 2px background, 0 0 0 4px blue` (about #47a8ff in dark) | dump | M |

## 3. Radix Themes (how to scale)

| Item | Value | Conf. |
|---|---|---|
| One global scaling knob | `--scaling` set to 0.9 / 0.95 / 1 / 1.05 / 1.1. It multiplies every space, font and radius value. | H (source) |
| Radius scale | Base steps 3, 4, 6, 8, 12, 16px times a factor: none 0, small 0.75, medium 1, large 1.5, full (pills). With "small", the steps are 2.25 / 3 / 4.5 / 6 / 9 / 12. | H |
| Space | 4, 8, 12, 16, 24, 32, 40, 48, 64 | H |
| Type | sizes 12, 14, 16, 18, 20, 24, 28, 35, 60 on line heights 16, 20, 24, 26, 28, 30, 36, 40, 60. Letter-spacing tightens with size, down to -0.025em. | H |
| Buttons | sizes 1 to 4 = 24, 32, 40, 48px. Radius grows with size (radius-1 to radius-4). | H |
| Table | size 1: 36px rows. Size 2: 44px rows. Size 3: 48px rows. Text 14/20 (16/24 at size 3). Rows separated by an inset 1px `gray-a5` line. | H |
| 12-step color roles | 1–2 app and subtle backgrounds. 3–5 element background normal / hover / active. 6 subtle borders. 7 element borders and focus rings. 8 hovered border. 9–10 solid fill and its hover. 11 low-contrast text. 12 high-contrast text. | H |

## Principles

- **Few, small radii applied by role, not one value everywhere.** Primer uses 6px for controls and 12px for large surfaces. Geist uses 6px for everyday surfaces and 12–16px for floating ones. Nobody uses 0, and nobody goes above 12px inside a dense UI.
- **The default border is the light one.** Primer's default is #d1d9e0 and Geist's hairline is #EAEAEA. Stronger borders (`borderColor-emphasis`, Geist gray-500/600) only signal hover, active or emphasis. Zones are separated by muted backgrounds (#f6f8fa, #FAFAFA) more than by lines.
- **Flat on the page, shadows only on floating layers.** Geist names this split (surface vs floating materials). Primer pairs a floating shadow with a 1px ring so overlays read in both light and dark.
- **One control-height ladder: 24 / 28 / 32 / 40 / 48.** 32px is the desktop default (Primer). Geist defaults to 40px. Touch reaches 44px through `pointer: coarse`, not by making every control bigger.
- **Density is a setting, not a style.** Primer offers condensed / normal / spacious on tables and stacks. Projects offers four row heights per view. Radix scales everything with one ±10% multiplier.
- **Body text is 14px.** Line height is 20px (Geist) or 21px (Primer). Secondary text is 12–13px. Titles in tools stay at 16–20px with weight 600. There are three or four weights, never 700.
- **Color comes from roles, not hues.** The pattern is fg/bg/border × role × emphasis/muted. Status always combines an icon, a color and a word. A solid fill is reserved for the one key state chip. Metadata labels are outlined or muted tints.
- **Mono is for codes and identifiers.** Numbers use tabular figures in the sans face. That is Geist's explicit rule, and Primer's tables do the same.
- **Speed is part of the design.** GitHub renders from a local cache, refreshes in the background, prefetches on hover intent, and measures against a 200 ms "instant" target.
- **Dark mode comes from tokens.** Primer ships 9 themes behind 3 data attributes, follows the system setting in auto mode, and makes inset surfaces darker in dark mode. Geist uses true black with an inverted gray ramp.

## What UDesign should take

1. **Replace radius 0 with a 3-step role scale.** Suggested: 4px for controls, chips and row hover, 6px for cards and panels, 8px for menus, dialogs and sheets, and full only for pills. That is about Radix's "small" factor, a little sharper than Primer and Geist, so it keeps the hard-edged look. Expose it as one radius factor so it can be tuned later.
2. **Swap the default border to the light hairline.** The current default uses the strong color. Reserve the strong border for input hover, focus and emphasis. Use a muted background for table headers and toolbars, and a translucent overlay for row hover (Primer's `control-transparent-bgColor-hover`). In-page surfaces stay flat. Add one floating shadow, with a 1px ring, for menus and dialogs only (Geist materials).
3. **Adopt Primer's control and density ladder.** Controls 28 / 32 / 40, with 32 as the default on fine pointers and a 44px minimum on coarse pointers. Tables get a density setting: condensed 28, normal 36–40, spacious 44–48 (Primer DataTable, Radix table). Offer it per view, the way Projects offers Single to Extra Tall, so ECHELON's 48px rows become the "comfortable" setting and stop being a separate scenario. Add a Radix-style scaling knob if one global zoom is wanted.
4. **Retune the type scale.**
   - Body 14/20, secondary 12–13/16–18, titles 16/24 and 20/28 at weight 600, headings tracked -0.02em. That is Geist's label and copy split.
   - The current flat scale (h3 15, h2 17) is too compressed to give real hierarchy.
   - Move most figures from JetBrains Mono to tabular figures in Geist Sans. Keep mono for IDs, SKUs and codes.
5. **Rename status colors to Primer-style roles and make status always icon + color + label.**
   - Roles: open, done, closed, neutral, attention, severe, each with an emphasis and a muted variant.
   - Use one solid state chip per record and outlined or muted labels for metadata.
   - Add a fixed palette of about 8 hues for user-defined categories (as GitHub Projects does). That gives ECHELON's category hues a home in the shared profile.
   - Use GitHub's cache-first render and hover prefetch as the speed pattern, with a 200 ms instant target.

## Gaps

- GitHub does not publish pixel heights for the Projects row-height presets or the Issues list rows.
- Geist's official pages give no pixel values for light gray steps, shadows or control heights. Where this report gives them, they come from the third-party dump marked M.
- Primer's `--overlay-borderRadius` reads 6px on the size page. I expected 12px, so check it before relying on it.

## Sources

- [Primer size](https://primer.style/foundations/primitives/size), [typography](https://primer.style/foundations/primitives/typography), [color](https://primer.style/foundations/primitives/color), [layout](https://primer.style/foundations/layout), [DataTable](https://primer.style/product/components/data-table), [StateLabel](https://primer.style/product/components/state-label), [focus management](https://primer.style/accessibility/focus-management)
- Primer token CSS: [space.css](https://unpkg.com/@primer/primitives/dist/css/functional/spacing/space.css), [size.css](https://unpkg.com/@primer/primitives/dist/css/functional/size/size.css), [light.css](https://unpkg.com/@primer/primitives/dist/css/functional/themes/light.css), [dark.css](https://unpkg.com/@primer/primitives/dist/css/functional/themes/dark.css), [primer/primitives repo](https://github.com/primer/primitives)
- primer/react source: [Table.module.css](https://raw.githubusercontent.com/primer/react/main/packages/react/src/DataTable/Table.module.css), [Label](https://raw.githubusercontent.com/primer/react/main/packages/react/src/Label/Label.module.css), [StateLabel](https://raw.githubusercontent.com/primer/react/main/packages/react/src/StateLabel/StateLabel.module.css), [ButtonBase](https://raw.githubusercontent.com/primer/react/main/packages/react/src/Button/ButtonBase.module.css), [ActionList](https://raw.githubusercontent.com/primer/react/main/packages/react/src/ActionList/ActionList.module.css)
- GitHub: [row heights changelog (2026-06-25)](https://github.blog/changelog/2026-06-25-saved-views-for-repository-issues-and-adjustable-row-heights-in-projects), [Projects table layout docs](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/customizing-the-table-layout), [single-select fields](https://docs.github.com/en/enterprise-cloud@latest/issues/planning-and-tracking-with-projects/understanding-fields/about-single-select-fields), [Issues navigation performance](https://github.blog/engineering/architecture-optimization/from-latency-to-instant-modernizing-github-issues-navigation-performance), [Evolving Issues and Projects](https://github.blog/changelog/2025-04-09-evolving-github-issues-and-projects/), [Projects GA](https://github.blog/news-insights/product-news/planning-next-to-your-code-github-projects-is-now-generally-available/)
- Geist: [materials](https://vercel.com/geist/materials), [colors](https://vercel.com/geist/colors), [typography](https://vercel.com/geist/typography), [button](https://vercel.com/geist/button), [introduction](https://vercel.com/geist/introduction), [Vercel design.md](https://vercel.com/design.md), [third-party Geist dark token dump](https://dev.to/tene/vercel-designdarkmd-53l)
- Radix: [radius.css](https://raw.githubusercontent.com/radix-ui/themes/main/packages/radix-ui-themes/src/styles/tokens/radius.css), [space.css](https://raw.githubusercontent.com/radix-ui/themes/main/packages/radix-ui-themes/src/styles/tokens/space.css), [typography.css](https://raw.githubusercontent.com/radix-ui/themes/main/packages/radix-ui-themes/src/styles/tokens/typography.css), [scaling.css](https://raw.githubusercontent.com/radix-ui/themes/main/packages/radix-ui-themes/src/styles/tokens/scaling.css), [table.css](https://raw.githubusercontent.com/radix-ui/themes/main/packages/radix-ui-themes/src/components/table.css), [base-button.css](https://raw.githubusercontent.com/radix-ui/themes/main/packages/radix-ui-themes/src/components/_internal/base-button.css), [color scale roles](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale), [Theme overview](https://www.radix-ui.com/themes/docs/theme/overview)