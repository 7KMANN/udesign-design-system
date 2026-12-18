import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"
import { board, card, codesIn, defineBoard, openBoard, title } from "./board"
import { goto } from "./navigate"

// Wave 5 slice 3 (W5-16 to W5-18; D-111, Δ-231 and Δ-233 proposed): the Board in Chromium. The
// shared checks (the mouse drag, the keys, S, the menu, the limit, the folded column, 375) run in
// every engine from board.ts; here what Chromium alone can drive or what needs one engine: a touch
// drag with Chromium's own touch events, axe on the page while a card is lifted, and the matrix.

test.use({ browserName: "chromium" })
defineBoard("chromium")

/** Chromium's own touches, so the pointer is "touch": a press held, then moved in steps, then lifted. */
async function touchDrag(page: Page, from: Locator, to: { x: number; y: number }, hold: number) {
  const box = (await from.boundingBox())!
  const start = { x: box.x + 24, y: box.y + 14 }
  const cdp = await page.context().newCDPSession(page)
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [start] })
  await page.waitForTimeout(hold)
  for (let step = 1; step <= 10; step += 1) {
    const point = { x: start.x + ((to.x - start.x) * step) / 10, y: start.y + ((to.y - start.y) * step) / 10 }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [point] })
    await page.waitForTimeout(16)
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
  await cdp.detach()
}

test.describe("the job board on touch", () => {
  test.use({ hasTouch: true, isMobile: true })

  test("375: a long press lifts the card and the finger drags it; a quick swipe does not", async ({ page }) => {
    await openBoard(page, 375)
    const below = (await card(page, "J-2431").boundingBox())!
    // A swipe that moves before the 500ms press is a scroll: nothing lifts.
    await touchDrag(page, card(page, "J-2427"), { x: below.x + 40, y: below.y + below.height - 4 }, 50)
    expect(await codesIn(page, "draft")).toEqual(["J-2427", "J-2431"])
    await expect(page.locator("[data-drag-copy]")).toHaveCount(0)
    // Held 650ms within 8px, it lifts; the finger takes it below J-2431.
    await touchDrag(page, card(page, "J-2427"), { x: below.x + 40, y: below.y + below.height - 4 }, 650)
    await expect.poll(() => codesIn(page, "draft")).toEqual(["J-2431", "J-2427"])
    await expect(page.getByText("Moved J-2427 to position 2")).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  })

  // Kaleb's change on w5-board-drag (2026-12-16, Δ-247): "the selection ring should appear when you
  // long press". A finger held still: nothing before the 500ms long press (a touch that moves then is
  // a scroll), the lifted copy with its ring at the long press, before the finger moves at all.
  test("375: a long press shows the lifted ring before the finger moves; lifted where it was, nothing moves", async ({ page }) => {
    await openBoard(page, 375)
    const box = (await card(page, "J-2427").boundingBox())!
    const start = { x: box.x + 24, y: box.y + 14 }
    const copy = page.locator("[data-drag-copy]")
    const cdp = await page.context().newCDPSession(page)
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [start] })
    await page.waitForTimeout(250)
    await expect(copy).toHaveCount(0)
    await expect(card(page, "J-2427")).not.toHaveAttribute("data-armed", "")
    // No touchMove was sent: the ring shows at the long press alone.
    await expect(copy).toHaveCount(1, { timeout: 2_000 })
    const ring = await copy.evaluate((node) => {
      const style = getComputedStyle(node)
      const at = node.getBoundingClientRect()
      return { style: style.outlineStyle, width: parseFloat(style.outlineWidth), shadow: style.boxShadow, left: at.left, top: at.top }
    })
    expect(ring.style).toBe("solid")
    expect(ring.width).toBeGreaterThanOrEqual(2)
    expect(ring.shadow).not.toBe("none")
    // Drawn over the card's own place, which stays empty under it.
    expect(Math.abs(ring.left - box.x)).toBeLessThanOrEqual(1)
    expect(Math.abs(ring.top - box.y)).toBeLessThanOrEqual(1)
    await expect(card(page, "J-2427")).toHaveAttribute("data-moving-origin", "")
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
    await cdp.detach()
    await expect(copy).toHaveCount(0)
    expect(await codesIn(page, "draft")).toEqual(["J-2427", "J-2431"])
    await expect(page.getByTestId("board-peek")).toHaveCount(0)
  })
})

