import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Wave 3 slice 4 (W3-24 to W3-29, D-91 and D-93 proposed): saved views, Display, the ToggleGroup and
// the segmented ChoiceGroup, end to end on the job queue, the production table and their workbench
// pages. The unit rules are in tests/components/saved-views-core.test.ts, saved-views.test.tsx and
// toggle-and-display.test.tsx; the static twins in static-batch2.ts (all three engines).

async function openPage(page: Page, name: "ops-queue" | "ops-table", width: "desktop" | "mobile", extra = "") {
  await page.setViewportSize(width === "desktop" ? { width: 1440, height: 1000 } : { width: 375, height: 812 })
  await page.goto(`/?embed=1&page=${name}&design=operations&theme=light&viewport=${width}&tokens=current${extra}`)
  await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
  await expect(page.getByRole("navigation", { name: "Views" })).toBeVisible({ timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
}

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

const settle = (page: Page) =>
  page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((animation) => animation instanceof CSSTransition)
        .map((animation) => animation.finished.catch(() => undefined)),
    ),
  )

const views = (page: Page) => page.getByRole("navigation", { name: "Views" })
const param = (page: Page, name: string) => new URL(page.url()).searchParams.get(name)
const groupHeadings = (page: Page) => page.locator('#queue-list [data-slot="list-row-group-toggle"]')

