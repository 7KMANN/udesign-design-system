import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"
import { NO_TOUCH_DRAG } from "./touch-reach"

// Wave 2 slice 3 (W2-19 to W2-23): the Toaster and its undo, ConfirmDialog, Dialog and Sheet motion,
// sizes and corners, the Drawer and the Tooltip, in the browser (D-77, D-80, D-81, D-82 proposed). The
// flows without timing are in tests/components/toast-and-confirm.test.tsx and undo-core.test.ts; the
// Drawer as a host for menus, pickers, a Select and Tooltip in tests/e2e/overlay-nesting.ts; the
// ops pages' actions in tests/e2e/ops-actions.spec.ts. The fixtures: showcase/src/fixtures-main.tsx.

async function openFixture(page: Page, name: "toasts" | "dialogs", extra = "") {
  await page.goto(`/fixtures.html?fixture=${name}${extra}`)
  await expect(page.getByTestId("page")).toBeVisible({ timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
}

/** Sets a token on <html>, as a product could: the toasts read it when they start. */
const setToken = (page: Page, name: string, value: string) => page.evaluate(([n, v]) => document.documentElement.style.setProperty(n, v), [name, value])

const toastNamed = (page: Page, title: string) => page.locator('[data-slot="toast"]', { has: page.locator('[data-slot="toast-title"]', { hasText: title }) })

/** Shown: not hidden by display or visibility (Δ-250: a control behind the front toast is hidden). */
const shown = (button: Locator) => button.evaluate((el) => el.checkVisibility({ visibilityProperty: true }))

/** Milliseconds from now until the locator leaves the page. */
async function msUntilGone(locator: Locator, timeout = 15_000): Promise<number> {
  const started = Date.now()
  await expect(locator).toHaveCount(0, { timeout })
  return Date.now() - started
}

/**
 * Opens the fixture on Playwright's clock, paused once the page has loaded (wave 2 open issue 4). The
 * two "every timer waits" tests give each toast 1s and then put the pointer or the focus on the toasts.
 * Under the full suite's load the second click alone took 0.9s, so the first toast's second had run
 * out before the pointer or the focus arrived, and the toast was gone: the test never gave the pause a
 * chance. On the paused clock the toasts mount (sonner adds them on a timer, so the test moves the
 * clock 20ms) and their timers start, but none moves until clock.resume(), which the tests call once
 * the pointer or the focus is on the toasts. From there the time is real again and the checks are the
 * ones they were.
 */
async function openOnPausedClock(page: Page) {
  await page.clock.install({ time: new Date("2026-12-13T08:00:00") })
  await openFixture(page, "toasts")
  await page.clock.pauseAt(new Date("2026-12-13T08:10:00"))
}

/**
 * Waits for the element, then for every animation on it to end. Polled, never awaited (wave 2 open
 * issue 4): a page that stops drawing on a loaded machine never finishes an animation, and an awaited
 * `finished` then holds the test to its 300s, where a poll fails at the expect's own timeout, saying
 * what it waited for (overlay-nesting.ts, animationsRunning). A spinner's animation, which never ends,
 * and a paused one are left out.
 */
async function settle(locator: Locator) {
  await expect(locator, "it is there").toBeAttached()
  await expect
    .poll(
      () =>
        locator.evaluateAll(
          (elements) =>
            elements
              .flatMap((element) => element.getAnimations())
              .filter((animation) => animation.playState === "running" && animation.effect?.getComputedTiming().endTime !== Infinity).length,
        ),
      { message: "its animations run to their end" },
    )
    .toBe(0)
}

test.describe("Toaster (W2-19)", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await openFixture(page, "toasts")
  })

  test("ships 8s for an undo, 5s for a toast and 3s for a tick's hold, as tokens", async ({ page }) => {
    const read = await page.evaluate(() => {
      const root = getComputedStyle(document.documentElement)
      const task = document.createElement("div")
      task.dataset.scenario = "task"
      document.body.append(task)
      const hold = getComputedStyle(task).getPropertyValue("--task-undo-window").trim()
      task.remove()
      return { undo: root.getPropertyValue("--undo-window").trim(), toast: root.getPropertyValue("--toast-duration").trim(), hold }
    })
    expect(read).toEqual({ undo: "8s", toast: "5s", hold: "3s" })
  })

  test("a toast stays for --toast-duration and an undo for --undo-window, read from the tokens", async ({ page }) => {
    await setToken(page, "--toast-duration", "1s")
    await setToken(page, "--undo-window", "2s")
    await page.getByTestId("success").click()
    const success = msUntilGone(toastNamed(page, "Lien copié"))
    await page.getByTestId("undo").click()
    const undo = msUntilGone(toastNamed(page, "Commande archivée"))
    const [successMs, undoMs] = await Promise.all([success, undo])
    expect(successMs, "the success toast's time").toBeGreaterThanOrEqual(850)
    expect(successMs).toBeLessThan(2400)
    expect(undoMs, "the undo window").toBeGreaterThanOrEqual(1800)
    expect(undoMs).toBeLessThan(3600)
  })

  test("an error stays until it is closed", async ({ page }) => {
    await setToken(page, "--toast-duration", "500ms")
    await page.getByTestId("error").click()
    const error = toastNamed(page, "Impossible d'enregistrer")
    await expect(error).toBeVisible()
    await expect(error).toHaveAttribute("data-tone", "danger")
    await page.waitForTimeout(1500)
    await expect(error).toBeVisible()
    await error.getByRole("button", { name: "Fermer" }).click()
    await expect(error).toHaveCount(0)
  })

  test("every timer waits while the pointer is on the toasts", async ({ page }) => {
    await openOnPausedClock(page)
    await setToken(page, "--toast-duration", "1s")
    await setToken(page, "--undo-window", "1s")
    await page.getByTestId("success").click()
    await page.getByTestId("undo").click()
    await page.clock.runFor(20)
    const success = toastNamed(page, "Lien copié")
    const undo = toastNamed(page, "Commande archivée")
    await expect(success).toBeVisible()
    await undo.hover()
    await page.clock.resume()
    await page.waitForTimeout(2200)
    await expect(success).toHaveCount(1)
    await expect(undo).toBeVisible()
    await page.mouse.move(0, 0)
    await expect(undo).toHaveCount(0, { timeout: 4000 })
    await expect(success).toHaveCount(0, { timeout: 4000 })
  })

  test("every timer waits while the focus is in the toasts, which sonner alone does not do", async ({ page }) => {
    await openOnPausedClock(page)
    await setToken(page, "--toast-duration", "1s")
    await setToken(page, "--undo-window", "1s")
    await page.getByTestId("undo").click()
    await page.getByTestId("success").click()
    await page.clock.runFor(20)
    const undo = toastNamed(page, "Commande archivée")
    const success = toastNamed(page, "Lien copié")
    await expect(success).toBeVisible()
    // The focus goes in by the front toast: the one behind it holds no control until the stack
    // opens (Δ-250).
    await success.getByRole("button", { name: "Fermer" }).focus()
    await page.clock.resume()
    await page.waitForTimeout(2200)
    await expect(undo).toBeVisible()
    await expect(success).toHaveCount(1)
    await page.getByTestId("field").focus()
    await expect(undo).toHaveCount(0, { timeout: 4000 })
    await expect(success).toHaveCount(0, { timeout: 4000 })
  })

  test("shows 3 toasts at once; the others wait under them", async ({ page }) => {
    await page.getByTestId("many").click()
    await expect(page.locator("[data-sonner-toast]")).toHaveCount(5)
    await expect(page.locator('[data-sonner-toast][data-visible="true"]')).toHaveCount(3)
    const region = page.locator("section[aria-label='Notifications']")
    await expect(region).toHaveAttribute("aria-live", "polite")
    // Bottom end, 16px from the edges, 340 wide, at --z-toast.
    // Measured once the stack has settled: a toast moves into place on standard.
    const front = page.locator("[data-sonner-toast]").first()
    await expect.poll(async () => { const b = await front.boundingBox(); return 800 - (b!.y + b!.height) }).toBeCloseTo(16, 0)
    const box = await front.boundingBox()
    expect(box!.width).toBeCloseTo(340, 0)
    expect(1280 - (box!.x + box!.width)).toBeCloseTo(16, 0)
    expect(await page.locator("[data-sonner-toaster]").evaluate((el) => getComputedStyle(el).zIndex)).toBe("40")
  })

  test("Ctrl+Z puts the change back after its toast closed, and says Annulé", async ({ page }) => {
    await page.getByTestId("undo").click()
    await expect(page.getByTestId("ran")).toHaveText("1")
    const undo = toastNamed(page, "Commande archivée")
    await expect(undo.getByRole("button", { name: /Annuler/ })).toHaveAttribute("aria-keyshortcuts", "Control+Z Meta+Z")
    // v5.2.0 (P-18): no keycaps; the keys are the action's title, in the platform's words.
    await expect(undo.locator('[data-slot="kbd-group"]')).toHaveCount(0)
    await expect(undo.getByRole("button", { name: /Annuler/ })).toHaveAttribute("title", "Ctrl+Z")
    await undo.getByRole("button", { name: "Fermer" }).click()
    await expect(undo).toHaveCount(0)
    await page.keyboard.press("Control+z")
    await expect(page.getByTestId("ran")).toHaveText("0")
    const undone = toastNamed(page, "Annulé")
    await expect(undone).toBeVisible()
    await expect(undone).toContainText("Commande archivée")
    // Nothing left to undo: a second Ctrl+Z changes nothing.
    await page.keyboard.press("Control+z")
    await expect(page.getByTestId("ran")).toHaveText("0")
  })

  test("a text field keeps its own Ctrl+Z", async ({ page }) => {
    await page.getByTestId("undo").click()
    const field = page.getByTestId("field")
    await field.click()
    await page.keyboard.type("abc")
    await page.keyboard.press("Control+z")
    await expect(page.getByTestId("ran")).toHaveText("1")
    expect(await field.inputValue(), "the field's own undo ran").not.toBe("abc")
    // Outside the field the stack takes it.
    await page.getByTestId("page").click({ position: { x: 600, y: 400 } })
    await page.keyboard.press("Control+z")
    await expect(page.getByTestId("ran")).toHaveText("0")
  })

  test("an undo that fails says Impossible d'annuler and stays", async ({ page }) => {
    await setToken(page, "--toast-duration", "500ms")
    await page.getByTestId("undo-fail").click()
    await expect(toastNamed(page, "Commande déplacée")).toBeVisible()
    await page.keyboard.press("Control+z")
    const failed = toastNamed(page, "Impossible d'annuler")
    await expect(failed).toBeVisible()
    await expect(failed).toHaveAttribute("data-tone", "danger")
    await page.waitForTimeout(1500)
    await expect(failed).toBeVisible()
  })

  test("inside an open dialog the toast renders in its slot and can be closed", async ({ page }) => {
    await page.getByTestId("open-dialog").click()
    const dialog = page.getByRole("dialog", { name: "Partager la commande" })
    await expect(dialog).toBeVisible()
    await page.getByTestId("dialog-toast").click()
    const shown = toastNamed(page, "Lien copié")
    await expect(shown).toBeVisible()
    expect(await shown.evaluate((el) => Boolean(el.closest('[data-slot="overlay-toast-slot"]') && el.closest('[role="dialog"]')))).toBe(true)
    expect(await shown.evaluate((el) => Boolean(el.closest("[inert], [aria-hidden='true']")))).toBe(false)
    await shown.getByRole("button", { name: "Fermer" }).click()
    await expect(shown).toHaveCount(0)
    await expect(dialog).toBeVisible()
  })

  test("a tick's hold sends nothing until its 3s end, and nothing at all when undone inside it", async ({ page }) => {
    await page.getByTestId("hold").click()
    const hold = toastNamed(page, "Tâche terminée")
    await expect(hold).toHaveAttribute("data-scenario", "task")
    const bar = hold.locator('[data-slot="toast-countdown"]')
    await expect(bar).toBeVisible()
    expect(await bar.evaluate((el) => getComputedStyle(el).animationDuration)).toBe("3s")
    await page.keyboard.press("Control+z")
    await expect(page.getByTestId("ran")).toHaveText("0")
    await page.waitForTimeout(3600)
    await expect(page.getByTestId("sent")).toHaveText("0")

    await page.getByTestId("hold").click()
    await expect(page.getByTestId("sent")).toHaveText("0")
    await expect(page.getByTestId("sent")).toHaveText("1", { timeout: 6000 })
    await expect(page.getByTestId("ran")).toHaveText("1")
    await expect(toastNamed(page, "Tâche terminée")).toHaveCount(0, { timeout: 2000 })
  })

  test("no countdown outside a tick, no accent, no axe violation", async ({ page }) => {
    await page.getByTestId("undo").click()
    await page.getByTestId("success").click()
    await page.getByTestId("error").click()
    await expect(page.locator('[data-slot="toast"]')).toHaveCount(3)
    await expect(page.locator('[data-slot="toast-countdown"]')).toHaveCount(0)
    await expect(page.locator('[data-slot="toast"] [data-variant="default"]')).toHaveCount(0)
    const results = await new AxeBuilder({ page }).include("[data-sonner-toaster]").analyze()
    expect(results.violations).toEqual([])
  })

  test("at 375 the toast is the screen minus 32 wide and shows no keycaps", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })
    const page = await context.newPage()
    await openFixture(page, "toasts")
    await page.getByTestId("undo").tap()
    const undo = toastNamed(page, "Commande archivée")
    await expect(undo).toBeVisible()
    const box = await page.locator("[data-sonner-toast]").first().boundingBox()
    expect(box!.width).toBeCloseTo(375 - 32, 0)
    await expect(undo.locator('[data-slot="kbd-group"]')).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
    await context.close()
  })

  // Δ-250: sonner (unstyled) keeps every control of a toast collapsed behind the front one, scaled to
  // 0.95, so a dialog's toast slot held tappable closes under 44px; and its region was named while empty.
  test("inside an open dialog at 375 by touch, the toasts behind the front one hold no control, and each shown control is 44px (Δ-250)", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })
    const page = await context.newPage()
    await openFixture(page, "toasts")
    await page.getByTestId("open-dialog").tap()
    const dialog = page.getByTestId("dialog")
    await expect(dialog).toBeVisible()
    await page.getByTestId("dialog-three").tap()
    const toasts = dialog.locator("[data-sonner-toast]")
    await expect(toasts).toHaveCount(3)
    for (const toast of await toasts.all()) await settle(toast)
    const behind = await dialog.locator('[data-sonner-toast][data-front="false"] button').all()
    expect(behind.length).toBeGreaterThan(0)
    for (const button of behind) expect(await shown(button)).toBe(false)
    let measured = 0
    for (const button of await dialog.locator("[data-sonner-toast] button").all()) {
      if (!(await shown(button))) continue
      const box = (await button.boundingBox())!
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
      measured += 1
    }
    expect(measured).toBeGreaterThan(0)
    await context.close()
  })

  test("a lone toast in a dialog keeps its close shown, at 44px (Δ-250)", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })
    const page = await context.newPage()
    await openFixture(page, "toasts")
    await page.getByTestId("open-dialog").tap()
    const dialog = page.getByTestId("dialog")
    await expect(dialog).toBeVisible()
    await page.getByTestId("dialog-toast").tap()
    const lone = toastNamed(page, "Lien copié")
    await expect(lone).toBeVisible()
    await settle(dialog.locator("[data-sonner-toast]").first())
    const close = lone.getByRole("button", { name: "Fermer" })
    expect(await shown(close)).toBe(true)
    const box = (await close.boundingBox())!
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
    // Reachable: in view, above the dialog's content and not clipped by its scroll box, so a tap
    // (Playwright's, which waits until the close takes the touch) closes the toast.
    await expect(close).toBeInViewport()
    await close.tap()
    await expect(lone).toHaveCount(0)
    await expect(dialog).toBeVisible()
    await context.close()
  })

  test("the focus entering the toasts opens the stack (Δ-250)", async ({ page }) => {
    await page.getByTestId("many").click()
    await expect(page.locator('[data-sonner-toast][data-visible="true"]')).toHaveCount(3)
    await page.getByTestId("open-dialog").focus()
    await page.keyboard.press("Tab")
    expect(await page.evaluate(() => Boolean(document.activeElement?.closest("[data-sonner-toaster]")))).toBe(true)
    const toasts = page.locator("[data-sonner-toast]")
    await expect.poll(() => toasts.evaluateAll((all) => all.map((toast) => toast.getAttribute("data-expanded")))).toEqual(Array(5).fill("true"))
    for (const toast of await toasts.all()) await settle(toast)
    for (const close of await page.locator('[data-sonner-toast][data-visible="true"] [data-slot="toast-close"]').all()) expect(await shown(close)).toBe(true)
  })

  // sonner closes its stack whenever one toast is left, whatever holds the focus: a toast that then
  // arrives would put the focused control behind the front one, where it holds no control.
  test("the stack stays open while the focus is in it, after a toast leaves and another arrives (Δ-250)", async ({ page }) => {
    await page.getByTestId("success").click()
    await page.getByTestId("undo").click()
    const kept = toastNamed(page, "Commande archivée")
    const leaving = toastNamed(page, "Lien copié")
    await expect(kept).toBeVisible()
    const close = kept.getByRole("button", { name: "Fermer" })
    await close.focus()
    // Without moving the focus: the other toast closes, then a new one arrives.
    await leaving.getByRole("button", { name: "Fermer" }).evaluate((button: HTMLElement) => button.click())
    await expect(page.locator("[data-sonner-toast]")).toHaveCount(1)
    await page.getByTestId("success").evaluate((button: HTMLElement) => button.click())
    const toasts = page.locator("[data-sonner-toast]")
    await expect(toasts).toHaveCount(2)
    await expect.poll(() => toasts.evaluateAll((all) => all.map((toast) => toast.getAttribute("data-expanded")))).toEqual(["true", "true"])
    await expect(close).toBeFocused()
    expect(await shown(close)).toBe(true)
  })

  test("the toast region is named only while it holds a toast (Δ-250)", async ({ page }) => {
    await page.getByTestId("open-dialog").click()
    const dialog = page.getByTestId("dialog")
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole("region", { name: /Notifications/ })).toHaveCount(0)
    await expect(dialog.locator('[data-slot="toaster"] [aria-live="polite"]')).toHaveCount(1)
    await page.getByTestId("dialog-toast").click()
    await expect(toastNamed(page, "Lien copié")).toBeVisible()
    await expect(dialog.getByRole("region", { name: /Notifications/ })).toHaveCount(1)
  })
})

