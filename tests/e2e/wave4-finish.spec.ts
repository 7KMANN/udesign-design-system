import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Wave 4 slice 5 (W4-28 to W4-33; D-103, Δ-210 to Δ-213 proposed): the sidebar rail on the ops pages
// (the toggle, Ctrl+\, the tooltips, the choice kept after a reload, the Tab order, auto at 880px,
// nothing under 768px, the static twin), reduced motion, and axe on wave 4's workbench pages and the
// two ops pages. Firefox and WebKit run the peek, the drawer, the DatePicker and the TimeField in
// wave4-engines-*.spec.ts; forced colours are in forced-colours.ts. The gaps that stay open are named
// test.fixme entries at the end, never hidden. The ops pages are English (the showcase's lang="en").

type Name = "ops-queue" | "ops-record"

async function openOps(page: Page, name: Name, width: number, { theme = "light", design = "operations" }: { theme?: string; design?: string } = {}) {
  await page.setViewportSize({ width, height: width < 768 ? 812 : 900 })
  const viewport = width < 768 ? "mobile" : width < 1024 ? "tablet" : "desktop"
  await page.goto(`/?embed=1&page=${name}&design=${design}&theme=${theme}&viewport=${viewport}&tokens=current`)
  await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
  await expect(page.locator('[data-slot="app-shell-header"]')).toBeVisible({ timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
}

const shell = (page: Page) => page.locator('[data-slot="app-shell"]')
const sidebar = (page: Page) => page.locator("#ops-sidebar")
const toggle = (page: Page) => page.getByRole("button", { name: /^(Collapse|Expand) the menu$/ })
const navItem = (page: Page, label: string) => sidebar(page).getByRole("button", { name: new RegExp(`^${label}(\\s?\\d+)?$`) })
const width = (page: Page, selector: string) => page.locator(selector).first().evaluate((node) => Math.round(node.getBoundingClientRect().width))
const tooltip = (page: Page) => page.getByRole("tooltip")
const focusedName = (page: Page) =>
  page.evaluate(() => (document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent ?? "").replace(/\s+/g, " ").trim())

test.describe("the sidebar rail on the ops pages (W4-28, D-103)", () => {
  test("full by default; the toggle folds it to the 4rem rail, icons alone, and opens it again", async ({ page }) => {
    await openOps(page, "ops-queue", 1440)
    await expect(shell(page)).toHaveAttribute("data-sidebar", "full")
    const full = await width(page, "#ops-sidebar")
    expect(full).toBeGreaterThan(200)
    await expect(toggle(page)).toHaveAccessibleName("Collapse the menu")
    await expect(toggle(page)).toHaveAttribute("aria-expanded", "true")
    await expect(toggle(page)).toHaveAttribute("aria-controls", "ops-sidebar")
    await toggle(page).click()
    await expect(shell(page)).toHaveAttribute("data-sidebar", "rail")
    await expect(toggle(page)).toHaveAccessibleName("Expand the menu")
    await expect(toggle(page)).toHaveAttribute("aria-expanded", "false")
    expect(await width(page, "#ops-sidebar")).toBe(64)
    // Each item is its icon, centred in 48px; its label and count leave the sight but stay its name.
    const queue = navItem(page, "Queue")
    await expect(queue).toHaveAccessibleName(/^Queue\s?14$/)
    expect(Math.round((await queue.boundingBox())!.width)).toBe(48)
    const label = queue.locator('[data-slot="nav-item-label"]')
    expect(await label.evaluate((node) => [Math.round(node.getBoundingClientRect().width), getComputedStyle(node).position])).toEqual([1, "absolute"])
    const icon = (await queue.locator("svg").boundingBox())!
    const box = (await queue.boundingBox())!
    expect(Math.abs(icon.x + icon.width / 2 - (box.x + box.width / 2))).toBeLessThanOrEqual(1)
    // The group headings hide; the groups stay open, all ten items shown (Board and Costs since W5-01).
    await expect(sidebar(page).locator('[data-slot="nav-group-heading"]:visible')).toHaveCount(0)
    await expect(sidebar(page).locator('[data-slot="nav-item"]:visible')).toHaveCount(10)
    // The logo shows its mark: the tile alone.
    expect(await width(page, "#ops-sidebar svg")).toBeLessThanOrEqual(32)
    // The work panel takes the room.
    expect(Math.round((await page.locator('[data-slot="app-shell-header"]').boundingBox())!.x)).toBeLessThan(80)
    await toggle(page).click()
    await expect(shell(page)).toHaveAttribute("data-sidebar", "full")
    expect(await width(page, "#ops-sidebar")).toBe(full)
  })

  test("Ctrl+\\ toggles it, but not while typing in the search", async ({ page }) => {
    await openOps(page, "ops-queue", 1440)
    await page.locator("#queue-list").getByRole("button").first().focus()
    await page.keyboard.press("Control+Backslash")
    await expect(shell(page)).toHaveAttribute("data-sidebar", "rail")
    await page.getByRole("searchbox", { name: "Search jobs" }).focus()
    await page.keyboard.press("Control+Backslash")
    await expect(shell(page)).toHaveAttribute("data-sidebar", "rail")
    await page.keyboard.press("Escape")
    await page.locator('[data-slot="breadcrumbs"] [aria-current="page"]').click()
    await page.keyboard.press("Control+Backslash")
    await expect(shell(page)).toHaveAttribute("data-sidebar", "full")
  })

  test("in the rail each item shows its name and count in a tooltip on its right: on hover, and at once on Tab", async ({ page }) => {
    await openOps(page, "ops-queue", 1440)
    await toggle(page).click()
    const item = navItem(page, "In production")
    await item.hover()
    await expect(tooltip(page)).toBeVisible()
    await expect(tooltip(page)).toHaveText(/^In production\s*3$/)
    const tip = (await page.locator('[data-slot="tooltip-content"]').boundingBox())!
    const box = (await item.boundingBox())!
    expect(tip.x).toBeGreaterThanOrEqual(box.x + box.width)
    // The name is said once: the item does not point at its tooltip.
    await expect(item).not.toHaveAttribute("aria-describedby", /.+/)
    // Radix closes it once the pointer moves outside the way to the tooltip: a real move, in steps.
    await page.mouse.move(700, 600, { steps: 8 })
    await expect(tooltip(page)).toHaveCount(0)
    // The keyboard: from the page's start, Tab runs the ten items in order, each with its tooltip,
    // the hidden headings skipped; then the header, the toggle first.
    // A click sets the browser's Tab starting point where it lands, so the focus goes to the body
    // itself: the next Tab is the page's first stop.
    await page.evaluate(() => {
      const body = document.body
      body.tabIndex = -1
      body.focus()
      body.removeAttribute("tabindex")
    })
    const order: string[] = []
    for (let i = 0; i < 11; i++) {
      await page.keyboard.press("Tab")
      order.push(await focusedName(page))
      if (i === 2) await expect(tooltip(page)).toHaveText(/^In production\s*3$/)
    }
    // Board and Costs open their own pages (W5-01): the board after the queue, the cost tables after the invoices.
    expect(order.map((name) => name.replace(/\s?\d+$/, ""))).toEqual(["Queue", "Board", "In production", "Waiting on client", "Done", "Clients", "Supplies", "Quotes", "Invoices", "Costs", "Expand the menu"])
  })

  test("the choice is kept after a reload and on the record page; a full sidebar draws no tooltip", async ({ page }) => {
    await openOps(page, "ops-queue", 1440)
    await toggle(page).click()
    expect(await page.evaluate(() => localStorage.getItem("ud-sidebar"))).toBe("rail")
    await page.reload()
    await expect(page.locator('[data-slot="app-shell-header"]')).toBeVisible({ timeout: 30_000 })
    await expect(shell(page)).toHaveAttribute("data-sidebar", "rail")
    await openOps(page, "ops-record", 1440)
    await expect(shell(page)).toHaveAttribute("data-sidebar", "rail")
    expect(await width(page, "#ops-sidebar")).toBe(64)
    await toggle(page).click()
    await navItem(page, "Clients").hover()
    await page.waitForTimeout(800)
    await expect(tooltip(page)).toHaveCount(0)
  })

  test("auto folds at 880px or less and opens above it", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("ud-sidebar", "auto"))
    await openOps(page, "ops-queue", 860)
    await expect(shell(page)).toHaveAttribute("data-sidebar", "auto")
    expect(await width(page, "#ops-sidebar")).toBe(64)
    await expect(toggle(page)).toHaveAccessibleName("Expand the menu")
    await page.setViewportSize({ width: 1000, height: 900 })
    await expect.poll(() => width(page, "#ops-sidebar")).toBeGreaterThan(200)
    await expect(toggle(page)).toHaveAccessibleName("Collapse the menu")
  })

  test("under 768px nothing changes: no toggle, and the menu opens the whole nav in its sheet", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("ud-sidebar", "rail"))
    await openOps(page, "ops-queue", 375)
    await expect(toggle(page)).toBeHidden()
    await expect(sidebar(page)).toBeHidden()
    await page.getByRole("button", { name: "Menu" }).click()
    const sheet = page.getByRole("dialog")
    await expect(sheet).toBeVisible()
    const label = sheet.locator('[data-slot="nav-item-label"]').first()
    expect(await label.evaluate((node) => node.getBoundingClientRect().width)).toBeGreaterThan(20)
    await expect(sheet.locator('[data-slot="nav-group-heading"]').first()).toBeVisible()
  })

  test("the page's 1440 layout does not move until someone folds it", async ({ page }) => {
    await openOps(page, "ops-queue", 1440)
    expect(await width(page, "#ops-sidebar")).toBe(await page.evaluate(() => Math.round(parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--sidebar-width")) * 16)))
  })
})

test.describe("the rail's static twin and its workbench rows (W4-28)", () => {
  test("ud-app-shell[data-sidebar=rail]: 4rem, labels hidden, each item's title its tooltip, no script", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto("/?component=app-shell&design=operations&theme=light")
    await expect(page.getByTestId("workbench")).toBeVisible({ timeout: 30_000 })
    const holder = page.locator('iframe[title="ud-app-shell with the rail at 1280px"]')
    await holder.scrollIntoViewIfNeeded()
    const frame = page.frameLocator('iframe[title="ud-app-shell with the rail at 1280px"]')
    await expect(frame.locator(".ud-app-shell-sidebar")).toBeVisible({ timeout: 30_000 })
    expect(await frame.locator(".ud-app-shell-sidebar").evaluate((node) => Math.round(node.getBoundingClientRect().width))).toBe(64)
    const items = frame.locator(".ud-nav-item")
    await expect(items).toHaveCount(5)
    await expect(items.nth(1)).toHaveAttribute("title", "Commandes, 14")
    await expect(items.nth(1)).toHaveAccessibleName(/^Commandes\s?14$/)
    expect(await items.nth(1).locator("span").first().evaluate((node) => Math.round(node.getBoundingClientRect().width))).toBe(1)
    await expect(frame.locator(".ud-nav-group > summary").first()).toBeHidden()
    expect(await frame.locator("script").count()).toBe(0)
  })

  test("the nav-item matrix's rail rows: the item is 48px, the React one names itself in a tooltip", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto("/?component=nav-item&design=operations&theme=light")
    const bench = page.getByTestId("workbench")
    await expect(bench).toBeVisible({ timeout: 30_000 })
    const react = bench.locator('[data-sidebar="rail"] [data-slot="nav-item"]').first()
    await react.scrollIntoViewIfNeeded()
    expect(Math.round((await react.boundingBox())!.width)).toBe(48)
    await react.hover()
    await expect(tooltip(page)).toHaveText(/^Commandes\s*14$/)
    const staticItem = bench.locator('[data-sidebar="rail"] .ud-nav-item').first()
    expect(Math.round((await staticItem.boundingBox())!.width)).toBe(48)
    await expect(staticItem).toHaveAttribute("title", "Commandes, 14")
  })
})