test.describe("Saved views on the job queue (W3-26, W3-27, W3-29)", () => {
  test("change a view, see the dot, save it, change again, discard, reload", async ({ page }) => {
    await openPage(page, "ops-queue", "desktop")
    const tabs = views(page)
    await expect(tabs.getByRole("link", { name: "All jobs", exact: true })).toHaveAttribute("aria-current", "page")
    // A seeded personal view; a plain click switches in place and adds a history entry.
    await tabs.getByRole("link", { name: "Embroidery", exact: true }).click()
    await expect(tabs.getByRole("link", { name: "Embroidery", exact: true })).toHaveAttribute("aria-current", "page")
    expect(param(page, "view")).toBe("embroidery")
    await expect(groupHeadings(page).first()).toBeVisible()

    // Display: group by owner. The view is changed: the dot with its hidden words, and Save view.
    await page.getByRole("button", { name: "Display" }).click()
    const display = page.getByRole("dialog", { name: "Display" })
    await display.getByRole("combobox", { name: "Group by" }).selectOption("owner")
    await page.keyboard.press("Escape")
    const changed = tabs.getByRole("link", { name: "Embroidery, unsaved changes" })
    await expect(changed).toBeVisible()
    await expect(changed.locator('[data-slot="view-tab-dirty"]')).toBeVisible()
    expect(param(page, "group")).toBe("owner")
    expect(param(page, "method")).toBe("Embroidery")
    await expect(groupHeadings(page).first()).toContainText(/Maya|Théo|Samuel|Rosalie/)

    // A reload keeps the change: the snapshot is in the address.
    await page.reload()
    await expect(views(page).getByRole("link", { name: "Embroidery, unsaved changes" })).toBeVisible({ timeout: 30_000 })

    await page.getByRole("button", { name: "Save view" }).click()
    await expect(tabs.getByRole("link", { name: "Embroidery", exact: true })).toBeVisible()
    await expect(page.getByRole("button", { name: "Save view" })).toHaveCount(0)
    expect(param(page, "group")).toBeNull()

    // Saved: a reload on the bare view shows it grouped by owner, from this browser's storage.
    await page.reload()
    await expect(views(page).getByRole("link", { name: "Embroidery", exact: true })).toHaveAttribute("aria-current", "page", { timeout: 30_000 })
    await expect(groupHeadings(page).first()).toContainText(/Maya|Théo|Samuel|Rosalie/)

    // Change again, then Discard changes from the view menu.
    await page.getByRole("button", { name: "Display" }).click()
    await page.getByRole("dialog", { name: "Display" }).getByRole("combobox", { name: "Group by" }).selectOption("")
    await page.keyboard.press("Escape")
    await expect(groupHeadings(page)).toHaveCount(0)
    await page.getByRole("button", { name: "View options" }).click()
    await page.getByRole("menuitem", { name: "Discard changes" }).click()
    await expect(views(page).getByRole("link", { name: "Embroidery", exact: true })).toBeVisible()
    await expect(groupHeadings(page).first()).toContainText(/Maya|Théo|Samuel|Rosalie/)
  })

  test("Back returns to the last view; a view's own link opens it in a new page", async ({ page }) => {
    await openPage(page, "ops-queue", "desktop")
    const tabs = views(page)
    await tabs.getByRole("link", { name: "Overdue", exact: true }).click()
    await expect(tabs.getByRole("link", { name: "Overdue", exact: true })).toHaveAttribute("aria-current", "page")
    await expect(page.locator('#queue-list [data-slot="list-row"]')).toHaveCount(2)
    await page.goBack()
    await expect(tabs.getByRole("link", { name: "All jobs", exact: true })).toHaveAttribute("aria-current", "page")
    expect(await tabs.getByRole("link", { name: "Mine", exact: true }).getAttribute("href")).toMatch(/[?&]view=mine(&|$)/)
  })

  test("Shift+V opens Display; Show completed jobs brings the picked-up jobs back", async ({ page }) => {
    await openPage(page, "ops-queue", "desktop")
    const rows = page.locator('#queue-list [data-slot="list-row"]')
    const before = await rows.count()
    await page.keyboard.press("Shift+V")
    const display = page.getByRole("dialog", { name: "Display" })
    await expect(display).toBeVisible()
    await display.getByRole("switch", { name: "Show completed jobs" }).click()
    await expect.poll(() => rows.count()).toBeGreaterThan(before)
    expect(param(page, "opts")).toBe("completed")
    await display.getByRole("button", { name: "Reset" }).click()
    await expect.poll(() => rows.count()).toBe(before)
  })

  test("the view bar holds one line, and axe finds nothing with Display and the view menu open", async ({ page }) => {
    await openPage(page, "ops-queue", "desktop", "&view=embroidery&status=draft")
    const bar = page.locator(".oq-view-bar")
    expect(Math.round((await bar.boundingBox())!.height)).toBeLessThanOrEqual(45)
    // As the other popups' checks: the bar and the popup, which portals outside the page's landmarks.
    await page.getByRole("button", { name: "Display" }).click()
    await expect(page.getByRole("dialog", { name: "Display" })).toBeVisible()
    await settle(page)
    let result = await new AxeBuilder({ page }).include(".oq-view-bar").include('[data-slot="display-options"]').analyze()
    expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([])
    await page.keyboard.press("Escape")
    await page.getByRole("button", { name: "View options" }).click()
    await expect(page.getByRole("menu")).toBeVisible()
    await settle(page)
    result = await new AxeBuilder({ page }).include(".oq-view-bar").include('[data-slot="menu-content"]').analyze()
    expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([])
  })

  test("Delete asks first, then the view goes and All jobs shows", async ({ page }) => {
    await openPage(page, "ops-queue", "desktop", "&view=embroidery")
    await page.getByRole("button", { name: "View options" }).click()
    await page.getByRole("menuitem", { name: "Delete" }).click()
    const confirm = page.getByRole("alertdialog", { name: "Delete the view Embroidery" })
    await expect(confirm).toBeVisible()
    await confirm.getByRole("button", { name: "Delete the view Embroidery" }).click()
    await expect(views(page).getByRole("link", { name: "Embroidery" })).toHaveCount(0)
    await expect(views(page).getByRole("link", { name: "All jobs", exact: true })).toHaveAttribute("aria-current", "page")
  })

  test("at 375 Display is a section of the Filters sheet and the tabs scroll sideways", async ({ page }) => {
    await openPage(page, "ops-queue", "mobile")
    await expect(page.getByRole("button", { name: "Display" })).toBeHidden()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    await page.getByRole("button", { name: /^Filters/ }).click()
    const sheet = page.getByRole("dialog", { name: "Filters" })
    await expect(sheet.getByRole("heading", { name: "Display" })).toBeVisible()
    await sheet.getByRole("combobox", { name: "Sort by" }).selectOption("client")
    expect(param(page, "sort")).toBe("client")
    // The controls take the touch size under 768px.
    const select = await sheet.getByRole("combobox", { name: "Sort by" }).boundingBox()
    expect(Math.round(select!.height)).toBeGreaterThanOrEqual(44)
    await page.keyboard.press("Escape")
    await expect(views(page).getByRole("link", { name: "All jobs, unsaved changes" })).toBeVisible()
    // The tabs scroll inside their own nav (the "More (n)" menu is the cut line); the page never does.
    const nav = views(page)
    expect(await nav.evaluate((el) => getComputedStyle(el).overflowX)).toBe("auto")
    await nav.getByRole("link", { name: "Embroidery", exact: true }).click()
    const last = (await nav.getByRole("link", { name: "Embroidery", exact: true }).boundingBox())!
    expect(last.x + last.width).toBeLessThanOrEqual(375)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  })
})

