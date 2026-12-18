import { expect, test, type Browser, type Locator, type Page } from "@playwright/test"
import { goto } from "./navigate"

// W5-14 (D-110 proposed): D-43 and D-45 measured again once Dialog, Sheet, Select and Tooltip moved to
// Base UI (W5-08 to W5-12). Chromium only (the trace is the DevTools protocol's). One cycle is one open
// then one Escape; each case runs it three times and reads, from the trace, every UpdateLayoutTree
// (style recalculation: its element count and duration) and every Layout of the page's own frame (the
// workbench frames' documents are left out).
//
// The window has a classic 15px scrollbar (headless Chromium hides it unless told not to), as on a
// Windows desk: that is where a scroll lock costs most (D-85).
//
// What it asserts, element counts only (durations depend on the machine; they are written to the log
// and to D-110):
// - On the long presentation pages, the v4.3.0 part (the frozen Radix copy in the workbench compare
//   block, Δ-221) is measured beside the v5.0.0 one, on the same page in the same run. As built, Base UI's
//   scroll lock writes scrollbar-gutter on <html>, which restyles the whole page twice per cycle, so the
//   Dialog, the Sheet and the Select restyle more than v4.3.0 did; their ceiling is the figure measured
//   as built (2026-12-16, plus a tenth), so a regression still fails.
// - With scrollbar-gutter: stable already on <html> (option b in D-110, for Kaleb; not shipped), the
//   same parts restyle no more than the v4.3.0 Radix part on the same page: the brief's ceiling.
// - On ops-queue the document does not scroll, so the lock writes overflow alone: the ceiling is the
//   figure measured as built. No Radix copy sits on the ops pages.
//
// Speed limits (@timing): the traces run alone, after the main run (`npm run test:e2e:timing`,
// playwright.config.ts). The guard below them is not one: it runs in the main run.

test.use({ launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } })

interface Cycle {
  restyled: number
  largest: number
  passes: number
  styleMs: number
  largestStyleMs: number
  layoutMs: number
  largestLayoutMs: number
}

interface TraceEvent {
  name: string
  ph: string
  dur?: number
  args?: { elementCount?: number; beginData?: { frame?: string; elementCount?: number }; data?: { frame?: string } }
}

const round = (value: number) => Math.round(value * 10) / 10

/** The page's own frame id, so the workbench frames' style passes are left out. */
async function mainFrame(page: Page): Promise<string> {
  const cdp = await page.context().newCDPSession(page)
  const tree = (await cdp.send("Page.getFrameTree")) as { frameTree: { frame: { id: string } } }
  await cdp.detach()
  return tree.frameTree.frame.id
}

/** One cycle: open, wait until it is open and its entrance has run, Escape (or close), wait until it is gone. */
async function cycle(browser: Browser, page: Page, frame: string, open: () => Promise<void>, opened: Locator, close: () => Promise<void> = () => page.keyboard.press("Escape")): Promise<Cycle> {
  await page.waitForTimeout(300)
  await browser.startTracing(page, { categories: ["devtools.timeline"] })
  await open()
  await expect(opened).toBeVisible()
  await page.waitForTimeout(400)
  await close()
  await expect(opened).toHaveCount(0)
  await page.waitForTimeout(400)
  const events = (JSON.parse((await browser.stopTracing()).toString()) as { traceEvents: TraceEvent[] }).traceEvents
  const own = (event: TraceEvent) => {
    const where = event.args?.beginData?.frame ?? event.args?.data?.frame
    return !where || where === frame
  }
  const styles = events.filter((event) => event.name === "UpdateLayoutTree" && event.ph === "X" && own(event))
  const layouts = events.filter((event) => event.name === "Layout" && event.ph === "X" && own(event))
  const count = (event: TraceEvent) => event.args?.elementCount ?? event.args?.beginData?.elementCount ?? 0
  const ms = (event: TraceEvent) => (event.dur ?? 0) / 1000
  return {
    restyled: styles.reduce((sum, event) => sum + count(event), 0),
    largest: Math.max(0, ...styles.map(count)),
    passes: styles.length,
    styleMs: round(styles.reduce((sum, event) => sum + ms(event), 0)),
    largestStyleMs: round(Math.max(0, ...styles.map(ms))),
    layoutMs: round(layouts.reduce((sum, event) => sum + ms(event), 0)),
    largestLayoutMs: round(Math.max(0, ...layouts.map(ms))),
  }
}

function report(label: string, runs: Cycle[]) {
  const span = (key: keyof Cycle) => {
    const values = runs.map((run) => run[key])
    const low = Math.min(...values)
    const high = Math.max(...values)
    return low === high ? `${low}` : `${low} to ${high}`
  }
  const line = `${label}: restyled ${span("restyled")} elements, largest pass ${span("largest")}, style ${span("styleMs")}ms (largest ${span("largestStyleMs")}ms), layout ${span("layoutMs")}ms (largest ${span("largestLayoutMs")}ms)`
  console.log(`[restyle] ${line}`)
  test.info().annotations.push({ type: "restyle", description: line })
}