test.describe("reduced motion on the wave 4 parts (W4-32, Δ-213)", () => {
  test("the peek, the DatePicker and the fold move without transitions", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await openOps(page, "ops-queue", 1440)
    const peek = page.locator('[data-slot="peek"]')
    await expect(peek).toBeVisible()
    expect(await peek.evaluate((node) => getComputedStyle(node).transitionDuration.split(",").every((d) => parseFloat(d) === 0))).toBe(true)
    await peek.getByTestId("peek-due").click()
    const popup = page.locator('[data-slot="date-picker-content"]')
    await expect(popup).toBeVisible()
    expect(await popup.evaluate((node) => getComputedStyle(node).transitionDuration.split(",").every((d) => parseFloat(d) === 0))).toBe(true)
    await page.keyboard.press("Escape")
    await expect(popup).toHaveCount(0)
    // The fold has no motion at all, reduced or not.
    expect(await shell(page).evaluate((node) => getComputedStyle(node).transitionDuration.split(",").every((d) => parseFloat(d) === 0))).toBe(true)
    await page.keyboard.press("Escape")
    await expect(peek).toHaveCount(0)
  })
})

// A frame page is one example alone, with no main landmark, h1 or regions of its own.
const FRAME_RULES_OFF = ["landmark-one-main", "page-has-heading-one", "region"]
const WAVE4_PAGES = ["peek", "date-picker", "time-field", "breadcrumbs", "app-shell-header", "due-date", "relative-time", "nav-item", "app-shell"]

