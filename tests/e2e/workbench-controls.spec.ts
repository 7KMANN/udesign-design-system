import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

// The workbench's form controls and tone grids (ECH-527, docs/research/2026-12-components/
// workbench.md step 4): showcase/src/workbench/specs/<name>.tsx for every page below. The cells
// carry their axes as data attributes (data-field, data-checked, data-tone, data-variant, ...),
// data-state and data-wb-kind, so these tests read the grid without importing the specs.

// Wave 1 (W1-08): proposal A. Quiet Canvas is the operations base, so the checks and baselines that
// ran with it as an overlay run on the base. No proposal is live (proposals/README.md).
const QUADRANTS = ["presentation-light", "presentation-dark", "operations-light", "operations-dark"] as const

interface Axis {
  axis: string
  values: string[]
}

interface PageSpec {
  name: string
  title: string
  /** The rows, then the blocks; none for a component with no variant axis (Pressable). */
  axes: Axis[]
  states: string[]
  /** The control in a cell, and the name it must carry. None for a label (Badge, Alert). */
  control?: string
  accessibleName?: string | RegExp
  /** Static twin: cells that render, and gaps that say why they do not (cells and whole rows). */
  staticCells?: number
  staticGaps?: number
  /** React cells that do not apply, each with its reason (a NavGroup heading is never disabled). */
  reactGaps?: number
}

const FIELD_STATES = ["rest", "hover", "pressed", "focus-visible", "disabled"]
const TONES = ["neutral", "info", "success", "warning", "danger", "progress", "brand"]
const BADGE_VARIANTS = ["subtle", "solid", "icon"]

const PAGES: PageSpec[] = [
  {
    name: "icon-button",
    title: "IconButton",
    axes: [{ axis: "variant", values: ["default", "secondary", "outline", "ghost", "destructive", "link"] }],
    states: ["rest", "hover", "pressed", "focus-visible", "disabled", "pending"],
    control: "button",
    accessibleName: "Save",
    // ud-btn-icon: the six ud-btn variants in every state, pending through aria-busy (D-73).
    staticCells: 6 * 6,
    staticGaps: 0,
  },
  { name: "input", title: "Input", axes: [{ axis: "field", values: ["empty", "filled", "invalid"] }], states: FIELD_STATES, control: "input", accessibleName: "Order number", staticCells: 15, staticGaps: 0 },
  { name: "textarea", title: "Textarea", axes: [{ axis: "field", values: ["empty", "filled", "one line", "invalid"] }], states: FIELD_STATES, control: "textarea", accessibleName: "Notes", staticCells: 20, staticGaps: 0 },
  { name: "native-select", title: "NativeSelect", axes: [{ axis: "field", values: ["empty", "chosen", "invalid"] }], states: FIELD_STATES, control: "select", accessibleName: "Garment size", staticCells: 15, staticGaps: 0 },
  { name: "select", title: "Select", axes: [{ axis: "field", values: ["empty", "chosen", "invalid"] }], states: FIELD_STATES, control: '[role="combobox"]', accessibleName: "Garment size" },
  // The static row is a native checkbox wearing ud-checkbox (W2-30, D-84 proposed): no role attribute.
  // Base UI's form input beside each React box (W5-06) is aria-hidden, so it is not a control here.
  { name: "checkbox", title: "Checkbox", axes: [{ axis: "checked", values: ["unchecked", "checked", "indeterminate"] }], states: FIELD_STATES, control: ':is([role="checkbox"], input[type="checkbox"]:not([aria-hidden="true"]))', accessibleName: "Ship together", staticCells: 15, staticGaps: 0 },
  { name: "switch", title: "Switch", axes: [{ axis: "checked", values: ["off", "on"] }], states: FIELD_STATES, control: '[role="switch"]', accessibleName: "Email me when it ships" },
  // Base UI's thumb holds a range input that takes the slider role and the name (W5-07).
  { name: "slider", title: "Slider", axes: [{ axis: "value", values: ["start", "middle", "end"] }], states: FIELD_STATES, control: 'input[type="range"]', accessibleName: "Thread tension" },
  {
    name: "tabs",
    title: "Tabs",
    axes: [
      { axis: "selected", values: ["active", "inactive"] },
      { axis: "variant", values: ["track", "underline"] },
    ],
    states: FIELD_STATES,
    control: '[role="tab"]',
    accessibleName: "Notes",
  },
  {
    name: "choice-group",
    title: "ChoiceGroup",
    axes: [
      { axis: "choice", values: ["chosen", "not chosen", "unavailable"] },
      // segmented: wave 3 slice 4 (W3-25, D-93 proposed).
      { axis: "variant", values: ["button", "swatch", "rows", "segmented"] },
    ],
    states: FIELD_STATES,
    control: '[role="radio"]',
    accessibleName: /^Medium/,
    // The static rows (W2-28): ud-choice-group as udStatic.markup.choiceGroup writes it.
    staticCells: 60,
    staticGaps: 0,
  },
  { name: "pressable", title: "Pressable", axes: [], states: FIELD_STATES, control: "button", accessibleName: "Order UD-1042", staticCells: 5, staticGaps: 0 },
  {
    name: "task-check",
    title: "TaskCheck",
    axes: [
      { axis: "checked", values: ["unchecked", "checked"] },
      { axis: "hue", values: ["day", "business", "ideas", "dev"] },
    ],
    states: FIELD_STATES,
    control: '[role="checkbox"]',
    accessibleName: "Send the proof to the client",
  },
  // Tone grids. ud-badge ships every tone in the three variants (D-72), busy included.
  { name: "badge", title: "Badge", axes: [{ axis: "tone", values: TONES }, { axis: "variant", values: BADGE_VARIANTS }], states: ["rest"], staticCells: 7 * 3, staticGaps: 0 },
  { name: "status-badge", title: "StatusBadge", axes: [{ axis: "tone", values: TONES }, { axis: "variant", values: BADGE_VARIANTS }], states: ["rest", "pending"], staticCells: 7 * 3 * 2, staticGaps: 0 },
  // W1-25 (Δ-85): ud-alert, the twin, under every tone and layout. W2-33 (Δ-115): the tone's icon,
  // actions, the dismiss and flush.
  { name: "alert", title: "Alert", axes: [{ axis: "tone", values: TONES }, { axis: "layout", values: ["text", "icon", "actions", "dismiss", "flush"] }], states: ["rest"], staticCells: 7 * 5, staticGaps: 0 },
  // Wave 1, W1-11 (D-69, D-72): the sidebar's navigation and its count. Names differ by row (a count
  // is part of the item's name), so tests/e2e/workbench-shell.spec.ts checks them.
  {
    name: "nav-item",
    title: "NavItem",
    // Wave 4 (W4-28, D-103): "rail" and "rail, current", an item in the sidebar folded to the rail.
    axes: [{ axis: "kind", values: ["label", "icon", "count", "current", "group heading", "rail", "rail, current"] }],
    states: FIELD_STATES,
    // ud-nav-item and ud-nav-group: every cell but the group heading's disabled one, in both columns.
    staticCells: 7 * 5 - 1,
    staticGaps: 1,
    reactGaps: 1,
  },
  { name: "counter", title: "Counter", axes: [{ axis: "count", values: ["one digit", "two digits", "over max (99)", "zero"] }], states: ["rest"], staticCells: 2, staticGaps: 2 },
]

