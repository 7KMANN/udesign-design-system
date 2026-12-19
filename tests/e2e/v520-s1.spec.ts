import { expect, test, type Locator, type Page } from "@playwright/test"

// v5.2.0 slice s1, selection and tables (ECH-527; docs/research/2026-12-components/v5.2.0-review):
// what the browser paints. The classes and the stylesheet's rules are in
// tests/components/v520-s1.test.tsx and checkbox-field.test.tsx.

async function openPage(page: Page, name: string, width: "desktop" | "mobile", theme: "light" | "dark" = "light", size?: { width: number; height: number }) {
  await page.setViewportSize(size ?? (width === "desktop" ? { width: 1440, height: 1000 } : { width: 375, height: 812 }))
  await page.goto(`/?embed=1&page=${name}&design=operations&theme=${theme}&viewport=${width}&tokens=current`)
  await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
}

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

/** The transitions run to their end. */
const settle = (page: Page) =>
  page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((animation) => animation instanceof CSSTransition)
        .map((animation) => animation.finished.catch(() => undefined)),
    ),
  )

/** A touch held 650ms in place: Chromium's own touch events, so the pointer is "touch". */
async function longPress(page: Page, locator: Locator) {
  const box = (await locator.boundingBox())!
  const point = { x: box.x + Math.min(box.width / 2, 40), y: box.y + box.height / 2 }
  const cdp = await page.context().newCDPSession(page)
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] })
  await page.waitForTimeout(650)
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
  await cdp.detach()
}

/** A colour role as the browser computes it, on this element's own surroundings. */
const role = (locator: Locator, value: string) =>
  locator.evaluate((node, value) => {
    const probe = document.createElement("span")
    probe.style.setProperty("color", value)
    node.appendChild(probe)
    const color = getComputedStyle(probe).color
    probe.remove()
    return color
  }, value)

const opacity = (locator: Locator) => locator.evaluate((node) => getComputedStyle(node).opacity)

const QROW = '#queue-list [data-slot="list-row"]'
const queueRow = (page: Page, code: string) => page.locator(`#queue-list li[data-job="${code}"]`)

/** Ticks a queue row with the mouse: the check shows on the row pointed at (Δ-215). */
async function tickQueueRow(page: Page, row: Locator) {
  await row.hover()
  await row.getByRole("checkbox").click()
  await expect(row.getByRole("checkbox")).toHaveAttribute("aria-checked", "true")
}

test.describe("P-01: a ticked checkbox is ink", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`${theme}: a ticked row's box fills --foreground with the tick in --background, never the accent`, async ({ page }) => {
      await openPage(page, "ops-queue", "desktop", theme)
      const row = page.locator(QROW).first()
      await tickQueueRow(page, row)
      await page.mouse.move(0, 0)
      await settle(page)
      const box = row.locator('[data-slot="checkbox-box"]')
      const look = await box.evaluate((node) => ({ fill: getComputedStyle(node).backgroundColor, edge: getComputedStyle(node).borderTopColor, tick: getComputedStyle(node).color }))
      expect(look.fill).toBe(await role(box, "var(--foreground)"))
      expect(look.edge).toBe(await role(box, "var(--foreground)"))
      expect(look.fill).not.toBe(await role(box, "var(--primary)"))
      expect(look.tick).toBe(await role(box, "var(--background)"))
    })
  }
})

