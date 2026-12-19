import { expect, test, type Locator, type Page } from "@playwright/test"

// Wave 1, slice 2 (W1-10, W1-11; D-69, D-72): the work panel, NavItem, NavGroup and Counter,
// measured in the browser. The panel is read on the job queue page, a real screen built from the
// registry AppShell, and on the AppShell workbench page's static frame (ud-app-shell). NavItem's
// heights and states are read on its workbench page.

/** Opens a workbench page and waits for the forced-state engine and the fonts. */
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

const cellOf = (scope: Page | Locator, kind: "react" | "static", values: Record<string, string>, state: string) =>
  scope.locator(
    `td[data-wb-cell][data-wb-kind="${kind}"]${Object.entries(values)
      .map(([axis, value]) => `[data-${axis}="${value}"]`)
      .join("")}[data-state="${state}"]`,
  )

/** The shell's geometry, read in its own document (a page, or a frame's). */
const panelOf = (shell: Locator) =>
  shell.evaluate((root) => {
    const toolbar = root.querySelector(':scope > [data-slot="app-shell-toolbar"], :scope > .ud-app-shell-toolbar') as HTMLElement
    const panes = root.querySelector(':scope > [data-slot="app-shell-panes"], :scope > .ud-app-shell-panes') as HTMLElement
    const sidebar = root.querySelector(':scope > [data-slot="app-shell-sidebar"], :scope > .ud-app-shell-sidebar') as HTMLElement
    const box = (element: Element) => element.getBoundingClientRect()
    const shellBox = box(root)
    const style = (element: Element) => getComputedStyle(element)
    return {
      top: Math.round(box(toolbar).top - shellBox.top),
      right: Math.round(shellBox.right - box(toolbar).right),
      panesRight: Math.round(shellBox.right - box(panes).right),
      bottom: Math.round(shellBox.bottom - box(panes).bottom),
      toolbarHeight: toolbar.offsetHeight,
      corner: style(toolbar).borderTopLeftRadius,
      panesCorner: style(panes).borderBottomRightRadius,
      rim: `${style(toolbar).borderTopWidth} ${style(toolbar).borderTopColor}`,
      panesRim: `${style(panes).borderLeftWidth} ${style(panes).borderLeftColor}`,
      divider: style(toolbar).borderBottomColor,
      clip: style(panes).overflow,
      fill: style(panes).backgroundColor,
      body: `${style(root).fontSize}/${style(root).lineHeight}`,
      sidebarWidth: Math.round(box(sidebar).width),
      sidebarEdge: style(sidebar).borderRightWidth,
      controls: Array.from(toolbar.querySelectorAll<HTMLElement>("input, select, button"))
        .filter((element) => element.offsetParent !== null)
        .map((element) => element.offsetHeight),
    }
  })

// Operations light: --shell-edge and --header-divider #e4ded0, the panel white (D-69).
const EDGE = "rgb(228, 222, 208)"
const WHITE = "rgb(255, 255, 255)"

test("from md the toolbar and panes are one inset, rounded, clipped work panel, and the sidebar has no edge", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  expect(await page.evaluate(() => matchMedia("(pointer: fine)").matches)).toBe(true)
  // The production table keeps AppShellToolbar; the job queue's top is AppShellHeader since wave 4
  // (W4-29, Δ-210), checked in wave4-finish.spec.ts and wave1-answers.spec.ts.
  await page.goto("/?page=ops-table&design=operations&theme=light&viewport=desktop")
  const shell = page.locator('[data-slot="app-shell"]')
  await expect(shell.locator('[data-slot="app-shell-toolbar"]')).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  const panel = await panelOf(shell)
  expect(panel).toMatchObject({
    top: 8,
    right: 8,
    panesRight: 8,
    bottom: 8,
    toolbarHeight: 44,
    corner: "10px",
    panesCorner: "10px",
    rim: `1px ${EDGE}`,
    panesRim: `1px ${EDGE}`,
    divider: EDGE,
    clip: "hidden",
    fill: WHITE,
    body: "14px/20px",
    sidebarWidth: 240,
    sidebarEdge: "0px",
  })
  // The toolbar's controls keep their own size: 32 on a mouse from md, nothing forced (W1-10).
  expect(panel.controls.length).toBeGreaterThan(0)
  for (const height of panel.controls) expect(height).toBe(32)

  // Inside the panel the hover step is the panel's (#f4f1ea), not the canvas's (#efe9dd).
  const hoverIn = (selector: string) =>
    page.locator(selector).first().evaluate((element) => {
      const probe = document.createElement("span")
      probe.style.backgroundColor = "var(--interactive-hover)"
      element.appendChild(probe)
      const value = getComputedStyle(probe).backgroundColor
      probe.remove()
      return value
    })
  expect(await hoverIn('[data-slot="app-shell-panes"]')).toBe("rgb(244, 241, 234)")
  expect(await hoverIn('[data-slot="app-shell-toolbar"]')).toBe("rgb(244, 241, 234)")
  expect(await hoverIn('[data-slot="app-shell-sidebar"]')).toBe("rgb(239, 233, 221)")
})