test.describe("axe on wave 4's workbench pages and the ops pages (W4-32)", () => {
  for (const name of WAVE4_PAGES) {
    for (const [design, theme] of [["operations", "light"], ["presentation", "dark"]] as const) {
      test(`${name}: the page and each frame, ${design} ${theme}`, async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 900 })
        await page.goto(`/?component=${name}&design=${design}&theme=${theme}`)
        await expect(page.getByTestId("workbench")).toBeVisible({ timeout: 30_000 })
        await page.evaluate(() => document.fonts.ready)
        const found: string[] = []
        const frames = page.locator("iframe[data-wbx-frame]")
        for (let i = 0; i < (await frames.count()); i++) {
          const frame = frames.nth(i)
          await frame.scrollIntoViewIfNeeded()
          await expect(frame).toHaveAttribute("data-ready", "", { timeout: 30_000 })
          const key = (await frame.getAttribute("data-wbx-frame"))!
          const result = await new AxeBuilder({ page }).include(`iframe[data-wbx-frame="${key}"]`).disableRules(FRAME_RULES_OFF).analyze()
          for (const violation of result.violations) found.push(`${key} ${violation.id} ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`)
        }
        // A specimen page repeats one part on purpose (the breadcrumbs page shows five trails, each
        // named "Fil d'Ariane" or "Breadcrumb"), so its landmarks' names repeat by design; the ops pages
        // below keep landmark-unique.
        const outside = await new AxeBuilder({ page }).include('[data-testid="workbench"]').exclude("iframe").disableRules(["landmark-unique"]).analyze()
        for (const violation of outside.violations) found.push(`page ${violation.id} ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`)
        expect(found).toEqual([])
      })
    }
  }

  for (const name of ["ops-queue", "ops-record"] as const) {
    for (const width of [1440, 375]) {
      for (const theme of ["light", "dark"]) {
        test(`${name} at ${width}, ${theme}, with the rail folded on a desk`, async ({ page }) => {
          if (width >= 768) await page.addInitScript(() => localStorage.setItem("ud-sidebar", "rail"))
          await openOps(page, name, width, { theme })
          await page.waitForTimeout(400)
          const result = await new AxeBuilder({ page }).include(".oq-shell").analyze()
          expect(result.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`)).toEqual([])
        })
      }
    }
  }
})

// Known gaps (Δ-213): each is open and named here, so a run lists it as fixme instead of hiding it.
test.describe("known gaps, left open (W4-32, Δ-213)", () => {
  test.fixme("a static rail with a closed <details> group keeps its items folded, with no heading to open it (write the groups open)", async () => {})
  test.fixme("the static rail's tooltip is the browser's title: it shows after the browser's own delay, never on a keyboard focus", async () => {})
  test.fixme("DatePicker and TimeField have no static twin: a static form uses <input type=date> and <input type=time> in ud-input", async () => {})
  test.fixme("on a phone the DatePicker's Clear sits below the fold of the 812px sheet; the sheet scrolls to it", async () => {})
  test.fixme("dark presentation: today's ring on a hovered day measures 2.82:1, under 3:1; its bold weight still marks it", async () => {})
  test.fixme("WebKit paints nothing with the forced palette under emulation, so the forced colours checks run in Chromium and Firefox only", async () => {})
  test.fixme("Firefox under Playwright's touch emulation can send a fresh page's first tap on a queue row with no click after it; wave4-engines taps again (not seen on a device)", async () => {})
  test.fixme("workbench.spec.ts 'a forced cell shows the real state: focus visible, the accent' differs by 48 pixels against 16 since fc1bbec", async () => {})
})
