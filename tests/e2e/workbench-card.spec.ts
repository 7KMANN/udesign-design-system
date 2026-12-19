import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

// The Card page of the component workbench (ECH-527, roadmap.md 4.2 item 1):
// showcase/src/workbench/specs/card.tsx, with its controls and the tone exhibit (Q4, answered) in
// showcase/src/workbench/card/. Its axes are data attributes on the cells (data-where, data-holds,
// data-state, data-wb-kind), so these tests read the grid without importing the spec.

// Wave 1: proposal A. Quiet Canvas is the operations base (D-69), and its card rules are Card's own
// (W1-16, D-71): no border in operations, the panel card and the canvas ladder inside the panes, a
// Dialog and a Sheet, and tone in the content.
const QUADRANTS = ["presentation-light", "presentation-dark", "operations-light", "operations-dark"] as const
const WHERE = ["on the surface", "in a card"] as const
const CONTROLS = ["accent", "secondary", "outline", "ghost", "destructive", "link", "input", "select", "checkbox", "switch", "tabs", "choices", "row"]
// W4-07 (D-105): CardDescription, a block that may hold a list, with ud-card-description.
const LABELS = ["badge", "status", "description"]
const STATES = ["rest", "hover", "pressed", "focus-visible"]
/** The blocks whose control has a static class: ud-btn's four variants, ud-input, ud-pressable, ud-badge (tag and icon). */
const STATIC = ["accent", "secondary", "outline", "ghost", "input", "row", "badge", "status", "description"]
const TRANSPARENT = "rgba(0, 0, 0, 0)"

/**
 * Defects the Card page finds in controls as they ship (DESIGN.md "Contrast and accessibility":
 * normal text needs 4.5:1), listed so a new one fails the test. Remove a line when it is fixed.
 * None left: the v4.0.0 ladder and muted text (W1-01, D-69) clear W0-14's operations light row.
 */
const KNOWN_DEFECTS: string[] = []

/** Opens the workbench and waits for the forced-state engine, the proposal overlay and the fonts. */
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
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((animation) => animation instanceof CSSTransition)
        .map((animation) => animation.finished.catch(() => undefined)),
    ),
  )
  await page.mouse.move(0, 0)
  return bench
}

const cell = (scope: Page | Locator, kind: "react" | "static", holds: string, where: string, state: string) =>
  scope.locator(`td[data-wb-cell][data-wb-kind="${kind}"][data-holds="${holds}"][data-where="${where}"][data-state="${state}"]`)

const fill = (control: Locator) => control.evaluate((el) => getComputedStyle(el).backgroundColor)

test("every control sits on the surface and in a card, in four states", async ({ page }) => {
  const bench = await openWorkbench(page, "component=card")
  await expect(page.getByRole("heading", { level: 1, name: "Card" })).toBeVisible()
  for (const holds of [...CONTROLS, ...LABELS]) {
    for (const where of WHERE) {
      for (const state of STATES) {
        const react = cell(bench, "react", holds, where, state)
        await expect(react, `${holds} ${where} ${state}`).toHaveCount(1)
        if (state !== "rest" && LABELS.includes(holds)) {
          await expect(react).toHaveAttribute("data-wb-na", "")
          await expect(react).toContainText("A label, not a control.")
        } else {
          await expect(react.locator("[data-wbc-control]"), `${holds} ${where} ${state}`).toHaveCount(1)
        }
      }
    }
    // Each block has a static row: the ud-* twin in both places, or one line saying why there is none.
    const twin = bench.locator(`td[data-wb-kind="static"][data-holds="${holds}"]`)
    if (STATIC.includes(holds)) {
      for (const where of WHERE) await expect(twin.and(bench.locator(`[data-where="${where}"]:not([data-wb-na])`)), `${holds} ${where}`).toHaveCount(LABELS.includes(holds) ? 1 : STATES.length)
    } else {
      await expect(twin, holds).toHaveCount(1)
      await expect(twin).toHaveAttribute("data-wb-na", "")
    }
    // In a card means inside a registry Card.
    await expect(cell(bench, "react", holds, "in a card", "rest").locator('[data-slot="card"] [data-wbc-control]')).toHaveCount(1)
    await expect(cell(bench, "react", holds, "on the surface", "rest").locator('[data-slot="card"]')).toHaveCount(0)
  }
  // The static row in a card is a ud-card.
  await expect(cell(bench, "static", "secondary", "in a card", "rest").locator(".ud-card .ud-btn-secondary")).toHaveCount(1)
  // A forced state is forced inside the card too.
  await expect(cell(bench, "react", "secondary", "in a card", "hover").locator("[data-ud-force-all]")).toHaveCount(1)
})