test.describe("P-03: the table's checks rest hidden on a mouse", () => {
  test("a row's check shows on the row pointed at, every one once a row is ticked; the column never moves", async ({ page }) => {
    await openPage(page, "ops-table", "desktop")
    const rows = page.locator('[data-slot="table"] tbody tr[data-job]')
    await expect(rows.first()).toBeVisible({ timeout: 30_000 })
    const boxOf = (row: Locator) => row.locator('[data-slot="data-table-check-box"]')
    const first = rows.nth(0)
    const second = rows.nth(1)
    const head = page.locator('[data-slot="table"] thead [data-slot="data-table-check-box"]')
    await page.mouse.move(0, 0)
    await settle(page)
    const width = await first.locator("td").first().evaluate((cell) => cell.getBoundingClientRect().width)
    expect(await opacity(boxOf(first))).toBe("0")
    expect(await opacity(head)).toBe("0")
    await first.hover()
    await settle(page)
    expect(await opacity(boxOf(first))).toBe("1")
    expect(await opacity(boxOf(second))).toBe("0")
    expect(await opacity(head)).toBe("1")
    await first.getByRole("checkbox").click()
    await page.mouse.move(0, 0)
    await settle(page)
    expect(await opacity(boxOf(second))).toBe("1")
    expect(await first.locator("td").first().evaluate((cell) => cell.getBoundingClientRect().width)).toBe(width)
    // The keys reach a hidden check: focused, it shows.
    await first.getByRole("checkbox").click()
    await page.mouse.move(0, 0)
    await settle(page)
    expect(await opacity(boxOf(second))).toBe("0")
    await second.getByRole("checkbox").focus()
    await page.keyboard.press("Shift")
    await settle(page)
    expect(await opacity(boxOf(second))).toBe("1")
  })

  test.describe("on touch", () => {
    test.use({ hasTouch: true, isMobile: true })
    test("a touch screen from 768px keeps every check shown", async ({ page }) => {
      await openPage(page, "ops-table", "desktop", "light", { width: 1024, height: 900 })
      expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true)
      const first = page.locator('[data-slot="table"] tbody tr[data-job]').first()
      await expect(first).toBeVisible({ timeout: 30_000 })
      expect(await opacity(first.locator('[data-slot="data-table-check-box"]'))).toBe("1")
    })
  })
})

test.describe("P-08: a header's glyph shows on hover or focus; the sorted arrow always", () => {
  test("the table's ⇅ rests hidden and keeps its room; the sorted arrow shows", async ({ page }) => {
    await openPage(page, "ops-table", "desktop")
    const client = page.getByRole("columnheader", { name: "Client" }).getByRole("button")
    await expect(client).toBeVisible({ timeout: 30_000 })
    const glyph = client.locator("svg")
    await page.mouse.move(0, 0)
    await settle(page)
    expect(await opacity(glyph)).toBe("0")
    const width = (await client.boundingBox())!.width
    await client.hover()
    await settle(page)
    expect(await opacity(glyph)).toBe("1")
    expect((await client.boundingBox())!.width).toBe(width)
    await page.mouse.move(0, 0)
    await client.focus()
    await page.keyboard.press("Shift")
    await settle(page)
    expect(await opacity(glyph)).toBe("1")
    const sorted = page.locator('[data-slot="table"] thead th[aria-sort] button svg')
    await expect(sorted).toHaveCount(1)
    await page.mouse.move(0, 0)
    await page.locator("body").evaluate((body) => (document.activeElement as HTMLElement | null)?.blur())
    await settle(page)
    expect(await opacity(sorted)).toBe("1")
  })

  test("the grid's chevron rests hidden, shows on hover and while its menu is open", async ({ page }) => {
    await openPage(page, "ops-costs", "desktop")
    const header = page.locator('[data-slot="edit-grid"] thead th button[data-grid-target]').first()
    await expect(header).toBeVisible({ timeout: 30_000 })
    const chevron = header.locator("svg").last()
    await page.mouse.move(0, 0)
    await settle(page)
    expect(await opacity(chevron)).toBe("0")
    await header.hover()
    await settle(page)
    expect(Number(await opacity(chevron))).toBeCloseTo(0.6, 2)
    await header.click()
    await expect(page.getByRole("menu")).toBeVisible()
    await page.mouse.move(0, 0)
    await settle(page)
    expect(Number(await opacity(chevron))).toBeCloseTo(0.6, 2)
    await page.keyboard.press("Escape")
  })

  test("the static ud-table-sort's ⇅ rests hidden on a mouse, the sorted arrow shows", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openWorkbench(page, "component=table")
    const sorts = page.locator(".ud-table-sort")
    await expect(sorts.first()).toBeAttached()
    await page.mouse.move(0, 0)
    await settle(page)
    // The cells that force a state (hover, focus) show it; the rest are at rest.
    const looks = await sorts.evaluateAll((buttons) =>
      buttons
        .filter((button) => !button.closest("[data-ud-force-all], [data-ud-force]"))
        .map((button) => ({ sorted: /ascending|descending/.test(button.closest("th")?.getAttribute("aria-sort") ?? ""), opacity: getComputedStyle(button, "::after").opacity })),
    )
    expect(looks.some((look) => !look.sorted)).toBe(true)
    for (const look of looks) expect(look.opacity).toBe(look.sorted ? "1" : "0")
  })
})

