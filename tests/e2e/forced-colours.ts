import { expect, test, type BrowserName, type Locator, type Page } from "@playwright/test"
import { card, column, openBoard, title } from "./board"
import { cell, focusCell, focused, openCosts } from "./edit-grid"
import { openCatalog } from "./static-batch2"

// Forced colours in the browser (wave 2 open issue 3): the checks of W2-36 and Δ-118 (wave 2's last
// slice), wave 2 fix 4 and Δ-98 (wave 1), moved here from wave2-finish.spec.ts and
// wave1-finish.spec.ts so they run in each engine that emulates forced colours. One engine per spec
// file (forced-colours-<engine>.spec.ts), each with a top-level test.use({ browserName }), as
// overlay-nesting.ts does.
//
// Chromium and Firefox emulate forced colours (page.emulateMedia({ forcedColors: "active" })): the
// media query matches and the browser repaints with the system palette. WebKit matches the media
// query under the same emulation but paints nothing with the palette (measured: a red background
// stays red, Canvas is white) and has no forced-color-adjust, so it cannot run these checks: a named
// skip says so.

export const WEBKIT_NO_FORCED_PALETTE =
  "WebKit matches (forced-colors: active) under Playwright's emulation but never repaints with the forced palette (no forced colours mode, no forced-color-adjust): the paint these checks read is not there"

async function openPage(page: Page, name: string, design: string, theme: string, width: "desktop" | "mobile", extra = "") {
  await page.goto(`/?embed=1&page=${name}&design=${design}&theme=${theme}&viewport=${width}&tokens=current${extra}`)
  await expect(page.locator(".showcase-embed")).toBeVisible({ timeout: 30_000 })
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme)
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
}

/** Opens a workbench page and waits for its forced-state engine and the fonts. */
async function openWorkbench(page: Page, query: string) {
  await page.goto(`/?${query}`)
  const bench = page.getByTestId("workbench")
  await expect(bench).toBeVisible({ timeout: 30_000 })
  await expect.poll(async () => Number(await bench.getAttribute("data-forced-rules")), { timeout: 30_000 }).toBeGreaterThan(0)
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
  return bench
}

/** The colours an element draws, as the browser computes them (forced colours included). */
const paint = (element: Locator) =>
  element.evaluate((node) => {
    const style = getComputedStyle(node)
    return { background: style.backgroundColor, color: style.color, border: style.borderTopColor, borderWidth: style.borderTopWidth, adjust: style.getPropertyValue("forced-color-adjust") }
  })

/** A system colour as this browser resolves it, read off a probe the forced palette leaves alone. */
const systemColour = (page: Page, name: string) =>
  page.evaluate((keyword) => {
    const probe = document.createElement("i")
    probe.style.cssText = `forced-color-adjust: none; background-color: ${keyword};`
    document.body.appendChild(probe)
    const value = getComputedStyle(probe).backgroundColor
    probe.remove()
    return value
  }, name)

