import { expect, test, type Page } from "@playwright/test"

// Kaleb's answers of 2026-12-12 on wave 1 (round 27): D-11 amended (Δ-106: a product's default
// density, on <html> or on one dense screen, yields to the person's choice) and the label standard
// (D-75, "E. Show less": a row shows title, due or Overdue, the status as its one box, the owner;
// the method is a filter). Each page opens alone (embed=1), as tests/e2e/pages.spec.ts opens it.

async function openPage(page: Page, name: string, theme: string, width: "desktop" | "tablet" | "mobile", extra = "") {
  await page.goto(`/?embed=1&page=${name}&design=operations&theme=${theme}&viewport=${width}&tokens=current${extra}`)
  await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
}

const METHODS = ["Embroidery", "DTF", "Patch"]

/** The queue's rows: ListRows since wave 3 (W3-07, Δ-150), each an li[data-job]. */
const QUEUE_ROW = '#queue-list [data-slot="list-row"]'

/** What each queue row draws: its boxes, its icon looks, its parts in order and its height. */
const queueRows = (page: Page) =>
  page.locator(QUEUE_ROW).evaluateAll((rows) =>
    rows.map((row) => ({
      text: (row as HTMLElement).innerText.replace(/\s+/g, " ").trim(),
      height: (row as HTMLElement).offsetHeight,
      boxes: row.querySelectorAll('[data-slot="badge"]:not([data-variant="icon"])').length,
      boxWords: [...row.querySelectorAll('[data-slot="badge"]:not([data-variant="icon"])')].map((box) => box.textContent?.trim()),
      // The registry DueDate (W4-06) is Badge B on its own <time>, so its slot is due-date.
      icons: [...row.querySelectorAll(':is([data-slot="badge"], [data-slot="due-date"])[data-variant="icon"]')].map((badge) => ({
        word: (badge.querySelector('[aria-hidden="true"]:not([data-slot="badge-icon"])') ?? badge).textContent?.trim(),
        mark: Boolean(badge.querySelector('[data-slot="badge-icon"]')),
      })),
      parts: [...row.querySelectorAll(".ud-list-row-title, .oq-due, .oq-status, .oq-owner")].map((part) =>
        ["ud-list-row-title", "oq-due", "oq-status", "oq-owner"].find((name) => part.classList.contains(name)),
      ),
    })),
  )

for (const theme of ["light", "dark"] as const) {
  test(`job queue, ${theme}, 1280: a row shows four things, one box, Overdue as the icon look (D-75)`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openPage(page, "ops-queue", theme, "desktop")
    const rows = await queueRows(page)
    expect(rows.length).toBe(14)
    for (const row of rows) {
      expect(row.parts, row.text).toEqual(["ud-list-row-title", "oq-due", "oq-status", "oq-owner"])
      expect(row.boxes, `${row.text}: one box, the status`).toBe(1)
      for (const word of row.boxWords) expect(METHODS, `${row.text}: no method in a box`).not.toContain(word)
      // One line where the list is wide: the row is --row-height, 44 (calm by default, D-11 amended).
      expect(row.height, row.text).toBe(44)
    }
    // No code and no client on a row: they are in the peek.
    expect(rows.some((row) => /J-\d{4}/.test(row.text))).toBe(false)
    const late = rows.filter((row) => row.text.includes("Overdue"))
    expect(late.length).toBeGreaterThan(0)
    // The registry DueDate since wave 4 (W4-06, D-99, Δ-195): the row form says "Overdue" alone, the
    // whole date in its title and its hidden words; the peek and the record add the date.
    for (const row of late) expect(row.icons, row.text).toEqual([{ word: "Overdue", mark: true }])
    // A date that is not late is plain text, today's included.
    for (const row of rows.filter((row) => !row.text.includes("Overdue"))) expect(row.icons, row.text).toEqual([])
  })
}

