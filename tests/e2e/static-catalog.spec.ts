import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"
import { defineStaticBatch2, openCatalog } from "./static-batch2"

// W1-25 (D-74, Δ-85, Δ-86): examples/static-catalog.html, the shipped static reference screen, with
// static batch 1 in it (ud-steps, ud-search, ud-pagination, ud-progress, ud-alert, ud-disclosure), and
// since wave 2 static batch 2 (W2-32: the dialog, sheet and confirm, the toasts, the choice groups,
// the product tiles, the copy button and the checkboxes; static-batch2.ts). It is checked as a product
// copies it: dist/tokens.css and dist/ud-static.js, in every profile and theme, at 1280 and at 375.
// The page's Google Fonts are blocked, so a font never decides a result.

const VIEWS = [
  ["presentation", "light"],
  ["presentation", "dark"],
  ["operations", "light"],
  ["operations", "dark"],
] as const

test.describe("the static catalog", () => {
  for (const [design, theme] of VIEWS) {
    test(`passes axe and fits 375, ${design} ${theme}`, async ({ page }) => {
      for (const width of [1280, 375]) {
        await openCatalog(page, design, theme, width)
        const result = await new AxeBuilder({ page }).analyze()
        expect(
          result.violations.map((v) => `${width} ${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`),
          `${design} ${theme} at ${width}`,
        ).toEqual([])
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
        expect(overflow, `${design} ${theme} at ${width} scrolls sideways`).toBeLessThanOrEqual(0)
      }
    })
  }

  test("static batch 1 reads as it says: steps, search, pages, progress, alert, questions", async ({ page }) => {
    await openCatalog(page, "presentation", "light", 1280)

    // ud-steps: the current step in ink at 600, a done step with a check and no number, a step to come
    // with its number. Its mark is the tag shape, never a pill (ban 12).
    const steps = page.getByRole("list", { name: "Étapes de la commande" })
    const read = (n: number) =>
      steps.locator("li").nth(n).evaluate((li) => {
        const mark = getComputedStyle(li, "::before")
        const check = getComputedStyle(li, "::after")
        return { weight: getComputedStyle(li).fontWeight, markFill: mark.backgroundColor, figure: mark.color, radius: mark.borderTopLeftRadius, check: check.content, ink: getComputedStyle(document.body).color }
      })
    const [done, current, next] = [await read(0), await read(1), await read(2)]
    expect(current.weight).toBe("600")
    expect(current.markFill, "the current step's mark is ink").toBe(current.ink)
    expect(done.check, "a done step draws its check").toBe('""')
    expect(done.figure, "a done step hides its number under the check").toBe("rgba(0, 0, 0, 0)")
    expect(next.check, "a step to come draws no check").toBe("none")
    expect(next.radius).not.toBe("9999px")
    await expect(steps.locator('[aria-current="step"]')).toHaveText("Tailles")

    // ud-search: the field keeps its own height and the magnifier sits inside it, clear of the text.
    const search = page.getByRole("search")
    const field = search.getByRole("searchbox", { name: "Chercher un article" })
    const box = (await field.boundingBox())!
    expect(box.height).toBeGreaterThanOrEqual(44)
    const glass = await search.evaluate((form) => {
      const style = getComputedStyle(form, "::before")
      return { width: style.width, inset: parseFloat(style.left), mask: style.maskImage || style.webkitMaskImage }
    })
    expect(glass.width).toBe("16px")
    expect(glass.mask).toContain("data:image/svg+xml")
    const indent = await field.evaluate((input) => parseFloat(getComputedStyle(input).paddingLeft))
    expect(indent, "the text starts after the magnifier").toBeGreaterThan(glass.inset + 16)

    // ud-pagination: each link a touch target, the current page on the selected role and not the
    // accent, and an end with nowhere to go out of the tab order.
    const pages = page.getByRole("navigation", { name: "Pages du catalogue" })
    for (const link of await pages.getByRole("link").all()) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    const currentPage = pages.locator('[aria-current="page"]')
    await expect(currentPage).toHaveText("1")
    const colours = await currentPage.evaluate((a) => {
      const probe = (value: string) => {
        const span = document.createElement("span")
        span.style.color = value
        document.body.appendChild(span)
        const colour = getComputedStyle(span).color
        span.remove()
        return colour
      }
      return { fill: getComputedStyle(a).backgroundColor, selected: probe("var(--interactive-selected)"), primary: probe("var(--primary)") }
    })
    expect(colours.fill).toBe(colours.selected)
    expect(colours.fill).not.toBe(colours.primary)
    await expect(pages.locator(".ud-pagination-prev")).toHaveAttribute("aria-disabled", "true")
    await expect(pages.locator(".ud-pagination-prev")).not.toHaveAttribute("href")

    // ud-progress: a progressbar with its value in words, its fill the share the value says.
    const bar = page.getByRole("progressbar", { name: "18 tailles reçues sur 24" })
    await expect(bar).toHaveAttribute("aria-valuetext", "18 tailles reçues sur 24")
    const share = await bar.evaluate((track) => (track.firstElementChild as HTMLElement).getBoundingClientRect().width / track.getBoundingClientRect().width)
    expect(share).toBeCloseTo(0.75, 2)

    // ud-alert: the tone fills it and draws its edge (it is not a card), at --radius-lg.
    const alert = page.locator(".ud-alert")
    const look = await alert.evaluate((el) => ({ border: getComputedStyle(el).borderTopStyle, radius: getComputedStyle(el).borderTopLeftRadius }))
    expect(look.border).toBe("solid")
    expect(look.radius).toBe("16px")

    // ud-disclosure: closed until asked, opened by the keyboard, the chevron turned on open.
    const question = page.locator(".ud-disclosure").first()
    const turn = () => question.locator("summary").evaluate((s) => getComputedStyle(s, "::after").transform)
    const closed = await turn()
    await question.locator("summary").focus()
    await page.keyboard.press("Enter")
    await expect(question).toHaveAttribute("open", "")
    await expect.poll(turn).not.toBe(closed)
    await expect(question.getByText("Comparez avec un vêtement")).toBeVisible()
  })

  // Δ-145 (Kaleb, 2026-12-12: "Previous, Page 5 of 12, Next (Recommended)"): on a phone the pages are
  // one line, Précédent, "Page 1 sur 2", Suivant, the numbers hidden; on a desk the numbers, the line
  // hidden. A screen reader hears one or the other, never both.
  for (const [design, theme] of VIEWS) {
    test(`ud-pagination is one line at 375 and the numbers at 1280, ${design} ${theme}`, async ({ page }) => {
      await openCatalog(page, design, theme, 375)
      const pages = page.getByRole("navigation", { name: "Pages du catalogue" })
      const line = pages.locator(".ud-pagination-page")
      await expect(line).toBeVisible()
      await expect(line).toHaveText("Page 1 sur 2")
      await expect(pages.locator('[aria-current="page"]')).toBeHidden()
      await expect(pages.getByRole("link")).toHaveCount(1)
      await expect(pages.getByRole("link", { name: "Suivant" })).toBeVisible()
      await expect(pages.locator(".ud-pagination-prev")).toBeVisible()
      const boxes = await pages.evaluate((nav) =>
        Array.from(nav.children)
          .filter((child) => getComputedStyle(child).display !== "none")
          .map((child) => {
            const box = child.getBoundingClientRect()
            return { text: (child as HTMLElement).innerText.trim(), top: box.top, height: box.height, right: box.right }
          }),
      )
      expect(boxes.map((box) => box.text)).toEqual(["Précédent", "Page 1 sur 2", "Suivant"])
      expect(new Set(boxes.map((box) => Math.round(box.top))).size, "one line").toBe(1)
      for (const box of boxes) expect(box.height, box.text).toBeGreaterThanOrEqual(44)
      const navRight = await pages.evaluate((nav) => nav.getBoundingClientRect().right)
      expect(boxes.at(-1)!.right, "Suivant sits at the end").toBeCloseTo(navRight, 0)
      const snapshot = await pages.ariaSnapshot()
      expect(snapshot).toContain("Page 1 sur 2")
      expect(snapshot).not.toMatch(/link "1"/)

      await openCatalog(page, design, theme, 1280)
      const desk = page.getByRole("navigation", { name: "Pages du catalogue" })
      await expect(desk.locator(".ud-pagination-page")).toBeHidden()
      await expect(desk.locator('[aria-current="page"]')).toBeVisible()
      await expect(desk.getByRole("link")).toHaveCount(3)
      expect(await desk.ariaSnapshot()).not.toContain("Page 1 sur 2")
    })
  }

  // Δ-86: React's Skeleton and ud-skeleton pulse at the same pace, --motion-duration-ambient, and
  // neither moves under reduced motion. Under Tailwind 4 the React one ran Tailwind's 2s.
  test("the React and static skeletons pulse on the same motion role, and hold still under reduced motion", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    for (const motion of ["no-preference", "reduce"] as const) {
      await page.emulateMedia({ reducedMotion: motion })
      await page.goto("/?component=skeleton&design=operations&theme=light")
      await expect(page.getByTestId("workbench")).toBeVisible({ timeout: 30_000 })
      const read = (selector: string) =>
        page.locator(selector).first().evaluate((el) => {
          const style = getComputedStyle(el)
          return { name: style.animationName, duration: style.animationDuration, easing: style.animationTimingFunction }
        })
      const [react, stat] = [await read('[data-slot="skeleton"]'), await read(".ud-skeleton")]
      if (motion === "reduce") {
        expect(react.name).toBe("none")
        expect(stat.name).toBe("none")
      } else {
        expect(react.duration).toBe("1.2s")
        expect(stat.duration).toBe(react.duration)
        expect(stat.easing).toBe(react.easing)
      }
    }
  })
})

defineStaticBatch2("chromium")
