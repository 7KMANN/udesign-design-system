import { expect, test, type Locator, type Page } from "@playwright/test"

// Δ-93 and Δ-94 (Kaleb, 2026-12-12: "most buttons dont use the clicl effect the mouse stays the
// same"). A real mouse press, down with no up, on every interactive part of the workbench, React and
// static, in all four quadrants: the pointer shows the hand, and the press changes what is drawn (a
// fill step or the press scale, AGENTS.md rule 2). A disabled part shows not-allowed and does not
// change; a pending Button shows progress. The forced-state matrices cannot show this: they force
// :active by attribute, never by a press.

const PAGES = ["button", "icon-button", "tabs", "choice-group", "nav-item", "pressable", "select", "native-select", "checkbox", "switch", "task-check", "slider", "table", "pagination", "disclosure"]
// A Base UI slider (W5-07) is pressed on its thumb, which holds the range input that takes the role.
const CONTROL = "button, a[href], a[aria-disabled], [role=tab], [role=radio], [role=checkbox], [role=switch], [role=slider], [data-slot=slider-thumb], select, summary"
const QUADRANTS = ["presentation-light", "presentation-dark", "operations-light", "operations-dark"]

/** The pixels two PNGs of the same size differ in, counted in a page's canvas. */
async function differingPixels(diffPage: Page, a: Buffer, b: Buffer) {
  return diffPage.evaluate(async ([a, b]) => {
    const load = (data: string) => new Promise<HTMLImageElement>((resolve) => { const image = new Image(); image.onload = () => resolve(image); image.src = `data:image/png;base64,${data}` })
    const [first, second] = await Promise.all([load(a), load(b)])
    const canvas = new OffscreenCanvas(first.width, first.height)
    const context = canvas.getContext("2d")!
    context.drawImage(first, 0, 0)
    const one = context.getImageData(0, 0, first.width, first.height).data
    context.clearRect(0, 0, first.width, first.height)
    context.drawImage(second, 0, 0)
    const two = context.getImageData(0, 0, first.width, first.height).data
    let count = 0
    for (let i = 0; i < one.length; i += 4) if (Math.abs(one[i] - two[i]) + Math.abs(one[i + 1] - two[i + 1]) + Math.abs(one[i + 2] - two[i + 2]) > 12) count += 1
    return count
  }, [a.toString("base64"), b.toString("base64")] as const)
}

interface Pressed {
  cursor: string
  pixels: number
}

/** Hovers the control, then presses it without letting go: the cursor under the pointer, and the pixels the press changed. With hoverOnly, the cursor alone. */
async function press(page: Page, diffPage: Page, control: Locator, hoverOnly = false): Promise<Pressed> {
  await control.scrollIntoViewIfNeeded()
  const box = (await control.boundingBox())!
  const x = box.x + Math.min(box.width / 2, 24)
  const y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.waitForTimeout(200)
  const cursor = await page.evaluate(([x, y]) => getComputedStyle(document.elementFromPoint(x, y)!).cursor, [x, y] as const)
  if (hoverOnly) return { cursor, pixels: 0 }
  const clip = { x: Math.max(0, box.x - 4), y: Math.max(0, box.y - 4), width: box.width + 8, height: box.height + 8 }
  // A press on a control that cannot take the focus gives it to the nearest ancestor that can, the
  // matrix's scrolling region, and Chrome may then draw the label's text with grey antialiasing in
  // place of LCD (165 pixels on Button's "icon and label" block, W4-07). That is the region's focus,
  // not a press: the region takes the focus first, so the two shots differ only by the press.
  await control.evaluate((element) => {
    const focusable = (element as HTMLButtonElement).disabled ? element.parentElement?.closest<HTMLElement>("[tabindex]") : null
    focusable?.focus({ preventScroll: true })
  })
  const hovered = await page.screenshot({ clip })
  await page.mouse.down()
  await page.waitForTimeout(200)
  const held = await page.screenshot({ clip })
  await page.mouse.move(1, 1)
  await page.mouse.up()
  await page.keyboard.press("Escape")
  await page.waitForTimeout(100)
  return { cursor, pixels: await differingPixels(diffPage, hovered, held) }
}