test.describe("P-06: a row's check rings its square, on the title's line", () => {
  test.use({ hasTouch: true, isMobile: true })

  test("at 375 the ring stays on screen and clear of the title; the check sits on the title's line", async ({ page }) => {
    await openPage(page, "ops-queue", "mobile")
    const rows = page.locator(QROW)
    await expect(rows.first()).toBeVisible({ timeout: 30_000 })
    await longPress(page, rows.first().locator('[data-slot="list-row-title"]'))
    await expect(rows.first().getByRole("checkbox")).toHaveAttribute("aria-checked", "true")
    const row = rows.nth(1)
    await row.getByRole("checkbox").focus()
    await page.keyboard.press("Shift")
    await settle(page)
    const look = await row.evaluate((node) => {
      const square = node.querySelector('.ud-list-row-check [data-slot="checkbox-box"]')!
      const ring = getComputedStyle(square)
      const reach = (parseFloat(ring.outlineWidth) || 0) + (parseFloat(ring.outlineOffset) || 0)
      const box = square.getBoundingClientRect()
      const title = node.querySelector(".ud-list-row-title")!.getBoundingClientRect()
      const target = node.querySelector('.ud-list-row-check [role="checkbox"]')!
      return {
        ring: ring.outlineStyle,
        targetRing: getComputedStyle(target).outlineStyle,
        left: box.left - reach,
        gap: title.left - (box.right + reach),
        middle: box.top + box.height / 2,
        line: title.top + title.height / 2,
      }
    })
    expect(look.ring).toBe("solid")
    expect(look.targetRing).toBe("none")
    expect(look.left).toBeGreaterThanOrEqual(0)
    expect(look.gap).toBeGreaterThanOrEqual(4)
    expect(Math.abs(look.middle - look.line)).toBeLessThanOrEqual(1.5)
  })
})

test.describe("P-14: the floating bulk bar leaves the last row in view", () => {
  test("at the end of the pane the last row scrolls clear of the bar with a 16px gap", async ({ page }) => {
    await openPage(page, "ops-queue", "desktop", "light", { width: 1280, height: 600 })
    const rows = page.locator(QROW)
    await expect(rows.first()).toBeVisible({ timeout: 30_000 })
    await tickQueueRow(page, rows.nth(1))
    await tickQueueRow(page, rows.nth(2))
    const bar = page.getByTestId("queue-bulk-bar")
    await expect(bar).toBeVisible()
    await page.mouse.move(0, 0)
    await rows.last().evaluate((row) => {
      let scroller: HTMLElement | null = row.parentElement
      while (scroller && !(scroller.scrollHeight > scroller.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(scroller).overflowY))) scroller = scroller.parentElement
      ;(scroller ?? document.scrollingElement!).scrollTop = 1e6
    })
    await settle(page)
    const last = (await rows.last().boundingBox())!
    const barBox = (await bar.boundingBox())!
    expect(barBox.y - (last.y + last.height)).toBeGreaterThanOrEqual(15.5)
  })
})

test.describe("P-20: a grouped table keeps its groups on a phone", () => {
  test.use({ hasTouch: true, isMobile: true })

  test("each group under its heading, which folds it", async ({ page }) => {
    await openPage(page, "ops-table", "mobile")
    const phone = page.locator('[data-slot="data-table-phone"]')
    const headings = phone.locator('[data-slot="list-row-group-toggle"]')
    await expect(headings.first()).toBeVisible({ timeout: 30_000 })
    expect(await headings.count()).toBeGreaterThan(1)
    const group = phone.locator('[data-slot="list-row-group"]').first()
    const before = await group.locator('[data-slot="list-row"]').count()
    expect(before).toBeGreaterThan(0)
    await headings.first().tap()
    await expect(headings.first()).toHaveAttribute("aria-expanded", "false")
    await expect(group.locator('[data-slot="list-row"]')).toHaveCount(0)
  })
})