/**
 * Defects the workbench finds in these components as they ship (axe, per quadrant). Listed and
 * reported, not fixed in the showcase. Remove a line when its component is fixed; a new violation
 * fails the test. None today: the inactive tab's pressed text was the last (W0-14).
 */
const KNOWN_AXE_DEFECTS: Record<string, string[]> = {}

/**
 * Touch targets under 44px at 375px (ban 20). None today: the static icon button is ud-btn-icon,
 * a 44px square (W0-26). A new one fails the test.
 */
const KNOWN_SMALL_TARGETS: Record<string, number> = {}

/** Opens a workbench page and waits for the forced-state engine, the proposal overlay and the fonts. */
async function openWorkbench(page: Page, query: string) {
  await page.goto(`/?${query}`)
  const bench = page.getByTestId("workbench")
  // A page under the full suite's parallel load can take longer than the 5s default to draw.
  await expect(bench).toBeVisible({ timeout: 30_000 })
  if (query.includes("proposal=")) await expect(page.locator("#proposal-link")).toHaveAttribute("data-state", "ready", { timeout: 30_000 })
  let last = -1
  await expect
    .poll(
      async () => {
        const count = Number(await bench.getAttribute("data-forced-rules"))
        const held = count > 0 && count === last
        last = count
        return held
      },
      { intervals: [300], timeout: 30_000 },
    )
    .toBe(true)
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
  return bench
}

/** The transitions of the forced cells, run to their end (not the spinners, which never end). */
const settle = (page: Page) =>
  page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((animation) => animation instanceof CSSTransition)
        .map((animation) => animation.finished.catch(() => undefined)),
    ),
  )

const attrs = (values: Record<string, string>) => Object.entries(values).map(([axis, value]) => `[data-${axis}="${value}"]`).join("")

const cellOf = (scope: Page | Locator, kind: "react" | "static", values: Record<string, string>, state: string) =>
  scope.locator(`td[data-wb-cell][data-wb-kind="${kind}"]${attrs(values)}[data-state="${state}"]`)

/** Every combination of the axes, as data attribute values. */
function combinations(axes: Axis[]): Record<string, string>[] {
  return axes.reduce<Record<string, string>[]>(
    (all, { axis, values }) => all.flatMap((partial) => values.map((value) => ({ ...partial, [axis]: value }))),
    [{}],
  )
}

