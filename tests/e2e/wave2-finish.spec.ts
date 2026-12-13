import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

// Wave 2's last slice (ECH-527, round 28, slice 5), measured in the browser: forced colours (W2-36,
// Δ-118), the pages rebuilt from registry parts and the Print link (W2-35, Δ-117), Alert's dismiss
// and actions (W2-33, Δ-115) and IconButton's default tooltip (W2-23's cut line, D-82).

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

/** The colours an element draws, as the browser computes them (forced colours included). */
const paint = (element: Locator) =>
  element.evaluate((node) => {
    const style = getComputedStyle(node)
    return { background: style.backgroundColor, color: style.color, border: style.borderTopColor, borderWidth: style.borderTopWidth, adjust: style.getPropertyValue("forced-color-adjust") }
  })

/** A system colour as this browser resolves it, read off a probe the forced palette leaves alone. */
const systemColour = (page: Page, name: string) =>
  page.evaluate((keyword) => {
    const probe = document.createElement("i")
    probe.style.cssText = `forced-color-adjust: none; background-color: ${keyword};`
    document.body.appendChild(probe)
    const value = getComputedStyle(probe).backgroundColor
    probe.remove()
    return value
  }, name)

test.describe("forced colours (W2-36, Δ-118)", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" })
    await page.setViewportSize({ width: 1280, height: 900 })
  })

  test("the selected tab is filled with Highlight; every tab keeps an edge", async ({ page }) => {
    const bench = await openWorkbench(page, "component=tabs&design=operations&theme=light")
    expect(await page.evaluate(() => matchMedia("(forced-colors: active)").matches)).toBe(true)
    const highlight = await systemColour(page, "Highlight")
    const tabs = bench.locator('td[data-wb-cell][data-wb-kind="react"][data-state="rest"] [role="tab"]')
    const selected = await paint(tabs.and(page.locator('[data-state="active"]')).first())
    const other = await paint(tabs.and(page.locator('[data-state="inactive"]')).first())
    expect(selected.background).toBe(highlight)
    expect(other.background).not.toBe(highlight)
    expect(selected.color).not.toBe(other.color)
    expect(parseFloat(other.borderWidth)).toBeGreaterThan(0)
  })

  test("a selected tab stays Highlight while hovered, pressed and focused; a disabled one is underlined, never a fill", async ({ page }) => {
    const bench = await openWorkbench(page, "component=tabs&design=operations&theme=light")
    const highlight = await systemColour(page, "Highlight")
    const highlightText = await systemColour(page, "HighlightText")
    // The workbench forces hover, pressed and focus visible on their cells; once the palette is off
    // for the selected tab, those states' own colours would show under HighlightText.
    for (const state of ["hover", "pressed", "focus-visible"]) {
      const tab = bench.locator(`td[data-wb-cell][data-wb-kind="react"][data-state="${state}"] [role="tab"][data-state="active"]`).first()
      const drawn = await paint(tab)
      expect(drawn.background, `selected tab, ${state}`).toBe(highlight)
      expect(drawn.color, `selected tab, ${state}`).toBe(highlightText)
    }
    const disabled = bench.locator('td[data-wb-cell][data-wb-kind="react"][data-state="disabled"] [role="tab"][data-state="active"]').first()
    const drawn = await paint(disabled)
    expect(drawn.background).not.toBe(highlight)
    expect(await disabled.evaluate((node) => getComputedStyle(node).textDecorationLine)).toContain("underline")
  })

  test("a pressed toggle Button and a pressed ud-btn are filled with Highlight; a rest one draws an edge", async ({ page }) => {
    await openPage(page, "system", "operations", "light", "desktop")
    const highlight = await systemColour(page, "Highlight")
    await page.evaluate(() => {
      const host = document.createElement("div")
      host.id = "forced-static"
      host.innerHTML =
        '<button type="button" class="ud-btn ud-btn-ghost" aria-pressed="true">On</button>' +
        '<button type="button" class="ud-btn ud-btn-ghost" aria-pressed="false">Off</button>'
      document.querySelector(".showcase-embed")!.appendChild(host)
    })
    const pressed = await paint(page.getByRole("button", { name: "Pressed action" }))
    const rest = await paint(page.getByRole("button", { name: "Compare profiles" }))
    expect(pressed.background).toBe(highlight)
    expect(rest.background).not.toBe(highlight)
    expect(parseFloat(rest.borderWidth), "a secondary Button keeps an edge where its fill is gone").toBeGreaterThan(0)
    const on = await paint(page.locator("#forced-static button").first())
    const off = await paint(page.locator("#forced-static button").nth(1))
    expect(on.background).toBe(highlight)
    // Hovered and pressed, the toggle keeps its Highlight fill, React and static alike.
    for (const button of [page.getByRole("button", { name: "Pressed action" }), page.locator("#forced-static button").first()]) {
      await button.hover()
      await page.mouse.down()
      expect((await paint(button)).background, "pressed while held").toBe(highlight)
      await page.mouse.up()
      await page.mouse.move(0, 0)
    }
    expect(off.background).not.toBe(highlight)
    expect(parseFloat(off.borderWidth)).toBeGreaterThan(0)
  })

  test("the current NavItem and ud-nav-item, and ud-pagination's current page, are filled with Highlight", async ({ page }) => {
    let bench = await openWorkbench(page, "component=nav-item&design=operations&theme=light")
    const highlight = await systemColour(page, "Highlight")
    for (const kind of ["react", "static"] as const) {
      const current = bench.locator(`td[data-wb-cell][data-wb-kind="${kind}"][data-state="rest"] [aria-current="page"]`).first()
      const plain = bench.locator(`td[data-wb-cell][data-wb-kind="${kind}"][data-state="rest"] :is(button, a):not([aria-current])`).first()
      expect((await paint(current)).background, `${kind} current`).toBe(highlight)
      expect((await paint(plain)).background, `${kind} rest`).not.toBe(highlight)
    }
    bench = await openWorkbench(page, "component=pagination&design=operations&theme=light")
    const page2 = bench.locator('.ud-pagination > a[aria-current="page"]').first()
    const other = bench.locator('.ud-pagination > a[href]:not([aria-current])').first()
    expect((await paint(page2)).background).toBe(highlight)
    expect((await paint(other)).background).not.toBe(highlight)
  })

  test("an open Dialog keeps its edge, in operations too, where --overlay-border is transparent", async ({ page }) => {
    for (const design of ["operations", "presentation"] as const) {
      await page.goto(`/fixtures.html?fixture=dialogs&design=${design}`)
      await page.getByTestId("open-md").click()
      const dialog = page.getByTestId("dialog-md")
      await expect(dialog).toBeVisible()
      const look = await paint(dialog)
      expect(parseFloat(look.borderWidth), design).toBeGreaterThanOrEqual(1)
      expect(look.border, `${design}: the edge is painted, not transparent`).not.toBe("rgba(0, 0, 0, 0)")
      expect(look.border).not.toBe(look.background)
      await page.keyboard.press("Escape")
    }
    // The static twin: ud-dialog draws the same edge.
    await openPage(page, "system", "operations", "light", "desktop")
    const edge = await page.evaluate(() => {
      const dialog = document.createElement("dialog")
      dialog.className = "ud-dialog"
      dialog.textContent = "Edge"
      document.body.appendChild(dialog)
      dialog.showModal()
      const style = getComputedStyle(dialog)
      const value = { width: style.borderTopWidth, colour: style.borderTopColor, background: style.backgroundColor }
      dialog.close()
      dialog.remove()
      return value
    })
    expect(parseFloat(edge.width)).toBeGreaterThanOrEqual(1)
    expect(edge.colour).not.toBe("rgba(0, 0, 0, 0)")
    expect(edge.colour).not.toBe(edge.background)
  })
})

