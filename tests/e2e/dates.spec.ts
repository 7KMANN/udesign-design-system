import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

// Wave 4 slice 3 (W4-17 to W4-20; D-100, D-102, Δ-203 to Δ-205 proposed): the DatePicker by the
// keyboard (the field, the month's keys, Monday first, Escape and the focus going back), its phone form
// at 375, the TimeField's keys and its invalid time, the Breadcrumbs' phone rule, AppShellHeader's
// two layouts, and axe on each, in Chromium. Each page is a workbench frame opened on its own
// (?wbframe=), so its width is the window's; the page keeps the component's other examples in a
// hidden copy, so a ready selector asks for the visible one. Every example reads today as Friday 11 December 2026.

type Design = "operations" | "presentation"
type Theme = "light" | "dark"

const frame = (component: string, example: string, design: Design = "operations", theme: Theme = "light") =>
  `/?embed=1&page=system&design=${design}&theme=${theme}&viewport=desktop&tokens=current&component=${component}&wbframe=${encodeURIComponent(`${component}:${example}`)}`

async function openFrame(page: Page, component: string, example: string, width: number, ready: string, design: Design = "operations", theme: Theme = "light") {
  await page.setViewportSize({ width, height: width < 768 ? 812 : 900 })
  await page.goto(frame(component, example, design, theme))
  await expect(page.locator(ready).first()).toBeVisible({ timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
}

/** The focused element's accessible label, else its text. */
const focused = (page: Page) =>
  page.evaluate(() => {
    const element = document.activeElement
    return (element?.getAttribute("aria-label") ?? element?.getAttribute("data-testid") ?? element?.textContent ?? "").trim()
  })

// A frame page is one example alone, with no main landmark, h1 or regions of its own: the same three
// rules workbench-coverage.spec.ts turns off for a frame.
const FRAME_RULES_OFF = ["landmark-one-main", "page-has-heading-one", "region"]

const axeViolations = async (page: Page, include?: string) => {
  const builder = new AxeBuilder({ page }).disableRules(FRAME_RULES_OFF)
  const result = await (include ? builder.include(include) : builder).analyze()
  return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)
}

test.describe("DatePicker by the keyboard (W4-17)", () => {
  test.beforeEach(async ({ page }) => {
    await openFrame(page, "date-picker", "Live, in a form", 1280, '[data-testid="date-field"]')
  })

  const popup = (page: Page) => page.getByRole("dialog", { name: /^Choisir une/ })
  const field = (page: Page) => popup(page).getByRole("textbox", { name: "Saisir une date" })
  const trigger = (page: Page) => page.getByTestId("date-field")

  test("Enter opens with the focus in the field; a typed date reads on the live line; Enter takes it and the focus goes back", async ({ page }) => {
    await trigger(page).focus()
    await page.keyboard.press("Enter")
    await expect(popup(page)).toBeVisible()
    await expect(field(page)).toBeFocused()
    await expect(popup(page).locator('[data-slot="date-picker-parsed"]')).toHaveText("Essayez\u00a0: demain, ven., 19 déc.")
    await page.keyboard.type("demain")
    await expect(popup(page).locator('[data-slot="date-picker-parsed"]')).toHaveText("samedi 12 décembre 2026")
    await page.keyboard.press("Enter")
    await expect(popup(page)).toHaveCount(0)
    await expect(trigger(page)).toBeFocused()
    await expect(trigger(page)).toHaveAccessibleName("Livraison : samedi 12 décembre 2026")
    await expect(trigger(page)).toHaveText(/Demain/)
  })

  test("a date it cannot read stays, says so and Enter does nothing", async ({ page }) => {
    await trigger(page).focus()
    await page.keyboard.press("Enter")
    await page.keyboard.type("la semaine des quatre jeudis")
    await expect(popup(page).locator('[data-slot="date-picker-parsed"]')).toHaveText("Date non reconnue")
    await expect(field(page)).toHaveAttribute("aria-invalid", "true")
    await page.keyboard.press("Enter")
    await expect(popup(page)).toBeVisible()
    await expect(trigger(page)).toHaveAccessibleName("Livraison : samedi 19 décembre 2026")
  })

  test("in the month: ArrowDown from the field, the arrows by day and week, Home and End on a Monday week, Page Up and Down by month, Shift by year, Enter picks", async ({ page }) => {
    await trigger(page).focus()
    await page.keyboard.press("Enter")
    await expect(field(page)).toBeFocused()
    // The weeks start on Monday.
    await expect(popup(page).locator("thead th").first()).toHaveAttribute("aria-label", /^lundi$/i)
    await page.keyboard.press("ArrowDown")
    await expect.poll(() => focused(page)).toBe("samedi 19 décembre 2026, choisi")
    const steps: [string, string][] = [
      ["ArrowRight", "dimanche 20 décembre 2026"],
      ["ArrowDown", "dimanche 27 décembre 2026"],
      ["ArrowLeft", "samedi 26 décembre 2026"],
      ["ArrowUp", "samedi 19 décembre 2026, choisi"],
      ["Home", "lundi 14 décembre 2026"],
      ["End", "dimanche 20 décembre 2026"],
      ["PageDown", "mercredi 20 janvier 2027"],
      ["PageUp", "dimanche 20 décembre 2026"],
      ["Shift+PageDown", "lundi 20 décembre 2027"],
      ["Shift+PageUp", "dimanche 20 décembre 2026"],
    ]
    for (const [key, name] of steps) {
      await page.keyboard.press(key)
      await expect.poll(() => focused(page), key).toBe(name)
    }
    // Today is ringed and bold; the chosen day is the selected role.
    const today = popup(page).getByRole("button", { name: "vendredi 11 décembre 2026, aujourd'hui" })
    expect(await today.evaluate((el) => getComputedStyle(el).fontWeight)).toBe("600")
    expect(await today.evaluate((el) => getComputedStyle(el).boxShadow)).toContain("inset")
    await page.keyboard.press("Enter")
    await expect(popup(page)).toHaveCount(0)
    await expect(trigger(page)).toBeFocused()
    await expect(trigger(page)).toHaveAccessibleName("Livraison : dimanche 20 décembre 2026")
  })

  test("Space picks a day too, and Escape closes from the field or the month with the value kept", async ({ page }) => {
    for (const where of ["field", "month"]) {
      await trigger(page).focus()
      await page.keyboard.press("Enter")
      await expect(field(page)).toBeFocused()
      if (where === "month") await page.keyboard.press("ArrowDown")
      await page.keyboard.press("Escape")
      await expect(popup(page)).toHaveCount(0)
      await expect(trigger(page), `Escape from the ${where}`).toBeFocused()
      await expect(trigger(page)).toHaveAccessibleName("Livraison : samedi 19 décembre 2026")
    }
    await page.keyboard.press("Enter")
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("ArrowRight")
    await page.keyboard.press(" ")
    await expect(popup(page)).toHaveCount(0)
    await expect(trigger(page)).toHaveAccessibleName("Livraison : dimanche 20 décembre 2026")
  })

  test("Tab runs the field, the four presets, the month buttons, the month (one stop) and Effacer; a preset applies", async ({ page }) => {
    await trigger(page).focus()
    await page.keyboard.press("Enter")
    await expect(field(page)).toBeFocused()
    const order: string[] = []
    for (let i = 0; i < 8; i += 1) {
      await page.keyboard.press("Tab")
      order.push(await focused(page))
    }
    expect(order).toEqual(["Aujourd'hui", "Demain", "Lundi prochain", "Dans 1 semaine", "Mois précédent", "Mois suivant", "samedi 19 décembre 2026, choisi", "Effacer"])
    // Back from Effacer: the month, the two month buttons, Dans 1 semaine, Lundi prochain.
    for (let i = 0; i < 5; i += 1) await page.keyboard.press("Shift+Tab")
    await expect.poll(() => focused(page)).toBe("Lundi prochain")
    await page.keyboard.press("Enter")
    await expect(popup(page)).toHaveCount(0)
    await expect(trigger(page)).toBeFocused()
    await expect(trigger(page)).toHaveAccessibleName("Livraison : lundi 14 décembre 2026")
  })

  test("a press on the backdrop closes it without a change; a press on a day applies it", async ({ page }) => {
    await trigger(page).click()
    await expect(popup(page)).toBeVisible()
    await page.mouse.click(1200, 860)
    await expect(popup(page)).toHaveCount(0)
    await expect(trigger(page)).toHaveAccessibleName("Livraison : samedi 19 décembre 2026")
    await trigger(page).click()
    await popup(page).getByRole("button", { name: "mercredi 23 décembre 2026" }).click()
    await expect(popup(page)).toHaveCount(0)
    await expect(trigger(page)).toHaveAccessibleName("Livraison : mercredi 23 décembre 2026")
  })

  test("an instant keeps its time on a new day; Effacer empties it", async ({ page }) => {
    const instant = page.getByTestId("date-instant")
    await expect(instant).toHaveAccessibleName("Début : mardi 15 décembre 2026, 14 h 30")
    await instant.click()
    await popup(page).getByRole("button", { name: "Demain" }).click()
    await expect(instant).toHaveAccessibleName("Début : samedi 12 décembre 2026, 14 h 30")
    await instant.click()
    await popup(page).getByRole("button", { name: "Effacer" }).click()
    await expect(instant).toHaveAccessibleName("Début : aucune")
    await expect(instant).toHaveText(/Ajouter une date/)
  })

  test("the cells are --control-height: 32 on a mouse in operations, 44 in presentation", async ({ page }) => {
    // The popup slides in by 4px as it opens; a box read mid-slide comes back a hair off (44.00003,
    // 43.99997), so each height is read until the slide has ended.
    const dayHeight = async () => (await popup(page).getByRole("button", { name: "mercredi 23 décembre 2026" }).boundingBox())?.height
    await trigger(page).click()
    await expect.poll(dayHeight).toBe(32)
    await page.keyboard.press("Escape")
    await openFrame(page, "date-picker", "Live, in a form", 1280, '[data-testid="date-field"]', "presentation")
    await trigger(page).click()
    await expect.poll(dayHeight).toBe(44)
  })

  for (const [design, theme] of [["operations", "light"], ["operations", "dark"], ["presentation", "light"], ["presentation", "dark"]] as const) {
    test(`passes axe closed and open, ${design} ${theme}`, async ({ page }) => {
      await openFrame(page, "date-picker", "Live, in a form", 1280, '[data-testid="date-field"]', design, theme)
      expect(await axeViolations(page), "closed").toEqual([])
      await page.getByTestId("date-chip").click()
      await expect(popup(page)).toBeVisible()
      await page.keyboard.type("lundi")
      expect(await axeViolations(page, '[data-slot="date-picker-content"]'), "open").toEqual([])
    })
  }
})

test.describe("DatePicker on a phone (Δ-203)", () => {
  test("at 375 it opens on the bottom edge, its days 44 high, the focus on the month, not the field", async ({ page }) => {
    await openFrame(page, "date-picker", "Live, in a form", 375, '[data-testid="date-chip"]')
    const chip = page.getByTestId("date-chip")
    await expect(chip).toHaveAccessibleName("Échéance : mercredi 9 décembre 2026, en retard")
    await chip.click()
    const popup = page.getByRole("dialog", { name: "Choisir une échéance" })
    await expect(popup).toBeVisible()
    await expect.poll(() => focused(page)).toBe("mercredi 9 décembre 2026, choisi")
    await expect(popup.getByRole("textbox")).not.toBeFocused()
    await expect.poll(async () => {
      const box = (await popup.boundingBox())!
      return Math.round(box.y + box.height)
    }).toBe(812)
    const box = (await popup.boundingBox())!
    expect(box.width).toBe(375)
    // Effacer sits with the presets, above the month, so it is on screen with no scroll (question 126, b).
    const clear = popup.getByRole("button", { name: "Effacer" })
    await expect(clear).toBeVisible()
    await expect(clear).toBeInViewport({ ratio: 1 })
    expect(await clear.evaluate((node) => Boolean(node.closest('[data-slot="date-picker-presets"]')))).toBe(true)
    for (const day of await popup.locator('[data-slot="date-picker-calendar"] td button').all()) {
      const size = (await day.boundingBox())!
      expect(size.height).toBeGreaterThanOrEqual(44)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    expect(await axeViolations(page, '[data-slot="date-picker-content"]')).toEqual([])
    await page.keyboard.press("ArrowRight")
    await page.keyboard.press("Enter")
    await expect(popup).toHaveCount(0)
    await expect(chip).toHaveAccessibleName("Échéance : jeudi 10 décembre 2026, en retard")
  })
})

test.describe("TimeField by the keyboard (W4-18)", () => {
  const input = (page: Page) => page.getByRole("combobox", { name: "Début" })
  const list = (page: Page) => page.getByRole("listbox", { name: "Heures" })
  const highlighted = (page: Page) => list(page).locator("[data-highlighted]").first().innerText()

  test.beforeEach(async ({ page }) => {
    await openFrame(page, "time-field", "Live, in a form", 1280, '[data-testid="time-live"]')
  })

  test("a typed time is saved on Tab, shown the French way", async ({ page }) => {
    await expect(input(page)).toHaveValue("10 h 20")
    await input(page).fill("")
    await input(page).pressSequentially("16h40")
    await page.keyboard.press("Tab")
    await expect(page.getByTestId("after")).toBeFocused()
    await expect(input(page)).toHaveValue("16 h 40")
    await expect(list(page)).toHaveCount(0)
  })

  test("ArrowDown opens the steps on the nearest, the arrows move, Enter picks, Escape puts the saved time back", async ({ page }) => {
    await input(page).focus()
    await page.keyboard.press("ArrowDown")
    await expect(list(page)).toBeVisible()
    await expect.poll(() => highlighted(page)).toBe("10 h 15")
    await expect(list(page).getByRole("option").first()).toHaveText("7 h 00")
    await expect(list(page).getByRole("option").last()).toHaveText("18 h 00")
    await page.keyboard.press("ArrowDown")
    await expect.poll(() => highlighted(page)).toBe("10 h 30")
    await page.keyboard.press("Enter")
    await expect(list(page)).toHaveCount(0)
    await expect(input(page)).toHaveValue("10 h 30")
    await input(page).fill("")
    await input(page).pressSequentially("15h")
    await page.keyboard.press("Escape")
    await expect(input(page)).toHaveValue("10 h 30")
  })

  test("a time it cannot read, or out of range, stays with aria-invalid and says so", async ({ page }) => {
    await input(page).fill("")
    await input(page).pressSequentially("plus tard")
    await page.keyboard.press("Tab")
    await expect(input(page)).toHaveValue("plus tard")
    await expect(input(page)).toHaveAttribute("aria-invalid", "true")
    await expect(input(page)).toHaveAccessibleDescription("Heure non reconnue")
    await input(page).fill("")
    await input(page).pressSequentially("20h")
    await page.keyboard.press("Tab")
    await expect(input(page)).toHaveAccessibleDescription("Entre 7 h 00 et 18 h 00")
    expect(await axeViolations(page)).toEqual([])
  })

  test("at 375 the field and its steps are 44 high and the list opens under the field", async ({ page }) => {
    await openFrame(page, "time-field", "Live, in a form", 375, '[data-testid="time-live"]')
    const field = (await input(page).boundingBox())!
    expect(field.height).toBeGreaterThanOrEqual(44)
    await input(page).click()
    await expect(list(page)).toBeVisible()
    const box = (await list(page).boundingBox())!
    expect(box.y).toBeGreaterThan(field.y + field.height - 1)
    for (const option of (await list(page).getByRole("option").all()).slice(0, 4)) expect((await option.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    expect(await axeViolations(page, '[data-slot="time-field-content"]')).toEqual([])
  })
})

test.describe("Breadcrumbs (W4-19)", () => {
  const crumbs = (page: Page) => page.getByRole("navigation", { name: "Fil d'Ariane" })
  const visible = (nav: Locator) => nav.locator("li").evaluateAll((items) => items.filter((li) => getComputedStyle(li).display !== "none").map((li) => li.textContent))

  test("from 768px: the whole trail on one line, the separators drawn, the chevron beside its crumb", async ({ page }) => {
    await openFrame(page, "breadcrumbs", "Phone, 375px", 1280, "nav.ud-breadcrumbs:visible")
    const nav = crumbs(page)
    expect(await visible(nav)).toEqual(["Commandes", "En production", "J-2418 Casquettes brodées"])
    const separator = await nav.locator("li").nth(1).evaluate((li) => getComputedStyle(li, "::before").content)
    expect(separator).toMatch(/"\/"/)
    const boxes = await nav.locator("li").evaluateAll((items) => items.map((li) => Math.round(li.getBoundingClientRect().top)))
    expect(new Set(boxes).size, "one line").toBe(1)
    const current = nav.locator('[aria-current="page"]')
    const ink = await page.evaluate(() => getComputedStyle(document.body).color)
    expect(await current.evaluate((el) => getComputedStyle(el).color)).toBe(ink)
    const chevron = nav.getByRole("button", { name: "Autres vues : En production" })
    await expect(chevron).toBeVisible()
    await chevron.click()
    await expect(page.getByRole("menuitem", { name: "En retard" })).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(chevron).toBeFocused()
    expect(await axeViolations(page)).toEqual([])
  })

  test("under 768px only the parent shows, as a way back, 44 high, and the chevron hides", async ({ page }) => {
    await openFrame(page, "breadcrumbs", "Phone, 375px", 375, "nav.ud-breadcrumbs:visible")
    const nav = crumbs(page)
    expect(await visible(nav)).toEqual(["En production"])
    const back = nav.getByRole("link", { name: "En production" })
    await expect(back).toBeVisible()
    // The back mark is lucide's ChevronLeft as a 1rem mask, never a text arrow (Kaleb, w4-record-top).
    const backMark = await back.evaluate((a) => {
      const mark = getComputedStyle(a, "::before")
      return { content: mark.content, width: mark.width, height: mark.height, mask: mark.maskImage || mark.getPropertyValue("-webkit-mask-image") }
    })
    expect(backMark.content).toBe('""')
    expect(backMark).toMatchObject({ width: "16px", height: "16px" })
    expect(backMark.mask).toContain("m15 18-6-6 6-6")
    expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    await expect(nav.getByRole("button", { name: "Autres vues : En production" })).toBeHidden()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    expect(await axeViolations(page)).toEqual([])
  })
})

test.describe("AppShellHeader (W4-20)", () => {
  test("from 768px: crumbs, actions and the accent on one row, the title under them, the tabs last with no rule of the header's own", async ({ page }) => {
    await openFrame(page, "app-shell-header", "Record, 1280px", 1280, '[data-slot="app-shell-header"]')
    const header = page.locator('[data-slot="app-shell-header"]')
    const top = async (slot: string) => (await header.locator(`[data-slot="app-shell-header-${slot}"]`).boundingBox())!
    const [crumbs, actions, accent, heading, tabs] = [await top("breadcrumbs"), await top("actions"), await top("accent"), await top("heading"), await top("tabs")]
    expect(Math.abs(accent.y + accent.height / 2 - (crumbs.y + crumbs.height / 2))).toBeLessThan(2)
    expect(accent.x).toBeGreaterThan(actions.x)
    expect(heading.y).toBeGreaterThanOrEqual(crumbs.y + crumbs.height - 1)
    expect(tabs.y).toBeGreaterThanOrEqual(heading.y + heading.height - 1)
    await expect(page.getByRole("heading", { level: 1, name: "48 casquettes brodées" })).toBeVisible()
    expect(await page.getByRole("heading", { level: 1 }).evaluate((h) => [getComputedStyle(h).fontSize, getComputedStyle(h).fontWeight])).toEqual(["20px", "600"])
    expect(await header.evaluate((el) => getComputedStyle(el).borderBottomWidth)).toBe("0px")
    expect(await axeViolations(page)).toEqual([])
  })

  test("under 768px the accent goes full width under the title, and nothing scrolls sideways", async ({ page }) => {
    await openFrame(page, "app-shell-header", "Record, 375px", 375, '[data-slot="app-shell-header"]')
    const header = page.locator('[data-slot="app-shell-header"]')
    const accent = (await header.getByRole("button", { name: "Facturer" }).boundingBox())!
    const heading = (await header.locator('[data-slot="app-shell-header-heading"]').boundingBox())!
    const box = (await header.boundingBox())!
    expect(accent.y).toBeGreaterThanOrEqual(heading.y + heading.height - 1)
    expect(accent.width).toBeGreaterThan(box.width - 40)
    expect(accent.height).toBeGreaterThanOrEqual(44)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    expect(await axeViolations(page)).toEqual([])
  })
})
