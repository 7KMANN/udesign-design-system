import { expect, test, type Page } from "@playwright/test"
import { openCatalog } from "./static-batch2"

// v5.1.0 slice F (Δ-282 to Δ-284): the static twins in a real browser, as a product copies them:
// examples/static-catalog.html with dist/tokens.css and dist/ud-static.js. The filter row's keys,
// its look beside the ghost button, and its wrap at 375. The markup, the events and the Python twin
// are tests/static-build.test.mjs.

/** A computed style of an element, and of a ghost ud-btn made beside it for the comparison. */
async function besideGhost(page: Page, selector: string) {
  return page.evaluate((target) => {
    const element = document.querySelector(target) as HTMLElement
    const ghost = document.createElement("button")
    ghost.className = "ud-btn ud-btn-ghost"
    ghost.type = "button"
    ghost.textContent = "+ Filtre"
    element.parentElement!.after(ghost)
    const read = (node: Element) => {
      const style = getComputedStyle(node)
      return { height: style.height, radius: style.borderTopLeftRadius, background: style.backgroundColor, color: style.color, weight: style.fontWeight, size: style.fontSize, cursor: style.cursor }
    }
    const probe = document.createElement("span")
    probe.style.paddingLeft = "var(--control-padding-x-compact, 0.75rem)"
    document.body.appendChild(probe)
    const compact = getComputedStyle(probe).paddingLeft
    probe.remove()
    const result = { select: read(element), ghost: read(ghost), padding: getComputedStyle(element).paddingLeft, compact }
    ghost.remove()
    return result
  }, selector)
}

const ADD = "#filtres-commandes .ud-filter-add select"

test.describe("the static filter row (static-filter-bar, Δ-282)", () => {
  test("the static filter row wraps at 375 and its add select looks like the ghost button (Δ-282)", async ({ page }) => {
    for (const [design, theme] of [["presentation", "light"], ["operations", "dark"]] as const) {
      for (const width of [1280, 375]) {
        await openCatalog(page, design, theme, width)
        const look = await besideGhost(page, ADD)
        const where = `${design} ${theme} at ${width}`
        // The ghost button's look: its height, corners, ink, weight and pointer, and no fill at rest.
        expect(look.select.height, where).toBe(look.ghost.height)
        expect(look.select.radius, where).toBe(look.ghost.radius)
        expect(look.select.color, where).toBe(look.ghost.color)
        expect(look.select.weight, where).toBe(look.ghost.weight)
        expect(look.select.cursor, where).toBe("pointer")
        expect(look.select.background, where).toBe("rgba(0, 0, 0, 0)")
        expect(look.padding, `${where}: Button compact's padding`).toBe(look.compact)
        expect(parseFloat(look.select.height), `${where}: a touch target`).toBeGreaterThanOrEqual(width < 768 ? 44 : 32)
        if (width >= 768) expect(look.select.size, where).toBe(look.ghost.size)
        else expect(look.select.size, `${where}: 16px on a phone, so it does not zoom`).toBe("16px")

        // The hover step is the ghost button's.
        await page.locator(ADD).hover()
        const hovered = await page.locator(ADD).evaluate((select) => getComputedStyle(select).backgroundColor)
        const ghostHover = await page.evaluate(() => {
          const probe = document.createElement("span")
          probe.style.backgroundColor = "var(--interactive-hover)"
          document.body.appendChild(probe)
          const colour = getComputedStyle(probe).backgroundColor
          probe.remove()
          return colour
        })
        await expect.poll(() => page.locator(ADD).evaluate((select) => getComputedStyle(select).backgroundColor), where).toBe(ghostHover)
        expect(hovered).not.toBe("")

        // The row wraps inside the page: nothing past its edge, and at 375 its parts take several lines.
        const row = await page.locator("#filtres-commandes").evaluate((bar) => {
          const box = bar.getBoundingClientRect()
          const parts = [...bar.children].map((child) => child.getBoundingClientRect())
          return { overflow: bar.scrollWidth - bar.clientWidth, past: parts.filter((part) => part.right > box.right + 0.5).length, lines: new Set(parts.map((part) => Math.round(part.top))).size }
        })
        expect(row.overflow, where).toBeLessThanOrEqual(0)
        expect(row.past, where).toBe(0)
        if (width === 375) expect(row.lines, `${where}: it wraps`).toBeGreaterThan(1)
      }
    }
  })

  test("+ Filtre adds nothing on the arrow keys of the closed select, adds on Enter or a choice, and a removed chip gives its field back (Δ-282)", async ({ page }) => {
    await openCatalog(page, "operations", "light", 1280)
    const row = page.locator("#filtres-commandes")
    const chips = row.locator(".ud-filter-chip")
    const add = page.locator(ADD)
    await expect(chips).toHaveCount(2)
    await expect(page.locator("#filtres-commandes-compte")).toHaveText("2 filtres appliqués")

    // Reached by Tab from the last chip's remove, then the arrows on the closed select.
    await row.locator('.ud-filter-chip[data-field="paiement"] .ud-filter-chip-remove').focus()
    await page.keyboard.press("Tab")
    await expect(add).toBeFocused()
    await page.keyboard.press("ArrowDown")
    await expect(add).toHaveValue("methode")
    await page.keyboard.press("ArrowDown")
    await expect(add).toHaveValue("responsable")
    await expect(chips, "no chip from an arrow").toHaveCount(2)
    await page.keyboard.press("Enter")
    await expect(chips).toHaveCount(3)
    await expect(row.locator('.ud-filter-chip[data-field="responsable"] .ud-filter-chip-value')).toBeFocused()
    await expect(add).toHaveValue("")
    await expect(page.locator("#filtres-commandes-compte")).toHaveText("3 filtres appliqués")

    // Arrows, then leaving: "+ Filtre" again, nothing added.
    await add.focus()
    await page.keyboard.press("ArrowDown")
    await expect(add).toHaveValue("methode")
    await page.keyboard.press("Shift+Tab")
    await expect(add).toHaveValue("")
    await expect(chips).toHaveCount(3)

    // A choice in the list (a pointer): added at once.
    await add.selectOption("methode")
    await expect(chips).toHaveCount(4)
    await expect(row.locator('.ud-filter-chip[data-field="methode"]')).toBeVisible()
    await expect(row.locator(".ud-filter-add")).toBeHidden()

    // The remove: the chip goes, its field comes back to "+ Filtre", which takes the focus.
    await row.locator('.ud-filter-chip[data-field="statut"] .ud-filter-chip-remove').click()
    await expect(chips).toHaveCount(3)
    await expect(add).toBeFocused()
    await expect(add.locator("option")).toHaveText(["+ Filtre", "Statut"])
    await expect(page.locator("#filtres-commandes-compte")).toHaveText("3 filtres appliqués")
  })
})