// The ListRow puts the meta before the controls (W3-07, Δ-150), so at 375 the second line reads in
// the desk's order, due, status and owner, where wave 1's row put the status first.
test("job queue at 375: two lines, the title then due, status and owner, still one box", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await openPage(page, "ops-queue", "light", "mobile")
  const rows = await queueRows(page)
  for (const row of rows) {
    expect(row.boxes, row.text).toBe(1)
    expect(row.height, row.text).toBeGreaterThanOrEqual(60)
  }
  const first = page.locator(QUEUE_ROW).first()
  const box = async (selector: string) => (await first.locator(selector).boundingBox())!
  const [title, due, status, owner] = [await box(".ud-list-row-title"), await box(".oq-due"), await box(".oq-status"), await box(".oq-owner")]
  expect(due.y).toBeGreaterThan(title.y + title.height - 1)
  // The status's 44px target reaches 6px into the row's padding (wave 4, W4-34: "using too
  // much vertical"); its line is still the second.
  expect(status.y + status.height / 2).toBeGreaterThan(title.y + title.height)
  expect(status.x).toBeGreaterThan(due.x)
  expect(owner.x).toBeGreaterThan(status.x)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

// Wave 3 (W3-20, Δ-152) made the method a filter chip: "+ Filter", then Method, then its values; the
// Method picker and the filters sheet of wave 2 (W2-17) are gone.
test("job queue: the method filter keeps only jobs that use the method, and the peek still names it", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await openPage(page, "ops-queue", "light", "desktop")
  const toolbar = page.locator('[data-slot="app-shell-header"]')
  await toolbar.getByRole("button", { name: "Filter", exact: true }).click()
  await page.getByRole("menu", { name: "Filter by" }).getByRole("menuitem", { name: "Method" }).click()
  const popup = page.locator('[data-slot="picker-content"]')
  await expect(popup.getByRole("option")).toHaveText(METHODS)
  await popup.getByRole("option", { name: "Patch" }).click()
  await page.keyboard.press("Escape")
  await expect(popup).toHaveCount(0)
  const chip = page.getByRole("group", { name: "Method filter" })
  await expect(chip.getByRole("combobox")).toHaveAttribute("aria-label", "Method: Patch")
  const rows = page.locator(QUEUE_ROW)
  await expect.poll(() => rows.count()).toBeLessThan(14)
  const count = await rows.count()
  expect(count).toBeGreaterThan(0)
  for (let index = 0; index < count; index++) {
    await rows.nth(index).locator('[data-slot="list-row-title"]').click()
    const peek = page.locator('[data-slot="peek"]')
    await expect(peek.locator("dt", { hasText: /^Method$/ }).locator("xpath=following-sibling::dd[1]")).toContainText("Patch")
  }
  await chip.getByRole("button", { name: "Remove Method filter" }).click()
  await expect(rows).toHaveCount(14)
})

test("job queue at 768: the header keeps one row with its title, and a filter is a chip in the view bar", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 })
  await openPage(page, "ops-queue", "light", "tablet")
  // The queue's top is AppShellHeader since wave 4 (W4-29): from 768px the trail names the page and
  // the h1 says the same words to a screen reader.
  const toolbar = page.locator('[data-slot="app-shell-header"]')
  // One row: --toolbar-height (44) inside the panel's 1px rim and its divider.
  const rowHeight = () =>
    toolbar.evaluate((element) => {
      const style = getComputedStyle(element)
      return (element as HTMLElement).offsetHeight - parseFloat(style.borderTopWidth) - parseFloat(style.borderBottomWidth)
    })
  expect(await rowHeight()).toBe(44)
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Job queue")
  const title = toolbar.locator('[data-slot="breadcrumbs"] [aria-current="page"]')
  await expect(title).toHaveText("Job queue")
  expect(await title.evaluate((crumb) => crumb.scrollWidth <= crumb.clientWidth && crumb.clientWidth > 0)).toBe(true)
  // From 768px "+ Filter" is in the toolbar and "Filters (n)" is the phone's (Δ-152).
  await expect(toolbar.getByRole("button", { name: /^Filters/ })).toBeHidden()
  await toolbar.getByRole("button", { name: "Filter", exact: true }).click()
  await page.getByRole("menu", { name: "Filter by" }).getByRole("menuitem", { name: "Method" }).click()
  await page.locator('[data-slot="picker-content"]').getByRole("option", { name: "DTF" }).click()
  await page.keyboard.press("Escape")
  await expect(page.locator('[data-slot="picker-content"]')).toHaveCount(0)
  await expect(page.getByRole("group", { name: "Filters" }).getByRole("group", { name: "Method filter" })).toBeVisible()
  expect(await rowHeight()).toBe(44)
  expect(await page.locator(QUEUE_ROW).count()).toBeLessThan(14)
})