test("the tone exhibit is Kaleb's Q4 answer, built from the registry: cards on the surface, sections in a card", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const bench = await openWorkbench(page, "component=card&holds=tone&design=operations")
  for (const state of STATES.slice(1)) await expect(cell(bench, "react", "tone", "on the surface", state)).toContainText("Compared at rest.")
  const surface = bench.locator('[data-wbc-q4="surface"]')
  await expect(surface.getByText("Tone lives in the content (Q4, D-71)")).toBeVisible()
  // Three cards side by side: a warning, a metric and a table with its one action on the title's line.
  const cards = surface.locator('.wbc-q4-cards > [data-slot="card"]')
  await expect(cards).toHaveCount(3)
  const tops = await cards.evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top)))
  expect(new Set(tops).size, "side by side").toBe(1)
  await expect(surface.locator('[data-slot="card-action"] button')).toHaveText("View all")
  await expect(surface.getByRole("region", { name: "Open jobs", exact: true }).getByRole("table")).toBeVisible()
  // Inside a card: one card, its sections separated by a rule, no card in it (D-71).
  const nested = bench.locator('[data-wbc-q4="nested"]')
  await expect(nested.locator('[data-slot="card"]')).toHaveCount(1)
  await expect(nested.locator('[data-slot="card"] [data-slot="card"]')).toHaveCount(0)
  await expect(nested.locator(".wbc-section")).toHaveCount(3)
  await expect(nested.getByRole("region", { name: "Open jobs, in a card" }).getByRole("table")).toBeVisible()
})

// D-71 (Kaleb: "No border ever, tone in content"): no card has a border in operations and none
// carries a tone fill; the badge, its icon and the metric's change carry the tone. Presentation
// keeps its neutral border (planner's reading).
test("no card has a border or a tone fill in operations; presentation keeps its neutral border", async ({ page }) => {
  const read = (bench: Locator, selector: string) =>
    bench
      .locator(`[data-wbc-q4="surface"] ${selector}`)
      .first()
      .evaluate((el) => {
        const style = getComputedStyle(el)
        return { fill: style.backgroundColor, border: style.borderTopColor, width: style.borderTopWidth, shadow: style.boxShadow }
      })
  const ops = await openWorkbench(page, "component=card&holds=tone&design=operations&theme=light")
  const plain = await read(ops, ".wbc-plain")
  expect(plain).toEqual({ fill: "rgb(255, 255, 255)", border: TRANSPARENT, width: "1px", shadow: "none" })
  expect(await read(ops, ".wbc-tone")).toEqual(plain)
  expect(await read(ops, ".wbc-metric")).toEqual(plain)
  await expect(ops.locator('[data-wbc-q4="surface"] .wbc-tone [data-slot="badge"] svg')).toHaveCount(1)
  const change = ops.locator('[data-wbc-q4="surface"] [data-slot="metric-card-change"]')
  // The arrow, and before the change the word only a screen reader hears (Δ-146).
  await expect(change).toHaveText("up +8")
  await expect(change.locator("svg")).toHaveCount(1)
  expect(await fill(change)).toBe(TRANSPARENT)

  const presentation = await openWorkbench(page, "component=card&holds=tone&design=presentation&theme=light")
  const neutral = await presentation.evaluate(() => {
    const probe = document.createElement("i")
    probe.style.color = "var(--border)"
    document.querySelector('[data-quadrant="root"]')!.append(probe)
    const colour = getComputedStyle(probe).color
    probe.remove()
    return colour
  })
  for (const selector of [".wbc-plain", ".wbc-tone", ".wbc-metric"]) {
    const card = await read(presentation, selector)
    expect(card.border, `${selector}: the neutral border`).toBe(neutral)
    expect(card.border).not.toBe(TRANSPARENT)
    expect(card.width).toBe("1px")
    expect(card.shadow, `${selector}: floats on --shadow-2`).not.toBe("none")
    expect(card.fill, `${selector}: no tone fill`).toBe((await read(presentation, ".wbc-plain")).fill)
  }
})

