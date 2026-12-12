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
  button: ["ud-btn", "ud-btn-primary", "ud-btn-secondary", "ud-btn-outline", "ud-btn-ghost"],
  card: ["ud-card"],
  badge: ["ud-badge"],
  table: ["ud-table", "ud-table-scroll", "ud-table-numeric"],
  input: ["ud-input"],
  textarea: ["ud-input"],
  "empty-state": ["ud-empty-state"],
  pressable: ["ud-pressable"],
  "lockup": ["ud-lockup"],
  "page-canvas": ["ud-page-canvas", "ud-page-section", "ud-page-section-band", "ud-page-section-compact-top", "ud-page-section-compact-bottom", "ud-page-header", "ud-contact-footer"],
  "app-shell": ["ud-app-shell", "ud-app-shell-sidebar", "ud-app-shell-toolbar", "ud-app-shell-panes", "ud-app-shell-pane", "ud-app-shell-menu"],
  avatar: ["ud-avatar", "ud-avatar-lg"],
  alert: "no generator wrote one",
  select: "Radix behaviour, and a native <select> is ban 9",
  "native-select": "no static page has needed a select yet; a class waits for one (FUTURE-WORK.md)",
  "choice-group": "needs script for roving focus, the arrow keys and the column count; its container queries ship in css/registry.css",
  gallery: ["ud-gallery", "ud-gallery-main", "ud-gallery-thumbs", "ud-gallery-thumb", "ud-gallery-whole", "ud-gallery-view", "ud-gallery-view-close"],
  "description-list": ["ud-description-list"],
  checkbox: "Radix behaviour, and a native checkbox is ban 9",
  "task-check": "Radix behaviour, and a native checkbox is ban 9; scenario-only (D-65), no static use",
  switch: "Radix behaviour; no generator wrote one",
  slider: "Radix behaviour, and a native range is ban 9",
  field: "no generator wrote a label, hint and error group; .ud-label covers the label",
  dialog: "needs script for focus trap and dismissal; no generator wrote one",
  sheet: "needs script for focus trap and dismissal; no generator wrote one",
  tooltip: "needs script for positioning; no generator wrote one",
  tabs: "needs script for roving focus; no generator wrote one",
  "icon-button": ["ud-btn-icon"],
  "progress-ring": "motion primitive, renders computed values; no static use",
  "rolling-consistency-chip": "motion primitive over Badge; no static use",
  moment: "gamification, gated behind data-game; no static use",
  "status-badge": "no generator showed a status; .ud-badge covers the labels generators wrote",
  "metric-card": "no generator wrote one",
  "responsive-collection": "a show/hide wrapper with no surface of its own",
  spinner: "a static page has nothing in flight; no generator wrote one",
  skeleton: "a static page has nothing loading; no generator wrote one",
  core: "a bundle, not a component",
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
  const declared = new Set(Object.values(MIRROR).filter(Array.isArray).flat())
  assert.deepEqual([...declared].filter((c) => !shipped.has(c)), [], "declared but missing from css/components.css")
  assert.deepEqual([...shipped].filter((c) => !declared.has(c)), [], "shipped but not declared in MIRROR")
})

test("anything clickable has a pressed state (ban 16)", () => {
  const clickable = rules.filter((r) => /cursor:\s*pointer/.test(r.body)).map((r) => classesIn(r.selector)[0])
  assert.ok(clickable.length >= 2, "expected at least the button and pressable classes")
  assert.deepEqual(clickable.filter((c) => !hasState(c, ":active")), [])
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
    [".ud-btn", "padding: var(--space-2) var(--control-padding-x, 1rem)"],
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
    [".ud-app-shell-panes", "background: var(--shell-panel, transparent)", md],
  ]) assert.ok(rule(selector, source).includes(declaration), `${selector} must declare ${declaration}`)
  assert.equal(plain.slice(0, mdStart).includes("--shell-"), false, "the shell hooks apply from 768px only")
  for (const hook of ["sidebar-width", "row-height", "table-head-height", "cell-padding-x", "cell-padding-y", "control-padding-x", "field-padding-x", "field-padding-y", "toolbar-height", "toolbar-padding-x", "shell-inset", "shell-radius", "shell-panel", "text-sm", "text-xs", "text-xs-leading", "border-width", "focus-ring-width", "focus-ring-offset"]) {
    assert.doesNotMatch(plain, new RegExp(`var\\(--${hook}\\)`), `--${hook} is read with no fallback`)
  }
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
  assert.match(body(".ud-card"), /border:\s*var\(--border-width, 1px\) solid var\(--border\)/)
  assert.match(body(".ud-table tr"), /border-bottom:\s*var\(--border-width, 1px\) solid var\(--border\)/)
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

// W0-26, ban 20: the static icon button is a square touch target, the twin of Button size="icon",
// so a ud-btn with an icon and an aria-label is never narrower than 44px.
test("ud-btn-icon is a square touch target, as Button size=\"icon\" is", () => {
  const icon = rules.find((r) => r.selector === ".ud-btn-icon")
  assert.ok(icon, ".ud-btn-icon rule missing")
  assert.match(icon.body, /inline-size:\s*var\(--touch-target-min\)/)
  assert.match(icon.body, /padding-inline:\s*0/)
  assert.ok(css.indexOf(".ud-btn-icon {") > css.indexOf(".ud-btn {"), "declared after .ud-btn, so its padding wins")
})

// W0-27: the accent's three steps. Pressed reads its own role and never fades the fill, which
// took ink on it to 3.7:1.
test("ud-btn-primary presses to --primary-pressed, with no opacity", () => {
  const active = rules.find((r) => r.selector === ".ud-btn-primary:active")
  assert.ok(active, ".ud-btn-primary:active rule missing")
  assert.match(active.body, /background:\s*var\(--primary-pressed\)/)
  assert.doesNotMatch(active.body, /opacity/)
  assert.match(rules.find((r) => r.selector === ".ud-btn-primary:hover")?.body ?? "", /background:\s*var\(--primary-hover\)/)
})

// W0-23: ghost has no surface at rest, so disabled draws none; it keeps the disabled text colour.
test("a disabled ud-btn-ghost draws no box", () => {
  const ghost = rules.find((r) => r.selector === '.ud-btn-ghost:disabled, .ud-btn-ghost[aria-disabled="true"]')
  assert.ok(ghost, "the disabled ghost rule is missing")
  assert.match(ghost.body, /background:\s*transparent/)
  assert.ok(css.indexOf(".ud-btn-ghost:disabled") > css.indexOf(".ud-btn:disabled"), "declared after the disabled surface, so it wins")
})

// W0-22: a selected row keeps its fill under the pointer and draws a 2px bar at its start.
test("a selected ud-table row keeps its fill under the pointer and draws a bar at its start", () => {
  const selected = rules.find((r) => r.selector === '.ud-table tbody tr[data-state="selected"]')
  assert.ok(selected, "the selected row rule is missing")
  assert.match(selected.body, /background:\s*var\(--interactive-selected\)/)
  assert.ok(css.indexOf('.ud-table tbody tr[data-state="selected"]') > css.indexOf(".ud-table tbody tr:hover"), "declared after hover, so hover never hides it")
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