/** The look of an element, once its transitions have run. */
async function look(element: Locator) {
  return element.evaluate(async (el) => {
    await Promise.all(
      el
        .getAnimations({ subtree: true })
        .filter((animation) => animation instanceof CSSTransition)
        .map((animation) => animation.finished.catch(() => undefined)),
    )
    const style = getComputedStyle(el)
    const props = ["background-color", "color", "border-top-color", "outline-style", "outline-color", "box-shadow", "opacity", "transform", "scale", "stroke-dashoffset"]
    return Object.fromEntries(props.map((prop) => [prop, style.getPropertyValue(prop)]))
  })
}

/** Forces the real pseudo-classes on a node through the DevTools protocol (Chromium only). */
async function forceReal(page: Page, selector: string, classes: string[]) {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send("DOM.enable")
  await cdp.send("CSS.enable")
  const { root } = await cdp.send("DOM.getDocument", { depth: 0 })
  const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector })
  expect(nodeId, selector).toBeGreaterThan(0)
  await cdp.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: classes })
  return cdp
}

// Every page: the route, the full grid, the static twin, the names -------------------------------

for (const spec of PAGES) {
  test(`${spec.title}: every ${spec.axes.map((a) => a.axis).join(" and ") || "cell"} in every state, or n/a with a reason`, async ({ page }) => {
    const bench = await openWorkbench(page, `component=${spec.name}`)
    await expect(page.getByRole("heading", { level: 1, name: spec.title })).toBeVisible()
    await expect(page.getByTestId(`rail-${spec.name}`)).toHaveAttribute("aria-current", "page")
    await expect(bench.getByRole("heading", { name: "Specimen" })).toBeVisible()

    const all = combinations(spec.axes)
    for (const values of all) {
      for (const state of spec.states) {
        const react = cellOf(bench, "react", values, state)
        await expect(react, `${JSON.stringify(values)} ${state}`).toHaveCount(1)
        if (!spec.reactGaps) await expect(react).not.toHaveAttribute("data-wb-na", "")
      }
    }
    await expect(bench.locator('td[data-wb-cell][data-wb-kind="react"]')).toHaveCount(all.length * spec.states.length)
    const reactGaps = bench.locator('td[data-wb-cell][data-wb-kind="react"][data-wb-na]')
    await expect(reactGaps).toHaveCount(spec.reactGaps ?? 0)
    for (const text of await reactGaps.allInnerTexts()) expect(text).toMatch(/^n\/a .{15,}/)

    const staticCells = bench.locator('td[data-wb-cell][data-wb-kind="static"]:not([data-wb-na])')
    await expect(staticCells).toHaveCount(spec.staticCells ?? 0)
    const gaps = bench.locator('[data-wb-kind="static"][data-wb-na]')
    await expect(gaps).toHaveCount(spec.staticGaps ?? 0)
    for (const text of await gaps.allInnerTexts()) expect(text).toMatch(/^n\/a .{15,}/)

    // What the matrix leaves out is said under it, in words.
    await expect(bench.locator(".wb-not-in-matrix dd").first()).toBeVisible()

    if (spec.control && spec.accessibleName) {
      const controls = bench.locator(`td[data-wb-cell]:not([data-wb-na]) ${spec.control}`)
      await expect(controls).toHaveCount(all.length * spec.states.length + (spec.staticCells ?? 0))
      for (const control of await controls.all()) await expect(control).toHaveAccessibleName(spec.accessibleName)
    }
  })
}

// Real states come from real props ----------------------------------------------------------------

