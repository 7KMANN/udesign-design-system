import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"
import { openCatalog } from "./static-batch2"

// Wave 4 slice 4 (W4-22 to W4-27; D-97, D-101, Δ-207 to Δ-209 proposed): the record, end to end. The
// title and the next step edit in place (Enter saves, Escape puts back, Tab saves and moves on);
// a picked status applies at once with Annuler for 8s and Ctrl+Z after (Kaleb, Q3: "Apply now, 8s
// Annuler toast (Recommended)"); the fake API refuses one owner, with an error toast and the value
// put back; the invoice is read-only with its reason; the properties sit beside the main column from
// 1024px and fold behind "Details" under it. The record's pages in the four quadrants at 1440 and 375
// are in pages.spec.ts; this file checks the states those pages do not reach, and the workbench pages
// of this slice. The page is English (the showcase's <html lang="en">), so the fold says "Details";
// "Détails" is checked in French on the workbench and in Vitest.

async function openRecord(page: Page, { width = 1440, theme = "light", design = "operations" } = {}) {
  await page.setViewportSize({ width, height: width < 768 ? 812 : 1000 })
  const viewport = width < 768 ? "mobile" : width < 1024 ? "tablet" : "desktop"
  await page.goto(`/?embed=1&page=ops-record&design=${design}&theme=${theme}&viewport=${viewport}&tokens=current`)
  await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
}

const toastNamed = (page: Page, title: string | RegExp) =>
  page.locator('[data-slot="toast"]', { has: page.locator('[data-slot="toast-title"]', { hasText: title }) })

async function pressUndo(page: Page) {
  await expect(page.locator('[role="menu"], [data-slot="picker-content"]')).toHaveCount(0)
  await page.keyboard.press("Control+z")
}

async function axeFindings(page: Page, include?: string) {
  const builder = new AxeBuilder({ page })
  const result = await (include ? builder.include(include) : builder).analyze()
  return result.violations.flatMap((violation) => violation.nodes.map((node) => `${violation.id} ${String(node.target[0])}`)).sort()
}

const title = (page: Page) => page.getByTestId("record-title")
const heading = (page: Page) => page.getByRole("heading", { level: 1 })

