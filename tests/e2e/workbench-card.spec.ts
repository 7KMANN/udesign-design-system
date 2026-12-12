import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

// The Card page of the component workbench (ECH-527, roadmap.md 4.2 item 1):
// showcase/src/workbench/specs/card.tsx, with its controls and the Q4 exhibit in
// showcase/src/workbench/card/. Its axes are data attributes on the cells (data-where, data-holds,
// data-state, data-wb-kind), so these tests read the grid without importing the spec.

// The pick (proposals/index.json, recommended): every proposal check below uses it.
const PICK = "a-quiet-canvas"
const QUADRANTS = ["presentation-light", "presentation-dark", "operations-light", "operations-dark"] as const
const WHERE = ["on the surface", "in a card"] as const
const CONTROLS = ["accent", "secondary", "outline", "ghost", "destructive", "link", "input", "select", "checkbox", "switch", "tabs", "choices", "row"]
const LABELS = ["badge", "status"]
const STATES = ["rest", "hover", "pressed", "focus-visible"]
/** The blocks whose control has a static class: ud-btn's four variants, ud-input, ud-pressable, ud-badge. */
const STATIC = ["accent", "secondary", "outline", "ghost", "input", "row", "badge"]
const OPTIONS = ["a", "b", "c"]

/**
 * Defects the Card page finds in controls as they ship (DESIGN.md "Contrast and accessibility":
 * normal text needs 4.5:1), listed so a new one fails the test. Remove a line when it is fixed.
 * - the accent's hover (4.17:1) and pressed (3.7:1), React and ud-btn-primary, on and off a card;
 * - destructive pressed (4.11:1);
 * - --muted-foreground on --interactive-pressed: an inactive Tabs trigger and a Pressable row's
 *   second line, 4.14:1 in presentation, 3.52:1 in operations; in operations hover, 4.14:1, fails
 *   the row too. The pick's lighter operations ladder and darker muted text clear all of these.
 */
function knownDefects(proposal: string) {
  const both = (kind: string, holds: string, state: string) => WHERE.map((where) => `${kind} ${holds} ${where} ${state}`)
  const shared = [
    ...["hover", "pressed"].flatMap((state) => [...both("react", "accent", state), ...both("static", "accent", state)]),
    ...both("react", "destructive", "pressed"),
  ]
  const mutedOnPressed = [...both("react", "tabs", "pressed"), ...both("react", "row", "pressed"), ...both("static", "row", "pressed")]
  const mutedOnHover = [...both("react", "row", "hover"), ...both("static", "row", "hover")]
  const operations = proposal ? shared : [...shared, ...mutedOnPressed, ...mutedOnHover]
  return [
    ...[...shared, ...mutedOnPressed].map((where) => `presentation-light color-contrast ${where}`),
    ...operations.map((where) => `operations-light color-contrast ${where}`),
  ].sort()
}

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

test("Q4 shows options a, b and c side by side, on the surface and inside a card", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const bench = await openWorkbench(page, "component=card&holds=tone&design=operations")
  for (const state of STATES.slice(1)) await expect(cell(bench, "react", "tone", "on the surface", state)).toContainText("Compared at rest.")
  for (const nested of ["surface", "nested"]) {
    const exhibit = bench.locator(`[data-wbc-q4="${nested}"]`)
    await expect(exhibit).toHaveCount(1)
    await expect(exhibit.getByRole("heading", { level: 4, name: /^Option [abc], (Kaleb’s answer, )?not shipped$/ })).toHaveCount(3)
    const tops: number[] = []
    const lefts: number[] = []
    for (const option of OPTIONS) {
      const column = exhibit.locator(`[data-option="${option}"]`)
      const box = (await column.boundingBox())!
      tops.push(Math.round(box.y))
      lefts.push(box.x)
      await expect(column.getByRole("heading", { level: 4, name: `Option ${option}, ${option === "a" ? "Kaleb’s answer, " : ""}not shipped` })).toBeVisible()
      await expect(column.getByText("Orders this week")).toBeVisible()
      await expect(column.getByRole("region", { name: `Open jobs, option ${option}${nested === "nested" ? ", in a card" : ""}` }).getByRole("table")).toBeVisible()
    }
    expect(new Set(tops).size, "side by side").toBe(1)
    expect(lefts[0]).toBeLessThan(lefts[1])
    expect(lefts[1]).toBeLessThan(lefts[2])
  }
  // The nested case: option a does not nest cards, b and c do.
  const nested = bench.locator('[data-wbc-q4="nested"]')
  await expect(nested.locator('[data-option="a"] [data-slot="card"] [data-slot="card"]')).toHaveCount(0)
  for (const option of ["b", "c"]) await expect(nested.locator(`[data-option="${option}"] [data-slot="card"] [data-slot="card"]`)).toHaveCount(3)
})

