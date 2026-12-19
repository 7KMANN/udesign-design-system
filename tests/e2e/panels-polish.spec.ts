import { expect, test, type Page } from "@playwright/test"
import { openCatalog } from "./static-batch2"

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

// Q-15: a capped block stops at its height and scrolls inside, React and static alike.
test("a code block with a height limit stops at it and scrolls inside (Q-15)", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto("/?component=code-block&design=operations&theme=light")
  await expect(page.getByTestId("workbench")).toBeVisible({ timeout: 30_000 })
  const boxes = page.locator('[data-example="A height limit"] .ud-code-block > pre')
  await expect(boxes.first()).toBeVisible()
  expect(await boxes.count()).toBeGreaterThanOrEqual(2)
  for (const box of await boxes.all()) {
    const size = await box.evaluate((node) => ({ height: node.getBoundingClientRect().height, scroll: node.scrollHeight, root: parseFloat(getComputedStyle(document.documentElement).fontSize) }))
    expect(size.height).toBeCloseTo(10 * size.root, 0)
    expect(size.scroll).toBeGreaterThan(size.height)
  }
})

// Q-08: the static filter row on a phone, the twin of FilterDrawer, in examples/static-catalog.html.
test("on a phone the static filter row folds into « Filtres (2) » and a bottom sheet with Effacer and Terminé (Q-08)", async ({ page }) => {
  await openCatalog(page, "operations", "light", 375)
  const row = page.locator("#filtres-commandes")
  const trigger = row.locator(".ud-filter-bar-trigger")
  const sheet = page.locator("#filtres-commandes-tiroir")
  // The row is the button alone, 44 high, ghost: no fill at rest.
  await expect(trigger).toHaveText("Filtres (2)")
  await expect(row.locator(".ud-filter-chip").first()).toBeHidden()
  const box = await trigger.boundingBox()
  expect(box!.height).toBeGreaterThanOrEqual(44)
  expect(await trigger.evaluate((node) => getComputedStyle(node).backgroundColor)).toBe("rgba(0, 0, 0, 0)")

  // Opened from the keys: the bottom sheet, its chips on show, the selects at 16px.
  await trigger.focus()
  await page.keyboard.press("Enter")
  await expect(sheet).toBeVisible()
  // The sheet slides up as it opens: its bottom edge reaches the window's once it is in.
  await expect.poll(async () => { const edge = await sheet.boundingBox(); return Math.round(edge!.y + edge!.height) }).toBe(page.viewportSize()!.height)
  await expect(sheet.locator(".ud-filter-chip")).toHaveCount(2)
  for (const select of await sheet.locator("select").all()) expect(await select.evaluate((node) => getComputedStyle(node).fontSize)).toBe("16px")
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)

  // Effacer: no chip, the count says so, the fields are back in + Filtre, which has the focus.
  await sheet.getByRole("button", { name: "Effacer" }).click()
  await expect(sheet.locator(".ud-filter-chip")).toHaveCount(0)
  await expect(page.locator("#filtres-commandes-compte")).toHaveText("0 filtres appliqués")
  await expect(sheet.locator(".ud-filter-add select")).toBeFocused()
  await expect(sheet.getByRole("button", { name: "Effacer" })).toBeDisabled()

  // Terminé: closed, the focus back on the button, which says "Filtres".
  await sheet.getByRole("button", { name: "Terminé" }).click()
  await expect(sheet).toBeHidden()
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveText("Filtres")
})

test("from 768px the static filter row with a phone form is the row as before (Q-08)", async ({ page }) => {
  await openCatalog(page, "operations", "light", 1280)
  const row = page.locator("#filtres-commandes")
  await expect(row.locator(".ud-filter-bar-trigger")).toBeHidden()
  await expect(row.locator(".ud-filter-chip")).toHaveCount(2)
  await expect(row.locator(".ud-filter-chip").first()).toBeVisible()
  await expect(row.locator(".ud-filter-add select")).toBeVisible()
})

// Q-04: ud-divided in examples/static-catalog.html: a line above each person after the first on a
// phone, none from 768px unless data-divided="always".
test("ud-divided separates a phone list that is not ListRows; from 768px only with data-divided=always (Q-04)", async ({ page }) => {
  const lines = () =>
    page.locator("#personnes-inscrites").evaluate((list) => {
      const probe = document.createElement("span")
      probe.style.color = "var(--row-divider)"
      document.body.appendChild(probe)
      const divider = getComputedStyle(probe).color
      probe.remove()
      return [...list.children].map((item) => {
        const style = getComputedStyle(item)
        return style.borderTopStyle === "solid" && style.borderTopWidth === "1px" && style.borderTopColor === divider
      })
    })
  await openCatalog(page, "presentation", "light", 375)
  expect(await lines()).toEqual([false, true, true])
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
  await openCatalog(page, "operations", "dark", 1280)
  expect(await lines()).toEqual([false, false, false])
  await page.locator("#personnes-inscrites").evaluate((list) => list.setAttribute("data-divided", "always"))
  expect(await lines()).toEqual([false, true, true])
})

// Q-13: the list-row page's static row (a machine with its switch, keys="none"): Tab from its title
// reaches its control, and Space on its title presses it.
test("a static row's control has a keyboard route: Tab from the title, and Space on it (Q-13)", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto("/?component=list-row&design=operations&theme=light")
  await expect(page.getByTestId("workbench")).toBeVisible({ timeout: 30_000 })
  const row = page.locator('td[data-wb-kind="react"][data-state="rest"][data-example="Nothing to open"] [data-slot="list-row"]').first()
  await row.scrollIntoViewIfNeeded()
  const title = row.locator('[data-slot="list-row-title"]')
  await title.focus()
  await page.keyboard.press("Tab")
  await expect(row.getByRole("button", { name: "Arrêter" })).toBeFocused()
  await title.focus()
  await page.keyboard.press("Space")
  await expect(row.getByTestId("machine-state")).toHaveText("Arrêtée")
  await expect(title).toBeFocused()
})
