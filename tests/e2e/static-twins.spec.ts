import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"
import { openCatalog } from "./static-batch2"

// v5.1.0 slice F (Δ-282 to Δ-284): the static twins in a real browser, as a product copies them:
// examples/static-catalog.html with dist/tokens.css and dist/ud-static.js, and both twins side by side
// on their workbench pages. The filter row's keys, its look beside the ghost button, and its wrap at
// 375; the code block's scroll box, its copy and its look. The markup, the events and the Python twin
// are tests/static-build.test.mjs.

const QUADRANTS = ["presentation-light", "presentation-dark", "operations-light", "operations-dark"] as const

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

/** A computed style of an element, and of a ghost ud-btn made beside it for the comparison. */
async function besideGhost(page: Page, selector: string) {
  return page.evaluate((target) => {
    const element = document.querySelector(target) as HTMLElement
    const ghost = document.createElement("button")
    ghost.className = "ud-btn ud-btn-ghost"
    ghost.type = "button"
    ghost.textContent = "+ Filtre"
    element.parentElement!.after(ghost)
    const read = (node: Element) => {
      const style = getComputedStyle(node)
      return { height: style.height, radius: style.borderTopLeftRadius, background: style.backgroundColor, color: style.color, weight: style.fontWeight, size: style.fontSize, cursor: style.cursor }
    }
    const probe = document.createElement("span")
    probe.style.paddingLeft = "var(--control-padding-x-compact, 0.75rem)"
    document.body.appendChild(probe)
    const compact = getComputedStyle(probe).paddingLeft
    probe.remove()
    const result = { select: read(element), ghost: read(ghost), padding: getComputedStyle(element).paddingLeft, compact }
    ghost.remove()
    return result
  }, selector)
}

const ADD = "#filtres-commandes .ud-filter-add select"

