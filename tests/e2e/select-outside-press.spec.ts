import { expect, test, type Page } from "@playwright/test"
import { goto } from "./navigate"

// W5-13 (Δ-S2f proposed): R69. An open Select is modal (Base UI's default since v5.0.0, as Radix's was):
// the press that closes it never reaches the control under it. A mouse click and a touch tap outside an
// open Select close the list and leave the button under the press untouched, in Chromium with a mouse
// and with touch emulation (375, isMobile). Radix did it with pointer-events: none on <body>; Base UI
// with a backdrop of its own under the list (tests/e2e/showcase.spec.ts, D-110).

const FIXTURE = "/fixtures.html?fixture=overlay-nesting&host=none&widget=select"

/** Counts every press the button under the list receives, from the press's start to its click. */
async function watchPresses(page: Page, testId: string) {
  await page.evaluate((id) => {
    const target = document.querySelector(`[data-testid="${id}"]`)!
    const seen = { pointerdown: 0, click: 0, focus: 0 }
    ;(window as unknown as { udPresses: typeof seen }).udPresses = seen
    target.addEventListener("pointerdown", () => (seen.pointerdown += 1))
    target.addEventListener("click", () => (seen.click += 1))
    target.addEventListener("focus", () => (seen.focus += 1))
  }, testId)
  return () => page.evaluate(() => (window as unknown as { udPresses: { pointerdown: number; click: number; focus: number } }).udPresses)
}

/** The centre of the Before button, above the select's trigger, which the open list does not cover. */
async function pointOnBefore(page: Page) {
  const box = (await page.getByTestId("before").boundingBox())!
  const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  const covered = await page.evaluate(({ x, y }) => {
    const list = document.querySelector('[data-testid="widget-popup"]')?.getBoundingClientRect()
    return Boolean(list && x >= list.left && x <= list.right && y >= list.top && y <= list.bottom)
  }, point)
  expect(covered, "the press lands outside the open list").toBe(false)
  return point
}

test.describe("a press outside an open Select (R69)", () => {
  test("a mouse click outside closes the list and never activates the button under it", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await goto(page, FIXTURE)
    const presses = await watchPresses(page, "before")
    await page.getByTestId("widget-trigger").click()
    await expect(page.getByRole("listbox")).toBeVisible()
    const point = await pointOnBefore(page)
    await page.mouse.click(point.x, point.y)
    await expect(page.getByRole("listbox")).toHaveCount(0)
    expect(await presses(), "the button under the click got no press, no click and no focus").toEqual({ pointerdown: 0, click: 0, focus: 0 })
    await expect(page.getByTestId("widget-ran")).toHaveText("0")
    // The next click reaches it: only the closing press is held.
    await page.mouse.click(point.x, point.y)
    expect((await presses()).click).toBe(1)
  })

  test.describe("with touch", () => {
    test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })

    test("a tap outside closes the list and never activates the button under it", async ({ page }) => {
      await goto(page, FIXTURE)
      const presses = await watchPresses(page, "before")
      await page.getByTestId("widget-trigger").tap()
      await expect(page.getByRole("listbox")).toBeVisible()
      const point = await pointOnBefore(page)
      await page.touchscreen.tap(point.x, point.y)
      await expect(page.getByRole("listbox")).toHaveCount(0)
      // A tap's click comes after its touchend: give it the time a slow page takes.
      await page.waitForTimeout(400)
      expect(await presses(), "the button under the tap got no press, no click and no focus").toEqual({ pointerdown: 0, click: 0, focus: 0 })
      await expect(page.getByTestId("widget-ran")).toHaveText("0")
      await page.touchscreen.tap(point.x, point.y)
      await expect.poll(async () => (await presses()).click).toBe(1)
    })
  })
})