test.describe("forced colours: the highlighted option (wave 2 fix 4)", () => {
  // The focus stays in the search, so the highlighted option is a cursor, never :focus-visible, and
  // the forced palette drops its hover fill. It draws a solid Highlight outline instead.
  test("the Picker's highlighted option has a solid outline in Highlight; the others none", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" })
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto("/fixtures.html?fixture=overlay-nesting&host=none&widget=picker")
    const trigger = page.getByTestId("widget-trigger")
    await expect(trigger).toBeVisible({ timeout: 30_000 })
    const highlight = await systemColour(page, "Highlight")
    await trigger.focus()
    await page.keyboard.press("Enter")
    const popup = page.locator('[data-slot="picker-content"]')
    await expect(popup).toBeVisible()
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("ArrowDown")
    const outline = (option: Locator) =>
      option.evaluate((node) => {
        const style = getComputedStyle(node)
        return { style: style.outlineStyle, width: style.outlineWidth, colour: style.outlineColor }
      })
    const lit = popup.locator('[data-slot="picker-option"][data-highlighted]')
    await expect(lit).toHaveCount(1)
    const drawn = await outline(lit)
    expect(drawn.style).toBe("solid")
    expect(parseFloat(drawn.width)).toBeGreaterThanOrEqual(2)
    expect(drawn.colour).toBe(highlight)
    const rest = await outline(popup.locator('[data-slot="picker-option"]:not([data-highlighted])').first())
    expect(rest.style).toBe("none")
  })
})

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
    // #474036, operations dark's --border-color.
    expect(edges.dark.colour).toBe("rgb(71, 64, 54)")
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