test("the real states: checked, mixed, invalid, selected, chosen, held, busy", async ({ page }) => {
  let bench = await openWorkbench(page, "component=checkbox")
  for (const [checked, aria] of [["unchecked", "false"], ["checked", "true"], ["indeterminate", "mixed"]]) {
    await expect(cellOf(bench, "react", { checked }, "rest").getByRole("checkbox")).toHaveAttribute("aria-checked", aria)
  }
  await expect(cellOf(bench, "react", { checked: "checked" }, "disabled").getByRole("checkbox")).toBeDisabled()

  bench = await openWorkbench(page, "component=switch")
  await expect(cellOf(bench, "react", { checked: "on" }, "rest").getByRole("switch")).toHaveAttribute("aria-checked", "true")
  await expect(cellOf(bench, "react", { checked: "off" }, "rest").getByRole("switch")).toHaveAttribute("aria-checked", "false")

  for (const [name, control] of [["input", "input"], ["textarea", "textarea"], ["native-select", "select"], ["select", '[role="combobox"]']]) {
    bench = await openWorkbench(page, `component=${name}`)
    await expect(cellOf(bench, "react", { field: "invalid" }, "rest").locator(control)).toHaveAttribute("aria-invalid", "true")
    await expect(cellOf(bench, "react", { field: "filled" }, "rest").or(cellOf(bench, "react", { field: "chosen" }, "rest")).locator(control)).not.toHaveAttribute("aria-invalid", "true")
    await expect(cellOf(bench, "react", { field: "invalid" }, "disabled").locator(control)).toBeDisabled()
  }

  bench = await openWorkbench(page, "component=slider")
  for (const [value, now] of [["start", "0"], ["middle", "40"], ["end", "100"]]) {
    await expect(cellOf(bench, "react", { value }, "rest").getByRole("slider")).toHaveAttribute("aria-valuenow", now)
  }
  // Base UI (W5-07): the range input is disabled, the thumb that draws it carries data-disabled.
  await expect(cellOf(bench, "react", { value: "middle" }, "disabled").getByRole("slider")).toBeDisabled()
  await expect(cellOf(bench, "react", { value: "middle" }, "disabled").locator('[data-slot="slider-thumb"]')).toHaveAttribute("data-disabled", "")

  bench = await openWorkbench(page, "component=tabs")
  for (const variant of ["track", "underline"]) {
    await expect(cellOf(bench, "react", { selected: "active", variant }, "rest").getByRole("tab")).toHaveAttribute("aria-selected", "true")
    await expect(cellOf(bench, "react", { selected: "inactive", variant }, "rest").getByRole("tab")).toHaveAttribute("aria-selected", "false")
  }

  // A held group keeps its choice (DESIGN.md "Choosing one of a few"); an unavailable choice says so.
  bench = await openWorkbench(page, "component=choice-group")
  for (const variant of ["button", "swatch", "rows"]) {
    await expect(cellOf(bench, "react", { choice: "chosen", variant }, "disabled").getByRole("radio")).toHaveAttribute("aria-checked", "true")
    await expect(cellOf(bench, "react", { choice: "chosen", variant }, "disabled").getByRole("radio")).toBeDisabled()
    await expect(cellOf(bench, "react", { choice: "not chosen", variant }, "rest").getByRole("radio")).toHaveAttribute("aria-checked", "false")
    await expect(cellOf(bench, "react", { choice: "unavailable", variant }, "rest").getByRole("radio")).toHaveAccessibleName(/unavailable$/)
  }

  // TaskCheck sits in its scenario region, or its tokens do not exist (D-65).
  bench = await openWorkbench(page, "component=task-check")
  const ticks = bench.locator('td[data-wb-cell] [role="checkbox"]')
  await expect(ticks).toHaveCount(40)
  await expect(bench.locator('td[data-wb-cell] [data-scenario="task"] > [role="checkbox"]')).toHaveCount(40)
  const box = await cellOf(bench, "react", { checked: "unchecked", hue: "day" }, "rest").locator("[data-hue]").evaluate((el) => (el as HTMLElement).offsetWidth)
  expect(box, "--task-hit resolves inside the region").toBeGreaterThanOrEqual(32)

  // StatusBadge busy keeps its words and sets aria-busy; IconButton pending keeps its name (D-39).
  bench = await openWorkbench(page, "component=status-badge")
  for (const tone of TONES) {
    const badge = cellOf(bench, "react", { tone, variant: "subtle" }, "pending").locator('[data-slot="badge"]')
    await expect(badge).toHaveAttribute("aria-busy", "true")
    await expect(badge).toHaveText(await cellOf(bench, "react", { tone, variant: "subtle" }, "rest").innerText())
  }
  bench = await openWorkbench(page, "component=icon-button")
  const pending = cellOf(bench, "react", { variant: "default" }, "pending").locator("button")
  await expect(pending).toHaveAttribute("aria-busy", "true")
  await expect(pending).toHaveAccessibleName("Save")
})

// Wave 0, slice 2: control states (docs/research/2026-12-components/wave-0-plan.md 2.3) ----------

const fillOf = (control: Locator) => control.evaluate((el) => getComputedStyle(el).backgroundColor)

/** A role's value as the quadrant computes it: a probe painted with it, read and removed. */
const roleIn = (quadrant: Locator, property: string, role: string) =>
  quadrant.locator("td[data-wb-cell]").first().evaluate(
    (td, { property, role }) => {
      const probe = document.createElement("span")
      // A role is a custom property; anything else is a value read as written (v5.2.0's ink steps).
      probe.style.setProperty(property, role.startsWith("--") ? `var(${role})` : role)
      td.appendChild(probe)
      const value = getComputedStyle(probe).getPropertyValue(property)
      probe.remove()
      return value
    },
    { property, role },
  )