test.describe("P-21: loading and empty tables", () => {
  test("a loading table draws no select-all box; a number column's bar sits at its end", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openWorkbench(page, "component=data-table")
    const loading = page.locator('[data-slot="data-table"]').filter({ has: page.locator('[data-slot="skeleton"]') }).first()
    await expect(loading).toBeVisible()
    await expect(loading.locator("thead").getByRole("checkbox")).toHaveCount(0)
    const ends = await loading.locator('tbody tr[data-row="skeleton"]').first().evaluate((row) =>
      [...row.querySelectorAll("td")].filter((cell) => getComputedStyle(cell).textAlign === "right" && cell.querySelector('[data-slot="skeleton"]')).map((cell) => {
        const bar = cell.querySelector('[data-slot="skeleton"]')!.getBoundingClientRect()
        const box = cell.getBoundingClientRect()
        return box.right - parseFloat(getComputedStyle(cell).paddingRight) - bar.right
      }),
    )
    expect(ends.length).toBeGreaterThan(0)
    for (const end of ends) expect(Math.abs(end)).toBeLessThanOrEqual(1)
  })
})

test.describe("Q-06: CheckboxField lines its box up with the text above", () => {
  test("React and static: the box starts where the words above start; its words sit 8px after it", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openWorkbench(page, "component=checkbox-field")
    const block = page.locator('[data-block="column"]').first()
    await block.scrollIntoViewIfNeeded()
    const columns = await block.locator("div.grid").evaluateAll((all) =>
      all.map((column) => {
        const text = column.querySelector("p")!.getBoundingClientRect().left
        return [...column.querySelectorAll(".ud-checkbox-field")].map((line) => {
          const react = line.querySelector('[data-slot="checkbox-box"]')
          const input = line.querySelector(".ud-checkbox")
          const square = react
            ? react.getBoundingClientRect()
            : (() => {
                const target = input!.getBoundingClientRect()
                const side = parseFloat(getComputedStyle(input!, "::before").width)
                return new DOMRect(target.left + (target.width - side) / 2, target.top + (target.height - side) / 2, side, side)
              })()
          const words = line.querySelector(":scope > span:last-child")!.getBoundingClientRect()
          return { start: square.left - text, gap: words.left - square.right, side: square.width }
        })
      }),
    )
    expect(columns).toHaveLength(2)
    for (const lines of columns) {
      expect(lines).toHaveLength(3)
      for (const line of lines) {
        expect(Math.abs(line.start)).toBeLessThanOrEqual(1)
        expect(Math.abs(line.gap - 8)).toBeLessThanOrEqual(1)
        expect(line.side).toBe(20)
      }
    }
  })
})

test.describe("the ticked row's tag", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`${theme}: on a ticked row, Waiting on payment sits on the card`, async ({ page }) => {
      await openPage(page, "ops-queue", "desktop", theme)
      const row = queueRow(page, "J-2421")
      await expect(row).toBeVisible({ timeout: 30_000 })
      const tag = row.locator('[data-slot="badge"][data-variant="subtle"]', { hasText: "Waiting on payment" })
      await expect(tag).toBeVisible()
      const tint = await tag.evaluate((node) => getComputedStyle(node).backgroundColor)
      await tickQueueRow(page, row)
      await page.mouse.move(0, 0)
      await settle(page)
      const fill = await tag.evaluate((node) => getComputedStyle(node).backgroundColor)
      expect(fill).toBe(await role(tag, "var(--card)"))
      expect(fill).not.toBe(tint)
      expect(await row.evaluate((node) => getComputedStyle(node).backgroundColor)).not.toBe(fill)
    })
  }
})