test("under the pick the three options differ where Q4 says they do", async ({ page }) => {
  const bench = await openWorkbench(page, `component=card&holds=tone&design=operations&theme=light&proposal=${PICK}`)
  const read = (option: string, selector: string) =>
    bench
      .locator(`[data-wbc-q4="surface"] [data-option="${option}"] ${selector}`)
      .first()
      .evaluate((el) => {
        const style = getComputedStyle(el)
        return { fill: style.backgroundColor, border: style.borderTopColor }
      })
  const transparent = "rgba(0, 0, 0, 0)"
  const plain = await read("a", ".wbc-plain")
  const tone = { a: await read("a", ".wbc-tone"), b: await read("b", ".wbc-tone"), c: await read("c", ".wbc-tone") }
  const metric = { a: await read("a", ".wbc-metric"), b: await read("b", ".wbc-metric"), c: await read("c", ".wbc-metric") }
  // a: no border, no tone fill: tone lives in the badge, the icon and the figure.
  expect(tone.a).toEqual(plain)
  expect(metric.a).toEqual(plain)
  expect(plain.border).toBe(transparent)
  await expect(bench.locator('[data-wbc-q4="surface"] [data-option="a"] .wbc-delta svg')).toHaveCount(1)
  // b: a tone fill and a tone border. c: the same fill, no border.
  expect(tone.b.fill).not.toBe(plain.fill)
  expect(tone.b.border).not.toBe(transparent)
  expect(metric.b.border).not.toBe(transparent)
  expect(tone.c).toEqual({ fill: tone.b.fill, border: transparent })
  expect(metric.c).toEqual({ fill: metric.b.fill, border: transparent })
  // b's nested card steps one tone further; c's takes the outer card's tone (the overlay today).
  const outer = (option: string) => bench.locator(`[data-wbc-q4="nested"] [data-option="${option}"] .wbc-outer`)
  const inner = (option: string) => outer(option).locator(".wbc-plain").last()
  expect(await fill(inner("b"))).not.toBe(await fill(outer("b")))
  expect(await fill(inner("c"))).toBe(await fill(outer("c")))
})

