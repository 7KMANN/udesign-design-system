# Operations profile reskin: diagnosis, research, three directions (2026-12-11)

Source tags: [cur] current-profile inventory, [liked] liked looks, [cons] consumer map, [lin] Linear, [pgr] Primer/Geist/Radix, [adm] admin apps, [spd] speed. Current values were re-read from `udesign-design-system/dist/tokens.css`. **In every direction column, a value without a tag is a proposal.**

## 1. Diagnosis

| # | Why it reads as "too much" | Value today | Evidence |
|---|---|---|---|
| 1 | The default line is the strong line, and every container draws it | `--border` #d6cdb9 light (lightness about 0.85), #524a3e dark (`tokens.css:236, :452`) | Polaris's default border is about 0.92 and Plane's subtle one 0.94, so ours is two steps darker [adm]. Shadow-1 and shadow-2 are `none`, so borders are the only hierarchy: card, table, pane and input all draw the same heavy box [liked D.1] |
| 2 | Zero radius everywhere | 0/0/0 (`tokens.css:270-272`) | 530 `rounded-*` uses that authors wrote collapse to 0 through `globals.css:43-52` [liked D.2]. No reference tool uses 0 [adm, pgr] |
| 3 | Mono for every figure | `--font-numeric: var(--font-data)` (`:259`), applied to the whole AppShell | 294 `figure` and 57 `font-mono` uses make dates, phone numbers and quantities wider and louder than the words next to them [liked D.4]. Linear, Geist, Primer and Plane use mono for code only [lin, pgr, adm] |
| 4 | A flat type scale with no small-text role | 14/15/17/20/24, ranked by weight only (D-27). The registry hardcodes `text-sm`/`text-xs` and has no `--text-sm` [cur §3-4] | Authors fill the gap with 9-11px text: 210 uses, 102 of them at 10px [liked D.3] |
| 5 | Padding with no breathing room | `--surface-padding` 12px. 16px was explicitly rejected (D-27) | 12px next to a 14px body and 10px labels [liked D.5]. The references use 16 for stacks and overlays [pgr] |
| 6 | A heavy hover and pressed ladder | Hover #e4ded0 is presentation's border colour. Pressed #d6cdb9 is the border colour itself (`:252-253`) | A hovered row looks like one more bordered block. On top of that there are three surface tones: panel, white card, and a white sidebar with a strong edge [liked D.8] |
| 7 | Screen composition, which D-11 licensed | "Density is not a fault in operations" (DECISIONS.md:261) | Leads has 5 regions, 8-10 toolbar controls with 4 separators, and an 8-column table. A project page has 4 cards and 5 sub-panels. The calculator is one card with about 90 props [liked D]. Tokens cannot fix this: GlobalVision has about 1,900 hardcoded sizes and about 1,060 small-text spots [cons] |

**Not the problem:**
- 44px rows: Linear's issue row is 44px too [lin].
- Uppercase: only 3 uses [liked].
- The warm palette: Linear moved warmer in its 2026 refresh [adm].

**Keep:**
- **Palette and bans:** warm stone plus brass #c79f6b. The cold-slate ban (bans 7 and 10, `lint-design.mjs:200-206`) and the mono/uppercase ban (D-02).
- **Accent budget (D-09):** one accent-filled control per screen, never in chrome or repeated blocks.
- **AppShell (D-20):** persistent sidebar, fixed viewport, panes scroll. It is the same layout type as Linear and GitHub Projects [cur].
- **Touch rule (D-33):** 44px on coarse pointers, compact on a fine pointer. Linear and Primer do the same [lin, pgr].
- **Variables (D-21, Δ-10):** every profile difference is a variable, so GlobalVision and Boutique inherit a token change from a tag bump [cons].
- **Motion:** 70/150/250/350ms and the 200ms indicator delay already match Linear's 0.1/0.25/0.35s [lin].
- **Shape:** the square edge where panes meet the viewport.
- **ECHELON's proven moves:** 6px only on things you touch, separation by fill instead of boxes, at most 4 things per row [liked A].

## 2. What the best do