// CardAction (W1-16): the title at the start, one secondary or ghost action at the end of its line.
test("CardHeader puts the title and its one action on one line, React and static", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const bench = await openWorkbench(page, "component=table&quadrants=1&viewport=desktop")
  for (const quadrant of QUADRANTS) {
    for (const kind of ["react", "static"] as const) {
      const scope = bench.locator(`[data-quadrant="${quadrant}"] td[data-wb-cell][data-wb-kind="${kind}"][data-example="In a card"][data-state="rest"]`)
      const [title, action, card] = await Promise.all([
        scope.locator(kind === "react" ? '[data-slot="card-title"]' : ".ud-card-header > h3").boundingBox(),
        scope.locator(kind === "react" ? '[data-slot="card-action"] button' : ".ud-card-header > button").boundingBox(),
        scope.locator(kind === "react" ? '[data-slot="card"]' : ".ud-card").boundingBox(),
      ])
      const where = `${quadrant} ${kind}`
      expect(Math.abs(title!.y + title!.height / 2 - (action!.y + action!.height / 2)), `${where}: one line`).toBeLessThan(2)
      expect(action!.x, `${where}: the action at the end`).toBeGreaterThan(title!.x + title!.width)
      expect(card!.x + card!.width - (action!.x + action!.width), `${where}: on the card's inset`).toBeGreaterThan(8)
      // Never the accent (rule 5): the action is ghost.
      const actionFill = await scope.locator(kind === "react" ? '[data-slot="card-action"] button' : ".ud-card-header > button").evaluate((el) => getComputedStyle(el).backgroundColor)
      expect(actionFill, `${where}: ghost`).toBe(TRANSPARENT)
    }
  }
})

test("in a card the ladder still shows against the card", async ({ page }) => {
  const bench = await openWorkbench(page, `component=card&design=operations&theme=light`)
  const control = (holds: string, where: string, state: string) => cell(bench, "react", holds, where, state).locator("[data-wbc-control]")
  const cardEl = cell(bench, "react", "secondary", "in a card", "rest").locator('[data-slot="card"]')
  const card = await fill(cardEl)
  // A (D-69, D-71): off the work panel a card is white on the stone canvas,
  // with no border, and one secondary fill (#e9e3d6) serves the canvas and the card alike.
  expect(card).toBe("rgb(255, 255, 255)")
  expect(await cardEl.evaluate((el) => getComputedStyle(el).borderTopColor)).toBe("rgba(0, 0, 0, 0)")
  expect(await fill(control("secondary", "on the surface", "rest"))).toBe("rgb(233, 227, 214)")
  expect(await fill(control("secondary", "in a card", "rest"))).toBe("rgb(233, 227, 214)")
  for (const holds of ["secondary", "ghost", "row"]) {
    for (const where of WHERE) {
      const [rest, hover, pressed] = await Promise.all(["rest", "hover", "pressed"].map((state) => fill(control(holds, where, state))))
      expect(new Set([rest, hover, pressed]).size, `${holds} ${where}: rest, hover and pressed differ`).toBe(3)
      if (where === "in a card") {
        expect(hover, `${holds}: hover differs from the card`).not.toBe(card)
        expect(pressed, `${holds}: pressed differs from the card`).not.toBe(card)
        // A keeps one ladder off the work panel: its second ladder belongs to the panel (AppShell).
        expect(hover, `${holds}: hover in a card is the canvas ladder`).toBe(await fill(control(holds, "on the surface", "hover")))
      }
    }
  }
})

