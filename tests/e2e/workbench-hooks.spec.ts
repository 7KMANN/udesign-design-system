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

  // A field's ring is drawn inside it: it takes the width and ignores the offset.
  const field = await openWorkbench(page, "component=input")
  const input = cellOf(field, "react", { field: "filled" }, "focus-visible").locator("input")
  const staticInput = cellOf(field, "static", { field: "filled" }, "focus-visible").locator(".ud-input")
  expect(await style(input, "box-shadow")).toMatch(/0px 0px 0px 2px inset/)
  expect(await style(staticInput, "outline-offset")).toBe("-2px")
  await page.addStyleTag({ content: ":root:root { --focus-ring-offset: 5px; --focus-ring-width: 3px; }" })
  await expect.poll(() => style(input, "box-shadow")).toMatch(/0px 0px 0px 3px inset/)
  expect(await style(staticInput, "outline-width")).toBe("3px")
  expect(await style(staticInput, "outline-offset")).toBe("-3px")
})

// W0-03: --border-width draws the surface hairlines, never a control's boundary.
test("--border-width thins the table's lines, React and static, never a field's or a checkbox's boundary", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const bench = await openWorkbench(page, "component=table")
  const rows = bench.locator('td[data-wb-cell][data-wb-kind="react"][data-state="rest"] [data-slot="table-body"] > [data-slot="table-row"]:not(:last-child)')
  const staticRows = bench.locator('td[data-wb-cell][data-wb-kind="static"][data-state="rest"] .ud-table tbody tr:not(:last-child)')
  expect(await style(rows.first(), "border-bottom-width")).toBe("1px")
  expect(await style(staticRows.first(), "border-bottom-width")).toBe("1px")
  await page.addStyleTag({ content: ":root:root { --border-width: 0px; }" })
  await expect.poll(() => style(rows.first(), "border-bottom-width")).toBe("0px")
  expect(await style(staticRows.first(), "border-bottom-width")).toBe("0px")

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

// W0-04: a one-line badge reads --text-xs-leading and stays 24px tall, React and static, in every
// quadrant (its min-h-6 holds it).
test("a one-line badge stays 24px tall on --text-xs-leading, React and static", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const bench = await openWorkbench(page, "component=badge&quadrants=1")
  for (const quadrant of QUADRANTS) {
    const heights = await bench
      .locator(`[data-quadrant="${quadrant}"] td[data-wb-cell]:not([data-wb-na]) :is([data-slot="badge"], .ud-badge)`)
      .evaluateAll((els) => els.map((el) => ({ height: (el as HTMLElement).getBoundingClientRect().height, leading: getComputedStyle(el).lineHeight })))
    expect(heights.length, quadrant).toBeGreaterThan(20)
    for (const { height, leading } of heights) {
      expect(height, quadrant).toBe(24)
      expect(leading, quadrant).toBe("16px")
    }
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
      return { focusVisible: el.matches(":focus-visible"), boxShadow: s.boxShadow, outline: `${s.outlineStyle} ${s.outlineWidth}` }
    })
    await page.mouse.up()
    expect(ring.focusVisible, `${browserName}: ${kind} ${selector} matches :focus-visible on pointer down`).toBe(true)
    if (kind === "react") expect(ring.boxShadow, `${selector}: the inset ring`).toMatch(/0px 0px 0px 2px inset/)
    else expect(ring.outline, "ud-input: the inset ring").toBe("solid 2px")
  }
})
