import { expect, test, type Page } from "@playwright/test"

// v5.2.0 slice 4 (panels, tokens and static, ECH-527) in a real browser: what the unit tests cannot
// measure. The peek's header edge (P-13, Q-10) is in peek.spec.ts, the token values in
// tests/token-contract.test.mjs and tests/contrast.test.mjs.

/** One framed workbench example alone, as its frame draws it. */
async function openFrame(page: Page, component: string, example: string, { design = "operations", theme = "light", width = 1280 } = {}) {
  await page.setViewportSize({ width, height: 900 })
  await page.goto(`/?embed=1&page=system&design=${design}&theme=${theme}&viewport=desktop&tokens=current&component=${component}&wbframe=${encodeURIComponent(`${component}:${example}`)}`)
  // A modal example makes the rest of the page inert, the embed with it: it is attached, not visible.
  await expect(page.locator(".showcase-embed")).toBeAttached({ timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
}

const fontSize = (page: Page, selector: string) => page.locator(selector).first().evaluate((node) => getComputedStyle(node).fontSize)

// P-16: in operations the dialog's own title is --text-h2 (16px) and the refusal's title in it the
// body size (14px), so the dialog's name outranks its error; presentation keeps --text-h3 (20px).
test.describe("a dialog's title outranks its error (P-16)", () => {
  test("operations: the title 16px, the refusal's title 14px", async ({ page }) => {
    await openFrame(page, "confirm-dialog", "Open, refused with its cause")
    const dialog = page.getByRole("alertdialog")
    await expect(dialog).toBeVisible()
    expect(await fontSize(page, '[role="alertdialog"] [data-slot="dialog-title"]')).toBe("16px")
    expect(await fontSize(page, '[role="alertdialog"] [data-slot="alert-title"]')).toBe("14px")
  })

  test("presentation: the title keeps --text-h3, 20px", async ({ page }) => {
    await openFrame(page, "confirm-dialog", "Open, refused with its cause", { design: "presentation" })
    await expect(page.getByRole("alertdialog")).toBeVisible()
    expect(await fontSize(page, '[role="alertdialog"] [data-slot="dialog-title"]')).toBe("20px")
    expect(await fontSize(page, '[role="alertdialog"] [data-slot="alert-title"]')).toBe("16px")
  })
})

// Q-12: a table wider than its region (the example is a phone's width) scrolls in it; its caption
// starts at the region's start, in view, in the React Table and in the static ud-table.
test("a wide table's caption starts in view, React and static (Q-12)", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto("/?component=table&design=operations&theme=light")
  await expect(page.getByTestId("workbench")).toBeVisible({ timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
  const captions = page.locator('[data-example="With a caption"] caption')
  await expect(captions.first()).toBeVisible()
  for (const caption of await captions.all()) {
    const found = await caption.evaluate((node) => {
      const region = node.closest('[role="region"]') as HTMLElement
      const text = document.createRange()
      text.selectNodeContents(node)
      const words = text.getBoundingClientRect()
      const box = region.getBoundingClientRect()
      return { wide: region.scrollWidth > region.clientWidth, left: words.left - box.left, right: box.right - words.left, align: getComputedStyle(node).textAlign }
    })
    expect(found.wide, "the table is wider than its region").toBe(true)
    expect(found.align).toBe("start")
    expect(found.left).toBeGreaterThanOrEqual(0)
    expect(found.left).toBeLessThan(24)
  }
})