// The work panel surface (?surface=panel): the matrix inside stand-ins for AppShell's toolbar and
// panes, so A's second ladder can be judged. A's rules 1 and 4 (D-69, D-71; wave 1 plan 2.11):
// the panel is white (#191714 dark), a card in it takes the canvas tone with no border, the fields
// in that card turn white, the hover on the panel is #f4f1ea and the canvas ladder comes back in
// the card. Dark has one hover step for both (#25221c, W1-02), and a card in the panel lifts one
// step above it, #211e1a (v5.2.0, the dark tone ladder; it was the canvas tone, #11100e).
const PANEL = {
  light: { panel: "rgb(255, 255, 255)", card: "rgb(244, 241, 234)", panelHover: "rgb(244, 241, 234)", cardHover: "rgb(239, 233, 221)" },
  dark: { panel: "rgb(25, 23, 20)", card: "rgb(33, 30, 26)", panelHover: "rgb(37, 34, 28)", cardHover: "rgb(37, 34, 28)" },
} as const

/** Console errors and uncaught page errors, from now on. */
function collectErrors(page: Page) {
  const errors: string[] = []
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  page.on("pageerror", (error) => errors.push(error.message))
  return errors
}

for (const theme of ["light", "dark"] as const) {
  test(`on the work panel a card takes the canvas tone, ${theme}`, async ({ page }) => {
    const errors = collectErrors(page)
    await page.setViewportSize({ width: 1280, height: 900 })
    const bench = await openWorkbench(page, `component=card&design=operations&theme=${theme}&surface=panel`)
    const option = page.getByTestId("wb-surface-panel")
    await expect(option).toHaveText("Work panel")
    await expect(option).toHaveAttribute("aria-pressed", "true")
    await expect(page.getByTestId("panel-note")).toBeVisible()

    // The stand-in carries AppShell's data-slot values, and the specimen sits in it.
    const panes = bench.locator('[data-slot="app-shell"] > [data-slot="app-shell-panes"][data-surface="panel"]')
    await expect(panes).toHaveCount(1)
    await expect(panes.locator('[data-slot="app-shell-pane"] td[data-wb-cell]').first()).toBeAttached()
    expect(await fill(panes)).toBe(PANEL[theme].panel)

    const control = (holds: string, where: string, state: string) => cell(bench, "react", holds, where, state).locator("[data-wbc-control]")
    const cardEl = cell(bench, "react", "secondary", "in a card", "rest").locator('[data-slot="card"]')
    expect(await fill(cardEl)).toBe(PANEL[theme].card)
    expect(await cardEl.evaluate((el) => getComputedStyle(el).borderTopColor)).toBe("rgba(0, 0, 0, 0)")
    // Its fields turn white: the card sets --background to the panel's own fill.
    expect(await fill(control("input", "in a card", "rest"))).toBe(PANEL[theme].panel)
    // The panel's ladder on the panel, the canvas ladder back inside the card.
    expect(await fill(control("ghost", "on the surface", "hover"))).toBe(PANEL[theme].panelHover)
    expect(await fill(control("ghost", "in a card", "hover"))).toBe(PANEL[theme].cardHover)
    for (const holds of ["secondary", "ghost", "row"]) {
      for (const where of WHERE) {
        const [rest, hover, pressed] = await Promise.all(["rest", "hover", "pressed"].map((state) => fill(control(holds, where, state))))
        expect(new Set([rest, hover, pressed]).size, `${holds} ${where}: rest, hover and pressed differ`).toBe(3)
      }
    }
    expect(errors).toEqual([])
  })
}

test("on the work panel the exhibit's cards take the panel's card tone, not white on white", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const bench = await openWorkbench(page, `component=card&holds=tone&design=operations&theme=light&surface=panel`)
  const read = (selector: string) => fill(bench.locator(`[data-wbc-q4="surface"] ${selector}`).first())
  // Every card, the warning and the metric included: one fill, the panel card (D-71).
  expect(await read(".wbc-plain")).toBe(PANEL.light.card)
  expect(await read(".wbc-tone")).toBe(PANEL.light.card)
  expect(await read(".wbc-metric")).toBe(PANEL.light.card)
})

