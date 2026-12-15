import AxeBuilder from "@axe-core/playwright"
import { expect, test, type BrowserName, type Page } from "@playwright/test"

// W4-21 (Δ-206 proposed, closes Δ-116): showcase/static-product.html, a product page built only from
// shipped static parts, as UDesign Pages builds one: dist/tokens.css, dist/ud-static.js and
// dist/ud-gallery.js on Swiper's bundle. The checks run in Chromium (static-product.spec.ts), Firefox
// and WebKit (static-product-firefox.spec.ts, -webkit.spec.ts): Playwright picks the engine per file.

export async function openProduct(page: Page, theme: "light" | "dark", width: number) {
  await page.setViewportSize({ width, height: width < 768 ? 812 : 900 })
  await page.goto(`/static-product.html${theme === "dark" ? "?theme=dark" : ""}`)
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme)
  // dist/ud-static.js claimed the choice groups, and dist/ud-gallery.js mounted the gallery.
  await expect(page.locator(".ud-choice-group[data-ud-static-choice-group]").first()).toBeAttached({ timeout: 20_000 })
  await expect(page.locator(".ud-gallery .swiper-initialized")).toBeAttached({ timeout: 20_000 })
  await page.evaluate(() => document.fonts.ready)
}

const shownPhoto = (page: Page) => page.locator('.ud-gallery-thumb[aria-pressed="true"]').getAttribute("aria-label")

