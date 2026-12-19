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