// Wave 1 plan 2.11 (D-71): Dialog and Sheet content are white surfaces as the panes are, so a card
// in one takes --panel-card, its fields turn white and the canvas ladder comes back. The scope is
// the content's data-slot, which DialogContent and SheetContent carry (scripts/test-registry.mjs).
for (const slot of ["app-shell-panes", "dialog-content", "sheet-content"]) {
  test(`a card inside ${slot} takes the panel card, white fields and the canvas ladder, React and static`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const bench = await openWorkbench(page, "component=card&design=operations&theme=light")
    // Wrap the matrix as that surface would: every card in it is now inside that slot.
    await bench.evaluate((node, value) => {
      const matrix = node.querySelector('[data-quadrant="root"]')!
      matrix.setAttribute("data-slot", value)
      if (value === "app-shell-panes") matrix.classList.add("ud-app-shell-panes")
    }, slot)
    const control = (holds: string, state: string) => cell(bench, "react", holds, "in a card", state).locator("[data-wbc-control]")
    expect(await fill(cell(bench, "react", "secondary", "in a card", "rest").locator('[data-slot="card"]'))).toBe(PANEL.light.card)
    expect(await fill(control("input", "rest"))).toBe(PANEL.light.panel)
    expect(await fill(control("ghost", "hover"))).toBe(PANEL.light.cardHover)
    if (slot === "app-shell-panes") {
      // The static twin in the static work panel (ud-app-shell-panes) reads the same roles.
      expect(await fill(cell(bench, "static", "secondary", "in a card", "rest").locator(".ud-card"))).toBe(PANEL.light.card)
      expect(await fill(cell(bench, "static", "input", "in a card", "rest").locator(".ud-input"))).toBe(PANEL.light.panel)
    }
  })
}

test("in all four quadrants the work panel draws as its own root would", async ({ page }) => {
  const errors = collectErrors(page)
  await page.setViewportSize({ width: 1280, height: 900 })
  const cardFill = (scope: Locator) => fill(cell(scope, "react", "secondary", "in a card", "rest").locator('[data-slot="card"]'))
  const bench = await openWorkbench(page, `component=card&quadrants=1&surface=panel&viewport=desktop`)
  await expect(bench.locator('[data-quadrant] [data-slot="app-shell-panes"][data-surface="panel"]')).toHaveCount(4)
  expect(await cardFill(bench.locator('[data-quadrant="operations-light"]'))).toBe(PANEL.light.card)
  expect(await cardFill(bench.locator('[data-quadrant="operations-dark"]'))).toBe(PANEL.dark.card)
  const quadrants = Object.fromEntries(await Promise.all(QUADRANTS.map(async (quadrant) => [quadrant, await cardFill(bench.locator(`[data-quadrant="${quadrant}"]`))] as const)))
  for (const [quadrant, root] of [
    ["presentation-light", "design=presentation&theme=light"],
    ["presentation-dark", "design=presentation&theme=dark"],
    ["operations-light", "design=operations&theme=light"],
    ["operations-dark", "design=operations&theme=dark"],
  ] as const) {
    const single = await openWorkbench(page, `component=card&surface=panel&viewport=desktop&${root}`)
    expect(quadrants[quadrant], quadrant).toBe(await cardFill(single.locator('[data-quadrant="root"]')))
  }
  expect(errors).toEqual([])
})