| # | Principle | Measured values |
|---|---|---|
| 1 | Small radii by role. Never 0, never above 12 in a dense UI | Linear: 4 controls, 6 nav items, 8 cards, 12 menus, dialogs and main panel [lin]. Primer 3/6/12, Geist 6 on the page and 12 for floating layers [pgr]. Plane 4/6/8, Polaris 8/12 [adm] |
| 2 | The default border is the light one; the strong one is for inputs, hover and emphasis | Primer #d1d9e0, Geist #EAEAEA, Polaris #E3E3E3 (about 0.92), Plane subtle 0.94 [pgr, adm] |
| 3 | Hierarchy comes from background steps, and the chrome recedes | Linear: "structure should be felt not seen", 0.5px hairlines on 2x screens, a dimmed sidebar [lin]. Plane: canvas at 0.961 with a white panel rounded 8px. Polaris: #F1F1F1 page with white cards. Shopify 2026 removed containers [adm] |
| 4 | Flat on the page; shadow plus a 1px ring only on floating layers | Geist materials; Primer's floating-small shadow uses a 1px ring [pgr] |
| 5 | Rows of 36-44px holding 13-14px text, with horizontal lines only | Linear 44, group header 36 [lin]. Plane 44. Attio about 36, Polaris about 32-40 [adm]. Primer 28/36/44 [pgr] |
| 6 | One control ladder: small on a mouse, 44 on touch | Primer 24/28/32/40/48 with 32 as default, and a 44 coarse minimum [pgr]. Linear header controls 28, sidebar items 28 going to 36 on touch [lin] |
| 7 | Body 14/20, secondary text 12-13, titles 16-24 at weight 600, no 700 | Primer body 14/21, titles 16/20/32 at 600, weights 300-600 [pgr]. Geist: label-14 is "most common", headings tracked -0.02em [pgr]. Linear 13 base, weight 450 [lin] |
| 8 | Figures in the sans face with tabular numerals; mono for codes | Geist's explicit rule. Linear and Plane use mono for code only [pgr, lin, adm] |
| 9 | Status is icon + colour + word. One solid chip per record. A fixed category palette | Primer StateLabel is solid; Label is outlined, 20/24px, 12px/500. GitHub Projects has 8 named colours [pgr] |
| 10 | Density is a setting, not a style | Primer condensed/normal/spacious. Projects has 4 row heights per view [pgr]. Linear has a 5-step font size (root 14 to 20) [lin]. Radix has `--scaling` 0.9-1.1 [pgr] |
| 11 | Peek first, full page on request, step through records without closing | Plane: side peek at 50% (full width under 768), modal, or full page with a 400px property column. Attio has prev/next ("1 of 500"). Notion has side, center or full [adm] |
| 12 | Speed is part of the design | Budgets: 100ms reaction, 50ms per handler, INP ≤200ms at p75, no indicator under 1s [spd]. GitHub renders from cache and prefetches on hover intent: P10 went from 600 to 70ms [pgr]. Linear: hover in 0s and out 0.15s, about 600 hover rules gated on `(any-hover:hover) and (any-pointer:fine)`, Cmd/Ctrl K [lin] |

## 3. Three directions

- **A. Quiet Canvas (Linear-calm):** one white work panel sits on a stone canvas, lines nearly disappear, and the keyboard does the rest.
- **B. Clear Ledger (Primer-structured):** every record lives in a lightly bordered 6px box with a labelled header, and each view has a density switch. GitHub, for a workshop.
- **C. Workshop (UDesign blend):** a square frame, 2/4/6px corners only on what you touch, Montserrat page titles, comfortable 48px rows. ECHELON and Shop Floor turned into a general profile.

### 3.1 Token spec compared with current operations