test.describe("the record's edit model (W4-22, W4-27)", () => {
  test("the title: a click edits, Enter saves, Annuler stays 8s, and Ctrl+Z puts it back", async ({ page }) => {
    await openRecord(page)
    const before = (await heading(page).innerText()).trim()
    // The heading reads the job's name alone; "Title" is said as the button's hint (question 124, b).
    await expect(title(page)).toHaveAccessibleName(before)
    await expect(heading(page)).toHaveAccessibleName(before)
    await expect(title(page)).toHaveAccessibleDescription("Title Press Enter to edit")
    await title(page).click()
    const field = page.getByRole("textbox", { name: "Title" })
    await expect(field).toBeFocused()
    // The field is the title's own size: the edit does not jump.
    const size = await field.evaluate((element) => getComputedStyle(element).fontSize)
    expect(size).toBe(await heading(page).evaluate((element) => getComputedStyle(element).fontSize))
    await field.fill("Staff kit for Boréal Café")
    await page.keyboard.press("Enter")
    await expect(heading(page)).toHaveText("Staff kit for Boréal Café", { useInnerText: true })
    await expect(title(page)).toBeFocused()
    const shown = toastNamed(page, /^Renamed J-\d+: Staff kit for Boréal Café$/)
    await expect(shown).toBeVisible()
    await expect(shown.getByRole("button", { name: /^Undo/ })).toBeVisible()
    // 8s, not a success toast's 5s: still there past 6s, gone a little after 8s.
    await page.waitForTimeout(6500)
    await expect(shown).toBeVisible()
    await expect(shown).toHaveCount(0, { timeout: 6000 })
    // After the toast closed, Ctrl+Z from the value (not a text field) puts it back.
    await title(page).focus()
    await pressUndo(page)
    await expect(heading(page)).toHaveText(before, { useInnerText: true })
  })

  test("Escape puts the title back and returns the focus; an empty title stays in edit", async ({ page }) => {
    await openRecord(page)
    const before = (await heading(page).innerText()).trim()
    await title(page).focus()
    await page.keyboard.press("Enter")
    const field = page.getByRole("textbox", { name: "Title" })
    await expect(field).toBeFocused()
    await page.keyboard.type(" and more")
    await page.keyboard.press("Escape")
    await expect(heading(page)).toHaveText(before, { useInnerText: true })
    await expect(title(page)).toBeFocused()
    await expect(page.locator('[data-slot="toast"]')).toHaveCount(0)

    await page.keyboard.press("F2")
    await expect(field).toBeFocused()
    await field.fill("")
    await page.keyboard.press("Enter")
    await expect(field).toHaveAttribute("aria-invalid", "true")
    await expect(page.locator('[data-slot="editable-text-error"]')).toHaveText("This field cannot be empty.")
    expect(await axeFindings(page, '[data-slot="app-shell-header"]')).toEqual([])
    await page.keyboard.press("Escape")
    await expect(heading(page)).toHaveText(before, { useInnerText: true })
  })

  test("the next step: Tab saves on the blur and moves on, with its Undo", async ({ page }) => {
    await openRecord(page)
    const next = page.getByTestId("record-next")
    await next.click()
    const field = page.getByRole("textbox", { name: "Next step" })
    await field.fill("Call Sofia about the cap logo")
    await page.keyboard.press("Tab")
    await expect(field).toHaveCount(0)
    await expect(next).toHaveAccessibleName("Next step Call Sofia about the cap logo")
    await expect(next).not.toBeFocused()
    await expect(toastNamed(page, "Next step: Call Sofia about the cap logo")).toBeVisible()
  })

  // Skeptic FIX-NOW 8: cleared, the toast says so, never "Next step: " with nothing after it.
  test("the next step cleared: its toast says Next step cleared", async ({ page }) => {
    await openRecord(page)
    const next = page.getByTestId("record-next")
    await next.click()
    const field = page.getByRole("textbox", { name: "Next step" })
    await field.fill("")
    await page.keyboard.press("Enter")
    await expect(field).toHaveCount(0)
    await expect(toastNamed(page, "Next step cleared")).toBeVisible()
    await expect(toastNamed(page, /^Next step: $/)).toHaveCount(0)
  })

  test("a status picked in the properties applies at once with its toast; Ctrl+Z puts it back", async ({ page }) => {
    await openRecord(page)
    const header = page.locator("header").filter({ has: page.getByTestId("record-more") })
    const badge = header.locator('[data-slot="badge"]').first()
    const before = (await badge.innerText()).trim()
    const status = page.getByTestId("record-side").getByRole("combobox", { name: /^Status/ })
    await expect(status).toHaveAccessibleName(new RegExp(`^Status.* ${before}$`))
    await status.click()
    await page.getByRole("option", { name: "Quote sent" }).click()
    await expect(badge).toHaveText("Quote sent")
    await expect(toastNamed(page, /^Moved J-\d+ to Quote sent$/)).toBeVisible()
    // The change is on the record's activity, today.
    await page.getByRole("tab", { name: "Activity" }).click()
    const timeline = page.getByTestId("record-timeline")
    await expect(timeline.getByRole("heading", { level: 3 }).first()).toHaveText("Today")
    await expect(timeline.locator(".ud-timeline-item").first()).toContainText("Maya changed the status to quote sent")
    await page.getByRole("tab", { name: "Activity" }).focus()
    await pressUndo(page)
    await expect(badge).toHaveText(before)
  })

  test("the fake API refuses an owner: an error toast says why and the value goes back", async ({ page }) => {
    await openRecord(page)
    const owner = page.getByTestId("record-side").getByRole("combobox", { name: /^Owner/ })
    const before = (await owner.getAttribute("aria-label"))!
    await owner.click()
    await page.getByRole("option", { name: "Rosalie" }).click()
    const refused = toastNamed(page, "Owner not changed")
    await expect(refused).toBeVisible({ timeout: 5000 })
    await expect(refused).toContainText("Rosalie is away until Monday.")
    await expect(owner).toHaveAttribute("aria-label", before)
    await expect(owner).toHaveAttribute("data-reverted")
  })

  test("the invoice is read-only: its lock gives the reason on hover and on a press", async ({ page }) => {
    await openRecord(page)
    const invoice = page.getByTestId("record-invoice")
    await expect(invoice.getByText("Not invoiced yet")).toBeVisible()
    const lock = invoice.getByRole("button", { name: "Why it is locked" })
    // 24px on a mouse from 768px.
    expect((await lock.boundingBox())!.height).toBe(24)
    await lock.hover()
    await expect(page.getByRole("tooltip")).toContainText("Invoice Ninja")
    await lock.click()
    await expect(lock).toHaveAttribute("aria-expanded", "true")
    await expect(invoice.locator('[data-slot="property-reason"]')).toBeVisible()
  })

  test("axe finds nothing with the title in edit and the reason shown, in both themes", async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await openRecord(page, { theme })
      await title(page).click()
      await page.getByTestId("record-invoice").getByRole("button", { name: "Why it is locked" }).click()
      await page.mouse.move(0, 0)
      expect(await axeFindings(page), theme).toEqual([])
    }
  })
})