test.describe("the static filter row (static-filter-bar, Δ-282)", () => {
  test("the static filter row wraps, in its phone sheet at 375, and its add select looks like the ghost button (Δ-282, Q-08)", async ({ page }) => {
    for (const [design, theme] of [["presentation", "light"], ["operations", "dark"]] as const) {
      for (const width of [1280, 375]) {
        await openCatalog(page, design, theme, width)
        // v5.2.0 (Q-08): on a phone the row is "Filtres (2)"; the chips and + Filtre are in its sheet.
        if (width < 768) {
          await page.locator("#filtres-commandes .ud-filter-bar-trigger").click()
          await expect(page.locator("#filtres-commandes-tiroir")).toBeVisible()
        }
        const look = await besideGhost(page, ADD)
        const where = `${design} ${theme} at ${width}`
        // The ghost button's look: its height, corners, ink, weight and pointer, and no fill at rest.
        expect(look.select.height, where).toBe(look.ghost.height)
        expect(look.select.radius, where).toBe(look.ghost.radius)
        expect(look.select.color, where).toBe(look.ghost.color)
        expect(look.select.weight, where).toBe(look.ghost.weight)
        expect(look.select.cursor, where).toBe("pointer")
        expect(look.select.background, where).toBe("rgba(0, 0, 0, 0)")
        expect(look.padding, `${where}: Button compact's padding`).toBe(look.compact)
        expect(parseFloat(look.select.height), `${where}: a touch target`).toBeGreaterThanOrEqual(width < 768 ? 44 : 32)
        if (width >= 768) expect(look.select.size, where).toBe(look.ghost.size)
        else expect(look.select.size, `${where}: 16px on a phone, so it does not zoom`).toBe("16px")

        // The hover step is the ghost button's.
        await page.locator(ADD).hover()
        const hovered = await page.locator(ADD).evaluate((select) => getComputedStyle(select).backgroundColor)
        const ghostHover = await page.evaluate(() => {
          const probe = document.createElement("span")
          probe.style.backgroundColor = "var(--interactive-hover)"
          document.body.appendChild(probe)
          const colour = getComputedStyle(probe).backgroundColor
          probe.remove()
          return colour
        })
        await expect.poll(() => page.locator(ADD).evaluate((select) => getComputedStyle(select).backgroundColor), where).toBe(ghostHover)
        expect(hovered).not.toBe("")

        // The row wraps inside the page: nothing past its edge, and at 375, in the sheet, a part a line.
        const row = await page.locator(width < 768 ? "#filtres-commandes .ud-filter-sheet-body" : "#filtres-commandes").evaluate((bar) => {
          const box = bar.getBoundingClientRect()
          const parts = [...bar.children].map((child) => child.getBoundingClientRect())
          return { overflow: bar.scrollWidth - bar.clientWidth, past: parts.filter((part) => part.right > box.right + 0.5).length, lines: new Set(parts.map((part) => Math.round(part.top))).size }
        })
        expect(row.overflow, where).toBeLessThanOrEqual(0)
        expect(row.past, where).toBe(0)
        if (width === 375) expect(row.lines, `${where}: two chips and + Filtre, a line each`).toBe(3)
      }
    }
  })

  test("+ Filtre adds nothing on the arrow keys of the closed select, adds on Enter or a choice, and a removed chip gives its field back (Δ-282)", async ({ page }) => {
    await openCatalog(page, "operations", "light", 1280)
    const row = page.locator("#filtres-commandes")
    const chips = row.locator(".ud-filter-chip")
    const add = page.locator(ADD)
    await expect(chips).toHaveCount(2)
    await expect(page.locator("#filtres-commandes-compte")).toHaveText("2 filtres appliqués")

    // Reached by Tab from the last chip's remove, then the arrows on the closed select.
    await row.locator('.ud-filter-chip[data-field="paiement"] .ud-filter-chip-remove').focus()
    await page.keyboard.press("Tab")
    await expect(add).toBeFocused()
    await page.keyboard.press("ArrowDown")
    await expect(add).toHaveValue("methode")
    await page.keyboard.press("ArrowDown")
    await expect(add).toHaveValue("responsable")
    await expect(chips, "no chip from an arrow").toHaveCount(2)
    await page.keyboard.press("Enter")
    await expect(chips).toHaveCount(3)
    await expect(row.locator('.ud-filter-chip[data-field="responsable"] .ud-filter-chip-value')).toBeFocused()
    await expect(add).toHaveValue("")
    await expect(page.locator("#filtres-commandes-compte")).toHaveText("3 filtres appliqués")

    // Arrows, then leaving: "+ Filtre" again, nothing added.
    await add.focus()
    await page.keyboard.press("ArrowDown")
    await expect(add).toHaveValue("methode")
    await page.keyboard.press("Shift+Tab")
    await expect(add).toHaveValue("")
    await expect(chips).toHaveCount(3)

    // A choice in the list (a pointer): added at once.
    await add.selectOption("methode")
    await expect(chips).toHaveCount(4)
    await expect(row.locator('.ud-filter-chip[data-field="methode"]')).toBeVisible()
    await expect(row.locator(".ud-filter-add")).toBeHidden()

    // The remove: the chip goes, its field comes back to "+ Filtre", which takes the focus.
    await row.locator('.ud-filter-chip[data-field="statut"] .ud-filter-chip-remove').click()
    await expect(chips).toHaveCount(3)
    await expect(add).toBeFocused()
    await expect(add.locator("option")).toHaveText(["+ Filtre", "Statut"])
    await expect(page.locator("#filtres-commandes-compte")).toHaveText("3 filtres appliqués")
  })

  test("+ Filtre: a field the arrows showed, then picked in the list opened by the mouse or Alt+Down, is added (Δ-282)", async ({ page }) => {
    await openCatalog(page, "operations", "light", 1280)
    const row = page.locator("#filtres-commandes")
    const chips = row.locator(".ud-filter-chip")
    const add = page.locator(ADD)
    await expect(chips).toHaveCount(2)

    // The arrows on the closed select show "Responsable" and add nothing yet.
    await add.focus()
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("ArrowDown")
    await expect(add).toHaveValue("responsable")
    await expect(chips).toHaveCount(2)
    // Then the mouse opens the list, and the same field is picked in it (Chromium's own list: its keys
    // reach the list, not the select, and it fires change only for a choice that differs).
    await add.click()
    await page.keyboard.type("r")
    await page.keyboard.press("Enter")
    await expect(chips, "the field the arrows showed, picked in the list").toHaveCount(3)
    await expect(row.locator('.ud-filter-chip[data-field="responsable"]')).toBeVisible()
    await expect(add).toHaveValue("")

    // The same with Alt+Down, which opens the list from the keys.
    await add.focus()
    await page.keyboard.press("ArrowDown")
    await expect(add).toHaveValue("methode")
    await page.keyboard.press("Alt+ArrowDown")
    await page.keyboard.type("m")
    await page.keyboard.press("Enter")
    await expect(chips, "Alt+Down, then the same field").toHaveCount(4)
    await expect(row.locator('.ud-filter-chip[data-field="methode"]')).toBeVisible()
  })
})