const most = (runs: Cycle[]) => Math.max(...runs.map((run) => run.restyled))
const least = (runs: Cycle[]) => Math.min(...runs.map((run) => run.restyled))

type Part = "dialog" | "sheet" | "select" | "tooltip"
type Variant = "v4" | "v5" | "v5 with the gutter"

/** The long presentation page of each part: its workbench page, whose compare block holds both. */
async function longPage(page: Page, part: Part, variant: Variant) {
  await goto(page, `/?page=system&component=${part}&design=presentation&theme=light`)
  const side = page.locator(`[data-testid="v4-compare"] [data-version="${variant === "v4" ? "v4" : "v5"}"]`).first()
  await expect(side).toBeVisible()
  // The compare block's frames load their own documents; measured once they have.
  await expect(page.locator(".wbx-frame-loading")).toHaveCount(0, { timeout: 60_000 })
  // D-43's page: the showcase and about 3,800 elements more.
  if (part === "select") {
    await page.evaluate(() => {
      const box = document.createElement("div")
      for (let i = 0; i < 3800; i += 1) box.appendChild(document.createElement("div"))
      document.body.appendChild(box)
    })
  }
  if (variant === "v5 with the gutter") await page.addStyleTag({ content: "html { scrollbar-gutter: stable }" })
  const bar = await page.evaluate(() => window.innerWidth - document.documentElement.clientWidth)
  expect(bar, "a classic scrollbar takes room in the window").toBeGreaterThan(0)
  return side
}

async function measureLong(browser: Browser, page: Page, part: Part, variant: Variant): Promise<Cycle[]> {
  const side = await longPage(page, part, variant)
  const frame = await mainFrame(page)
  const version = variant === "v4" ? "v4" : "v5"
  const runs: Cycle[] = []
  for (let run = 0; run < 3; run += 1) {
    if (part === "dialog" || part === "sheet") {
      const trigger = side.getByRole("button", { name: `Ouvrir (${version})` })
      // D-85's page: scrolled down 600px.
      await trigger.scrollIntoViewIfNeeded()
      await page.evaluate(() => window.scrollTo(0, Math.max(window.scrollY, 600)))
      const before = await page.evaluate(() => window.scrollY)
      runs.push(await cycle(browser, page, frame, () => trigger.click(), page.getByRole("dialog")))
      expect(await page.evaluate(() => window.scrollY), "the page keeps its scroll").toBe(before)
    } else if (part === "select") {
      const trigger = side.getByRole("combobox", { name: "Méthode", exact: true })
      await trigger.scrollIntoViewIfNeeded()
      runs.push(await cycle(browser, page, frame, () => trigger.click(), page.getByRole("listbox")))
    } else {
      await side.getByRole("button", { name: "Survoler ou Tab" }).scrollIntoViewIfNeeded()
      // The keyboard opens it at once: focus the button before, then Tab.
      await side.getByRole("button", { name: "Rechercher les travaux" }).focus()
      runs.push(await cycle(browser, page, frame, () => page.keyboard.press("Tab"), page.getByRole("tooltip")))
    }
  }
  report(`${part}, long presentation page, ${variant}`, runs)
  return runs
}

// As built on 2026-12-16 (the build machine, Chromium 149, three runs): the most restyled in one cycle,
// plus a tenth, rounded. D-110 holds the table.
const AS_BUILT: Record<Part, number> = { dialog: 2800, sheet: 2750, select: 11_500, tooltip: 30 }
// The IconButton page: Base UI writes data-popup-open on the trigger while the tooltip is open. Slice 2
// found that css/components.css's ud-list-row and ud-board-card rules read it inside :has(), so Chromium
// restyled the whole page each time it was written. Slice 5 (W5-28, Δ-245) reads an open menu from
// aria-expanded instead: the write and its removal alone now restyle 26 to 74 elements (about 1,400
// before). A tooltip's open and close still restyle about 665 elements each on this page: in the same
// style pass, another cause, which a bisection of the page's :has() rules ties to the non-subject and
// state forms (.ud-filter-chip:has(:disabled) > * alone reproduces it, and others do too). A plain
// focus and blur costs the same there. Open issue for v5.1.0 (Δ-245). The cycle closes the tooltip by
// moving the pointer away, as a person does. No v4 IconButton sits on that page; the tooltip page holds
// the comparison. As built on 2026-12-16 (1,794 to 1,906), plus a tenth: see D-110 and Δ-245.
const ICON_BUTTONS = 2100