test.describe("the record's layout (W4-24, Δ-207)", () => {
  test("from 1024px the properties sit beside the main column, sticky, on a 1px rule, with no card", async ({ page }) => {
    await openRecord(page)
    const side = page.locator(".ud-record-side")
    const main = page.locator(".ud-record-main")
    const [sideBox, mainBox] = [(await side.boundingBox())!, (await main.boundingBox())!]
    expect(sideBox.x).toBeGreaterThan(mainBox.x + mainBox.width - 1)
    // --record-side-width, 18.5rem: 296px.
    expect(sideBox.width).toBeCloseTo(296, 0)
    const look = await side.evaluate((element) => {
      const style = getComputedStyle(element)
      const inner = getComputedStyle(element.firstElementChild!)
      return { rule: style.borderLeftWidth, ruleStyle: style.borderLeftStyle, shadow: style.boxShadow, sticky: inner.position, summary: getComputedStyle(element.querySelector("summary")!).display }
    })
    expect(look).toEqual({ rule: "1px", ruleStyle: "solid", shadow: "none", sticky: "sticky", summary: "none" })
    await expect(page.locator(".ud-record-side details")).toHaveAttribute("open", "")
    // The main column is at most --content-max (64rem in operations).
    expect(mainBox.width).toBeLessThanOrEqual(1024 + 1)
  })

  // v5.2.0 (P-11 and the property list's 1px): the edges line up. The sidebar's rule starts at the
  // header's line, the line items' words start under the card's title and end at its inset, and every
  // property's words start on one line, whatever holds them (a Picker, the DatePicker, a TimeField,
  // plain text).
  test("the sidebar's rule meets the header's line, the table keeps the card's inset, the values share one start (P-11)", async ({ page }) => {
    await openRecord(page)
    const headerBottom = await page.locator('[data-slot="app-shell-header"]').evaluate((element) => element.getBoundingClientRect().bottom)
    const sideTop = await page.locator(".ud-record-side").evaluate((element) => element.getBoundingClientRect().top)
    expect(Math.abs(sideTop - headerBottom)).toBeLessThanOrEqual(1)
    const card = page.locator('[data-slot="card"]').filter({ has: page.getByRole("heading", { name: "Line items" }) })
    const edges = await card.evaluate((element) => {
      const textBox = (node: Element) => {
        const range = document.createRange()
        range.selectNodeContents(node)
        return range.getBoundingClientRect()
      }
      const title = textBox(element.querySelector('[data-slot="card-title"]')!)
      const heads = [...element.querySelectorAll("thead th")]
      const box = element.getBoundingClientRect()
      const inset = parseFloat(getComputedStyle(element.querySelector('[data-slot="card-header"]')!).paddingLeft)
      // The card's own edge (a border the colour of its fill) is inside its box.
      const edge = parseFloat(getComputedStyle(element).borderRightWidth)
      return { title: title.left, first: textBox(heads[0]).left, last: textBox(heads[heads.length - 1]).right, end: box.right - edge - inset }
    })
    expect(Math.abs(edges.first - edges.title)).toBeLessThanOrEqual(0.5)
    expect(Math.abs(edges.last - edges.end)).toBeLessThanOrEqual(0.5)
    const starts = await page.locator(".ud-record-side").evaluate((side) => {
      // Where the words start: the first text drawn, or a field's text (its placeholder) when it holds
      // no text of its own. A picker's hidden form input is never drawn, so it is skipped.
      const start = (value: Element) => {
        const walker = document.createTreeWalker(value, NodeFilter.SHOW_TEXT, { acceptNode: (node) => (node.textContent!.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP) })
        for (let text = walker.nextNode(); text; text = walker.nextNode()) {
          const range = document.createRange()
          range.selectNodeContents(text)
          const box = range.getBoundingClientRect()
          if (box.width > 0 && box.height > 0) return box.left
        }
        const input = [...value.querySelectorAll("input")].find((field) => field.getBoundingClientRect().width > 1 && getComputedStyle(field).visibility !== "hidden")!
        const style = getComputedStyle(input)
        return input.getBoundingClientRect().left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft)
      }
      return [...side.querySelectorAll('[data-slot="property"]')].map((property) => ({
        label: property.querySelector('[data-slot="property-label"]')!.textContent!.trim(),
        at: Math.round(start(property.querySelector('[data-slot="property-value"]')!) * 10) / 10,
        labelAt: Math.round(start(property.querySelector('[data-slot="property-label"]')!) * 10) / 10,
      }))
    })
    expect(starts.map((property) => property.label)).toEqual(expect.arrayContaining(["Status", "Owner", "Due", "Pickup time", "Client"]))
    for (const property of starts) expect(Math.abs(property.at - starts[0].labelAt), `${property.label} starts on the labels' line`).toBeLessThanOrEqual(0.5)
  })

  test("at 800px the properties come after the header, open, behind Details", async ({ page }) => {
    await openRecord(page, { width: 800 })
    const details = page.locator(".ud-record-side details")
    await expect(details).toHaveAttribute("open", "")
    await expect(details.locator("summary")).toHaveText("Details")
    const [headerBox, sideBox, mainBox] = await Promise.all([".ud-record-header", ".ud-record-side", ".ud-record-main"].map(async (selector) => (await page.locator(selector).boundingBox())!))
    expect(sideBox.y).toBeGreaterThan(headerBox.y)
    expect(mainBox.y).toBeGreaterThan(sideBox.y)
  })

  test.describe("on a phone", () => {
    test.use({ hasTouch: true, isMobile: true })

    test("at 375 the properties fold behind Details, closed; a tap opens them; 44px targets", async ({ page }) => {
      await openRecord(page, { width: 375 })
      const details = page.locator(".ud-record-side details")
      await expect(details).not.toHaveAttribute("open", "")
      const summary = details.locator("summary")
      await expect(summary).toHaveText("Details")
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44)
      await expect(page.getByTestId("record-side").getByRole("combobox", { name: /^Status/ })).toBeHidden()
      await summary.tap()
      await expect(details).toHaveAttribute("open", "")
      const status = page.getByTestId("record-side").getByRole("combobox", { name: /^Status/ })
      await expect(status).toBeVisible()
      expect((await status.boundingBox())!.height).toBeGreaterThanOrEqual(44)
      const lock = page.getByTestId("record-invoice").getByRole("button", { name: "Why it is locked" })
      const box = (await lock.boundingBox())!
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
      // A tap shows the reason: a Tooltip never opens on touch.
      await lock.tap()
      await expect(page.getByTestId("record-invoice").locator('[data-slot="property-reason"]')).toBeVisible()
      // The foot's times are text on touch, no 16px Tab stop (Δ-217).
      await expect(page.locator('[data-slot="property-foot"] [data-slot="relative-time"][tabindex]')).toHaveCount(0)
      for (const theme of ["light", "dark"] as const) {
        if (theme === "dark") {
          await openRecord(page, { width: 375, theme })
          await page.locator(".ud-record-side summary").tap()
        }
        expect(await axeFindings(page), `375 ${theme}`).toEqual([])
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `375 ${theme} no sideways scroll`).toBe(true)
      }
    })
  })
})

