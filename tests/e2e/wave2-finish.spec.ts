import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

// Wave 2's last slice (ECH-527, round 28, slice 5), measured in the browser: the pages rebuilt from
// registry parts and the Print link (W2-35, Δ-117), Alert's dismiss and actions (W2-33, Δ-115) and
// IconButton's default tooltip (W2-23's cut line, D-82). Its forced colours checks (W2-36, Δ-118) run
// in Chromium and Firefox from forced-colours.ts.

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
  return bench
}

// Forced colours (W2-36, Δ-118, wave 2 fix 4): tests/e2e/forced-colours.ts, in Chromium and Firefox.

test.describe("wave 2 review fixes in the browser (Δ-141)", () => {
  test("operations dark: the confirm has a visible --border edge; operations light keeps it transparent", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 })
    const edges: Record<string, { colour: string; width: string; background: string }> = {}
    for (const theme of ["dark", "light"] as const) {
      await openPage(page, "ops-record", "operations", theme, "desktop")
      await page.getByTestId("record-more").click()
      await page.getByRole("menuitem", { name: "Delete job" }).click()
      const confirm = page.getByRole("alertdialog")
      await expect(confirm).toBeVisible()
      edges[theme] = await confirm.evaluate((node) => {
        const style = getComputedStyle(node)
        return { colour: style.borderTopColor, width: style.borderTopWidth, background: style.backgroundColor }
      })
      await page.keyboard.press("Escape")
      await expect(confirm).toHaveCount(0)
    }
    // #3d362d, operations dark's --border-color (v5.2.0, the dark tone ladder; #474036 before).
    expect(edges.dark.colour).toBe("rgb(61, 54, 45)")
    expect(parseFloat(edges.dark.width)).toBeGreaterThanOrEqual(1)
    expect(edges.dark.colour).not.toBe(edges.dark.background)
    expect(edges.light.colour).toBe("rgba(0, 0, 0, 0)")
  })

  test("the task tool's menu and its hold toast take --task-radius, 6px, in both profiles (D-65 departure 1)", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    for (const design of ["operations", "presentation"] as const) {
      await openPage(page, "task", design, "light", "desktop")
      const trigger = page.locator('[data-slot="menu-trigger"]').first()
      await trigger.click()
      const menu = page.locator('[data-slot="menu-content"]').first()
      await expect(menu).toBeVisible()
      expect(await menu.evaluate((node) => getComputedStyle(node).borderTopLeftRadius), `${design} menu`).toBe("6px")
      await page.keyboard.press("Escape")
      await expect(menu).toHaveCount(0)
      await page.locator('[data-slot="task-check"]').first().click()
      const toast = page.locator("[data-sonner-toast]").filter({ has: page.locator('[data-slot="toast"][data-scenario="task"]') }).first()
      await expect(toast).toBeVisible()
      expect(await toast.evaluate((node) => getComputedStyle(node).borderTopLeftRadius), `${design} hold toast`).toBe("6px")
    }
    // Outside the task tool a popup keeps the profile's --radius-lg.
    await openPage(page, "ops-record", "operations", "light", "desktop")
    await page.getByTestId("record-more").click()
    expect(await page.getByRole("menu").first().evaluate((node) => getComputedStyle(node).borderTopLeftRadius)).toBe("10px")
  })
})

test.describe("the pages rebuilt from registry parts (W2-35, Δ-117)", () => {
  test("Login, Dashboard and Analytics draw registry parts, and no showcase imitation is left", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openPage(page, "login", "operations", "light", "desktop")
    for (const slot of ["card", "field", "input", "checkbox", "button"]) {
      expect(await page.locator(`[data-slot="${slot}"]`).count(), `login ${slot}`).toBeGreaterThan(0)
    }
    await page.getByRole("button", { name: "Sign in" }).click()
    const alert = page.locator('[data-slot="alert"][data-tone="danger"]')
    await expect(alert).toHaveText("Enter an email and password.")
    await expect(alert).toHaveAttribute("role", "alert")
    await expect(alert.locator('[data-slot="alert-icon"]')).toHaveCount(1)
    await expect(page.getByLabel("Email address")).toHaveAttribute("aria-invalid", "true")

    await openPage(page, "dashboard", "operations", "light", "desktop")
    await expect(page.locator('[data-slot="card"][data-tone]')).toHaveCount(3)
    await expect(page.locator('[data-slot="table"]')).toHaveCount(1)
    await page.getByLabel("Search orders").fill("nothing like this")
    await expect(page.locator('[data-slot="empty-state"]')).toBeVisible()
    await page.getByRole("button", { name: "Clear search" }).click()
    await expect(page.getByRole("cell", { name: "WO-1842" })).toBeVisible()

    await openPage(page, "analytics", "operations", "light", "desktop")
    await expect(page.locator('[data-slot="card"]')).toHaveCount(2)

    for (const name of ["system", "login", "dashboard", "analytics"]) {
      await openPage(page, name, "presentation", "light", "desktop")
      expect(await page.locator('[class*="showcase-card"], [class*="showcase-badge"], [class*="showcase-button"]').count(), name).toBe(0)
    }
  })

  test("the rail marks no page as an imitation", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openWorkbench(page, "component=button&design=operations&theme=light")
    const rail = page.getByRole("navigation", { name: "Workbench" })
    await expect(rail.getByText("imitation", { exact: true })).toHaveCount(0)
    await expect(rail.getByRole("button", { name: "Form and focus" })).toBeVisible()
  })

  test("the Print page's PDF link is underlined at rest, thickens on hover and fills on press", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 })
    await openPage(page, "print", "presentation", "light", "desktop")
    const link = page.getByRole("link", { name: "Open the PDF" })
    const read = () => link.evaluate((node) => {
      const style = getComputedStyle(node)
      return { line: style.textDecorationLine, thickness: style.textDecorationThickness, background: style.backgroundColor, cursor: style.cursor, color: style.color }
    })
    const rest = await read()
    expect(rest.line).toBe("underline")
    expect(rest.cursor).toBe("pointer")
    expect(rest.thickness).toBe("1px")
    await link.hover()
    await expect.poll(async () => (await read()).thickness).toBe("2px")
    const box = (await link.boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await expect.poll(async () => (await read()).background).not.toBe(rest.background)
    await page.mouse.up()
    // The accent as text uses its readable shade (D-37), 4.5:1 on the page.
    const ratio = await link.evaluate((node) => {
      const parse = (value: string) => value.match(/[\d.]+/g)!.slice(0, 3).map(Number)
      const luminance = ([r, g, b]: number[]) => {
        const [R, G, B] = [r, g, b].map((v) => {
          const c = v / 255
          return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
        })
        return 0.2126 * R + 0.7152 * G + 0.0722 * B
      }
      let back: Element | null = node
      let bg = "rgba(0, 0, 0, 0)"
      while (back && /rgba\(0, 0, 0, 0\)|transparent/.test(bg)) {
        bg = getComputedStyle(back).backgroundColor
        back = back.parentElement
      }
      const [l1, l2] = [luminance(parse(getComputedStyle(node).color)), luminance(parse(bg))].sort((a, b) => b - a)
      return (l1 + 0.05) / (l2 + 0.05)
    })
    expect(ratio).toBeGreaterThanOrEqual(4.5)
  })
})