/** A role's value where an element sits: a probe painted with it inside the element, read and removed. */
const roleAt = (where: Locator, property: string, role: string) =>
  where.evaluate(
    (el, { property, role }) => {
      const probe = document.createElement("span")
      // A role is a custom property; anything else is a value read as written (v5.2.0's ink steps).
      probe.style.setProperty(property, role.startsWith("--") ? `var(${role})` : role)
      el.appendChild(probe)
      const value = getComputedStyle(probe).getPropertyValue(property)
      probe.remove()
      return value
    },
    { property, role },
  )

// W0-19: the selected fill no longer hides the press. With reduced motion the press scale is 1, so
// the fill is the only pressed signal left, and it must differ from rest.
test("a selected tab and a chosen choice show their press, with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  for (const [component, values, control] of [
    ["tabs", { selected: "active", variant: "track" }, '[role="tab"]'],
    ["choice-group", { choice: "chosen", variant: "button" }, '[role="radio"]'],
    ["choice-group", { choice: "chosen", variant: "rows" }, '[role="radio"]'],
  ] as const) {
    const bench = await openWorkbench(page, `component=${component}&quadrants=1`)
    await settle(page)
    for (const quadrant of QUADRANTS) {
      const scope = bench.locator(`[data-quadrant="${quadrant}"]`)
      const restFill = await fillOf(cellOf(scope, "react", values, "rest").locator(control))
      const pressedFill = await fillOf(cellOf(scope, "react", values, "pressed").locator(control))
      expect(pressedFill, `${component} ${JSON.stringify(values)} ${quadrant}`).not.toBe(restFill)
      // A tab on its muted list reads the canvas ladder there (W1-23), so the role is read in the list.
      const where = component === "tabs" ? cellOf(scope, "react", values, "pressed").locator('[role="tablist"]') : scope.locator("td[data-wb-cell]").first()
      expect(pressedFill, `${component} ${quadrant}: the pressed role`).toBe(await roleAt(where, "background-color", "--interactive-pressed"))
    }
  }
})

// W0-20: a checked control that is disabled takes the disabled roles; the glyph, the dash and the
// thumb's place still say its state.
test("a checked or on control that is disabled takes the disabled fill", async ({ page }) => {
  const parts: [string, Record<string, string>, string, string?][] = [
    ["checkbox", { checked: "checked" }, '[data-slot="checkbox-box"]'],
    ["checkbox", { checked: "indeterminate" }, '[data-slot="checkbox-box"]'],
    ["switch", { checked: "on" }, '[role="switch"]', "::after"],
    ...["day", "business", "ideas", "dev"].map((hue): [string, Record<string, string>, string] => ["task-check", { checked: "checked", hue }, '[data-slot="task-check-box"]']),
  ]
  for (const [component, values, part, pseudo] of parts) {
    const bench = await openWorkbench(page, `component=${component}&quadrants=1`)
    await settle(page)
    for (const quadrant of QUADRANTS) {
      const scope = bench.locator(`[data-quadrant="${quadrant}"]`)
      const read = (state: string) =>
        cellOf(scope, "react", values, state)
          .locator(part)
          .evaluate((el, pseudo) => {
            const style = getComputedStyle(el, pseudo ?? null)
            return { fill: style.backgroundColor, border: style.borderTopColor }
          }, pseudo)
      const disabled = await read("disabled")
      const name = `${component} ${JSON.stringify(values)} ${quadrant}`
      expect(disabled.fill, name).toBe(await roleIn(scope, "background-color", "--interactive-disabled"))
      expect(disabled.border, name).toBe(await roleIn(scope, "border-top-color", "--interactive-disabled-foreground"))
      expect(disabled.fill, `${name}: differs from the enabled fill`).not.toBe((await read("rest")).fill)
    }
  }
})

// W0-21: a disabled tab is not faded; it takes the disabled text colour, and the active one the
// disabled fill as well.
test("a disabled tab uses the disabled roles, not opacity", async ({ page }) => {
  const bench = await openWorkbench(page, "component=tabs&quadrants=1")
  await settle(page)
  for (const quadrant of QUADRANTS) {
    const scope = bench.locator(`[data-quadrant="${quadrant}"]`)
    for (const selected of ["active", "inactive"]) {
      const tab = await cellOf(scope, "react", { selected, variant: "track" }, "disabled")
        .locator('[role="tab"]')
        .evaluate((el) => ({ opacity: getComputedStyle(el).opacity, color: getComputedStyle(el).color, fill: getComputedStyle(el).backgroundColor }))
      expect(tab.opacity, `${quadrant} ${selected}`).toBe("1")
      expect(tab.color, `${quadrant} ${selected}`).toBe(await roleIn(scope, "color", "--interactive-disabled-foreground"))
      if (selected === "active") expect(tab.fill, quadrant).toBe(await roleIn(scope, "background-color", "--interactive-disabled"))
    }
  }
})