// W1-01 (D-69): the work panel is the profile's --shell-panel, white in operations light; presentation
// has none, so there the panel is transparent and the card looks as on the page.
test("the work panel is white in operations and transparent in presentation, where the card looks as on the page", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const ops = await openWorkbench(page, "component=card&design=operations&theme=light&surface=panel")
  expect(await fill(ops.locator('[data-slot="app-shell-panes"][data-surface="panel"]'))).toBe("rgb(255, 255, 255)")
  const look = (bench: Locator) =>
    cell(bench, "react", "secondary", "in a card", "rest")
      .locator('[data-slot="card"]')
      .evaluate((el) => {
        const style = getComputedStyle(el)
        return [style.backgroundColor, style.borderTopColor, style.borderTopWidth, style.borderRadius, style.boxShadow]
      })
  const onPage = await look(await openWorkbench(page, "component=card&design=presentation&theme=light"))
  const bench = await openWorkbench(page, "component=card&design=presentation&theme=light&surface=panel")
  expect(await fill(bench.locator('[data-slot="app-shell-panes"][data-surface="panel"]'))).toBe("rgba(0, 0, 0, 0)")
  expect(await look(bench)).toEqual(onPage)
})

for (const surface of ["", "panel"] as const) {
  test(`axe finds nothing on the Card page but the known defects${surface ? `, on the ${surface} surface` : ""}`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openWorkbench(page, `component=card&quadrants=1&viewport=desktop${surface ? `&surface=${surface}` : ""}`)
    const found: string[] = []
    for (const quadrant of QUADRANTS) {
      const result = await new AxeBuilder({ page }).include(`[data-quadrant="${quadrant}"]`).analyze()
      for (const violation of result.violations) {
        for (const node of violation.nodes) {
          const where = await page.locator(String(node.target[0])).first().evaluate((el) => {
            const td = el.closest<HTMLElement>("td[data-wb-cell]")
            return td ? `${td.dataset.wbKind} ${td.dataset.holds} ${td.dataset.where} ${td.dataset.state}` : el.outerHTML.slice(0, 120)
          })
          found.push(`${quadrant} ${violation.id} ${where}`)
        }
      }
    }
    expect(found.sort()).toEqual(KNOWN_DEFECTS)
    const chrome = await new AxeBuilder({ page }).include('[data-testid="workbench"]').exclude("[data-quadrant]").analyze()
    expect(chrome.violations, "the workbench's own chrome").toEqual([])
  })
}