test.describe("restyle trace (W5-14, D-110)", { tag: "@timing" }, () => {
  test.skip(({ browserName }) => browserName !== "chromium", "the trace is Chromium's")

  for (const part of ["dialog", "sheet", "select"] as const) {
    test(`${part} on a long presentation page: as built under its measured ceiling; with the gutter on <html>, no more than v4.3.0`, async ({ browser, page }) => {
      await page.setViewportSize({ width: 1280, height: 900 })
      const v4 = await measureLong(browser, page, part, "v4")
      const v5 = await measureLong(browser, page, part, "v5")
      const gutter = await measureLong(browser, page, part, "v5 with the gutter")
      expect(most(v5), `${part} as built: no more than the figure measured on 2026-12-16 (v4.3.0 restyled ${least(v4)} to ${most(v4)})`).toBeLessThanOrEqual(AS_BUILT[part])
      expect(most(gutter), `${part} with scrollbar-gutter: stable on <html> (D-110 option b): no more than v4.3.0's Radix part on the same page`).toBeLessThanOrEqual(least(v4))
    })
  }

  test("tooltip on its page: under its measured ceiling, beside v4.3.0", async ({ browser, page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const v4 = await measureLong(browser, page, "tooltip", "v4")
    const v5 = await measureLong(browser, page, "tooltip", "v5")
    // A tooltip locks nothing: its cost is its own popup's few elements, a handful more on Base UI
    // (its positioner) than on Radix.
    expect(most(v5), `tooltip as built (v4.3.0 restyled ${least(v4)} to ${most(v4)})`).toBeLessThanOrEqual(AS_BUILT.tooltip)
  })

  test("tooltip over the IconButton page's 20 and more IconButtons: under its measured ceiling", async ({ browser, page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await goto(page, "/?page=system&component=icon-button&design=presentation&theme=light")
    const triggers = page.locator('[data-slot="tooltip-trigger"]:not(:disabled)')
    await expect(triggers.first()).toBeVisible()
    expect(await page.locator('[data-slot="tooltip-trigger"]').count(), "the page holds at least 20 IconButtons with their tooltips").toBeGreaterThanOrEqual(20)
    const frame = await mainFrame(page)
    const runs: Cycle[] = []
    for (let run = 0; run < 3; run += 1) {
      const trigger = triggers.nth(run * 2)
      await trigger.scrollIntoViewIfNeeded()
      // Opened by a mouse's hover, which waits the tooltip delay: a focus would also restyle the
      // workbench's own :has(:focus-visible) rules, which are not the tooltip's cost.
      const box = (await trigger.boundingBox())!
      runs.push(
        await cycle(browser, page, frame, () => page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 2 }), page.getByRole("tooltip"), () => page.mouse.move(0, 0, { steps: 2 })),
      )
    }
    report("tooltip, IconButton page, v5", runs)
    expect(most(runs)).toBeLessThanOrEqual(ICON_BUTTONS)
  })

  // ops-queue: an operations screen whose document does not scroll (its panes do), so Base UI's lock
  // writes overflow on <body> alone and restyles only what the overlay changes.
  test("dialog (the command menu) on ops-queue at 1280: under its measured ceiling", async ({ browser, page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await goto(page, "/?page=ops-queue")
    await expect(page.getByRole("heading").first()).toBeVisible()
    const frame = await mainFrame(page)
    const runs: Cycle[] = []
    for (let run = 0; run < 3; run += 1) runs.push(await cycle(browser, page, frame, () => page.keyboard.press("Control+k"), page.locator("[data-command-menu]")))
    report("dialog (command menu), ops-queue, 1280, v5", runs)
    expect(most(runs)).toBeLessThanOrEqual(280)
  })

  test.describe("at 375", () => {
    test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })

    test("sheet (the phone navigation) on ops-queue at 375: under its measured ceiling", async ({ browser, page }) => {
      await goto(page, "/?page=ops-queue")
      await expect(page.getByRole("button", { name: "Menu" })).toBeVisible()
      const frame = await mainFrame(page)
      const runs: Cycle[] = []
      for (let run = 0; run < 3; run += 1) runs.push(await cycle(browser, page, frame, () => page.getByRole("button", { name: "Menu" }).click(), page.locator('[data-slot="sheet-content"]')))
      report("sheet (phone navigation), ops-queue, 375, v5", runs)
      expect(most(runs)).toBeLessThanOrEqual(200)
    })
  })
})

// The ops-queue trace's premise, in the main run (it reads the layout, not a time, so it needs no run
// of its own): at 1280 by 900 the page fits the window, so the command menu's scroll lock writes
// overflow alone. A showcase toolbar taller than its controls broke it twice: the Approvals link drawn
// among the controls (wave 5), then the Approvals and Projects links' own line under the name (the
// projects gallery, e52cdaf), which made the toolbar 82px instead of 80: the page scrolled by 2px and
// the lock restyled the whole page, 3,030 elements a cycle against 238 to 241 at v5.0.0.
test("ops-queue at 1280 by 900 fits the window: the toolbar's name block is no taller than its controls", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await goto(page, "/?page=ops-queue")
  await expect(page.getByRole("heading").first()).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  const fit = await page.evaluate(() => {
    const height = (selector: string) => document.querySelector(selector)!.getBoundingClientRect().height
    return { lockup: height(".showcase-lockup"), controls: height(".showcase-controls"), page: document.documentElement.scrollHeight, window: document.documentElement.clientHeight }
  })
  expect(fit.lockup, "the name, its line and its links are no taller than the controls beside them").toBeLessThanOrEqual(fit.controls)
  expect(fit.page, "the page does not scroll").toBeLessThanOrEqual(fit.window)
})