test.describe("ConfirmDialog (W2-20)", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await openFixture(page, "dialogs")
  })

  test("an alertdialog whose Cancel takes the focus; a press outside does nothing; Escape closes and the focus returns", async ({ page }) => {
    await page.getByTestId("open-confirm").click()
    const dialog = page.getByRole("alertdialog", { name: "Supprimer 3 commandes" })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole("button", { name: "Annuler" })).toBeFocused()
    await expect(dialog.getByRole("button", { name: "Supprimer 3 commandes" })).toHaveAttribute("data-variant", "destructive")
    await page.mouse.click(8, 8)
    await expect(dialog).toBeVisible()
    expect((await new AxeBuilder({ page }).include('[role="alertdialog"]').analyze()).violations).toEqual([])
    await page.keyboard.press("Escape")
    await expect(dialog).toHaveCount(0)
    await expect(page.getByTestId("open-confirm")).toBeFocused()
  })

  test("pending holds the close; a refusal shows the error inline and keeps it open; then it can succeed", async ({ page }) => {
    await page.getByTestId("refuse").click()
    await page.getByTestId("open-confirm").click()
    const dialog = page.getByRole("alertdialog")
    const confirm = dialog.getByRole("button", { name: "Supprimer 3 commandes" })
    await confirm.click()
    await expect(confirm).toHaveAttribute("aria-busy", "true")
    await page.keyboard.press("Escape")
    await expect(dialog).toBeVisible()
    const alert = dialog.getByRole("alert")
    await expect(alert).toContainText("Le serveur refuse la suppression.")
    await expect(confirm).not.toHaveAttribute("aria-busy", "true")
    await expect(page.getByTestId("deleted")).toHaveText("0")
    await dialog.getByRole("button", { name: "Annuler" }).click()
    await expect(dialog).toHaveCount(0)

    await page.getByTestId("refuse").click()
    await page.getByTestId("open-confirm").click()
    await page.getByRole("alertdialog").getByRole("button", { name: "Supprimer 3 commandes" }).click()
    await expect(page.getByRole("alertdialog")).toHaveCount(0)
    await expect(page.getByTestId("deleted")).toHaveText("1")
    await expect(page.getByTestId("open-confirm")).toBeFocused()
  })

  test("in presentation's larger type a long confirm wraps above Cancel and nothing passes the 320 edge", async ({ page }) => {
    await openFixture(page, "dialogs", "&design=presentation")
    await page.getByTestId("open-confirm").click()
    const dialog = page.getByRole("alertdialog")
    await settle(dialog)
    const box = (await dialog.boundingBox())!
    expect(box.width).toBeCloseTo(320, 0)
    // Nothing inside is wider than the dialog's own content box, so nothing is clipped.
    expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
    const confirm = (await dialog.getByRole("button", { name: "Supprimer 3 commandes" }).boundingBox())!
    const cancel = (await dialog.getByRole("button", { name: "Annuler" }).boundingBox())!
    expect(confirm.x + confirm.width).toBeLessThanOrEqual(box.x + box.width)
    expect(confirm.y + confirm.height).toBeLessThanOrEqual(cancel.y)
  })

  // The children sit in a body of their own (Δ-255): its one column is the content's, minmax(0, 1fr),
  // so a long address wraps and a long name truncates inside the dialog instead of widening it.
  test("at 375 a long address and a truncated name among its children stay inside it (Δ-255)", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.getByTestId("open-confirm-long").click()
    const dialog = page.getByRole("alertdialog", { name: "Fermer la boutique" })
    await settle(dialog)
    expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
    const box = (await dialog.boundingBox())!
    for (const child of await dialog.locator('[data-slot="confirm-dialog-body"] > *').all()) {
      const inner = (await child.boundingBox())!
      expect(inner.x + inner.width).toBeLessThanOrEqual(box.x + box.width)
    }
    // The name is longer than its line and truncates, where a widened column held it whole.
    expect(await page.getByTestId("confirm-long-name").evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true)
  })

  // A child that renders nothing (a warning with nothing to say) leaves an empty body, which takes no
  // row and no gap (Δ-255): the header and the footer are as far apart as with no children, as in v5.0.0.
  test("a child that renders nothing leaves the gap between the header and the footer as it was (Δ-255)", async ({ page }) => {
    const gap = async (open: string) => {
      await page.getByTestId(open).click()
      const dialog = page.getByRole("alertdialog")
      await settle(dialog)
      const header = (await dialog.locator('[data-slot="dialog-header"]').boundingBox())!
      const footer = (await dialog.locator('[data-slot="dialog-footer"]').boundingBox())!
      const measured = footer.y - (header.y + header.height)
      await page.keyboard.press("Escape")
      await expect(dialog).toHaveCount(0)
      return measured
    }
    const none = await gap("open-confirm")
    const nothing = await gap("open-confirm-nothing")
    expect(nothing).toBeCloseTo(none, 0)
    expect(none).toBeCloseTo(16, 0)
  })
})