test("in a card of the pick the ladder still shows against the card", async ({ page }) => {
  const bench = await openWorkbench(page, `component=card&design=operations&theme=light&proposal=${PICK}`)
  const control = (holds: string, where: string, state: string) => cell(bench, "react", holds, where, state).locator("[data-wbc-control]")
  const cardEl = cell(bench, "react", "secondary", "in a card", "rest").locator('[data-slot="card"]')
  const card = await fill(cardEl)
  // proposals/a-quiet-canvas/tokens.css: off the work panel a card is white on the stone canvas,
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
// panes, so A's second ladder can be judged. proposals/a-quiet-canvas/tokens.css, rules 1 and 4:
// the panel is white (#191714 dark), a card in it takes the canvas tone with no border, the fields
// in that card turn white, the hover on the panel is #f4f1ea and the canvas ladder comes back in
// the card.
const PANEL = {
  light: { panel: "rgb(255, 255, 255)", card: "rgb(244, 241, 234)", panelHover: "rgb(244, 241, 234)", cardHover: "rgb(239, 233, 221)" },
  dark: { panel: "rgb(25, 23, 20)", card: "rgb(17, 16, 14)", panelHover: "rgb(33, 30, 26)", cardHover: "rgb(33, 30, 26)" },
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
  test(`on the work panel a card of the pick takes the canvas tone, ${theme}`, async ({ page }) => {
    const errors = collectErrors(page)
    await page.setViewportSize({ width: 1280, height: 900 })
    const bench = await openWorkbench(page, `component=card&design=operations&theme=${theme}&proposal=${PICK}&surface=panel`)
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

test("on the work panel Q4's quiet cards take the panel's card tone, not white on white", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const bench = await openWorkbench(page, `component=card&holds=tone&design=operations&theme=light&proposal=${PICK}&surface=panel`)
  const read = (option: string, selector: string) =>
    fill(bench.locator(`[data-wbc-q4="surface"] [data-option="${option}"] ${selector}`).first())
  // Option a: the tone card and the metric are quiet cards, the same fill as the plain card beside them.
  const plain = await read("a", ".wbc-plain")
  expect(plain).toBe(PANEL.light.card)
  expect(await read("a", ".wbc-tone")).toBe(plain)
  expect(await read("a", ".wbc-metric")).toBe(plain)
  // Options b and c keep their tone fill on the panel too.
  for (const option of ["b", "c"]) expect(await read(option, ".wbc-tone"), option).not.toBe(plain)
})

test("in all four quadrants the work panel draws as its own root would", async ({ page }) => {
  const errors = collectErrors(page)
  await page.setViewportSize({ width: 1280, height: 900 })
  const cardFill = (scope: Locator) => fill(cell(scope, "react", "secondary", "in a card", "rest").locator('[data-slot="card"]'))
  const bench = await openWorkbench(page, `component=card&quadrants=1&proposal=${PICK}&surface=panel&viewport=desktop`)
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
    const single = await openWorkbench(page, `component=card&proposal=${PICK}&surface=panel&viewport=desktop&${root}`)
    expect(quadrants[quadrant], quadrant).toBe(await cardFill(single.locator('[data-quadrant="root"]')))
  }
  expect(errors).toEqual([])
})

test("without a proposal the work panel is today's pane: transparent, the card as on the page", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const look = (bench: Locator) =>
    cell(bench, "react", "secondary", "in a card", "rest")
      .locator('[data-slot="card"]')
      .evaluate((el) => {
        const style = getComputedStyle(el)
        return [style.backgroundColor, style.borderTopColor, style.borderTopWidth, style.borderRadius, style.boxShadow]
      })
  const onPage = await look(await openWorkbench(page, "component=card&design=operations&theme=light"))
  const bench = await openWorkbench(page, "component=card&design=operations&theme=light&surface=panel")
  expect(await fill(bench.locator('[data-slot="app-shell-panes"][data-surface="panel"]'))).toBe("rgba(0, 0, 0, 0)")
  expect(await look(bench)).toEqual(onPage)
})

for (const [proposal, surface] of [
  ["", ""],
  [PICK, ""],
  [PICK, "panel"],
] as const) {
  test(`axe finds nothing on the Card page but the known defects${proposal ? `, with ${proposal}` : ""}${surface ? `, on the ${surface} surface` : ""}`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openWorkbench(page, `component=card&quadrants=1&viewport=desktop${proposal ? `&proposal=${proposal}` : ""}${surface ? `&surface=${surface}` : ""}`)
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
    expect(found.sort()).toEqual(knownDefects(proposal))
    const chrome = await new AxeBuilder({ page }).include('[data-testid="workbench"]').exclude("[data-quadrant]").analyze()
    expect(chrome.violations, "the workbench's own chrome").toEqual([])
  })
}

for (const [width, query] of [
  [1280, "component=card&viewport=desktop"],
  [1280, `component=card&design=operations&theme=dark&proposal=${PICK}&viewport=desktop`],
  [375, "component=card&viewport=mobile"],
  [375, `component=card&design=operations&proposal=${PICK}&viewport=mobile`],
  [375, `component=card&design=operations&proposal=${PICK}&viewport=mobile&surface=card&density=compact`],
  [1280, `component=card&quadrants=1&proposal=${PICK}&viewport=desktop&surface=panel`],
  [375, `component=card&design=operations&proposal=${PICK}&viewport=mobile&surface=panel`],
] as const) {
  test(`at ${width}px nothing leaves its column${width === 375 ? " and every control is 44px" : ""}: ${query}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    const bench = await openWorkbench(page, query)
    // Every Q4 card stays inside its option's column (ban 29), and the columns do not overlap.
    const spill = await bench.locator(".wbc-option").evaluateAll((columns) =>
      columns.flatMap((column) => {
        const edge = column.getBoundingClientRect()
        const option = (column as HTMLElement).dataset.option
        return [...column.querySelectorAll<HTMLElement>('[data-slot="card"], .wbc-option-head')]
          .filter((el) => el.getBoundingClientRect().right > edge.right + 0.5 || el.getBoundingClientRect().left < edge.left - 0.5)
          .map((el) => `option ${option}: ${el.className.slice(0, 60)}`)
      }),
    )
    expect(spill).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "no sideways scroll").toBe(true)
    // 44px is the touch floor (ban 20). A fine pointer may go below it (D-33): the pick draws 32px controls.
    if (width !== 375) return
    const small = await bench
      .locator('td[data-wb-cell]:not([data-wb-na]) :is(button, input, select, [role="tab"], [role="radio"], [role="switch"], [role="checkbox"]), .wb-rail-item, .wb-segment button')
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

test("the MetricCard page shows each metric family with its arrow", async ({ page }) => {
  const bench = await openWorkbench(page, `component=metric-card&design=operations&proposal=${PICK}`)
  await expect(page.getByRole("heading", { level: 1, name: "MetricCard" })).toBeVisible()
  for (const example of ["Positive", "Negative", "Neutral", "No detail", "A long label and figure"]) {
    await expect(bench.locator(`td[data-wb-cell][data-example="${example}"] [data-slot="card"]`), example).toHaveCount(1)
  }
  // Ban 11: a toned metric says its direction with an arrow, not with the colour alone.
  for (const example of ["Positive", "Negative", "Neutral"]) {
    await expect(bench.locator(`td[data-wb-cell][data-example="${example}"] .wbc-delta svg`), example).toHaveCount(1)
  }
  const fills = await Promise.all(["Positive", "Negative", "Neutral"].map((example) => fill(bench.locator(`td[data-wb-cell][data-example="${example}"] [data-slot="card"]`))))
  expect(new Set(fills).size, "three metric families, three fills").toBe(3)
})
