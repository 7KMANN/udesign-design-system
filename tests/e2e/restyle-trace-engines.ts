import { expect, test, type BrowserName, type Locator, type Page } from "@playwright/test"
import { goto } from "./navigate"

// Wave 5 slice 5 (W5-28, Δ-245 proposed): the Firefox and WebKit legs of restyle-trace.spec.ts (W5-14,
// D-110), one engine per spec file (restyle-trace-firefox.spec.ts, restyle-trace-webkit.spec.ts).
// Neither engine gives Playwright a style trace, so a leg cannot count restyled elements as the
// Chromium trace does. It checks what D-45 and D-85 are about instead, on the same long presentation
// pages, for the frozen v4.3.0 Radix part and the v5.0.0 Base UI part side by side:
// - the page keeps its scroll while the overlay is open and after it closes;
// - nothing behind it moves sideways when the lock takes the scrollbar away (the content box keeps its
//   left edge and its width);
// - the lock leaves nothing behind on <html> and <body> once it closes.
// It also logs the time from the press to the second frame after the overlay shows, for the report and
// D-110; that figure depends on the machine, so nothing asserts it.

type Part = "dialog" | "sheet" | "select"

interface Cycle {
  scrollBefore: number
  scrollOpen: number
  scrollAfter: number
  shift: number
  widthChange: number
  styleBefore: string
  styleAfter: string
  openMs: number
}

const snapshot = (page: Page, probe: Locator) =>
  probe.evaluate((element) => {
    const box = element.getBoundingClientRect()
    return {
      left: box.left,
      width: box.width,
      scroll: window.scrollY,
      style: `${document.documentElement.getAttribute("style") ?? ""} | ${document.body.getAttribute("style") ?? ""}`,
    }
  })

async function cycle(page: Page, probe: Locator, open: () => Promise<void>, opened: Locator): Promise<Cycle> {
  await page.waitForTimeout(300)
  const before = await snapshot(page, probe)
  const start = await page.evaluate(() => performance.now())
  await open()
  await expect(opened).toBeVisible()
  const shown = await page.evaluate(() => new Promise<number>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(performance.now())))))
  await page.waitForTimeout(400)
  const during = await snapshot(page, probe)
  await page.keyboard.press("Escape")
  await expect(opened).toHaveCount(0)
  await page.waitForTimeout(400)
  const after = await snapshot(page, probe)
  return {
    scrollBefore: before.scroll,
    scrollOpen: during.scroll,
    scrollAfter: after.scroll,
    shift: Math.abs(during.left - before.left),
    widthChange: Math.abs(during.width - before.width),
    styleBefore: before.style,
    styleAfter: after.style,
    openMs: Math.round(shown - start),
  }
}

export function defineRestyleEngine(engine: BrowserName) {
  test.describe(`restyle trace, ${engine} leg (W5-28, D-110)`, () => {
    for (const part of ["dialog", "sheet", "select"] as const satisfies readonly Part[]) {
      test(`${part} on a long presentation page, v4.3.0 and v5.0.0: the scroll kept, nothing behind moves, the lock leaves nothing`, async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 900 })
        await goto(page, `/?page=system&component=${part}&design=presentation&theme=light`)
        await expect(page.locator('[data-testid="v4-compare"]').first()).toBeVisible()
        await expect(page.locator(".wbx-frame-loading")).toHaveCount(0, { timeout: 60_000 })
        // Both engines draw overlay scrollbars headless here, which take no room (measured 0px; Firefox's
        // ui.useOverlayScrollbars and a styled ::-webkit-scrollbar in WebKit did not change it), so the
        // sideways check holds with no scrollbar to take away; the classic 15px case is Chromium's leg.
        const bar = await page.evaluate(() => window.innerWidth - document.documentElement.clientWidth)
        const lines: string[] = [`scrollbar ${bar}px`]
        for (const version of ["v4", "v5"] as const) {
          const side = page.locator(`[data-testid="v4-compare"] [data-version="${version}"]`).first()
          // What sits behind the overlay: the compare block itself, measured for its left edge and width.
          const probe = page.locator('[data-testid="v4-compare"]').first()
          const runs: Cycle[] = []
          for (let run = 0; run < 3; run += 1) {
            if (part === "select") {
              const trigger = side.getByRole("combobox", { name: "Méthode", exact: true })
              await trigger.scrollIntoViewIfNeeded()
              runs.push(await cycle(page, probe, () => trigger.click(), page.getByRole("listbox")))
            } else {
              const trigger = side.getByRole("button", { name: `Ouvrir (${version})` })
              await trigger.scrollIntoViewIfNeeded()
              // D-85's page: scrolled down 600px.
              await page.evaluate(() => window.scrollTo(0, Math.max(window.scrollY, 600)))
              runs.push(await cycle(page, probe, () => trigger.click(), page.getByRole("dialog")))
            }
          }
          for (const [index, run] of runs.entries()) {
            const where = `${part} ${version}, cycle ${index + 1}`
            expect(run.scrollOpen, `${where}: the page keeps its scroll while open`).toBe(run.scrollBefore)
            expect(run.scrollAfter, `${where}: the page keeps its scroll after it closes`).toBe(run.scrollBefore)
            expect(run.shift, `${where}: what is behind does not move sideways`).toBeLessThanOrEqual(0.5)
            expect(run.widthChange, `${where}: what is behind keeps its width`).toBeLessThanOrEqual(0.5)
            expect(run.styleAfter, `${where}: the lock leaves nothing on <html> and <body>`).toBe(run.styleBefore)
          }
          lines.push(`${version}: open to the second frame ${runs.map((run) => run.openMs).join(", ")}ms`)
        }
        const line = `${part}, ${engine}, long presentation page: ${lines.join("; ")}`
        console.log(`[restyle] ${line}`)
        test.info().annotations.push({ type: "restyle", description: line })
      })
    }
  })
}