test.describe("Dialog and Sheet: motion, sizes, corners (W2-21)", () => {
  test("Dialog sizes are 320, 480 (the default) and 640, and the mobile size on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await openFixture(page, "dialogs")
    for (const [size, width] of [["sm", 320], ["md", 480], ["lg", 640]] as const) {
      await page.getByTestId(`open-${size}`).click()
      const dialog = page.getByTestId(`dialog-${size}`)
      await expect(dialog).toBeVisible()
      await settle(dialog)
      expect((await dialog.boundingBox())!.width, size).toBeCloseTo(width, 0)
      await page.keyboard.press("Escape")
      await expect(dialog).toHaveCount(0)
    }
    await page.setViewportSize({ width: 375, height: 812 })
    await page.getByTestId("open-lg").click()
    const box = (await page.getByTestId("dialog-lg").boundingBox())!
    expect(box.width).toBeLessThanOrEqual(375 - 16)
    expect(Math.abs(box.x - (375 - box.x - box.width))).toBeLessThan(1.5)
  })

  test("a dialog enters on standard and leaves on fast, and the open dialog keeps no transform", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await openFixture(page, "dialogs")
    const tokens = await page.evaluate(() => {
      const root = getComputedStyle(document.documentElement)
      return { standard: root.getPropertyValue("--motion-duration-standard").trim(), fast: root.getPropertyValue("--motion-duration-fast").trim() }
    })
    const seconds = (value: string) => `${parseFloat(value) / (value.endsWith("ms") ? 1000 : 1)}s`
    await page.getByTestId("open-md").click()
    const dialog = page.getByTestId("dialog-md")
    // Since v5.0.0 (W5-08, Δ-225) a transition on Base UI's data-starting-style and data-ending-style,
    // not a keyframe: the open dialog's own duration is the enter one, its leaving one the exit one.
    const entering = await dialog.evaluate((el) => ({ property: getComputedStyle(el).transitionProperty, duration: getComputedStyle(el).transitionDuration, animation: getComputedStyle(el).animationName }))
    expect(entering).toEqual({ property: "opacity, scale", duration: seconds(tokens.standard), animation: "none" })
    await settle(dialog)
    const open = await dialog.evaluate((el) => {
      const style = getComputedStyle(el)
      return { transform: style.transform, translate: style.translate, scale: style.scale, opacity: style.opacity, running: el.getAnimations().length }
    })
    expect(open).toEqual({ transform: "none", translate: "none", scale: "none", opacity: "1", running: 0 })
    await page.keyboard.press("Escape")
    // Read while it leaves; on a loaded machine it may already be gone. Read by the page, which answers
    // at once either way: a locator's evaluate waits, with no timeout, for an element that has gone,
    // and held the test to its 300s once the 150ms exit had ended before the read (wave 2 open issue 4).
    const leaving = await page.evaluate(() => {
      const el = document.querySelector('[data-testid="dialog-md"]')
      return el && el.hasAttribute("data-ending-style") ? { duration: getComputedStyle(el).transitionDuration } : null
    })
    if (leaving) expect(leaving).toEqual({ duration: seconds(tokens.fast) })
    await expect(dialog).toHaveCount(0)
  })

  test("under reduced motion the durations are 0 and a dialog and a sheet still unmount", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.setViewportSize({ width: 1280, height: 800 })
    await openFixture(page, "dialogs")
    for (const [open, testId] of [["open-md", "dialog-md"], ["open-sheet-right", "sheet-right"]] as const) {
      await page.getByTestId(open).click()
      const content = page.getByTestId(testId)
      await expect(content).toBeVisible()
      expect(await content.evaluate((el) => getComputedStyle(el).transitionDuration)).toMatch(/^0s(, 0s)*$/)
      await page.keyboard.press("Escape")
      await expect(content).toHaveCount(0, { timeout: 1000 })
    }
  })

  test("a bottom sheet rounds its top corners at 10, a top sheet its bottom ones, a side sheet none; no transform once open", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await openFixture(page, "dialogs")
    const corners = async (side: string) => {
      await page.getByTestId(`open-sheet-${side}`).click()
      const sheet = page.getByTestId(`sheet-${side}`)
      await expect(sheet).toBeVisible()
      await settle(sheet)
      const read = await sheet.evaluate((el) => {
        const s = getComputedStyle(el)
        return { tl: s.borderTopLeftRadius, tr: s.borderTopRightRadius, bl: s.borderBottomLeftRadius, br: s.borderBottomRightRadius, translate: s.translate, transform: s.transform }
      })
      await page.keyboard.press("Escape")
      await expect(sheet).toHaveCount(0)
      return read
    }
    expect(await corners("bottom")).toEqual({ tl: "10px", tr: "10px", bl: "0px", br: "0px", translate: "none", transform: "none" })
    expect(await corners("top")).toEqual({ tl: "0px", tr: "0px", bl: "10px", br: "10px", translate: "none", transform: "none" })
    expect(await corners("right")).toEqual({ tl: "0px", tr: "0px", bl: "0px", br: "0px", translate: "none", transform: "none" })
  })

  test("no opened sheet or dialog points aria-describedby at a missing id, and Radix warns about none", async ({ page }) => {
    const warnings: string[] = []
    page.on("console", (message) => {
      if (/aria-describedby|Description/.test(message.text())) warnings.push(message.text())
    })
    await page.setViewportSize({ width: 1280, height: 800 })
    await openFixture(page, "dialogs")
    for (const [open, testId] of [
      ["open-sheet-nav", "sheet-nav"],
      ["open-sheet-bottom", "sheet-bottom"],
      ["open-sheet-top", "sheet-top"],
      ["open-sheet-right", "sheet-right"],
      ["open-md", "dialog-md"],
    ] as const) {
      await page.getByTestId(open).click()
      const content = page.getByTestId(testId)
      await expect(content).toBeVisible()
      const dangling = await content.evaluate((el) => {
        const ids = (el.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean)
        return ids.filter((id) => !document.getElementById(id))
      })
      expect(dangling, testId).toEqual([])
      await page.keyboard.press("Escape")
      await expect(content).toHaveCount(0)
    }
    expect(warnings).toEqual([])
  })
})

