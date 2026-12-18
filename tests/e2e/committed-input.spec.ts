import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

// v5.1.0 (committed-field, Δ-267, proposed): CommittedInput in the browser, on its workbench page. The
// keys, the figures and the refusal in the DOM: tests/components/committed-input.test.tsx.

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

const example = (page: Page, name: string) => page.locator(`td[data-wb-cell][data-wb-kind="react"][data-example="${name}"]`).first()

type Box = { x: number; y: number; width: number; height: number }
const boxOf = (locator: Locator): Promise<Box> =>
  locator.evaluate((node) => {
    const rect = node.getBoundingClientRect()
    return { x: rect.x, y: rect.y, width: rect.width, height: rect.height }
  })

test.describe("CommittedInput (Δ-267)", () => {
  test("CommittedInput keeps 44px on touch and its spinner moves nothing while it saves (Δ-267)", async ({ browser }) => {
    for (const touch of [true, false]) {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, hasTouch: touch })
      const page = await context.newPage()
      await openWorkbench(page, "component=committed-input&design=operations&theme=light")
      expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(touch)
      const heights = await page
        .locator('td[data-wb-cell][data-wb-kind="react"] [data-slot="committed-input-control"]')
        .evaluateAll((fields) => [...new Set(fields.map((field) => field.getBoundingClientRect().height))])
      if (touch) expect(heights, "every field is 44 on touch").toEqual([44])
      else expect(heights.every((height) => height >= 32), `a field on a mouse is at least 32: ${heights}`).toBe(true)
      await context.close()
    }

    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
    await openWorkbench(page, "component=committed-input&design=operations&theme=light")
    // The saved field and its page, before and while it saves: nothing moves, the Spinner sits inside.
    const where = "Number and money"
    const field = example(page, where).getByRole("textbox", { name: "Prix unitaire" })
    await expect(field).toHaveValue("12,50")
    const part = field.locator('xpath=ancestor::*[@data-slot="committed-input"][1]')
    const note = example(page, where).locator(".wbx-note")
    // Sizes, and places from the part's corner: the page may scroll the field into view as it is typed in.
    const measure = async () => {
      const [whole, control, under] = [await boxOf(part), await boxOf(field), await boxOf(note)]
      const from = (box: Box) => ({ ...box, x: box.x - whole.x, y: box.y - whole.y })
      return { part: { width: whole.width, height: whole.height }, field: from(control), note: from(under) }
    }
    await field.scrollIntoViewIfNeeded()
    const before = await measure()
    const padding = await field.evaluate((node) => getComputedStyle(node).paddingInlineEnd)
    // The example's save ends 400ms after Enter, less than the checks below take on a loaded machine.
    // The page's clock stops before Enter, so the save stays open until the test runs the clock on.
    const start = Date.now()
    await page.clock.install({ time: start })
    await page.clock.pauseAt(start + 60_000)
    await field.fill("14")
    await field.press("Enter")
    await expect(field).toHaveAttribute("aria-busy", "true")
    const spinner = part.locator('[data-slot="spinner"]')
    await expect(spinner).toBeVisible()
    expect(await measure(), "the Spinner moves nothing").toEqual(before)
    expect(await field.evaluate((node) => getComputedStyle(node).paddingInlineEnd), "the Spinner's room was there before it").toBe(padding)
    const spin = await boxOf(spinner)
    const control = await boxOf(field)
    expect(spin.x + spin.width, "the Spinner sits at the field's end, inside it").toBeLessThanOrEqual(control.x + control.width)
    expect(spin.x, "the Spinner sits in the field's end room").toBeGreaterThan(control.x + control.width - parseFloat(padding))
    expect(Math.abs(spin.y + spin.height / 2 - (control.y + control.height / 2)), "the Spinner is centred on the field").toBeLessThanOrEqual(1)
    // It settles once the clock passes the save: the wait goes and the saved figure stays.
    await page.clock.runFor(500)
    await page.clock.resume()
    await expect(field).not.toHaveAttribute("aria-busy", { timeout: 5_000 })
    await expect(spinner).toHaveCount(0)
    await expect(field).toHaveValue("14,00")
    await page.close()
  })

  test("its page: axe in every quadrant, the driven states, and 375 with no sideways scroll (Δ-267)", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const bench = await openWorkbench(page, "component=committed-input&design=operations&theme=light&quadrants=1")
    await expect(bench.getByRole("heading", { level: 1 })).toHaveText("CommittedInput")
    // The driven rows reached their states: the wait, the unreadable figure, the refusal.
    await expect(example(page, "Pending").locator('[data-slot="spinner"]')).toBeVisible()
    await expect(example(page, "Invalid figure").getByRole("textbox")).toHaveAttribute("aria-invalid", "true")
    await expect(example(page, "Invalid figure").locator('[data-slot="committed-input-error"]')).toHaveText("Entrez un nombre.")
    await expect(example(page, "Refused").locator('[data-slot="committed-input-error"]').first()).toHaveText("Verrouillée par Maya.")
    await expect(example(page, "Refused").getByRole("textbox").first()).toHaveValue("12,50")
    await expect(example(page, "In English").locator('[data-slot="committed-input-error"]')).toHaveText("Enter a number.")
    for (const quadrant of ["presentation-light", "presentation-dark", "operations-light", "operations-dark"]) {
      const result = await new AxeBuilder({ page }).include(`[data-quadrant="${quadrant}"]`).exclude("iframe").analyze()
      expect(result.violations.map((violation) => `${violation.id} ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`), quadrant).toEqual([])
    }
    await page.setViewportSize({ width: 375, height: 812 })
    for (const view of ["design=operations&theme=dark", "design=presentation&theme=light"]) {
      await openWorkbench(page, `component=committed-input&${view}`)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow, `committed-input at 375, ${view}`).toBeLessThanOrEqual(0)
    }
  })
})
