import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import { check } from "../bin/rules.mjs"

// The static-HTML component layer (plan Phase 3). Lockstep with the React
// registry is behavioural, not pixel: the rules motion-adoption.test.mjs holds
// the TSX to, re-aimed at css/components.css, plus a name-parity list.

const root = process.cwd()
const cssPath = path.join(root, "css/components.css")
const css = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, "utf8") : ""
const registryItems = JSON.parse(fs.readFileSync(path.join(root, "registry.json"), "utf8")).items.map((i) => i.name)

// Every registry item: the classes that mirror it, or why it has none. Fail-closed
// both ways: a new React component with no entry fails, and so does a class the
// stylesheet ships that no entry declares. Mirror what a generator reaches for
// (plan 3.1, evidence in the S2 ledger), not the registry.
const MIRROR = {
  // W4-07 (D-105): ud-btn-wrap is Button wrap's twin; ud-card-description CardDescription's.
  button: ["ud-btn", "ud-btn-primary", "ud-btn-secondary", "ud-btn-outline", "ud-btn-ghost", "ud-btn-destructive", "ud-btn-link", "ud-btn-wrap"],
  card: ["ud-card", "ud-card-header", "ud-card-description"],
  badge: ["ud-badge", "ud-badge-neutral", "ud-badge-info", "ud-badge-success", "ud-badge-warning", "ud-badge-danger", "ud-badge-progress", "ud-badge-brand", "ud-badge-solid", "ud-badge-icon", "ud-badge-wrap"],
  // W3-09: the sticky leading column and its edge, the twins of TableHead and TableCell sticky="start".
  table: ["ud-table", "ud-table-scroll", "ud-table-numeric", "ud-table-sticky", "ud-table-group", "ud-table-sort", "ud-table-sticky-columns", "ud-table-sticky-start", "ud-table-sticky-edge"],
  input: ["ud-input"],
  textarea: ["ud-input"],
  "empty-state": ["ud-empty-state", "ud-empty-state-icon", "ud-empty-state-title", "ud-empty-state-description", "ud-empty-state-action"],
  pressable: ["ud-pressable"],
  "lockup": ["ud-lockup"],
  "page-canvas": ["ud-page-canvas", "ud-page-section", "ud-page-section-band", "ud-page-section-compact-top", "ud-page-section-compact-bottom", "ud-page-header", "ud-contact-footer"],
  "app-shell": ["ud-app-shell", "ud-app-shell-sidebar", "ud-app-shell-toolbar", "ud-app-shell-panes", "ud-app-shell-pane", "ud-app-shell-menu"],
  // W4-14 (D-104): ud-avatar-sm is Avatar size="sm"'s twin.
  avatar: ["ud-avatar", "ud-avatar-lg", "ud-avatar-sm"],
  "nav-item": ["ud-nav", "ud-nav-item", "ud-nav-group"],
  counter: ["ud-counter"],
  "use-appearance": "a hook: a static page writes data-theme and data-density on <html> itself",
  "use-overlay": "a hook for React portals: a static page's native <dialog> and popover (D-83, wave 2 slice 4) need no host lookup or Escape guard, since the top layer stacks them",
  popover: "needs script for positioning and dismissal (Base UI); the static overlays of wave 2 slice 4 are ud-dialog, ud-sheet and ud-toast",
  kbd: ["ud-kbd", "ud-kbd-group"],
  menu: "needs script for roving focus, typeahead, submenus and dismissal (Base UI); a static page offers its actions as buttons or links",
  "context-menu": "needs script for the right click, the keys and the long press (Base UI); a static page offers the same actions another way, as every context menu must",
  combobox: "needs script to filter and pick as one types (Base UI); a static form uses ud-native-select or an <input> with a <datalist>",
  picker: "needs script for the search, the order and the apply-at-once (Base UI); a static page uses ud-native-select or the static ChoiceGroup",
  // Static batch 2 (W2-26 to W2-30, D-83, Δ-114): the twins below run dist/ud-static.js.
  toaster: ["ud-toast-region", "ud-toast-slot", "ud-toast", "ud-toast-icon", "ud-toast-text", "ud-toast-title", "ud-toast-description", "ud-toast-actions", "ud-toast-action", "ud-toast-close", "ud-toast-countdown"],
  "confirm-dialog": ["ud-dialog", "ud-dialog-header", "ud-dialog-title", "ud-dialog-description", "ud-dialog-footer"],
  drawer: "needs script for the swipe, the snap points and the keyboard inset (Base UI); a static page uses the bottom ud-sheet (W2-26)",
  "copy-button": ["ud-copy", "ud-copy-status"],
  alert: ["ud-alert", "ud-alert-neutral", "ud-alert-info", "ud-alert-success", "ud-alert-warning", "ud-alert-danger", "ud-alert-progress", "ud-alert-brand", "ud-alert-title", "ud-alert-description", "ud-alert-icon", "ud-alert-actions", "ud-alert-dismiss", "ud-alert-flush"],
  select: "Base UI behaviour, and a native <select> is ban 9",
  "native-select": ["ud-native-select"],
  "choice-group": ["ud-choice-group", "ud-choice-group-items", "ud-choice", "ud-choice-label", "ud-choice-swatch", "ud-choice-mark", "ud-choice-detail", "ud-choice-description", "ud-choice-group-note"],
  gallery: ["ud-gallery", "ud-gallery-main", "ud-gallery-thumbs", "ud-gallery-thumb", "ud-gallery-whole", "ud-gallery-view", "ud-gallery-view-close"],
  // W4-13 (D-98): ud-description-list-dense is variant="dense"'s twin.
  "description-list": ["ud-description-list", "ud-description-list-dense"],
  // ud-checkbox-tile: the large check tile (wave 2 open issue 10), a label around ud-checkbox.
  checkbox: ["ud-checkbox", "ud-checkbox-tile", "ud-checkbox-tile-label", "ud-checkbox-tile-detail"],
  // v5.2.0 Q-06: CheckboxField renders the static label line's own class.
  "checkbox-field": ["ud-checkbox-field"],
  // Wave 5 slice 1 (W5-06, W5-07, Δ-222): TaskCheck, Switch and Slider moved to Base UI.
  "task-check": "Base UI behaviour, and a native checkbox is ban 9; scenario-only (D-65), no static use",
  switch: "Base UI behaviour; no generator wrote one",
  slider: "Base UI behaviour, and a native range is ban 9",
  field: "no generator wrote a label, hint and error group; .ud-label covers the label",
  dialog: ["ud-dialog", "ud-dialog-header", "ud-dialog-title", "ud-dialog-description", "ud-dialog-footer", "ud-dialog-close"],
  sheet: ["ud-sheet", "ud-dialog-header", "ud-dialog-title", "ud-dialog-description", "ud-dialog-footer", "ud-dialog-close"],
  tooltip: "needs script for positioning (Base UI); no generator wrote one",
  tabs: "needs script for roving focus; the underline look ships as ud-link-tabs, LinkTabs' twin, links rather than tabs",
  "icon-button": ["ud-btn-icon"],
  "progress-ring": "motion primitive, renders computed values; no static use",
  "rolling-consistency-chip": "motion primitive over Badge; no static use",
  moment: "gamification, gated behind data-game; no static use",
  "status-badge": "StatusBadge is Badge with a required tone and busy: ud-badge and ud-spinner are its twin",
  // v5.1.0 slice F (Δ-284 proposed): the static twin, on ud-card.
  "metric-card": ["ud-metric-card", "ud-metric-card-label", "ud-metric-card-value", "ud-metric-card-change", "ud-metric-card-trend", "ud-metric-card-detail"],
  "responsive-collection": "a show/hide wrapper with no surface of its own",
  spinner: ["ud-spinner", "ud-spinner-sm"],
  skeleton: ["ud-skeleton"],
  // Wave 3 slice 1 (W3-03 to W3-06, D-86, D-87, D-88): ListRow renders these classes itself, so the
  // React row and the static one read one stylesheet (plan 3.10). v5.1.0 (Δ-263): the reason a row
  // cannot be ticked, ud-list-row-unselectable.
  "list-row": ["ud-list-rows", "ud-list-row", "ud-list-row-check", "ud-list-row-title", "ud-list-row-meta", "ud-list-row-controls", "ud-list-row-actions", "ud-list-group", "ud-list-group-toggle", "ud-list-row-lead", "ud-list-row-unselectable", "ud-divided"],
  // Wave 3 slice 2 (W3-09, W3-12): DataTable draws with Table, so its static form is ud-table; Pagination
  // writes ud-pagination's own markup, one stylesheet for both (D-95 proposed).
  "data-table": "a static table is ud-table (the row lines, the sticky header, ud-table-sticky-start); sorting, grouping, the selection and virtual rows need script (plan 3.10)",
  pagination: ["ud-pagination", "ud-pagination-prev", "ud-pagination-next", "ud-pagination-page"],
  "bulk-bar": "the selection needs script (the range, the count, Select all, the apply-at-once with undo); a static list ticks its rows with native checkboxes and offers its actions as buttons (plan 3.10)",
  "use-selection": "a hook: a static list's ticks are native checkboxes, drawn by ud-list-row's :has(), with no range (plan 3.10)",
  "use-shortcut": "a hook: a static page binds no single keys (no static selection script, plan 3.10)",
  // Wave 3 slice 3 (W3-17 to W3-22, D-90, D-92, D-95): each renders its static twin's classes.
  search: ["ud-search", "ud-search-clear"],
  "link-tabs": ["ud-link-tabs", "ud-link-tabs-item"],
  // v5.1.0 (Δ-282): the static filter row and its "+ Filtre" select.
  "filter-bar": ["ud-filter-chip", "ud-filter-chip-field", "ud-filter-chip-op", "ud-filter-chip-value", "ud-filter-chip-remove", "ud-filter-bar", "ud-filter-add", "ud-filter-bar-trigger", "ud-filter-sheet-body"],
  // Wave 3 slice 4 (W3-24 to W3-28, D-91, D-93): ToggleGroup renders these classes itself, so the React
  // group and a static page's checkboxes read one stylesheet (plan 3.10). The segmented ChoiceGroup
  // reads choice-group's classes, under data-variant="segmented".
  "toggle-group": ["ud-toggle-group", "ud-toggle", "ud-toggle-input", "ud-toggle-check"],
  "saved-views": "a saved view is kept, changed and saved by script; a static page links its views as ud-link-tabs, one link a view (plan 3.10)",
  "display-options": "the display is part of a saved view, which needs script; a static page offers its sort and group as links or a ud-native-select in a form (plan 3.10)",
  "use-view-state": "a hook: a static page has no working state, its address is the view (plan 3.10)",
  // Wave 3 slice 5 (W3-31, W3-34, D-94, D-95): Progress renders ud-progress itself; the command menu has
  // no static twin.
  progress: ["ud-progress", "ud-progress-indicator"],
  "command-menu": "filtering as one types, the keys, the sub-lists and the focus need script, and D-83 adds no module for it; a static page links its screens in its navigation",
  // Wave 4 slice 1 (W4-06, D-99): no class of their own. The generator writes the words; the overdue
  // mark is Badge B, the time a <time datetime title>.
  "due-date": ["ud-badge", "ud-badge-warning", "ud-badge-icon"],
  "relative-time": "the generator writes the words once, in a <time datetime title> with the whole date; nothing moves on a static page, so there is no class and no script",
  // Wave 4 slice 2 (W4-09 to W4-16): its entries here.
  // The Peek's twin is the list-and-detail layout (W4-12, Δ-202): the open item from the server or :target.
  peek: ["ud-list-detail", "ud-list-detail-list", "ud-list-detail-panel"],
  // Wave 4 slice 3 (W4-17 to W4-21): its entries here.
  // W4-17, W4-18 (D-100): no static twin. W4-19 (D-102): Breadcrumbs renders ud-breadcrumbs itself.
  "date-picker": "the typed date, the presets and the month need script (react-day-picker); a static form uses a native <input type=\"date\"> in ud-input",
  "time-field": "the typed time and its list need script (Base UI); a static form uses a native <input type=\"time\"> in ud-input",
  breadcrumbs: ["ud-breadcrumbs", "ud-breadcrumbs-menu"],
  // Wave 4 slice 4 (W4-22 to W4-27; D-97, D-101, Δ-207 to Δ-209): Steps and Disclosure leave the static
  // patterns for their React twins, which render the same markup; RecordLayout and Timeline render their
  // static twins' classes, so the React and the static record read one stylesheet.
  steps: ["ud-steps"],
  disclosure: ["ud-disclosure"],
  "record-layout": ["ud-record", "ud-record-header", "ud-record-main", "ud-record-side"],
  timeline: ["ud-timeline", "ud-timeline-day", "ud-timeline-items", "ud-timeline-item", "ud-timeline-hidden", "ud-timeline-badge", "ud-timeline-body", "ud-timeline-text", "ud-timeline-who", "ud-timeline-time", "ud-timeline-actions", "ud-timeline-more", "ud-timeline-toggle", "ud-timeline-comment"],
  "property-list": "a value edited in place needs script (the pickers, the edit model, the search); a static page shows a record's facts read-only in ud-description-list (dense in operations, D-98), and its times as a <time datetime title>",
  "editable-text": "editing in place needs script (the keys, the save and its refusal, the undo toast); a static page edits in a form with ud-input",
  // Wave 4 slice 5 (W4-28 to W4-33): its entries here.
  // Wave 5 slice 1 (W5-04 to W5-07): no new item; the reasons above say Base UI where a part moved.
  // Wave 5 slice 2 (W5-08 to W5-12): no new item; Select's and Tooltip's reasons above say Base UI.
  // Dialog, Sheet and ConfirmDialog keep their twins (ud-dialog, ud-sheet), which already move on
  // @starting-style and nothing at rest, as the Base UI parts now do.
  // Wave 5 slice 3 (the board, D-111): its entries here.
  // W5-16, W5-17 (Δ-232): the Board and its static twin. The moves (the slot, the held copy, the
  // folded column's button) are data-slot parts of these classes, not classes of their own.
  board: ["ud-board", "ud-board-column", "ud-board-column-header", "ud-board-limit", "ud-board-cards", "ud-board-card", "ud-board-card-title", "ud-board-card-meta"],
  // Wave 5 slice 4 (the edit grid, D-112): its entries here.
  "edit-grid": "needs script (the keys, the cursor, the commit and its refusal, the undo toast); a static page edits through a form of ud-table rows with ud-input cells that posts to the server",
  // Wave 5 slice 5 (integration): its entries here.
  core: "a bundle, not a component",
  // v5.1.0: figures, table, board.
  "committed-input": "a field that saves on blur needs script; a static page posts a form",

  // v5.1.0: pickers and menus.
  // Δ-270: no static twin.
  autocomplete: "suggestions fetched as one types need script; a static page uses a plain ud-input",

  // v5.1.0: shell and record.
  "appearance-provider": "a context for React; a static page writes data-theme and data-density on <html> itself",
  // v5.2.0 (Q-07): the Appearance section, its static twin written by udStatic.markup.appearance and run by dist/ud-static.js.
  "appearance-settings": ["ud-appearance", "ud-appearance-header", "ud-appearance-title", "ud-appearance-description", "ud-appearance-field", "ud-appearance-label", "ud-appearance-switch"],
  fold: "its buttons sit beside the toggle, which a static ud-disclosure summary cannot hold; D-83 adds no module for it",
  presence: "who is viewing comes from a live feed and needs script; no static tool shows it",

  // v5.1.0: filters and static twins.
  // Δ-283 (proposed): the code block and inline code, worn by CodeBlock and Code themselves.
  "code-block": ["ud-code-block", "ud-code"],

  // v5.2.0 (Q-01, Δ-306 proposed): several figures in one surface, worn by MetricGroup itself.
  "metric-group": ["ud-metric-group"],

}