test.describe("Drawer (W2-22)", () => {
  async function touchDrag(page: Page, from: { x: number; y: number }, to: { x: number; y: number }, steps = 12) {
    const cdp = await page.context().newCDPSession(page)
    const at = (x: number, y: number) => [{ x, y, id: 1 }]
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at(from.x, from.y) })
    for (let step = 1; step <= steps; step += 1) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: at(from.x + ((to.x - from.x) * step) / steps, from.y + ((to.y - from.y) * step) / steps) })
      await page.waitForTimeout(16)
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
    await cdp.detach()
  }

  test.describe("at 375 with touch", () => {
    test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })

    test("rounded top, no transform at rest, the focus inside; a swipe down closes it", async ({ page, browserName }) => {
      test.skip(browserName !== "chromium", NO_TOUCH_DRAG)
      await openFixture(page, "dialogs")
      await page.getByTestId("open-drawer").tap()
      const drawer = page.getByTestId("drawer")
      await expect(drawer).toBeVisible()
      await settle(drawer)
      const rest = await drawer.evaluate((el) => {
        const s = getComputedStyle(el)
        return { tl: s.borderTopLeftRadius, tr: s.borderTopRightRadius, bl: s.borderBottomLeftRadius, transform: s.transform, translate: s.translate, focusInside: el.contains(document.activeElement) }
      })
      expect(rest).toEqual({ tl: "10px", tr: "10px", bl: "0px", transform: "none", translate: "none", focusInside: true })
      const box = (await drawer.boundingBox())!
      expect(box.width).toBeCloseTo(375, 0)
      expect(box.y + box.height).toBeCloseTo(812, 0)
      expect((await new AxeBuilder({ page }).include('[data-slot="drawer-content"]').analyze()).violations).toEqual([])
      const handle = (await drawer.locator('[data-slot="drawer-handle"]').boundingBox())!
      await touchDrag(page, { x: handle.x + handle.width / 2, y: handle.y + 4 }, { x: handle.x + handle.width / 2, y: handle.y + 360 })
      await expect(drawer).toHaveCount(0, { timeout: 3000 })
    })

    test("snap points: it opens at half the screen, and a drag up takes it to the whole", async ({ page, browserName }) => {
      test.skip(browserName !== "chromium", NO_TOUCH_DRAG)
      await openFixture(page, "dialogs")
      await page.getByTestId("open-drawer-snap").tap()
      const drawer = page.getByTestId("drawer-snap")
      await expect(drawer).toBeVisible()
      await settle(drawer)
      await expect(page.getByTestId("snap")).toHaveText("0.5")
      const half = (await drawer.boundingBox())!
      expect(812 - half.y, "half the screen shows").toBeGreaterThan(812 * 0.4)
      expect(812 - half.y).toBeLessThan(812 * 0.6)
      const handle = (await drawer.locator('[data-slot="drawer-handle"]').boundingBox())!
      await touchDrag(page, { x: 187, y: handle.y + 4 }, { x: 187, y: handle.y - 380 })
      await expect(page.getByTestId("snap")).toHaveText("1", { timeout: 3000 })
      await settle(drawer)
      expect((await drawer.boundingBox())!.y).toBeLessThan(half.y - 150)
    })
  })

  test("Escape closes it and the focus returns to its trigger", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await openFixture(page, "dialogs")
    await page.getByTestId("open-drawer").click()
    const drawer = page.getByTestId("drawer")
    await expect(drawer).toBeVisible()
    expect((await drawer.boundingBox())!.width).toBeCloseTo(640, 0)
    await page.keyboard.press("Escape")
    await expect(drawer).toHaveCount(0)
    await expect(page.getByTestId("open-drawer")).toBeFocused()
  })
})

