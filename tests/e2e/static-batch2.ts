import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import AxeBuilder from "@axe-core/playwright"
import { expect, test, type BrowserName, type Page } from "@playwright/test"

// Static batch 2 (wave 2, W2-25 to W2-32, D-83 and D-84 proposed) in examples/static-catalog.html, as a
// product copies it: dist/tokens.css and dist/ud-static.js, nothing else. The checks run in Chromium
// (static-catalog.spec.ts), Firefox and WebKit (static-batch2-firefox.spec.ts, -webkit.spec.ts):
// Playwright picks the engine per file. The page's Google Fonts are blocked, so a font never decides
// a result.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..")
export const CATALOG = fs
  .readFileSync(path.join(root, "examples/static-catalog.html"), "utf8")
  .replace('href="../dist/tokens.css"', 'href="/dist/tokens.css"')
  .replace('src="../dist/ud-static.js"', 'src="/dist/ud-static.js"')

export async function openCatalog(page: Page, design: string, theme: string, width: number) {
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort())
  await page.setViewportSize({ width, height: 900 })
  await page.goto("/examples.html")
  const html = CATALOG.replace('data-design="presentation" data-theme="light"', `data-design="${design}" data-theme="${theme}"`)
  await page.setContent(html, { waitUntil: "load" })
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).getPropertyValue("--control-height").trim())).not.toBe("")
  // dist/ud-static.js mounted the page: the choice groups are claimed.
  await expect(page.locator(".ud-choice-group[data-ud-static-choice-group]").first()).toBeAttached()
}

/** A colour the page resolves for a role, read off a probe. */
const roleColour = (page: Page, role: string) =>
  page.evaluate((value) => {
    const span = document.createElement("span")
    span.style.color = `var(${value})`
    document.body.appendChild(span)
    const colour = getComputedStyle(span).color
    span.remove()
    return colour
  }, role)