// W0-25: ud-input's text is Input's, 16px on a phone (iOS does not zoom) and the small size from 768px.
for (const [width, viewport] of [
  [1280, "desktop"],
  [375, "mobile"],
] as const) {
  test(`ud-input text matches Input at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    for (const component of ["input", "textarea"]) {
      const bench = await openWorkbench(page, `component=${component}&viewport=${viewport}`)
      const text = (cell: Locator) => cell.evaluate((el) => ({ size: getComputedStyle(el).fontSize, leading: getComputedStyle(el).lineHeight }))
      const react = await text(cellOf(bench, "react", { field: "filled" }, "rest").locator(component))
      const twin = await text(cellOf(bench, "static", { field: "filled" }, "rest").locator(".ud-input"))
      expect(twin, component).toEqual(react)
      expect(react.size, component).toBe(width < 768 ? "16px" : "14px")
    }
  })
}

// Wave 1, slice 4: one height, fields at 32, hover on the small controls -------------------------

// W1-21, W1-22 (D-69): an icon button and every field are --control-height: 32 on a mouse from md in
// operations, compact included, 44 in presentation and at 375 (ban 20). A one-line Textarea is as tall
// as an Input, and no field's line is taller than the box that clips it, React and static alike.
// The floor's 40 is gone (Δ-142).
for (const [width, viewport] of [
  [1280, "desktop"],
  [375, "mobile"],
] as const) {
  test(`an icon button and every field share one height, their text whole, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    const controls: [string, string, Record<string, string>, boolean][] = [
      ["icon-button", "button", { variant: "ghost" }, true],
      ["input", "input", { field: "filled" }, true],
      ["textarea", 'textarea[rows="1"]', { field: "one line" }, true],
      ["native-select", "select", { field: "chosen" }, true],
      ["select", '[role="combobox"]', { field: "chosen" }, false],
    ]
    for (const density of ["default", "compact"]) {
      for (const [component, selector, values, twin] of controls) {
        const bench = await openWorkbench(page, `component=${component}&quadrants=1&viewport=${viewport}${density === "compact" ? "&density=compact" : ""}`)
        for (const quadrant of QUADRANTS) {
          // Compact is an operations density: presentation has none (density-inert).
          if (density === "compact" && quadrant.startsWith("presentation")) continue
          const scope = bench.locator(`[data-quadrant="${quadrant}"]`)
          // Compact moves rows, never a control.
          const expected = quadrant.startsWith("presentation") || width < 768 ? 44 : 32
          for (const kind of twin ? (["react", "static"] as const) : (["react"] as const)) {
            const measured = await cellOf(scope, kind, values, "rest")
              .locator(selector)
              .evaluate((el) => {
                const html = el as HTMLElement
                const line = parseFloat(getComputedStyle(html).lineHeight)
                const text = html.querySelector(":scope > span")
                const box = html.getBoundingClientRect()
                const span = text?.getBoundingClientRect()
                return {
                  height: html.offsetHeight,
                  // The line fits the padding box, which is what a field clips (a trigger's span inside the trigger).
                  whole: span ? span.top >= box.top && span.bottom <= box.bottom : line <= html.clientHeight,
                  scrolls: html.scrollHeight > html.clientHeight,
                }
              })
            const name = `${component} ${kind} ${quadrant} ${density}`
            expect(measured.height, name).toBe(expected)
            expect(measured.whole, `${name}: the line is whole`).toBe(true)
            expect(measured.scrolls, `${name}: nothing scrolls inside`).toBe(false)
          }
        }
      }
    }
  })
}

