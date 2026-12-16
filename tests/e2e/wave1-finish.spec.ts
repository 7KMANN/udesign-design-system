import { expect, test, type Locator, type Page } from "@playwright/test"

// Wave 1's finishing fixes (ECH-527, round 27, Δ-95 to Δ-102), measured in the browser: what a review
// of the built pages found after Kaleb browsed them on 2026-12-12. Each page opens alone (embed=1) at
// the browser's real width, as tests/e2e/pages.spec.ts opens it.

const QUADRANTS = [
  { design: "presentation", theme: "light" },
  { design: "presentation", theme: "dark" },
  { design: "operations", theme: "light" },
  { design: "operations", theme: "dark" },
] as const

async function openPage(page: Page, name: string, design: string, theme: string, width: "desktop" | "mobile", extra = "") {
  await page.goto(`/?embed=1&page=${name}&design=${design}&theme=${theme}&viewport=${width}&tokens=current${extra}`)
  await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme)
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
}

/** Opens a workbench page and waits for its forced-state engine and the fonts. */
async function openWorkbench(page: Page, query: string) {
  await page.goto(`/?${query}`)
  const bench = page.getByTestId("workbench")
  await expect(bench).toBeVisible({ timeout: 30_000 })
  await expect.poll(async () => Number(await bench.getAttribute("data-forced-rules")), { timeout: 30_000 }).toBeGreaterThan(0)
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
}

/** A role's colour as the element's own context resolves it, read off a probe placed inside it. */
const resolved = (element: Locator, property: string) =>
  element.evaluate((node, prop) => {
    const probe = document.createElement("i")
    probe.style.backgroundColor = `var(${prop})`
    ;(node.tagName === "TR" ? node.firstElementChild! : node.parentElement!).appendChild(probe)
    const value = getComputedStyle(probe).backgroundColor
    probe.remove()
    return value
  }, property)

const fill = (element: Locator) => element.evaluate((node) => getComputedStyle(node).backgroundColor)

/** Hovers the element and reads its fill once the instant transition has run. */
async function hoverFill(page: Page, element: Locator) {
  await element.hover()
  await page.waitForTimeout(250)
  const value = await fill(element)
  await page.mouse.move(0, 0)
  await page.waitForTimeout(250)
  return value
}

// Δ-95: the page's opaque row fill (for its sticky first columns) outranked TableRow's selected fill,
// so a ticked row stayed white. Δ-101: the view bar's min-height is border-box, so it grew 1px when
// the bulk actions came in and moved the table down.
for (const theme of ["light", "dark"] as const) {
  test(`production table, operations ${theme}: a selected row takes the selected fill, and selecting moves nothing`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openPage(page, "ops-table", "operations", theme, "desktop")
    const bar = page.getByTestId("table-view-bar")
    const head = page.locator("thead").first()
    const before = { bar: (await bar.boundingBox())!.height, head: (await head.boundingBox())!.y }
    await page.locator("tr[data-job] button[role=checkbox]").first().click()
    await page.mouse.move(0, 0)
    await page.waitForTimeout(300)
    const selected = page.locator("tr[data-job][data-state=selected]")
    await expect(selected).toHaveCount(1)
    const selectedFill = await resolved(selected, "--interactive-selected")
    expect(await fill(selected)).toBe(selectedFill)
    // The two cells that stay put when the table scrolls sideways take the row's fill.
    for (const cell of [selected.locator("td").nth(0), selected.locator("td").nth(1)]) expect(await fill(cell)).toBe(selectedFill)
    const other = page.locator("tr[data-job]:not([data-state=selected])").nth(1)
    expect(await fill(other)).toBe(await resolved(other, "--card"))
    expect(await hoverFill(page, other)).toBe(await resolved(other, "--interactive-hover"))
    expect((await bar.boundingBox())!.height).toBe(before.bar)
    expect((await head.boundingBox())!.y).toBe(before.head)
  })
}

