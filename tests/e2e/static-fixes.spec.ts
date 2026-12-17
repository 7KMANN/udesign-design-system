import { expect, test, type Page } from "@playwright/test"

// v5.0.1 (ECH-527): the static layer's fixes, checked as a product copies it, dist/tokens.css on a
// page with no reset of its own. Each page is set in place after /examples.html, so the stylesheet's
// root path resolves (as components.spec.ts does for the description list).

async function staticPage(page: Page, design: "operations" | "presentation", body: string): Promise<void> {
  await page.goto("/examples.html")
  await page.setContent(`<!doctype html><html lang="fr-CA" data-design="${design}"><head><link rel="stylesheet" href="/dist/tokens.css"></head>
    <body class="ud-page-canvas"><main style="padding: 16px">${body}</main></body></html>`, { waitUntil: "load" })
}

// Δ-251 (ud-table-box-sizing): a td pads inside its --row-height, as TableCell does under Tailwind's reset.
test("a static operations table row is --row-height tall, 44 by default (Δ-251)", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await staticPage(page, "operations", `<div class="ud-table-scroll"><table class="ud-table"><tbody><tr><td>UD-2041</td><td class="ud-table-numeric">24</td></tr></tbody></table></div>`)
  const height = await page.locator("td").first().evaluate((cell) => cell.getBoundingClientRect().height)
  expect(height).toBe(44) // 56 before: 44 plus 6 above and below
})