// Static batch 1's new patterns (D-74, roadmap spec 22): classes a generated page needs before their
// React twins, which come in wave 3. Each has a workbench page of its own
// (showcase/src/workbench/specs/<name>.tsx, tests/workbench/coverage.test.ts STATIC_ONLY) under the
// name its React twin will take. Fail-closed like MIRROR: a class here ships, and a shipped class is
// declared here or there.
const STATIC_PATTERNS = {
  // Wave 4 slice 4 (W4-25, Δ-208): steps and disclosure have their React twins now, so they are in MIRROR.
  // Static batch 2 (W2-28): the product tile, whose React form is Pressable plus Card.
  "product-tile": ["ud-product-tile", "ud-product-tile-photo", "ud-product-tile-title", "ud-product-tile-meta"],
}

const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
  selector: m[1].trim(),
  body: m[2],
}))
const classesIn = (selector) => [...selector.matchAll(/\.(ud-[a-z0-9-]+)/g)].map((m) => m[1])
const shipped = new Set(rules.flatMap((r) => classesIn(r.selector)))
const hasState = (cls, state) => rules.some((r) => r.selector.split(",").some((s) => classesIn(s)[0] === cls && s.includes(state)))
// A variant (ud-btn-primary) always sits beside the class it extends (ud-btn), so it
// inherits that class's states (Δ-14: a variant appends -<variant>).
const hasOwnOrBaseState = (cls, state) => [...shipped].some((base) => (cls === base || cls.startsWith(`${base}-`)) && hasState(base, state))

test("every registry item is mirrored or skipped with a reason, and nothing else is", () => {
  assert.deepEqual(Object.keys(MIRROR).sort(), [...registryItems].sort())
})

test("every declared class ships, and every shipped class is declared", () => {
  const declared = new Set([...Object.values(MIRROR).filter(Array.isArray).flat(), ...Object.values(STATIC_PATTERNS).flat()])
  assert.deepEqual([...declared].filter((c) => !shipped.has(c)), [], "declared but missing from css/components.css")
  assert.deepEqual([...shipped].filter((c) => !declared.has(c)), [], "shipped but not declared in MIRROR")
})

test("anything clickable has a pressed state (ban 16)", () => {
  const clickable = rules.filter((r) => /cursor:\s*pointer/.test(r.body)).map((r) => classesIn(r.selector)[0])
  assert.ok(clickable.length >= 2, "expected at least the button and pressable classes")
  assert.deepEqual(clickable.filter((c) => !hasState(c, ":active")), [])
})

// Δ-93: the pointer says what a press does, as on the React parts
// (tests/components/cursor-and-press.test.tsx): the hand on whatever presses, not-allowed on a
// disabled control, progress on a pending ud-btn. A disabled control keeps the pointer's events, so
// its not-allowed shows; it is written after the hover and press rules, so it shows neither.
test("whatever presses shows the hand, a disabled control not-allowed, a pending ud-btn progress (Δ-93)", () => {
  const parts = (r) => r.selector.split(",").map((s) => s.trim())
  const withCursor = (value) => rules.filter((r) => new RegExp(`cursor:\\s*${value}`).test(r.body)).flatMap(parts)
  const hand = withCursor("pointer")
  // The element an :active rule presses (an :active inside :not() is not a press). A ud-btn variant
  // sits beside ud-btn; ud-native-select presses its wrapper, so the chevron moves, and its select
  // takes the pointer.
  const pressed = [...new Set(rules.flatMap(parts).filter((s) => /:active(?!\))/.test(s) && !s.includes("aria-busy")).map((s) => s.slice(0, s.search(/:active(?!\))/))))]
  assert.ok(pressed.length >= 10, "expected the button, pressable, table, nav, pagination, disclosure and gallery presses")
  // A variant or a state ([aria-current]) of a class takes the class's own cursor.
  const base = (s) => s.replace(/^\.ud-btn-[a-z]+/, ".ud-btn").replace(/(\.ud-[a-z-]+)\[[^\]]*\]/g, "$1")
  const shows = (s) => hand.includes(s) || hand.includes(base(s)) || hand.includes(`${s} > select`)
  assert.deepEqual(pressed.filter((s) => !shows(s)), [], "a pressed element with no cursor: pointer")
  const notAllowed = withCursor("not-allowed")
  const disabled = [...new Set(rules.flatMap(parts).filter((s) => /:disabled$/.test(s)))]
  assert.ok(disabled.length >= 5)
  assert.deepEqual(disabled.filter((s) => !notAllowed.includes(s) && !notAllowed.includes(base(s))), [], "a disabled control with no cursor: not-allowed")
  const hidden = rules.filter((r) => /pointer-events:\s*none/.test(r.body) && parts(r).some((s) => /:disabled$/.test(s)))
  assert.deepEqual(hidden.map((r) => r.selector), [], "pointer-events: none hides a disabled control's cursor")
  assert.ok(notAllowed.includes('.ud-pagination > a[aria-disabled="true"]'), "the disabled end of ud-pagination")
  assert.ok(withCursor("progress").some((s) => s.startsWith('.ud-btn[aria-busy="true"]')), "a pending ud-btn shows progress")
  const busy = rules.find((r) => r.selector === '.ud-btn[aria-busy="true"]')
  assert.doesNotMatch(busy?.body ?? "", /pointer-events/, "a pending ud-btn keeps the pointer's events, so its progress shows")
})

test("press implies a focus-visible ring (AGENTS.md rule 2)", () => {
  const pressed = [...new Set(rules.filter((r) => r.selector.includes(":active")).flatMap((r) => r.selector.split(",").map((s) => classesIn(s)[0])))]
  assert.ok(pressed.length >= 2)
  assert.deepEqual(pressed.filter((c) => !hasOwnOrBaseState(c, ":focus-visible")), [])
  assert.doesNotMatch(css, /:focus(?![-\w])/, "use :focus-visible, never :focus")
})

// The static twin of motion-adoption's press-scale check: an :active rule that scales a
// class through `transform` or `scale` eases only if that class transitions the same property.
// The pressed selector is the :active rule's own, less :active, so a descendant part (the
// gallery's arrows and thumbnails) is matched as written, not by its first class.
test("a pressed scale eases: the class transitions the property its :active rule sets", () => {
  const pressedScales = rules.flatMap((r) => r.selector.split(",").filter((s) => s.includes(":active")).flatMap((s) =>
    [...r.body.matchAll(/(?:^|;|\s)(transform|scale)\s*:/g)].map((m) => ({ pressed: s.trim().replace(":active", ""), property: m[1] })),
  ))
  assert.ok(pressedScales.length >= 4, "expected the button, pressable and gallery press scales")
  const transitioned = (pressed) => rules
    .filter((r) => r.selector.split(",").some((s) => s.trim() === pressed))
    .flatMap((r) => [...r.body.matchAll(/transition-property\s*:\s*([^;]+)/g)].flatMap((m) => m[1].split(",").map((p) => p.trim())))
  assert.deepEqual(pressedScales.filter(({ pressed, property }) => {
    const properties = transitioned(pressed)
    return !properties.includes(property) && !properties.includes("all")
  }), [])
})

// Mirrors the React shell: explicit rows at every width, so a short phone page
// does not stretch the toolbar (the implicit rows below 768px were auto).
test("the static shell keeps the toolbar's height and gives the panes the rest at every width", () => {
  const base = rules.find((r) => r.selector === ".ud-app-shell")
  assert.ok(base, ".ud-app-shell rule missing")
  assert.match(base.body, /grid-template-rows:\s*auto minmax\(0, 1fr\)/)
})

test("every transition names a --motion-* duration (ban 19)", () => {
  const transitions = rules.flatMap((r) => [...r.body.matchAll(/transition\s*:([^;]+)/g)].map((m) => m[1]))
  assert.ok(transitions.length >= 2)
  assert.deepEqual(transitions.filter((t) => !t.includes("var(--motion-duration-")), [])
})

test("no raw colour and no --ud-* primitive (bans 1 and 3)", () => {
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/i)
  assert.doesNotMatch(css, /--ud-/)
})

test("the stylesheet passes the checker it ships beside", () => {
  assert.ok(css.length > 0, "css/components.css is missing")
  assert.deepEqual(check([{ file: "components.css", text: css }]), [])
})

test("the build appends the stylesheet to both compiled token files", () => {
  for (const file of ["dist/tokens.css", "dist/tokens-functional.css"]) {
    const compiled = fs.readFileSync(path.join(root, file), "utf8").replace(/\r\n/g, "\n")
    assert.ok(css && compiled.includes(css.replace(/\r\n/g, "\n")), `${file} does not carry css/components.css; run npm run build`)
  }
})

