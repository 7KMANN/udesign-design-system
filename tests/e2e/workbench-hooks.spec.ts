import { expect, test, type Locator, type Page } from "@playwright/test"

// Wave 0, slice 1 (ECH-527, docs/research/2026-12-components/wave-0-plan.md section 2.2): the token
// hooks get readers in the registry and in the ud-* classes, and two static twins catch up with
// their React part. Each check reads the rendered workbench, so a hook that is published but not
// read, or a twin that drifts, fails here.

const QUADRANTS = ["presentation-light", "presentation-dark", "operations-light", "operations-dark"] as const

/** Opens a workbench page and waits for the forced-state engine and the fonts. */
async function openWorkbench(page: Page, query: string) {
  await page.goto(`/?${query}`)
  const bench = page.getByTestId("workbench")
  await expect(bench).toBeVisible({ timeout: 30_000 })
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

const attrs = (values: Record<string, string>) => Object.entries(values).map(([axis, value]) => `[data-${axis}="${value}"]`).join("")
const cellOf = (scope: Page | Locator, kind: "react" | "static", values: Record<string, string>, state: string) =>
  scope.locator(`td[data-wb-cell][data-wb-kind="${kind}"]${attrs(values)}[data-state="${state}"]`)
const style = (element: Locator, property: string) => element.evaluate((el, prop) => getComputedStyle(el).getPropertyValue(prop), property)

// W0-02: the focus ring's offset and width come from --focus-ring-offset and --focus-ring-width,
// in React and in the ud-* classes alike. A page that sets the hooks moves every ring.
test("a focus ring follows --focus-ring-offset and --focus-ring-width, React and static", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const bench = await openWorkbench(page, "component=button")
  const react = cellOf(bench, "react", { variant: "secondary", size: "default" }, "focus-visible").locator("button")
  const statik = cellOf(bench, "static", { variant: "secondary", size: "default" }, "focus-visible").locator(".ud-btn")
  for (const control of [react, statik]) {
    expect(await style(control, "outline-offset")).toBe("2px")
    expect(await style(control, "outline-width")).toBe("2px")
  }
  await page.addStyleTag({ content: ":root:root { --focus-ring-offset: 5px; --focus-ring-width: 3px; }" })
  for (const control of [react, statik]) {
    await expect.poll(() => style(control, "outline-offset")).toBe("5px")
    expect(await style(control, "outline-width")).toBe("3px")
  }

  // A field's focus is its border in the focus colour (Δ-92): an outline drawn at minus its width,
  // over the border, React and static alike. It takes the width and ignores the offset, and no ring
  // is drawn beside it.
  const field = await openWorkbench(page, "component=input")
  const input = cellOf(field, "react", { field: "filled" }, "focus-visible").locator("input")
  const staticInput = cellOf(field, "static", { field: "filled" }, "focus-visible").locator(".ud-input")
  for (const control of [input, staticInput]) {
    expect(await style(control, "outline-width")).toBe("2px")
    expect(await style(control, "outline-offset")).toBe("-2px")
    expect(await style(control, "box-shadow")).toBe("none")
  }
  await page.addStyleTag({ content: ":root:root { --focus-ring-offset: 5px; --focus-ring-width: 3px; }" })
  for (const control of [input, staticInput]) {
    await expect.poll(() => style(control, "outline-width")).toBe("3px")
    expect(await style(control, "outline-offset")).toBe("-3px")
  }
})

// W0-03: --border-width draws the surface hairlines, never a control's boundary. Wave 1 (D-70, plan
// 3.4): a table's row lines read their own --row-divider-width, on the cells; --border-width still
// draws the one line under the column header.
test("--row-divider-width and --border-width thin the table's lines, React and static, never a field's or a checkbox's boundary", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const bench = await openWorkbench(page, "component=table")
  const cells = bench.locator('td[data-wb-cell][data-wb-kind="react"][data-example="Default"][data-state="rest"] [data-slot="table-body"] > [data-slot="table-row"]:not(:last-child) > td')
  const staticCells = bench.locator('td[data-wb-cell][data-wb-kind="static"][data-example="Default"][data-state="rest"] .ud-table tbody tr:not(:last-child) > td')
  const heads = bench.locator('td[data-wb-cell][data-example="Default"][data-state="rest"] :is([data-slot="table-header"] th, .ud-table thead th)')
  expect(await style(cells.first(), "border-bottom-width")).toBe("1px")
  expect(await style(staticCells.first(), "border-bottom-width")).toBe("1px")
  for (const head of await heads.all()) expect(await style(head, "box-shadow")).toMatch(/ 0px -1px 0px 0px inset$/)
  await page.addStyleTag({ content: ":root:root { --row-divider-width: 0px; }" })
  await expect.poll(() => style(cells.first(), "border-bottom-width")).toBe("0px")
  expect(await style(staticCells.first(), "border-bottom-width")).toBe("0px")
  await page.addStyleTag({ content: ":root:root { --border-width: 0px; }" })
  for (const head of await heads.all()) await expect.poll(() => style(head, "box-shadow")).toMatch(/ 0px 0px 0px 0px inset$/)

  const fields = await openWorkbench(page, "component=input")
  await page.addStyleTag({ content: ":root:root { --border-width: 0px; }" })
  const input = cellOf(fields, "react", { field: "filled" }, "rest").locator("input")
  const staticInput = cellOf(fields, "static", { field: "filled" }, "rest").locator(".ud-input")
  expect(await style(input, "border-top-width")).toBe("1px")
  expect(await style(staticInput, "border-top-width")).toBe("1px")

  const boxes = await openWorkbench(page, "component=checkbox")
  await page.addStyleTag({ content: ":root:root { --border-width: 0px; }" })
  expect(await style(cellOf(boxes, "react", { checked: "unchecked" }, "rest").locator('[data-slot="checkbox-box"]'), "border-top-width")).toBe("1px")
})