/** Opens a workbench page in one quadrant and waits for its forced-state engine and its fonts. */
async function openWorkbench(page: Page, query: string) {
  await page.goto(`/?${query}`)
  const bench = page.getByTestId("workbench")
  await expect(bench).toBeVisible({ timeout: 30_000 })
  await expect.poll(async () => Number(await bench.getAttribute("data-forced-rules")), { timeout: 30_000 }).toBeGreaterThan(0)
  await page.evaluate(() => document.fonts.ready)
  // A block under the matrix can animate for ever: nav-item's "The count while it loads" pulses its
  // placeholder (Δ-275, 56ebe18). While it runs, Chrome may draw a matrix label's text with grey
  // antialiasing in one shot of a press and LCD in the other (436 pixels on a disabled "Commandes"),
  // which reads as a press. Pausing it is not enough; stopping it is. No block holds a cell this file
  // presses, so what is pressed and measured is unchanged.
  await page.addStyleTag({ content: ".wb-block *, .wb-block *::before, .wb-block *::after { animation: none !important; }" })
}

// One test per page and quadrant for the enabled parts, and one per page for the disabled and pending
// parts, which draw the same in every quadrant (checked in operations light), so the full suite's
// parallel load keeps each test under its timeout (the config's, which covers a slow browser start).
const RUNS = PAGES.flatMap((name) => [
  ...QUADRANTS.map((quadrant) => ({ name, quadrant, held: false })),
  { name, quadrant: "operations-light", held: true },
])
for (const { name, quadrant, held } of RUNS) {
  const title = held ? "not-allowed and no press when disabled, progress when pending" : "the hand and a visible press when enabled"
  test(`${name}, ${quadrant}: ${title}`, async ({ page, context }) => {
    await page.setViewportSize({ width: 1500, height: 1000 })
    const diffPage = await context.newPage()
    const [design, theme] = quadrant.split("-")
    await openWorkbench(page, `component=${name}&design=${design}&theme=${theme}`)
    const failures: string[] = []
    let enabled = 0
    const cells = page.locator('[data-wb-cell]:is([data-state="rest"], [data-state="disabled"], [data-state="pending"])')
    // What each cell's control is, read once from the control itself: a rest cell can hold a disabled
    // one (the first page's "Previous" link), and a pending Button is aria-disabled and aria-busy.
    const found = await cells.evaluateAll((all, selector) => all.flatMap((cell, index) => {
      const el = cell.querySelector(selector)
      // Visible as Playwright reads it: a box with a size, and not visibility: hidden.
      const box = el?.getBoundingClientRect()
      if (!el || !box?.width || !box.height || !el.checkVisibility({ visibilityProperty: true })) return []
      const busy = el.getAttribute("aria-busy") === "true"
      const off = (el as HTMLButtonElement).disabled === true || el.getAttribute("aria-disabled") === "true" || el.hasAttribute("data-disabled")
      const name = el.getAttribute("aria-label") || el.textContent?.trim().slice(0, 24) || el.tagName
      const label = `${cell.getAttribute("data-wb-kind")} ${el.getAttribute("data-slot") || el.className.toString().split(" ")[0] || el.tagName} "${name}"`
      return [{ index, state: busy ? "pending" : off ? "disabled" : "enabled", label }]
    }), CONTROL)
    for (const { index, state, label } of found) {
      if ((state !== "enabled") !== held) continue
      const control = cells.nth(index).locator(CONTROL).first()
      // Pending: the spinner turns, so its pixels move without a press; the cursor says it.
      const result = await press(page, diffPage, control, state === "pending")
      const where = `${label} ${state}`
      if (state === "enabled") {
        enabled += 1
        if (result.cursor !== "pointer") failures.push(`${where}: cursor ${result.cursor}, not pointer`)
        if (result.pixels === 0) failures.push(`${where}: the press changes nothing`)
      } else if (state === "disabled") {
        if (result.cursor !== "not-allowed") failures.push(`${where}: cursor ${result.cursor}, not not-allowed`)
        if (result.pixels !== 0) failures.push(`${where}: a disabled control changed ${result.pixels} pixels on a press`)
      } else if (result.cursor !== "progress") {
        failures.push(`${where}: cursor ${result.cursor}, not progress`)
      }
    }
    if (!held) expect(enabled, "the page's enabled controls").toBeGreaterThan(0)
    expect(failures).toEqual([])
  })
}