test.describe("Saved views on the production table (W3-28, W3-29)", () => {
  test("a column hidden from Display leaves the table, stays on reload, and comes back", async ({ page }) => {
    await openPage(page, "ops-table", "desktop")
    const table = page.getByRole("table")
    await expect(table.getByRole("columnheader", { name: "Garment" })).toBeVisible()
    await page.getByRole("button", { name: "Display" }).click()
    const display = page.getByRole("dialog", { name: "Display" })
    const properties = display.getByRole("group", { name: "Visible properties" })
    await expect(properties.getByRole("button", { name: "Garment" })).toHaveAttribute("aria-pressed", "true")
    await properties.getByRole("button", { name: "Garment" }).click()
    await expect(properties.getByRole("button", { name: "Garment" })).toHaveAttribute("aria-pressed", "false")
    await expect(table.getByRole("columnheader", { name: "Garment" })).toHaveCount(0)
    expect(param(page, "cols")).not.toContain("garment")
    // A group row still spans the table: its cells add up to the header's.
    const spans = await page.evaluate(() => {
      const head = document.querySelectorAll("thead th").length
      const group = [...document.querySelectorAll('tr[data-row="group"]')[0].children].reduce((sum, cell) => sum + Number((cell as HTMLTableCellElement).colSpan), 0)
      return { head, group }
    })
    expect(spans.group).toBe(spans.head)
    await page.keyboard.press("Escape")
    await page.reload()
    await expect(page.getByRole("table").getByRole("columnheader", { name: "Client" })).toBeVisible({ timeout: 30_000 })
    await expect(page.getByRole("table").getByRole("columnheader", { name: "Garment" })).toHaveCount(0)
    await page.getByRole("button", { name: "Display" }).click()
    await page.getByRole("dialog", { name: "Display" }).getByRole("button", { name: "Reset" }).click()
    await expect(page.getByRole("table").getByRole("columnheader", { name: "Garment" })).toBeVisible()
    expect(param(page, "cols")).toBeNull()
  })

  test("a sortable header writes the view's sort", async ({ page }) => {
    await openPage(page, "ops-table", "desktop")
    await page.getByRole("table").getByRole("button", { name: "Total" }).click()
    expect(param(page, "sort")).toBe("-total")
    await expect(page.getByRole("table").getByRole("columnheader", { name: "Total" })).toHaveAttribute("aria-sort", "descending")
    await expect(views(page).getByRole("link", { name: "All jobs, unsaved changes" })).toBeVisible()
  })

  test("the DTF view hides the method and station columns; at 375 Display is a sheet", async ({ page }) => {
    await openPage(page, "ops-table", "desktop", "&view=dtf")
    await expect(page.getByRole("table").getByRole("columnheader", { name: "Station" })).toHaveCount(0)
    await expect(page.getByRole("table").getByRole("columnheader", { name: "Method" })).toHaveCount(0)
    await openPage(page, "ops-table", "mobile")
    await page.getByTestId("display-sheet").click()
    const sheet = page.getByRole("dialog", { name: "Display" })
    await expect(sheet.getByRole("combobox", { name: "Group by" })).toBeVisible()
    await sheet.getByRole("combobox", { name: "Group by" }).selectOption("method")
    expect(param(page, "group")).toBe("method")
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  })
})