/** Declares every forced colours check for one engine; the caller sets test.use({ browserName: engine }) at its top. */
export function defineForcedColours(engine: BrowserName) {
  test.describe(`forced colours, ${engine}`, () => {
    test.skip(engine === "webkit", WEBKIT_NO_FORCED_PALETTE)

    test.describe("forced colours (W2-36, Δ-118)", () => {
      test.beforeEach(async ({ page }) => {
        await page.emulateMedia({ forcedColors: "active" })
        await page.setViewportSize({ width: 1280, height: 900 })
      })

      test("the selected tab is filled with Highlight; every tab keeps an edge", async ({ page }) => {
        const bench = await openWorkbench(page, "component=tabs&design=operations&theme=light")
        expect(await page.evaluate(() => matchMedia("(forced-colors: active)").matches)).toBe(true)
        const highlight = await systemColour(page, "Highlight")
        // Base UI's tab (W5-07) marks the selected one data-active, where Radix wrote data-state.
        const tabs = bench.locator('td[data-wb-cell][data-wb-kind="react"][data-state="rest"] [role="tab"]')
        const selected = await paint(tabs.and(page.locator('[data-active]')).first())
        const other = await paint(tabs.and(page.locator(':not([data-active])')).first())
        expect(selected.background).toBe(highlight)
        expect(other.background).not.toBe(highlight)
        expect(selected.color).not.toBe(other.color)
        expect(parseFloat(other.borderWidth)).toBeGreaterThan(0)
      })

      test("a selected tab stays Highlight while hovered, pressed and focused; a disabled one is underlined, never a fill", async ({ page }) => {
        const bench = await openWorkbench(page, "component=tabs&design=operations&theme=light")
        const highlight = await systemColour(page, "Highlight")
        const highlightText = await systemColour(page, "HighlightText")
        // The workbench forces hover, pressed and focus visible on their cells; once the palette is off
        // for the selected tab, those states' own colours would show under HighlightText.
        for (const state of ["hover", "pressed", "focus-visible"]) {
          const tab = bench.locator(`td[data-wb-cell][data-wb-kind="react"][data-state="${state}"] [role="tab"][data-active]`).first()
          const drawn = await paint(tab)
          expect(drawn.background, `selected tab, ${state}`).toBe(highlight)
          expect(drawn.color, `selected tab, ${state}`).toBe(highlightText)
        }
        const disabled = bench.locator('td[data-wb-cell][data-wb-kind="react"][data-state="disabled"] [role="tab"][data-active]').first()
        const drawn = await paint(disabled)
        expect(drawn.background).not.toBe(highlight)
        expect(await disabled.evaluate((node) => getComputedStyle(node).textDecorationLine)).toContain("underline")
      })

      test("a pressed toggle Button and a pressed ud-btn are filled with Highlight; a rest one draws an edge", async ({ page }) => {
        await openPage(page, "system", "operations", "light", "desktop")
        const highlight = await systemColour(page, "Highlight")
        await page.evaluate(() => {
          const host = document.createElement("div")
          host.id = "forced-static"
          host.innerHTML =
            '<button type="button" class="ud-btn ud-btn-ghost" aria-pressed="true">On</button>' +
            '<button type="button" class="ud-btn ud-btn-ghost" aria-pressed="false">Off</button>'
          document.querySelector(".showcase-embed")!.appendChild(host)
        })
        const pressed = await paint(page.getByRole("button", { name: "Pressed action" }))
        const rest = await paint(page.getByRole("button", { name: "Compare profiles" }))
        expect(pressed.background).toBe(highlight)
        expect(rest.background).not.toBe(highlight)
        expect(parseFloat(rest.borderWidth), "a secondary Button keeps an edge where its fill is gone").toBeGreaterThan(0)
        const on = await paint(page.locator("#forced-static button").first())
        const off = await paint(page.locator("#forced-static button").nth(1))
        expect(on.background).toBe(highlight)
        // Hovered and pressed, the toggle keeps its Highlight fill, React and static alike.
        for (const button of [page.getByRole("button", { name: "Pressed action" }), page.locator("#forced-static button").first()]) {
          await button.hover()
          await page.mouse.down()
          expect((await paint(button)).background, "pressed while held").toBe(highlight)
          await page.mouse.up()
          await page.mouse.move(0, 0)
        }
        expect(off.background).not.toBe(highlight)
        expect(parseFloat(off.borderWidth)).toBeGreaterThan(0)
      })

      test("the current NavItem and ud-nav-item, and ud-pagination's current page, are filled with Highlight", async ({ page }) => {
        let bench = await openWorkbench(page, "component=nav-item&design=operations&theme=light")
        const highlight = await systemColour(page, "Highlight")
        for (const kind of ["react", "static"] as const) {
          const current = bench.locator(`td[data-wb-cell][data-wb-kind="${kind}"][data-state="rest"] [aria-current="page"]`).first()
          const plain = bench.locator(`td[data-wb-cell][data-wb-kind="${kind}"][data-state="rest"] :is(button, a):not([aria-current])`).first()
          expect((await paint(current)).background, `${kind} current`).toBe(highlight)
          expect((await paint(plain)).background, `${kind} rest`).not.toBe(highlight)
        }
        bench = await openWorkbench(page, "component=pagination&design=operations&theme=light")
        const page2 = bench.locator('.ud-pagination > a[aria-current="page"]').first()
        const other = bench.locator('.ud-pagination > a[href]:not([aria-current])').first()
        expect((await paint(page2)).background).toBe(highlight)
        expect((await paint(other)).background).not.toBe(highlight)
      })

      test("an open Dialog keeps its edge, in operations too, where --overlay-border is transparent", async ({ page }) => {
        for (const design of ["operations", "presentation"] as const) {
          await page.goto(`/fixtures.html?fixture=dialogs&design=${design}`)
          await page.getByTestId("open-md").click()
          const dialog = page.getByTestId("dialog-md")
          await expect(dialog).toBeVisible()
          const look = await paint(dialog)
          expect(parseFloat(look.borderWidth), design).toBeGreaterThanOrEqual(1)
          expect(look.border, `${design}: the edge is painted, not transparent`).not.toBe("rgba(0, 0, 0, 0)")
          expect(look.border).not.toBe(look.background)
          await page.keyboard.press("Escape")
        }
        // The static twin: ud-dialog draws the same edge.
        await openPage(page, "system", "operations", "light", "desktop")
        const edge = await page.evaluate(() => {
          const dialog = document.createElement("dialog")
          dialog.className = "ud-dialog"
          dialog.textContent = "Edge"
          document.body.appendChild(dialog)
          dialog.showModal()
          const style = getComputedStyle(dialog)
          const value = { width: style.borderTopWidth, colour: style.borderTopColor, background: style.backgroundColor }
          dialog.close()
          dialog.remove()
          return value
        })
        expect(parseFloat(edge.width)).toBeGreaterThanOrEqual(1)
        expect(edge.colour).not.toBe("rgba(0, 0, 0, 0)")
        expect(edge.colour).not.toBe(edge.background)
      })
    })

    // Wave 2 open issue 10: the large check tile's ring goes round the tile, and its box draws none.
    // The box's ring was a transparent outline, which forced colours paint: a second ring inside the
    // tile's (Chromium and Firefox, measured). The box takes no outline at all now.
    test("ud-checkbox-tile: the focus ring is the tile's alone, none round its box", async ({ page }) => {
      await page.emulateMedia({ forcedColors: "active" })
      await openCatalog(page, "operations", "light", 1280)
      expect(await page.evaluate(() => matchMedia("(forced-colors: active)").matches)).toBe(true)
      const tile = page.locator(".ud-checkbox-tile").filter({ hasText: "Tailles inscrites" })
      const box = page.getByRole("checkbox", { name: /^Tailles inscrites/ })
      // From the keyboard's side, before any pointer: focus by script shows the ring.
      await box.focus()
      expect(await box.evaluate((node) => node.matches(":focus-visible"))).toBe(true)
      const ring = (target: Locator) =>
        target.evaluate((node) => {
          const style = getComputedStyle(node)
          return { style: style.outlineStyle, width: style.outlineWidth, colour: style.outlineColor }
        })
      const drawn = await ring(tile)
      expect(drawn.style, "the tile's ring").toBe("solid")
      expect(drawn.width).toBe("2px")
      expect(drawn.colour, "painted, not transparent").not.toBe("rgba(0, 0, 0, 0)")
      expect((await ring(box)).style, "no second ring round the box").toBe("none")
    })

    test.describe("forced colours: the highlighted option (wave 2 fix 4)", () => {
      // The focus stays in the search, so the highlighted option is a cursor, never :focus-visible, and
      // the forced palette drops its hover fill. It draws a solid Highlight outline instead.
      test("the Picker's highlighted option has a solid outline in Highlight; the others none", async ({ page }) => {
        await page.emulateMedia({ forcedColors: "active" })
        await page.setViewportSize({ width: 1280, height: 900 })
        await page.goto("/fixtures.html?fixture=overlay-nesting&host=none&widget=picker")
        const trigger = page.getByTestId("widget-trigger")
        await expect(trigger).toBeVisible({ timeout: 30_000 })
        const highlight = await systemColour(page, "Highlight")
        await trigger.focus()
        await page.keyboard.press("Enter")
        const popup = page.locator('[data-slot="picker-content"]')
        await expect(popup).toBeVisible()
        await page.keyboard.press("ArrowDown")
        await page.keyboard.press("ArrowDown")
        const outline = (option: Locator) =>
          option.evaluate((node) => {
            const style = getComputedStyle(node)
            return { style: style.outlineStyle, width: style.outlineWidth, colour: style.outlineColor }
          })
        const lit = popup.locator('[data-slot="picker-option"][data-highlighted]')
        await expect(lit).toHaveCount(1)
        // The option's colours move on transition-colors (--motion-duration-instant, 70ms), the outline's
        // colour with them, from CanvasText. Read as the highlight landed, the outline was still
        // rgb(0, 0, 0): a frame of the change, not the state (the v5.0.1 full run; reproduced alone, with
        // both transitions still running). The read waits until they have run to their end.
        await expect
          .poll(() => lit.evaluate((node) => node.getAnimations().filter((animation) => animation.playState === "running").length), {
            message: "the highlighted option's transitions run to their end",
          })
          .toBe(0)
        const drawn = await outline(lit)
        expect(drawn.style).toBe("solid")
        expect(parseFloat(drawn.width)).toBeGreaterThanOrEqual(2)
        expect(drawn.colour).toBe(highlight)
        const rest = await outline(popup.locator('[data-slot="picker-option"]:not([data-highlighted])').first())
        expect(rest.style).toBe("none")
      })
    })

    // Δ-98: in forced colours the browser paints every background Canvas, so an icon drawn as a mask
    // over a background vanished from the static twins. Each paints in CanvasText now, GrayText when
    // its control is unavailable, and a done step's number stays hidden behind its check.
    test("forced colours: every static mask icon paints in the system's text colour", async ({ page }) => {
      test.setTimeout(300_000)
      await page.setViewportSize({ width: 1280, height: 900 })
      await page.emulateMedia({ forcedColors: "active" })
      const masks = [
        ["badge", ".ud-badge-icon:not([aria-busy=true])", "::before"],
        ["table", ".ud-table-sort", "::after"],
        ["native-select", ".ud-native-select:not(:has(> select:disabled))", "::after"],
        ["search", ".ud-search", "::before"],
        ["steps", '.ud-steps > li:has(~ li[aria-current="step"])', "::after"],
        ["pagination", '.ud-pagination-prev:not([aria-disabled="true"])', "::before"],
        ["pagination", '.ud-pagination-next:not([aria-disabled="true"])', "::after"],
        ["disclosure", ".ud-disclosure > summary", "::after"],
      ] as const
      const unavailable = [
        ["native-select", ".ud-native-select:has(> select:disabled)", "::after"],
        ["pagination", '.ud-pagination-prev[aria-disabled="true"]', "::before"],
        ["pagination", '.ud-pagination-next[aria-disabled="true"]', "::after"],
      ] as const
      const system = await page.evaluate(() => {
        const probe = document.createElement("i")
        document.body.appendChild(probe)
        const read = (value: string) => {
          probe.style.color = value
          return getComputedStyle(probe).color
        }
        const colours = { text: read("CanvasText"), gray: read("GrayText"), canvas: read("Canvas") }
        probe.remove()
        return colours
      })
      let open = ""
      const paints = async (name: string, selector: string, pseudo: string) => {
        if (open !== name) {
          await openWorkbench(page, `component=${name}&design=operations&theme=light`)
          open = name
        }
        return page.evaluate(([selector, pseudo]) => [...new Set([...document.querySelectorAll(selector)].map((node) => getComputedStyle(node, pseudo).backgroundColor))], [selector, pseudo] as const)
      }
      for (const [name, selector, pseudo] of masks) expect(await paints(name, selector, pseudo), `${selector}${pseudo}`).toEqual([system.text])
      for (const [name, selector, pseudo] of unavailable) expect(await paints(name, selector, pseudo), `${selector}${pseudo}`).toEqual([system.gray])
      await openWorkbench(page, "component=steps&design=operations&theme=light")
      const done = await page.evaluate(() =>
        [...document.querySelectorAll('.ud-steps > li:has(~ li[aria-current="step"])')].map((node) => getComputedStyle(node, "::before").color),
      )
      expect(done.length).toBeGreaterThan(0)
      for (const colour of done) expect(colour, "a done step's number stays hidden").toBe("rgba(0, 0, 0, 0)")
    })

    // Wave 4 slice 5 (W4-32, Δ-213 proposed): the records' parts under forced colours. The peek's
    // seam against the list, today's ring and the chosen day in the DatePicker's month, and the lock
    // on a read-only property each keep a system colour of their own, so none rests on a fill or a
    // shadow the palette drops.
    test.describe("forced colours: the records (W4-32, Δ-213)", () => {
      test.beforeEach(async ({ page }) => {
        await page.emulateMedia({ forcedColors: "active" })
        await page.setViewportSize({ width: 1440, height: 900 })
      })

      test("the docked peek keeps its seam, a 1px border in a system colour", async ({ page }) => {
        await openPage(page, "ops-queue", "operations", "light", "desktop")
        const seam = await page.locator('[data-slot="peek"]').evaluate((node) => {
          const style = getComputedStyle(node)
          return { width: style.borderLeftWidth, colour: style.borderLeftColor, style: style.borderLeftStyle }
        })
        expect(seam.width).toBe("1px")
        expect(seam.style).toBe("solid")
        expect(seam.colour).not.toBe("rgba(0, 0, 0, 0)")
        expect(seam.colour).not.toBe(await systemColour(page, "Canvas"))
      })

      // Skeptic FIX-NOW 5 (Δ-118): the row the peek shows is marked by its hover tone, which the
      // palette drops, so it takes a Highlight frame, React and static (ud-list-detail) alike.
      test("the row the peek shows, and ud-list-detail's current row, keep a Highlight frame", async ({ page }) => {
        const frame = (row: Locator) =>
          row.evaluate((node) => {
            const style = getComputedStyle(node)
            return { style: style.outlineStyle, width: style.outlineWidth, colour: style.outlineColor }
          })
        await openPage(page, "ops-queue", "operations", "light", "desktop")
        const highlight = await systemColour(page, "Highlight")
        const current = page.locator('#queue-list li[data-job="J-2418"]')
        await expect(current.locator('[data-slot="list-row-title"]')).toHaveAttribute("aria-current", "true")
        expect(await frame(current)).toEqual({ style: "solid", width: "2px", colour: highlight })
        // A row the peek does not show has none.
        expect((await frame(page.locator('#queue-list li[data-job]:not([data-job="J-2418"])').last())).style).toBe("none")
        await openWorkbench(page, "component=peek&design=operations&theme=light")
        const staticRow = page.locator(".ud-list-detail-list .ud-list-row").first()
        await expect(staticRow.locator(".ud-list-row-title")).toHaveAttribute("aria-current", "true")
        expect(await frame(staticRow)).toEqual({ style: "solid", width: "2px", colour: highlight })
      })

      test("in the month, the chosen day is Highlight and today keeps an outline, not a shadow", async ({ page }) => {
        await openPage(page, "ops-queue", "operations", "light", "desktop")
        await page.locator('[data-slot="peek"]').getByTestId("peek-due").click()
        const popup = page.getByRole("dialog", { name: "Choose a due date" })
        await expect(popup).toBeVisible()
        const highlight = await systemColour(page, "Highlight")
        const chosen = popup.getByRole("button", { name: /^Friday, December 18, 2026, chosen$/ })
        expect((await paint(chosen)).background).toBe(highlight)
        const today = popup.getByRole("button", { name: /^Friday, December 11, 2026, today$/ })
        const ring = await today.evaluate((node) => {
          const style = getComputedStyle(node)
          return { style: style.outlineStyle, width: style.outlineWidth, colour: style.outlineColor }
        })
        expect(ring.style).toBe("solid")
        expect(parseFloat(ring.width)).toBeGreaterThanOrEqual(1)
        expect(ring.colour).not.toBe(await systemColour(page, "Canvas"))
      })

      test("the lock on a read-only property is drawn in the text colour", async ({ page }) => {
        await openPage(page, "ops-record", "operations", "light", "desktop")
        const lock = page.getByTestId("record-invoice").locator('[data-slot="property-lock"] svg')
        await expect(lock).toBeVisible()
        const stroke = await lock.evaluate((node) => getComputedStyle(node).stroke)
        const text = await page.evaluate(() => {
          const probe = document.createElement("i")
          probe.style.color = "CanvasText"
          document.body.appendChild(probe)
          const value = getComputedStyle(probe).color
          probe.remove()
          return value
        })
        expect([text, await systemColour(page, "ButtonText"), await systemColour(page, "GrayText")]).toContain(stroke)
      })
    })

    // Wave 5 slice 5 (W5-28, Δ-245 proposed): the board and the edit grid under forced colours. Their
    // tones, fills and shadows are dropped by the palette, so each state keeps a line of a system
    // colour: a card its 1px edge, the column a move would land in its ring, the lifted card the
    // Highlight; the grid's active cell, its editor and an invalid figure an outline.
    test.describe("forced colours: the board and the edit grid (W5-28, Δ-245)", () => {
      test.beforeEach(async ({ page }) => {
        await page.emulateMedia({ forcedColors: "active" })
      })

      const outline = (element: Locator, pseudo?: "::after") =>
        element.evaluate((node, pseudoElement) => {
          const style = getComputedStyle(node, pseudoElement ?? null)
          return { style: style.outlineStyle, width: parseFloat(style.outlineWidth), colour: style.outlineColor }
        }, pseudo)

      test("the board: every card keeps a 1px edge, the target column a ring, and the lifted and the armed card the Highlight", async ({ page }) => {
        await openBoard(page, 1280)
        expect(await page.evaluate(() => matchMedia("(forced-colors: active)").matches)).toBe(true)
        const canvas = await systemColour(page, "Canvas")
        const edge = await paint(card(page, "J-2427"))
        expect(edge.borderWidth).toBe("1px")
        expect(edge.border).not.toBe("rgba(0, 0, 0, 0)")
        expect(edge.border).not.toBe(canvas)
        // Lifted by the keyboard and carried to the next column.
        await title(page, "J-2427").focus()
        await page.keyboard.press("Space")
        await page.keyboard.press("ArrowRight")
        const target = column(page, "quote-sent")
        await expect(target).toHaveAttribute("data-drop-target", "")
        // The ring is drawn on the column's ::after, over its sticky header too (fix list item 19).
        const ring = await outline(target, "::after")
        expect(ring.style).toBe("solid")
        expect(ring.width).toBeGreaterThanOrEqual(1)
        expect(ring.colour).not.toBe(canvas)
        const lifted = page.getByTestId("ops-board").locator(".ud-board-card[data-lifted]").first()
        await expect(lifted).toBeVisible()
        const held = await outline(lifted)
        expect(held.style).toBe("solid")
        expect(held.width).toBeGreaterThanOrEqual(1)
        expect(held.colour).toBe(await systemColour(page, "Highlight"))
        await page.keyboard.press("Escape")
        await expect(target).not.toHaveAttribute("data-drop-target", "")
        // Held still by a mouse, before it moves (Kaleb's change, Δ-247): the armed card's ring is an
        // outline, so it stays when the palette drops the shadow, in the Highlight as a lifted card's.
        const box = (await card(page, "J-2422").boundingBox())!
        await page.mouse.move(box.x + 24, box.y + 14)
        await page.mouse.down()
        await expect(card(page, "J-2422")).toHaveAttribute("data-armed", "")
        const armed = await outline(card(page, "J-2422"))
        expect(armed.style).toBe("solid")
        expect(armed.width).toBeGreaterThanOrEqual(1)
        expect(armed.colour).toBe(await systemColour(page, "Highlight"))
        await page.mouse.up()
        await expect(card(page, "J-2422")).not.toHaveAttribute("data-armed", "")
      })

      test("the edit grid: the active cell, the editor and an invalid figure each keep an outline", async ({ page }) => {
        await openCosts(page, 1280)
        expect(await page.evaluate(() => matchMedia("(forced-colors: active)").matches)).toBe(true)
        const canvas = await systemColour(page, "Canvas")
        // The active cell, moved to by the keys, as a keyboard user reaches it.
        await focusCell(page, 1, 2)
        await page.keyboard.press("ArrowRight")
        await expect.poll(() => focused(page)).toBe("1,3")
        const active = await outline(cell(page, 1, 3))
        expect(active.style).toBe("solid")
        expect(active.width).toBeGreaterThanOrEqual(1)
        expect(active.colour).not.toBe(canvas)
        // The cells at rest draw no outline, so the active one stands apart: a transparent outline at rest
        // turned CanvasText here and boxed every cell (Δ-245).
        const idle = await outline(cell(page, 2, 3))
        expect(idle.style === "none" || idle.width === 0, `an idle cell has no outline, got ${JSON.stringify(idle)}`).toBe(true)
        // The editor.
        await page.keyboard.press("Enter")
        const input = cell(page, 1, 3).locator("input")
        await expect(input).toBeFocused()
        const editing = await outline(input)
        expect(editing.style).toBe("solid")
        expect(editing.width).toBeGreaterThanOrEqual(1)
        expect(editing.colour).not.toBe(canvas)
        // A figure it cannot read stays in the editor, marked.
        await page.keyboard.press("Control+A")
        await page.keyboard.type("lots")
        await page.keyboard.press("Enter")
        await expect(input).toHaveAttribute("aria-invalid", "true")
        const invalid = await outline(input)
        expect(invalid.style).toBe("solid")
        expect(invalid.width).toBeGreaterThanOrEqual(1)
        expect(invalid.colour).not.toBe(canvas)
        await page.keyboard.press("Escape")
      })
    })
  })
}