test("below md the panel runs full bleed, still filled, at the body size", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto("/?page=ops-table&design=operations&theme=light&viewport=mobile")
  const shell = page.locator('[data-slot="app-shell"]')
  await expect(shell.locator('[data-slot="app-shell-toolbar"]')).toBeVisible()
  const panel = await panelOf(shell)
  expect(panel).toMatchObject({ top: 0, right: 0, panesRight: 0, corner: "0px", fill: WHITE, body: "14px/20px" })
  expect(panel.rim.startsWith("0px")).toBe(true)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test("the static ud-app-shell draws the same panel", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await openWorkbench(page, "component=app-shell&design=operations")
  const frame = page.frameLocator('iframe[title="ud-app-shell at 1280px"]')
  const shell = frame.locator("body.ud-app-shell")
  await expect(shell.locator(".ud-app-shell-toolbar")).toBeVisible({ timeout: 30_000 })
  expect(await panelOf(shell)).toMatchObject({
    top: 8,
    right: 8,
    bottom: 8,
    toolbarHeight: 44,
    corner: "10px",
    rim: `1px ${EDGE}`,
    divider: EDGE,
    clip: "hidden",
    fill: WHITE,
    body: "14px/20px",
    sidebarWidth: 240,
    sidebarEdge: "0px",
  })
  // Its nav: ud-nav-item, the current page marked, a ud-counter beside a count.
  const current = shell.locator('.ud-nav-item[aria-current="page"]')
  await expect(current).toHaveCount(1)
  expect(await current.evaluate((element) => [(element as HTMLElement).offsetHeight, getComputedStyle(element).backgroundColor])).toEqual([32, WHITE])
  await expect(current.locator(".ud-counter")).toHaveText("10")
})

test("the job queue's sidebar is NavItem in NavGroups: the current page marked, a group folds away", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto("/?page=ops-queue&design=operations&theme=light&viewport=desktop")
  const sidebar = page.locator('[data-slot="app-shell-sidebar"]')
  const current = sidebar.locator('[data-slot="nav-item"][aria-current="page"]')
  await expect(current).toHaveCount(1)
  expect(await current.evaluate((element) => [(element as HTMLElement).offsetHeight, getComputedStyle(element).backgroundColor, getComputedStyle(element).fontWeight])).toEqual([
    32,
    WHITE,
    "600",
  ])
  for (const height of await sidebar.locator('[data-slot="nav-item"]').evaluateAll((items) => items.map((item) => (item as HTMLElement).offsetHeight))) {
    expect(height).toBe(32)
  }
  const shop = sidebar.getByRole("button", { name: "Shop" })
  await expect(shop).toHaveAttribute("aria-expanded", "true")
  await expect(sidebar.getByRole("button", { name: "Clients" })).toBeVisible()
  await shop.click()
  await expect(shop).toHaveAttribute("aria-expanded", "false")
  await expect(sidebar.getByRole("button", { name: "Clients" })).toBeHidden()
  await shop.click()
  await expect(sidebar.getByRole("button", { name: "Clients" })).toBeVisible()
})