test("project record: payment and methods are plain facts, the status is the one box", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await openPage(page, "ops-record", "light", "desktop")
  const details = page.locator("dl").filter({ hasText: "Payment" }).first()
  await expect(details).toContainText("Methods")
  await expect(details.locator('[data-slot="badge"]')).toHaveCount(0)
})

test("production table: a missed date is the date and the Overdue icon look, never a coloured word alone", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await openPage(page, "ops-table", "light", "desktop")
  await expect(page.getByText("Late", { exact: true })).toHaveCount(0)
  const overdue = page.locator('tbody [data-slot="badge"][data-variant="icon"]')
  expect(await overdue.count()).toBeGreaterThan(0)
  await expect(overdue.first()).toHaveText("Overdue")
  await expect(overdue.first().locator('[data-slot="badge-icon"]')).toHaveCount(1)
})

// Δ-106: the production table opens compact until the person chooses; their choice wins; the job
// queue, with no default of its own, opens calm; touch and below 768px keep 44.
const tableRow = (page: Page) => page.locator('[data-slot="table"] tbody tr[data-job]').first().evaluate((row) => (row as HTMLElement).offsetHeight)
const queueRow = (page: Page) => page.locator(QUEUE_ROW).first().evaluate((row) => (row as HTMLElement).offsetHeight)

test("density: the production table opens compact until the person chooses, and the choice wins (D-11 amended)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  for (const [extra, html, table] of [
    ["", null, 36],
    ["&density=standard", "default", 44],
    ["&density=compact", "compact", 36],
    // The floor density is gone (Kaleb, 2026-12-12: "Yep remove floor"; Δ-142): an old address
    // opens on Product default, so the table keeps its own compact default.
    ["&density=floor", null, 36],
  ] as const) {
    await openPage(page, "ops-table", "light", "desktop", extra)
    expect(await page.evaluate(() => document.documentElement.getAttribute("data-density")), extra || "nothing chosen").toBe(html)
    // The pane, by its slot: since W3-20 the toolbar's search landmark is named "Jobs" too.
    await expect(page.locator('[data-slot="app-shell-pane"][aria-label="Jobs"]')).toHaveAttribute("data-density-default", "compact")
    expect(await tableRow(page), extra || "nothing chosen").toBe(table)
  }
  await openPage(page, "ops-queue", "light", "desktop")
  expect(await queueRow(page), "the queue opens calm").toBe(44)
  await page.setViewportSize({ width: 375, height: 812 })
  await openPage(page, "ops-table", "light", "mobile")
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('[data-slot="app-shell-pane"][aria-label="Jobs"]')!).getPropertyValue("--row-height").trim())).toBe("44px")
})

test("the Appearance example offers Automatique, which keeps the production table compact, and Standard wins", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto("/examples.html?screen=appearance&design=operations")
  await expect(page.getByRole("heading", { name: "Apparence" })).toBeVisible({ timeout: 30_000 })
  const density = () => page.evaluate(() => document.documentElement.getAttribute("data-density"))
  await expect(page.getByRole("radio", { name: /Automatique/ })).toBeChecked()
  await expect(page.getByText(/Automatique met le tableau de production en 36 px et le reste en 44 px\./)).toBeVisible()
  expect(await density()).toBeNull()
  await page.getByRole("radio", { name: /Standard/ }).click()
  await expect.poll(density).toBe("default")
  await page.reload()
  await expect(page.getByRole("radio", { name: /Standard/ })).toBeChecked()
  await expect.poll(density).toBe("default")
  await page.getByRole("radio", { name: /Automatique/ }).click()
  await expect.poll(density).toBeNull()
})