// Kaleb's change on w5-board-drag (Δ-247): the armed card's shadow rises on --motion-duration-fast
// while its ring shows at once; under reduced motion nothing animates as it arms.
test.describe("the armed ring and reduced motion", () => {
  for (const motion of ["no-preference", "reduce"] as const) {
    test(`1280, ${motion}: the ring shows at once${motion === "reduce" ? " and nothing animates" : ", the shadow rises on fast"}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: motion })
      await openBoard(page, 1280)
      const box = (await card(page, "J-2421").boundingBox())!
      await page.mouse.move(box.x + 24, box.y + 14)
      await page.mouse.down()
      await expect(card(page, "J-2421")).toHaveAttribute("data-armed", "")
      const look = await card(page, "J-2421").evaluate((node) => {
        const style = getComputedStyle(node)
        const durations = style.transitionDuration.split(",").map((value) => parseFloat(value))
        const properties = style.transitionProperty.split(",").map((value) => value.trim())
        return {
          outline: style.outlineStyle,
          shadowDuration: durations[properties.indexOf("box-shadow")] ?? 0,
          outlineAnimated: properties.some((property) => property === "all" || property.startsWith("outline")),
          running: node.getAnimations().filter((animation) => animation.playState === "running").length,
        }
      })
      expect(look.outline).toBe("solid")
      expect(look.outlineAnimated).toBe(false)
      if (motion === "reduce") {
        expect(look.shadowDuration).toBe(0)
        expect(look.running).toBe(0)
      } else expect(look.shadowDuration).toBeCloseTo(0.15, 2)
      await page.mouse.up()
    })
  }
})

test.describe("the job board's axe", () => {
  for (const width of [1280, 375]) {
    for (const theme of ["light", "dark"] as const) {
      test(`${width}, ${theme}: no axe finding at rest or with a card lifted`, async ({ page }) => {
        await openBoard(page, width, theme)
        const scan = async () => {
          const result = await new AxeBuilder({ page }).include('[data-testid="ops-board"]').analyze()
          return result.violations.map((violation) => `${violation.id} ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`)
        }
        expect(await scan()).toEqual([])
        await title(page, "J-2421").focus()
        await page.keyboard.press("Space")
        await page.keyboard.press("ArrowDown")
        await expect(board(page)).toHaveAttribute("data-lifted", "")
        expect(await scan()).toEqual([])
        await page.keyboard.press("Escape")
      })
    }
  }
})

test.describe("the board on the workbench", () => {
  async function openWorkbench(page: Page, query: string) {
    await goto(page, `/?${query}`)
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
  const settle = (page: Page) =>
    page.evaluate(() =>
      Promise.all(
        document
          .getAnimations()
          .filter((animation) => animation instanceof CSSTransition)
          .map((animation) => animation.finished.catch(() => undefined)),
      ),
    )

  // Fix list items 10 and 20: a static board takes a Tab stop, so a keyboard scrolls it, and names
  // each card's owner beside the aria-hidden initial. Kaleb, question 73 (D-111): the first name shows
  // beside the initial, as the queue row's owner does; it was hidden but read before.
  test("375: the static boards take a Tab stop, show each owner's first name, and axe finds no scrollable region it cannot reach", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    const bench = await openWorkbench(page, "embed=1&component=board")
    // The static twins: a region named "Tableau statique, …" with no Board script (the React Board's
    // root carries data-slot="board").
    const boards = bench.locator('.ud-board[role="region"]:not([data-slot="board"])')
    expect(await boards.count()).toBe(2)
    for (const region of await boards.all()) await expect(region).toHaveAttribute("tabindex", "0")
    const metas = boards.locator(".ud-board-card-meta")
    expect(await metas.count()).toBeGreaterThan(0)
    for (const meta of await metas.all()) {
      const name = meta.locator('[data-slot="board-card-owner-name"]')
      await expect(name).toHaveText(/^\p{Lu}[\p{L}-]+$/u)
      await expect(name).toBeVisible()
      const look = await meta.evaluate((node) => {
        const owner = node.querySelector<HTMLElement>('[data-slot="board-card-owner-name"]')!
        const initial = owner.previousElementSibling as HTMLElement
        const box = owner.getBoundingClientRect()
        const card = node.closest<HTMLElement>(".ud-board-card")!.getBoundingClientRect()
        return {
          initial: initial.matches('.ud-avatar[aria-hidden="true"]') ? initial.textContent : null,
          letter: owner.textContent!.charAt(0),
          width: box.width,
          inside: box.right <= card.right,
          oneLine: node.getBoundingClientRect().height <= 24,
          ellipsis: getComputedStyle(owner).textOverflow,
        }
      })
      expect(look.initial).toBe(look.letter)
      expect(look.width).toBeGreaterThan(8)
      expect(look).toMatchObject({ inside: true, oneLine: true, ellipsis: "ellipsis" })
    }
    const result = await new AxeBuilder({ page }).include('.ud-board[role="region"]:not([data-slot="board"])').withRules(["scrollable-region-focusable"]).analyze()
    expect(result.violations).toEqual([])
  })

  // Kaleb, question 73: the first name gives way on a narrow card. The phone frame's overdue card holds
  // "Marie-Christine" beside "En retard" at 375; on ?page=ops-board at 320, "Samuel" beside a date.
  test("375 and 320: a long first name on a narrow card is cut with an ellipsis; the due date stays whole", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openWorkbench(page, "embed=1&component=board")
    const frame = page.frameLocator('iframe[title="Board, a phone at 375px"]')
    const overdue = frame.locator('[data-slot="board-card"][data-value="T-2"]')
    await expect(overdue).toBeVisible({ timeout: 30_000 })
    const read = (target: Locator) =>
      target.evaluate((node) => {
        const name = node.querySelector<HTMLElement>('[data-slot="board-card-owner"] [data-slot="avatar"] + span')!
        const due = node.querySelector<HTMLElement>(".ud-board-card-meta time, .ud-board-card-meta [data-slot='due-date']") ?? node.querySelector<HTMLElement>(".ud-board-card-meta > :not([data-slot])")!
        return { name: name.textContent, cut: name.scrollWidth > name.clientWidth, dueWhole: due.scrollWidth <= due.clientWidth + 1, oneLine: node.querySelector<HTMLElement>(".ud-board-card-meta")!.getBoundingClientRect().height <= 44 }
      })
    expect(await read(overdue)).toEqual({ name: "Marie-Christine", cut: true, dueWhole: true, oneLine: true })
    await openBoard(page, 320)
    expect(await read(card(page, "J-2421"))).toEqual({ name: "Samuel", cut: true, dueWhole: true, oneLine: true })
  })

  // v5.1.0 (board-read-only, Δ-269): a board with no onMove is a view others move. A held press and a
  // drag past the threshold lift nothing (no ring, no copy, no grabbing cursor), so the release is the
  // title's click and opens the card; the keys open too, and a card with no items has no "•••".
  test("a read-only board: a held pointer starts no drag and the cards open (Δ-269)", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const bench = await openWorkbench(page, "embed=1&component=board")
    const cell = bench.locator('td[data-wb-cell][data-wb-kind="react"][data-example="Read-only"]')
    const region = cell.getByRole("region", { name: "Tableau, lecture seule" })
    await region.scrollIntoViewIfNeeded()
    await expect(region).toHaveAttribute("data-read-only", "")
    const cardOf = (value: string) => region.locator(`[data-slot="board-card"][data-value="${value}"]`)
    const titleOf = (value: string) => cardOf(value).locator('[data-slot="board-card-title"]')
    const box = (await cardOf("R-1").boundingBox())!
    const start = { x: box.x + 24, y: box.y + 14 }
    await page.mouse.move(start.x, start.y)
    await page.mouse.down()
    await page.waitForTimeout(400)
    await expect(cardOf("R-1")).not.toHaveAttribute("data-armed")
    await page.mouse.move(start.x + 12, start.y + 12, { steps: 4 })
    const held = await page.evaluate(({ x, y }) => {
      const under = document.elementFromPoint(x, y)
      return {
        copies: document.querySelectorAll("[data-drag-copy]").length,
        dragging: document.documentElement.hasAttribute("data-board-dragging"),
        armed: document.querySelectorAll("[data-armed]").length,
        cursor: under ? getComputedStyle(under).cursor : null,
      }
    }, { x: start.x + 12, y: start.y + 12 })
    expect(held).toEqual({ copies: 0, dragging: false, armed: 0, cursor: "pointer" })
    await page.mouse.move(start.x, start.y, { steps: 2 })
    await page.mouse.up()
    await expect(titleOf("R-1")).toHaveAttribute("aria-current", "true")
    await expect(region.locator('[data-slot="board-announcer"]')).toHaveText("")
    // The keys: Down to the next card, Enter opens it. Space lifts nothing.
    await titleOf("R-1").focus()
    await page.keyboard.press("ArrowDown")
    await expect(titleOf("R-2")).toBeFocused()
    await page.keyboard.press("Enter")
    await expect(titleOf("R-2")).toHaveAttribute("aria-current", "true")
    await page.keyboard.press("Space")
    await expect(region).not.toHaveAttribute("data-lifted")
    await expect(region.locator('[data-slot="board-announcer"]')).toHaveText("")
    // The "•••" holds only the page's items: R-2 has none, so none; R-1's holds one, and no move.
    await expect(cardOf("R-2").locator('[data-slot="board-card-actions"]')).toHaveCount(0)
    await cardOf("R-1").getByRole("button", { name: /Plus d'actions pour/ }).click()
    const menu = page.getByRole("menu", { name: /Plus d'actions pour 72 t-shirts/ })
    await expect(menu.getByRole("menuitem")).toHaveText(["Ouvrir la commande"])
    await page.keyboard.press("Escape")
    // The locked card still shows its lock.
    await expect(cardOf("R-3").locator('[data-slot="board-card-lock"]')).toBeVisible()
  })

  test("the board matrix matches its baseline", async ({ page }) => {
    // As the other matrix baselines: 1280, four quadrants.
    await page.setViewportSize({ width: 1280, height: 900 })
    const bench = await openWorkbench(page, "embed=1&component=board&quadrants=1&viewport=desktop")
    await settle(page)
    await expect(bench.locator(".wb-quadrants")).toHaveScreenshot("board-matrix.png", {
      animations: "disabled",
      threshold: 0,
      maxDiffPixels: 100,
      timeout: 30_000,
    })
  })
})