| Token | Current | A. Quiet Canvas | B. Clear Ledger | C. Workshop |
|---|---|---|---|---|
| Radius sm / md / lg | 0 / 0 / 0 (pill 999) | 4 / 6 / 10 | 3 / 6 / 12 (Primer [pgr]) | 2 / 4 / 6 (v1 functional was 2/3/4 [cons]) |
| Where radius applies | nowhere | Controls 4. Nav items, row hover and chips 6. Work panel, menus and dialogs 10. Viewport edge 0 | Checkbox 3. Buttons, inputs, boxes and tables 6. Overlays 12 | Checkbox 2. Controls, rows and nav 4. Cards, menus and dialogs 6. Panes and frame 0 |
| Divider colour, light / dark | #d6cdb9 / #524a3e | #e4ded0 / #474036 (presentation's values, already contrast-tested) | same | same; rows at 60% opacity (ECHELON [liked A]) |
| Divider weight | 1px | 1px, 0.5px on screens at 2x or more [lin] | 1px | 1px |
| Where lines appear | every container | Work-panel edge, the list/peek seam, inputs. No row lines, no card borders | Every box, every table row, the header and the sidebar edge | Pane seams, and partial row dividers after the tick column that hide on hover |
| Input / emphasis border | #d6cdb9, #8a8172 | Unchanged (dark input #786c5a). #8a8172 on hover and focus only | unchanged | unchanged |
| Light: canvas / sidebar / work surface | #f4f1ea / #fff / #fff | #f4f1ea / #f4f1ea (no edge) / #fff panel | #fff page / #fff sidebar with a divider / box headers #f4f1ea, inset #efe9dd | #f4f1ea / #fff / #fff cards |
| Light: hover / pressed / selected | #e4ded0 / #d6cdb9 / #f3ead9 | #f4f1ea in the panel, #efe9dd in the sidebar / #efe9dd / #f3ead9 + a 2px deep-accent bar | 4% / 7% ink overlay / #f3ead9 + bar | #efe9dd / #e4ded0 / #f3ead9 + bar |
| Dark: canvas / sidebar / work surface | #11100e / #13110f / #191714 | #11100e / #11100e / #191714 | #191714 page and sidebar / headers #211e1a / inset #11100e (darker than the page, as in Primer [pgr]) | #11100e / #13110f / #191714 |
| Dark: hover / pressed / selected | #322d26 / #38322a / #382f25 | #211e1a / #25211c / #382f25 | 4% / 7% `--ud-panel` overlay / #382f25 | #25211c / #322d26 / #382f25 |
| `--surface-padding` (card, dialog, sheet) | 12px | 16 | 16 | 16, with 24 between groups [liked A] |
| Cell padding, horizontal | 16 | 12 [adm] | 12; first and last cells 16 [pgr] | 16 |
| Page gutter | 16 | 24 inside the panel [lin] | 16; 24 from 1280px [pgr] | 16; 24 from md; content column max 64rem [liked A] |
| Control height: fine default / fine compact / coarse | 44 / 36 / 44 | 32 / 28 / 44 | 32 md, 28 sm, 40 lg / 44 | 40 / 36 / 44; floor step 56 |
| List / table row | 44 + 1px | 44, one density [lin] | Per view: 36 condensed (fine pointer only) / 44 / 48 | 48 [liked A]; 40 compact as an opt-in; 56 floor |
| Table / group header | 44 | 36 [lin] | 36 on a muted fill | 32 [liked A] |
| Sidebar width | 224 (DS) / 256 (GV) | 240, resizable 200-320, collapses at 880px or less (Linear 244, 192-330 [lin]) | 256 fixed, 64 icon rail | 240 |
| Nav item | n/a | 32 fine / 44 coarse | 32 / 44 [pgr] | 40 / 44 [liked A] |
| Toolbar | min 44, children 36 | 44 including the hairline, plus a 44 view bar when filters are on [lin] | 48 | 56 [liked B, adm] |
| Body | 14/400 | 14/20, 400 | 14/21, 400 | 14/20, 400; row title 15/22 |
| Secondary / label | label 12/500 only | 13/18 at 400; label 12/16 at 500 | 12/18; label 12/16 at 500 | 13/18; label 12/16 at 500 |
| h3 / h2 / h1 | 15/600, 17/600, 20/700 | 14/600, 16/600, 20/600 | 16/600, 20/600, 24/600 | 15/600, 18/650, 22/650 |
| Display | 24/700 Geist | 24/600 Geist, -0.02em | 32/600 Geist. That is 2.29x the body, which breaks the 1.8x contract test | 28/800 Montserrat, page titles only. That is 2.0x, which also breaks the test |
| Text floor | none (9-11px in use) | 12 | 12 | 12 |
| Weights | 400/500/600/700 | 400/450/500/600 | 400/500/600 | 400/500/600/650, plus Montserrat 800 |
| Figures | JetBrains Mono, tabular | Geist tabular; mono for IDs, SKUs and codes | same | same |
| Shadow | none / none / shadow-3 on overlays | None on the page. Overlays get shadow-3 + a 1px ring | same as A | Shadow-2 on the one lifted element (the open detail panel or operator card); overlays as in A |
| Focus ring | 2px, offset 2px, #9e7545 / accent-300 | 2px, offset 1px | 2px inset, offset -2px [pgr] | unchanged |