test.describe("on a phone", () => {
  test.use({ hasTouch: true, isMobile: true })

  test("production table at 375: the view bar keeps its height when rows are selected", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await openPage(page, "ops-table", "operations", "light", "mobile")
    const bar = page.getByTestId("table-view-bar")
    const rest = (await bar.boundingBox())!.height
    // Since wave 4 no check shows at rest; a long press ticks the row (W4-34, Δ-215).
    const title = (await page.locator('[data-slot="list-row-title"]:visible').first().boundingBox())!
    const point = { x: title.x + Math.min(title.width / 2, 40), y: title.y + title.height / 2 }
    const cdp = await page.context().newCDPSession(page)
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] })
    await page.waitForTimeout(650)
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
    await cdp.detach()
    await expect(page.getByText("selected", { exact: false }).first()).toBeVisible()
    expect((await bar.boundingBox())!.height).toBe(rest)
  })
})

// Δ-96: a select's rest fill is the canvas tone, which is the work panel's own hover in operations
// light, so it showed no hover there; the table's group toggle sits on the muted fill, the same tone.
for (const { design, theme } of QUADRANTS) {
  test(`${design} ${theme}: the work panel's selects and the group toggle show their hover`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openPage(page, "ops-queue", design, theme, "desktop")
    // Wave 3 (W3-20): the toolbar's filter control is "+ Filter", a ghost button with no rest fill, so
    // its hover is the interactive step over the toolbar's own fill.
    // The queue's top is AppShellHeader since wave 4 (W4-29), on the toolbar's panel top.
    const toolbar = page.locator('[data-slot="app-shell-header"]')
    const filter = toolbar.getByRole("button", { name: "Filter", exact: true })
    const filterHover = await hoverFill(page, filter)
    expect(filterHover, "+ Filter hovers").not.toBe(await fill(filter))
    expect(filterHover, "off the toolbar's fill").not.toBe(await fill(toolbar))
    expect(filterHover, "on the interactive ladder").toBe(await resolved(filter, "--interactive-hover"))
    await openPage(page, "ops-table", design, theme, "desktop")
    // Wave 3 slice 4 (W3-29, D-91 proposed): Group by moved from the toolbar into Display; the select
    // reads the canvas ladder there too.
    await page.getByRole("button", { name: "Display" }).click()
    const groupBy = page.getByRole("dialog", { name: "Display" }).getByRole("combobox", { name: "Group by" })
    const groupByHover = await hoverFill(page, groupBy)
    expect(groupByHover, "Group by hovers").not.toBe(await fill(groupBy))
    expect(groupByHover, "on the canvas ladder").toBe(await resolved(groupBy, "--canvas-hover"))
    await page.keyboard.press("Escape")
    const toggle = page.locator("tr[data-row=group] button").first()
    const cell = await fill(page.locator("tr[data-row=group] > th").first())
    const hover = await hoverFill(page, toggle)
    expect(hover, "the group toggle hovers off its muted cell").not.toBe(cell)
    expect(hover).toBe(await resolved(toggle, "--canvas-hover"))
  })
}

// Δ-97 (WCAG 2.4.11, focus not obscured): going back up a table with Shift+Tab, each control the
// focus lands on scrolls into view below the sticky header, never under it.
// Standard is the person's explicit 44px; compact the 36px the table also opens at by default (Δ-106).
for (const density of ["standard", "compact"] as const) {
  test(`production table, ${density}: Shift+Tab never leaves the focused control under the sticky header`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 })
    await openPage(page, "ops-table", "operations", "light", "desktop", `&density=${density}`)
    const boxes = page.locator("tr[data-job] button[role=checkbox]")
    await boxes.last().focus()
    const landed: { label: string; gap: number }[] = []
    let scrolled = false
    for (let step = 0; step < 50; step++) {
      await page.keyboard.press("Shift+Tab")
      const at = await page.evaluate(() => {
        const active = document.activeElement as HTMLElement
        const region = active.closest("[role=region]")
        const head = region?.querySelector("thead")
        if (!region || !head || region === active || active.closest("thead")) return null
        return {
          label: active.getAttribute("aria-label") || (active.textContent ?? "").trim().slice(0, 24),
          gap: active.getBoundingClientRect().top - head.getBoundingClientRect().bottom,
          scrollTop: region.scrollTop,
        }
      })
      if (!at) continue
      if (at.scrollTop > 0) scrolled = true
      landed.push({ label: at.label, gap: at.gap })
    }
    expect(scrolled, "the region scrolled, so the header was sticking").toBe(true)
    expect(landed.length).toBeGreaterThan(20)
    expect(landed.filter((at) => at.gap < -0.5)).toEqual([])
  })
}

