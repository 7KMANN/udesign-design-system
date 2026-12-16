import { expect, test, type BrowserName, type Page } from "@playwright/test"

// Wave 4 slice 5 (W4-32, Δ-213 proposed): the peek, its drawer, the DatePicker and the TimeField in
// one engine, at 1280 and at 375, on the ops pages. One engine per spec file
// (wave4-engines-<engine>.spec.ts), each with a top-level test.use({ browserName }), as
// static-product.ts does. The keys these parts answer are checked in Chromium (peek.spec.ts,
// dates.spec.ts, record.spec.ts); here the presses and the typed values, which every engine shares.
// Today is Friday 11 December 2026; J-2418 is due Friday the 18th, J-2431 Wednesday 13 January 2027.

async function openOps(page: Page, name: "ops-queue" | "ops-record", width: number) {
  await page.setViewportSize({ width, height: width < 768 ? 812 : 900 })
  const viewport = width < 768 ? "mobile" : "desktop"
  await page.goto(`/?embed=1&page=${name}&design=operations&theme=light&viewport=${viewport}&tokens=current`)
  await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
  await expect(page.locator('[data-slot="app-shell-header"]')).toBeVisible({ timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
}

const peek = (page: Page) => page.locator('[data-slot="peek"]')
const rows = (page: Page) => page.locator('#queue-list [data-slot="list-row-title"]')
const popup = (page: Page) => page.getByRole("dialog", { name: "Choose a due date" })

export function defineWave4Engines(engine: BrowserName) {
  test.describe(`wave 4 parts in ${engine}`, () => {
    test("1280: the peek is docked beside the list; a press on a row moves it; Escape closes it", async ({ page }) => {
      await openOps(page, "ops-queue", 1280)
      await expect(peek(page)).toHaveAttribute("data-mode", "docked")
      expect(await peek(page).evaluate((node) => node.tagName)).toBe("ASIDE")
      await rows(page).nth(2).click()
      await expect(peek(page).locator('[data-slot="peek-title"]')).toHaveText(await rows(page).nth(2).innerText())
      await page.keyboard.press("Escape")
      await expect(peek(page)).toHaveCount(0)
    })

    test.describe("on touch", () => {
      // A phone's tap: a mouse under 768px gets the long press too (Δ-215), so a slow click on a loaded
      // machine can tick the row instead of opening it.
      test.use({ hasTouch: true })

      test("375: a tap on a row opens the full-height drawer; Close shuts it", async ({ page }) => {
        await openOps(page, "ops-queue", 375)
        const drawer = page.getByRole("dialog")
        // Firefox under Playwright's touch emulation sometimes sends a fresh page's first tap with no
        // click after it (pointer and touch events, then nothing), so the tap is tried again; the gap
        // is named in wave4-finish.spec.ts. A tap that does click opens the drawer at once.
        await expect(async () => {
          await rows(page).nth(1).tap()
          await expect(drawer).toBeVisible({ timeout: 2_000 })
        }).toPass({ timeout: 15_000 })
        await expect(drawer).toHaveAttribute("data-size", "full")
        await expect.poll(async () => Math.round((await drawer.boundingBox())!.width)).toBe(375)
        await drawer.getByRole("button", { name: "Close the preview" }).tap()
        await expect(drawer).toHaveCount(0)
      })
    })

    test("1280: the peek's due chip takes a typed day and a preset", async ({ page }) => {
      await openOps(page, "ops-queue", 1280)
      const chip = peek(page).getByTestId("peek-due")
      await chip.click()
      await expect(popup(page)).toBeVisible()
      await popup(page).getByRole("textbox", { name: "Type a date" }).fill("demain")
      await page.keyboard.press("Enter")
      await expect(popup(page)).toHaveCount(0)
      await expect(chip).toHaveAccessibleName(/^Due: Saturday, December 12, 2026/)
      await chip.click()
      await popup(page).getByRole("button", { name: "Next Monday" }).click()
      await expect(chip).toHaveAccessibleName(/^Due: Monday, December 14, 2026/)
    })

    test("375: the record's due date opens on the bottom edge and a pressed day applies", async ({ page }) => {
      await openOps(page, "ops-record", 375)
      await page.locator(".ud-record-side details > summary").click()
      const due = page.getByTestId("record-due")
      await due.click()
      await expect(popup(page)).toBeVisible()
      await expect.poll(async () => {
        const box = (await popup(page).boundingBox())!
        return Math.round(box.y + box.height)
      }).toBe(812)
      await popup(page).getByRole("button", { name: /^Thursday, January 14, 2027/ }).click()
      await expect(popup(page)).toHaveCount(0)
      await expect(due).toHaveAccessibleName(/^Due: Thursday, January 14, 2027/)
    })

    for (const width of [1280, 375]) {
      test(`${width}: the record's pickup time takes a typed time; one out of the hours stays and says why`, async ({ page }) => {
        await openOps(page, "ops-record", width)
        if (width < 768) await page.locator(".ud-record-side details > summary").click()
        const pickup = page.getByRole("combobox", { name: "Pickup time" })
        await pickup.click()
        await pickup.fill("14h30")
        await page.keyboard.press("Enter")
        await expect(pickup).toHaveValue("2:30 p.m.")
        await pickup.fill("19:00")
        await page.keyboard.press("Enter")
        await expect(pickup).toHaveAttribute("aria-invalid", "true")
      })
    }
  })
}