export function defineStaticBatch2(engine: BrowserName) {
  test.describe(`static batch 2 in the catalog, ${engine}`, () => {
    test("ChoiceGroup: one Tab stop, the arrows and Home choose, the unavailable colour is skipped, the hidden input follows", async ({ page }) => {
      await openCatalog(page, "presentation", "light", 1280)
      const sizes = page.getByRole("radiogroup", { name: "Taille" })
      const medium = sizes.getByRole("radio", { name: "M" })
      await expect(medium).toHaveAttribute("aria-checked", "true")
      await expect(sizes.locator('[tabindex="0"]')).toHaveCount(1)
      await medium.focus()
      await page.keyboard.press("ArrowRight")
      await expect(sizes.getByRole("radio", { name: "L", exact: true })).toBeFocused()
      await expect(sizes.getByRole("radio", { name: "L", exact: true })).toHaveAttribute("aria-checked", "true")
      await expect(page.locator('input[type="hidden"][name="taille"]')).toHaveValue("L")
      await page.keyboard.press("Home")
      await expect(sizes.getByRole("radio", { name: "XS" })).toBeFocused()
      // Tab leaves the group in one step (WebKit's Tab skips buttons unless the person turns it on).
      if (engine !== "webkit") {
        await page.keyboard.press("Tab")
        await expect(page.getByRole("button", { name: "Guide des tailles" })).toBeFocused()
      }

      const colours = page.getByRole("radiogroup", { name: "Couleur" })
      await expect(colours).toHaveAccessibleDescription("Marine revient en janvier.")
      await expect(colours.getByRole("radio", { name: "Marine, indisponible" })).toBeDisabled()
      await colours.getByRole("radio", { name: "Sable" }).click()
      await expect(page.locator('input[type="hidden"][name="couleur"]')).toHaveValue("sable")
      await page.keyboard.press("ArrowRight")
      await expect(colours.getByRole("radio", { name: "Noir" }), "the colour that cannot be had is skipped, and the arrow wraps").toBeFocused()

      const delay = page.getByRole("radiogroup", { name: "Délai" })
      await delay.getByRole("radio", { name: "Rapide, Sur devis" }).click()
      await expect(page.locator('input[type="hidden"][name="delai"]')).toHaveValue("rapide")
    })

    test("Dialog: the opener opens it modal, the page stops scrolling, Escape closes it and the focus goes back", async ({ page }) => {
      await openCatalog(page, "operations", "dark", 1280)
      const opener = page.getByRole("button", { name: "Guide des tailles" })
      await opener.focus()
      await page.keyboard.press("Enter")
      const dialog = page.getByRole("dialog", { name: "Guide des tailles" })
      await expect(dialog).toBeVisible()
      await expect(dialog).toHaveAccessibleDescription("Mesurez un vêtement que vous portez déjà, posé à plat.")
      expect(await dialog.evaluate((el) => el.matches(":modal"))).toBe(true)
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe("hidden")
      // At rest nothing stays transformed on the open dialog, so a popup inside it is not clipped (spike 3.5).
      await expect.poll(() => dialog.evaluate((el) => getComputedStyle(el).scale)).toBe("none")
      const box = (await dialog.boundingBox())!
      expect(Math.round(box.width)).toBe(480)
      await page.keyboard.press("Escape")
      await expect(dialog).toBeHidden()
      await expect(opener).toBeFocused()
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe("hidden")

      // A press on the backdrop closes it; the close button too.
      await opener.click()
      await expect(dialog).toBeVisible()
      await page.mouse.click(8, 450)
      await expect(dialog).toBeHidden()
      await opener.click()
      await dialog.getByRole("button", { name: "Fermer" }).click()
      await expect(dialog).toBeHidden()
      await expect(opener).toBeFocused()
    })

    test("Sheet: on the right edge, its checkboxes tick by their label line, the close button closes it", async ({ page }) => {
      await openCatalog(page, "presentation", "light", 1280)
      await page.getByRole("button", { name: "Filtrer" }).click()
      const sheet = page.getByRole("dialog", { name: "Filtrer les articles" })
      await expect(sheet).toBeVisible()
      await expect.poll(async () => Math.round(((await sheet.boundingBox())!).x + ((await sheet.boundingBox())!).width)).toBe(1280)
      const dtf = sheet.getByRole("checkbox", { name: "Impression DTF" })
      await expect(dtf).not.toBeChecked()
      await sheet.getByText("Impression DTF").click()
      await expect(dtf).toBeChecked()
      await dtf.focus()
      await page.keyboard.press("Space")
      await expect(dtf).not.toBeChecked()
      const target = (await dtf.boundingBox())!
      expect(target.width).toBeGreaterThanOrEqual(44)
      expect(target.height).toBeGreaterThanOrEqual(44)
      await sheet.getByRole("button", { name: "Fermer" }).click()
      await expect(sheet).toBeHidden()
      await expect(page.getByRole("button", { name: "Filtrer" })).toBeFocused()
    })

    test("Confirm: an alertdialog, Cancel takes the focus, the backdrop does not close it, Escape does", async ({ page }) => {
      await openCatalog(page, "presentation", "dark", 1280)
      await page.getByRole("button", { name: "Vider la soumission" }).click()
      const confirm = page.getByRole("alertdialog", { name: "Vider la soumission" })
      await expect(confirm).toBeVisible()
      await expect(confirm.getByRole("button", { name: "Annuler" })).toBeFocused()
      await page.mouse.click(8, 450)
      await expect(confirm, "a confirm closes only by a button or Escape").toBeVisible()
      await page.keyboard.press("Escape")
      await expect(confirm).toBeHidden()
      await page.getByRole("button", { name: "Vider la soumission" }).click()
      await confirm.getByRole("button", { name: "Vider la soumission" }).click()
      await expect(confirm).toBeHidden()
    })

    test("Toast: the change applies at once, Annuler undoes it, Ctrl+Z undoes it after the toast closed", async ({ page }) => {
      await openCatalog(page, "presentation", "light", 1280)
      const count = page.locator("#soumission-compte")
      await page.getByRole("button", { name: "Ajouter à la soumission" }).click()
      await expect(count).toHaveText("3 articles dans votre soumission")
      // A toast by its title: the "Annulé" toast names the change it undid in its description.
      const added = () => page.locator(".ud-toast").filter({ has: page.locator(".ud-toast-title", { hasText: /^T-shirt coton épais ajouté$/ }) })
      const toast = added()
      await expect(toast).toBeVisible()
      expect(await toast.evaluate((el) => el.matches(":popover-open")), "each toast is a popover in the top layer").toBe(true)
      const box = (await toast.boundingBox())!
      expect(box.x + box.width, "at the bottom end of the screen").toBeGreaterThan(1280 - 40)
      expect(box.y + box.height).toBeGreaterThan(900 - 60)
      await toast.getByRole("button", { name: /Annuler/ }).click()
      await expect(count).toHaveText("2 articles dans votre soumission")
      await expect(page.locator(".ud-toast").filter({ has: page.locator(".ud-toast-title", { hasText: /^Annulé$/ }) })).toBeVisible()
      // The undone toast stays in the page while it leaves (--motion-duration-fast); under load a
      // second add came before it was gone, so two toasts had this title.
      await expect(added()).toHaveCount(0)

      await page.getByRole("button", { name: "Ajouter à la soumission" }).click()
      await expect(count).toHaveText("3 articles dans votre soumission")
      await added().getByRole("button", { name: "Fermer" }).click()
      await expect(added()).toHaveCount(0)
      await page.locator("body").click({ position: { x: 5, y: 5 } })
      await page.keyboard.press("Control+z")
      await expect(count, "Ctrl or Cmd+Z after the toast closed").toHaveText("2 articles dans votre soumission")
    })

    test("Toast: inside an open dialog it shows in the dialog's slot, where it can be pressed", async ({ page }) => {
      await openCatalog(page, "operations", "light", 1280)
      await page.getByRole("button", { name: "Guide des tailles" }).click()
      await page.evaluate(() => (window as unknown as { udStatic: { toast: (title: string) => void } }).udStatic.toast("Guide ouvert"))
      const toast = page.locator("#guide > .ud-toast-slot > .ud-toast")
      await expect(toast).toBeVisible()
      await toast.getByRole("button", { name: "Fermer" }).click()
      await expect(toast).toHaveCount(0)
    })

    // Wave 2 open issue 5: a browser without the Popover API (before Safari 17, before Firefox 125)
    // takes the list fallback, measured here in a browser with showPopover removed before the page
    // loads, as tests/static-build.test.mjs measures it in jsdom.
    test("Toast without the Popover API: the region is the list, at the bottom end, on top, three at once, Annuler works", async ({ page }) => {
      await page.addInitScript(() => {
        for (const name of ["showPopover", "hidePopover", "togglePopover"]) delete (HTMLElement.prototype as unknown as Record<string, unknown>)[name]
      })
      await openCatalog(page, "presentation", "light", 1280)
      expect(await page.evaluate(() => typeof (HTMLElement.prototype as unknown as Record<string, unknown>).showPopover), "this page has no Popover API").toBe("undefined")
      const region = page.locator(".ud-toast-region")
      const count = page.locator("#soumission-compte")
      await page.getByRole("button", { name: "Ajouter à la soumission" }).click()
      await expect(count).toHaveText("3 articles dans votre soumission")
      const toast = region.locator(":scope > .ud-toast").filter({ has: page.locator(".ud-toast-title", { hasText: /^T-shirt coton épais ajouté$/ }) })
      await expect(toast).toBeVisible()
      await expect(toast, "no popover attribute: the toast stays in the region's list").not.toHaveAttribute("popover")
      expect(await region.evaluate((el) => getComputedStyle(el).position)).toBe("fixed")
      const box = (await toast.boundingBox())!
      expect(box.x + box.width, "at the bottom end of the screen").toBeGreaterThan(1280 - 40)
      expect(box.y + box.height).toBeGreaterThan(900 - 60)
      const onTop = await page.evaluate(({ x, y }) => Boolean(document.elementFromPoint(x, y)?.closest(".ud-toast")), { x: box.x + box.width / 2, y: box.y + box.height / 2 })
      expect(onTop, "the toast is above the page, where a press reaches it").toBe(true)
      await toast.getByRole("button", { name: /Annuler/ }).click()
      await expect(count).toHaveText("2 articles dans votre soumission")
      await expect(toast).toHaveCount(0)

      // Three at once, the newest lowest, one under the other with no overlap.
      await page.evaluate(() => {
        const api = (window as unknown as { udStatic: { toast: { dismiss: () => void } & ((title: string) => void) } }).udStatic
        api.toast.dismiss()
        for (const title of ["Note 1", "Note 2", "Note 3", "Note 4"]) api.toast(title)
      })
      const live = region.locator(":scope > .ud-toast:not([data-closing])")
      await expect(live).toHaveCount(3)
      await expect(live.locator(".ud-toast-title")).toHaveText(["Note 2", "Note 3", "Note 4"])
      const boxes = await live.evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect()).map((rect) => ({ top: rect.top, bottom: rect.bottom })))
      for (let i = 1; i < boxes.length; i += 1) expect(boxes[i].top, `toast ${i + 1} sits under toast ${i}`).toBeGreaterThanOrEqual(boxes[i - 1].bottom - 0.5)
      expect(boxes[2].bottom).toBeGreaterThan(900 - 60)
    })

    // Wave 2 open issue 5: @starting-style needs Safari 17.5. A browser without it drops those
    // blocks; the dialog then opens at once, fully drawn, with no motion (DESIGN.md: no motion is
    // never broken). Measured by deleting the blocks from the loaded sheets.
    test("Dialog without @starting-style (Safari before 17.5): it opens at once, fully drawn, and closes", async ({ page }) => {
      await openCatalog(page, "operations", "light", 1280)
      type Api = { udStatic: { open: (id: string) => boolean; close: (id: string) => boolean } }
      // Read in the task that opens it, before any frame: what the first frame draws.
      const openAndRead = () =>
        page.evaluate(() => {
          ;(window as unknown as Api).udStatic.open("guide")
          const dialog = document.getElementById("guide")!
          const style = getComputedStyle(dialog)
          return { opacity: style.opacity, scale: style.scale, moving: dialog.getAnimations().length }
        })
      const dialog = page.getByRole("dialog", { name: "Guide des tailles" })
      const withMotion = await openAndRead()
      expect(withMotion.moving, "with @starting-style the dialog enters with a transition").toBeGreaterThan(0)
      expect(withMotion.opacity).toBe("0")
      await page.keyboard.press("Escape")
      await expect(dialog).toBeHidden()
      const removed = await page.evaluate(() => {
        const strip = (owner: CSSStyleSheet | CSSGroupingRule): number => {
          let count = 0
          for (let i = owner.cssRules.length - 1; i >= 0; i -= 1) {
            const rule = owner.cssRules[i]
            if (rule.cssText.trimStart().startsWith("@starting-style")) {
              owner.deleteRule(i)
              count += 1
            } else if ("cssRules" in rule && typeof (rule as CSSGroupingRule).deleteRule === "function") count += strip(rule as CSSGroupingRule)
          }
          return count
        }
        let count = 0
        for (const sheet of Array.from(document.styleSheets)) {
          try {
            count += strip(sheet)
          } catch {
            // A sheet from another origin: not the tokens.
          }
        }
        return count
      })
      expect(removed, "the dialog's, the sheet's and the backdrop's @starting-style blocks were there").toBeGreaterThanOrEqual(2)
      const without = await openAndRead()
      expect(without, "drawn whole in the first frame, nothing moving").toEqual({ opacity: "1", scale: "none", moving: 0 })
      await expect(dialog).toBeVisible()
      await page.keyboard.press("Escape")
      await expect(dialog).toBeHidden()
    })

    test("at 375 the dialog fits the screen and the sheet takes its width", async ({ page }) => {
      await openCatalog(page, "presentation", "light", 375)
      await page.getByRole("button", { name: "Guide des tailles" }).click()
      const dialog = page.getByRole("dialog", { name: "Guide des tailles" })
      await expect(dialog).toBeVisible()
      await expect.poll(async () => (await dialog.boundingBox())!.width).toBeLessThanOrEqual(375)
      const box = (await dialog.boundingBox())!
      expect(box.x).toBeGreaterThanOrEqual(0)
      await page.keyboard.press("Escape")
      await page.getByRole("button", { name: "Filtrer" }).click()
      const sheet = page.getByRole("dialog", { name: "Filtrer les articles" })
      await expect.poll(async () => Math.round((await sheet.boundingBox())!.width)).toBe(375)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
    })

    // Wave 3 slice 4 (W3-24, W3-25, D-93 proposed): the segmented ChoiceGroup and the ToggleGroup's static
    // twins, in all three engines (plan 3.10).
    test("segmented ChoiceGroup: the radio group's keys, the knob's edge and bold label, the width does not move", async ({ page }) => {
      for (const [design, theme] of [["operations", "light"], ["presentation", "dark"]] as const) {
        await openCatalog(page, design, theme, 1280)
        const scope = page.getByRole("radiogroup", { name: "Portée" })
        const mine = scope.getByRole("radio", { name: "Les miennes" })
        await expect(mine).toHaveAttribute("aria-checked", "true")
        await expect(scope.locator('[tabindex="0"]')).toHaveCount(1)
        const width = (await scope.boundingBox())!.width
        const knob = () =>
          scope.locator('[aria-checked="true"]').evaluate((button) => {
            const before = getComputedStyle(button, "::before")
            return { edge: before.borderTopColor, weight: getComputedStyle(button.querySelector(".ud-choice-label")!).fontWeight }
          })
        const chosen = await knob()
        expect(chosen.edge, `${design} ${theme}`).toBe(await roleColour(page, "--interactive-selected-border"))
        expect(chosen.weight).toBe("600")
        await mine.focus()
        await page.keyboard.press("ArrowRight")
        const team = scope.getByRole("radio", { name: "L’équipe" })
        await expect(team).toBeFocused()
        await expect(team).toHaveAttribute("aria-checked", "true")
        await expect(page.locator('input[type="hidden"][name="portee"]')).toHaveValue("equipe")
        // The bold label's width is kept at rest, so choosing never moves the segments.
        expect(Math.abs((await scope.boundingBox())!.width - width)).toBeLessThan(0.5)
        await page.keyboard.press("End")
        await expect(scope.getByRole("radio", { name: "Toutes" })).toHaveAttribute("aria-checked", "true")
      }
    })

    test("ToggleGroup: native checkboxes in labels, Space ticks one, the check and the selected fill show, no script", async ({ page }) => {
      await openCatalog(page, "operations", "dark", 1280)
      const group = page.getByRole("group", { name: "Propriétés affichées" })
      const due = group.getByRole("checkbox", { name: "Échéance" })
      await expect(due).not.toBeChecked()
      const look = (name: string) =>
        group.locator("label.ud-toggle", { hasText: name }).evaluate((label) => ({
          fill: getComputedStyle(label).backgroundColor,
          check: getComputedStyle(label.querySelector(".ud-toggle-check")!).display,
          height: label.getBoundingClientRect().height,
        }))
      expect((await look("Échéance")).check).toBe("none")
      await due.focus()
      await page.keyboard.press("Space")
      await expect(due).toBeChecked()
      // The fill eases in on the motion roles: read it once the label's transitions have ended, not
      // midway (it read rgba(56, 47, 37, 0.745) under load, on the merge of wave 5).
      await group.locator("label.ud-toggle", { hasText: "Échéance" }).evaluate((label) => Promise.all(label.getAnimations({ subtree: true }).map((animation) => animation.finished.catch(() => undefined))))
      const on = await look("Échéance")
      expect(on.check).toBe("block")
      // The fill as a colour, whichever way the engine writes an opaque one.
      const opaque = (colour: string) => colour.replace(/^rgba\((\d+), (\d+), (\d+), 1\)$/, "rgb($1, $2, $3)")
      expect(opaque(on.fill)).toBe(opaque(await roleColour(page, "--interactive-selected")))
      // 32 on a mouse, never under the control height (Kaleb: "32 everywhere on a mouse (Recommended)").
      expect(on.height).toBeGreaterThanOrEqual(32)
      await group.locator("label.ud-toggle", { hasText: "Client" }).click()
      await expect(group.getByRole("checkbox", { name: "Client" })).not.toBeChecked()
    })

    // Wave 2 open issue 3: the copy and the checkbox run in the three engines. The clipboard is read
    // back where Playwright lets a page read it: Chromium with the clipboard permissions, Firefox
    // without (Playwright's Firefox allows the asynchronous clipboard). WebKit writes it, but neither
    // readText nor a paste reads it back there (refused, measured with and without
    // grantPermissions(["clipboard-read"]); clipboard-write is an unknown permission in WebKit), so
    // WebKit checks the text the button hands to navigator.clipboard.writeText.
    test("Copy: copies the link, says Copié in a polite region until the focus leaves, never the accent", async ({ page, context }) => {
      if (engine === "chromium") await context.grantPermissions(["clipboard-read", "clipboard-write"])
      if (engine === "webkit") {
        test.info().annotations.push({ type: "clipboard not read back", description: "WebKit refuses navigator.clipboard.readText and a paste here: the written text is read off writeText" })
        await page.addInitScript(() => {
          const written: string[] = []
          const write = navigator.clipboard.writeText.bind(navigator.clipboard)
          Object.assign(window, { udWritten: written })
          navigator.clipboard.writeText = (text: string) => {
            written.push(text)
            return write(text)
          }
        })
      }
      await openCatalog(page, "presentation", "light", 1280)
      // By its class: its name is its words, which change. The catalog's code block (Δ-283) has a copy too.
      const button = page.locator('.ud-copy[data-ud-copy-from="lien-catalogue"]')
      await expect(button).toHaveAccessibleName("Copier le lien")
      await button.click()
      await expect(button).toHaveText("Copié")
      await expect(button).toHaveAttribute("data-state", "copied")
      await expect(page.locator(".ud-copy-status")).toHaveText("Copié")
      const copied =
        engine === "webkit"
          ? await page.evaluate(() => (window as unknown as { udWritten: string[] }).udWritten.join("|"))
          : await page.evaluate(() => navigator.clipboard.readText())
      expect(copied).toBe("https://example.com/c/club-exemple")
      const icon = await button.evaluate((el) => getComputedStyle(el, "::before").maskImage || getComputedStyle(el, "::before").webkitMaskImage)
      expect(icon, "the check replaces the copy icon").toContain("M20 6 9 17l-5-5")
      expect(await button.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(await roleColour(page, "--primary"))
      const focused = () => button.evaluate((el) => el.ownerDocument.activeElement === el)
      if (engine === "webkit") {
        // WebKit does not focus a button on a click, as Safari (measured): the pointer leaving the
        // button stands in for the blur (copy.ts). Each path is driven on its own, so neither leans
        // on what the page holds after the button (a Tab that wraps and scrolls the pointer off it).
        expect(await focused(), "WebKit does not focus a button on a click").toBe(false)
        await page.mouse.move(0, 0)
        await expect(button, "the pointer leaving it").toHaveText("Copier le lien")
        await button.focus()
        await page.keyboard.press("Enter")
        await expect(button).toHaveText("Copié")
      } else {
        expect(await focused(), `${engine} focuses a button on a click`).toBe(true)
      }
      // The blur: the focus leaves, the pointer still on the button in Chromium and Firefox, never on
      // it in WebKit, so it is the blur that brings the words back.
      await page.keyboard.press("Tab")
      await expect(button, "the focus leaving it").toHaveText("Copier le lien")
    })

    // v5.2.0 (Δ-299, approved by Kaleb 2026-12-19, amends D-84): a ticked box is ink, the text colour,
    // never the accent: a tick repeats down a list.
    test("Checkbox: the box is 20px in a 44px target, the strong border at rest, the ink fill when ticked", async ({ page }) => {
      for (const theme of ["light", "dark"] as const) {
        await openCatalog(page, "presentation", theme, 1280)
        await page.getByRole("button", { name: "Filtrer" }).click()
        const read = (name: string) =>
          page.getByRole("checkbox", { name }).evaluate((input) => {
            const box = getComputedStyle(input, "::before")
            return { width: box.width, edge: box.borderTopColor, fill: box.backgroundColor, target: (input as HTMLElement).offsetWidth }
          })
        const [rest, ticked] = [await read("Impression DTF"), await read("Broderie")]
        expect(rest.width).toBe("20px")
        expect(rest.target).toBe(44)
        expect(rest.edge).toBe(await roleColour(page, "--border-strong"))
        expect(ticked.fill).toBe(await roleColour(page, "--foreground"))
      }
    })

    if (engine === "chromium") {
      test("axe passes with the dialog, the sheet and a toast open", async ({ page }) => {
        for (const [design, theme] of [["presentation", "light"], ["operations", "dark"]] as const) {
          await openCatalog(page, design, theme, 1280)
          await page.getByRole("button", { name: "Ajouter à la soumission" }).click()
          await expect(page.locator(".ud-toast").first()).toBeVisible()
          let result = await new AxeBuilder({ page }).analyze()
          expect(result.violations.map((v) => `toast ${v.id}`), `${design} ${theme}`).toEqual([])
          for (const [opener, role, name] of [["Guide des tailles", "dialog", "Guide des tailles"], ["Filtrer", "dialog", "Filtrer les articles"], ["Vider la soumission", "alertdialog", "Vider la soumission"]] as const) {
            await page.getByRole("button", { name: opener }).click()
            await expect(page.getByRole(role, { name })).toBeVisible()
            await page.waitForTimeout(400)
            result = await new AxeBuilder({ page }).analyze()
            expect(result.violations.map((v) => `${name} ${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`), `${design} ${theme}`).toEqual([])
            await page.keyboard.press("Escape")
            await expect(page.getByRole(role, { name })).toBeHidden()
          }
        }
      })
    }
  })
}
