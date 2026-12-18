import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

// v5.1.0 slice D (shell and record; Tasks 17 to 20): the shell with no sidebar (D-119 proposed,
// amends D-19) and Presence (Δ-277 proposed, under D-113), in Chromium. Each React example is a
// workbench frame opened on its own (?wbframe=), so its width is the window's; the page keeps the
// component's other examples in a hidden copy, so every locator starts at the frame's stage.

type Theme = "light" | "dark"

const frameUrl = (component: string, example: string, theme: Theme = "light") =>
  `/?embed=1&page=system&design=operations&theme=${theme}&viewport=desktop&tokens=current&component=${component}&wbframe=${encodeURIComponent(`${component}:${example}`)}`

const stage = (page: Page) => page.locator(".wbx-stage")

async function openFrame(page: Page, component: string, example: string, width: number, ready: string, theme: Theme = "light") {
  await page.setViewportSize({ width, height: width < 768 ? 812 : 900 })
  await page.goto(frameUrl(component, example, theme))
  await expect(stage(page).locator(ready).first()).toBeVisible({ timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
}

// A frame page is one example alone, with no main landmark, h1 or regions of its own: the rules
// workbench-coverage.spec.ts turns off for a frame.
const FRAME_RULES_OFF = ["landmark-one-main", "page-has-heading-one", "region"]
const axeViolations = async (page: Page, include = ".wbx-stage") => {
  const result = await new AxeBuilder({ page }).include(include).disableRules(FRAME_RULES_OFF).analyze()
  return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

const box = async (locator: Locator) => {
  const rect = await locator.boundingBox()
  if (!rect) throw new Error("no box")
  return rect
}

test.describe("a tool with one screen has no sidebar (sidebar-single-screen, D-119)", () => {
  for (const width of [1280, 375]) {
    test(`no sidebar at ${width}: the toolbar starts at the left edge with the lockup, the pane fills the width (D-119)`, async ({ page }) => {
      await openFrame(page, "app-shell", "No sidebar, 1280px", width, '[data-slot="app-shell"][data-sidebar="none"]')
      const shell = stage(page).locator('[data-slot="app-shell"]')
      await expect(shell).toHaveAttribute("data-sidebar", "none")
      await expect(shell.locator('[data-slot="app-shell-sidebar"]')).toHaveCount(0)
      const viewport = await page.evaluate(() => document.documentElement.clientWidth)
      // The panel's inset from 768px is the token's own (8px in operations); under 768px it runs full bleed.
      const token = await shell.evaluate((node) => parseFloat(getComputedStyle(node).getPropertyValue("--shell-inset")) || 0)
      const inset = width >= 768 ? token : 0
      if (width >= 768) expect(token).toBeGreaterThan(0)
      // One column: the toolbar starts at the left edge, inset as on its other sides, and spans the width.
      const toolbar = shell.locator('[data-slot="app-shell-toolbar"]')
      const bar = await box(toolbar)
      expect(bar.x).toBeCloseTo(inset, 0)
      expect(bar.width).toBeCloseTo(viewport - 2 * inset, 0)
      // The lockup leads it, after the toolbar's own padding (and its 1px rim from 768px).
      await expect(toolbar.locator(":scope > *").first()).toHaveAttribute("data-slot", "lockup")
      const lockup = await box(toolbar.locator('[data-slot="lockup"]'))
      const padding = await toolbar.evaluate((node) => parseFloat(getComputedStyle(node).paddingLeft) + parseFloat(getComputedStyle(node).borderLeftWidth))
      expect(lockup.x - bar.x).toBeCloseTo(padding, 0)
      // The pane fills the width, under the toolbar, inside the panel's rim.
      const panes = await box(shell.locator('[data-slot="app-shell-panes"]'))
      expect(panes.x).toBeCloseTo(inset, 0)
      expect(panes.width).toBeCloseTo(viewport - 2 * inset, 0)
      const pane = await box(shell.locator('[data-slot="app-shell-pane"]').first())
      const rim = width >= 768 ? 1 : 0
      expect(pane.x).toBeCloseTo(inset + rim, 0)
      expect(pane.width).toBeCloseTo(viewport - 2 * inset - 2 * rim, 0)
      expect(pane.y).toBeGreaterThanOrEqual(bar.y + bar.height - 1)
      // Nothing sideways.
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport)
      expect(await axeViolations(page)).toEqual([])
    })
  }

  test("the Appearance setting sits behind a toolbar button that opens it in a dialog, and the focus comes back (D-119)", async ({ page }) => {
    await openFrame(page, "app-shell", "No sidebar, 1280px", 1280, '[data-slot="app-shell"][data-sidebar="none"]')
    const trigger = stage(page).getByRole("button", { name: "Apparence" })
    await trigger.click()
    const dialog = page.getByRole("dialog", { name: "Apparence" })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole("radiogroup", { name: "Thème" })).toBeVisible()
    expect(await axeViolations(page, "body")).toEqual([])
    await page.keyboard.press("Escape")
    await expect(dialog).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test('the static twin ud-app-shell[data-sidebar="none"]: one column from 768px, the panel inset on four sides (D-119)', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto("/?component=app-shell&design=operations&theme=light")
    await expect(page.getByTestId("workbench")).toBeVisible({ timeout: 30_000 })
    const title = "ud-app-shell with no sidebar at 1280px"
    await page.locator(`iframe[title="${title}"]`).first().scrollIntoViewIfNeeded()
    const frame = page.frameLocator(`iframe[title="${title}"]`).first()
    const shell = frame.locator('.ud-app-shell[data-sidebar="none"]')
    await expect(shell).toBeVisible({ timeout: 30_000 })
    const measures = await shell.evaluate((node) => {
      const toolbar = node.querySelector(".ud-app-shell-toolbar")!.getBoundingClientRect()
      const panes = node.querySelector(".ud-app-shell-panes")!.getBoundingClientRect()
      return {
        columns: getComputedStyle(node).gridTemplateColumns.split(" ").length,
        inset: parseFloat(getComputedStyle(node).getPropertyValue("--shell-inset")),
        toolbarLeft: toolbar.left,
        toolbarRight: node.getBoundingClientRect().right - toolbar.right,
        panesLeft: panes.left,
        first: node.querySelector(".ud-app-shell-toolbar > *")!.getAttribute("class"),
      }
    })
    expect(measures.columns).toBe(1)
    expect(measures.inset).toBeGreaterThan(0)
    expect(measures.toolbarLeft).toBeCloseTo(measures.inset, 0)
    expect(measures.toolbarRight).toBeCloseTo(measures.inset, 0)
    expect(measures.panesLeft).toBeCloseTo(measures.inset, 0)
    expect(measures.first).toContain("ud-lockup")
  })
})

// Task 20 (Δ-277 proposed, under D-113, amends D-64): Presence in a record's header. One named image,
// a Tab stop; its Tooltip opens on a keyboard's focus with the same sentence, and the stack fits the
// header at a phone's width.
test.describe("who else is viewing a record (presence, Δ-277)", () => {
  test("presence: the tooltip opens on keyboard focus and the stack fits a record header at 375 (Δ-277)", async ({ page }) => {
    await openFrame(page, "presence", "In a record header", 375, '[data-slot="presence"]')
    const header = stage(page).locator('[data-slot="app-shell-header"]')
    const presence = header.getByRole("img", { name: "Aussi sur cette fiche\u00a0: Jules, Maya, Léa et 2\u00a0autres" })
    await expect(presence).toBeVisible()
    // Three avatars and the tag, on one line, inside the header and the window.
    await expect(presence.locator('[data-slot="avatar"]')).toHaveCount(3)
    await expect(presence.locator('[data-slot="presence-more"]')).toHaveText("+2")
    const viewport = await page.evaluate(() => document.documentElement.clientWidth)
    const stack = await box(presence)
    const top = await box(header)
    expect(stack.x).toBeGreaterThanOrEqual(top.x)
    expect(stack.x + stack.width).toBeLessThanOrEqual(Math.min(top.x + top.width, viewport) + 0.5)
    expect(stack.height).toBeLessThanOrEqual(26)
    const tops = await presence.locator('[data-slot="avatar"], [data-slot="presence-more"]').evaluateAll((nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().top + node.getBoundingClientRect().height / 2)))
    expect(new Set(tops).size).toBe(1)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport)
    // The keyboard reaches it with Tab, and its Tooltip says the sentence, describing nothing.
    let reached = false
    for (let step = 0; step < 20 && !reached; step += 1) {
      await page.keyboard.press("Tab")
      reached = await presence.evaluate((node) => node === document.activeElement)
    }
    expect(reached).toBe(true)
    // Its own Tooltip: the next button's (Copier le lien) has one too.
    const tooltip = page.getByRole("tooltip").filter({ hasText: "Aussi sur cette fiche" })
    await expect(tooltip).toBeVisible()
    expect(await tooltip.evaluate((node) => node.textContent)).toBe("Aussi sur cette fiche\u00a0: Jules, Maya, Léa et 2\u00a0autres")
    await expect(presence).not.toHaveAttribute("aria-describedby", /.+/)
    // Its focus ring shows.
    expect(await presence.evaluate((node) => getComputedStyle(node).outlineStyle)).not.toBe("none")
    // Tab on: the Tooltip goes with the focus.
    await page.keyboard.press("Tab")
    await expect(tooltip).toHaveCount(0)
    expect(await axeViolations(page)).toEqual([])
  })

  // Review fix: the row title's stretched press (its ::after) lay over the dot, so a hover never
  // reached its Tooltip and a press opened the row; and each dot was a Tab stop in a list that keeps one.
  test("presence: in a row's meta the dot's Tooltip opens on hover, and Tab from a row title never lands on a dot (Δ-277)", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto("/?component=presence&design=operations&theme=light")
    await expect(page.getByTestId("workbench")).toBeVisible({ timeout: 30_000 })
    const list = page.getByRole("list", { name: "Commandes" }).filter({ visible: true }).first()
    await expect(list).toBeVisible({ timeout: 30_000 })
    await page.evaluate(() => document.fonts.ready)
    await page.mouse.move(0, 0)
    const dots = list.locator('[data-slot="presence"][data-variant="dot"]')
    await expect(dots).toHaveCount(2)
    const names = ["Aussi sur cette fiche\u00a0: Jules et Maya", "Aussi sur cette fiche\u00a0: Léa"]
    for (const [index, name] of names.entries()) {
      const dot = dots.nth(index)
      await expect(dot).toHaveAttribute("aria-label", name)
      // The dot is on top at its centre, not the title's stretched press (in view: elementFromPoint
      // answers null outside the window).
      await dot.scrollIntoViewIfNeeded()
      const hit = await dot.evaluate((node) => {
        const rect = node.getBoundingClientRect()
        const found = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)
        return found?.closest('[data-slot="presence"]') === node ? "presence" : `${found?.tagName}.${found?.className}`
      })
      expect(hit, name).toBe("presence")
      // A hover opens its Tooltip with the same sentence; leaving closes it.
      const centre = await box(dot)
      await page.mouse.move(centre.x + centre.width / 2, centre.y + centre.height / 2)
      const tooltip = page.getByRole("tooltip").filter({ hasText: name })
      await expect(tooltip).toBeVisible()
      expect(await tooltip.evaluate((node) => node.textContent)).toBe(name)
      await page.mouse.move(0, 0)
      await expect(tooltip).toHaveCount(0)
    }
    // One Tab stop in the list: Tab from the first row's title leaves the list, past every dot.
    const titles = list.locator('[data-slot="list-row-title"]')
    await titles.first().focus()
    await expect(titles.first()).toBeFocused()
    await page.keyboard.press("Tab")
    const landed = await list.evaluate((root) => {
      const active = document.activeElement
      return { inList: !!active && root.contains(active), dot: !!active?.closest('[data-slot="presence"][data-variant="dot"]') }
    })
    expect(landed).toEqual({ inList: false, dot: false })
    // The sentence still reaches a screen reader: the title's description is its meta.
    await expect(titles.first()).toHaveAccessibleDescription(/^Aussi sur cette fiche\s: Jules et Maya\s18 déc\.$/)
    expect(await axeViolations(page, 'ul[aria-label="Commandes"]')).toEqual([])
  })
})