export function defineStaticProduct(engine: BrowserName) {
  test.describe(`the static product page, ${engine}`, () => {
    for (const theme of ["light", "dark"] as const) {
      test(`passes axe and fits at 1440 and 375, ${theme}`, async ({ page }) => {
        for (const width of [1440, 375]) {
          await openProduct(page, theme, width)
          const result = await new AxeBuilder({ page }).analyze()
          expect(
            result.violations.map((v) => `${width} ${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`),
            `${theme} at ${width}`,
          ).toEqual([])
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
          expect(overflow, `${theme} at ${width} scrolls sideways`).toBeLessThanOrEqual(0)
        }
      })
    }

    test("loads only the shipped parts: tokens.css, ud-static.js, ud-gallery.js and Swiper", async ({ page }) => {
      await openProduct(page, "light", 1440)
      const sources = await page.evaluate(() => [...document.scripts].map((s) => s.getAttribute("src")).filter(Boolean))
      expect(sources).toEqual(["/vendor/swiper/swiper-bundle.min.js", "/dist/ud-static.js", "/dist/ud-gallery.js"])
      const sheets = await page.evaluate(() => [...document.querySelectorAll('link[rel="stylesheet"]')].map((l) => l.getAttribute("href")))
      expect(sheets.filter((href) => href !== "/src/fonts.css" && !href?.includes("/assets/"))).toEqual(["/dist/tokens.css", "/vendor/swiper/swiper-bundle.min.css"])
      await expect(page.locator("style")).toHaveCount(0)
    })

    test("the breadcrumbs: the whole trail at 1440, only the way back at 375", async ({ page }) => {
      await openProduct(page, "light", 1440)
      const nav = page.getByRole("navigation", { name: "Fil d'Ariane" })
      await expect(nav.getByRole("link", { name: "Sélection, Club exemple" })).toBeVisible()
      await expect(nav.locator('[aria-current="page"]')).toHaveText("Casquette brodée structurée")
      await openProduct(page, "light", 375)
      await expect(nav.getByRole("link", { name: "Sélection, Club exemple" })).toBeHidden()
      await expect(nav.locator('[aria-current="page"]')).toBeHidden()
      const back = nav.getByRole("link", { name: "Casquettes" })
      await expect(back).toBeVisible()
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    })

    test("the choices: one Tab stop, the arrows choose, the colour that cannot be had is skipped, the hidden inputs follow", async ({ page }) => {
      await openProduct(page, "light", 1440)
      const sizes = page.getByRole("radiogroup", { name: "Taille" })
      await expect(sizes.locator('[tabindex="0"]')).toHaveCount(1)
      await sizes.getByRole("radio", { name: "M/L" }).focus()
      await page.keyboard.press("ArrowRight")
      await expect(sizes.getByRole("radio", { name: "L/XL" })).toBeFocused()
      await expect(sizes.getByRole("radio", { name: "L/XL" })).toHaveAttribute("aria-checked", "true")
      await expect(page.locator('input[type="hidden"][name="taille"]')).toHaveValue("L/XL")
      const colours = page.getByRole("radiogroup", { name: "Couleur" })
      await expect(colours).toHaveAccessibleDescription("Rouge revient en mars.")
      await expect(colours.getByRole("radio", { name: "Rouge, indisponible" })).toBeDisabled()
      await colours.getByRole("radio", { name: "Gris chiné" }).click()
      await expect(page.locator('input[type="hidden"][name="couleur"]')).toHaveValue("gris")
      await page.keyboard.press("ArrowRight")
      await expect(colours.getByRole("radio", { name: "Marine" }), "Rouge is skipped and the arrow wraps").toBeFocused()
    })

    test("the gallery: a thumbnail's arrow keys move the photo", async ({ page }) => {
      await openProduct(page, "light", 1440)
      expect(await shownPhoto(page)).toBe("Devant")
      await page.locator(".ud-gallery-thumb").first().focus()
      await page.keyboard.press("ArrowRight")
      await expect.poll(() => shownPhoto(page)).toBe("Côté")
    })

    test("the size guide: Enter opens the dialog modal with the focus inside, Escape closes it and the focus goes back", async ({ page }) => {
      await openProduct(page, "light", 1440)
      const opener = page.getByRole("button", { name: "Guide des tailles" })
      await opener.focus()
      await page.keyboard.press("Enter")
      const dialog = page.getByRole("dialog", { name: "Guide des tailles" })
      await expect(dialog).toBeVisible()
      await expect.poll(() => page.evaluate(() => Boolean(document.activeElement?.closest("dialog#guide")))).toBe(true)
      await expect(dialog).toHaveAccessibleDescription("Mesurez le tour de votre tête, juste au-dessus des oreilles.")
      await page.keyboard.press("Escape")
      await expect(dialog).toBeHidden()
      await expect(opener).toBeFocused()
    })

    test("the filters at 375: a sheet the width of the screen, its focus inside, Escape back to Filtrer", async ({ page }) => {
      await openProduct(page, "light", 375)
      const opener = page.getByRole("button", { name: "Filtrer" })
      await opener.scrollIntoViewIfNeeded()
      await opener.focus()
      await page.keyboard.press("Enter")
      const sheet = page.getByRole("dialog", { name: "Filtrer les casquettes" })
      await expect(sheet).toBeVisible()
      await expect.poll(async () => Math.round((await sheet.boundingBox())!.width)).toBe(375)
      await expect.poll(() => page.evaluate(() => Boolean(document.activeElement?.closest("dialog#filtres")))).toBe(true)
      await page.keyboard.press("Escape")
      await expect(sheet).toBeHidden()
      await expect(opener).toBeFocused()
    })

    test("Retirer de la sélection applies at once, and the toast's Annuler puts it back", async ({ page }) => {
      await openProduct(page, "light", 1440)
      const button = page.locator("#selection-bouton")
      const count = page.locator("#selection-compte")
      await expect(count).toHaveText("3 articles dans votre sélection")
      await button.click()
      await expect(count).toHaveText("2 articles dans votre sélection")
      await expect(button).toHaveText("Ajouter à la sélection")
      // A toast by its title: the "Annulé" toast names the change it undid in its description.
      const byTitle = (title: RegExp) => page.locator(".ud-toast").filter({ has: page.locator(".ud-toast-title", { hasText: title }) })
      const toast = byTitle(/^Retiré de la sélection$/)
      await expect(toast).toBeVisible()
      await toast.getByRole("button", { name: /^Annuler/ }).click()
      await expect(count).toHaveText("3 articles dans votre sélection")
      await expect(button).toHaveText("Retirer de la sélection")
      await expect(byTitle(/^Annulé$/)).toBeVisible()
      await expect(toast).toHaveCount(0)
    })
  })
}