// Δ-98, forced colours: every static mask icon paints in the system's text colour, in
// tests/e2e/forced-colours.ts (Chromium and Firefox).

// Δ-99: the task panel's rule for a ticked step's text also reached TaskCheck's box (a span inside
// the li), so its check took the muted text colour on the hue fill, about 1.2:1.
for (const { design, theme } of QUADRANTS) {
  test(`task panel, ${design} ${theme}: a ticked step's check reads 3:1 on its fill`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openPage(page, "task", design, theme, "desktop")
    await page.getByText("Order DTF film").first().click()
    const ticked = page.locator('.tt-subitems li[data-checked="true"]').first()
    await expect(ticked).toBeVisible()
    const ratio = await ticked.locator("[data-slot=task-check-box]").evaluate((box) => {
      const style = getComputedStyle(box)
      const channels = (value: string) => value.match(/[\d.]+/g)!.slice(0, 3).map(Number)
      const luminance = (value: string) => {
        const [r, g, b] = channels(value).map((c) => {
          const s = c / 255
          return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
        })
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
      }
      const [a, b] = [luminance(style.color), luminance(style.backgroundColor)].sort((x, y) => y - x)
      return (a + 0.05) / (b + 0.05)
    })
    expect(ratio).toBeGreaterThanOrEqual(3)
    const text = ticked.locator(":scope > span")
    await expect(text).toHaveCSS("text-decoration-line", "line-through")
  })
}

// Δ-100: presentation reads no density, so its Appearance section shows the theme only; the title
// and its description sit --space-2 apart (D-50). Δ-103: a stored theme is on <html> before the first
// paint, as appearanceScript() sets it in a product.
for (const design of ["operations", "presentation"] as const) {
  test(`the Appearance section in ${design}: ${design === "operations" ? "theme and density" : "the theme only"}, the title 8px over its description`, async ({ page }) => {
    await page.goto(`/examples.html?screen=appearance&design=${design}`)
    await expect(page.getByRole("heading", { name: "Apparence" })).toBeVisible({ timeout: 30_000 })
    await expect(page.getByRole("radiogroup")).toHaveCount(design === "operations" ? 2 : 1)
    const gap = await page.getByRole("heading", { name: "Apparence" }).evaluate((h2) => h2.nextElementSibling!.getBoundingClientRect().top - h2.getBoundingClientRect().bottom)
    expect(gap).toBe(8)
  })
}

test("the Appearance page paints a stored dark theme from the first frame", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ud-appearance", JSON.stringify({ theme: "dark", density: "compact" }))
    document.addEventListener("DOMContentLoaded", () => {
      ;(window as unknown as { atFirstParse: string[] }).atFirstParse = [document.documentElement.dataset.theme ?? "", document.documentElement.dataset.density ?? ""]
    })
  })
  await page.goto("/examples.html?screen=appearance")
  await expect(page.getByRole("heading", { name: "Apparence" })).toBeVisible({ timeout: 30_000 })
  expect(await page.evaluate(() => (window as unknown as { atFirstParse: string[] }).atFirstParse)).toEqual(["dark", "compact"])
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark")
})

// Δ-102: the table workbench's static rows drew every step as a neutral tag while the React rows
// drew the tone.
test("table workbench: each static step tag draws the tone its React twin draws", async ({ page }) => {
  await page.setViewportSize({ width: 1500, height: 1000 })
  await openWorkbench(page, "component=table&quadrants=1")
  const tags = await page.evaluate(() => {
    const read = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)].map((tag) => `${tag.textContent}|${getComputedStyle(tag).backgroundColor}`)
    return { react: read("table:not(.ud-table) [data-slot=badge]"), static: read(".ud-table [class~=ud-badge]") }
  })
  expect(tags.static.length).toBeGreaterThan(0)
  expect(new Set(tags.static)).toEqual(new Set(tags.react))
  expect(new Set(tags.static.map((tag) => tag.split("|")[1])).size).toBeGreaterThan(4)
})
