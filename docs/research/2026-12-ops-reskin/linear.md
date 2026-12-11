# Linear application UI research (fetched 2026-12-11)

**Method.** Linear's blog posts give almost no pixel values. To get real numbers I downloaded Linear's public web-client files with no login: the stylesheet `static.linear.app/client/assets/style-i32DCw_L.css` and the JS bundles `startup-root.CbyeHMqq.js` and `startup-entry.Cu1w20ny.js`. I read the layout and theme constants straight from them.

**Confidence levels.**
- **High (code):** the value is a constant in Linear's own production code.
- **Medium (replica):** the value comes from the scaled copy of the app drawn on linear.app's homepage (stylesheets at `static.linear.app/web/_next/static/css/*`).
- **Medium (product knowledge):** my recollection of the shipped product, only partly checked against the code.
- **Estimate:** my own reading or inference, not a stated figure.

The file names carry hashes and change with every Linear deploy. The downloaded copies are in `C:\Users\Kaleb\AppData\Local\Temp\claude\s\941062289379\scratchpad\linear`.

## Measured values

| Area | Value | Source | Confidence |
|---|---|---|---|
| Control radius (buttons, inputs) | 4px (`--control-border-radius` fallback 4px) | app CSS | High (code) |
| Sidebar nav item radius | 6px | homepage replica (`radius-6` on 28px items) | Medium (replica) |
| Filter and trigger chips | fully round (9999px), 28px tall, 12px text | homepage replica | Medium (replica) |
| Dropdown and context menus | 12px radius, 32px items (48px or 64px when an item has a description), 36px search input, 6px list padding, item padding 14px left / 18px right, 16px icon column, 8px label gap, max width 400px | app JS (`BORDER_RADIUS:12, ITEM_HEIGHT:32…`) | High (code) |
| Command menu (Cmd/Ctrl K) | 720px wide, 46px input, 46px rows, 415px preview panel | app JS (constants next to the `command-menu` id) | High (code) |
| Main content panel | 12px radius, 8px margin from the window edge in the browser (0 in the desktop app) | app JS (`mainContentBorderRadius:12, mainPageMargin:8`) | High (code) |
| Modals | inner radius 12px, outer 21px, 8px inset (outer radius = inner + inset); max widths 500 / 580 / 720 / 800px | app JS | High (code) |
| Comments, editor blocks, settings rows | 8 to 12px, 6 to 12px, 10px | app CSS variables | High (code) |
| Checkbox and status chip | 14px box with 3px radius; 16px chip with 4px radius | homepage replica | Medium (replica) |
| Radius values that exist in the app CSS | 2, 3, 4, 5, 6, 7, 8, 10, 12px, plus pill and 50% | app CSS | High (code) |
| **Issue list row** | **44px** | app JS (`listIssueRowHeight:44`) | High (code) |
| Other list rows | project row 48px (58px with description), initiative row 58px, group header 36px | app JS | High (code) |
| Page header and view-controls bar | 44px each, hairline included (`44 - thinPixel`) | app JS | High (code) |
| Header controls | 28px tall, 8px gap, inset 8px top / 12px side; content inset 24px | app JS | High (code) |
| Sidebar item | 28px tall, gap 2px. On touch-only devices: 36px tall, gap 5px | app JS (`itemHeight:28`, `pureTouchItemHeight:36`) | High (code) |
| Desktop tabs | bar 42px, tab 26px | app JS | High (code) |
| Sidebar width | default 244px, resizable 192 to 330px (navigation-rail mode 235 to 480px); snaps at 24px; dragging it small collapses it | app JS | High (code) |
| Sidebar on small screens | always collapsed at 880px wide or less; a collapsed sidebar opens on hover | app CSS and JS; [changelog](https://linear.app/changelog/2026-03-12-ui-refresh) | High |
| Breakpoints | 640 / 768 / 1024 / 1400 / 1800px | app JS | High (code) |
| Font family | Inter Variable for the UI, Inter Display for headings (since 2024), Berkeley Mono only for code | app CSS; [redesign part II](https://linear.app/now/how-we-redesigned-the-linear-ui) | High |
| Type scale (16px root) | 11 / 12 / **13** / 15 / 18 / 20 / 24 / 36px (micro, mini, small, regular, large, title3, title2, title1) | app CSS `:root` | High (code) |
| Base UI text size | 13px ("small") for rows, menus and the editor | editor and date-picker font size 0.8125rem; 13px rows in the replica | Medium |
| Font weights | 300 / **450 normal** / 500 / 600 / 700 | app CSS | High (code) |
| Editor headings | h1 22px, h2 19px, h3 17px, h4 15px, h5 and h6 14px; line height 20 to 23px | app CSS | High (code) |
| Density setting | none. Linear has no compact or comfortable mode. It has a 5-step **Font size** setting: Smaller 14, Small 15, Default 16, Large 18, Larger 20 (root px). It also has increase/decrease/reset font size commands | app JS; [preferences docs](https://linear.app/docs/account-preferences); [display options](https://linear.app/docs/display-options) | High |
| Spacing rhythm | values used: 2, 4, 6, 8, 12, 16, 24px | read from the constants | Estimate |
| Region separation | hairlines are 0.5px on screens of 2x or more, 1px otherwise. Elevation comes from LCH background steps. Menus and popovers get a hairline plus soft layered shadows. Few separators | app CSS; replica; [2026 refresh](https://linear.app/now/behind-the-latest-design-refresh) | High / Medium |
| Focus ring | 1px | app CSS | High (code) |
| Motion | hover highlight appears in **0s** and fades in 0.15s; transitions 0.1 / 0.25 / 0.35s | app CSS `--speed-*` | High (code) |
| Hover gating | about 600 hover rules sit inside `(any-hover:hover) and (any-pointer:fine)` | app CSS | High (code) |
| Theme inputs | 3 inputs (base, accent, contrast) in LCH, down from 98 variables per theme | [redesign part II](https://linear.app/now/how-we-redesigned-the-linear-ui) | High |
| Default theme values | Light: base LCH(97.9, 0.5, 282), accent LCH(53, 52, 287) (about #5E6AD2), contrast 30. Dark: base LCH(5.5, 0.4, 272), contrast 27. High-contrast variants use contrast 90 | app JS | High (code) |
| Status colors (editable per status) | triage #FC7840, backlog #BEC2C8, todo #E2E2E2, in progress #F2C94C, done #5E6AD2, canceled and duplicate #95A2B3 | app JS | High (code) |
| Status icons | 16px circle family: dashed, empty, progress ring, check, x | app JS SVG (partly checked); product knowledge | Medium |
| Priority | 5 levels. Icon is 3 signal bars, single color, unfilled bars at 40% opacity. Urgent is a filled rounded square with "!". No priority is 3 dashes. Charts use urgent #FC7840, high #F2C94C, medium #78E576, low #54C9D2 | app JS SVG paths | High (code) |
| Mobile | native iOS app with Linear's own glass-style tab bar that can expand past 5 items. Refraction was skipped because it hurts readability in dense screens. The web app on touch devices only swaps sizes (36px items, 32px controls). Minimum tap size 44px | [liquid glass post](https://linear.app/now/linear-liquid-glass); app JS; homepage CSS | High |

## Principles

1. **Calm chrome, loud content.** Their rule: "Don't compete for attention you haven't earned." The 2026 refresh dimmed the sidebar, shrank and reduced icons, removed colored team-icon backgrounds, and made tabs compact and rounded. ([2026 refresh](https://linear.app/now/behind-the-latest-design-refresh))
2. **"Structure should be felt not seen."** Separators had "quietly proliferated", so they cut them, softened contrast and rounded edges. Hierarchy now comes from background steps and 0.5px hairlines, not heavy borders. (same post)
3. **A tiny color system.** Three theme inputs, with blue in the chrome limited so the look stays neutral. The 2026 refresh moved toward a warmer gray, though the bundled defaults are still almost neutral (chroma 0.5). Most of the color budget goes to status and priority icons. ([part II](https://linear.app/now/how-we-redesigned-the-linear-ui); bundle)
4. **Density from typography, not cramming.** 13px text sits in 44px rows, with 28px controls. They offer no density modes, only a text-size setting that scales the whole UI. (bundle; [display options](https://linear.app/docs/display-options))
5. **Speed is a design feature.**
   - The client keeps a local IndexedDB copy of the data plus an in-memory object graph.
   - Edits apply immediately and sync in the background, then roll back if the server rejects them.
   - Changes from other users arrive as small pushes over a live connection.
   - A later update made startup 59% faster on Safari for a workspace with about 4,000 issues.
   ([reverse-engineered sync engine](https://github.com/wzhudev/reverse-linear-sync-engine), praised by Linear's CTO; [sync talk](https://linear.app/now/scaling-the-linear-sync-engine); [startup changelog](https://newsletter.linear.app/issues/linear-changelog-startup-performance-improvements-493398))
6. **Keyboard-first but discoverable.** Cmd/Ctrl K, single-key actions (C to create, and so on), and context menus that show the same shortcuts so people learn them. ([invisible details](https://linear.app/now/invisible-details); [select issues](https://linear.app/docs/select-issues))
7. **Invisible details.** Submenus use a hover "safe triangle". They say an L-shaped mouse path cost "a fraction to 1–2 seconds" per interaction, for people doing hundreds of interactions a day. (invisible details)
8. **Native feel and strict alignment.** They followed Apple standards and aligned labels and icons across the sidebar and tabs, "felt more than seen". ([part II](https://linear.app/now/how-we-redesigned-the-linear-ui))
9. **Pay down design debt on purpose.** They redesign every 2 to 3 years, and the 2026 refresh unified headers and view controls across every surface. They tested it behind an internal toggle and rolled it out to a growing share of workspaces. ([a design reset](https://linear.app/now/a-design-reset); [2026 changelog](https://linear.app/changelog/2026-03-12-ui-refresh))
10. **Touch adapts through tokens, not separate layouts.** On touch devices, item height goes from 28 to 36px and gaps from 2 to 5px. Hover styles only apply to fine pointers. (bundle)

## What UDesign should take from it

1. **Replace radius 0 with a small ladder:**
   - 4px for controls and inputs
   - 6px for nav items, row hover backgrounds and chips
   - 8px for cards and comments
   - 12px for menus, popovers, dialogs and the inset main panel

   Use pills only for filter chips. That is still clearly harder-edged than the presentation profile. The ECHELON "task" scenario (6px radius, 48px rows) is already closer to Linear than the operations profile is, so it is a natural model for the migration, not something to erase.
2. **Adopt Linear's sizes, which fit the existing 44px touch floor:** 44px list rows and headers, 36px group headers, 28px toolbar controls on fine pointers going to 36px on touch, 32px menu items, and a 720px command menu. Keep text at 13 to 14px with weight about 450. Show figures with tabular numbers in the UI font (Linear sets `tabular-nums` in its UI font and uses mono only for code) instead of JetBrains Mono everywhere. The "too much" feeling is mostly the mono figures and the tight padding.
3. **Separate regions by tone, not lines.**
   - The default border becomes the subtle color, not the strong one, at 0.5px on HiDPI screens, with fewer dividers.
   - Dim the sidebar one step.
   - Set the main content as an inset panel (8px margin, 12px radius) on the stone canvas.
   - Keep shadows only for floating layers (menus, dialogs, toasts).
4. **Generate the palette from 3 OKLCH inputs** (stone base, brass #c79f6b accent, contrast), the way Linear went from 98 variables to 3. Show status with a fixed-hue icon family, and priority with single-color bars where only urgent is colored. Brass stays the one accent control per screen.
5. **Make it feel fast through behavior:**
   - Hover in at 0ms and out at 150ms; transitions at 250ms or less.
   - Put hover styles inside `(any-hover:hover) and (any-pointer:fine)`.
   - Update the screen immediately on edits, with no spinners for local actions.
   - Add Cmd K and single-key shortcuts, shown in menus and tooltips.
   - Offer a 5-step text-size setting instead of a density toggle.

## Caveats

- Bundle constants say what the code uses. I did not trace which token each component applies; the 13px base text is the main inference.
- I could not measure the signed-in app directly, so status icon drawings and some radii come from the homepage replica or product knowledge.