/**
 * Measures the hover delay in the page (wave 2 open issue 4): from the pointer's first move on the
 * trigger (Base UI rests on mousemove, as Radix opened on pointermove) to the tooltip's mount. The tests read it after a fixed wait
 * behind hover(): under load the 200ms wait took 470ms, past the 400ms delay, and the test read a
 * tooltip that had opened on time as one that opened too soon. The page's own clock has no such gap.
 */
async function watchTooltipDelay(page: Page) {
  await page.evaluate(() => {
    const timing = { moved: 0, shown: 0 }
    ;(window as unknown as { udTooltipTiming: typeof timing }).udTooltipTiming = timing
    document.querySelector('[data-testid="tooltip-trigger"]')!.addEventListener("pointermove", () => (timing.moved ||= performance.now()))
    new MutationObserver(() => {
      if (!timing.shown && document.querySelector('[data-testid="tooltip"]')) timing.shown = performance.now()
    }).observe(document.body, { childList: true, subtree: true })
  })
  return () => page.evaluate(() => {
    const timing = (window as unknown as { udTooltipTiming: { moved: number; shown: number } }).udTooltipTiming
    return timing.moved > 0 && timing.shown > 0 ? timing.shown - timing.moved : null
  })
}

test.describe("Tooltip (W2-23)", () => {
  test("hover opens it after --motion-delay-tooltip; keyboard focus at once; Escape closes it", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await openFixture(page, "dialogs")
    const tooltip = page.getByTestId("tooltip")
    const trigger = page.getByTestId("tooltip-trigger")
    await expect(tooltip).toHaveCount(0)
    const delay = await watchTooltipDelay(page)
    await trigger.hover()
    await expect(tooltip).toBeVisible()
    expect(await delay(), "opened after the 400ms delay, from the pointer's first move on the trigger").toBeGreaterThanOrEqual(380)
    // Base UI (Radix before v5.0.0) keeps a safe area between the trigger and the tooltip and closes
    // on the next move outside it: a real pointer moves in steps.
    await page.mouse.move(600, 600, { steps: 6 })
    await page.mouse.move(0, 0, { steps: 6 })
    await expect(tooltip).toHaveCount(0)
    // Keyboard focus opens it at once (after the skip window has passed).
    await page.waitForTimeout(500)
    await page.getByTestId("open-drawer-snap").focus()
    await page.keyboard.press("Tab")
    await expect(trigger).toBeFocused()
    await expect(tooltip).toBeVisible({ timeout: 150 })
    await page.keyboard.press("Escape")
    await expect(tooltip).toHaveCount(0)
  })

  test("the delay is the token's, read once", async ({ page }) => {
    await page.addInitScript(() => {
      document.addEventListener("DOMContentLoaded", () => document.documentElement.style.setProperty("--motion-delay-tooltip", "1200ms"))
    })
    await page.setViewportSize({ width: 1280, height: 800 })
    await openFixture(page, "dialogs")
    await expect(page.getByTestId("tooltip")).toHaveCount(0)
    const delay = await watchTooltipDelay(page)
    await page.getByTestId("tooltip-trigger").hover()
    await expect(page.getByTestId("tooltip")).toBeVisible({ timeout: 3000 })
    expect(await delay(), "opened after the token's 1200ms").toBeGreaterThanOrEqual(1150)
  })

  test("the shortcut shows as keycaps hidden from assistive technology, and the trigger names it", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await openFixture(page, "dialogs")
    const trigger = page.getByTestId("tooltip-trigger")
    await expect(trigger).toHaveAttribute("aria-keyshortcuts", "Control+K Meta+K")
    await trigger.focus()
    // The trigger is described by the tooltip itself while it is open (Base UI since v5.0.0 draws it
    // once; Radix drew a hidden copy): the keycaps are aria-hidden, so the description is the label alone.
    await expect(page.getByTestId("tooltip").locator('[data-slot="tooltip-shortcut"]')).toHaveCount(1)
    const shortcut = page.getByTestId("tooltip").locator('[data-slot="tooltip-shortcut"]').first()
    await expect(shortcut).toBeVisible()
    await expect(trigger).toHaveAccessibleDescription("Chercher une commande")
    await expect(shortcut).toHaveAttribute("aria-hidden", "true")
    await expect(shortcut).toContainText("Ctrl")
  })

  test("never on touch: a tap at 375 shows no tooltip", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })
    const page = await context.newPage()
    await openFixture(page, "dialogs")
    await page.getByTestId("tooltip-trigger").tap()
    await page.waitForTimeout(900)
    await expect(page.getByTestId("tooltip")).toHaveCount(0)
    await context.close()
  })
})
