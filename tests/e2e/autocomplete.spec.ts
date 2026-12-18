import { expect, test, type Page } from "@playwright/test"

// v5.1.0 slice C (autocomplete, Δ-270 proposed): the Autocomplete in a Dialog at 375, by the keys, in
// Chromium. The page is the workbench frame opened on its own (?wbframe=), so its width is the
// window's; its fake server answers in 300ms. The runner's own rules (the wait, the abort, the order of
// the answers) are tests/components/autocomplete-core.test.ts.

const frame = (example: string, theme: "light" | "dark" = "light") =>
  `/?embed=1&page=system&design=operations&theme=${theme}&viewport=desktop&tokens=current&component=autocomplete&wbframe=${encodeURIComponent(`autocomplete:${example}`)}`

async function openFrame(page: Page, example: string, width: number) {
  await page.setViewportSize({ width, height: width < 768 ? 812 : 900 })
  await page.goto(frame(example))
  await expect(page.getByRole("dialog", { name: "Livraison" })).toBeVisible({ timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
}

const box = async (page: Page, selector: string) => {
  const found = await page.locator(selector).first().boundingBox()
  if (!found) throw new Error(`${selector} has no box`)
  return found
}

test("Autocomplete in a Dialog at 375: the list stays inside the dialog, arrows and Enter pick (Δ-270)", async ({ page }) => {
  await openFrame(page, "Phone, 375px, in a dialog", 375)
  const dialog = page.getByRole("dialog", { name: "Livraison" })
  const field = dialog.getByRole("combobox", { name: "Adresse de livraison" })
  const list = page.getByRole("listbox")
  // A new text, typed key by key: the wait shows, then only its suggestions.
  await field.click()
  await field.press("Control+a")
  await field.pressSequentially("1200 rue S")
  await expect(page.locator('[data-slot="autocomplete-searching"]')).toBeVisible()
  await expect(list.getByRole("option")).toHaveCount(2)
  await expect(page.locator('[data-slot="autocomplete-searching"]')).toHaveCount(0)

  // Inside the dialog's edges and on screen, and nothing covers its options: the dialog's backdrop is
  // under the list, so a tap lands on the option.
  const outer = await box(page, '[data-slot="dialog-content"]')
  const popup = await box(page, '[data-slot="autocomplete-content"]')
  expect(popup.x).toBeGreaterThanOrEqual(outer.x - 0.5)
  expect(popup.x + popup.width).toBeLessThanOrEqual(outer.x + outer.width + 0.5)
  expect(popup.y + popup.height).toBeLessThanOrEqual(812)
  const reachable = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[data-slot="autocomplete-item"]')].every((option) => {
      const rect = option.getBoundingClientRect()
      return option.contains(document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2))
    }),
  )
  expect(reachable).toBe(true)
  // 44 on a phone, 48 with the town on a second line (D-78).
  expect((await box(page, '[data-slot="autocomplete-item"]')).height).toBeGreaterThanOrEqual(47.5)

  // Nothing is highlighted until the arrows move; the arrows move, the focus stays in the field.
  await expect(list.locator("[data-highlighted]")).toHaveCount(0)
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("ArrowDown")
  const second = list.getByRole("option").nth(1)
  await expect(second).toHaveAttribute("data-highlighted", "")
  await expect(field).toBeFocused()
  const label = (await second.locator("span.truncate").first().innerText()).trim()
  await page.keyboard.press("Enter")
  await expect(field).toHaveValue(label)
  await expect(list).toHaveCount(0)
  await expect(dialog.getByTestId("picked")).toContainText("Lieu choisi")
  await expect(dialog).toBeVisible()

  // The first Escape closes the list only; the dialog stays.
  await field.press("End")
  await field.press("Backspace")
  await expect(list.getByRole("option").first()).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(list).toHaveCount(0)
  await expect(dialog).toBeVisible()
  await expect(field).toBeFocused()
})
