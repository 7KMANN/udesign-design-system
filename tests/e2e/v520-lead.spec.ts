import { expect, test, type Page } from "@playwright/test"
import { goto } from "./navigate"

// v5.2.0, the lead's work where two slices met (ECH-527; the slices' records in
// docs/research/2026-12-components/v5.2.0/): what the browser paints. The classes and the rules are in
// tests/components/v520-lead.test.tsx.

async function openPage(page: Page, name: string, width: 375 | 1280, theme: "light" | "dark" = "light") {
  await page.setViewportSize({ width, height: width < 768 ? 812 : 900 })
  await goto(page, `/?embed=1&page=${name}&design=operations&theme=${theme}&viewport=${width < 768 ? "mobile" : "desktop"}&tokens=current`)
  await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
}

// P-10: the cost page's list on a phone starts at the rows' own 16px (the page added its 16 around it,
// for 32), and the row's "•••" no longer makes the title's line 44 high: 82px rows come back to the
// stacked row's 70, the "•••" still a 44px target.
test.describe("P-10: the cost lines on a phone", () => {
  test.use({ hasTouch: true })

  test("at 375 a line's title starts 16px in, the row is no taller than a stacked row, the ••• a 44px target", async ({ page }) => {
    await openPage(page, "ops-costs", 375)
    const list = page.getByRole("list", { name: "Cost lines for J-2431" })
    const row = list.getByRole("listitem").first()
    await expect(row).toBeVisible({ timeout: 30_000 })
    const look = await row.evaluate((node) => {
      const title = node.querySelector('[data-slot="list-row-title"]')!.getBoundingClientRect()
      const more = node.querySelector<HTMLElement>('[data-slot="list-row-actions"] button')!
      const box = more.getBoundingClientRect()
      const middle = { x: box.left + box.width / 2, y: box.top + box.height / 2 }
      // The press lands on the "•••" 21px from its middle every way: a 44px target.
      const hits = [
        [middle.x, middle.y - 21],
        [middle.x, middle.y + 21],
        [middle.x - 21, middle.y],
        [middle.x + 21, middle.y],
      ].map(([x, y]) => more.contains(document.elementFromPoint(x, y)))
      return { titleLeft: title.left, height: node.getBoundingClientRect().height, box: [box.width, box.height], hits, scrolls: document.documentElement.scrollWidth > window.innerWidth }
    })
    expect(look.titleLeft).toBeCloseTo(16, 0)
    expect(look.height).toBeLessThanOrEqual(70.5)
    expect(look.box).toEqual([32, 32])
    expect(look.hits).toEqual([true, true, true, true])
    expect(look.scrolls).toBe(false)
  })
})