// W1-23: Checkbox, Switch and Tabs answer hover. An empty box, an off track and an inactive tab step to
// the canvas ladder's hover (a tab reads it in its muted list); an on track to the accent's hover. A
// checked box is ink since v5.2.0 (P-01, amends D-84): it hovers to ink at 88% and presses to ink at
// 80%, mixed into the page colour. Each differs from rest.
const INK_HOVER = "color-mix(in oklab, var(--foreground) 88%, var(--background))"
const INK_PRESSED = "color-mix(in oklab, var(--foreground) 80%, var(--background))"
test("Checkbox, Switch and Tabs show hover in the forced-state matrix, in every quadrant", async ({ page }) => {
  const parts: [string, Record<string, string>, string, string | undefined, string, string][] = [
    ["checkbox", { checked: "unchecked" }, '[data-slot="checkbox-box"]', undefined, "--canvas-hover", "hover"],
    ["checkbox", { checked: "checked" }, '[data-slot="checkbox-box"]', undefined, INK_HOVER, "hover"],
    ["checkbox", { checked: "checked" }, '[data-slot="checkbox-box"]', undefined, INK_PRESSED, "pressed"],
    ["checkbox", { checked: "indeterminate" }, '[data-slot="checkbox-box"]', undefined, INK_HOVER, "hover"],
    ["switch", { checked: "off" }, '[role="switch"]', "::after", "--canvas-hover", "hover"],
    ["switch", { checked: "on" }, '[role="switch"]', "::after", "--primary-hover", "hover"],
    ["switch", { checked: "on" }, '[role="switch"]', "::after", "--primary-pressed", "pressed"],
    ["tabs", { selected: "inactive", variant: "track" }, '[role="tab"]', undefined, "--interactive-hover", "hover"],
  ]
  for (const [component, values, part, pseudo, role, state] of parts) {
    const bench = await openWorkbench(page, `component=${component}&quadrants=1`)
    await settle(page)
    for (const quadrant of QUADRANTS) {
      const scope = bench.locator(`[data-quadrant="${quadrant}"]`)
      const read = (cellState: string) =>
        cellOf(scope, "react", values, cellState)
          .locator(part)
          .evaluate((el, pseudo) => getComputedStyle(el, pseudo ?? null).backgroundColor, pseudo)
      const where = component === "tabs" ? cellOf(scope, "react", values, state).locator('[role="tablist"]') : scope.locator("td[data-wb-cell]").first()
      const name = `${component} ${JSON.stringify(values)} ${state} ${quadrant}`
      const shown = await read(state)
      expect(shown, name).toBe(await roleAt(where, "background-color", role))
      expect(shown, `${name}: differs from rest`).not.toBe(await read("rest"))
    }
  }
  // A tab's list scopes the canvas ladder, so in operations its hover is the canvas step.
  const bench = await openWorkbench(page, "component=tabs&quadrants=1&surface=panel")
  for (const quadrant of ["operations-light", "operations-dark"]) {
    const list = cellOf(bench.locator(`[data-quadrant="${quadrant}"]`), "react", { selected: "inactive", variant: "track" }, "hover").locator('[role="tablist"]')
    expect(await roleAt(list, "background-color", "--interactive-hover"), quadrant).toBe(await roleAt(list, "background-color", "--canvas-hover"))
  }
})

// The engine on the selector shapes these components use ----------------------------------------

for (const { name, query, values, state, real, target, painted } of [
  // has-[select:active]: the wrapper scales when the select inside it is pressed.
  { name: "NativeSelect pressed, the wrapper's has()", query: "native-select", values: { field: "chosen" }, state: "pressed", real: ["active"], target: "select", painted: '[data-slot="native-select"]' },
  { name: "NativeSelect pressed, the select", query: "native-select", values: { field: "chosen" }, state: "pressed", real: ["active"], target: "select", painted: "select" },
  // [&:active>span]: the box inside the checkbox takes the pressed fill.
  { name: "Checkbox pressed, the box", query: "checkbox", values: { checked: "unchecked" }, state: "pressed", real: ["active"], target: '[role="checkbox"]', painted: '[role="checkbox"] > span' },
  // group-active on the slider thumb's dot (the thumb holds Base UI's range input since W5-07).
  { name: "Slider pressed, the thumb's dot", query: "slider", values: { value: "middle" }, state: "pressed", real: ["active"], target: '[data-slot="slider-thumb"]', painted: '[data-slot="slider-thumb"] > span' },
  { name: "Select trigger hover", query: "select", values: { field: "chosen" }, state: "hover", real: ["hover"], target: '[role="combobox"]', painted: '[role="combobox"]' },
  { name: "ChoiceGroup row focus visible", query: "choice-group", values: { choice: "chosen", variant: "rows" }, state: "focus-visible", real: ["focus", "focus-visible"], target: '[role="radio"]', painted: '[role="radio"]' },
  { name: "Tabs inactive pressed", query: "tabs", values: { selected: "inactive", variant: "track" }, state: "pressed", real: ["active"], target: '[role="tab"]', painted: '[role="tab"]' },
  // [&[data-active]:active] (Base UI, W5-07; data-state=active on Radix) and [&[aria-checked=true]:active] (W0-19): the selected press.
  { name: "Tabs active pressed", query: "tabs", values: { selected: "active", variant: "track" }, state: "pressed", real: ["active"], target: '[role="tab"]', painted: '[role="tab"]' },
  { name: "ChoiceGroup chosen button pressed", query: "choice-group", values: { choice: "chosen", variant: "button" }, state: "pressed", real: ["active"], target: '[role="radio"]', painted: '[role="radio"]' },
]) {
  test(`a forced cell shows the real state: ${name}`, async ({ page }) => {
    const bench = await openWorkbench(page, `component=${query}`)
    const forcedCell = cellOf(bench, "react", values, state)
    const restLook = await look(cellOf(bench, "react", values, "rest").locator(painted))
    const forced = await look(forcedCell.locator(painted))
    expect(forced, "the forced cell differs from rest").not.toEqual(restLook)

    // The same cell, unforced, then put in the real state by the browser itself.
    await forcedCell.locator(target).evaluate((el) => {
      el.closest(".wb-cell")!.removeAttribute("data-ud-force-all")
      el.setAttribute("data-truth", "")
    })
    expect(await look(forcedCell.locator(painted)), "without the attribute it is at rest").toEqual(restLook)
    const cdp = await forceReal(page, "[data-truth]", real)
    expect(await look(forcedCell.locator(painted))).toEqual(forced)
    await cdp.detach()
  })
}