// Δ-94: NavItem's hover outranked its press, so an item that was not current pressed to its hover fill
// and showed only the 0.995 scale. The press steps the fill now, React and static.
test("a NavItem that is not current presses from its hover fill to the pressed fill", async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1000 })
  await openWorkbench(page, "component=nav-item&design=operations&theme=light")
  for (const kind of ["react", "static"]) {
    const item = page.locator(`[data-wb-cell][data-wb-kind="${kind}"][data-state="rest"] :is([data-slot=nav-item], .ud-nav-item):not([aria-current=page]):not(:disabled)`).first()
    await item.scrollIntoViewIfNeeded()
    const box = (await item.boundingBox())!
    await page.mouse.move(box.x + 20, box.y + box.height / 2)
    await page.waitForTimeout(200)
    const hover = await item.evaluate((el) => getComputedStyle(el).backgroundColor)
    await page.mouse.down()
    await page.waitForTimeout(200)
    const pressed = await item.evaluate((el) => ({ background: getComputedStyle(el).backgroundColor, want: getComputedStyle(el).getPropertyValue("--interactive-pressed").trim() }))
    await page.mouse.move(1, 1)
    await page.mouse.up()
    expect(pressed.background, `${kind}: the pressed fill`).not.toBe(hover)
    const probe = await page.evaluate((colour) => { const el = document.createElement("i"); el.style.color = colour; document.body.append(el); const value = getComputedStyle(el).color; el.remove(); return value }, pressed.want)
    expect(pressed.background, `${kind}: --interactive-pressed`).toBe(probe)
  }
})

// Δ-94: a disabled current NavItem keeps its tab fill and dims its label, React as ud-nav-item already
// did; React's current label colour came after its disabled one and kept it at full strength.
test("a disabled current NavItem dims its label and keeps its tab fill, React and static, every quadrant", async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1000 })
  await openWorkbench(page, "component=nav-item&quadrants=1")
  const quadrants = page.locator('[data-quadrant]:not([data-quadrant="root"])')
  await expect(quadrants).toHaveCount(4)
  for (let q = 0; q < 4; q += 1) {
    const quadrant = quadrants.nth(q)
    const name = await quadrant.getAttribute("data-quadrant")
    for (const kind of ["react", "static"]) {
      const item = quadrant.locator(`td[data-wb-cell][data-wb-kind="${kind}"][data-kind="current"][data-state="disabled"] :is([data-slot=nav-item], .ud-nav-item)`)
      const drawn = await item.evaluate((el) => {
        // A role's colour where the item sits, read through a probe inside it.
        const role = (name: string) => {
          const probe = document.createElement("i")
          probe.style.color = `var(${name})`
          el.append(probe)
          const value = getComputedStyle(probe).color
          probe.remove()
          return value
        }
        const style = getComputedStyle(el)
        return { current: el.getAttribute("aria-current"), disabled: (el as HTMLButtonElement).disabled, color: style.color, background: style.backgroundColor, dim: role("--interactive-disabled-foreground"), tab: role("--sidebar-accent") }
      })
      expect(drawn.current, `${name} ${kind}`).toBe("page")
      expect(drawn.disabled, `${name} ${kind}`).toBe(true)
      expect(drawn.color, `${name} ${kind}: the label dims`).toBe(drawn.dim)
      expect(drawn.background, `${name} ${kind}: the tab fill stays`).toBe(drawn.tab)
    }
  }
})

// The rows Kaleb pressed: the job queue's rows and its sidebar. A queue row is a ListRow since wave 3
// (W3-07, D-86): its title is the press, stretched over the row, and the row takes the pressed tone.
test("the job queue's rows and sidebar items show the hand and press", async ({ page, context }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  const diffPage = await context.newPage()
  for (const theme of ["light", "dark"]) {
    await page.goto(`/?page=ops-queue&design=operations&theme=${theme}`)
    await expect(page.locator("#queue-list [data-slot=list-row-title]").first()).toBeVisible({ timeout: 30_000 })
    await page.evaluate(() => document.fonts.ready)
    for (const selector of ["#queue-list [data-slot=list-row-title]", "[data-slot=nav-item]:not([aria-current=page])", "[data-slot=nav-item][aria-current=page]"]) {
      const result = await press(page, diffPage, page.locator(selector).first())
      expect(result.cursor, `${theme} ${selector}`).toBe("pointer")
      expect(result.pixels, `${theme} ${selector}: the press changes what is drawn`).toBeGreaterThan(0)
    }
  }
})