// Wave 4 slice 5 (W4-29, Δ-210 proposed): the record's head is AppShellHeader with Breadcrumbs, the due
// date the DatePicker (ghost, due) and the pickup time a TimeField. Today is Friday 11 December 2026;
// J-2431 is due Wednesday 13 January 2027.
test.describe("the record's head, due date and pickup time (W4-29)", () => {
  test("the trail is Production / Job queue / J-2431, a link back to the queue; at 375 it reads Job queue after a back chevron", async ({ page }) => {
    await openRecord(page)
    const trail = page.getByRole("navigation", { name: "Breadcrumb" })
    await expect(trail.getByRole("listitem")).toHaveText(["Production", "Job queue", "J-2431"])
    await expect(trail.locator('[aria-current="page"]')).toHaveText("J-2431")
    // The page's h1 is the title, in the head with its status and the menu.
    const header = page.locator('[data-slot="app-shell-header"]')
    await expect(header.getByRole("heading", { level: 1 })).toHaveText("Staff kit: tees, caps and aprons", { useInnerText: true })
    await expect(header.getByTestId("record-more")).toBeVisible()
    // The title is one line at 1440: the value uses the room its pulled-back margins leave (Δ-213).
    expect(await header.getByTestId("record-title").evaluate((button) => button.getBoundingClientRect().height)).toBeLessThan(40)
    await openRecord(page, { width: 375 })
    const back = page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Job queue" })
    await expect(back).toBeVisible()
    await expect(back).toHaveText("Job queue")
    // The back mark is the stylesheet's, lucide's ChevronLeft as a mask with no text, so a screen
    // reader hears the page alone; never a text arrow (Kaleb, w4-record-top: "the arrow icon is not a
    // propre i on it doesnt look good").
    const backMark = await back.evaluate((link) => {
      const mark = getComputedStyle(link, "::before")
      return { content: mark.content, width: mark.width, mask: mark.maskImage || mark.getPropertyValue("-webkit-mask-image") }
    })
    expect(backMark.content).toBe('""')
    expect(backMark.width).toBe("16px")
    expect(backMark.mask).toContain("m15 18-6-6 6-6")
    // Centred on the words beside it.
    const align = await back.evaluate((link) => {
      const range = document.createRange()
      range.selectNodeContents(link)
      const text = range.getBoundingClientRect()
      const box = link.getBoundingClientRect()
      return Math.abs((text.top + text.bottom) / 2 - (box.top + box.bottom) / 2)
    })
    expect(align).toBeLessThan(3)
    expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    await expect(page.getByRole("navigation", { name: "Breadcrumb" }).getByText("Production")).toBeHidden()
    await back.click()
    await expect(page.locator('#queue-list [data-slot="list-row"]').first()).toBeVisible({ timeout: 30_000 })
  })

  test("the due date: typed demain, a preset, the month's keys; each applies with its Undo", async ({ page }) => {
    await openRecord(page)
    const due = page.getByTestId("record-due")
    const popup = page.getByRole("dialog", { name: "Choose a due date" })
    await expect(due).toHaveAccessibleName(/^Due: Wednesday, January 13, 2027/)
    await due.click()
    await expect(popup.getByRole("textbox", { name: "Type a date" })).toBeFocused()
    await page.keyboard.type("demain")
    await page.keyboard.press("Enter")
    await expect(popup).toHaveCount(0)
    await expect(due).toBeFocused()
    await expect(due).toHaveAccessibleName(/^Due: Saturday, December 12, 2026/)
    await expect(toastNamed(page, /^Due Sat, Dec 12 on J-2431$/)).toBeVisible()
    // v5.2.0 (P-11): the head names the job, its client under the title; a due date that is not late
    // stays in the properties only.
    const facts = page.locator('[data-slot="app-shell-header-description"]')
    await expect(facts).toHaveText("Boréal Café")
    // A late one comes up in the head, as Overdue.
    await due.click()
    await expect(popup.getByRole("textbox", { name: "Type a date" })).toBeFocused()
    await page.keyboard.type("hier")
    await page.keyboard.press("Enter")
    await expect(popup).toHaveCount(0)
    await expect(due).toHaveAccessibleName(/^Due: Thursday, December 10, 2026/)
    await expect(facts).toContainText(/Overdue/)
    await pressUndo(page)
    await expect(due).toHaveAccessibleName(/^Due: Saturday, December 12, 2026/)
    await expect(facts).toHaveText("Boréal Café")
    await due.click()
    await popup.getByRole("button", { name: "In 1 week" }).click()
    await expect(due).toHaveAccessibleName(/^Due: Friday, December 18, 2026/)
    await due.focus()
    await page.keyboard.press("Enter")
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("Enter")
    await expect(popup).toHaveCount(0)
    await expect(due).toHaveAccessibleName(/^Due: Friday, December 25, 2026/)
    await pressUndo(page)
    await expect(due).toHaveAccessibleName(/^Due: Friday, December 18, 2026/)
  })

  test("the pickup time: a typed time saves on Enter; out of the hours it stays and says why", async ({ page }) => {
    await openRecord(page)
    const pickup = page.getByTestId("record-side").getByRole("combobox", { name: "Pickup time" })
    await expect(pickup).toHaveAttribute("placeholder", "Add a pickup time")
    await pickup.click()
    await pickup.fill("14h30")
    await page.keyboard.press("Enter")
    // The page is English, so the field shows the time as English writes it.
    await expect(pickup).toHaveValue("2:30 p.m.")
    await expect(toastNamed(page, /^Pickup at 2:30 p\.m\. for J-2431$/)).toBeVisible()
    await pickup.fill("19:00")
    await page.keyboard.press("Enter")
    await expect(pickup).toHaveAttribute("aria-invalid", "true")
    await page.keyboard.press("Escape")
    await expect(pickup).toHaveValue("2:30 p.m.")
  })

  for (const theme of ["light", "dark"] as const) {
    test(`axe finds nothing with the due date open, ${theme}`, async ({ page }) => {
      await openRecord(page, { theme })
      await page.getByTestId("record-due").click()
      await expect(page.getByRole("dialog", { name: "Choose a due date" })).toBeVisible()
      expect(await axeFindings(page)).toEqual([])
    })
  }
})