test.describe("Alert's actions and dismiss in the browser (W2-33, Δ-115)", () => {
  test("the dismiss is 44px on touch, sits in the corner, and the text keeps clear of it", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })
    const page = await context.newPage()
    const bench = await openWorkbench(page, "component=alert&design=operations&theme=light")
    for (const kind of ["react", "static"] as const) {
      const alert = bench.locator(`td[data-wb-cell][data-wb-kind="${kind}"][data-state="rest"][data-layout="dismiss"]`).first().locator(':is([data-slot="alert"], .ud-alert)')
      const close = alert.locator(':is([data-slot="alert-dismiss"], .ud-alert-dismiss)')
      const [a, c] = [(await alert.boundingBox())!, (await close.boundingBox())!]
      expect(Math.round(c.width), `${kind} dismiss width`).toBeGreaterThanOrEqual(44)
      expect(Math.round(c.height), `${kind} dismiss height`).toBeGreaterThanOrEqual(44)
      expect(a.x + a.width - (c.x + c.width), `${kind}: in the end corner`).toBeLessThanOrEqual(12)
      const text = alert.locator(':is([data-slot="alert-title"], .ud-alert-title)').first()
      const t = (await text.boundingBox())!
      expect(t.x + t.width, `${kind}: the title stops before the dismiss`).toBeLessThanOrEqual(c.x + 1)
    }
    await context.close()
  })

  test("the actions read on every tone's tint, React and static alike", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const bench = await openWorkbench(page, "component=alert&design=operations&theme=light")
    const backgrounds = await bench
      .locator('td[data-wb-cell][data-state="rest"] :is([data-slot="alert-actions"], .ud-alert-actions) > :first-child')
      .evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).backgroundColor))
    expect(backgrounds.length).toBeGreaterThanOrEqual(14)
    // The secondary action sits on the card colour on every tint (the alert's own ladder).
    expect(new Set(backgrounds).size).toBe(1)
  })
})

test.describe("IconButton's tooltip (W2-23's cut line, D-82)", () => {
  test("hovering shows the label after the delay; Tab shows it at once; touch never", async ({ page, browser }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const bench = await openWorkbench(page, "component=icon-button&design=operations&theme=light")
    await bench.locator('td[data-wb-cell][data-wb-kind="react"][data-state="rest"][data-variant="ghost"] button').first().hover()
    await expect(page.getByRole("tooltip")).toBeVisible({ timeout: 3000 })
    await expect(page.getByRole("tooltip")).toHaveText(/Save/)
    // Radix closes on the next pointer move outside its grace area, so the pointer travels away.
    await page.mouse.move(640, 880, { steps: 5 })
    await expect(page.getByRole("tooltip")).toHaveCount(0)
    // Tab: a keyboard focus opens it at once.
    await bench.locator('td[data-wb-cell][data-wb-kind="react"][data-state="rest"][data-variant="ghost"] button').first().focus()
    await page.keyboard.press("Shift+Tab")
    await page.keyboard.press("Tab")
    await expect(page.getByRole("tooltip")).toBeVisible({ timeout: 300 })
    await page.keyboard.press("Escape")

    const touch = await browser.newContext({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })
    const phone = await touch.newPage()
    const phoneBench = await openWorkbench(phone, "component=icon-button&design=operations&theme=light")
    await phoneBench.locator('td[data-wb-cell][data-wb-kind="react"][data-state="rest"] button').first().tap()
    await phone.waitForTimeout(700)
    await expect(phone.getByRole("tooltip")).toHaveCount(0)
    await touch.close()
  })

  test("the System page passes axe with every IconButton's tooltip in place", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openPage(page, "system", "operations", "light", "desktop")
    // Opened alone (embed=1) the page has no <main>: it sits in the preview tool's (pages.spec.ts's print).
    const result = await new AxeBuilder({ page }).disableRules(["landmark-one-main"]).analyze()
    expect(result.violations.map((v) => v.id)).toEqual([])
  })
})