// W0-04, D-72: a one-line tag (subtle or solid) reads --text-xs-leading and stays --badge-height
// tall (24px in presentation, 20px in operations), React and static, in every quadrant. The icon
// look has no box: it reads --text-sm-leading and is never shorter than the tag.
test("a one-line badge stays --badge-height tall on --text-xs-leading, React and static", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const bench = await openWorkbench(page, "component=badge&quadrants=1")
  for (const quadrant of QUADRANTS) {
    const tall = quadrant.startsWith("operations") ? 20 : 24
    const read = (variant: string) =>
      bench
        .locator(`[data-quadrant="${quadrant}"] td[data-wb-cell][data-variant="${variant}"]:not([data-wb-na]) :is([data-slot="badge"], .ud-badge)`)
        .evaluateAll((els) => els.map((el) => ({ height: (el as HTMLElement).getBoundingClientRect().height, leading: getComputedStyle(el).lineHeight })))
    for (const variant of ["subtle", "solid"]) {
      const heights = await read(variant)
      expect(heights.length, `${quadrant} ${variant}`).toBe(14)
      for (const { height, leading } of heights) {
        expect(height, `${quadrant} ${variant}`).toBe(tall)
        expect(leading, `${quadrant} ${variant}`).toBe("16px")
      }
    }
    const icons = await read("icon")
    expect(icons.length, `${quadrant} icon`).toBe(14)
    for (const { height } of icons) expect(height, `${quadrant} icon`).toBe(tall)
  }
})

// W0-06: the two new hooks change nothing by default. A field is its control height, the table's
// column header its row height, React and static.
test("--field-padding-y and --table-head-height keep today's field and header heights", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const fields = await openWorkbench(page, "component=input")
  const input = cellOf(fields, "react", { field: "filled" }, "rest").locator("input")
  const staticInput = cellOf(fields, "static", { field: "filled" }, "rest").locator(".ud-input")
  for (const control of [input, staticInput]) {
    expect(await style(control, "padding-top")).toBe("8px")
    expect(await control.evaluate((el) => el.getBoundingClientRect().height)).toBe(44)
  }
  const table = await openWorkbench(page, "component=table")
  const heads = await table
    .locator('td[data-wb-cell][data-state="rest"] :is([data-slot="table-header"] [data-slot="table-head"], .ud-table thead th)')
    .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height))
  expect(heads.length).toBeGreaterThan(4)
  for (const height of heads) expect(height).toBe(44)
})

// W0-12, D-44: the static field shows when it is invalid, in the colour Input draws, in every quadrant.
test("an invalid ud-input draws Input's invalid boundary in every quadrant", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const bench = await openWorkbench(page, "component=input&quadrants=1")
  for (const quadrant of QUADRANTS) {
    const inQuadrant = bench.locator(`[data-quadrant="${quadrant}"]`)
    const react = await style(cellOf(inQuadrant, "react", { field: "invalid" }, "rest").locator("input"), "border-top-color")
    const statik = await style(cellOf(inQuadrant, "static", { field: "invalid" }, "rest").locator(".ud-input"), "border-top-color")
    const empty = await style(cellOf(inQuadrant, "static", { field: "empty" }, "rest").locator(".ud-input"), "border-top-color")
    expect(statik, quadrant).toBe(react)
    expect(statik, `${quadrant}: invalid differs from empty`).not.toBe(empty)
  }
})

// W0-13: a text field answers a press with its focus ring, which appears on pointer down, before
// the button comes back up (AGENTS.md rule 2, ban 16). Checked on the real control, not a forced cell.
test("a text field shows its focus ring while the pointer is still down: Input, Textarea, ud-input", async ({ page, browserName }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  for (const [component, selector, kind] of [
    ["input", "input", "react"],
    ["textarea", "textarea", "react"],
    ["input", ".ud-input", "static"],
  ] as const) {
    const bench = await openWorkbench(page, `component=${component}`)
    const field = cellOf(bench, kind, { field: "filled" }, "rest").locator(selector)
    await field.scrollIntoViewIfNeeded()
    const box = (await field.boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    const ring = await field.evaluate((el) => {
      const s = getComputedStyle(el)
      return { focusVisible: el.matches(":focus-visible"), boxShadow: s.boxShadow, outline: `${s.outlineStyle} ${s.outlineWidth} ${s.outlineOffset}` }
    })
    await page.mouse.up()
    expect(ring.focusVisible, `${browserName}: ${kind} ${selector} matches :focus-visible on pointer down`).toBe(true)
    // One line, the border in the focus colour (Δ-92), React and static alike.
    expect(ring.outline, `${kind} ${selector}: the focus line over the border`).toBe("solid 2px -2px")
    expect(ring.boxShadow, `${kind} ${selector}: no second ring`).toBe("none")
  }
})