test.describe("the record's activity (W4-26, D-101)", () => {
  test("a comment joins the timeline, today, with its words", async ({ page }) => {
    await openRecord(page)
    await page.getByRole("tab", { name: "Activity" }).click()
    const timeline = page.getByTestId("record-timeline")
    await expect(timeline).toHaveClass(/ud-timeline/)
    const comment = page.getByRole("textbox", { name: "Comment" })
    await comment.fill("Sofia confirmed the smaller cap logo.")
    await page.getByRole("button", { name: "Comment", exact: true }).click()
    const first = timeline.locator(".ud-timeline-item").first()
    await expect(first).toContainText("Maya commented")
    await expect(first).toContainText("Sofia confirmed the smaller cap logo.")
    await expect(first.locator(".ud-timeline-badge")).toHaveAttribute("aria-hidden", "true")
    // The badge is 32px.
    expect((await first.locator(".ud-timeline-badge").boundingBox())!.width).toBe(32)
    expect(await axeFindings(page, '[data-testid="record-timeline"]')).toEqual([])
  })
})

// The workbench pages of this slice: they open, pass axe in all four quadrants and fit 375.
async function openWorkbench(page: Page, query: string) {
  await page.goto(`/?${query}`)
  const bench = page.getByTestId("workbench")
  await expect(bench).toBeVisible({ timeout: 30_000 })
  let last = -1
  await expect
    .poll(
      async () => {
        const count = Number(await bench.getAttribute("data-forced-rules"))
        const held = count > 0 && count === last
        last = count
        return held
      },
      { intervals: [300], timeout: 30_000 },
    )
    .toBe(true)
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
  return bench
}