test.describe("Workbench pages (W3-24, W3-25, W3-27, W3-28)", () => {
  for (const name of ["toggle-group", "saved-views", "display-options"]) {
    test(`axe finds nothing in any quadrant of ${name}`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 1000 })
      await openWorkbench(page, `component=${name}&quadrants=1`)
      await settle(page)
      const found: string[] = []
      for (const quadrant of ["presentation-light", "presentation-dark", "operations-light", "operations-dark"]) {
        const result = await new AxeBuilder({ page }).include(`[data-quadrant="${quadrant}"]`).analyze()
        for (const violation of result.violations) found.push(`${quadrant} ${violation.id} ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`)
      }
      expect(found).toEqual([])
    })
  }

  test("the toggle-group matrix matches its baseline", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const bench = await openWorkbench(page, "embed=1&component=toggle-group&quadrants=1&viewport=desktop")
    await settle(page)
    await expect(bench.locator(".wb-quadrants")).toHaveScreenshot("toggle-group-matrix.png", {
      animations: "disabled",
      threshold: 0,
      maxDiffPixels: 100,
      timeout: 30_000,
    })
  })

  test("a toggle: one Tab stop, the arrows move, Space presses; on shows the check and the selected fill", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 })
    await openWorkbench(page, "component=display-options")
    const group = page.getByRole("group", { name: "Visible properties" }).first()
    const code = group.getByRole("button", { name: "Code" })
    await code.focus()
    await page.keyboard.press("ArrowRight")
    const client = group.getByRole("button", { name: "Client" })
    await expect(client).toBeFocused()
    await page.keyboard.press("Space")
    await expect(client).toHaveAttribute("aria-pressed", "false")
    await expect(client.locator(".ud-toggle-check")).toBeHidden()
    await page.keyboard.press("Space")
    await expect(client).toHaveAttribute("aria-pressed", "true")
    await expect(client.locator(".ud-toggle-check")).toBeVisible()
    const fill = await client.evaluate((el) => getComputedStyle(el).backgroundColor)
    const selected = await client.evaluate((el) => {
      const probe = document.createElement("span")
      probe.style.backgroundColor = "var(--interactive-selected)"
      el.parentElement!.appendChild(probe)
      const colour = getComputedStyle(probe).backgroundColor
      probe.remove()
      return colour
    })
    expect(fill).toBe(selected)
    // Tab leaves the group in one step.
    await page.keyboard.press("Tab")
    expect(await group.evaluate((el) => el.contains(document.activeElement))).toBe(false)
  })

  test("a segment's name is its label alone, and the chosen one keeps the group's width", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 })
    await openWorkbench(page, "component=display-options")
    const layout = page.getByRole("radiogroup").filter({ has: page.getByRole("radio", { name: "Table", exact: true }) }).first()
    await expect(layout.getByRole("radio", { name: "List", exact: true })).toHaveAccessibleName("List")
    const width = (await layout.boundingBox())!.width
    await layout.getByRole("radio", { name: "List", exact: true }).click()
    await expect(layout.getByRole("radio", { name: "List", exact: true })).toHaveAttribute("aria-checked", "true")
    expect(Math.abs((await layout.boundingBox())!.width - width)).toBeLessThan(0.5)
  })
})
