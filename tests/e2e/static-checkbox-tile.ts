import { expect, test, type BrowserName, type Locator, type Page } from "@playwright/test"
import { openCatalog } from "./static-batch2"

// ud-checkbox-tile (wave 2 open issue 10): the static twin of a large check tile, a label around a
// native ud-checkbox, in examples/static-catalog.html, under "Avant de demander la soumission". Chromium
// runs these from static-checkbox-tile.spec.ts, Firefox and WebKit from -firefox and -webkit.spec.ts.
// Its contrast in every profile and theme, ticked and not, is static-catalog.spec.ts's axe run.

/** A role's colour as the page resolves it on the tile's own ground, read off a probe. */
const roleColour = (page: Page, role: string, property: "color" | "background-color" = "color") =>
  page.evaluate(
    ([value, prop]) => {
      const span = document.createElement("span")
      span.style.setProperty(prop, `var(${value})`)
      document.querySelector(".ud-checkbox-tile")!.parentElement!.appendChild(span)
      const colour = getComputedStyle(span).getPropertyValue(prop)
      span.remove()
      return colour
    },
    [role, property] as const,
  )

const paint = (tile: Locator) =>
  tile.evaluate((node) => {
    const style = getComputedStyle(node)
    return { border: style.borderTopColor, background: style.backgroundColor, ring: style.outlineStyle, ringWidth: style.outlineWidth, ringColour: style.outlineColor }
  })

export function defineStaticCheckboxTile(engine: BrowserName) {
  test.describe(`ud-checkbox-tile in the catalog, ${engine}`, () => {
    for (const [design, theme] of [["presentation", "light"], ["operations", "dark"]] as const) {
      test(`a press anywhere on the tile ticks it, Space ticks it, the ring is the tile's, ticked is the selected roles: ${design} ${theme}`, async ({ page }) => {
        await openCatalog(page, design, theme, 1280)
        const tiles = page.getByRole("group", { name: "Avant de demander la soumission" }).locator(".ud-checkbox-tile")
        await expect(tiles).toHaveCount(3)
        const tile = tiles.filter({ hasText: "Tailles inscrites" })
        const box = page.getByRole("checkbox", { name: /^Tailles inscrites/ })
        await expect(box).not.toBeChecked()
        await expect(page.getByRole("checkbox", { name: /^Logo envoyé/ })).toBeChecked()

        // The keyboard first, before any pointer: the ring goes round the tile, never round the box.
        await box.focus()
        await expect(box).toBeFocused()
        expect(await box.evaluate((node) => node.matches(":focus-visible")), "focus by script with no pointer yet shows the ring").toBe(true)
        const ringed = await paint(tile)
        expect(ringed).toMatchObject({ ring: "solid", ringWidth: "2px", ringColour: await roleColour(page, "--interactive-focus") })
        // No ring at all, not a transparent one: forced colours paint a transparent outline
        // (forced-colours.ts holds the tile there).
        expect(await box.evaluate((node) => getComputedStyle(node).outlineStyle), "no second ring round the box").toBe("none")
        await page.keyboard.press("Space")
        await expect(box).toBeChecked()
        await page.keyboard.press("Space")
        await expect(box).not.toBeChecked()
        await box.blur()

        const rest = await paint(tile)
        expect(rest.border, "the control boundary").toBe(await roleColour(page, "--border-strong"))
        // A press on the tile's words, far from the box, ticks it: the whole tile is the target.
        await tile.locator(".ud-checkbox-tile-detail").click({ position: { x: 4, y: 4 } })
        await expect(box).toBeChecked()
        await page.mouse.move(0, 0)
        await expect
          .poll(async () => paint(tile))
          .toMatchObject({ border: await roleColour(page, "--interactive-selected-border"), background: await roleColour(page, "--interactive-selected", "background-color") })
        const ticked = await paint(tile)
        expect(ticked.background, "never the accent fill").not.toBe(await roleColour(page, "--primary", "background-color"))
        // The box shows its check: the state is never the colour alone.
        const mark = await box.evaluate((node) => {
          const after = getComputedStyle(node, "::after")
          return after.maskImage || after.webkitMaskImage
        })
        expect(mark, "lucide's check").toContain("M20 6 9 17l-5-5")
        // Held while ticked, the tile takes the press step over its selected fill, as a chosen
        // ud-choice does; letting go unticks it.
        await tile.locator(".ud-checkbox-tile-label").hover()
        await page.mouse.down()
        await expect
          .poll(async () => (await paint(tile)).background, { message: "a held ticked tile takes the pressed fill" })
          .toBe(await roleColour(page, "--interactive-pressed", "background-color"))
        await page.mouse.up()
        await expect(box).not.toBeChecked()
      })
    }

    test("at 375 the tiles stack one under the other, each a touch target plus room, its words whole", async ({ page }) => {
      await openCatalog(page, "operations", "light", 375)
      const tiles = page.locator(".ud-checkbox-tile")
      const boxes = await tiles.evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON() as DOMRect))
      const target = await page.evaluate(() => {
        const span = document.createElement("span")
        span.style.blockSize = "calc(var(--touch-target-min) + 2 * var(--space-3))"
        document.body.appendChild(span)
        const value = parseFloat(getComputedStyle(span).blockSize)
        span.remove()
        return value
      })
      expect(target).toBeGreaterThanOrEqual(68)
      boxes.forEach((box, index) => {
        expect(box.height, `tile ${index + 1}`).toBeGreaterThanOrEqual(target - 0.5)
        expect(box.right, `tile ${index + 1} inside the screen`).toBeLessThanOrEqual(375)
        if (index > 0) {
          expect(box.left, `tile ${index + 1} under tile ${index}`).toBeCloseTo(boxes[0].left, 0)
          expect(box.top).toBeGreaterThan(boxes[index - 1].bottom)
        }
      })
      const cut = await tiles.locator(".ud-checkbox-tile-label, .ud-checkbox-tile-detail").evaluateAll((nodes) => nodes.filter((node) => node.scrollWidth > node.clientWidth + 1).map((node) => node.textContent))
      expect(cut, "no word cut or hidden").toEqual([])
      // The box keeps its own touch area inside the tile.
      const check = await tiles.first().locator(".ud-checkbox").boundingBox()
      expect(check!.width).toBeGreaterThanOrEqual(44)
    })
  })
}
