import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

// Workbench step 3 (ECH-527, docs/research/2026-12-components/workbench.md): a page for every
// registry component past the Button, the card and the controls. These pages are example pages
// (showcase/src/workbench/example-kit.tsx): one row per example, and a frame for what cannot be
// drawn in a cell (an open overlay, a shell sized by the viewport). The coverage itself is
// tests/workbench/coverage.test.ts; this file checks the pages in a browser.

// Wave 1 (W1-08): proposal A. Quiet Canvas is the operations base (D-69), so the checks that ran
// with it as an overlay run on the base.
const QUADRANTS = ["presentation-light", "presentation-dark", "operations-light", "operations-dark"] as const

const PAGES: Record<string, string> = {
  avatar: "Avatar",
  "description-list": "DescriptionList",
  dialog: "Dialog",
  sheet: "Sheet",
  tooltip: "Tooltip",
  table: "Table",
  field: "Field",
  "empty-state": "EmptyState",
  "responsive-collection": "ResponsiveCollection",
  gallery: "Gallery",
  "progress-ring": "ProgressRing",
  "rolling-consistency-chip": "RollingConsistencyChip",
  moment: "Moment",
  spinner: "Spinner",
  skeleton: "Skeleton",
  lockup: "Lockup",
  "page-canvas": "PageCanvas",
  "app-shell": "AppShell",
  // Wave 2, W2-29: the copy button and its static twin.
  "copy-button": "CopyButton",
  // Wave 2, W2-37 (Δ-119): MetricCard had a page and a System link but no browser check.
  "metric-card": "MetricCard",
  // Wave 4 slice 4 (W4-22 to W4-26): the record's parts, linked from the System matrix. Steps and
  // Disclosure gained their React twins (W4-25, Δ-208), so they left STATIC_PAGES for this list.
  "record-layout": "RecordLayout",
  "property-list": "PropertyList",
  "editable-text": "EditableText",
  timeline: "Timeline",
  steps: "Steps",
  disclosure: "Disclosure",
}
// W1-25 (D-74): static batch 1's new patterns ship as ud-* classes before their React twins (wave 3).
// Their pages open, fit 375 and pass axe like the others; the System matrix links registry items only.
const STATIC_PAGES: Record<string, string> = {
  search: "Search",
  progress: "Progress",
  pagination: "Pagination",
  // Static batch 2 (W2-28, D-83): its React form is Pressable plus Card.
  "product-tile": "Product tile",
}
const NAMES = Object.keys(PAGES)
const ALL = { ...PAGES, ...STATIC_PAGES }
const ALL_NAMES = Object.keys(ALL)

/**
 * Defects these pages found in components as they ship (DESIGN.md "Contrast and accessibility":
 * normal text needs 4.5:1). Listed and reported, not fixed in the showcase. Remove a line when its
 * component is fixed; a new violation fails the test. None left: the Table's header row took the
 * hover fill (4.14:1 in operations light) until TableRow took hover in the body only (W0-10).
 */
const KNOWN_AXE_DEFECTS: string[] = []

