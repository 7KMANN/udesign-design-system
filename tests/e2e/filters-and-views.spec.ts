import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

// Wave 3 slice 3 (W3-16 to W3-23): the filter bar on the job queue and the production table, the view
// state in the address, Search, underline tabs on the record and link tabs. D-90 (proposed): chips that
// exist only while set, the state in the address; Kaleb, labels: "E. Show less (Recommended)", the
// method is a filter. Δ-152: under 768px the filters are a bottom Drawer. D-92: underline tabs and link
// tabs. The unit rules are tests/components/view-state.test.ts, filter-bar.test.tsx and
// search-and-tabs.test.tsx.

async function openPage(page: Page, name: string, width: "desktop" | "mobile", extra = "", theme: "light" | "dark" = "light") {
  await page.setViewportSize(width === "desktop" ? { width: 1440, height: 1000 } : { width: 375, height: 812 })
  await page.goto(`/?embed=1&page=${name}&design=operations&theme=${theme}&viewport=${width}&tokens=current${extra}`)
  await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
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

const QUEUE_ROW = '#queue-list [data-slot="list-row"]'
// The queue's top is AppShellHeader since wave 4 (W4-29): the same one row from 768px.
// The queue's top is AppShellHeader since wave 4 (W4-29); the production table keeps AppShellToolbar.
const toolbar = (page: Page) => page.locator(':is([data-slot="app-shell-header"], [data-slot="app-shell-toolbar"])')
const viewBar = (page: Page) => page.getByRole("group", { name: "Filters" })
const chip = (page: Page, field: string) => page.getByRole("group", { name: `${field} filter` })
const popup = (page: Page) => page.locator('[data-slot="picker-content"]')
const search = (page: Page) => new URL(page.url()).search
const resolved = (locator: Locator, name: string) =>
  locator.evaluate((element, variable) => {
    const probe = document.createElement("i")
    probe.style.color = `var(${variable})`
    element.append(probe)
    const value = getComputedStyle(probe).color
    probe.remove()
    return value
  }, name)

/** "+ Filter", a field, then its values: the Picker opens without another press. */
async function addFilter(page: Page, from: Locator, field: string, values: string[]) {
  await from.getByRole("button", { name: "Filter", exact: true }).click()
  await page.getByRole("menu", { name: "Filter by" }).getByRole("menuitem", { name: field }).click()
  await expect(popup(page)).toBeVisible()
  for (const value of values) await popup(page).getByRole("option", { name: value }).click()
  await page.keyboard.press("Escape")
  await expect(popup(page)).toHaveCount(0)
}

test.describe("the job queue's filters, desktop (W3-20)", () => {
  test("no bar until a filter is set; a chip from + Filter; the operator; the address round trip; reload keeps it", async ({ page }) => {
    await openPage(page, "ops-queue", "desktop")
    await expect(viewBar(page)).toHaveCount(0)
    const rows = page.locator(QUEUE_ROW)
    await expect(rows).toHaveCount(14)
    // The toolbar is a group of peers: "+ Filter" is ghost, and F opens it.
    await page.keyboard.press("f")
    await expect(page.getByRole("menu", { name: "Filter by" })).toBeVisible()
    await page.keyboard.press("Escape")

    await addFilter(page, toolbar(page), "Status", ["In production", "Ready for pickup"])
    await expect(chip(page, "Status")).toBeVisible()
    await expect(chip(page, "Status").getByRole("combobox")).toHaveAttribute("aria-label", "Status: 2 statuses")
    expect(search(page)).toMatch(/status=(in-production,ready|ready,in-production)(&|$)/)
    // The showcase's own params stay beside the list's.
    expect(search(page)).toContain("page=ops-queue")
    const filtered = await rows.count()
    expect(filtered).toBeLessThan(14)
    // The count is said politely.
    await expect(page.locator('[data-slot="filter-count"]')).toHaveText(`${filtered} ${filtered === 1 ? "job" : "jobs"}`)
    // The toolbar's "+ Filter" left; the bar has its own, for the field not yet set.
    await expect(toolbar(page).getByRole("button", { name: "Filter", exact: true })).toHaveCount(0)

    await chip(page, "Status").getByRole("button", { name: /operator/ }).click()
    await page.getByRole("menuitemradio", { name: "is not" }).click()
    await expect(chip(page, "Status").getByRole("button", { name: /operator/ })).toHaveText("is not")
    expect(search(page)).toMatch(/status=!(in-production,ready|ready,in-production)(&|$)/)
    await expect.poll(() => rows.count()).toBe(14 - filtered)

    await addFilter(page, viewBar(page), "Method", ["DTF"])
    expect(search(page)).toContain("method=DTF")
    const both = await rows.count()

    await page.reload()
    await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
    await expect(chip(page, "Status").getByRole("button", { name: /operator/ })).toHaveText("is not")
    await expect(chip(page, "Method").getByRole("combobox")).toHaveAttribute("aria-label", "Method: DTF")
    await expect(rows).toHaveCount(both)

    // Clear: every chip and the bar go, the address loses them, the focus goes to "+ Filter".
    await viewBar(page).getByRole("button", { name: "Clear" }).click()
    await expect(viewBar(page)).toHaveCount(0)
    expect(search(page)).not.toMatch(/status=|method=/)
    await expect(toolbar(page).getByRole("button", { name: "Filter", exact: true })).toBeFocused()
    await expect(rows).toHaveCount(14)
  })

  test("a filter replaces the history entry, and an address popped by Back or Forward is read again", async ({ page }) => {
    await openPage(page, "ops-queue", "desktop")
    await openPage(page, "ops-queue", "desktop", "&method=Patch")
    await expect(chip(page, "Method")).toBeVisible()
    const length = await page.evaluate(() => history.length)
    await addFilter(page, viewBar(page), "Status", ["Draft quote"])
    expect(await page.evaluate(() => history.length)).toBe(length)
    // An address the page did not write (a link, Forward): the chips follow it.
    await page.evaluate(() => {
      history.pushState(null, "", `${location.pathname}${location.search.replace(/method=[^&]*/, "method=DTF")}`)
      history.back()
    })
    await expect(chip(page, "Method").getByRole("combobox")).toHaveAttribute("aria-label", "Method: Patch")
    await page.evaluate(() => history.forward())
    await expect(chip(page, "Method").getByRole("combobox")).toHaveAttribute("aria-label", "Method: DTF")
    // The search is in the address too, and Escape empties it.
    const field = page.getByRole("searchbox", { name: "Search jobs" })
    await field.fill("caps")
    await expect.poll(() => search(page)).toContain("q=caps")
    await field.press("Escape")
    await expect(field).toHaveValue("")
    expect(search(page)).not.toContain("q=")
  })

  test("a chip is 32 high on a mouse, its parts a 1px gap apart on --secondary, never the accent", async ({ page }) => {
    await openPage(page, "ops-queue", "desktop", "&status=ready")
    const parts = chip(page, "Status").locator(":scope > :not([hidden]):not(input)")
    await expect(parts).toHaveCount(4)
    const boxes = await parts.evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect()).map((r) => ({ x: r.x, w: r.width, h: r.height })))
    for (const box of boxes) expect(box.h).toBe(32)
    for (let i = 1; i < boxes.length; i++) expect(Math.round((boxes[i].x - (boxes[i - 1].x + boxes[i - 1].w)) * 10) / 10).toBe(1)
    const secondary = await resolved(chip(page, "Status"), "--secondary")
    for (const fill of await parts.evaluateAll((elements) => elements.map((element) => getComputedStyle(element).backgroundColor))) expect(fill).toBe(secondary)
    const primary = await resolved(chip(page, "Status"), "--primary")
    expect(secondary).not.toBe(primary)
    const bar = await viewBar(page).boundingBox()
    expect(bar!.height).toBe(44)
  })

  test("the production table filters by Status and Method chips too, and keeps them in the address", async ({ page }) => {
    await openPage(page, "ops-table", "desktop")
    const rows = page.locator("tr[data-job]")
    const all = await rows.count()
    await addFilter(page, toolbar(page), "Method", ["Embroidery"])
    expect(search(page)).toContain("method=Embroidery")
    await expect.poll(() => rows.count()).toBeLessThan(all)
    for (const text of await rows.locator("td").filter({ hasText: /^(Embroidery|DTF|Patches)$/ }).allInnerTexts()) expect(text).toBe("Embroidery")
    await page.reload()
    await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
    await expect(chip(page, "Method")).toBeVisible()
  })

  for (const theme of ["light", "dark"] as const) {
    test(`${theme}: the queue with two chips and an open value Picker adds no axe violation`, async ({ page }) => {
      await openPage(page, "ops-queue", "desktop", "&status=ready,draft&method=!DTF", theme)
      const result = await new AxeBuilder({ page }).include('[data-slot="filter-bar"]').analyze()
      expect(result.violations.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([])
      await chip(page, "Status").getByRole("combobox").click()
      await expect(popup(page)).toBeVisible()
      const open = await new AxeBuilder({ page }).include('[data-slot="picker-content"]').analyze()
      expect(open.violations.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([])
    })
  }
})

test.describe("the job queue's filters at 375 (Δ-152)", () => {
  test("Filters (n) opens a bottom drawer: a row per filter, + Add filter, Clear and Done; 44px targets; the address", async ({ page }) => {
    await openPage(page, "ops-queue", "mobile")
    await expect(toolbar(page).getByRole("button", { name: "Filter", exact: true })).toBeHidden()
    const trigger = toolbar(page).getByRole("button", { name: "Filters" })
    await trigger.click()
    const drawer = page.getByRole("dialog", { name: "Filters" })
    await expect(drawer).toBeVisible()
    await drawer.getByRole("button", { name: "Add filter" }).click()
    await page.getByRole("menu", { name: "Filter by" }).getByRole("menuitem", { name: "Method" }).click()
    await expect(popup(page)).toBeVisible()
    await popup(page).getByRole("option", { name: "Patch" }).click()
    // The first Escape closes the Picker, the drawer stays.
    await page.keyboard.press("Escape")
    await expect(popup(page)).toHaveCount(0)
    await expect(drawer).toBeVisible()
    const row = drawer.getByRole("group", { name: "Method" })
    await expect(row.getByRole("combobox", { name: "Method filter operator" })).toHaveValue("is")
    expect(search(page)).toContain("method=Patch")
    const small = await drawer.locator("button, select, [role=combobox]").evaluateAll((elements) =>
      elements.filter((element) => (element as HTMLElement).offsetHeight > 0 && ((element as HTMLElement).offsetHeight < 44 || (element as HTMLElement).offsetWidth < 44)).map((element) => element.textContent),
    )
    expect(small).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    await drawer.getByRole("button", { name: "Done" }).click()
    await expect(drawer).toHaveCount(0)
    await expect(toolbar(page).getByRole("button", { name: "Filters (1)" })).toBeVisible()
    // No bar under 768px: the chips live in the drawer.
    await expect(viewBar(page)).toBeHidden()
    expect(await page.locator(QUEUE_ROW).count()).toBeLessThan(14)
  })
})

// Δ-180 (the wave 3 skeptic's finding 7): the phone list's page is pg in the address (W3-20).
test.describe("the production table's phone page in the address (W3-20)", () => {
  test.use({ hasTouch: true, isMobile: true })

  test("Next writes pg=2; a reload and Back from a record keep page 2; another view starts at page 1", async ({ page }) => {
    await openPage(page, "ops-table", "mobile")
    const nav = page.getByRole("navigation", { name: "Pagination" })
    const line = nav.locator(".ud-pagination-page")
    await expect(line).toHaveText("Page 1 of 2", { timeout: 30_000 })
    expect(search(page)).not.toContain("pg=")
    await nav.getByRole("button", { name: "Next" }).tap()
    await expect(line).toHaveText("Page 2 of 2")
    await expect.poll(() => search(page)).toContain("pg=2")
    await page.reload()
    await expect(line).toHaveText("Page 2 of 2", { timeout: 30_000 })
    // A record's own address carries no list page; Back comes to page 2.
    await page.getByRole("list", { name: "Production jobs" }).locator('[data-slot="list-row-title"]').first().tap()
    await expect.poll(() => search(page)).toContain("page=ops-record")
    expect(search(page)).not.toContain("pg=")
    await page.goBack()
    await expect(line).toHaveText("Page 2 of 2", { timeout: 30_000 })
    expect(search(page)).toContain("pg=2")
    // Another view starts again at page 1, and coming back to All does not bring page 2 back.
    await page.locator('[data-slot="view-tab"][data-view="overdue"]').tap()
    await expect.poll(() => search(page)).toContain("view=overdue")
    expect(search(page)).not.toContain("pg=")
    await page.locator('[data-slot="view-tab"][data-view="all"]').tap()
    await expect(line).toHaveText("Page 1 of 2")
    expect(search(page)).not.toContain("pg=")
  })
})

test.describe("underline tabs on the record (W3-21, W3-23)", () => {
  test("a 44 bar with a hairline; the current tab at 600 on a 2px bar; no width moves on select; Left and Right", async ({ page }) => {
    await openPage(page, "ops-record", "desktop")
    const list = page.getByRole("tablist", { name: "Record sections" })
    await expect(list).toHaveClass(/ud-link-tabs/)
    expect((await list.boundingBox())!.height).toBe(44)
    const tabs = list.getByRole("tab")
    const widths = () => tabs.evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().width))
    const before = await widths()
    const current = tabs.first()
    const look = (tab: Locator) => tab.evaluate((element) => ({ weight: getComputedStyle(element).fontWeight, image: getComputedStyle(element).backgroundImage, size: getComputedStyle(element).backgroundSize, color: getComputedStyle(element).color }))
    const on = await look(current)
    expect(on.weight).toBe("600")
    expect(on.size).toContain("2px")
    expect(on.image).toContain(await resolved(list, "--interactive-selected-border"))
    expect(on.image).not.toContain(await resolved(list, "--primary"))
    expect((await look(tabs.nth(1))).weight).toBe("500")
    await tabs.nth(1).click()
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true")
    expect(await widths()).toEqual(before)
    await page.keyboard.press("ArrowRight")
    await expect(tabs.nth(2)).toBeFocused()
    await expect(tabs.nth(2)).toHaveAttribute("aria-selected", "true")
    expect(await widths()).toEqual(before)
    await page.keyboard.press("ArrowLeft")
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true")
    // On a mouse in operations the tone box is 32 high inside the 44 bar.
    await tabs.nth(0).hover()
    const box = await tabs.nth(0).evaluate((element) => parseFloat(getComputedStyle(element, "::before").height))
    expect(box).toBe(32)
  })
})