const PAGES: Record<string, string> = {
  "editable-text": "EditableText",
  "property-list": "PropertyList",
  "record-layout": "RecordLayout",
  timeline: "Timeline",
  steps: "Steps",
  disclosure: "Disclosure",
}
const QUADRANTS = ["presentation-light", "presentation-dark", "operations-light", "operations-dark"] as const

test.describe("the workbench pages of slice 4", () => {
  for (const [name, heading] of Object.entries(PAGES)) {
    test(`${name}: its React rows, axe in every quadrant, and 375`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 })
      const bench = await openWorkbench(page, `component=${name}&design=operations&theme=light&quadrants=1`)
      await expect(bench.getByRole("heading", { level: 1 })).toHaveText(heading)
      const empty = await bench
        .locator('td[data-wb-cell][data-wb-kind="react"] .wbx-example')
        .evaluateAll((nodes) => nodes.filter((node) => node.childElementCount === 0).length)
      expect(empty, `${name} has an empty example`).toBe(0)
      for (const quadrant of QUADRANTS) {
        const result = await new AxeBuilder({ page }).include(`[data-quadrant="${quadrant}"]`).exclude("iframe").analyze()
        expect(result.violations.map((violation) => `${violation.id} ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`), quadrant).toEqual([])
      }
      await page.setViewportSize({ width: 375, height: 812 })
      for (const view of ["design=operations&theme=dark", "design=presentation&theme=light"]) {
        await openWorkbench(page, `component=${name}&${view}`)
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
        expect(overflow, `${name} at 375, ${view}`).toBeLessThanOrEqual(0)
      }
    })
  }

  // Skeptic FIX-NOW 6: a PropertyGroup's fold is pulled out by its own inset (css/components.css), so
  // its labels sit on the ungrouped labels' line; the "-mx-2" utility lost to .ud-disclosure's margin.
  test("property-list: a group's labels line up with the ungrouped ones", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await openWorkbench(page, "component=property-list&design=operations&theme=light")
    const lines = await page.evaluate(() =>
      Array.from(document.querySelectorAll('[data-slot="property-group"]')).map((group) => {
        const list = group.closest('[data-slot="property-list"]')!
        const ungrouped = Array.from(list.querySelectorAll('[data-slot="property-label"]')).find((label) => !label.closest('[data-slot="property-group"]'))
        const grouped = group.querySelector('[data-slot="property-label"]')
        return { ungrouped: ungrouped && Math.round(ungrouped.getBoundingClientRect().x), grouped: grouped && Math.round(grouped.getBoundingClientRect().x) }
      }),
    )
    const measured = lines.filter((entry) => typeof entry.ungrouped === "number" && typeof entry.grouped === "number")
    expect(measured.length).toBeGreaterThan(0)
    for (const line of measured) expect(line.grouped).toBe(line.ungrouped)
  })

  test("timeline: hidden events show in place with the focus on the first; under 28rem the actions drop", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const bench = await openWorkbench(page, "component=timeline&design=operations&theme=light")
    const cell = bench.locator('td[data-wb-cell][data-wb-kind="react"][data-example="A record\'s activity"]').first()
    // The thread: each event draws a 2px piece down to the next; the day's last event draws none.
    const items = cell.locator(".ud-timeline-items").first().locator(":scope > li")
    expect(await items.first().evaluate((item) => getComputedStyle(item, "::before").width)).toBe("2px")
    expect(await items.last().evaluate((item) => getComputedStyle(item, "::before").content)).toBe("none")
    // The toggle's words change with its state, so it is found by its class.
    const more = cell.locator(".ud-timeline-toggle").first()
    await expect(more).toHaveAccessibleName("2 hidden events")
    await expect(more).toHaveAttribute("aria-expanded", "false")
    await more.click()
    await expect(more).toHaveAttribute("aria-expanded", "true")
    await expect(more).toHaveAccessibleName("Hide 2 events")
    await expect(cell.locator("li", { hasText: "received the toques" })).toBeFocused()
    // Wide: the reply sits beside the text. Narrow (20rem): under it.
    const place = async (example: string) => {
      const item = bench.locator(`td[data-wb-cell][data-wb-kind="react"][data-example="${example}"]`).first().locator(".ud-timeline-item", { hasText: "commented" })
      const text = (await item.locator(".ud-timeline-text").boundingBox())!
      const actions = (await item.locator(".ud-timeline-actions").boundingBox())!
      return actions.y >= text.y + text.height - 1 ? "under" : "beside"
    }
    expect(await place("A record's activity")).toBe("beside")
    expect(await place("A narrow column")).toBe("under")
  })

  test("editable-text: the refused row puts the value back with an error toast", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const bench = await openWorkbench(page, "component=editable-text&design=operations&theme=light")
    const cell = bench.locator('td[data-wb-cell][data-wb-kind="react"][data-example="Refused"]').first()
    // Found by its slot: its name follows the value, which shows the new one while the save runs.
    const value = cell.locator('[data-slot="editable-text"]')
    await expect(value).toHaveAccessibleName("Client code ORF-114")
    await value.click()
    await cell.getByRole("textbox", { name: "Client code" }).fill("ORF-200")
    await page.keyboard.press("Enter")
    await expect(value).toHaveAttribute("aria-busy", "true")
    await expect(value).toHaveAccessibleName("Client code ORF-200")
    await expect(toastNamed(page, "Client code: not saved")).toBeVisible({ timeout: 5000 })
    await expect(value).toHaveAccessibleName("Client code ORF-114")
    await expect(value).toBeFocused()
  })
})

test("the static record: the details beside the main column at 1280, stacked open at 375", async ({ page }) => {
  for (const width of [1280, 375]) {
    await openCatalog(page, "presentation", "light", width)
    const record = page.locator(".ud-record").first()
    await record.scrollIntoViewIfNeeded()
    const [side, main] = [(await record.locator(".ud-record-side").boundingBox())!, (await record.locator(".ud-record-main").boundingBox())!]
    if (width === 1280) expect(side.x).toBeGreaterThan(main.x)
    else expect(main.y).toBeGreaterThan(side.y)
    await expect(record.locator(".ud-record-side dl")).toBeVisible()
  }
})