**Shared by all three:** 16px padding, a 12px text floor and Geist tabular figures. The research converges on these. The directions differ in five things: how regions are separated, radius, the density model, the type voice and the detail pattern.

The new hover and pressed values must pass the ladder in `contrast.test.mjs` (at least 1.03:1). By my own calculation, A light gives 1.13 and 1.07 and C light gives 1.07 and 1.11. B's overlays are not computed yet.

### 3.2 A. Quiet Canvas

- **Layout:**
  - The canvas holds the sidebar and one inset work panel: 8px margin, 10px radius (Linear uses 8 and 12 [lin]).
  - The panel holds the toolbar, an optional view bar and the list.
  - Detail opens as a side peek: 50% wide, at least 480px [adm]. J/K and prev/next step through records, Esc closes, and an expand button opens a full page with a 280-320px property column.
  - Each record has its own URL. Modals are only for create and confirm.
- **ECHELON:** the scenario is retired.
  - 6px becomes md, Geist counts become the base, and rows go from 48 to 44.
  - The category hues become a shared 8-hue palette.
  - TaskCheck and the 3s undo window move into the registry.
  - The 13.5rem side menu becomes a nested group in the main sidebar. That ends the 4-5 column nesting [liked A].
- **Shop Floor:**
  - Jobs become rows with a peek, and the tabs become saved views.
  - The operator screen is a full-screen route at the "Larger" text size (Linear's root 20px, 1.25x [lin]): rows go from 44 to 55 and controls from 32 to 40, provided sizes are in rem.
  - It loses the card and photo feel.
- **375px:**
  - The panel goes full bleed (margin 0, radius 0), and the nav becomes the existing sheet (`min(20rem,85vw)` [cur]).
  - Rows keep 44px and wrap their properties under the title [adm].
  - The peek becomes a full-screen route.
  - Filters go in a bottom Radix Sheet, not Vaul [spd].
  - The toolbar folds into search plus an overflow menu.
- **Speed:**
  - Keyboard first: Cmd/Ctrl K (cmdk is already installed [spd]), single-key actions with an off switch (WCAG 2.1.4), shortcut hints in menus, safe-triangle submenus [lin].
  - A persisted SWR cache for instant cold opens.
  - A 5-step text-size setting instead of a density toggle.
- **Supersedes or amends:** the common set (3.5), plus D-20 (inset panel, sidebar without an edge, panes no longer butting), D-33 and ban 20 (32 default and 28 compact on a fine pointer) and D-41/Δ-25 (close-button room recomputed). Keeps D-23 and bans 7 and 10: Linear's cool base is not copied.
- **Risks:**
  - It is the most generic of the three; D-10 warns against generic looks, and warm stone is the only thing carrying the identity.
  - The panel against the canvas is about 1.13:1 by my calculation (#fff on #f4f1ea), which may wash out on cheap monitors and on the shop floor.
  - 32px buttons are a big step down from 44.
  - Every list needs routing work for the peek.

### 3.3 B. Clear Ledger

- **Layout:**
  - A white page, a sidebar with a divider, and a 48px header.
  - Lists are tables in 6px boxes: muted header, numbers right-aligned, one sorted column, at most one visible row action [pgr].
  - A record opens as a full page: a main column plus a 280-320px property column (the GitHub issue page and Polaris's 2-column page [adm]). An optional side panel gives a quick look.
  - Each view has options: density, visible columns, group by, and sums in group headers [pgr].
- **ECHELON:** the scenario is retired. 48px becomes the "comfortable" preset and 6px becomes md. The hues become the category palette and TaskCheck moves to the registry. The side menu becomes view tabs above the list.
- **Shop Floor:**
  - A Projects-style board or table grouped by what holds each job.
  - StateLabel chips (icon + colour + word).
  - Spacious density at the press.
  - The operator screen is a stepper page with 40/48 controls.
- **375px:**
  - Boxes go edge to edge with radius 0 under 544px [pgr, adm].
  - Comparison tables keep priority columns, a sticky header and first column, and scroll sideways. Lists you work record by record fall back to cards [spd].
  - Density is forced to 48 on touch, and the property column stacks under the main column.
- **Speed:**
  - Cache-first render and hover-intent prefetch, with a 200ms "instant" target [pgr].
  - TanStack Virtual on long tables. `useVirtualizer` is unused today and pairs with the installed react-table [spd].
  - `content-visibility` on long static lists (render went from 232 to 30ms in web.dev's test [spd]).
  - `Ctrl+Shift+\` opens the row actions menu.
- **Supersedes or amends:** the common set, plus D-33 and ban 20 (a 28/32/40 ladder, 44 on touch), D-22 (density extended into a per-view setting), the D-27 1.8x ratio (display 32) and Δ-22 (re-verify the inset ring). Keeps D-20 and D-23.
- **Risks:**
  - It is still boxes, just lighter ones.
  - It does not force progressive disclosure, so 8-column screens can stay "too much".
  - It is the least warm of the three.
  - QA grows to 12 states per table: 3 densities × 2 themes × 2 pointer types.

### 3.4 C. Workshop

- **Layout:**
  - AppShell as it is (D-20): a square frame with panes butting on light seams.
  - Content sits in a centred column of at most 64rem under a Montserrat page title.
  - The detail panel is 20-22rem from 1080px, a sheet below that, and full screen on a phone [liked A].
  - Status is in words first ("what holds the job" [liked B]), with one verb-first next step per item. Step-by-step flows get a bottom action bar.
- **ECHELON:** it is the template, so the scenario folds in whole.
  - Rows stay 48, titles 15, with fill hover and partial dividers. Row corners go from 6 to 4.
  - The raw 650, 13px and 4px values become tokens (`--fw-strong`, `--text-sm`).
  - The hues become the category palette.
- **Shop Floor:** keeps its structure (list plus sticky job panel, stepper, bottom bar) and moves to operations.
  - Card radius 16 to 6, title from Montserrat 40 to 28, body 16 to 14, section padding from 32-64 to 16-24 [liked B].
  - The press gets a floor density step, not a separate scenario: 56px controls and a 60px stepper [liked B].
- **375px:** ECHELON's phone pattern.
  - The side menu becomes bottom-bar destinations and the panel goes full screen.
  - The title shrinks from 28 to 22, which needs a D-46 fluid step.
  - A sticky action bar uses `env(safe-area-inset-bottom)` and `dvh` [spd]. Rows stay 48.
- **Speed:**
  - Undo instead of confirm, with ECHELON's 3s window (`tokens.css:607`) as a system rule.
  - Optimistic ticks.
  - Container queries for list and detail.
  - Speculation rules and `@view-transition` for static tools [spd].
  - Montserrat must be self-hosted and subset; Shop Floor and the Pages admin pull it from Google Fonts today [cons].
- **Supersedes or amends:** the common set, plus D-19 and D-27 type (operations display becomes Montserrat; D-02 bans mono, uppercase and cold greys, not Montserrat, but this narrows the profile fork D-02 relies on), D-23 and bans 4 and 21 (one shadow-2 element per screen), D-33 (40 default) and D-46. Keeps D-19's butting panes and D-09: brass hairlines are rejected because they would put the accent in chrome. Brass stays on selection, focus and the commit button.
- **Risks:**
  - It is the closest to today, so it may read as "operations with lighter lines", not Linear.
  - 48px rows fit about 16 rows per 800px, against 18 at 44.
  - 40px buttons look chunky in toolbars.
  - Display type in a tool brings back the presentation feel Kaleb said does not suit dashboards [liked B].

### 3.5 Common to all three

- **Supersede:**
  - D-11. This needs Kaleb's own words, since it is his dictated conviction.
  - D-19 items 2 (0px) and 4 (mono figures).
  - D-27 items 1-2, including the "Rejected: 16px" line.
  - D-28: rows move from padding to a new `--row-height`.
- **Amend:** D-65 departures 1, 5 and 11 go into the base.
- **Rewrite:** DESIGN.md:121, :137, :153, :227, :355 and :447, and AGENTS.md:43.
- **Keep:** D-02, D-07/D-08, D-09, D-21, D-35/36/42, D-50, ban 12, ban 24, and Δ-22/Δ-23 (re-verified).
- **New tokens:** `--row-height`, `--sidebar-width`, `--toolbar-height`, `--control-padding-x`, `--text-sm`, `--text-label`, `--border-width`, `--focus-ring-width`, `--cat-1..8`, `--undo-window`. Each needs a `build.mjs` map entry, or it is silently dropped, plus a contract test [cur].
- **Registry fixes:**
  - Replace the `text-sm`/`text-xs` literals in 16 files, the table `px-4`, alert `p-4`, empty-state `p-6`, metric `text-2xl` and the AppShell `14rem` [cur §4].
  - Fix the bare `border-b` in `table.tsx:20,30,37`. It falls back to Tailwind's cool grey in the showcase [cur].
- **Tests that will break:** `token-contract.test.mjs:198-205, :207-215, :217-224, :233-241`, `layout-audit.spec.ts:295-310`, `test-registry.mjs:63-84` and the close-room literals [cur].
- **Speed baseline:**
  - The budgets from section 2.
  - Optimistic updates by default. Exceptions: sending invoices, NocoDB deletes, anything financial.
  - Undo instead of confirm for reversible actions.
  - No indicator under 1s.
  - Animate only `transform` and `opacity`.
  - Hover in at 0ms and out at 150ms, fine pointers only.
  - Field INP measured in GlobalVision's `perf/` harness [spd, lin].

### 3.6 Migration cost

| Tool [cons] | A | B | C |
|---|---|---|---|
| GV shell + `components/ui` | M (inset panel, resizable sidebar, peek, palette) | S-M (Button sizes, DataTable density) | S-M (title slot, panel) |
| GV screens (SHOP OS, finance, leads, relation, parcels, maintenance) | L: every list gets a peek and a route | M-L: tables and cards map to boxes almost 1:1 | L: every screen re-laid as column + panel |
| ECHELON | S | S | XS |
| Boutique organizer + staff (v3.7.1, 166 hardcoded sizes) | S-M | S-M | S-M |
| Pages admin, runner, font admin (about 2,000 CSS lines) | M | M | M |
| Shop Floor (3,009-line artifact) | L | M-L | M |
| Parquet workbench (not in git) | S | S | S |
| Status page admin (v1.3.1, Tailwind 3) | M | M | M |
| XKEYSCORE UI, Gatts | S, or fold into GV `/xkeyscore` | S | S |

All three also pay GlobalVision's density cleanup of about 1,900 hardcoded sizes.

## 4. Recommendation

My pick is a hybrid, **"Calm Workshop"**: A's structure, B's density setting and tables, and C's identity rules. Where it differs from A:
- **Radius:** 4 / 6 / 8, as in Plane [adm]; the work panel is 8.
- **Controls on a mouse:** 36 default (today's ratified compact value) and 32 compact. 44 on touch.
- **Rows:** a per-view density of 36 / 44 (default) / 48 (ECHELON) / 56 (floor).
- **Type:** body 14, meta 13, label 12. h3 15/600, h2 18/600, h1 22/600, display 24/600 in Geist. 24 is 1.71x the body, inside the contract.
- **Detail:** a peek on lists, and B's full page with a property column for project, lead and client records.
- **Status:** words first (C) on B's icon + colour + word chips.

Why:
1. **It fixes causes 1-6 in the tokens.** GlobalVision's `globals.css` and Boutique's `tokens.css` import pass radius, colour and padding through on a tag bump [cons], so screens improve before anyone touches them.
2. **It is where the leaders landed in 2026:** a tinted canvas with one panel, light dividers and fewer containers (Linear, Shopify, Plane [lin, adm]). That is the look Kaleb named.
3. **It stays recognisably UDesign:** warm stone, brass only for the commit action and selection (D-09), square viewport edges, Geist. 4/6/8 stays sharper than Polaris (8/12) and presentation (7/10/16).
4. **It ends ECHELON's outlier status without a new profile.** 6px is md, 48 is a density step, the hues become a shared palette, and TaskCheck and undo go to the registry.
5. **One density mechanism covers both extremes:** condensed for the calculator and accounting, floor for the press. The speed work is app-side and does not depend on the visual pick, so it can start now.

Questions only Kaleb can answer:
1. **Lines or tone?** Looking at Linear's issue list and GitHub's Projects table side by side on the leads data: tone separation (A) or light boxes (B)? If boxes, B becomes the base.
2. **Montserrat?** Montserrat page titles inside tools (C's warmth, at the cost of a font load and the 1.8x rule), or Geist only?
3. **Button size on a mouse?** 32 like Linear and GitHub, 36 like the hybrid, or 40 like ECHELON and Shop Floor? Bigger moves the pick toward C.

## 5. Rollout

1. **Tokens.** On a branch, change `tokens/functional.tokens.json`. Add the new tokens to the `build.mjs` maps and the contract tests. Fix the registry literals and the table border bug.
2. **Showcase first** (AGENTS.md). Build pages for:
   - the shell with a list and peek;
   - a record page;
   - a table with the density switch;
   - ECHELON's Today screen without the scenario;
   - the Shop Floor board and operator screen at floor density.

   Load A, B, C and the hybrid as four stylesheets in the existing picker (`App.tsx:138-140`), next to `history/v3.9.0`, so Kaleb can compare them in one tab.
3. **Kaleb approves in a browser:** light and dark, at 1200, 768 and 375px (`App.tsx:128-131`), with a mouse and on touch.
4. **Record the decisions:**
   - D-67: the new operations archetype. It supersedes D-11, D-19 items 2 and 4, D-27 and D-28, amends D-33, and amends D-20 or D-23 depending on the pick.
   - D-68: the density setting and the end of the task scenario (amends D-65).
   - D-69: the floor step.
   - D-70: the speed rules.

   Then update DESIGN.md, AGENTS.md and `udesign-docs/standards/design/globalvision-functional-profile.md`.
5. **Release v4.0.0** with `npm run release -- major`. It is a visual break and reverses a recorded conviction.
6. **Migrate** in this order:

| # | Tool | Value | Effort | Why this position |
|---|---|---|---|---|
| 1 | GV shell + `components/ui` (pin v4, `shadcn add`) | High | M | Every GV screen inherits it |
| 2 | ECHELON | High | S | Removes the outlier and proves the density step |
| 3 | Boutique organizer + staff | High | S-M | Outside users see it; tokens only |
| 4 | GV SHOP OS + finance | High | L | The worst "too much" screens [liked D] |
| 5 | Shop Floor | High | M-L | Kaleb already says presentation was wrong for it. Needs D-69, and the edit goes through the owning account or the invited-editor access |
| 6 | GV leads, relation, parcels, maintenance | Medium | L | Used daily, but large |
| 7 | Parquet workbench | Medium | S | Put it in git first |
| 8 | Pages admin console, runner, font admin | Medium | M | Decide the Runner's Client Mode first |
| 9 | Status page admin | Low | M | Moves off v1.3.1; the public page goes to presentation |
| 10 | XKEYSCORE UI, Gatts | Low | S | Or fold them into GV |
| - | Order forms | - | S | Retire them to Boutique |
| - | Invoice Ninja portal | - | - | A separate presentation task |

**Parallel speed work in GlobalVision**, gated by INP in the `perf/` harness [spd]:
- SWR `optimisticData` with `rollbackOnError`, and a persisted cache.
- `useLinkStatus` and `cacheComponents`.
- A virtualized leads table.
- Cmd/Ctrl K.