test("NavItem: 32 on a mouse in operations, compact included, 44 in presentation and at 375", async ({ page }) => {
  const heights = (bench: Locator, kind: "react" | "static") =>
    cellOf(bench, kind, { kind: "current" }, "rest")
      .locator('[data-slot="nav-item"], .ud-nav-item')
      .evaluate((element) => (element as HTMLElement).offsetHeight)
  await page.setViewportSize({ width: 1280, height: 900 })
  let bench = await openWorkbench(page, "component=nav-item&design=operations")
  expect([await heights(bench, "react"), await heights(bench, "static")]).toEqual([32, 32])
  // Compact moves rows, never a control; the floor's 40 is gone (Δ-142).
  bench = await openWorkbench(page, "component=nav-item&design=operations&density=compact")
  expect([await heights(bench, "react"), await heights(bench, "static")]).toEqual([32, 32])
  bench = await openWorkbench(page, "component=nav-item&design=presentation")
  expect([await heights(bench, "react"), await heights(bench, "static")]).toEqual([44, 44])
  await page.setViewportSize({ width: 375, height: 812 })
  bench = await openWorkbench(page, "component=nav-item&design=operations&viewport=mobile")
  expect([await heights(bench, "react"), await heights(bench, "static")]).toEqual([44, 44])
})

test("NavItem marks the current page and names its count; NavGroup says whether it is open", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const bench = await openWorkbench(page, "component=nav-item&design=operations")
  for (const kind of ["react", "static"] as const) {
    await expect(cellOf(bench, kind, { kind: "current" }, "rest").locator('[aria-current="page"]')).toHaveCount(1)
    await expect(cellOf(bench, kind, { kind: "label" }, "rest").locator('[aria-current="page"]')).toHaveCount(0)
    await expect(cellOf(bench, kind, { kind: "count" }, "rest").getByRole("button")).toHaveAccessibleName(/^Commandes\s*14$/)
    await expect(cellOf(bench, kind, { kind: "label" }, "disabled").getByRole("button")).toBeDisabled()
  }
  // The current item is the panel's tab (white in operations light), never the accent.
  const current = cellOf(bench, "react", { kind: "current" }, "rest").locator('[data-slot="nav-item"]')
  expect(await current.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(WHITE)

  const heading = cellOf(bench, "react", { kind: "group heading" }, "rest").getByRole("button", { name: "Commandes" })
  await expect(heading).toHaveAttribute("aria-expanded", "true")
  await heading.click()
  await expect(heading).toHaveAttribute("aria-expanded", "false")
  await expect(cellOf(bench, "react", { kind: "group heading" }, "rest").getByRole("button", { name: "Soumissions" })).toHaveCount(0)
  // The static group is a native disclosure.
  const details = cellOf(bench, "static", { kind: "group heading" }, "rest").locator("details.ud-nav-group")
  await expect(details).toHaveAttribute("open", "")
  await details.locator("summary").click()
  await expect(details).not.toHaveAttribute("open", "")
})

// v5.2.0 (P-07, amends D-72): a count is a plain muted figure, no fill, no corners, no square.
test("Counter shows nothing at 0, caps at max, and is a plain muted figure, 18 high in operations and 20 in presentation (P-07)", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  let bench = await openWorkbench(page, "component=counter&design=operations")
  await expect(cellOf(bench, "react", { count: "zero" }, "rest").locator('[data-slot="counter"]')).toHaveCount(0)
  await expect(cellOf(bench, "react", { count: "over max (99)" }, "rest").locator('[data-slot="counter"] [aria-hidden="true"]')).toHaveText("99+")
  const look = (kind: "react" | "static") =>
    cellOf(bench, kind, { count: "one digit" }, "rest")
      .locator('[data-slot="counter"], .ud-counter')
      .evaluate((element) => {
        const style = getComputedStyle(element)
        // The muted text where the count sits (a cell may pin its own profile and theme).
        const probe = document.createElement("span")
        probe.style.color = "var(--muted-foreground)"
        element.parentElement!.append(probe)
        const mutedColor = getComputedStyle(probe).color
        probe.remove()
        return {
          height: (element as HTMLElement).offsetHeight,
          narrow: (element as HTMLElement).offsetWidth < (element as HTMLElement).offsetHeight,
          radius: style.borderTopLeftRadius,
          fill: style.backgroundColor,
          numeric: style.fontVariantNumeric,
          muted: style.color === mutedColor,
        }
      })
  const plain = { height: 18, narrow: true, radius: "0px", fill: "rgba(0, 0, 0, 0)", numeric: "tabular-nums", muted: true }
  expect(await look("react")).toEqual(plain)
  expect(await look("static")).toEqual(plain)
  bench = await openWorkbench(page, "component=counter&design=presentation")
  expect((await look("react")).height).toBe(20)
  expect((await look("static")).height).toBe(20)
})
