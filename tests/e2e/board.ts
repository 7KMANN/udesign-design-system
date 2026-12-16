import { expect, test, type BrowserName, type Locator, type Page } from "@playwright/test"
import { goto } from "./navigate"

// Wave 5 slice 3 (W5-16, W5-18; D-111, Δ-231 and Δ-233 proposed): the job board in one engine, at
// 1280 and at 375. One engine per spec file (board.spec.ts for Chromium, board-firefox.spec.ts,
// board-webkit.spec.ts), each with a top-level test.use({ browserName }), as wave4-engines.ts does.
// The words are English (the ops pages). A move applies at once with an 8s Undo (Kaleb, Q3: "Apply
// now, 8s Annuler toast (Recommended)"). Chromium alone adds the touch drag (Chromium's own touch
// events), the axe scans and the matrix baseline: board.spec.ts.
//
// The columns at the start (queue-data.ts): Draft quote J-2427, J-2431; Quote sent J-2422, J-2430;
// Waiting on payment J-2421, J-2425, J-2428; Blanks ordered J-2418, J-2426; In production J-2419,
// J-2423, J-2429 (limit 6); Ready for pickup J-2424, J-2432; Picked up folded, empty.

export async function openBoard(page: Page, width: number, theme: "light" | "dark" = "light") {
  await page.setViewportSize({ width, height: width < 768 ? 812 : 900 })
  const viewport = width < 768 ? "mobile" : "desktop"
  await goto(page, `/?embed=1&page=ops-board&design=operations&theme=${theme}&viewport=${viewport}&tokens=current`)
  await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
  await expect(page.getByTestId("ops-board").locator('[data-slot="board-card"]').first()).toBeVisible({ timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
}

export const board = (page: Page) => page.getByTestId("ops-board")
export const column = (page: Page, status: string) => page.getByTestId(`column-${status}`)
export const card = (page: Page, code: string) => board(page).locator(`[data-slot="board-card"][data-value="${code}"]`)
export const title = (page: Page, code: string) => card(page, code).locator('[data-slot="board-card-title"]')
export const said = (page: Page) => board(page).locator('[data-slot="board-announcer"]')
export const codesIn = (page: Page, status: string) =>
  column(page, status)
    .locator('[data-slot="board-card"]')
    .evaluateAll((nodes) => nodes.map((node) => (node as HTMLElement).dataset.value))
const undoButton = (page: Page) => page.locator('[data-slot="toast"]').getByRole("button", { name: /Undo/ }).first()

/** The point on a card's title, clear of its owner and its "•••". */
async function grip(locator: Locator) {
  const box = (await locator.boundingBox())!
  return { x: box.x + 24, y: box.y + 14 }
}

/** A mouse drag: down on the card, past the 4px threshold, then in steps to the point, and up. */
export async function mouseDrag(page: Page, from: Locator, to: { x: number; y: number }, { release = true } = {}) {
  const start = await grip(from)
  await page.mouse.move(start.x, start.y)
  await page.mouse.down()
  await page.mouse.move(start.x + 6, start.y + 6, { steps: 2 })
  await expect(page.locator("[data-drag-copy]")).toHaveCount(1)
  await page.mouse.move(to.x, to.y, { steps: 12 })
  if (release) await page.mouse.up()
}

/** DRAG_HOLD_MS in board.tsx: a mouse press held still this long arms the card (Δ-247). */
export const HOLD = 200

/** Records, in the page, the press, the release, the moves in between and when a card first armed. */
export async function watchArming(page: Page) {
  await page.evaluate(() => {
    const log = { down: null as number | null, up: null as number | null, armed: null as number | null, moves: 0 }
    ;(window as unknown as { __arming: typeof log }).__arming = log
    window.addEventListener("pointerdown", (event) => {
      log.down = event.timeStamp
      log.moves = 0
    }, true)
    window.addEventListener("pointerup", (event) => (log.up = event.timeStamp), true)
    window.addEventListener("pointermove", () => {
      if (log.down !== null && log.armed === null) log.moves += 1
    }, true)
    new MutationObserver(() => {
      if (log.armed === null && document.querySelector("[data-armed]")) log.armed = performance.now()
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["data-armed"] })
  })
}

/** What watchArming saw: how long after the press a card armed, how long the press was held, the moves. */
export async function armedTiming(page: Page) {
  return page.evaluate(() => {
    const log = (window as unknown as { __arming: { down: number | null; up: number | null; armed: number | null; moves: number } }).__arming
    return {
      armedAfter: log.armed !== null && log.down !== null ? log.armed - log.down : null,
      held: log.up !== null && log.down !== null ? log.up - log.down : null,
      moves: log.moves,
    }
  })
}

/** The point at the foot of a column's list: a drop there lands the card last. */
async function footOf(page: Page, status: string) {
  const box = (await column(page, status).locator('[data-slot="board-cards"]').boundingBox())!
  return { x: box.x + box.width / 2, y: box.y + box.height - 12 }
}

export function defineBoard(engine: BrowserName) {
  test.describe(`the job board in ${engine}`, () => {
    test("1280: a mouse drag moves a card to another column; Undo puts it back where it was", async ({ page }) => {
      await openBoard(page, 1280)
      await mouseDrag(page, card(page, "J-2427"), await footOf(page, "quote-sent"))
      await expect.poll(() => codesIn(page, "quote-sent")).toEqual(["J-2422", "J-2430", "J-2427"])
      expect(await codesIn(page, "draft")).toEqual(["J-2431"])
      await expect(page.locator("[data-drag-copy]")).toHaveCount(0)
      await expect(page.getByText("Moved J-2427 to Quote sent")).toBeVisible()
      // The drag's press opened nothing.
      await expect(page.getByTestId("board-peek")).toHaveCount(0)
      await undoButton(page).click()
      await expect.poll(() => codesIn(page, "draft")).toEqual(["J-2427", "J-2431"])
      expect(await codesIn(page, "quote-sent")).toEqual(["J-2422", "J-2430"])
    })

    test("1280: a drag within a column reorders it, and the column's cards slide aside while it does", async ({ page }) => {
      await openBoard(page, 1280)
      const last = (await card(page, "J-2428").boundingBox())!
      await mouseDrag(page, card(page, "J-2421"), { x: last.x + last.width / 2, y: last.y + last.height - 4 }, { release: false })
      // The origin slot is kept empty; the cards above the pointer moved up into it.
      await expect(card(page, "J-2421")).toHaveAttribute("data-moving-origin", "")
      await expect(card(page, "J-2428")).toHaveAttribute("data-shifted", "")
      await page.mouse.up()
      await expect.poll(() => codesIn(page, "waiting-payment")).toEqual(["J-2425", "J-2428", "J-2421"])
      await expect(page.getByText("Moved J-2421 to position 3")).toBeVisible()
    })

    test("1280: a drop outside the board cancels; Escape cancels a drag; nothing moved", async ({ page }) => {
      await openBoard(page, 1280)
      const header = (await page.locator('[data-slot="app-shell-header"]').boundingBox())!
      await mouseDrag(page, card(page, "J-2421"), { x: header.x + header.width / 2, y: header.y + header.height / 2 })
      await expect(said(page)).toHaveText(/^Move cancelled\.\s?$/)
      await expect(page.locator("[data-drag-copy]")).toHaveCount(0)
      expect(await codesIn(page, "waiting-payment")).toEqual(["J-2421", "J-2425", "J-2428"])

      await mouseDrag(page, card(page, "J-2425"), await footOf(page, "quote-sent"), { release: false })
      await expect(column(page, "quote-sent")).toHaveAttribute("data-drop-target", "")
      // The target's ring is a layer over the whole column, the sticky header included, so it runs
      // round the top too (fix list item 19).
      const ring = await column(page, "quote-sent").evaluate((node) => {
        const after = getComputedStyle(node, "::after")
        const header = node.querySelector<HTMLElement>(".ud-board-column-header")!
        return { shadow: after.boxShadow, z: Number(after.zIndex), header: Number(getComputedStyle(header).zIndex), top: after.top }
      })
      expect(ring.shadow).toMatch(/inset/)
      expect(ring.z).toBeGreaterThan(ring.header)
      expect(ring.top).toBe("0px")
      await page.keyboard.press("Escape")
      await expect(page.locator("[data-drag-copy]")).toHaveCount(0)
      await page.mouse.up()
      expect(await codesIn(page, "waiting-payment")).toEqual(["J-2421", "J-2425", "J-2428"])
      expect(await codesIn(page, "quote-sent")).toEqual(["J-2422", "J-2430"])
      await expect(page.locator('[data-slot="toast"]')).toHaveCount(0)
    })

    test("1280: the board scrolls sideways when a dragged card nears its edge", async ({ page }) => {
      await openBoard(page, 1280)
      const area = (await board(page).boundingBox())!
      expect(await board(page).evaluate((node) => node.scrollLeft)).toBe(0)
      await mouseDrag(page, card(page, "J-2427"), { x: area.x + area.width - 16, y: area.y + area.height / 2 }, { release: false })
      await expect.poll(() => board(page).evaluate((node) => node.scrollLeft), { timeout: 5_000 }).toBeGreaterThan(40)
      await page.keyboard.press("Escape")
      await page.mouse.up()
    })

    test("1280: a press under 4px opens the card in the peek", async ({ page }) => {
      await openBoard(page, 1280)
      const start = await grip(card(page, "J-2418"))
      await page.mouse.move(start.x, start.y)
      await page.mouse.down()
      await page.mouse.move(start.x + 2, start.y + 1)
      await page.mouse.up()
      await expect(page.locator("[data-drag-copy]")).toHaveCount(0)
      const peek = page.getByTestId("board-peek")
      await expect(peek).toBeVisible()
      await expect(peek.locator('[data-slot="peek-title"]')).toHaveText(await title(page, "J-2418").innerText())
      await expect(card(page, "J-2418")).toHaveAttribute("data-current", "")
    })

    // Kaleb's change on w5-board-drag (2026-12-16, Δ-247): "the selection ring should appear when you
    // long press so as soon as the click is long enough to be a move then it appears not when yo ustart
    // moing". A mouse held still for the hold (DRAG_HOLD_MS, 200ms) arms the card: the lifted ring on
    // the card where it sits, before any move and with no copy; moving then lifts it as before.
    test("1280: a mouse press held still shows the lifted ring on the card before it moves; a move lifts it", async ({ page }) => {
      await openBoard(page, 1280)
      await watchArming(page)
      const start = await grip(card(page, "J-2421"))
      await page.mouse.move(start.x, start.y)
      await page.mouse.down()
      await expect(card(page, "J-2421")).toHaveAttribute("data-armed", "")
      await expect(page.locator("[data-drag-copy]")).toHaveCount(0)
      const timing = await armedTiming(page)
      // Shown once the hold passed, with no pointer move since the press.
      expect(timing.armedAfter).toBeGreaterThanOrEqual(HOLD - 20)
      expect(timing.moves).toBe(0)
      const ring = await card(page, "J-2421").evaluate((node) => {
        const style = getComputedStyle(node)
        return { style: style.outlineStyle, width: parseFloat(style.outlineWidth), offset: parseFloat(style.outlineOffset), shadow: style.boxShadow }
      })
      expect(ring.style).toBe("solid")
      expect(ring.width).toBeGreaterThanOrEqual(2)
      expect(ring.offset).toBeLessThan(0)
      expect(ring.shadow).not.toBe("none")
      // The hold is no longer a press: the pressed layer under the title gives way, as on the copy.
      await expect
        .poll(() => title(page, "J-2421").evaluate((node) => getComputedStyle(node, "::before").backgroundColor))
        .toBe("rgba(0, 0, 0, 0)")
      // Past 4px it lifts as before: the copy carries the ring, the card's place stays empty.
      await page.mouse.move(start.x + 6, start.y + 6, { steps: 2 })
      await expect(page.locator("[data-drag-copy]")).toHaveCount(1)
      await expect(card(page, "J-2421")).toHaveAttribute("data-moving-origin", "")
      await expect(card(page, "J-2421")).not.toHaveAttribute("data-armed", "")
      await page.keyboard.press("Escape")
      await page.mouse.up()
      await expect(page.locator("[data-drag-copy]")).toHaveCount(0)
      expect(await codesIn(page, "waiting-payment")).toEqual(["J-2421", "J-2425", "J-2428"])
      await expect(page.getByTestId("board-peek")).toHaveCount(0)
    })

    test("1280: held still, then released where it was, the press is still a click that opens the card", async ({ page }) => {
      await openBoard(page, 1280)
      const start = await grip(card(page, "J-2418"))
      await page.mouse.move(start.x, start.y)
      await page.mouse.down()
      await expect(card(page, "J-2418")).toHaveAttribute("data-armed", "")
      await page.mouse.up()
      await expect(card(page, "J-2418")).not.toHaveAttribute("data-armed", "")
      const peek = page.getByTestId("board-peek")
      await expect(peek).toBeVisible()
      await expect(peek.locator('[data-slot="peek-title"]')).toHaveText(await title(page, "J-2418").innerText())
      await expect(page.locator("[data-drag-copy]")).toHaveCount(0)
    })

    test("1280: a quick click shows no ring and opens the card", async ({ page }) => {
      await openBoard(page, 1280)
      // A press that moves the focus to a card highlights it, and the page draws the board again: in
      // this development build that held the page for about 200ms, so Playwright's mouse up, which
      // waits for the down to be handled, came after the hold. The title takes the focus first, so
      // the press itself draws nothing and the click is as quick as a hand's.
      await title(page, "J-2418").focus()
      await expect(card(page, "J-2418")).toHaveAttribute("data-highlighted", "")
      await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
      await watchArming(page)
      const start = await grip(card(page, "J-2418"))
      await page.mouse.move(start.x, start.y)
      await page.mouse.down()
      await page.mouse.up()
      await expect(page.getByTestId("board-peek")).toBeVisible()
      // Past the hold too: nothing armed late.
      await page.waitForTimeout(HOLD + 150)
      const timing = await armedTiming(page)
      expect(timing.held, "the click was quicker than the hold").toBeLessThan(HOLD)
      expect(timing.armedAfter).toBeNull()
      await expect(page.locator("[data-armed], [data-drag-copy]")).toHaveCount(0)
    })

    test("1280: the keys: Space lifts, the arrows move, Space drops, focus stays on the card; Escape cancels", async ({ page }) => {
      await openBoard(page, 1280)
      await title(page, "J-2427").focus()
      await page.keyboard.press("Space")
      await expect(said(page)).toContainText("lifted. Draft quote, position 1 of 2.")
      await page.keyboard.press("ArrowRight")
      await expect(said(page)).toContainText("Quote sent, position 1 of 3.")
      await page.keyboard.press("ArrowDown")
      await expect(said(page)).toContainText("Quote sent, position 2 of 3.")
      await page.keyboard.press("Space")
      await expect.poll(() => codesIn(page, "quote-sent")).toEqual(["J-2422", "J-2427", "J-2430"])
      await expect(said(page)).toContainText("Moved to Quote sent, position 2.")
      await expect(title(page, "J-2427")).toBeFocused()
      await expect(page.getByTestId("board-peek")).toHaveCount(0)

      await page.keyboard.press("Space")
      await page.keyboard.press("ArrowRight")
      await page.keyboard.press("Escape")
      await expect(said(page)).toContainText("Move cancelled.")
      expect(await codesIn(page, "quote-sent")).toEqual(["J-2422", "J-2427", "J-2430"])
      await expect(title(page, "J-2427")).toBeFocused()
    })

    // The skeptic's pass (fix list items 2, 3, 4 and 23): the focus never drops to <body>.
    test("1280: Ctrl+Z after a keyboard move puts the card back with the focus on it; J then moves", async ({ page }) => {
      await openBoard(page, 1280)
      await title(page, "J-2427").focus()
      await page.keyboard.press("Space")
      await page.keyboard.press("ArrowRight")
      await page.keyboard.press("Space")
      await expect.poll(() => codesIn(page, "quote-sent")).toEqual(["J-2427", "J-2422", "J-2430"])
      await expect(title(page, "J-2427")).toBeFocused()
      await page.keyboard.press("Control+z")
      await expect.poll(() => codesIn(page, "draft")).toEqual(["J-2427", "J-2431"])
      await expect(title(page, "J-2427")).toBeFocused()
      await page.keyboard.press("j")
      await expect(title(page, "J-2431")).toBeFocused()
    })

    test("1280: folding a column by its menu and opening its strip keep the focus on the board", async ({ page }) => {
      await openBoard(page, 1280)
      await board(page).evaluate((node) => node.scrollTo({ left: node.scrollWidth }))
      const strip = column(page, "picked-up").locator('[data-slot="board-column-toggle"]')
      await strip.focus()
      await page.keyboard.press("Enter")
      const more = column(page, "picked-up").locator('[data-slot="board-column-more"]')
      await expect(more).toBeFocused()
      await page.keyboard.press("Enter")
      const collapse = page.getByRole("menuitem", { name: "Collapse" })
      await expect(collapse).toBeVisible()
      await collapse.press("Enter")
      await expect(strip).toBeFocused()
      // The menu's own close ran after: the focus stayed.
      await page.waitForTimeout(300)
      await expect(strip).toBeFocused()
    })

    test("1280: J and K move the highlight from inside the peek, which follows; Next moves the highlight", async ({ page }) => {
      await openBoard(page, 1280)
      await title(page, "J-2418").click()
      const peek = page.getByTestId("board-peek")
      await expect(peek.locator('[data-slot="peek-title"]')).toHaveText(await title(page, "J-2418").innerText())
      await expect.poll(() => peek.evaluate((node) => node.contains(document.activeElement))).toBe(true)
      await page.keyboard.press("j")
      await expect(card(page, "J-2426")).toHaveAttribute("data-highlighted", "")
      await expect(peek.locator('[data-slot="peek-title"]')).toHaveText(await title(page, "J-2426").innerText())
      expect(await peek.evaluate((node) => node.contains(document.activeElement))).toBe(true)
      await page.keyboard.press("k")
      await expect(card(page, "J-2418")).toHaveAttribute("data-highlighted", "")
      await expect(peek.locator('[data-slot="peek-title"]')).toHaveText(await title(page, "J-2418").innerText())
      await peek.getByRole("button", { name: /^Next item/ }).click()
      await expect(peek.locator('[data-slot="peek-title"]')).toHaveText(await title(page, "J-2426").innerText())
      await expect(card(page, "J-2426")).toHaveAttribute("data-highlighted", "")
    })

    test("1280: A, then Escape, gives the focus back to the card's title", async ({ page }) => {
      await openBoard(page, 1280)
      await title(page, "J-2418").focus()
      await page.keyboard.press("a")
      await expect(page.getByRole("listbox")).toBeVisible()
      await page.keyboard.press("Escape")
      await expect(page.getByRole("listbox")).toBeHidden()
      await expect(title(page, "J-2418")).toBeFocused()
      await page.waitForTimeout(300)
      await expect(title(page, "J-2418")).toBeFocused()
    })

    test("1280: S moves the highlighted card to a column's top", async ({ page }) => {
      await openBoard(page, 1280)
      await title(page, "J-2418").focus()
      await page.keyboard.press("s")
      await page.getByRole("option", { name: "In production" }).click()
      await expect.poll(() => codesIn(page, "in-production")).toEqual(["J-2418", "J-2419", "J-2423", "J-2429"])
      await expect(title(page, "J-2418")).toBeFocused()
      await expect(page.getByText("Moved J-2418 to In production")).toBeVisible()
    })

    test("1280: the card's menu: Move to… a column", async ({ page }) => {
      await openBoard(page, 1280)
      await card(page, "J-2422").hover()
      await card(page, "J-2422").getByRole("button", { name: /^More actions for / }).click()
      await page.getByRole("menuitem", { name: "Move to…" }).click()
      await page.getByRole("menuitem", { name: "Waiting on payment" }).click()
      await expect.poll(() => codesIn(page, "waiting-payment")).toEqual(["J-2422", "J-2421", "J-2425", "J-2428"])
      await expect(page.getByText("Moved J-2422 to Waiting on payment")).toBeVisible()
    })

    test("1280: In production says Full over its limit of 6", async ({ page }) => {
      await openBoard(page, 1280)
      const limit = column(page, "in-production").locator(".ud-board-limit")
      await expect(limit).toHaveText(/^3 \/ 6/)
      for (const code of ["J-2418", "J-2426", "J-2424", "J-2432"]) {
        await title(page, code).focus()
        await page.keyboard.press("s")
        await page.getByRole("option", { name: "In production" }).click()
        await expect(card(page, code)).toHaveCount(1)
        await expect.poll(async () => (await codesIn(page, "in-production"))[0]).toBe(code)
      }
      await expect(limit).toHaveAttribute("data-over", "")
      await expect(limit).toHaveText(/^7 \/ 6\s*Full$/)
      // Chromium puts a space before the hidden count's comma in the name; a screen reader reads the same.
      await expect(column(page, "in-production").getByRole("heading", { name: /^In production ?, 7 of 6 jobs, full$/ })).toBeVisible()
      // Advisory: the column took the seventh.
      expect(await codesIn(page, "in-production")).toHaveLength(7)
    })

    test("1280: the folded Picked up column takes a drop at its top, and opens", async ({ page }) => {
      await openBoard(page, 1280)
      await board(page).evaluate((node) => node.scrollTo({ left: node.scrollWidth }))
      // Picked up holds J-2412 and J-2415, folded.
      const strip = column(page, "picked-up").locator('[data-slot="board-column-toggle"]')
      await expect(strip).toHaveAccessibleName(/^Picked up ?, 2 jobs, expand$/)
      await expect(strip).toHaveAttribute("aria-expanded", "false")
      const box = (await strip.boundingBox())!
      await mouseDrag(page, card(page, "J-2424"), { x: box.x + box.width / 2, y: box.y + 80 })
      await expect(strip).toHaveAccessibleName(/^Picked up ?, 3 jobs, expand$/)
      await expect(card(page, "J-2424")).toHaveCount(0)
      await expect(page.getByText("Moved J-2424 to Picked up")).toBeVisible()
      await strip.click()
      await expect.poll(() => codesIn(page, "picked-up")).toEqual(["J-2424", "J-2412", "J-2415"])
    })

    test("375: a column a screen, snapped; Move to… works; no sideways scroll; 44px targets", async ({ page }) => {
      await openBoard(page, 375)
      const layout = await board(page).evaluate((node) => {
        const style = getComputedStyle(node)
        const first = node.querySelector<HTMLElement>('[data-slot="board-column"]')!
        return {
          snap: style.scrollSnapType,
          align: getComputedStyle(first).scrollSnapAlign,
          width: Math.round(first.getBoundingClientRect().width),
          expected: Math.round(node.clientWidth - 48),
          page: document.documentElement.scrollWidth <= window.innerWidth,
        }
      })
      expect(layout.snap).toMatch(/^x mandatory$/)
      expect(layout.align).toMatch(/start/)
      expect(Math.abs(layout.width - layout.expected)).toBeLessThanOrEqual(1)
      expect(layout.page).toBe(true)
      const more = card(page, "J-2427").getByRole("button", { name: /^More actions for / })
      await expect(more).toBeVisible()
      const target = (await more.boundingBox())!
      expect(Math.min(target.width, target.height)).toBeGreaterThanOrEqual(44)
      await more.click()
      await page.getByRole("menuitem", { name: "Move to…" }).click()
      await page.getByRole("menuitem", { name: "Quote sent" }).click()
      await expect.poll(() => codesIn(page, "quote-sent")).toEqual(["J-2427", "J-2422", "J-2430"])
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    })

    // Kaleb, question 73 (w5-q-owner-name, D-111): "Show the first name beside it", as the queue row's
    // owner does (D-64, D-104). One meta line; on a narrow card the name gives way, with an ellipsis,
    // and never runs under the "•••"; the owner Picker still opens in place.
    for (const width of [1280, 375, 320]) {
      test(`${width}: a card's owner is the avatar with the first name beside it, on one line`, async ({ page }) => {
        await openBoard(page, width)
        const owners = await board(page).evaluate((root) =>
          [...root.querySelectorAll<HTMLElement>('[data-slot="board-card"]')].map((node) => {
            const meta = node.querySelector<HTMLElement>(".ud-board-card-meta")!
            const owner = node.querySelector<HTMLElement>('[data-slot="board-card-owner"]')!
            const avatar = owner.querySelector<HTMLElement>('[data-slot="avatar"]')
            const name = avatar?.nextElementSibling as HTMLElement | null
            const more = node.querySelector<HTMLElement>('[data-slot="board-card-actions"]')!.getBoundingClientRect()
            const box = name?.getBoundingClientRect()
            return {
              card: node.dataset.value,
              avatar: avatar?.textContent ?? "",
              name: name?.textContent ?? "",
              shown: box ? box.width > 8 : false,
              cut: name ? name.scrollWidth > name.clientWidth : false,
              ellipsis: name ? getComputedStyle(name).textOverflow : "",
              oneLine: meta.getBoundingClientRect().height <= 44,
              clear: box ? box.right <= more.left : false,
            }
          }),
        )
        expect(owners.length).toBeGreaterThan(10)
        for (const owner of owners) {
          expect(owner.name, owner.card).toMatch(/^\p{Lu}\p{Ll}+$/u)
          expect(owner.avatar, owner.card).toBe(owner.name.charAt(0))
          expect(owner, owner.card).toMatchObject({ shown: true, ellipsis: "ellipsis", oneLine: true, clear: true })
        }
        if (width >= 375) expect(owners.filter((owner) => owner.cut)).toEqual([])
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
        // The owner is still its Picker, named by its owner, and it opens in place.
        const trigger = card(page, "J-2427").locator('[data-slot="board-card-owner"] [data-slot="picker"]')
        await expect(trigger).toHaveAccessibleName("Owner: Maya")
        await trigger.click()
        const popup = page.locator('[data-slot="picker-content"]')
        await expect(popup.getByRole("option", { name: "Rosalie" })).toBeVisible()
        await page.keyboard.press("Escape")
        await expect(popup).toHaveCount(0)
      })
    }
  })
}