/** Opens a workbench page and waits for the forced-state engine, the proposal overlay and the fonts. */
async function openWorkbench(page: Page, query: string) {
  await page.goto(`/?${query}`)
  const bench = page.getByTestId("workbench")
  // A page under the full suite's parallel load can take longer than the 5s default to draw.
  await expect(bench).toBeVisible({ timeout: 30_000 })
  if (query.includes("proposal=")) await expect(page.locator("#proposal-link")).toHaveAttribute("data-state", "ready", { timeout: 30_000 })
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

/** A frame of the page, once it has said it is ready and drawn its stage. */
async function openFrame(page: Page, key: string, scope: Locator | Page = page) {
  const element = scope.locator(`iframe[data-wbx-frame="${key}"]`).first()
  await element.scrollIntoViewIfNeeded()
  await expect(element).toHaveAttribute("data-ready", "", { timeout: 30_000 })
  const frame = page.frameLocator(`iframe[data-wbx-frame="${key}"] >> nth=0`)
  await expect(frame.locator(`[data-wbx-stage="${key}"]`)).toBeAttached({ timeout: 30_000 })
  return { element, frame }
}

const frameRoot = async (element: Locator) =>
  element.evaluate((node) => {
    const doc = (node as HTMLIFrameElement).contentDocument!
    return { design: doc.documentElement.dataset.design, theme: doc.documentElement.dataset.theme, width: doc.defaultView!.innerWidth }
  })

test.describe("workbench example pages", () => {
  test("every page opens with its header, its examples and its rail entry", async ({ page }) => {
    test.setTimeout(240_000)
    const errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    await page.setViewportSize({ width: 1280, height: 900 })
    for (const name of ALL_NAMES) {
      const bench = await openWorkbench(page, `component=${name}&design=operations&theme=light`)
      await expect(bench.getByRole("heading", { level: 1 }), name).toHaveText(ALL[name])
      await expect(page.getByRole("navigation", { name: "Workbench" }).locator('[aria-current="page"]'), name).toContainText(ALL[name])
      // The header quotes the rule that governs the component.
      await expect(bench.getByText("Governed by"), name).toBeVisible()
      expect(await bench.locator('td[data-wb-cell][data-wb-kind="react"]').count(), `${name} draws its examples`).toBeGreaterThan(0)
      // No example cell is empty: each draws its component, a frame or a note.
      const empty = await bench
        .locator('td[data-wb-cell][data-wb-kind="react"] .wbx-example')
        .evaluateAll((nodes) => nodes.filter((node) => node.childElementCount === 0).length)
      expect(empty, `${name} has an empty example`).toBe(0)
    }
    expect(errors).toEqual([])
  })

  test("an open overlay is drawn in a frame and follows the toolbar", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openWorkbench(page, `component=dialog&design=operations&theme=light`)
    const dialog = await openFrame(page, "dialog:Open")
    await expect(dialog.frame.getByRole("dialog", { name: "Mobile-safe dialog" })).toBeVisible()
    expect(await frameRoot(dialog.element)).toMatchObject({ design: "operations", theme: "light" })
    // The theme shortcut reaches the frame by message, without a reload.
    await page.keyboard.press("t")
    await expect.poll(async () => (await frameRoot(dialog.element)).theme).toBe("dark")
    const held = await openFrame(page, "dialog:Held while sending")
    await expect(held.frame.getByRole("dialog", { name: "Send the order" })).toBeVisible()

    await openWorkbench(page, `component=sheet&design=operations&theme=light`)
    const sheet = await openFrame(page, "sheet:Open, right side")
    await expect(sheet.frame.getByRole("dialog", { name: "Responsive sheet" })).toBeVisible()

    await openWorkbench(page, `component=tooltip&design=presentation&theme=dark`)
    const tooltip = await openFrame(page, "tooltip:Open")
    await expect(tooltip.frame.getByRole("tooltip").first()).toBeVisible()
    expect(await frameRoot(tooltip.element)).toMatchObject({ design: "presentation", theme: "dark" })
  })

  test("a shell frame keeps its width and pins its profile (rule 6)", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openWorkbench(page, `component=app-shell&design=presentation&theme=dark`)
    const desktop = await openFrame(page, "app-shell:Desktop, 1280px")
    expect(await frameRoot(desktop.element)).toEqual({ design: "operations", theme: "dark", width: 1280 })
    // Wider than the cell, so scaled down to fit, and the page says by how much.
    await expect(page.locator(".wbx-frame-box", { has: desktop.element }).locator(".wbx-frame-meta")).toContainText("to fit the cell")
    const phone = await openFrame(page, "app-shell:Phone, 375px")
    expect((await frameRoot(phone.element)).width).toBe(375)
    await expect(phone.frame.getByRole("button", { name: "Menu" })).toBeVisible()

    await openWorkbench(page, `component=page-canvas&design=operations&theme=light`)
    const canvas = await openFrame(page, "page-canvas:Desktop, 1280px")
    expect(await frameRoot(canvas.element)).toMatchObject({ design: "presentation", theme: "light", width: 1280 })
  })

  test("the table shows each density, the 36px header and the selected row", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const bench = await openWorkbench(page, `component=table&design=operations&theme=light`)
    const measure = (example: string, kind: "react" | "static") =>
      bench
        .locator(`td[data-wb-cell][data-wb-kind="${kind}"][data-example="${example}"][data-state="rest"] table`)
        .first()
        .evaluate((table) => {
          const t = table as HTMLTableElement
          const head = t.tHead!.rows[0].cells[0]
          const [plain, selected] = [t.tBodies[0].rows[0], t.tBodies[0].rows[1]]
          return {
            head: head.getBoundingClientRect().height,
            // W1-18: the header's cells draw --header-divider, an inset shadow that sticks with them.
            headLine: getComputedStyle(head).boxShadow.match(/0px (-?\d+)px 0px 0px inset$/)?.[1] ?? "none",
            row: plain.getBoundingClientRect().height,
            plain: getComputedStyle(plain).backgroundColor,
            selected: getComputedStyle(selected).backgroundColor,
            selectedState: selected.dataset.state,
          }
        })
    const rows: number[] = []
    for (const example of ["Compact", "Default"]) {
      const react = await measure(example, "react")
      rows.push(react.row)
      expect(react.selectedState, example).toBe("selected")
      expect(react.selected, `${example}: the selected row looks selected`).not.toBe(react.plain)
    }
    // D-70 (Kaleb: "44 default 36 toggle"): compact is 36 on a mouse from md, the default 44.
    // Comfortable is no longer a density (W1-06, Δ-64), and no longer an example (W1-18); the floor's
    // 56 is gone too (Kaleb, 2026-12-12: "Yep remove floor"; Δ-142).
    expect(rows).toEqual([36, 44])
    // D-69: a 36px column header with the one line under it, on the page and in a card.
    for (const example of ["Default", "In a card"]) {
      const view = await measure(example, "react")
      expect(view.head, example).toBeCloseTo(36, 0)
      expect(view.headLine, example).toBe("-1")
    }
    // The static twin follows the same density ladder.
    const staticRows: number[] = []
    for (const example of ["Compact", "Default"]) staticRows.push((await measure(example, "static")).row)
    expect(staticRows).toEqual(rows)
  })

  // Δ-246: Field's grouping parts space on the roles (DESIGN.md "Layout"), measured in the browser
  // because jsdom misreads the FieldSet's sibling rule: a heading legend's description 8 under it and
  // the fields 16 under that, a label legend 8 above the fields, the fields 16 apart. Both profiles.
  test("the Field page's sets space on the roles", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    for (const design of ["operations", "presentation"]) {
      const bench = await openWorkbench(page, `component=field&design=${design}&theme=light`)
      const gaps = (example: string) =>
        bench
          .locator(`td[data-wb-cell][data-wb-kind="react"][data-example="${example}"][data-state="rest"] fieldset`)
          .first()
          .evaluate((set) => {
            const box = (element: Element) => element.getBoundingClientRect()
            const legend = set.querySelector(":scope > legend")!
            const description = set.querySelector(':scope > [data-slot="field-description"]')
            const group = set.querySelector(':scope > [data-slot="field-group"]')!
            const [first, second] = group.querySelectorAll(':scope > [data-slot="field"]')
            return {
              legendToNext: Math.round(box(description ?? group).top - box(legend).bottom),
              descriptionToGroup: description ? Math.round(box(group).top - box(description).bottom) : null,
              fieldGap: Math.round(box(second).top - box(first).bottom),
            }
          })
      expect(await gaps("A set under a legend"), design).toEqual({ legendToNext: 8, descriptionToGroup: 16, fieldGap: 16 })
      expect(await gaps("A legend as a label"), design).toEqual({ legendToNext: 8, descriptionToGroup: null, fieldGap: 16 })
    }
  })

  // D-115 (Kaleb, 2026-12-16: "Neutral confirm, only when it can't be undone (Recommended)"): the
  // neutral confirm is the accent fill; Cancel keeps the focus, so Enter sends nothing; axe passes.
  test("the ConfirmDialog page's neutral confirm is the accent, with Cancel focused", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    for (const [design, theme] of [["operations", "light"], ["presentation", "dark"]] as const) {
      const bench = await openWorkbench(page, `component=confirm-dialog&design=${design}&theme=${theme}`)
      await bench.getByRole("button", { name: "Commander" }).first().click()
      const dialog = page.getByRole("alertdialog", { name: "Passer la commande" })
      await expect(dialog).toBeVisible()
      // The showcase page is English, so Cancel reads "Cancel" there.
      await expect(dialog.locator('[data-slot="confirm-dialog-cancel"]')).toBeFocused()
      const confirm = dialog.getByRole("button", { name: "Passer la commande" })
      await expect(confirm).toHaveAttribute("data-variant", "default")
      // The pointer stays where "Commander" was pressed, which can be over the confirm: move it off,
      // so the fill read is the rest fill, not --primary-hover.
      await page.mouse.move(0, 0)
      const fills = () => confirm.evaluate((button) => {
        const probe = document.createElement("span")
        probe.style.backgroundColor = "var(--primary)"
        button.parentElement!.appendChild(probe)
        const primary = getComputedStyle(probe).backgroundColor
        probe.remove()
        return getComputedStyle(button).backgroundColor === primary
      })
      await expect.poll(fills, { message: `${design} ${theme}: the confirm is the --primary fill` }).toBe(true)
      expect((await new AxeBuilder({ page }).include('[role="alertdialog"]').analyze()).violations).toEqual([])
      await page.keyboard.press("Enter")
      await expect(dialog).toHaveCount(0)
      await expect(bench.getByText(/ordered 0\./).first()).toBeVisible()
    }
  })

  // W0-22: a selected row is more than a colour shift. Its first cell draws a 2px bar at the row's
  // start in --interactive-selected-border, and the pointer never hides the selection, React and static.
  test("a selected table row draws a bar at its start and keeps its fill under the pointer", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const bench = await openWorkbench(page, "component=table&quadrants=1&viewport=desktop")
    await page.evaluate(() =>
      Promise.all(document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.finished.catch(() => undefined))),
    )
    for (const quadrant of QUADRANTS) {
      for (const kind of ["react", "static"]) {
        const read = (state: string) =>
          bench
            .locator(`[data-quadrant="${quadrant}"] td[data-wb-cell][data-wb-kind="${kind}"][data-example="Default"][data-state="${state}"] table`)
            .evaluate((table) => {
              const rows = [...(table as HTMLTableElement).tBodies[0].rows]
              const selected = rows.find((row) => row.dataset.state === "selected")!
              const plain = rows.find((row) => row !== selected)!
              const probe = document.createElement("span")
              probe.style.color = "var(--interactive-selected-border)"
              table.appendChild(probe)
              const bar = getComputedStyle(probe).color
              probe.remove()
              return {
                fill: getComputedStyle(selected).backgroundColor,
                plain: getComputedStyle(plain).backgroundColor,
                first: getComputedStyle(selected.cells[0]).boxShadow,
                second: getComputedStyle(selected.cells[1]).boxShadow,
                bar,
              }
            })
        const [rest, hover] = [await read("rest"), await read("hover")]
        const name = `${quadrant} ${kind}`
        // React's shadow utility lists Tailwind's empty ring layers first; the bar is the inset one.
        expect(rest.first, name).toContain(`${rest.bar} 2px 0px 0px 0px inset`)
        expect(rest.second, `${name}: one bar, on the first cell only`).not.toContain("inset")
        expect(hover.fill, `${name}: hover keeps the selected fill`).toBe(rest.fill)
        expect(hover.first, name).toBe(rest.first)
        expect(hover.plain, `${name}: the other rows still light`).not.toBe(rest.plain)
      }
    }
  })

  test("no page scrolls sideways at 375, in either theme or profile", async ({ page }) => {
    test.setTimeout(300_000)
    await page.setViewportSize({ width: 375, height: 812 })
    for (const view of ["design=operations&theme=dark", "design=presentation&theme=light"]) {
      for (const name of ALL_NAMES) {
        await openWorkbench(page, `component=${name}&${view}`)
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
        expect(overflow, `${name} at 375, ${view}`).toBeLessThanOrEqual(0)
      }
    }
  })

  test("the System matrix links each section to its workbench pages", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto("/?page=system&design=operations&theme=light")
    for (const name of NAMES) await expect(page.getByTestId(`workbench-link-${name}`).first(), name).toBeAttached()
    const link = page.getByTestId("workbench-link-table").first()
    await link.scrollIntoViewIfNeeded()
    await link.click()
    await expect(page).toHaveURL(/component=table/)
    await expect(page).toHaveURL(/design=operations/)
    await expect(page.getByTestId("workbench").getByRole("heading", { level: 1 })).toHaveText("Table")
  })

  test("every page passes axe in all four quadrants, but for known defects", async ({ page }) => {
    test.setTimeout(600_000)
    await page.setViewportSize({ width: 1280, height: 900 })
    const found = new Set<string>()
    for (const name of ALL_NAMES) {
      await openWorkbench(page, `component=${name}&design=operations&theme=light&quadrants=1`)
      for (const quadrant of QUADRANTS) {
        // The frames are checked on their own: a frame's page is the showcase, checked elsewhere.
        const result = await new AxeBuilder({ page }).include(`[data-quadrant="${quadrant}"]`).exclude("iframe").analyze()
        for (const violation of result.violations) {
          for (const node of violation.nodes) {
            const cell = await page
              .locator(node.target[0] as string)
              .first()
              .evaluate((element) => {
                const td = element.closest<HTMLElement>("td[data-wb-cell]")
                return td ? `${td.dataset.wbKind} ${td.dataset.example} ${td.dataset.state}` : "outside a cell"
              })
            found.add(`${name} ${quadrant} ${violation.id} ${cell}`)
          }
        }
      }
    }
    expect([...found].sort()).toEqual(KNOWN_AXE_DEFECTS)
  })

  // W2-37 (Δ-119): the page check above leaves the frames out, so axe also runs inside every
  // FramedExample. A frame is the showcase drawing one example (embed=1), part of a page and not a page
  // of its own, so the rules about a whole page (one main, one h1, every part in a landmark) are off.
  // First a violation seeded into a frame must be caught, so a pass below means the frames were read.
  const FRAME_PAGES = ["dialog", "sheet", "tooltip", "popover", "menu", "context-menu", "combobox", "picker", "drawer", "toaster", "confirm-dialog", "app-shell", "page-canvas", "responsive-collection", "peek"]
  const FRAME_RULES_OFF = ["landmark-one-main", "page-has-heading-one", "region"]

  /** Every frame of the page, scrolled into view until it says it is ready. */
  async function readyFrames(page: Page) {
    const frames = page.locator("iframe[data-wbx-frame]")
    const count = await frames.count()
    const keys: string[] = []
    for (let i = 0; i < count; i++) {
      const element = frames.nth(i)
      await element.scrollIntoViewIfNeeded()
      await expect(element).toHaveAttribute("data-ready", "", { timeout: 30_000 })
      keys.push((await element.getAttribute("data-wbx-frame"))!)
    }
    return keys
  }

  test("axe reads inside the example frames: a violation seeded into a frame is caught", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openWorkbench(page, "component=dialog&design=operations&theme=light")
    const seededFrame = await openFrame(page, "dialog:Open")
    await seededFrame.element.evaluate((node) => {
      const doc = (node as HTMLIFrameElement).contentDocument!
      const seeded = doc.createElement("button")
      seeded.dataset.seeded = ""
      doc.body.appendChild(seeded)
    })
    const seeded = await new AxeBuilder({ page }).include('iframe[data-wbx-frame="dialog:Open"]').disableRules(FRAME_RULES_OFF).analyze()
    expect(
      seeded.violations.flatMap((violation) => violation.nodes.map((node) => `${violation.id} ${JSON.stringify(node.target)}`)),
      "the seeded nameless button inside the frame",
    ).toContainEqual(expect.stringMatching(/^button-name .*data-seeded/))
  })

  // One test per page and view (wave 2 open issue 4): the picker's 27 frames in both views took 1.7 to
  // 3.5 minutes of the 4-minute limit at 4 workers, and passed it under the full suite's load. Each
  // view on its own does half the work under the same limit; the checks are the same.
  for (const name of FRAME_PAGES) {
    for (const [design, theme] of [["operations", "light"], ["presentation", "dark"]] as const) {
      test(`every example frame of ${name} passes axe, ${design} ${theme}`, async ({ page }) => {
        test.setTimeout(240_000)
        await page.setViewportSize({ width: 1280, height: 900 })
        const found: string[] = []
        const view = `design=${design}&theme=${theme}`
        await openWorkbench(page, `component=${name}&${view}`)
        const keys = await readyFrames(page)
        expect(keys.length, `${name} has frames`).toBeGreaterThan(0)
        for (const key of keys) {
          const result = await new AxeBuilder({ page }).include(`iframe[data-wbx-frame="${key}"]`).disableRules(FRAME_RULES_OFF).analyze()
          for (const violation of result.violations) {
            for (const node of violation.nodes) found.push(`${view} ${key} ${violation.id} ${node.target.join(" >> ")}`)
          }
        }
        expect(found).toEqual([])
      })
    }
  }
})