test.describe("the workbench pages of slice 3", () => {
  for (const name of ["filter-chip", "filter-bar", "search", "link-tabs", "tabs"]) {
    test(`${name}: axe finds nothing in any quadrant`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 })
      test.setTimeout(180_000)
      await openWorkbench(page, `component=${name}&quadrants=1`)
      await settle(page)
      // One quadrant at a time, as tests/e2e/workbench-controls.spec.ts does: the four quadrants repeat
      // the same block regions by design, and each cell's landmark is named for its own cell.
      for (const quadrant of ["presentation-light", "presentation-dark", "operations-light", "operations-dark"]) {
        const result = await new AxeBuilder({ page }).include(`[data-quadrant="${quadrant}"]`).analyze()
        expect(result.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`), quadrant).toEqual([])
      }
      const chrome = await new AxeBuilder({ page }).include('[data-testid="workbench"]').exclude("[data-quadrant]").analyze()
      expect(chrome.violations.map((violation) => violation.id), "the workbench's own chrome").toEqual([])
    })
  }

  test("at 375 every chip part and link tab is 44 both ways, and nothing scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    for (const name of ["filter-chip", "link-tabs"]) {
      for (const design of ["presentation", "operations"]) {
        const bench = await openWorkbench(page, `component=${name}&viewport=mobile&design=${design}`)
        const targets = bench.locator("td[data-wb-cell]:not([data-wb-na]) :is(.ud-filter-chip-op, .ud-filter-chip-value, .ud-filter-chip-remove, .ud-link-tabs-item)")
        expect(await targets.count()).toBeGreaterThan(0)
        const small = await targets.evaluateAll((elements) => elements.filter((element) => (element as HTMLElement).offsetHeight < 44 || (element as HTMLElement).offsetWidth < 44).length)
        expect(small, `${name} ${design}`).toBe(0)
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${name} ${design}`).toBe(true)
      }
    }
  })

  // Δ-181 (finding 11): a held chip says so on its group, in React and in the static twin.
  test("a disabled chip's group carries aria-disabled, in React and static", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const bench = await openWorkbench(page, "component=filter-chip&design=operations&theme=light")
    for (const kind of ["react", "static"]) {
      const held = bench.locator(`td[data-wb-cell][data-wb-kind="${kind}"][data-state="disabled"] .ud-filter-chip`)
      expect(await held.count(), kind).toBeGreaterThan(0)
      for (const value of await held.evaluateAll((chips) => chips.map((chip) => chip.getAttribute("aria-disabled")))) expect(value, kind).toBe("true")
      const live = bench.locator(`td[data-wb-cell][data-wb-kind="${kind}"][data-state="rest"] .ud-filter-chip`)
      for (const value of await live.evaluateAll((chips) => chips.map((chip) => chip.getAttribute("aria-disabled")))) expect(value, kind).toBeNull()
    }
  })

  test("the React chip and its static twin draw alike in every state", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const bench = await openWorkbench(page, "component=filter-chip&design=operations&theme=light")
    await settle(page)
    for (const state of ["rest", "hover", "pressed", "focus-visible", "disabled"]) {
      for (const part of ["ud-filter-chip-op", "ud-filter-chip-value", "ud-filter-chip-remove"]) {
        const read = (kind: string) =>
          bench
            .locator(`td[data-wb-cell][data-wb-kind="${kind}"][data-value="one value"][data-state="${state}"] .${part}`)
            .evaluate((element) => {
              const style = getComputedStyle(element)
              return { fill: style.backgroundColor, color: style.color, height: style.height, outline: style.outlineStyle }
            })
        expect(await read("react"), `${part} ${state}`).toEqual(await read("static"))
      }
    }
  })

  for (const name of ["filter-chip", "link-tabs"]) {
    test(`the ${name} matrix matches its baseline`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 })
      const bench = await openWorkbench(page, `embed=1&component=${name}&quadrants=1&viewport=desktop`)
      await settle(page)
      // As tests/e2e/workbench-controls.spec.ts takes its matrices: exact colour, a few pixels of slack.
      await expect(bench.locator(".wb-quadrants")).toHaveScreenshot(`${name}-matrix.png`, { animations: "disabled", threshold: 0, maxDiffPixels: 100, timeout: 30_000 })
    })
  }
})