// Accessibility, targets, baselines ---------------------------------------------------------------

test("axe finds nothing in any quadrant of these pages but the known defects", async ({ page }) => {
  // Four axe passes on each of the control pages: about 4 minutes alone, past the 5-minute default
  // under the full suite's parallel load once the badge, field and button twins added their cells.
  test.setTimeout(600_000)
  for (const spec of PAGES) {
    await openWorkbench(page, `component=${spec.name}&quadrants=1`)
    await settle(page)
    const found: string[] = []
    for (const quadrant of QUADRANTS) {
      const result = await new AxeBuilder({ page }).include(`[data-quadrant="${quadrant}"]`).analyze()
      for (const violation of result.violations) {
        for (const node of violation.nodes) {
          const where = await page.locator(String(node.target[0])).first().evaluate((el) => {
            const td = el.closest<HTMLElement>("td[data-wb-cell]")
            if (!td) return el.outerHTML.slice(0, 120)
            const values = Object.entries(td.dataset)
              .filter(([key]) => !["wbCell", "wbKind", "state"].includes(key))
              .map(([, value]) => value)
            return [td.dataset.wbKind, ...values, td.dataset.state].join(" ")
          })
          found.push(`${quadrant} ${violation.id} ${where}`)
        }
      }
    }
    expect(found.sort(), spec.name).toEqual([...(KNOWN_AXE_DEFECTS[spec.name] ?? [])].sort())
    // A frame holds a frozen open overlay (the v5 compare blocks of Select, Dialog, Sheet and
    // Tooltip, wave 5 slice 2): a modal hides its own page there by design, so frames are left out,
    // as every other workbench axe pass does (workbench-coverage.spec.ts, record.spec.ts).
    const chrome = await new AxeBuilder({ page }).include('[data-testid="workbench"]').exclude("[data-quadrant]").exclude("iframe").analyze()
    expect(chrome.violations, `${spec.name}: the workbench's own chrome`).toEqual([])
  }
})

// Both profiles: operations drops to 32px only on a mouse from md (D-69), never at 375.
for (const design of ["presentation", "operations"]) {
  test(`at 375px every control on these pages is at least 44px both ways, and nothing scrolls sideways, ${design}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    for (const spec of PAGES) {
      const bench = await openWorkbench(page, `component=${spec.name}&viewport=mobile&design=${design}`)
      // Base UI's hidden form input beside a checkbox or switch (W5-06, W5-07) is aria-hidden and
      // out of the Tab order: no target. The slider's target is its thumb, which holds the range input.
      const targets = bench.locator(
        'td[data-wb-cell]:not([data-wb-na]) :is(button, input:not([aria-hidden="true"]), textarea, select, [role="slider"], [data-slot="slider-thumb"], [role="tab"], [role="radio"]), .wb-segment button',
      )
      // A control in a rail that draws no box at this width is no target: the rail rows' sidebar is the
      // phone's sheet under 768px, so it is not drawn there (D-103). Any other hidden control still
      // counts as small.
      const small = await targets.evaluateAll((els) =>
        els.filter(
          (el) =>
            !(el.getClientRects().length === 0 && el.closest("[data-sidebar]")) &&
            ((el as HTMLElement).offsetWidth < 44 || (el as HTMLElement).offsetHeight < 44),
        ).length,
      )
      expect(small, spec.name).toBe(KNOWN_SMALL_TARGETS[spec.name] ?? 0)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${spec.name}: no sideways scroll`).toBe(true)
    }
  })
}

for (const spec of PAGES) {
  test(`the ${spec.title} matrix matches its baseline`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    // embed=1: the preview alone, as the Button baseline in workbench.spec.ts is taken.
    const bench = await openWorkbench(page, `embed=1&component=${spec.name}&quadrants=1&viewport=desktop`)
    await settle(page)
    await expect(bench.locator(".wb-quadrants")).toHaveScreenshot(`${spec.name}-matrix.png`, {
      animations: "disabled",
      // Exact colour: one token step is under Playwright's default colour threshold. A few pixels
      // of slack: the rounded corners of a native <select> and the end of a matrix's scrollbar
      // anti-alias differently from run to run (measured: 2 to 36 pixels). A token change moves
      // thousands (the Button baseline: 9,339 for one step of --secondary).
      threshold: 0,
      maxDiffPixels: 100,
      // A large page under load takes more than the default 5s to give two equal shots in a row.
      timeout: 30_000,
    })
  })
}
