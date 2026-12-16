import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"
import { goto } from "./navigate"

// W0-33 (ECH-527, docs/research/2026-12-components/wave-0-plan.md section 2.6): the task, print and
// operations pages with today's tokens, in every quadrant at 1440 and 375. showcase.spec.ts covers
// system, login, dashboard and analytics; proposal-options.spec.ts covers two of these pages under
// the proposals only. Each page opens alone (embed=1), at the browser's real width, so what is
// measured is the page and not the preview tool around it. One test per page, width and quadrant,
// so each has its own time limit and they run in parallel.

const PAGES = [
  "task",
  "print",
  "ops-queue",
  "ops-record",
  "ops-table",
  "ops-floor",
  // w5 slice 3
  "ops-board",
  // w5 slice 4
  "ops-costs",
] as const
type PageName = (typeof PAGES)[number]
const QUADRANTS = [
  { design: "presentation", theme: "light" },
  { design: "presentation", theme: "dark" },
  { design: "operations", theme: "light" },
  { design: "operations", theme: "dark" },
] as const
const WIDTHS = [
  { name: "desktop", width: 1440, height: 1000 },
  { name: "mobile", width: 375, height: 812 },
] as const

/**
 * Violations these pages have today, in every quadrant and at both widths. Listed and reported, not
 * fixed here: a page change is shown to Kaleb first. Remove a line when it is fixed; a new
 * violation fails the test.
 * - task: its top heading is an h2, so the document has no h1 (axe best practice).
 * - print: the page is a showcase document that sits inside the preview tool's own <main>; opened
 *   alone it has none. Not a defect of the page in the tool.
 */
const KNOWN_AXE: Partial<Record<PageName, string[]>> = {
  task: ["page-has-heading-one html"],
  print: ["landmark-one-main html"],
}

/**
 * Controls under 44px at 375 (ban 20). Each is a defect of the showcase page, not of a registry
 * part: the task page sets its own heights (32px and 36px in showcase/src/pages/task-tool/
 * task-tool.css) on every pointer. Remove a line when it is fixed; a new one fails the test.
 * A link inside a line of text is exempt, as WCAG 2.5.8 exempts it: its size is the text's.
 */
const KNOWN_SMALL_TARGETS: Partial<Record<PageName, string[]>> = {
  task: [
    'button "2 questions waiting on you"',
    'button "Dev: 6 in flight, 2 shipped today"',
    'button "Draft it now Recommended"',
    'button "Wait until we decide"',
    'button "More answers for Koda"',
    'button "Round the total only Recommended"',
    'button "Keep rounding each line"',
    'button "More answers for KASPER"',
  ],
}

/**
 * At 1024px on touch the task tool also shows its sidebar, whose rows set their own 36px height on
 * every pointer (task-tool.css, D-65's own layout), as its other controls do at 375.
 */
const KNOWN_SMALL_TARGETS_1024: Partial<Record<PageName, string[]>> = {
  task: [
    ...(KNOWN_SMALL_TARGETS.task ?? []),
    'button "Today 7"',
    'button "Projects"',
    'button "Dev 4 to sort"',
    'button "Day-to-day 9"',
    'button "Business 6"',
    'button "Ideas 4"',
  ],
}

const TARGETS =
  'a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="tab"], [role="checkbox"], [role="switch"], [role="radio"], [role="slider"], [role="combobox"], [role="menuitem"], [role="option"], [tabindex]:not([tabindex="-1"])'

async function openPage(page: Page, name: PageName, design: string, theme: string, width: "desktop" | "tablet" | "mobile", extra = "") {
  // goto: once more if Windows refused the socket (net::ERR_NO_BUFFER_SPACE, tests/e2e/navigate.ts).
  await goto(page, `/?embed=1&page=${name}&design=${design}&theme=${theme}&viewport=${width}&tokens=current${extra}`)
  // A page under the full suite's parallel load can take longer than the 5s default to draw.
  await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
  await expect(page.locator("html")).toHaveAttribute("data-design", design)
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme)
  await page.evaluate(() => document.fonts.ready)
  await expect
    .poll(() => page.evaluate(() => [...document.images].every((image) => image.complete && image.naturalWidth > 0)), { timeout: 30_000 })
    .toBe(true)
  await page.mouse.move(0, 0)
}

async function axeFindings(page: Page) {
  const result = await new AxeBuilder({ page }).analyze()
  return result.violations.flatMap((violation) => violation.nodes.map((node) => `${violation.id} ${String(node.target[0])}`)).sort()
}

/**
 * D-70 (Kaleb: "Lists none, tables light"): a list row draws no line under it, neither a border nor a
 * drawn ::before or ::after line; a data table keeps its --row-divider (tests/e2e/workbench-table.spec.ts).
 * A list row is an item of a list, a ud-list-row (the queue's, W3-07), or one of the task tool's rows.
 */
const LIST_ROWS = "ul > li, ol > li, .ud-list-row, .tt-row, .tt-devrow"

const listRowLines = (page: Page) =>
  page.evaluate((selector) => {
    const drawsLine = (style: CSSStyleDeclaration) => parseFloat(style.borderBottomWidth) > 0 && style.borderBottomStyle !== "none"
    return [...document.querySelectorAll<HTMLElement>(selector)]
      .filter((row) => row.getBoundingClientRect().height > 0)
      .filter((row) => [getComputedStyle(row), getComputedStyle(row, "::before"), getComputedStyle(row, "::after")].some(drawsLine))
      .map((row) => `${row.tagName.toLowerCase()}.${row.className.toString().split(" ").slice(0, 2).join(".")} "${row.innerText.replace(/\s+/g, " ").trim().slice(0, 40)}"`)
  }, LIST_ROWS)

const noSidewaysScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)

const smallTargets = (page: Page) =>
  page.evaluate((selector) => {
    const inLineOfText = (element: Element) =>
      element.tagName === "A" && getComputedStyle(element).display === "inline" && Boolean(element.closest("p, li, dd, td"))
    return [...document.querySelectorAll(selector)]
      .filter((element) => {
        const box = element.getBoundingClientRect()
        if (box.width === 0 || box.height === 0 || getComputedStyle(element).visibility === "hidden") return false
        if (inLineOfText(element)) return false
        // A widget's own form value (Base UI's hidden input): out of the tab order and of the
        // accessibility tree, 1px and clipped. Not a control a person aims at.
        if (element.getAttribute("aria-hidden") === "true" && element.getAttribute("tabindex") === "-1") return false
        // A ListRow's title is pressed through its ::after, which covers its row (D-86): the row is
        // its target, as a pointer finds it.
        // A board card's title is pressed the same way over its card (W5-16, D-111).
        const target = element.matches(".ud-list-row-title")
          ? (element.closest(".ud-list-row") ?? element)
          : element.matches(".ud-board-card-title")
            ? (element.closest(".ud-board-card") ?? element)
            : element
        const { offsetWidth, offsetHeight } = target as HTMLElement
        return offsetWidth < 44 || offsetHeight < 44
      })
      .map((element) => {
        const name = (element.getAttribute("aria-label") || (element as HTMLElement).innerText || "").replace(/\s+/g, " ").trim()
        return `${element.tagName.toLowerCase()} "${name}"`
      })
      .sort()
  }, TARGETS)

const SCREENSHOT = {
  fullPage: true,
  animations: "disabled",
  // Exact colour, as the workbench baselines: one token step is under Playwright's default colour
  // threshold. More slack than a matrix: a whole page is larger, and the operations table's header
  // labels land half a pixel apart from run to run (193 and 277 pixels, twice in about 150 runs). A
  // token step or a control's new boundary moves thousands on these pages.
  threshold: 0,
  maxDiffPixels: 500,
  // A long page under load takes more than the default 5s to give two equal shots in a row.
  timeout: 30_000,
} as const

for (const name of PAGES) {
  for (const width of WIDTHS) {
    for (const { design, theme } of QUADRANTS) {
      // A printed page has one theme (D-66, departure 3).
      if (name === "print" && theme === "dark") continue
      const quadrant = `${design}-${theme}`

      test(`${name} at ${width.width}px, ${quadrant}: axe, no sideways scroll, targets, baseline`, async ({ page }) => {
        await page.setViewportSize({ width: width.width, height: width.height })
        await openPage(page, name, design, theme, width.name)

        expect.soft(await axeFindings(page), "axe").toEqual([...(KNOWN_AXE[name] ?? [])].sort())
        expect.soft(await noSidewaysScroll(page), "no sideways scroll").toBe(true)
        expect.soft(await listRowLines(page), "no list row draws a line under it (D-70)").toEqual([])
        if (width.name === "mobile") {
          expect.soft(await smallTargets(page), "every control 44px or more at 375").toEqual([...(KNOWN_SMALL_TARGETS[name] ?? [])].sort())
        }
        await expect.soft(page).toHaveScreenshot(`${name}-${width.width}-${quadrant}.png`, SCREENSHOT)
      })
    }
  }
}

// The print page, as it prints: the print media emulated, light only, at the desk width.
for (const design of ["presentation", "operations"] as const) {
  test(`print, printed, ${design}-light: axe, no sideways scroll, baseline`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.emulateMedia({ media: "print" })
    await openPage(page, "print", design, "light", "desktop")

    expect.soft(await axeFindings(page), "axe").toEqual([...(KNOWN_AXE.print ?? [])].sort())
    expect.soft(await noSidewaysScroll(page), "no sideways scroll").toBe(true)
    await expect.soft(page).toHaveScreenshot(`print-printed-${design}-light.png`, SCREENSHOT)
  })
}

// Test hardening (W2-37, Δ-119). A tablet held in the hand: 1024px wide with a coarse pointer, where
// every control is 44px (D-69: 44 on touch at every width), not only under 768px.
test.describe("at 1024px on touch", () => {
  test.use({ hasTouch: true })
  for (const name of PAGES) {
    test(`${name} at 1024px on touch, operations-light: every control 44px or more`, async ({ page }) => {
      await page.setViewportSize({ width: 1024, height: 768 })
      expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches), "touch emulation reports a coarse pointer").toBe(true)
      await openPage(page, name, "operations", "light", "tablet")
      expect(await smallTargets(page), "every control 44px or more at 1024 on touch").toEqual([...(KNOWN_SMALL_TARGETS_1024[name] ?? [])].sort())
    })
  }
})

// The app-wide Compact setting (D-70, D-11 amended) on every operations page: 36px rows and controls
// must not cost a label, a name or a contrast pair. Both themes, at the desk width.
for (const name of ["ops-queue", "ops-record", "ops-table", "ops-floor"] as const) {
  for (const theme of ["light", "dark"] as const) {
    test(`${name}, compact density, operations-${theme}: axe`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 1000 })
      await openPage(page, name, "operations", theme, "desktop", "&density=compact")
      await expect(page.locator("html")).toHaveAttribute("data-density", "compact")
      expect(await axeFindings(page), "axe").toEqual([...(KNOWN_AXE[name] ?? [])].sort())
      expect(await noSidewaysScroll(page), "no sideways scroll").toBe(true)
    })
  }
}
