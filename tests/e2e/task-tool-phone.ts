import { expect, test, type BrowserName, type Page } from "@playwright/test"

// The task tool on a phone (wave 2 open issues 7 and 8, ECH-527). With ?lang=fr the Today header's
// "Aujourd'hui" drew over the Moi / Jules / Tout le monde switch (at presentation's 40px at every
// phone width, at operations' 20px at 320); in a device frame the tool's bottom bar sat above the
// screen's foot, under the toasts lifted by --toaster-inset-bottom; and the hold toast's corner read
// its 6px fallback, not the --task-radius token, since sonner's box sat outside the scenario region.
// Chromium runs these from task-tool-phone.spec.ts, Firefox (Firefox for Android's engine) from
// task-tool-phone-firefox.spec.ts.

const WIDTHS = [320, 375, 430] as const

async function openTask(page: Page, design: string, lang: "fr" | "en", width: number) {
  await page.setViewportSize({ width, height: 812 })
  await page.goto(`/?embed=1&page=task&design=${design}&theme=light&viewport=mobile&tokens=current${lang === "fr" ? "&lang=fr" : ""}`)
  await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
  await expect(page.locator(".tt-head")).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
}

/**
 * Every line of text the tool shows, as it shows: each text box cut by the ancestors that clip it
 * (a title's ellipsis, the scrolling pane under the bottom bar), then checked against every other.
 * Returns the pairs that draw over each other by more than a pixel each way.
 */
const textOverlaps = (page: Page) =>
  page.evaluate(() => {
    const root = document.querySelector(".tt-shell")!
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    const boxes: { el: Element; text: string; r: { left: number; right: number; top: number; bottom: number } }[] = []
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const el = node.parentElement
      if (!el || !node.textContent?.trim() || el.closest(".tt-sr, .sr-only") || getComputedStyle(el).visibility === "hidden") continue
      const range = document.createRange()
      range.selectNodeContents(node)
      for (const raw of Array.from(range.getClientRects())) {
        let r = { left: raw.left, right: raw.right, top: raw.top, bottom: raw.bottom }
        for (let a: Element | null = el; a && a !== document.documentElement; a = a.parentElement) {
          const style = getComputedStyle(a)
          if (style.overflowX === "visible" && style.overflowY === "visible") continue
          const c = a.getBoundingClientRect()
          r = { left: Math.max(r.left, c.left), right: Math.min(r.right, c.right), top: Math.max(r.top, c.top), bottom: Math.min(r.bottom, c.bottom) }
        }
        if (r.right - r.left < 1 || r.bottom - r.top < 1 || r.bottom < 0 || r.top > window.innerHeight) continue
        boxes.push({ el, text: node.textContent.trim().slice(0, 40), r })
      }
    }
    const pairs: string[] = []
    boxes.forEach((a, i) =>
      boxes.slice(i + 1).forEach((b) => {
        const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left)
        const y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top)
        if (x > 1 && y > 1 && a.el !== b.el) pairs.push(`"${a.text}" over "${b.text}"`)
      }),
    )
    return pairs
  })

/** The title's size against the type scale's --text-h1, read off a probe beside it. */
const titleAgainstScale = (page: Page) =>
  page.locator(".tt-head h2").evaluate((title) => {
    const probe = document.createElement("span")
    probe.style.fontSize = "var(--text-h1)"
    title.parentElement!.append(probe)
    const scale = getComputedStyle(probe).fontSize
    probe.remove()
    return { title: getComputedStyle(title).fontSize, scale }
  })

export function defineTaskToolPhone(engine: BrowserName) {
  test.describe(`the task tool on a phone, ${engine}`, () => {
    for (const design of ["operations", "presentation"] as const) {
      for (const lang of ["fr", "en"] as const) {
        test(`no line of text draws over another, the title at the type scale's size: ${design}, ${lang}, at ${WIDTHS.join(", ")}`, async ({ page }) => {
          for (const width of WIDTHS) {
            await openTask(page, design, lang, width)
            await expect(page.locator(".tt-head h2")).toHaveText(lang === "fr" ? "Aujourd'hui" : "Today")
            expect(await textOverlaps(page), `${design} ${lang} at ${width}`).toEqual([])
            const size = await titleAgainstScale(page)
            expect(size.title, `${design} ${lang} at ${width}: the title keeps --text-h1`).toBe(size.scale)
            expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${width} scrolls sideways`).toBeLessThanOrEqual(0)
          }
        })
      }
    }

    test("in a device frame the bottom bar sits at the screen's foot, and the hold toast sits above it, never over it", async ({ page }) => {
      for (const width of WIDTHS) {
        await openTask(page, "operations", "fr", width)
        const bar = page.locator(".tt-bottombar")
        const barBox = (await bar.boundingBox())!
        expect(barBox.y + barBox.height, `${width}: the bar's foot is the screen's`).toBeCloseTo(812, 0)
        expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight), `${width}: the page itself does not scroll`).toBeLessThanOrEqual(0)
        await page.locator('[data-slot="task-check"]').first().click()
        const toast = page.locator("[data-sonner-toast]").filter({ has: page.locator('[data-slot="toast"][data-scenario="task"]') }).first()
        await expect(toast).toBeVisible()
        // The toast slides in: read it once it has settled.
        await expect
          .poll(async () => {
            const box = (await toast.boundingBox())!
            return Math.round(box.y + box.height)
          })
          .toBeLessThanOrEqual(Math.round(barBox.y))
      }
    })

    // A product's --task-radius, whatever its value, reaches the toast's box (sonner's <li>, a portal
    // outside the tool's data-scenario region): 9px here, so the 6px fallback cannot pass for it.
    test("the hold toast's corner reads the --task-radius token, not its fallback, outside the scenario region", async ({ page }) => {
      await openTask(page, "presentation", "fr", 375)
      expect(await page.evaluate(() => Boolean(document.body.closest("[data-scenario]"))), "no scenario on body or html").toBe(false)
      await page.addStyleTag({ content: '[data-scenario="task"] { --task-radius: 9px; }' })
      await page.locator('[data-slot="task-check"]').first().click()
      const toast = page.locator("[data-sonner-toast]").filter({ has: page.locator('[data-slot="toast"][data-scenario="task"]') }).first()
      await expect(toast).toBeVisible()
      await expect(toast).toHaveAttribute("data-scenario", "task")
      expect(await toast.evaluate((node) => getComputedStyle(node).borderTopLeftRadius)).toBe("9px")
    })
  })
}