test("the avatar is a brand-toned circle, and its large size is larger than its medium one", () => {
  const size = (selector) => {
    const rule = rules.find((r) => r.selector === selector)
    assert.ok(rule, `${selector} rule missing`)
    return Number(rule.body.match(/(?:^|;|\s)inline-size:\s*([\d.]+)rem/)?.[1])
  }
  assert.ok(size(".ud-avatar-lg") > size(".ud-avatar"))
  const base = rules.find((r) => r.selector === ".ud-avatar")
  assert.match(base.body, /var\(--tone-brand-surface\)/)
  assert.match(base.body, /var\(--tone-brand-border\)/)
  assert.match(base.body, /var\(--tone-brand-foreground\)/)
  const compiled = fs.readFileSync(path.join(root, "dist/tokens.css"), "utf8")
  assert.match(compiled, /\.ud-avatar\s*\{/)
})

// Token hooks (ECH-527): the static twin reads the same hooks as the React registry, each
// with today's value as its fallback, and the shell's inset, radius and panel only from 768px.
test("the static classes read the token hooks, with today's values as fallbacks", () => {
  const plain = css.replace(/\/\*[\s\S]*?\*\//g, "")
  const mdStart = plain.indexOf("@media (min-width: 768px) {\n  .ud-app-shell {")
  assert.ok(mdStart > -1, "the shell's 768px block is missing")
  const md = plain.slice(mdStart, plain.indexOf("\n}\n", mdStart))
  const rule = (selector, source = plain) => {
    const body = source.match(new RegExp(`(?:^|\\n)\\s*${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\{([^{}]*)\\}`))?.[1]
    assert.ok(body, `${selector} rule missing`)
    return body
  }
  for (const [selector, declaration, source] of [
    [".ud-btn", "padding: 0 var(--control-padding-x, 1rem)"],
    [".ud-input", "padding: var(--field-padding-y, 0.5rem) var(--field-padding-x, 0.75rem)"],
    [".ud-badge", "font-size: var(--text-xs, 0.75rem)"],
    [".ud-badge", "line-height: var(--text-xs-leading, 1rem)"],
    [".ud-table", "font-size: var(--text-sm, 0.875rem)"],
    [".ud-table th", "height: var(--table-head-height, var(--row-height, var(--touch-target-min)))"],
    [".ud-table th", "padding: 0 var(--cell-padding-x, 1rem)"],
    [".ud-table td", "height: var(--row-height, var(--touch-target-min))"],
    [".ud-table td", "padding: var(--cell-padding-y, var(--surface-padding, 1rem)) var(--cell-padding-x, 1rem)"],
    [".ud-app-shell-toolbar", "min-height: var(--toolbar-height, var(--control-height))"],
    [".ud-app-shell-toolbar", "padding-inline: var(--toolbar-padding-x, 1rem)"],
    [".ud-app-shell", "grid-template-columns: var(--sidebar-width, 14rem) minmax(0, 1fr)", md],
    [".ud-app-shell-sidebar, .ud-app-shell-sidebar:not(:popover-open)", "border-right: var(--sidebar-border-width, 1px) solid var(--sidebar-border)", md],
    [".ud-app-shell-toolbar", "margin: var(--shell-inset, 0px) var(--shell-inset, 0px) 0 0", md],
    [".ud-app-shell-toolbar", "border-radius: var(--shell-radius, 0px) var(--shell-radius, 0px) 0 0", md],
    [".ud-app-shell-panes", "margin: 0 var(--shell-inset, 0px) var(--shell-inset, 0px) 0", md],
    [".ud-app-shell-panes", "border-radius: 0 0 var(--shell-radius, 0px) var(--shell-radius, 0px)", md],
    // D-69 (W1-13): the work panel, the twin of AppShell's. The fill holds at every width, the rim
    // and the clip from 768px; the toolbar and the panes use the panel's ladder.
    [".ud-app-shell", "font-size: var(--text-body)"],
    [".ud-app-shell", "line-height: var(--text-body-leading, 1.25rem)"],
    [".ud-app-shell-toolbar", "border-bottom: 1px solid var(--header-divider)"],
    [".ud-app-shell-toolbar", "--interactive-hover: var(--panel-hover)"],
    [".ud-app-shell-panes", "background: var(--shell-panel, transparent)"],
    [".ud-app-shell-panes", "--interactive-pressed: var(--panel-pressed)"],
    [".ud-app-shell-toolbar", "border: 1px solid var(--shell-edge)", md],
    [".ud-app-shell-panes", "border: 1px solid var(--shell-edge)", md],
    [".ud-app-shell-panes", "overflow: hidden", md],
    // W1-11, W1-13: NavItem and Counter read the same hooks as their React twins.
    [".ud-nav-item", "height: var(--nav-item-height, var(--control-height))"],
    [".ud-nav-item", "min-height: var(--touch-target-min)"],
    [".ud-nav-item[aria-current=\"page\"]", "background: var(--sidebar-accent)"],
    [".ud-counter", "height: var(--counter-height, 1.25rem)"],
    // W2-10: ud-kbd reads what Kbd reads: 20px high and wide, --radius-sm, --muted, a literal 1px --kbd-border.
    [".ud-kbd", "height: 1.25rem"],
    [".ud-kbd", "min-width: 1.25rem"],
    [".ud-kbd", "border: 1px solid var(--kbd-border, var(--border))"],
    [".ud-kbd", "border-radius: var(--radius-sm)"],
    [".ud-kbd", "background: var(--muted)"],
    [".ud-kbd", "font-variant-numeric: tabular-nums"],
    // W1-21, W1-22, W1-24: Button, the fields and Badge read the same hooks as their React twins.
    [".ud-btn", "height: var(--control-height)"],
    [".ud-btn", "min-height: var(--touch-target-min)"],
    [".ud-btn", "font-size: var(--text-body, 1rem)"],
    [".ud-btn", "line-height: var(--text-body-leading, 1.5rem)"],
    [".ud-btn", "font-weight: var(--fw-medium)"],
    [".ud-input", "height: var(--control-height)"],
    [".ud-input", "border-radius: var(--radius)"],
    [".ud-native-select > select", "height: var(--control-height)"],
    [".ud-native-select > select", "padding: 0 2.25rem 0 var(--field-padding-x, 0.75rem)"],
    [".ud-native-select > select", "border: 1px solid var(--input)"],
    [".ud-badge", "min-height: var(--badge-height, 24px)"],
    [".ud-badge", "border-radius: var(--badge-radius, 4px)"],
    [".ud-badge", "font-weight: var(--badge-weight, 600)"],
    [".ud-badge", "padding: calc((var(--badge-height, 24px) - var(--text-xs-leading, 1rem)) / 2) calc((var(--badge-height, 24px) - 0.5rem) / 2)"],
    [".ud-badge-icon", "font-size: var(--text-sm, 0.875rem)"],
    [".ud-badge-icon", "color: var(--foreground)"],
  ]) assert.ok(rule(selector, source).includes(declaration), `${selector} must declare ${declaration}`)
  const beforeMd = plain.slice(0, mdStart)
  assert.deepEqual([...beforeMd.matchAll(/var\(--shell-[a-z]+/g)].map(([read]) => read), ["var(--shell-panel"], "below 768px the shell reads the panel's fill only")
  assert.doesNotMatch(plain, /\.ud-app-shell-toolbar > \*/, "the toolbar keeps its controls at the profile's height (D-69)")
  for (const hook of ["sidebar-width", "row-height", "table-head-height", "cell-padding-x", "cell-padding-y", "control-padding-x", "field-padding-x", "field-padding-y", "toolbar-height", "toolbar-padding-x", "shell-inset", "shell-radius", "shell-panel", "text-sm", "text-xs", "text-xs-leading", "border-width", "focus-ring-width", "focus-ring-offset", "nav-item-height", "counter-height", "badge-radius", "text-body-leading", "row-divider-width", "badge-height", "badge-weight"]) {
    assert.doesNotMatch(plain, new RegExp(`var\\(--${hook}\\)`), `--${hook} is read with no fallback`)
  }
})

// Δ-251 (ud-table-box-sizing): a td is --row-height tall with its padding inside, as TableCell is
// under Tailwind's reset; a page with no reset of its own drew each row 12px taller.
test("a static table cell keeps its padding inside its size, as TableCell does (Δ-251)", () => {
  assert.match(css, /\.ud-table th,\s*\.ud-table td\s*\{[^}]*box-sizing:\s*border-box/)
})

// W0-02: every focus ring reads --focus-ring-width. A ring drawn outside its control reads
// --focus-ring-offset; one drawn inside (a field, the table's scroll region, the gallery's
// corner button) stays inside by its own width, as the React fields' inset ring does.
test("every focus ring reads the focus ring hooks", () => {
  const outlines = rules.filter((r) => /(?:^|;|\s)outline\s*:/.test(r.body))
  assert.ok(outlines.length >= 8, "expected the button, pressable, table, input, footer and gallery rings")
  for (const { selector, body } of outlines) {
    assert.match(body, /outline:\s*var\(--focus-ring-width, 2px\) solid var\(--interactive-focus\)/, `${selector}: its ring must read --focus-ring-width`)
    assert.match(
      body,
      /outline-offset:\s*(?:var\(--focus-ring-offset, 2px\)|calc\(var\(--focus-ring-width, 2px\) \* -1\))/,
      `${selector}: an outside ring reads --focus-ring-offset, an inside one its own width`,
    )
  }
  assert.doesNotMatch(css, /outline:\s*\d/, "a focus ring with a literal width")
})

// W0-03: --border-width is a surface hairline. ud-card and the ud-table rows read it; a field's
// boundary keeps its literal 1px, so no token can take it away.
test("surface hairlines read --border-width, and a field's boundary does not", () => {
  const body = (selector) => rules.find((r) => r.selector === selector)?.body ?? assert.fail(`${selector} rule missing`)
  assert.match(body(".ud-card"), /border:\s*var\(--border-width, 1px\) solid var\(--card-border, var\(--border\)\)/)
  assert.doesNotMatch(body(".ud-table tr"), /border/, "the cells draw the row line, not the row (D-70)")
  assert.match(body(".ud-table tfoot"), /border-top:\s*var\(--border-width, 1px\) solid var\(--border\)/)
  assert.match(body(".ud-input"), /border:\s*1px solid var\(--input\)/)
  assert.doesNotMatch(body(".ud-input"), /--border-width/)
})

// W0-12, D-44: every field shows when it is invalid, the static one as Input does.
test("ud-input marks an invalid field with the danger boundary, as Input does", () => {
  const invalid = rules.find((r) => r.selector === '.ud-input[aria-invalid="true"]')
  assert.ok(invalid, '.ud-input[aria-invalid="true"] rule missing')
  assert.match(invalid.body, /border-color:\s*var\(--tone-danger-foreground\)/)
})

// W0-26, ban 20, D-69: the static icon button is a square at --control-height, the twin of Button
// size="icon", never narrower than the touch floor.
test("ud-btn-icon is a square at the control height, as Button size=\"icon\" is", () => {
  const icon = rules.find((r) => r.selector === ".ud-btn-icon")
  assert.ok(icon, ".ud-btn-icon rule missing")
  assert.match(icon.body, /(?:^|;|\s)inline-size:\s*var\(--control-height\)/)
  assert.match(icon.body, /min-inline-size:\s*var\(--touch-target-min\)/)
  assert.match(icon.body, /padding-inline:\s*0/)
  assert.ok(css.indexOf(".ud-btn-icon {") > css.indexOf(".ud-btn {"), "declared after .ud-btn, so its padding wins")
})

// A ud-btn variant's hover and press skip a pending button, which keeps its rest look (D-73), and
// :where() keeps the specificity a bare :hover or :active had.
const notBusy = ':where(:not([aria-busy="true"]))'

// W0-27: the accent's three steps. Pressed reads its own role and never fades the fill, which
// took ink on it to 3.7:1.
test("ud-btn-primary presses to --primary-pressed, with no opacity", () => {
  const active = rules.find((r) => r.selector === `.ud-btn-primary:active${notBusy}`)
  assert.ok(active, ".ud-btn-primary:active rule missing")
  assert.match(active.body, /background:\s*var\(--primary-pressed\)/)
  assert.doesNotMatch(active.body, /opacity/)
  assert.match(rules.find((r) => r.selector === `.ud-btn-primary:hover${notBusy}`)?.body ?? "", /background:\s*var\(--primary-hover\)/)
})

// W0-23: ghost and link have no surface at rest, so disabled draws none; they keep the disabled
// text colour.
test("a disabled ud-btn-ghost or ud-btn-link draws no box", () => {
  const ghost = rules.find((r) => r.selector === '.ud-btn-ghost:disabled, .ud-btn-ghost[aria-disabled="true"], .ud-btn-link:disabled, .ud-btn-link[aria-disabled="true"]')
  assert.ok(ghost, "the disabled ghost rule is missing")
  assert.match(ghost.body, /background:\s*transparent/)
  assert.ok(css.indexOf(".ud-btn-ghost:disabled") > css.indexOf(".ud-btn:disabled"), "declared after the disabled surface, so it wins")
})

// W0-22: a selected row keeps its fill under the pointer and draws a 2px bar at its start.
test("a selected ud-table row keeps its fill under the pointer and draws a bar at its start", () => {
  const selected = rules.find((r) => r.selector === '.ud-table tbody tr[data-state="selected"]')
  assert.ok(selected, "the selected row rule is missing")
  assert.match(selected.body, /background:\s*var\(--interactive-selected\)/)
  assert.ok(css.indexOf('.ud-table tbody tr[data-state="selected"]') > css.indexOf('.ud-table tbody tr:not([data-state="selected"]):not(.ud-table-group):hover'), "declared after hover, so hover never hides it")
  const bar = rules.find((r) => r.selector === '.ud-table tbody tr[data-state="selected"] > :first-child')
  assert.ok(bar, "the selected row's bar is missing")
  assert.match(bar.body, /box-shadow:\s*inset 2px 0 0 var\(--interactive-selected-border\)/)
})

// W0-25, D-43: ud-input text is 16px on a phone and the small text size from 768px, as Input is.
test("ud-input text is 16px on a phone and --text-sm from 768px, as Input", () => {
  const base = rules.find((r) => r.selector === ".ud-input")
  assert.ok(base, ".ud-input rule missing")
  assert.match(base.body, /font:\s*inherit;[\s\S]*font-size:\s*1rem;[\s\S]*line-height:\s*1\.5rem/, "the size comes after the font shorthand")
  assert.match(
    css.replace(/\/\*[\s\S]*?\*\//g, ""),
    /@media \(min-width: 768px\) \{\s*\.ud-input \{ font-size: var\(--text-sm, 0\.875rem\); line-height: var\(--text-sm-leading, 1\.25rem\); \}\s*\}/,
  )
})

// W0-32: a static hover sits inside @media (hover: hover), where Tailwind 4 writes React's hover:
// classes, so a tap on a phone leaves no hover fill behind and the twins agree on a touch screen.
test("every :hover rule sits inside @media (hover: hover), as Tailwind 4 writes React's", () => {
  const source = css.replace(/\/\*[\s\S]*?\*\//g, "")
  const preludes = []
  const outside = []
  let hovers = 0
  let start = 0
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index]
    if (char === "{") {
      const prelude = source.slice(start, index).trim()
      if (prelude.includes(":hover")) {
        hovers += 1
        if (!preludes.some((outer) => /^@media\b[^{]*\(hover:\s*hover\)/.test(outer))) outside.push(prelude)
      }
      preludes.push(prelude)
      start = index + 1
    } else if (char === "}") {
      preludes.pop()
      start = index + 1
    } else if (char === ";") {
      start = index + 1
    }
  }
  assert.ok(hovers >= 9, `expected the button, pressable, table, footer and gallery hovers, found ${hovers}`)
  assert.deepEqual(outside, [], "a :hover rule outside @media (hover: hover)")
})

// W1-16 (D-71): ud-card reads the same roles as Card: its edge is --card-border (transparent in
// operations), its fill --card-fill, and in the work panel it takes --panel-card, white fields and
// the canvas ladder. ud-card-header holds a title and one action on its line.
test("ud-card reads --card-border and, in the work panel, the panel card's roles, as Card does", () => {
  const body = (selector) => rules.find((r) => r.selector === selector)?.body ?? assert.fail(`${selector} rule missing`)
  assert.match(body(".ud-card"), /background:\s*var\(--card-fill, var\(--card\)\)/)
  assert.match(body(".ud-card"), /box-shadow:\s*var\(--shadow-2\)/)
  assert.match(body(".ud-card"), /border-radius:\s*var\(--radius-lg\)/)
  assert.match(body(".ud-card"), /padding:\s*var\(--surface-padding, 1\.5rem\)/)
  const panel = body(".ud-app-shell-panes .ud-card")
  for (const declaration of ["--card-fill: var(--panel-card)", "--background: var(--panel-card-field)", "--interactive-hover: var(--canvas-hover)", "--interactive-pressed: var(--canvas-pressed)"]) {
    assert.ok(panel.includes(declaration), `a ud-card in the panel must declare ${declaration}`)
  }
  const react = fs.readFileSync(path.join(root, "registry/new-york/ui/card.tsx"), "utf8")
  for (const declaration of ["--card-fill:var(--panel-card)", "--background:var(--panel-card-field)", "--interactive-hover:var(--canvas-hover)", "--interactive-pressed:var(--canvas-pressed)"]) {
    assert.ok(react.includes(`[${declaration}]`), `Card in the panel declares ${declaration} too`)
  }
  assert.match(body(".ud-card-header"), /justify-content:\s*space-between/)
})

// W1-19 (D-70): ud-table's lines, sticky header, group heading and sortable header, the twins of
// Table's (registry/new-york/ui/table.tsx).
test("ud-table draws the row and header lines, sticks, groups and sorts as Table does", () => {
  const body = (selector) => rules.find((r) => r.selector === selector)?.body ?? assert.fail(`${selector} rule missing`)
  assert.match(body(".ud-table tbody > tr > *"), /border-bottom:\s*var\(--row-divider-width, 1px\) solid var\(--row-divider\)/)
  assert.match(body(".ud-table tbody:last-of-type > tr:last-child > *"), /border-bottom:\s*0/)
  assert.match(body(".ud-table thead th"), /box-shadow:\s*inset 0 calc\(var\(--border-width, 1px\) \* -1\) 0 var\(--header-divider\)/)
  const sticky = body(".ud-table-sticky thead th")
  for (const declaration of ["position: sticky", "top: 0", "background: var(--table-surface, var(--card-fill, var(--card)))"]) assert.ok(sticky.includes(declaration), `ud-table-sticky: ${declaration}`)
  const group = body(".ud-table .ud-table-group > th")
  for (const declaration of ["height: var(--row-height, var(--touch-target-min))", "font-size: var(--text-xs, 0.75rem)", "line-height: var(--text-xs-leading, 1rem)", "font-weight: var(--fw-semibold)", "color: var(--muted-foreground)"]) {
    assert.ok(group.includes(declaration), `ud-table-group: ${declaration}`)
  }
  assert.match(body(".ud-table-sort"), /height:\s*var\(--control-height\)/)
  assert.ok(hasState("ud-table-sort", ":active") && hasState("ud-table-sort", ":focus-visible") && hasState("ud-table-sort", ":hover"), "ud-table-sort hovers, presses and shows focus")
  const react = fs.readFileSync(path.join(root, "registry/new-york/ui/table.tsx"), "utf8")
  for (const read of ["var(--row-divider-width,1px)", "var(--row-divider)", "var(--header-divider)", "var(--card-fill,var(--card))", "var(--row-height,var(--touch-target-min))", "var(--text-xs,0.75rem)"]) {
    assert.ok(react.includes(read), `Table reads ${read} as ud-table does`)
  }
})

// The sort arrows are lucide's (ISC): each mask's path data is the icon Table renders, so the twins
// cannot drift apart.
test("ud-table-sort's arrows are lucide's own paths, as Table's icons", async () => {
  const masks = {
    "chevrons-up-down": rules.find((r) => r.selector === ".ud-table-sort::after")?.body,
    "arrow-up": rules.find((r) => r.selector === 'th[aria-sort="ascending"] > .ud-table-sort::after')?.body,
    "arrow-down": rules.find((r) => r.selector === 'th[aria-sort="descending"] > .ud-table-sort::after')?.body,
  }
  for (const [name, body] of Object.entries(masks)) {
    assert.ok(body, `${name}: the mask rule is missing`)
    const { __iconData } = await import(`lucide-react/dist/esm/icons/${name}.mjs`)
    const lucide = __iconData.node.map(([, attrs]) => attrs.d)
    for (const url of body.match(/url\("[^"]+"\)/g) ?? []) {
      const svg = decodeURIComponent(url.slice(5, -2).replace("data:image/svg+xml,", ""))
      assert.deepEqual([...svg.matchAll(/ d='([^']+)'/g)].map(([, d]) => d), lucide, `${name}: the mask's paths are lucide's`)
    }
    assert.equal((body.match(/url\(/g) ?? []).length, 2, `${name}: the mask and its -webkit- twin`)
  }
})

// W1-21 (D-69, D-73): the static Button's steps read the same roles as Button's, and pending keeps
// the width, shows a ring after --motion-delay-indicator and never greys the button out.
test("ud-btn's secondary, destructive and link steps and its pending state follow Button", () => {
  const body = (selector) => rules.find((r) => r.selector === selector)?.body ?? assert.fail(`${selector} rule missing`)
  assert.match(body(`.ud-btn-secondary:hover${notBusy}`), /background:\s*var\(--secondary-hover\)/)
  assert.match(body(`.ud-btn-secondary:active${notBusy}`), /background:\s*var\(--secondary-pressed\)/)
  assert.match(body(".ud-btn-destructive"), /background:\s*var\(--destructive\);\s*color:\s*var\(--destructive-foreground\)/)
  assert.match(body(`.ud-btn-destructive:hover${notBusy}`), /background:\s*var\(--destructive-hover\)/)
  assert.doesNotMatch(body(`.ud-btn-destructive:hover${notBusy}`), /opacity/, "destructive hovers to its role, never by fading")
  assert.match(body(`.ud-btn-destructive:active${notBusy}`), /background:\s*var\(--destructive-pressed\)/)
  assert.match(body(`.ud-btn-link:hover${notBusy}`), /text-decoration-line:\s*underline/)
  assert.ok(hasState("ud-btn-link", ":active"), "the link presses")
  for (const selector of [".ud-btn-secondary:hover", ".ud-btn-destructive:hover", ".ud-btn-link:hover"].map((s) => s + notBusy)) {
    assert.match(css, new RegExp(`@media \\(hover: hover\\) \\{\\s*${selector.replace(/[.()[\]]/g, "\\$&")} \\{`), `${selector} sits in @media (hover: hover)`)
  }
  // Pending: no hover and no press on any variant, and the pointer shows progress (D-73).
  for (const variant of ["primary", "secondary", "outline", "ghost", "destructive", "link"]) {
    for (const state of [":hover", ":active"]) {
      const bare = rules.filter((r) => r.selector.split(",").some((s) => s.trim() === `.ud-btn-${variant}${state}`))
      assert.deepEqual(bare.map((r) => r.selector), [], `.ud-btn-${variant}${state} must skip a pending button`)
    }
  }
  assert.match(body('.ud-btn[aria-busy="true"]'), /-webkit-text-fill-color:\s*transparent/)
  assert.match(body('.ud-btn[aria-busy="true"] > *'), /opacity:\s*0/)
  const ring = body('.ud-btn[aria-busy="true"]::after')
  assert.match(ring, /animation:\s*ud-spin var\(--motion-loop-spin\) linear infinite/)
  assert.match(ring, /var\(--motion-delay-indicator\)/, "the ring waits for --motion-delay-indicator")
  assert.match(css, /@starting-style \{\s*\.ud-btn\[aria-busy="true"\]::after \{ opacity: 0; \}/)
  assert.match(body('.ud-btn:disabled, .ud-btn[aria-disabled="true"]:where(:not([aria-busy="true"]))'), /background:\s*var\(--interactive-disabled\)/, "a pending button keeps its colours")
  assert.match(body(".ud-spinner"), /animation:\s*ud-spin var\(--motion-loop-spin\) linear infinite/)
  assert.match(css, /@keyframes ud-spin \{\s*to \{ transform: rotate\(360deg\); \}\s*\}/)
})

// W1-22: one line of a textarea sits as an input's does, and a native select has no block padding.
test("a one-line ud-input textarea is as tall as an input, and ud-native-select centres its line", () => {
  const body = (selector) => rules.find((r) => r.selector === selector)?.body ?? assert.fail(`${selector} rule missing`)
  assert.match(body("textarea.ud-input"), /min-height:\s*var\(--control-height\)/)
  assert.match(body("textarea.ud-input"), /padding-block:\s*calc\(\(var\(--control-height\) - 1lh - 2px\) \/ 2\)/)
  assert.match(body("textarea.ud-input:not([rows])"), /min-height:\s*6rem/)
  assert.match(body(".ud-native-select > select:hover"), /background:\s*var\(--interactive-hover\)/)
  assert.match(body(".ud-native-select > select:active"), /background:\s*var\(--interactive-pressed\)/)
  assert.match(body('.ud-native-select > select[aria-invalid="true"]'), /border-color:\s*var\(--tone-danger-foreground\)/)
})

// Lucide's icon data, through the alias module where a name is an alias (triangle-alert is
// triangle-exclamation-point in lucide-react 1.x).
async function lucideNode(name) {
  const mod = await import(`lucide-react/dist/esm/icons/${name}.mjs`)
  if (mod.__iconData) return mod.__iconData.node
  const file = path.join(root, `node_modules/lucide-react/dist/esm/icons/${name}.mjs`)
  const target = fs.readFileSync(file, "utf8").match(/from '\.\/([a-z0-9-]+)\.mjs'/)?.[1]
  assert.ok(target, `${name}: no icon data and no alias target`)
  return lucideNode(target)
}

// W1-24, D-72: ud-badge-icon draws each tone's fixed icon as a mask, and each mask is lucide's own
// icon for the version registry.json pins: every element and attribute, so the twins cannot drift.
test("ud-badge-icon's tone icons are lucide's, the icons Badge renders", async () => {
  const icons = { neutral: "circle", info: "info", success: "circle-check", warning: "triangle-alert", danger: "octagon-alert", progress: "contrast", brand: "star" }
  const badge = fs.readFileSync(path.join(root, "registry/new-york/ui/badge.tsx"), "utf8")
  const pascal = (name) => name.replace(/(^|-)([a-z])/g, (_, __, c) => c.toUpperCase())
  for (const [tone, name] of Object.entries(icons)) {
    assert.match(badge, new RegExp(`\\b${tone}: ${pascal(name)},`), `badge.tsx draws ${pascal(name)} for ${tone}`)
    const selector = tone === "neutral" ? ".ud-badge" : `.ud-badge-${tone}`
    const body = rules.find((r) => r.selector === selector)?.body ?? assert.fail(`${selector} rule missing`)
    const url = body.match(/--badge-tone-icon:\s*url\("([^"]+)"\)/)?.[1] ?? assert.fail(`${selector} sets no --badge-tone-icon`)
    const svg = decodeURIComponent(url.replace("data:image/svg+xml,", ""))
    const drawn = [...svg.matchAll(/<(circle|path|rect|line|polyline|polygon|ellipse) ([^/>]*)\/>/g)].map(([, tag, attrs]) => [
      tag,
      Object.fromEntries([...attrs.matchAll(/([\w-]+)='([^']*)'/g)].map(([, k, v]) => [k, v])),
    ])
    const lucide = (await lucideNode(name)).map(([tag, { key, ...attrs }]) => [tag, attrs])
    assert.deepEqual(drawn, lucide, `${tone}: the mask is lucide's ${name}`)
  }
  const icon = rules.find((r) => r.selector === ".ud-badge-icon::before")?.body ?? assert.fail(".ud-badge-icon::before rule missing")
  assert.match(icon, /background:\s*var\(--badge-tone-foreground\)/)
  assert.equal((icon.match(/var\(--badge-tone-icon\)/g) ?? []).length, 2, "the mask and its -webkit- twin")
  assert.match(css, /ISC licence, Lucide Icons and Contributors/)
})

// The pin: registry.json installs the lucide-react the masks were drawn from, on one minor, and the
// repository tests against that minor.
test("registry.json pins lucide-react to the installed minor", () => {
  const registry = JSON.parse(fs.readFileSync(path.join(root, "registry.json"), "utf8"))
  const installed = JSON.parse(fs.readFileSync(path.join(root, "node_modules/lucide-react/package.json"), "utf8")).version
  const specs = new Set(registry.items.flatMap((item) => item.dependencies ?? []).filter((dep) => dep.startsWith("lucide-react")))
  assert.deepEqual([...specs], [`lucide-react@~${installed.split(".").slice(0, 2).join(".")}.0`], "every item names the same pin")
  for (const item of registry.items) {
    const imports = (item.files ?? []).some((file) => /from "lucide-react"/.test(fs.readFileSync(path.join(root, file.path), "utf8")))
    if (imports) assert.ok((item.dependencies ?? []).some((dep) => dep.startsWith("lucide-react@")), `${item.name} imports lucide-react and must list the pin`)
  }
})

// W1-25: ud-alert is Alert's twin (spec 21): the tone fills it and draws its edge (an alert is not a
// card, so D-71 leaves its border), --radius-lg corners, the --border-width hairline, the icon first.
test("ud-alert reads the same tone roles, corners and hairline as Alert", () => {
  const body = (selector) => rules.find((r) => r.selector === selector)?.body ?? assert.fail(`${selector} rule missing`)
  const base = body(".ud-alert")
  for (const declaration of ["border: var(--border-width, 1px) solid var(--alert-tone-border)", "border-radius: var(--radius-lg)", "background: var(--alert-tone-surface)", "color: var(--alert-tone-foreground)", "padding: var(--space-4)"]) {
    assert.ok(base.includes(declaration), `.ud-alert must declare ${declaration}`)
  }
  const react = fs.readFileSync(path.join(root, "registry/new-york/ui/alert.tsx"), "utf8")
  for (const read of ["rounded-[var(--radius-lg)]", "border-[length:var(--border-width,1px)]", "p-4", "[&>svg]:absolute", "[&>svg]:size-4", "[&>svg~:not([data-slot=alert-dismiss])]:pl-7", "font-semibold leading-none", "text-[length:var(--text-sm,0.875rem)] leading-relaxed"]) {
    assert.ok(react.includes(read), `Alert reads ${read}, as ud-alert does`)
  }
  for (const tone of ["neutral", "info", "success", "warning", "danger", "progress", "brand"]) {
    const toneBody = body(`.ud-alert-${tone}`)
    for (const part of ["surface", "border", "foreground"]) {
      assert.ok(toneBody.includes(`--alert-tone-${part}: var(--tone-${tone}-${part})`), `ud-alert-${tone} sets its ${part}`)
      assert.ok(react.includes(`var(--tone-${tone}-${part})`), `Alert's ${tone} reads --tone-${tone}-${part}`)
    }
  }
  assert.match(body(".ud-alert > svg ~ :not(.ud-alert-dismiss),\n.ud-alert > .ud-alert-icon ~ :not(.ud-alert-dismiss)"), /padding-left:\s*1\.75rem/, "the text moves over for the icon, as [&>svg~...]:pl-7, and the dismiss does not")
  assert.match(body(".ud-alert-title"), /font-weight:\s*var\(--fw-semibold\)/)
  assert.match(body(".ud-alert-description"), /font-size:\s*var\(--text-sm, 0\.875rem\)/)
})

// W2-33 (Δ-115): Alert's wave 2 parts and their twins. The icon is the tone's fixed icon, the one
// Badge B draws (D-72): ud-alert-icon's masks are ud-badge-icon's, byte for byte, and Alert renders
// badge.tsx's toneIcons. The actions narrow as Button compact; the dismiss is a control square in
// the corner that the text keeps clear of, with the shared hover, press and focus; flush is square.
test("Alert's icon, actions, dismiss and flush match their ud-alert twins", () => {
  const body = (selector) => rules.find((r) => r.selector === selector)?.body ?? assert.fail(`${selector} rule missing`)
  const icon = (b) => b.match(/--(?:badge|alert)-tone-icon:\s*(url\("[^"]+"\))/)?.[1]
  for (const tone of ["neutral", "info", "success", "warning", "danger", "progress", "brand"]) {
    const badge = icon(body(tone === "neutral" ? ".ud-badge" : `.ud-badge-${tone}`))
    assert.ok(badge, `ud-badge-${tone} sets its icon`)
    assert.equal(icon(body(`.ud-alert-${tone}`)), badge, `ud-alert-${tone}'s icon is Badge B's`)
  }
  assert.equal(icon(body(".ud-alert")), icon(body(".ud-badge")), "ud-alert alone draws the neutral icon")
  assert.equal((body(".ud-alert-icon").match(/var\(--alert-tone-icon\)/g) ?? []).length, 2, "the mask and its -webkit- twin")
  assert.match(body(".ud-alert-icon"), /background:\s*currentColor/)
  const react = fs.readFileSync(path.join(root, "registry/new-york/ui/alert.tsx"), "utf8")
  assert.match(react, /import \{ toneIcons, type UDesignTone \} from "@\/components\/ui\/badge"/, "Alert draws badge.tsx's toneIcons")
  assert.match(body(".ud-alert-actions"), /margin-top:\s*var\(--space-3\)/)
  assert.ok(react.includes("mt-3 flex flex-wrap items-center gap-2"), "AlertActions: 12px under the text, 8px apart, wrapping")
  assert.match(body(".ud-alert-actions > .ud-btn"), /padding-inline:\s*var\(--control-padding-x-compact, 0\.75rem\)/, "as Button compact")
  const dismiss = body(".ud-alert-dismiss")
  for (const declaration of ["top: var(--space-2)", "right: var(--space-2)", "inline-size: var(--control-height)", "block-size: var(--control-height)", "min-inline-size: var(--touch-target-min)", "color: inherit"]) {
    assert.ok(dismiss.includes(declaration), `.ud-alert-dismiss must declare ${declaration}`)
  }
  assert.ok(react.includes("absolute right-2 top-2 text-current"), "Alert's dismiss: 8px from the corner, in the tone's ink")
  assert.match(body(".ud-alert:has(> .ud-alert-dismiss)"), /padding-right:\s*calc\(var\(--control-height\) \+ var\(--space-2\)\)/)
  assert.ok(react.includes("pr-[calc(var(--control-height,2.75rem)_+_var(--space-2,0.5rem))]"), "the text keeps clear of the dismiss, as the twin")
  assert.match(body(".ud-alert-dismiss:active"), /background:\s*var\(--interactive-pressed\)/)
  assert.match(body(".ud-alert-dismiss:focus-visible"), /outline:\s*var\(--focus-ring-width, 2px\) solid var\(--interactive-focus\)/)
  assert.match(body(".ud-alert-flush"), /border-radius:\s*0/)
  assert.ok(react.includes("rounded-none border-x-0"), "Alert flush: square, no side lines")
})

// W1-25: ud-skeleton is Skeleton's twin: the muted fill at --radius, a pulse once per
// --motion-duration-ambient, and nothing moving under reduced motion (motion-safe:).
test("ud-skeleton pulses on --motion-duration-ambient and holds still under reduced motion, as Skeleton", () => {
  const plain = css.replace(/\/\*[\s\S]*?\*\//g, "")
  const base = rules.find((r) => r.selector === ".ud-skeleton")?.body ?? assert.fail(".ud-skeleton rule missing")
  assert.match(base, /background:\s*var\(--muted\)/)
  assert.match(base, /border-radius:\s*var\(--radius\)/)
  assert.doesNotMatch(base, /animation/, "the pulse sits only inside prefers-reduced-motion: no-preference")
  assert.match(plain, /@media \(prefers-reduced-motion: no-preference\) \{\s*\.ud-skeleton \{ animation: ud-pulse var\(--motion-duration-ambient\) var\(--motion-easing-standard\) infinite; \}\s*\}/)
  assert.match(plain, /@keyframes ud-pulse \{\s*50% \{ opacity: 0\.5; \}\s*\}/, "the same half-opacity pulse as Tailwind's animate-pulse")
  const react = fs.readFileSync(path.join(root, "registry/new-york/ui/skeleton.tsx"), "utf8")
  for (const read of ["bg-[var(--muted)]", "rounded-[var(--radius)]", "motion-safe:animate-[pulse_var(--motion-duration-ambient)_var(--motion-easing-standard)_infinite]"]) {
    assert.ok(react.includes(read), `Skeleton reads ${read}, as ud-skeleton does`)
  }
})

// W1-25, D-74: the five new patterns read the roles their React twins will read, every control is a
// --control-height target, and every icon is lucide's own (ISC), so a later React twin cannot drift.
test("the static batch 1 patterns read the shared roles and sizes", () => {
  const body = (selector) => rules.find((r) => r.selector === selector)?.body ?? assert.fail(`${selector} rule missing`)
  assert.match(body(".ud-search > .ud-input"), /padding-left:\s*calc\(var\(--field-padding-x, 0\.75rem\) \+ 1\.5rem\)/, "the field's text clears the magnifier")
  assert.match(body(".ud-search::before"), /background:\s*var\(--muted-foreground\)/)
  // ud-progress is the Slider's track and range, so the contrast pairs the Slider holds hold for it.
  assert.match(body(".ud-progress"), /background:\s*var\(--border\)/)
  assert.match(body(".ud-progress-indicator"), /background:\s*var\(--interactive-selected-border\)/)
  const slider = fs.readFileSync(path.join(root, "registry/new-york/ui/slider.tsx"), "utf8")
  assert.ok(slider.includes("bg-[var(--border)]") && slider.includes("bg-[var(--interactive-selected-border)]"), "the Slider still draws its track and range in these roles")
  assert.match(body('.ud-steps > li[aria-current="step"]'), /font-weight:\s*var\(--fw-semibold\)/)
  assert.match(body('.ud-steps > li[aria-current="step"]::before'), /background:\s*var\(--foreground\);\s*color:\s*var\(--background\)/, "the current step is in ink")
  assert.match(body(".ud-steps > li::before"), /border-radius:\s*var\(--badge-radius, 4px\)/, "a step's mark is the tag shape, not a pill (ban 12)")
  // W3-12: the React Pagination writes buttons when the page changes in place; they read the same rules.
  const current = body('.ud-pagination > a[aria-current="page"],\n.ud-pagination > button[aria-current="page"]')
  assert.match(current, /background:\s*var\(--interactive-selected\)/)
  assert.match(current, /inset 0 0 0 1px var\(--interactive-selected-border\)/)
  assert.doesNotMatch(css, /\.ud-pagination[^{]*\{[^}]*--primary/, "the current page is never the accent fill (spec 22)")
  for (const selector of [".ud-pagination > a,\n.ud-pagination > button,\n.ud-pagination > span"]) {
    const box = body(selector)
    assert.match(box, /height:\s*var\(--control-height\)/)
    assert.match(box, /min-height:\s*var\(--touch-target-min\)/)
    assert.match(box, /min-inline-size:\s*var\(--control-height\)/)
  }
  assert.match(body(".ud-disclosure > summary"), /min-height:\s*var\(--touch-target-min\)/)
  assert.match(body(".ud-disclosure > summary::after"), /transition:\s*transform var\(--motion-duration-fast\)/, "the chevron turns on fast (spec 22)")
  assert.match(body(".ud-disclosure[open] > summary::after"), /transform:\s*none/)
  for (const cls of ["ud-pagination", "ud-disclosure"]) {
    assert.ok(hasState(cls, ":active") && hasState(cls, ":focus-visible") && hasState(cls, ":hover"), `${cls} hovers, presses and shows focus`)
  }
  assert.ok(
    css.indexOf('.ud-pagination > a[aria-current="page"]') > css.indexOf(".ud-pagination > a[href]:hover") &&
      css.indexOf('.ud-pagination > a[aria-current="page"]') < css.indexOf(".ud-pagination > a[href]:active"),
    "the current page outranks hover and yields to press",
  )
})

// Δ-145 (Kaleb, 2026-12-12: "Previous, Page 5 of 12, Next (Recommended)"): under 768px a nav with
// ud-pagination-page is one line, the ends and the page line, the numbers and gaps hidden; from 768px
// the page line hides. A nav without it keeps its numbers, so an older page does not lose its place.
test("ud-pagination: one line under 768px, the numbers from 768px", () => {
  const plain = css.replace(/\/\*[\s\S]*?\*\//g, "")
  assert.match(plain, /@media \(min-width: 768px\) \{\s*\.ud-pagination > \.ud-pagination-page \{ display: none; \}\s*\}/, "from 768px the page line hides")
  const phone = plain.slice(plain.indexOf("@media (max-width: 767.98px) {\n  .ud-pagination:has(> .ud-pagination-page)"))
  assert.ok(phone.length < plain.length, "the phone rule is there")
  const rule = phone.slice(0, phone.indexOf("\n}\n"))
  assert.match(rule, /\.ud-pagination:has\(> \.ud-pagination-page\) \{ flex-wrap: nowrap; justify-content: space-between; \}/, "one line, the ends at the edges")
  assert.match(
    rule,
    /\.ud-pagination:has\(> \.ud-pagination-page\) > a:not\(\.ud-pagination-prev\):not\(\.ud-pagination-next\),\s*\.ud-pagination:has\(> \.ud-pagination-page\) > button:not\(\.ud-pagination-prev\):not\(\.ud-pagination-next\),\s*\.ud-pagination:has\(> \.ud-pagination-page\) > span:not\(\.ud-pagination-page\) \{ display: none; \}/,
    "the numbers and the gaps hide, only where the page line is",
  )
  // The page line is text in ink, not the muted gap, and it never hides from a screen reader on a phone.
  const page = rules.find((r) => r.selector === ".ud-pagination > .ud-pagination-page")?.body ?? assert.fail("ud-pagination-page rule missing")
  assert.match(page, /color:\s*var\(--foreground\)/)
  assert.doesNotMatch(css, /ud-pagination-page[^{]*\{[^}]*(visibility:\s*hidden|aria-hidden)/)
})

test("the static batch 1 icons are lucide's own paths", async () => {
  const masks = {
    search: ".ud-search::before",
    check: '.ud-steps > li:has(~ li[aria-current="step"])::after',
    "chevron-left": ".ud-pagination-prev::before",
    "chevron-right": ".ud-pagination-next::after",
    "chevron-down": ".ud-disclosure > summary::after",
  }
  for (const [name, selector] of Object.entries(masks)) {
    const body = rules.find((r) => r.selector === selector)?.body ?? assert.fail(`${selector} rule missing`)
    const urls = body.match(/url\("[^"]+"\)/g) ?? []
    assert.equal(urls.length, 2, `${name}: the mask and its -webkit- twin`)
    const lucide = (await lucideNode(name)).map(([tag, { key, ...attrs }]) => [tag, attrs])
    for (const url of urls) {
      const svg = decodeURIComponent(url.slice(5, -2).replace("data:image/svg+xml,", ""))
      const drawn = [...svg.matchAll(/<(circle|path|rect|line|polyline|polygon|ellipse) ([^/>]*)\/>/g)].map(([, tag, attrs]) => [
        tag,
        Object.fromEntries([...attrs.matchAll(/([\w-]+)='([^']*)'/g)].map(([, k, v]) => [k, v])),
      ])
      assert.deepEqual(drawn, lucide, `${name}: the mask is lucide's ${name}`)
    }
  }
})

test("each static batch 1 pattern has a workbench page under its future React name", () => {
  for (const name of Object.keys(STATIC_PATTERNS)) {
    const spec = path.join(root, `showcase/src/workbench/specs/${name}.tsx`)
    assert.ok(fs.existsSync(spec), `${name}: no showcase/src/workbench/specs/${name}.tsx`)
    const source = fs.readFileSync(spec, "utf8")
    for (const cls of STATIC_PATTERNS[name]) assert.ok(source.includes(cls), `specs/${name}.tsx shows ${cls}`)
    assert.ok(!registryItems.includes(name), `${name} is in the registry now: move it to MIRROR`)
  }
})

// Δ-96: a select's rest fill is --background, the canvas tone, so in the work panel (whose hover is
// that same tone in operations light) its hover showed nothing. Both twins read the canvas ladder.
test("ud-native-select's select reads the canvas ladder, as NativeSelect and SelectTrigger do (Δ-96)", () => {
  const select = rules.find((r) => r.selector === ".ud-native-select > select")?.body ?? assert.fail(".ud-native-select > select rule missing")
  assert.match(select, /--interactive-hover:\s*var\(--canvas-hover\)/)
  assert.match(select, /--interactive-pressed:\s*var\(--canvas-pressed\)/)
  for (const item of ["native-select", "select"]) {
    const react = fs.readFileSync(path.join(root, `registry/new-york/ui/${item}.tsx`), "utf8")
    assert.ok(react.includes("[--interactive-hover:var(--canvas-hover)] [--interactive-pressed:var(--canvas-pressed)]"), `${item}.tsx reads the canvas ladder`)
  }
})

// Δ-97 (WCAG 2.4.11): a sticky header keeps its height clear at the top of the scroll region, so a
// control reached going back up lands below it.
test("a sticky ud-table's region keeps the header's height clear, as Table stickyHeader does (Δ-97)", () => {
  const scroll = rules.find((r) => r.selector === ".ud-table-scroll:has(> .ud-table-sticky)")?.body ?? assert.fail("sticky scroll padding rule missing")
  assert.match(scroll, /scroll-padding-top:\s*var\(--table-head-height, var\(--row-height, var\(--touch-target-min\)\)\)/)
  const react = fs.readFileSync(path.join(root, "registry/new-york/ui/table.tsx"), "utf8")
  assert.ok(react.includes('stickyHeader && "scroll-pt-[var(--table-head-height,var(--row-height,var(--touch-target-min)))]"'), "Table stickyHeader sets the same scroll padding")
})

// Wave 2 open issue 12: --z-sticky had no reader. The sticky header stacks at it, over the rows and a
// sticky cell, and the scroll region isolates its stacking, so the header cannot rise over the page's
// own sticky bars, a toast or a popup, whatever their order in the page.
test("the sticky ud-table header stacks at --z-sticky inside an isolated region, as Table stickyHeader does", () => {
  const body = (selector) => rules.find((r) => r.selector === selector)?.body ?? assert.fail(`${selector} rule missing`)
  assert.match(body(".ud-table-sticky thead th"), /z-index:\s*var\(--z-sticky, 10\)/)
  assert.match(body(".ud-table-scroll"), /isolation:\s*isolate/)
  const react = fs.readFileSync(path.join(root, "registry/new-york/ui/table.tsx"), "utf8")
  assert.ok(react.includes("[&>thead>tr>th]:z-[var(--z-sticky,10)]"), "Table stickyHeader stacks its header cells at --z-sticky")
  assert.match(react, /data-slot="table-container"[\s\S]*?"relative isolate /, "Table's scroll region isolates its stacking")
  // A sticky column's header cell (W3-09) stacks one above the header, so the header scrolled sideways
  // passes under it; the body's sticky cells stay under the header.
  assert.match(body(".ud-table thead .ud-table-sticky-start"), /z-index:\s*calc\(var\(--z-sticky, 10\) \+ 1\)/)
  assert.match(body(".ud-table .ud-table-sticky-start"), /z-index:\s*1;/)
  assert.ok(react.includes("[thead_&[data-sticky]]:z-[calc(var(--z-sticky,10)+1)]"), "TableHead sticky=\"start\" stacks one above --z-sticky")
  const tokens = JSON.parse(fs.readFileSync(path.join(root, "tokens/udesign.tokens.json"), "utf8"))
  const z = (name) => JSON.stringify(tokens).match(new RegExp(`"z-${name}":\\{[^}]*"\\$value":(\\d+)`))?.[1]
  assert.ok(Number(z("sticky")) < Number(z("toast")) && Number(z("toast")) < Number(z("modal")), "under the toasts and the modals")
})

// Wave 2 open issue 10: the large check tile. A label around a native ud-checkbox, the whole tile the
// press target, a touch target plus room around it; ticked draws the selected boundary and fill,
// never the accent; the focus ring is the tile's.
test("ud-checkbox-tile is a large press target around ud-checkbox, ticked on the selected roles, never the accent", () => {
  const body = (selector) => rules.find((r) => r.selector === selector)?.body ?? assert.fail(`${selector} rule missing`)
  const tile = body(".ud-checkbox-tile")
  assert.match(tile, /min-height:\s*calc\(var\(--touch-target-min\) \+ 2 \* var\(--space-3\)\)/)
  assert.match(tile, /border:\s*1px solid var\(--border-strong\)/, "the control boundary, as ud-choice and ud-checkbox")
  assert.match(tile, /border-radius:\s*var\(--radius\)/, "a control's corner")
  assert.match(tile, /cursor:\s*pointer/)
  const ticked = body(".ud-checkbox-tile:has(> .ud-checkbox:checked)")
  assert.match(ticked, /border-color:\s*var\(--interactive-selected-border\)/)
  assert.match(ticked, /background:\s*var\(--interactive-selected\)/)
  assert.match(ticked, /inset 0 0 0 1px var\(--interactive-selected-border\)/)
  assert.doesNotMatch(css, /\.ud-checkbox-tile[^{]*\{[^}]*var\(--primary\)/, "the tile is never the accent fill; only its box is")
  assert.match(body(".ud-checkbox-tile:has(> .ud-checkbox:focus-visible)"), /outline:\s*var\(--focus-ring-width, 2px\) solid var\(--interactive-focus\)/)
  // The box's own ring is taken away, never made transparent: forced colours paint a transparent
  // outline, and the box drew a second ring inside the tile's there (Chromium and Firefox, measured).
  const boxRing = body(".ud-checkbox-tile > .ud-checkbox:focus-visible")
  assert.match(boxRing, /outline-style:\s*none/)
  assert.doesNotMatch(boxRing, /transparent/)
  assert.ok(hasState("ud-checkbox-tile", ":active") && hasState("ud-checkbox-tile", ":hover"), "the tile hovers and presses")
  // A ticked tile presses too, as a chosen ud-choice does: the ticked rule outranks the plain :active,
  // so the press over it has a rule of its own (the tile's :active first, so the Δ-93 cursor check reads the
  // tile as the pressed element), and a disabled tile (:enabled) never presses.
  assert.match(body(".ud-checkbox-tile:active:has(> .ud-checkbox:checked:enabled)"), /background:\s*var\(--interactive-pressed\)/)
  assert.match(body(".ud-checkbox-tile:has(> .ud-checkbox:disabled)"), /cursor:\s*not-allowed/)
})

// Δ-98: forced colours paint every background Canvas, so an icon drawn as a mask over a background
// vanishes. Every rule that draws a mask has its element in the forced-colours block, painted in
// CanvasText with forced-color-adjust: none; a disabled end or select in GrayText.
test("every static mask icon paints in the system's text colour under forced colours (Δ-98)", () => {
  const start = css.indexOf("@media (forced-colors: active) {")
  assert.ok(start >= 0, "no forced-colors block")
  let depth = 0
  let end = start
  for (let i = css.indexOf("{", start); i < css.length; i++) {
    if (css[i] === "{") depth++
    else if (css[i] === "}" && --depth === 0) {
      end = i
      break
    }
  }
  const block = css.slice(css.indexOf("{", start) + 1, end).replace(/\/\*[\s\S]*?\*\//g, "")
  const inner = [...block.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ selectors: m[1].split(",").map((s) => s.trim()), body: m[2] }))
  const painted = inner.filter((r) => /forced-color-adjust:\s*none/.test(r.body) && /background:\s*CanvasText/.test(r.body)).flatMap((r) => r.selectors)
  // A fade at a scroller's end (v5.2.0, overflow-edges.ts) is a gradient mask over content, no icon:
  // forced colours leave the content's own paint, so it needs none here.
  const masked = rules.filter((r) => /(?:^|[;\s])(?:-webkit-)?mask(?:-image)?\s*:/.test(r.body) && !/mask-image:\s*linear-gradient\(/.test(r.body)).flatMap((r) => r.selector.split(",").map((s) => s.trim()))
  assert.ok(masked.length >= 8, "the masks are found")
  assert.deepEqual(masked.filter((selector) => !painted.some((p) => selector.endsWith(p))), [], "a mask with no forced-colours paint")
  const gray = inner.filter((r) => /background:\s*GrayText/.test(r.body)).flatMap((r) => r.selectors)
  for (const selector of [".ud-native-select:has(> select:disabled)::after", '.ud-pagination-prev[aria-disabled="true"]::before', '.ud-pagination-next[aria-disabled="true"]::after']) {
    assert.ok(gray.includes(selector), `${selector} paints GrayText`)
  }
  const doneStep = inner.find((r) => r.selectors.includes('.ud-steps > li:has(~ li[aria-current="step"])::before'))?.body ?? assert.fail("the done step's number is not hidden")
  assert.match(doneStep, /forced-color-adjust:\s*none/)
  assert.match(doneStep, /color:\s*transparent/)
})

// Wave 5 slice 5 (W5-28, Δ-245): Base UI writes data-popup-open on a tooltip's trigger as well as a
// menu's. Inside any :has(), in this file or a registry part's classes, Chromium then restyles the whole
// page each time it is written (about 1,400 elements of the IconButton page for one write and its
// removal, 26 to 74 without it).
// An open menu is read from aria-expanded, which every menu, picker, popover and select trigger sets.
// Each :has( argument, read by its balanced parentheses, comments taken out first: so a :has() followed
// by a combinator or a pseudo-class (".a:has(x) > .b", ".a:has(x):hover") is read too (fix list item 18).
function hasArguments(source) {
  const text = source.replace(/\/\*[\s\S]*?\*\//g, "")
  const found = []
  let from = 0
  for (;;) {
    const at = text.indexOf(":has(", from)
    if (at < 0) break
    let depth = 0
    let end = -1
    for (let i = at + 4; i < text.length; i += 1) {
      if (text[i] === "(") depth += 1
      else if (text[i] === ")") {
        depth -= 1
        if (depth === 0) {
          end = i
          break
        }
      }
    }
    if (end < 0) break
    found.push(text.slice(at + 5, end))
    from = at + 5
  }
  return found
}

test("the :has() reader takes every argument, whatever follows it", () => {
  const sample = [
    ".a:has([data-popup-open]) > .b { color: red }",
    ".d:has([data-popup-open]):hover { color: red }",
    ".e:has(> .f:not(:has([data-popup-open]))) + .g { color: red }",
    "/* .h:has([data-in-a-comment]) */ .i { color: red }",
    ".j:has(.k), .l { color: red }",
  ].join("\n")
  const args = hasArguments(sample)
  assert.deepEqual(args, ["[data-popup-open]", "[data-popup-open]", "> .f:not(:has([data-popup-open]))", "[data-popup-open]", ".k"])
  assert.equal(args.filter((arg) => /data-popup-open/.test(arg)).length, 4)
})

test("no :has() reads data-popup-open (W5-28, Δ-245)", () => {
  const hasArgs = hasArguments(css)
  assert.ok(hasArgs.length > 10, "the :has() rules were found")
  for (const arg of hasArgs) assert.doesNotMatch(arg, /data-popup-open/, `:has(${arg}) reads data-popup-open`)
  const ui = path.join(root, "registry", "new-york", "ui")
  for (const file of fs.readdirSync(ui)) {
    const source = fs.readFileSync(path.join(ui, file), "utf8")
    assert.doesNotMatch(source, /has-\[[^\]\s]*popup-open|has-data-\[popup-open\]/, `${file} has a has-[] class that reads data-popup-open`)
  }
})

// The static board (fix list items 10 and 20): a card's owner is an aria-hidden initial, so its name
// follows in data-slot="board-card-owner-name"; and the board, which scrolls sideways, takes a Tab
// stop. In the static reference and in the workbench's static rows alike. Kaleb, question 73
// (w5-q-owner-name, D-111): "Show the first name beside it", as the queue row's owner does (D-64,
// D-104), so the name shows, no longer hidden; the meta line is one line and the name gives way first,
// with an ellipsis, on the React card as on the static one.
test("a card shows its owner's first name beside the initial, cut with an ellipsis on a narrow card; a static board takes a Tab stop (Δ-232, D-111)", () => {
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, "")
  const rules = (selector) => [...bare.matchAll(/([^{}]*)\{([^{}]*)\}/g)].filter((rule) => rule[1].split(",").some((part) => part.trim() === selector)).map((rule) => rule[2])
  const count = rules('.ud-board-column-header [data-slot="board-column-count"]').join(";")
  assert.match(count, /clip-path:\s*inset\(50%\)/, "the column's count is still hidden but read")
  assert.doesNotMatch(css, /\[data-slot="board-card-owner-name"\][^{}]*\{[^}]*clip-path/, "the owner's name is no longer hidden")
  const name = rules('.ud-board-card-meta [data-slot="board-card-owner-name"]').join(";")
  assert.match(name, /min-inline-size:\s*0/)
  assert.match(name, /overflow:\s*hidden/)
  assert.match(name, /text-overflow:\s*ellipsis/)
  const meta = rules(".ud-board-card-meta").join(";")
  assert.match(meta, /white-space:\s*nowrap/, "the meta line is one line")
  assert.doesNotMatch(meta, /flex-wrap:\s*wrap/, "it does not wrap the owner under the due date")
  const owner = rules('.ud-board-card-meta > [data-slot="board-card-owner"]').join(";")
  assert.match(owner, /min-inline-size:\s*0/, "the React card's owner may narrow, so its name gives way")
  assert.match(owner, /margin-inline-start:\s*auto/, "at the meta line's end")
  assert.match(rules(".ud-board-card-meta > .ud-avatar").join(";"), /margin-inline-start:\s*auto/, "a static owner sits at the end with no inline style")
  assert.match(css, /\.ud-board:focus-visible\s*\{[^}]*outline:/, "the board's own Tab stop shows its ring")
  const sources = {
    "examples/static-catalog.html": fs.readFileSync(path.join(root, "examples/static-catalog.html"), "utf8"),
    "showcase/src/workbench/specs/board.tsx": fs.readFileSync(path.join(root, "showcase/src/workbench/specs/board.tsx"), "utf8"),
  }
  for (const [file, source] of Object.entries(sources)) {
    const boards = [...source.matchAll(/<div class(?:Name)?="ud-board"([^>]*)>/g)]
    assert.ok(boards.length > 0, `${file} has a static board`)
    for (const board of boards) assert.match(board[1], /tab[iI]ndex=(?:"0"|\{0\})/, `${file}: a static board takes a Tab stop`)
    const metas = [...source.matchAll(/class(?:Name)?="ud-board-card-meta">([\s\S]*?)<\/div>/g)].map((m) => m[1])
    assert.ok(metas.length > 0, `${file} has static cards`)
    for (const meta of metas) {
      if (!/ud-avatar/.test(meta)) continue
      assert.match(meta, /ud-avatar[^>]*aria-hidden="true"[\s\S]*?data-slot="board-card-owner-name">[^<]+</, `${file}: an owner's initial is followed by the name`)
    }
  }
})

// Kaleb's change on w5-board-drag (2026-12-16, Δ-247): "as soon as the click is long enough to be a
// move then it appears". A card a mouse or pen held still for the hold (data-armed) wears the lifted
// look where it sits: the same rule as the keyboard's lifted card and the pointer's copy. Its ring is
// an outline, so forced colours keep it (in Highlight, as theirs); only its shadow is eased, and only
// under prefers-reduced-motion: no-preference.
test("an armed board card wears the lifted ring, kept under forced colours, eased only with motion (Δ-247)", () => {
  const plain = css.replace(/\/\*[\s\S]*?\*\//g, "")
  const ring = plain.match(/\.ud-board-card:is\(\[data-lifted\], \[data-drag-copy\], \[data-armed\]\) \{([^}]*)\}/)
  assert.ok(ring, "the lifted rule names the armed card")
  assert.match(ring[1], /box-shadow:\s*var\(--shadow-3\)/)
  assert.match(ring[1], /outline:\s*var\(--focus-ring-width, 2px\) solid var\(--interactive-focus\)/)
  assert.match(plain, /\.ud-board-card:is\(\[data-lifted\], \[data-drag-copy\], \[data-armed\]\) \[data-slot="board-card-actions"\] \{ opacity: 1; \}/)
  const forced = plain.slice(plain.lastIndexOf("@media (forced-colors: active) {", plain.indexOf(".ud-board-card { border: 1px solid CanvasText; }")))
  assert.match(forced.slice(0, forced.indexOf("\n}")), /\.ud-board-card:is\(\[data-lifted\], \[data-drag-copy\], \[data-armed\]\) \{ outline-color: Highlight; \}/)
  const eased = plain.match(/@media \(prefers-reduced-motion: no-preference\) \{\s*\.ud-board-card\[data-armed\] \{ transition: ([^}]*); \}\s*\}/)
  assert.ok(eased, "the armed card's transition sits inside prefers-reduced-motion: no-preference")
  assert.match(eased[1], /box-shadow var\(--motion-duration-fast\)/)
  assert.doesNotMatch(eased[1], /outline|\ball\b/, "the ring itself shows at once")
  const outside = plain.replace(eased[0], "")
  assert.doesNotMatch(outside, /\[data-armed\][^{]*\{[^}]*transition/, "no other rule eases the armed card")
  // The hold is no longer a press: the pressed layer gives way to the copy's look.
  assert.match(plain, /\.ud-board-card\[data-armed\] > \.ud-board-card-title::before \{ background: none; \}/)
})

test("no text arrow stands in for an icon: the phone trail's back mark is the ChevronLeft mask (w4-record-top)", () => {
  // Kaleb, 2026-12-16: "the arrow icon is not a propre i on it doesnt look good". A "←" in
  // generated content sat on the text's baseline; the back mark is lucide's ChevronLeft, as a mask.
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, "")
  assert.doesNotMatch(bare, /content:\s*"[←→]/)
  const rule = bare.match(/\.ud-breadcrumbs li:nth-last-child\(2\) > span::before \{([^}]*)\}/)
  assert.ok(rule, "the phone trail's back mark rule")
  assert.match(rule[1], /mask:[^;]*m15 18-6-6 6-6/)
  assert.match(rule[1], /inline-size: 1rem/)
  assert.match(rule[1], /display: inline-block/)
  assert.match(rule[1], /vertical-align: middle/)
})

// v5.1.0: lists.
test("phone list separation: rows of several lines get the row divider under 768px (D-118)", () => {
  assert.match(css, /@media \(max-width: 767\.98px\)[\s\S]*@container ud-list-rows \(max-width: 39\.99rem\)[\s\S]*\.ud-list-row \+ \.ud-list-row[^{]*\{[^}]*border-block-start:\s*var\(--row-divider-width(?:, 1px)?\) solid var\(--row-divider\)/)
  // Only a row with a second line (a meta or controls) takes it; a list of one-line rows keeps space.
  // The width reads its hook with today's value as the fallback, as every static class does.
  assert.match(css, /\.ud-list-row \+ \.ud-list-row:has\(> :is\(\.ud-list-row-meta, \.ud-list-row-controls\)\)/)
})

// v5.1.0: pickers and menus.
// Δ-271 (proposed): a rows choice's second line. The static twin writes it and ties it to its radio;
// the stylesheet puts it on a line of its own, past the mark, quiet. Python writes the same bytes
// (py/tests/cases.json, tests/static-build.test.mjs).
test("ChoiceGroup rows: a description is a line of its own under the label that describes the radio (Δ-271)", async () => {
  const { JSDOM } = await import("jsdom")
  const { window } = new JSDOM("<!doctype html><html lang=\"fr-CA\"><body></body></html>", { runScripts: "outside-only" })
  window.eval(fs.readFileSync(path.join(root, "dist/ud-static.js"), "utf8"))
  const choices = [
    { value: "both", label: "Devant et dos", detail: "79 $", description: "Logo au cœur, nom au dos" },
    { value: "front", label: "Devant seulement", detail: "53 $" },
  ]
  window.document.body.innerHTML = window.udStatic.markup.choiceGroup({ variant: "rows", id: "option", label: "Option", choices })
  const [both, front] = window.document.querySelectorAll('[role="radio"]')
  const description = both.querySelector(".ud-choice-description")
  assert.ok(description, "the rows choice writes its description")
  assert.equal(description.textContent, "Logo au cœur, nom au dos")
  assert.equal(both.getAttribute("aria-describedby"), description.id)
  assert.equal(description.id, "option-description-0")
  assert.equal(both.getAttribute("aria-label"), "Devant et dos, 79 $", "the description is not in the name")
  assert.equal(front.hasAttribute("aria-describedby"), false)
  window.document.body.innerHTML = window.udStatic.markup.choiceGroup({ label: "Taille", choices: [{ value: "M", label: "M", description: "Coupe ample" }] })
  assert.equal(window.document.querySelector(".ud-choice-description"), null, "a button ignores a description")
  const rule = rules.find((r) => r.selector === ".ud-choice-description")
  assert.ok(rule, "css/components.css styles .ud-choice-description")
  assert.match(rule.body, /flex-basis:\s*100%/, "a line of its own")
  assert.match(rule.body, /padding-inline-start:\s*calc\(1rem \+ var\(--space-3\)\)/, "lined up with the label, past the mark and the gap")
  assert.match(rule.body, /color:\s*var\(--muted-foreground\)/, "quiet")
  assert.ok(rules.some((r) => r.selector === ".ud-choice:disabled .ud-choice-description" && /color:\s*inherit/.test(r.body)), "a choice that cannot be had keeps its disabled colour")
})

// v5.1.0: shell and record.

test('a static shell with data-sidebar="none" has one column from 768px (D-119)', () => {
  assert.match(css, /\.ud-app-shell\[data-sidebar="none"\]\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\)/)
  // From 768px the work panel keeps its inset on the left too, where the sidebar would have stood, for
  // the React parts and ud-app-shell alike.
  const plain = css.replace(/\/\*[\s\S]*?\*\//g, "")
  const inset = plain.match(/:is\(\[data-slot="app-shell"\], \.ud-app-shell\)\[data-sidebar="none"\] > :is\(([^)]*)\)\s*\{([^}]*)\}/)
  assert.ok(inset, "the toolbar, the header and the panes of a shell with no sidebar take the left inset")
  for (const part of ['[data-slot="app-shell-toolbar"]', '[data-slot="app-shell-header"]', '[data-slot="app-shell-panes"]', ".ud-app-shell-toolbar", ".ud-app-shell-panes"]) assert.ok(inset[1].includes(part), part)
  assert.match(inset[2], /margin-inline-start:\s*var\(--shell-inset, 0px\)/)
  // Both rules sit inside the 768px query: under it the panel runs full bleed, as before (D-69).
  const block = plain.slice(plain.indexOf('.ud-app-shell[data-sidebar="none"]') - 200, plain.indexOf('.ud-app-shell[data-sidebar="none"]'))
  assert.match(block, /@media \(min-width: 768px\) \{\s*$/)
})

// v5.1.0: filters and static twins.

// Δ-281: a single field's operator is "is" as plain text in the operator's segment. It reads as an
// operator at rest and takes no hover and no press: the pointer passes through it to the chip.
test("a single field's operator is text: no hover, no press, no hand (filter-chip-single, Δ-281)", () => {
  const fixed = rules.find((r) => r.selector === ".ud-filter-chip-op[data-fixed]")
  assert.ok(fixed, "the .ud-filter-chip-op[data-fixed] rule")
  assert.match(fixed.body, /pointer-events:\s*none/)
})

// Δ-282: the static filter row wraps, "+ Filtre" is a native select in the ghost button's look (no
// fill at rest, the hover and pressed steps, the press, the ring), and the chip's own selects drop the
// platform's arrow, as the React chip hides its chevron.
test("the static filter row: it wraps, + Filtre looks like the ghost button, the chip's selects have no arrow (static-filter-bar, Δ-282)", () => {
  const body = (selector) => rules.filter((r) => r.selector.split(",").map((s) => s.trim()).includes(selector)).map((r) => r.body).join(";")
  assert.match(body(".ud-filter-bar"), /flex-wrap:\s*wrap/)
  assert.match(body(".ud-filter-bar"), /gap:\s*var\(--space-2\)/)
  assert.match(body(".ud-filter-add[hidden]"), /display:\s*none/, "a hidden + Filtre stays hidden")
  const add = body(".ud-filter-add > select")
  for (const part of [/appearance:\s*none/, /background:\s*transparent/, /height:\s*var\(--control-height\)/, /min-height:\s*var\(--touch-target-min\)/, /padding:\s*0 var\(--control-padding-x-compact/, /border-radius:\s*var\(--radius\)/, /font-weight:\s*var\(--fw-medium\)/, /cursor:\s*pointer/]) assert.match(add, part)
  assert.match(body(".ud-filter-add > select:hover"), /background:\s*var\(--interactive-hover\)/)
  assert.match(body(".ud-filter-add > select:active"), /background:\s*var\(--interactive-pressed\)/)
  assert.match(body(".ud-filter-add > select:active"), /transform:\s*scale\(var\(--motion-press-scale\)\)/)
  assert.match(body(".ud-filter-add > select:focus-visible"), /outline:[^;]*var\(--interactive-focus\)/)
  assert.match(body("select.ud-filter-chip-op"), /appearance:\s*none/)
  assert.match(body("select.ud-filter-chip-value"), /appearance:\s*none/)
})

test("the code block: the data face on --muted, scrolls in its own box, pre keeps every space; wrap wraps (code-block, Δ-283)", () => {
  const body = (selector) => rules.filter((r) => r.selector.split(",").map((s) => s.trim()).includes(selector)).map((r) => r.body).join("\n")
  assert.match(body(".ud-code-block"), /background:\s*var\(--muted\)/)
  assert.match(body(".ud-code-block"), /color:\s*var\(--foreground\)/)
  assert.match(body(".ud-code-block"), /border-radius:\s*var\(--radius\)/)
  assert.match(body(".ud-code-block > pre"), /font-family:\s*var\(--font-data\)/)
  assert.match(body(".ud-code-block > pre"), /overflow:\s*auto/)
  assert.match(body(".ud-code-block > pre"), /white-space:\s*pre;/)
  assert.match(body(".ud-code-block > pre"), /padding:\s*var\(--space-3\)/)
  assert.match(body(".ud-code-block[data-wrap] > pre"), /white-space:\s*pre-wrap/)
  assert.match(body(".ud-code-block > pre:focus-visible"), /outline:\s*var\(--focus-ring-width, 2px\) solid var\(--interactive-focus\)/)
  assert.match(body(".ud-code"), /font-family:\s*var\(--font-data\)/)
  assert.match(body(".ud-code"), /background:\s*var\(--muted\)/)
})

test("the static metric card: MetricCard's sizes on ud-card, the change in its metric tone, the word hidden (static-metric-card, Δ-284)", () => {
  const body = (selector) => rules.filter((r) => r.selector.split(",").map((s) => s.trim()).includes(selector)).map((r) => r.body).join("\n")
  assert.match(body(".ud-metric-card-value"), /font-family:\s*var\(--font-numeric\)/)
  assert.match(body(".ud-metric-card-value"), /font-variant-numeric:\s*var\(--font-numeric-variant\)/)
  assert.match(body(".ud-metric-card-change"), /font-family:\s*var\(--font-numeric\)/)
  for (const tone of ["positive", "negative", "neutral"]) {
    assert.match(body(`.ud-metric-card-change[data-tone="${tone}"]`), new RegExp(`color:\\s*var\\(--metric-${tone}-foreground\\)`), tone)
  }
  assert.doesNotMatch(css, /\.ud-metric-card[^{]*\{[^}]*--metric-[a-z]+-(?:surface|border)/, "no tone fill or border on the card (D-71)")
  assert.match(body(".ud-metric-card-trend"), /clip-path:\s*inset\(50%\)/, "the direction word is heard, not drawn")
  assert.match(body(".ud-metric-card-label"), /color:\s*var\(--muted-foreground\)/)
  assert.match(body(".ud-metric-card-detail"), /color:\s*var\(--muted-foreground\)/)
})

// v5.2.0 slice 4 (panels, tokens and static): its rules here.
// A selector list's parts, or the whole selector where a comma sits inside :is().
const s4Body = (selector) => rules.filter((r) => r.selector.trim() === selector || r.selector.split(",").map((s) => s.trim()).includes(selector)).map((r) => r.body).join("\n")

// P-16: in operations a dialog's title was the body size (--text-h3, 14px), and the error's title in
// it inherited a larger one, so a refusal outranked the dialog's own name. In operations the dialog's
// title takes --text-h2 (16px); elsewhere it keeps --text-h3. An alert's title is the body size.
test("a dialog's title outranks its alert: --text-h2 in operations, --text-h3 elsewhere; an alert's title is the body size (P-16)", () => {
  assert.match(s4Body(".ud-dialog-title"), /font-size:\s*var\(--text-h3\)/)
  assert.match(s4Body(':is([data-design="operations"], .design-operations) .ud-dialog .ud-dialog-title'), /font-size:\s*var\(--text-h2\)/)
  assert.match(s4Body(".ud-alert-title"), /font-size:\s*var\(--text-body, 1rem\)/)
})

// Q-12: a caption keeps the browser's centring, so when a table scrolls sideways it centres on the whole
// table's width, off screen on a phone. It starts at the table's start, as TableCaption does.
test("a table's caption starts at the table's start, so a table that scrolls sideways keeps it in view (Q-12)", () => {
  assert.match(s4Body(".ud-table caption"), /text-align:\s*start/)
})

// Q-15: a code block can be capped (GlobalVision's developer data was 256px): the scroll box takes
// --code-block-max-block-size, none by default, and already scrolls both ways (Δ-283).
test("a code block's scroll box takes --code-block-max-block-size, none by default (Q-15)", () => {
  assert.match(s4Body(".ud-code-block > pre"), /max-block-size:\s*var\(--code-block-max-block-size, none\)/)
})

// Q-08: the static filter row's phone form. The button shows only under 768px, where the row's chips
// and "+ Filtre" hide (the script moves them into the sheet while it is open); in the sheet a chip
// takes a line and its value the rest of it.
test("the static filter row folds into « Filtres (n) » under 768px, and a chip in its sheet takes a line (Q-08)", () => {
  assert.match(s4Body(".ud-filter-bar-trigger"), /display:\s*none/)
  const phone = css.match(/@media \(max-width: 767\.98px\) \{\s*\.ud-filter-bar\[data-drawer\] > \.ud-filter-bar-trigger \{ display: inline-flex; \}\s*\.ud-filter-bar\[data-drawer\] > :is\(\.ud-filter-chip, \.ud-filter-add\) \{ display: none; \}\s*\}/)
  assert.ok(phone, "under 768px the button shows and the row's chips hide")
  assert.match(s4Body(".ud-filter-sheet-body > .ud-filter-chip"), /inline-size:\s*100%/)
  assert.match(s4Body(".ud-filter-sheet-body .ud-filter-chip-value"), /max-inline-size:\s*none/)
})

// Q-04: a phone list whose items are not ListRows (Boutique's people, shop entries, kits) takes D-118's
// divider from one shared class, not a local copy: under 768px each item after the first takes the row
// divider above it and D-118's top padding; data-divided="always" keeps it at every width.
test("ud-divided: on a phone each item after the first takes the row divider, at every width with data-divided=always (Q-04)", () => {
  const line = /border-block-start:\s*var\(--row-divider-width, 1px\) solid var\(--row-divider\)/
  const pad = /padding-block-start:\s*calc\(var\(--space-2\) - var\(--row-divider-width, 1px\)\)/
  const phone = css.match(/@media \(max-width: 767\.98px\) \{\s*\.ud-divided > \* \+ \* \{([^}]*)\}\s*\}/)
  assert.ok(phone, "the phone's rule")
  assert.match(phone[1], line)
  assert.match(phone[1], pad)
  const always = s4Body('.ud-divided[data-divided="always"] > * + *')
  assert.match(always, line)
  assert.match(always, pad)
})

test("the counter is a plain muted figure, no box, and the empty state's icon has no disc (v5.2.0, P-07)", () => {
  const body = (selector) => rules.filter((r) => r.selector.split(",").map((s) => s.trim()).includes(selector)).map((r) => r.body).join("\n")
  assert.match(body(".ud-counter"), /color:\s*var\(--muted-foreground\)/)
  assert.match(body(".ud-counter"), /font-variant-numeric:\s*tabular-nums/)
  assert.doesNotMatch(body(".ud-counter"), /background|border-radius|min-width|tone-neutral/)
  assert.doesNotMatch(body(".ud-empty-state-icon"), /background|border-radius|tone-neutral/)
  assert.match(body(".ud-empty-state-icon"), /color:\s*var\(--muted-foreground\)/)
  assert.match(body(".ud-empty-state-icon > svg"), /inline-size:\s*1\.5rem/)
})

test("the metric group: one surface, cells parted by 1px row dividers by the room it has, a figure in a card is flat (v5.2.0, Q-01, P-02)", () => {
  const body = (selector) => rules.filter((r) => r.selector.split(",").map((s) => s.trim()).includes(selector)).map((r) => r.body).join("\n")
  const flat = rules.find((r) => r.selector.includes(':where(.ud-card, [data-slot="card"]) :is(.ud-metric-card, [data-metric], .ud-metric-group)'))
  assert.ok(flat, "a metric card or a group inside a card is flat")
  for (const declaration of [/border:\s*0/, /border-radius:\s*0/, /background:\s*none/, /box-shadow:\s*none/]) assert.match(flat.body, declaration)
  // A flat figure keeps no padding of its own, static or React; a group's cell gives it its own.
  assert.match(css, /:where\(\.ud-card, \[data-slot="card"\]\) \.ud-metric-card \{ padding: 0; \}/)
  assert.match(css, /:where\(\.ud-card, \[data-slot="card"\]\) \[data-metric\] > \[data-slot="card-content"\] \{ padding: 0; \}/)
  assert.ok(css.indexOf(':where(.ud-card, [data-slot="card"]) .ud-metric-card { padding: 0; }') < css.indexOf(".ud-metric-group > * {"), "the cell's padding comes after, so it wins")
  assert.match(body(".ud-metric-group"), /container-type:\s*inline-size/)
  assert.match(body(".ud-metric-group"), /flex-wrap:\s*wrap/)
  assert.match(body(".ud-metric-group > *"), /padding:\s*var\(--surface-padding, 1\.5rem\)/)
  assert.match(body(".ud-metric-group > *"), /flex:\s*1 1 100%/)
  // The lines: a literal 1px in --row-divider, between rows on a phone, by the column count beyond.
  assert.match(body(".ud-metric-group > * + *"), /border-block-start:\s*1px solid var\(--row-divider\)/)
  assert.match(css, /@container \(min-width: 20rem\) \{[^@]*flex-basis:\s*50%[^@]*:nth-child\(2n\) \{ border-inline-start: 1px solid var\(--row-divider\)/)
  assert.match(css, /@container \(min-width: 40rem\) \{[^@]*flex-basis:\s*25%[^@]*:not\(:nth-child\(4n \+ 1\)\) \{ border-inline-start: 1px solid var\(--row-divider\)/)
  // A single row shares the width; several rows keep their columns.
  assert.match(css, /\.ud-metric-group:has\(> :nth-child\(5\)\) > \* \{ flex-grow: 0; \}/)
  // The figure: the page title's size, at most 24px; it wraps in its cell (ban 29).
  assert.match(body(".ud-metric-card-value"), /font-size:\s*min\(var\(--text-h1, 1\.5rem\), 1\.5rem\)/)
  assert.match(body(".ud-metric-card-value"), /overflow-wrap:\s*anywhere/)
})

// v5.2.0 (P-11): the record's sidebar rule starts at the line above the record, and a table in a card
// keeps the card's inset. Trivia: the total band in a card is the card's own fill in both themes.
test("the record carries its own top inset on its columns, and a table in a card lines up with the card (v5.2.0, P-11)", () => {
  const plain = css.replace(/\/\*[\s\S]*?\*\//g, "")
  const wide = plain.match(/@media \(min-width: 1024px\) \{\s*\.ud-record \{[\s\S]*?\n\}/)?.[0] ?? ""
  // From 1024px the top inset is on the header and the sidebar, so the sidebar's rule meets the line
  // above the record (OpsRecord's own pane inset drops its top from 1024px).
  assert.match(wide, /\.ud-record-header,\s*\.ud-record-side \{ padding-block-start: var\(--surface-padding, 1rem\); \}/)
  // A table in a card: its first and last cells take the card's inset, the static table and the React one.
  assert.match(plain, /:where\(\.ud-card, \[data-slot="card"\]\) :is\(\.ud-table, \[data-slot="table"\]\) :is\(th, td\):first-child \{ padding-inline-start: var\(--surface-padding, 1rem\); \}/)
  assert.match(plain, /:where\(\.ud-card, \[data-slot="card"\]\) :is\(\.ud-table, \[data-slot="table"\]\) :is\(th, td\):last-child \{ padding-inline-end: var\(--surface-padding, 1rem\); \}/)
  // The total band: in a card, the card's fill and the 1px rule above it, in light and dark alike.
  assert.match(plain, /:where\(\.ud-card, \[data-slot="card"\]\) :is\(\.ud-table tfoot, \[data-slot="table-footer"\]\) \{ background: none; \}/)
})

// v5.2.0 (P-09, the board's trivia line): a row that scrolls sideways fades, over --space-8, the end
// that hides more, so a cut column reads as more to come; overflow-edges.ts sets the marks.
test("a board fades the end that hides columns, and the start once scrolled (v5.2.0)", () => {
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, "")
  const rule = (selector) => [...bare.matchAll(/([^{}]*)\{([^{}]*)\}/g)].filter((m) => m[1].split(",").some((part) => part.trim() === selector)).map((m) => m[2]).join(";")
  assert.match(rule(".ud-board[data-overflow-end]"), /mask-image:\s*linear-gradient\(to right, black calc\(100% - var\(--space-8\)\), transparent\)/)
  assert.match(rule(".ud-board[data-overflow-start]"), /mask-image:\s*linear-gradient\(to right, transparent, black var\(--space-8\)\)/)
  assert.match(rule(".ud-board[data-overflow-start][data-overflow-end]"), /mask-image:\s*linear-gradient\(to right, transparent, black var\(--space-8\), black calc\(100% - var\(--space-8\)\), transparent\)/)
})

// v5.2.0 (Q-02): in operations, rows are one group, not a stack of outlined boxes: one 1px --border
// edge with --radius corners on the group, no edge on a row, --row-divider between rows; the chosen
// row keeps its fill and its 5px mark. The same rules draw the React rows and the static ones, through
// the data-slot and data-variant both write. Presentation keeps its boxed rows (D-59).
test("operations draws rows as one group with dividers, for the React and the static twin alike (Q-02)", () => {
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, "")
  const rule = (selector) => [...bare.matchAll(/([^{}]*)\{([^{}]*)\}/g)].filter((m) => m[1].split(/,(?![^(]*\))/).some((part) => part.trim() === selector)).map((m) => m[2]).join(";")
  const OPS = ':is([data-design="operations"], .design-operations)'
  const ITEMS = '[data-slot="choice-group-items"][data-variant="rows"]'
  const ROW = `${OPS} ${ITEMS} > [data-slot="choice-group-item"]`
  const group = rule(`${OPS} ${ITEMS}`)
  assert.match(group, /gap:\s*0/)
  assert.match(group, /border:\s*1px solid var\(--border\)/)
  assert.match(group, /border-radius:\s*var\(--radius\)/)
  const row = rule(ROW)
  assert.match(row, /border:\s*0/, "no edge on a row, the unavailable one's dash included")
  assert.match(row, /border-radius:\s*0/)
  assert.match(row, /box-shadow:\s*none/, "no inset ring on the chosen row inside the group")
  assert.match(rule(`${ROW} + [data-slot="choice-group-item"]`), /border-block-start:\s*var\(--row-divider-width, 1px\) solid var\(--row-divider\)/)
  assert.match(rule(`${ROW}:first-child`), /border-start-start-radius:\s*calc\(var\(--radius\) - 1px\)/)
  assert.match(rule(`${ROW}:last-child`), /border-end-end-radius:\s*calc\(var\(--radius\) - 1px\)/)
  assert.match(rule(`${ROW}:focus-visible`), /outline-offset:\s*calc\(var\(--focus-ring-width, 2px\) \* -1\)/, "the ring inside the group's edge")
  assert.doesNotMatch(bare, /data-design="presentation"[^{}]*choice-group-items/, "presentation keeps its boxed rows")
})

// v5.2.0 (Q-09): a chevron at a row's end, pointing right, reads as a link to another page. In
// operations the disclosure leads with it, as the list group's toggle and Fold do; it still turns on
// fast. Presentation keeps it at the end for a question and its answer.
test("operations leads a disclosure with its chevron; presentation keeps it at the end (Q-09)", () => {
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, "")
  const rule = (selector) => [...bare.matchAll(/([^{}]*)\{([^{}]*)\}/g)].filter((m) => m[1].split(/,(?![^(]*\))/).some((part) => part.trim() === selector)).map((m) => m[2]).join(";")
  const lead = rule(':is([data-design="operations"], .design-operations) .ud-disclosure > summary::after')
  assert.match(lead, /order:\s*-1/, "before the words")
  assert.match(lead, /margin-inline-start:\s*0/, "no longer pushed to the end")
  assert.match(rule(".ud-disclosure > summary::after"), /margin-inline-start:\s*auto/, "presentation keeps the end chevron")
  assert.match(rule(".ud-disclosure[open] > summary::after"), /transform:\s*none/, "the turn stays")
})

// v5.2.0 (P-08): the static nav group's chevron, as NavGroup's: an open group's shows on hover or focus
// on a device that hovers, a folded group's always, and touch keeps every one.
test("an open static nav group's chevron shows on hover or focus where a pointer hovers; a folded one's always (P-08)", () => {
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, "")
  const at = bare.indexOf(".ud-nav-group[open] > summary:not(:hover, :focus-visible)::after")
  assert.ok(at > 0, "an open group's chevron at rest has a rule")
  const media = bare.lastIndexOf("@media", at)
  assert.match(bare.slice(media, at), /^@media \(hover: hover\) \{[^}]*$/, "inside @media (hover: hover), so touch keeps it")
  assert.match(bare.slice(at, bare.indexOf("}", at)), /opacity:\s*0/)
  assert.match(bare, /\.ud-nav-group > summary::after \{[^}]*transition:\s*opacity var\(--motion-duration-fast\) var\(--motion-easing-standard\)/)
  assert.doesNotMatch(bare, /\.ud-nav-group:not\(\[open\]\)[^{]*::after\s*\{[^}]*opacity:\s*0/, "a folded group's chevron never hides")
})

// v5.2.0 (Q-07): the Appearance section. A title and its description --space-2 apart (D-50), a field's
// label and its choice --space-2 apart, the fields --space-6 apart; the section no wider than 36rem.
test("the Appearance section lays its title, fields and switch on the spacing roles (Q-07)", () => {
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, "")
  const rule = (selector) => [...bare.matchAll(/([^{}]*)\{([^{}]*)\}/g)].filter((m) => m[1].split(/,(?![^(]*\))/).some((part) => part.trim() === selector)).map((m) => m[2]).join(";")
  assert.match(rule(".ud-appearance"), /gap:\s*var\(--space-6\)/)
  assert.match(rule(".ud-appearance"), /max-inline-size:\s*36rem/)
  assert.match(rule(".ud-appearance-header"), /gap:\s*var\(--space-2\)/)
  assert.match(rule(".ud-appearance-field"), /gap:\s*var\(--space-2\)/)
  assert.match(rule(".ud-appearance-description"), /color:\s*var\(--muted-foreground\)/)
  assert.match(rule(".ud-appearance-switch"), /justify-content:\s*space-between/)
  // The switch's help is a note, the size of the notes under Thème and Densité, not the section's lead.
  assert.match(rule(".ud-appearance-switch .ud-appearance-description"), /font-size:\s*var\(--text-sm, 0\.875rem\)/)
})