for (const [width, query] of [
  [1280, "component=card&viewport=desktop"],
  [1280, `component=card&design=operations&theme=dark&viewport=desktop`],
  [375, "component=card&viewport=mobile"],
  [375, `component=card&design=operations&viewport=mobile`],
  [375, `component=card&design=operations&viewport=mobile&surface=card&density=compact`],
  [1280, `component=card&quadrants=1&viewport=desktop&surface=panel`],
  [375, `component=card&design=operations&viewport=mobile&surface=panel`],
] as const) {
  test(`at ${width}px nothing leaves its column${width === 375 ? " and every control is 44px" : ""}: ${query}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    const bench = await openWorkbench(page, query)
    // Every card of the tone exhibit stays inside its matrix cell (ban 29).
    const spill = await bench.locator("[data-wbc-q4]").evaluateAll((exhibits) =>
      exhibits.flatMap((exhibit) => {
        const edge = exhibit.closest("td")!.getBoundingClientRect()
        return [...exhibit.querySelectorAll<HTMLElement>('[data-slot="card"], .wbc-q4-head')]
          .filter((el) => el.getBoundingClientRect().right > edge.right + 0.5 || el.getBoundingClientRect().left < edge.left - 0.5)
          .map((el) => `${(exhibit as HTMLElement).dataset.wbcQ4}: ${el.className.slice(0, 60)}`)
      }),
    )
    expect(spill).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "no sideways scroll").toBe(true)
    // 44px is the touch floor (ban 20). A fine pointer may go below it (D-33): the pick draws 32px controls.
    if (width !== 375) return
    // Base UI's hidden form input beside a checkbox (W5-06) is aria-hidden and out of the Tab order:
    // no target; its box is the [role="checkbox"] beside it.
    const small = await bench
      .locator('td[data-wb-cell]:not([data-wb-na]) :is(button, input:not([aria-hidden="true"]), select, [role="tab"], [role="radio"], [role="switch"], [role="checkbox"]), .wb-rail-item, .wb-segment button')
      .evaluateAll((els) =>
        els
          .map((el) => {
            const html = el as HTMLElement
            const td = html.closest("td")
            const name = td ? `${td.dataset.wbKind} ${td.dataset.holds} ${td.dataset.where} ${td.dataset.state} ${html.getAttribute("role") ?? html.tagName}` : html.textContent
            return { name, width: html.offsetWidth, height: html.offsetHeight }
          })
          .filter((box) => box.width < 44 || box.height < 44),
      )
    expect(small).toEqual([])
  })
}

test("the Card page's copy has no em dash", async ({ page }) => {
  const bench = await openWorkbench(page, "component=card&design=operations")
  expect(await bench.innerText()).not.toContain(String.fromCodePoint(0x2014))
})

// W1-17 (D-71): a MetricCard is a plain Card in both profiles; its change carries the metric tone, a
// sign and an arrow (ban 11): up, down, or a dash when flat. Δ-146 (Kaleb, 2026-12-12: "Arrow plus
// hidden word (Recommended)"): a word only a screen reader hears says the direction first; the
// showcase is in English, so "up", "down" or "no change".
test("a MetricCard's change shows its tone, a sign and an arrow, and the card no tone fill", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const bench = await openWorkbench(page, `component=metric-card&quadrants=1&viewport=desktop`)
  await expect(page.getByRole("heading", { level: 1, name: "MetricCard" })).toBeVisible()
  const expected = {
    Positive: { sign: "+", trend: "up", icon: "arrow-up", word: "up" },
    Negative: { sign: "\u2212", trend: "down", icon: "arrow-down", word: "down" },
    Neutral: { sign: "\u00b1", trend: "flat", icon: "minus", word: "no change" },
    "Good news, going down": { sign: "\u2212", trend: "down", icon: "arrow-down", word: "down" },
    "A long label and figure": { sign: "+", trend: "up", icon: "arrow-up", word: "up" },
  } as const
  for (const quadrant of QUADRANTS) {
    const scope = bench.locator(`[data-quadrant="${quadrant}"]`)
    const plain = await scope.locator('td[data-wb-cell][data-example="No detail"] [data-slot="card"]').evaluate((el) => {
      const style = getComputedStyle(el)
      return [style.backgroundColor, style.borderTopColor]
    })
    await expect(scope.locator('td[data-wb-cell][data-example="No detail"] [data-slot="metric-card-change"]')).toHaveCount(0)
    const tones = new Map<string, string>()
    for (const [example, want] of Object.entries(expected)) {
      const where = `${quadrant} ${example}`
      const card = scope.locator(`td[data-wb-cell][data-example="${example}"] [data-slot="card"]`)
      expect(await card.evaluate((el) => [getComputedStyle(el).backgroundColor, getComputedStyle(el).borderTopColor]), `${where}: no tone fill or border`).toEqual(plain)
      const change = card.locator('[data-slot="metric-card-change"]')
      await expect(change, where).toHaveAttribute("data-trend", want.trend)
      const word = change.locator('[data-slot="metric-card-trend"]')
      await expect(word, `${where}: the hidden word`).toHaveText(want.word)
      expect(await word.evaluate((el) => { const box = el.getBoundingClientRect(); return box.width <= 1 && box.height <= 1 }), `${where}: the word is not drawn`).toBe(true)
      expect((await change.innerText()).replace(/\s+/g, " ").trim().startsWith(`${want.word} ${want.sign}`), `${where}: the word, then the sign`).toBe(true)
      await expect(change.locator(`svg.lucide-${want.icon}`), `${where}: the arrow`).toHaveCount(1)
      tones.set(example, await change.evaluate((el) => getComputedStyle(el).color))
    }
    // The tone is the metric family's, so good news going down is drawn as positive.
    expect(tones.get("Good news, going down"), quadrant).toBe(tones.get("Positive"))
    expect(new Set([tones.get("Positive"), tones.get("Negative"), tones.get("Neutral")]).size, `${quadrant}: three metric families`).toBe(3)
  }
})