const CODE = 'npm ci\nnpm run build\ncurl -X POST "https://udesign.ca/api/hooks/commandes?source=boutique&retour=1" -H "Content-Type: application/json" -d \'{"commande": "UD-2041"}\''

test.describe("the code block (code-block, Δ-283)", () => {
  test("the static code block scrolls in its own box from the keyboard, fits 375, and copies the code exactly (Δ-283)", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    // What the page hands the clipboard, exactly: Windows' clipboard reads a line break back as CRLF.
    await page.addInitScript(() => {
      const written: string[] = []
      const write = navigator.clipboard.writeText.bind(navigator.clipboard)
      Object.assign(window, { udWritten: written })
      navigator.clipboard.writeText = (text: string) => {
        written.push(text)
        return write(text)
      }
    })
    for (const width of [375, 1280]) {
      await openCatalog(page, "operations", "light", width)
      const block = page.locator("#script-installation")
      const scroll = block.locator("pre")
      await expect(block).toHaveAccessibleName("Script d'installation")
      expect(await scroll.locator("code").textContent(), `${width}: the code as written`).toBe(CODE)
      const box = await block.evaluate((el) => {
        const rect = el.getBoundingClientRect()
        const pre = el.querySelector("pre")!
        const copy = el.querySelector(".ud-copy")!.getBoundingClientRect()
        const code = pre.getBoundingClientRect()
        return { right: rect.right, page: document.documentElement.clientWidth, sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth, scrolls: pre.scrollWidth > pre.clientWidth, beside: copy.left >= code.right - 0.5 || copy.right <= code.left + 0.5, top: Math.abs(copy.top - rect.top) }
      })
      expect(box.right, `${width}: inside the page`).toBeLessThanOrEqual(box.page)
      expect(box.sideways, `${width}: the page never scrolls sideways`).toBeLessThanOrEqual(0)
      expect(box.scrolls, `${width}: the long line scrolls inside the block`).toBe(true)
      expect(box.beside, `${width}: the copy sits beside the code, never over it`).toBe(true)
      expect(box.top, `${width}: in the top corner`).toBeLessThanOrEqual(8)
    }

    // Tab reaches the box, its ring shows, and the arrow keys scroll it.
    await page.evaluate(() => {
      const before = document.createElement("button")
      before.id = "avant-le-code"
      before.textContent = "Avant"
      document.getElementById("script-installation")!.before(before)
    })
    await page.locator("#avant-le-code").focus()
    await page.keyboard.press("Tab")
    const scroll = page.locator("#script-installation pre")
    await expect(scroll).toBeFocused()
    const ring = await scroll.evaluate((el) => {
      const style = getComputedStyle(el)
      const probe = document.createElement("span")
      probe.style.color = "var(--interactive-focus)"
      document.body.appendChild(probe)
      const focus = getComputedStyle(probe).color
      probe.remove()
      return { visible: el.matches(":focus-visible"), colour: style.outlineColor, width: style.outlineWidth, style: style.outlineStyle, focus }
    })
    expect(ring.visible).toBe(true)
    expect(ring.style).toBe("solid")
    expect(ring.colour).toBe(ring.focus)
    expect(parseFloat(ring.width)).toBeGreaterThanOrEqual(2)
    await page.keyboard.press("ArrowRight")
    await page.keyboard.press("ArrowRight")
    await expect.poll(() => scroll.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0)

    // The copy: the code exactly, and "Copié" until the focus leaves.
    const copy = page.locator("#script-installation .ud-copy")
    await copy.click()
    await expect(copy).toHaveText("Copié")
    expect(await page.evaluate(() => (window as unknown as { udWritten: string[] }).udWritten), "the code exactly, once").toEqual([CODE])
    expect((await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, "\n"), "and it reached the clipboard").toBe(CODE)
    const fill = await copy.evaluate((el) => getComputedStyle(el).backgroundColor)
    const accent = await page.evaluate(() => {
      const probe = document.createElement("span")
      probe.style.color = "var(--primary)"
      document.body.appendChild(probe)
      const colour = getComputedStyle(probe).color
      probe.remove()
      return colour
    })
    expect(fill, "never the accent").not.toBe(accent)
  })

  test("CodeBlock and its static twin draw alike in every quadrant, and axe finds nothing (Δ-283)", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const bench = await openWorkbench(page, "component=code-block&quadrants=1&viewport=desktop")
    await expect(page.getByRole("heading", { level: 1, name: "CodeBlock" })).toBeVisible()
    const read = (selector: string) =>
      bench.locator(selector).evaluateAll((nodes) =>
        nodes.map((node) => {
          const block = getComputedStyle(node)
          const pre = node.querySelector("pre")
          const code = pre ? getComputedStyle(pre) : null
          const button = node.querySelector("button")
          return {
            background: block.backgroundColor,
            colour: block.color,
            radius: block.borderTopLeftRadius,
            font: code?.fontFamily ?? block.fontFamily,
            size: code?.fontSize ?? block.fontSize,
            leading: code?.lineHeight ?? null,
            padding: code?.paddingTop ?? block.paddingLeft,
            whiteSpace: code?.whiteSpace ?? null,
            overflow: code?.overflowX ?? null,
            tab: pre?.tabIndex ?? null,
            copy: button ? { height: getComputedStyle(button).height, background: getComputedStyle(button).backgroundColor, colour: getComputedStyle(button).color } : null,
            width: Math.round(node.getBoundingClientRect().width),
          }
        }),
      )
    for (const quadrant of QUADRANTS) {
      for (const example of ["A script, with its copy", "A long line scrolls", "Wrapped", "No copy"]) {
        const where = `${quadrant} ${example}`
        const cell = `[data-quadrant="${quadrant}"] td[data-wb-cell][data-example="${example}"]`
        const react = await read(`${cell}[data-wb-kind="react"] [data-slot="code-block"]`)
        const own = await read(`${cell}[data-wb-kind="static"] .ud-code-block`)
        expect(react.length, where).toBe(1)
        expect(own, where).toEqual(react)
        expect(react[0].font, `${where}: the data face`).toContain("JetBrains Mono")
        expect(react[0].tab, `${where}: in the Tab order`).toBe(0)
        expect(react[0].whiteSpace, where).toBe(example === "Wrapped" ? "pre-wrap" : "pre")
      }
      const where = `${quadrant} Inline code`
      const cell = `[data-quadrant="${quadrant}"] td[data-wb-cell][data-example="Inline code"]`
      const react = await read(`${cell}[data-wb-kind="react"] [data-slot="code"]`)
      expect(react.length, where).toBe(2)
      expect(await read(`${cell}[data-wb-kind="static"] .ud-code`), where).toEqual(react)
      expect(react[0].font, `${where}: the data face`).toContain("JetBrains Mono")
    }
    // One quadrant at a time, as tests/e2e/workbench-coverage.spec.ts does: the quadrants repeat the page.
    for (const quadrant of QUADRANTS) {
      const results = await new AxeBuilder({ page }).include(`[data-quadrant="${quadrant}"]`).analyze()
      expect(results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`), quadrant).toEqual([])
    }
  })
})

test.describe("the static metric card (static-metric-card, Δ-284)", () => {
  test("the static metric card matches MetricCard's figure size, change colour and arrow at 375 and 1280 (Δ-284)", async ({ page }) => {
    const examples = ["Positive", "Negative", "Neutral", "Good news, going down", "No detail", "A long label and figure"]
    for (const [width, viewport] of [[1280, "desktop"], [375, "mobile"]] as const) {
      await page.setViewportSize({ width, height: 900 })
      const bench = await openWorkbench(page, `component=metric-card&quadrants=1&viewport=${viewport}`)
      const read = (selector: string) =>
        bench.locator(selector).evaluate((card) => {
          const style = (node: Element | null) => (node ? getComputedStyle(node) : null)
          const box = (node: Element | null) => (node ? node.getBoundingClientRect() : null)
          const root = card.getBoundingClientRect()
          const at = (node: Element | null) => {
            const rect = box(node)
            return rect ? { x: Math.round(rect.left - root.left), y: Math.round(rect.top - root.top), w: Math.round(rect.width), h: Math.round(rect.height) } : null
          }
          const pick = (node: Element | null, keys: string[]) => {
            const computed = style(node)
            return computed ? Object.fromEntries(keys.map((key) => [key, computed.getPropertyValue(key)])) : null
          }
          const label = card.querySelector('[data-slot="metric-card-label"], .ud-metric-card-label')
          const value = card.querySelector('[data-slot="metric-card-value"], .ud-metric-card-value')
          const change = card.querySelector('[data-slot="metric-card-change"], .ud-metric-card-change')
          const detail = card.querySelector('[data-slot="metric-card-detail"], .ud-metric-card-detail')
          const arrow = change?.querySelector("svg") ?? null
          const word = card.querySelector('[data-slot="metric-card-trend"], .ud-metric-card-trend')
          return {
            card: { ...pick(card, ["background-color", "border-top-color", "border-top-width", "border-top-left-radius", "box-shadow"]), w: Math.round(root.width), h: Math.round(root.height) },
            label: { ...pick(label, ["font-size", "line-height", "font-weight", "color"]), at: at(label) },
            value: { ...pick(value, ["font-family", "font-size", "line-height", "font-weight", "font-variant-numeric", "color"]), at: at(value) },
            change: change ? { ...pick(change, ["font-family", "font-size", "font-weight", "color"]), trend: change.getAttribute("data-trend"), at: at(change) } : null,
            arrow: arrow ? { paths: [...arrow.querySelectorAll("path")].map((path) => path.getAttribute("d")), stroke: style(arrow)!.stroke, at: at(arrow), hidden: arrow.getAttribute("aria-hidden") } : null,
            word: word ? { text: word.textContent, drawn: (box(word)!.width > 1 || box(word)!.height > 1) } : null,
            detail: detail ? { ...pick(detail, ["font-size", "color"]), at: at(detail) } : null,
          }
        })
      for (const quadrant of QUADRANTS) {
        for (const example of examples) {
          const where = `${width} ${quadrant} ${example}`
          const cell = `[data-quadrant="${quadrant}"] td[data-wb-cell][data-example="${example}"]`
          const react = await read(`${cell}[data-wb-kind="react"] [data-slot="card"]`)
          const own = await read(`${cell}[data-wb-kind="static"] .ud-metric-card`)
          expect(own, where).toEqual(react)
          if (react.word) expect(react.word.drawn, `${where}: the word is heard, not drawn`).toBe(false)
        }
      }
    }
  })
})

// As tests/e2e/workbench-coverage.spec.ts holds every page (metric-card among them; code-block is new):
// the two pages with new static rows pass axe in each quadrant and never scroll sideways at 375.
test("the code-block and metric-card pages pass axe in every quadrant and never scroll sideways at 375 (Δ-283, Δ-284)", async ({ page }) => {
  test.setTimeout(180_000)
  await page.setViewportSize({ width: 1280, height: 900 })
  await openWorkbench(page, "component=metric-card&design=operations&theme=light&quadrants=1")
  for (const quadrant of QUADRANTS) {
    const results = await new AxeBuilder({ page }).include(`[data-quadrant="${quadrant}"]`).exclude("iframe").analyze()
    expect(results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`), `metric-card ${quadrant}`).toEqual([])
  }
  await page.setViewportSize({ width: 375, height: 812 })
  for (const view of ["design=operations&theme=dark", "design=presentation&theme=light"]) {
    for (const name of ["code-block", "metric-card"]) {
      await openWorkbench(page, `component=${name}&${view}`)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow, `${name} at 375, ${view}`).toBeLessThanOrEqual(0)
    }
  }
})
