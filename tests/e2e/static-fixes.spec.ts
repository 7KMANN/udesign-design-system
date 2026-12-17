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

// Δ-252 (segmented-width, GlobalVision's gap 22): the "Portée" group of examples/static-catalog.html
// copied whole, its id and aria-labelledby dropped. As wide as its segments in a block, a flex row, a
// flex column and a grid, which would each stretch an ordinary block.
const GROUP = `<div class="ud-choice-group" data-slot="choice-group" data-variant="segmented" data-name="portee" style="--choice-intrinsic: 9.25rem"><div class="ud-choice-group-items" role="radiogroup" data-slot="choice-group-items" data-variant="segmented"><button class="ud-choice" type="button" role="radio" data-slot="choice-group-item" value="miennes" aria-checked="true" tabindex="0"><span class="ud-choice-label" data-text="Les miennes">Les miennes</span></button><button class="ud-choice" type="button" role="radio" data-slot="choice-group-item" value="equipe" aria-checked="false" tabindex="-1"><span class="ud-choice-label" data-text="L’équipe">L’équipe</span></button><button class="ud-choice" type="button" role="radio" data-slot="choice-group-item" value="toutes" aria-checked="false" tabindex="-1"><span class="ud-choice-label" data-text="Toutes">Toutes</span></button></div><input type="hidden" name="portee" value="miennes"></div>`

for (const width of [1280, 375])
  for (const parent of ["display:block", "display:flex;gap:8px", "display:flex;flex-direction:column", "display:grid"])
    test(`a segmented group is as wide as its segments in ${parent} at ${width} (Δ-252)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await staticPage(page, "operations", `<div data-testid="parent" style="${parent}"><span>Profit</span>${GROUP}</div>`)
      const parentWidth = await page.getByTestId("parent").evaluate((el) => el.getBoundingClientRect().width)
      const groupWidth = await page.locator(".ud-choice-group").evaluate((el) => el.getBoundingClientRect().width)
      const itemsWidth = await page.locator(".ud-choice-group-items").evaluate((el) => el.scrollWidth)
      expect(groupWidth).toBeLessThan(parentWidth)
      expect(Math.abs(groupWidth - itemsWidth)).toBeLessThanOrEqual(2)
    })
