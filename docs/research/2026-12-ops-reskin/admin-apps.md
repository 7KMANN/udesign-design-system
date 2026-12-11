# Calm, dense admin UIs: research for a new UDesign operations profile

I compared 10 tools, plus Linear as a cross-reference because Kaleb named it. Three findings matter most for UDesign:

- **Nobody uses 0 radius.** Every tool rounds a little: about 4–6px on controls and 8–12px on panels and cards.
- **UDesign's default line is too dark.** Its default border is about two lightness steps darker than the default border in Polaris or Plane (measured below).
- **Separation comes from layout and background steps, not grids of lines.** The best tools sit one raised work panel on a tinted canvas and use few, soft dividers. Linear's 2026 refresh and Shopify's 2026 admin redesign both moved further this way.

Confidence labels: **[S]** read from source code or official token files (high). **[D]** official docs, blog or changelog (high to medium). **[T]** third-party teardown (medium to low). **[E]** my estimate, not verified.

## 1. Comparison table

| App | Radius | Row height | Base font | Sidebar | Separation | Neutrals | Detail pattern |
|---|---|---|---|---|---|---|---|
| **Plane** (open source; preview branch read Dec 2026) | Controls 4px (xs), 6px (sm–lg), 8px (xl); main content panel 8px [S] | List row min 44px with 12px vertical padding [S] | 13px with ~20px line height (1.54) in lists, 14px in the detail view. Inter Variable; IBM Plex Mono for code only [S] | 250px default, resizable 236–350px, extended 300px. Plus a rail of 32px icon buttons. Header 52px [S] | Grey canvas plus one white, 8px-rounded content panel with a subtle border. Layers step by background colour; very faint shadows only on raised items and overlays [S] | Near-pure grey, faintly cool (oklch chroma ≤0.009). Canvas L 0.961, subtle border L 0.94, strong border L 0.88 [S] | "Peek" with 3 user-switchable modes [S]:<br>• side peek, 50% width (full width under 768px)<br>• modal, 5/6 of the screen<br>• full screen, with a 400px property column |
| **Shopify Polaris** (React tokens v12/13; 2026 values unpublished) | Scale 0/2/4/6/8/12/16/20/30px/full. Cards 12px from the sm breakpoint up, 0 below it. Buttons 8px [S] | Table cell padding 6px, header text 12px, so rows ≈32–40px [S padding / E height] | body-md 13px/20px, Inter. Headings stay small: 13–14px (sm/md), 20px (lg), 24px (xl) [S] | 240px nav. Nav items 28px desktop, 40px mobile. Top bar 56px [S]. In 2026, search and notifications moved into a collapsible side nav [D] | White cards on a #F1F1F1 page with a 1px bevel shadow [S]. 2026 redesign removed "unnecessary containers" [D] | Pure grey (R=G=B): page #F1F1F1, surface #FFF, border #E3E3E3, text #303030, secondary text #616161 [S] | Full page in 2 columns: main column up to 662px plus a 240–320px side column [S] |
| **Stripe Dashboard** | Est. 4–8px. Docs list example values (buttons 4, forms 6, overlays 8), not confirmed defaults [D-example/E] | Est. ~40px; docs example table row padding 8px [E] | ~14px, Söhne or system font [T] | Est. ~220–240px, grouped by product [E] | Mostly white, hairline row dividers, few cards [E]. Official spacing scale 2/4/8/16/24/32/48px [D] | Cool blue-grey; e.g. #EBEEF1 secondary button in a docs example [D-example] | List page leads to a full detail page. App content opens in a side drawer next to the page, or a drawer with a blocking backdrop for long tasks [D] |
| **Attio** | Est. 6–8px [E] | ~36px, one density only [T] | 14px Inter [T, low] | Est. 220–240px [E] | Edge-to-edge table, no card wrapper. Column headers 12px, medium weight, muted, not uppercase [T] | Est. neutral greys on white [E] | Clicking the name opens the full record page. Hovering a row shows a preview icon that opens a right side panel with prev/next arrows ("1 of 500") and an expand button [D] |
| **Notion** | Est. 3–6px on hover states and menus [E] | Database rows est. 33–36px; sidebar rows ~28px [T, low] | 16px page text, ~14px interface; per-page "Small text" option [D option / E sizes] | ~240px, resizable [T] | Sidebar is a warm off-white background step; almost no borders; hover backgrounds [E/T] | **Warm**: text #37352F, secondary background #F7F6F3, grey #787774 [T, community-measured] | Per view, "Open pages as": side peek, center peek or full page. Tables, boards and lists default to side peek; calendar and gallery to center peek. Mobile opens full screen [D/T] |
| **Raycast** | Est. 10–12px window, 6–8px selection [E] | Est. ~40px [E] | Est. 13–14px [E] | None; a single command window, est. ~750px wide [E] | One floating window, selected-row highlight, and a bottom action bar showing title, toasts and actions with shortcuts [D] | Dark-first neutral greys [T] | Optional split detail pane on the right; docs advise moving row accessories into it when shown [D]. Enter runs the primary action; ⌘K opens all other actions [D] |
| **Superhuman** | Est. small [E] | Single-line rows, est. ~40px [E] | 14px rows, 16px email body [T, low] | Minimal; split-inbox tabs instead [E] | Whitespace, almost no borders [E] | Neutral greys (#F5F5F5, #EBEBEB) [T, low] | Opening a message replaces the list (keys o to open, u to go back) [T] |
| **Things 3** | Est. ~6px on cards [E] | Est. ~32px; title plus small indicator icons [E] | System font [E] | Areas in bold, projects lighter [T] | Mostly white space, bold type, sparse colour [T] | Neutral white [T] | A to-do lifts into an editable card in place while the list fades. Notes, checklist, tags and deadline live only in the card [T] |
| **Todoist** | Est. 4–6px [E] | Est. two lines: title plus a small metadata line [E] | Est. 14px [E] | Est. ~280px [E] | Est. hairlines, hover actions [E] | Est. neutral [E] | Task view: content on the left, attribute sidebar on the right [D]. Details in section 2 |
| **Height** | n/a | n/a | n/a | n/a | n/a | n/a | Shut down 24 Sept 2025 [T]. Excluded |
| *Linear (cross-reference)* | n/a | n/a | n/a | Sidebar dimmed so it recedes [D] | 2026 refresh: fewer dividers, softer and rounded [D] | Moved from cool bluish grey to warmer, less saturated grey; the team warns too warm looks muddy [D] | n/a |

**Where UDesign operations sits today** (lightness values computed by me, approximate):

| UDesign token | Value | Lightness | Closest reference |
|---|---|---|---|
| Canvas `--ud-panel` | #f4f1ea | ≈0.958 | Matches Plane's canvas (0.961) and Polaris' page (0.958) |
| Default border (today = `--ud-border-strong`) | #d6cdb9 | ≈0.85 | Equals Plane's *most emphatic* border tier (0.847) |
| `--ud-border` | #e4ded0 | ≈0.90 | Close to Polaris' default border (#E3E3E3, 0.916) |

Polaris' default border is ≈0.92 and Plane's subtle border is 0.94, so the operations default line is about two steps darker than both. That alone explains much of the "too much" feeling.

## 2. Cross-cutting patterns

1. **Tinted canvas plus one raised work panel.** Plane uses a grey canvas with a white 8px-rounded panel. Polaris uses white cards on #F1F1F1. Hierarchy comes from background steps, not a grid of lines.
2. **Fewer, lighter dividers.**
   - Linear (2026): cut dividers, softened their contrast, rounded their ends.
   - Shopify (2026): removed unnecessary containers.
   - Attio: no card around tables.
   - Notion: almost borderless.
   - Default dividers sit at lightness ≈0.92–0.94; stronger borders are for inputs.
3. **13–14px body with ~20px line height, and small headings.** Polaris and Plane use 13px; Stripe, Attio and Superhuman about 14px. Polaris' medium heading is only 14px; hierarchy comes from weight and 3–4 text colour tiers (primary, secondary, tertiary, placeholder).
4. **Radius scales with element size.**
   - Plane: 4 to 6px on controls, 8px on panels.
   - Polaris: 8px buttons, 12px cards.
   - Stripe docs examples: 4, 6 and 8px.
   - None of these tools use 0, and none go above 12px on admin surfaces except pills.
5. **Rows are 36–44px padded containers, not grid cells.** Attio ~36, Polaris ~32–40, Stripe ~40 (est.), Plane 44. Horizontal hairlines only; no vertical grid lines.
6. **Progressive disclosure.**
   - Plane: checkbox and drag handle hidden until hover; property chips collapse to fit the row width, keeping at least 240px for the title.
   - Attio: preview icon on hover; automation events collapsed by default.
   - Todoist: unused attributes shown compact; remove button on hover.
   - Things: all metadata lives inside the expanded card.
7. **Peek first, full page on request, step through without closing.** Plane (side, modal, full), Notion (side, center, full), Attio (preview, then expand), Stripe (drawer, or drawer with backdrop), Raycast (split detail). Attio's prev/next arrows and Todoist's J/K keys move between records without leaving the view.
8. **The user picks which properties show.** Plane's Display dropdown, Notion's property visibility, Raycast moving accessories into the detail pane.
9. **Comfortable by default, compact as an opt-in.**
   - Raycast: Interface Size setting (Default, Large, Larger) that scales everything; Compact Mode shows only the search bar until you type.
   - Notion: Small text and Full width per page.
   - Attio: compact vs standard list cards on record pages.
   - Polaris: a condensed table mode.
10. **Navigation recedes.** Linear dims its sidebar. Shopify's side nav collapses and absorbs search and notifications. Sidebars converge on 240–250px and are resizable or collapsible.
11. **Speed is a design feature.**
    - Superhuman: 100ms maximum, under 50ms target, local email database, pre-renders the threads you will likely open next, minimal animation, shortcut hints shown in the interface.
    - Raycast: render immediately with an empty list, then fill it.
    - Everyone: keyboard first with ⌘K.
12. **Mobile restructures instead of shrinking.**
    - Polaris: cards go edge-to-edge with no radius below the sm breakpoint; nav items grow from 28 to 40px.
    - Plane: properties wrap under the title below 768–1024px; side peek goes full width.
    - Notion: no side peek on mobile.
    - Stripe: kept the same tables, filters and modals but adapted them for small screens.
    - Todoist mobile: attribute chips under the title and a sticky comment bar.

## 3. What UDesign should take

1. **Radius.** 4px for checkboxes, badges and row hover. 6px for buttons, inputs and menus. 8px for panels, cards, dialogs and the peek. Pills stay round; panes that touch the viewport edge stay square. That is "hard, rounded a bit", in line with Plane and below Polaris.
2. **Separation.**
   - Canvas `--ud-panel` (#f4f1ea), with one white 8px work panel on it.
   - Default divider = `--ud-border` (#e4ded0) or lighter.
   - Keep `--ud-border-strong` (#d6cdb9) for inputs only.
   - No shadows except overlays.
   - This replaces "panes butting on strong hairlines". Keep the warm stone palette (Linear's 2026 move supports it), but keep chroma low on large surfaces.
3. **Rows and type.**
   - Rows: 40px default, 36px compact, 48px on touch screens; 12px side padding; horizontal lines only; hover = one background step.
   - Type: body 14px/20px (13px in compact).
   - Figures: use Geist with tabular numerals for numbers in columns, and keep JetBrains Mono for IDs and codes (UDID, SKU). This differs from today's "mono for all figures"; no reference tool uses mono for every figure.
4. **Progressive disclosure.** Rows show the title plus 2–3 key properties. Each view gets a "Display" menu for the rest. Quick actions appear on hover with a fine pointer and stay visible on touch screens.
5. **Detail pattern.** Side peek (about 50% width, minimum ~480px) with prev/next and J/K, plus an expand button to a full page. The full page uses a main column and a 280–320px property column. Modals only for create and confirm.
6. **One density setting with three steps** (compact, comfortable, touch) that scales row height, font and padding, like Raycast. ECHELON's "task" scenario (48px rows, 6px radius) then becomes the touch or comfortable step instead of an outlier.
7. **Sidebar.** 240px default, resizable about 220–320px, collapsible. Nav items 32px with a fine pointer and 44px on touch. Nav text in the secondary colour so it recedes.
8. **Speed budget.** Interactions under 100ms, optimistic updates, cached data drawn instantly, ⌘K with shortcut hints. Keep the one accent-filled control per screen.

## Gaps

- Stripe, Attio, Raycast and Superhuman don't publish their size values. Those cells are estimates or third-party.
- Polaris values come from its React tokens (v12/13); the values for Shopify's September 2026 redesign aren't published.
- Notion's warm hex values are measured by the community, not published by Notion.
- No credentials or accounts were used. Nothing was changed on disk except scratch files, kept in `C:\Users\Kaleb\AppData\Local\Temp\claude\s\941062289379\scratchpad`.

## Sources

**Source code and token files**
- Plane source (preview branch): `packages/constants/src/sidebar.ts`, `apps/web/components/sidebar/resizable-sidebar.tsx`, `apps/web/components/issues/issue-layouts/list/block.tsx`, `apps/web/hooks/use-list-row-properties-budget.ts`, `apps/web/components/issues/peek-overview/view.tsx`, `apps/web/app/(all)/[workspaceSlug]/(projects)/layout.tsx` on https://github.com/makeplane/plane
- Plane tokens: https://unpkg.com/@makeplane/propel/dist/styles/variables.css
- Polaris tokens: https://github.com/Shopify/polaris/tree/main/polaris-tokens/src (size.ts, colors.ts, themes/base/border.ts, text.ts, font.ts, shadow.ts)
- Polaris components: `polaris-react/src/components/AppProvider/global.css`, `Navigation/Navigation.module.css`, `IndexTable/IndexTable.module.css`, `Card/Card.tsx`, `Button/Button.module.css`

**Official docs and blogs**
- Shopify: https://www.shopify.com/blog/admin-new-look and https://shopify.dev/changelog/prepare-your-app-for-the-shopify-admins-new-look
- Stripe: https://docs.stripe.com/stripe-apps/style, https://docs.stripe.com/stripe-apps/design, https://docs.stripe.com/connect/embedded-appearance-options
- Attio: https://attio.com/help/reference/managing-your-data/records/create-and-view-records, https://attio.com/changelog/2026/record-page-redesign
- Raycast: https://developers.raycast.com/api-reference/user-interface/list, https://www.raycast.com/blog/a-fresh-look-and-feel, https://www.raycast.com/changelog/macos/0-66, https://manual.raycast.com/search-bar
- Superhuman: https://blog.superhuman.com/superhuman-is-built-for-speed/
- Notion: https://www.notion.com/releases/2022-07-20, https://www.notion.com/help/customize-and-style-your-content
- Todoist: https://www.todoist.com/inspiration/todoist-new-task-view
- Linear: https://linear.app/now/behind-the-latest-design-refresh

**Third-party (lower confidence)**
- Stripe (designer portfolio): https://mattstromawn.com/projects/stripe-dashboard/
- Attio design team interview: https://verifiedinsider.substack.com/p/design-at-attio
- Attio row height and headers: https://www.saasframe.io/examples/attio-companies-table
- Superhuman reconstruction: https://blakecrosley.com/guides/design/superhuman
- Notion colours: https://mobbin.com/colors/brand/notion
- Notion peek modes: https://www.makeuseof.com/change-notion-side-peek-setting/
- Things 3 review: https://www.macstories.net/reviews/things-3-beauty-and-delight-in-a-task-manager/
- Height shutdown: https://alternativeto.net/news/2025/3/height-project-management-tool-to-shut-down-by-september-2025/