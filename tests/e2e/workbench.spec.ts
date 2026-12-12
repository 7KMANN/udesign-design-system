import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

// The component workbench (ECH-527, docs/research/2026-12-components/workbench.md steps 0 to 2):
// showcase/src/workbench/. The cells carry their axes as data attributes (data-variant, data-size,
// data-state, data-wb-kind), so these tests read the grid without importing the spec.

// The pick (proposals/index.json, recommended): every proposal check and baseline below uses it.
const PICK = "a-quiet-canvas"
const QUADRANTS = ["presentation-light", "presentation-dark", "operations-light", "operations-dark"] as const
const ROOT_OF: Record<(typeof QUADRANTS)[number], string> = {
  "presentation-light": "design=presentation&theme=light",
  "presentation-dark": "design=presentation&theme=dark",
  "operations-light": "design=operations&theme=light",
  "operations-dark": "design=operations&theme=dark",
}

/**
 * Defects the workbench finds in the Button as it ships (DESIGN.md "Contrast and accessibility":
 * normal text needs 4.5:1), listed so a new one fails the test. None today: the accent's hover and
 * pressed and the destructive pressed were the last (W0-27, W0-28).
 */
const KNOWN_AXE_DEFECTS: string[] = []

/** Opens the workbench and waits for the forced-state engine, the proposal overlay and the fonts. */
async function openWorkbench(page: Page, query: string) {
  await page.goto(`/?${query}`)
  const bench = page.getByTestId("workbench")
  // A page under the full suite's parallel load can take longer than the 5s default to draw.
  await expect(bench).toBeVisible({ timeout: 30_000 })
  if (query.includes("proposal=")) await expect(page.locator("#proposal-link")).toHaveAttribute("data-state", "ready", { timeout: 30_000 })
  // The engine runs again a frame after a stylesheet loads: wait until its count holds.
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

const cell = (scope: Page | Locator, kind: "react" | "static", variant: string, size: string, state: string) =>
  scope.locator(`td[data-wb-cell][data-wb-kind="${kind}"][data-variant="${variant}"][data-size="${size}"][data-state="${state}"]`)

/** The rendered look of a control, once its transitions have run. */
async function look(control: Locator) {
  return control.evaluate(async (el) => {
    await Promise.all(
      el
        .getAnimations({ subtree: true })
        .filter((animation) => animation instanceof CSSTransition)
        .map((animation) => animation.finished.catch(() => undefined)),
    )
    const style = getComputedStyle(el)
    const props = [
      "background-color",
      "color",
      "border-top-color",
      "border-top-width",
      "border-radius",
      "outline-style",
      "outline-width",
      "outline-color",
      "outline-offset",
      "box-shadow",
      "opacity",
      "transform",
      "text-decoration-line",
      "font-family",
      "font-size",
      "font-weight",
    ]
    const html = el as HTMLElement
    return { ...Object.fromEntries(props.map((prop) => [prop, style.getPropertyValue(prop)])), size: `${html.offsetWidth}x${html.offsetHeight}` }
  })
}

// Step 0 -------------------------------------------------------------------------------------------

test("the shipped ud-card and ud-badge render on a showcase page as they ship", async ({ page }) => {
  // The showcase's own imitation once redefined .ud-card and .ud-badge after the tokens (workbench.md
  // finding 2). Read a static specimen in the showcase and in a page that links only the tokens.
  const read = () =>
    page.evaluate(() => {
      const host = document.createElement("div")
      host.innerHTML = '<div class="ud-card">Card</div><span class="ud-badge">Badge</span>'
      document.body.appendChild(host)
      const props = ["display", "padding", "border-top-width", "border-top-style", "border-top-color", "border-radius", "background-color", "color", "box-shadow", "gap", "min-height", "font-size", "font-weight"]
      const styles = Object.fromEntries(
        [".ud-card", ".ud-badge"].map((selector) => {
          const style = getComputedStyle(host.querySelector(selector)!)
          return [selector, Object.fromEntries(props.map((prop) => [prop, style.getPropertyValue(prop)]))]
        }),
      )
      host.remove()
      return styles
    })
  await page.goto("/static-gallery.html")
  const shipped = await read()
  await page.goto("/")
  await expect(page.getByTestId("theme-toggle")).toBeVisible()
  expect(await read()).toEqual(shipped)
  // And the values are the tokens' own: the badge's semibold and 24px floor, the card's radius.
  expect(shipped[".ud-badge"]["font-weight"]).toBe("600")
  expect(shipped[".ud-badge"]["min-height"]).toBe("24px")
  expect(shipped[".ud-card"]["border-radius"]).toBe("16px")
})

for (const [name, url] of [
  ["the preview tool", "/"],
  ["the fixtures", "/fixtures.html?fixture=choices"],
  ["the reference screens", "/examples.html?screen=operations"],
  ["the static gallery", "/static-gallery.html"],
] as const) {
  test(`${name} load Geist, Montserrat and JetBrains Mono from local files`, async ({ page }) => {
    const elsewhere: string[] = []
    page.on("request", (request) => {
      const { hostname } = new URL(request.url())
      if (hostname !== "127.0.0.1" && hostname !== "localhost") elsewhere.push(request.url())
    })
    await page.goto(url)
    const loaded = await page.evaluate(async () => {
      const faces = ["14px Geist", "600 14px Geist", "900 14px Montserrat", '14px "JetBrains Mono"']
      await Promise.all(faces.map((face) => document.fonts.load(face)))
      return faces.map((face) => [face, document.fonts.check(face)])
    })
    expect(loaded.filter(([, ok]) => !ok), "every family loads").toEqual([])
    expect(await page.evaluate(() => document.fonts.check("14px Geist"))).toBe(true)
    expect(elsewhere, "no request leaves the machine").toEqual([])
  })
}

// Step 1: the route and the matrix ----------------------------------------------------------------

test("?component=button opens the Button page, page= still opens a page, and the address holds the view", async ({ page, context }) => {
  const bench = await openWorkbench(page, "component=button")
  await expect(page.getByRole("heading", { level: 1, name: "Button" })).toBeVisible()
  await expect(page.getByLabel("Page")).toHaveValue("component:button")
  await expect(page.getByTestId("rail-button")).toHaveAttribute("aria-current", "page")
  await expect.poll(() => page.evaluate(() => location.search)).toMatch(/&component=button$/)

  await page.getByTestId("wb-surface-card").click()
  await page.getByTestId("wb-density-floor").click()
  await page.getByTestId("wb-measure-on").click()
  await page.getByTestId("wb-size-compact").click()
  await page.getByTestId("wb-quadrants-all").click()
  await expect.poll(() => page.evaluate(() => location.search)).toMatch(
    /&component=button&quadrants=1&surface=card&density=floor&measure=1&size=compact$/,
  )
  const link = await page.evaluate(() => location.search)
  await expect(bench.locator("[data-quadrant]")).toHaveCount(4)
  // The quadrants hold the root at presentation light; the toolbar keeps its choice.
  await expect(page.locator("html")).toHaveAttribute("data-design", "presentation")
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light")

  const again = await context.newPage()
  const reopened = await openWorkbench(again, link.slice(1))
  await expect(reopened.locator("[data-quadrant]")).toHaveCount(4)
  await expect(again.getByTestId("wb-surface-card")).toHaveAttribute("aria-pressed", "true")
  await expect(reopened.locator('[data-wb-specimen][data-density="floor"]')).toHaveCount(4)
  await expect(reopened.locator('td[data-size="default"]')).toHaveCount(0)

  // A page from the rail leaves the workbench, and page= works as it always has.
  await page.getByRole("navigation", { name: "Workbench" }).getByRole("button", { name: "Metrics and collection" }).click()
  await expect(page.getByTestId("workbench")).toHaveCount(0)
  await expect(page.getByLabel("Page")).toHaveValue("dashboard")
  await expect.poll(() => page.evaluate(() => location.search)).not.toContain("component=")
  await page.getByLabel("Page").selectOption("component:button")
  await expect(page.getByTestId("workbench")).toBeVisible()
})

test("the Button matrix has every variant, size and state, or n/a with a reason", async ({ page }) => {
  const bench = await openWorkbench(page, "component=button")
  const variants = ["default", "secondary", "outline", "ghost", "destructive", "link"]
  const sizes = ["default", "compact", "icon"]
  const states = ["rest", "hover", "pressed", "focus-visible", "disabled", "pending"]
  for (const size of sizes) {
    for (const variant of variants) {
      for (const state of states) {
        const react = cell(bench, "react", variant, size, state)
        await expect(react, `${variant} ${size} ${state}`).toHaveCount(1)
        await expect(react).not.toHaveAttribute("data-wb-na", "")
      }
    }
  }
  // The static twin: ud-btn has four variants, one size and no pending; each gap says why.
  await expect(bench.locator('td[data-wb-cell][data-wb-kind="static"]:not([data-wb-na])')).toHaveCount(4 * 5)
  const gaps = bench.locator('[data-wb-kind="static"][data-wb-na]')
  await expect(gaps).toHaveCount(4 + 2 + 2)
  for (const text of await gaps.allInnerTexts()) expect(text).toMatch(/^n\/a .{20,}/)
  await expect(bench.getByRole("heading", { name: "Specimen" })).toBeVisible()
})

test("density, measure and the card surface reach the matrix", async ({ page }) => {
  // A on a mouse: 32px controls, 40px at the floor density; without a proposal no density exists.
  const height = (bench: Locator) => cell(bench, "react", "default", "default", "rest").locator("button").evaluate((el) => (el as HTMLElement).offsetHeight)
  let bench = await openWorkbench(page, `component=button&design=operations&proposal=${PICK}&size=default&measure=1`)
  expect(await height(bench)).toBe(32)
  await expect(cell(bench, "react", "default", "default", "rest").locator("[data-wb-measure]")).toHaveText(/× 32$/)
  await page.getByTestId("wb-density-floor").click()
  await expect.poll(() => height(bench)).toBe(40)
  await expect(cell(bench, "react", "default", "default", "rest").locator("[data-wb-measure]")).toHaveText(/× 40$/)
  await expect(page.getByTestId("density-inert")).toHaveCount(0)

  // Under A the card surface is the registry Card with A's card rule: no border, white on the
  // stone canvas. A has one secondary fill, #e9e3d6, on the canvas and in a card alike.
  const fill = () => cell(bench, "react", "secondary", "default", "rest").locator("button").evaluate((el) => getComputedStyle(el).backgroundColor)
  expect(await fill()).toBe("rgb(233, 227, 214)")
  await page.getByTestId("wb-surface-card").click()
  const card = bench.locator('[data-slot="card"][data-surface="card"]')
  await expect(card).toHaveCount(1)
  expect(await card.evaluate((el) => [getComputedStyle(el).backgroundColor, getComputedStyle(el).borderTopColor])).toEqual(["rgb(255, 255, 255)", "rgba(0, 0, 0, 0)"])
  await expect.poll(fill).toBe("rgb(233, 227, 214)")

  bench = await openWorkbench(page, "component=button&density=floor")
  await expect(page.getByTestId("density-inert")).toBeVisible()
})

// The work panel surface and the matrix's own cells ------------------------------------------------

test("the Surface control offers the work panel, and the address holds it", async ({ page, context }) => {
  const bench = await openWorkbench(page, `component=button&design=operations&proposal=${PICK}`)
  const option = page.getByTestId("wb-surface-panel")
  await expect(option).toHaveText("Work panel")
  await expect(option).toHaveAttribute("aria-pressed", "false")
  await option.click()
  await expect(option).toHaveAttribute("aria-pressed", "true")
  await expect.poll(() => page.evaluate(() => location.search)).toMatch(/&surface=panel$/)
  await expect(bench.locator('[data-slot="app-shell-panes"][data-surface="panel"] td[data-wb-cell]').first()).toBeAttached()
  // A's panel ladder reaches the matrix: a ghost button's hover on the white panel is #f4f1ea.
  const ghostHover = (scope: Locator) => cell(scope, "react", "ghost", "default", "hover").locator("button").evaluate((el) => getComputedStyle(el).backgroundColor)
  await expect.poll(() => ghostHover(bench)).toBe("rgb(244, 241, 234)")

  const again = await context.newPage()
  const reopened = await openWorkbench(again, (await page.evaluate(() => location.search)).slice(1))
  await expect(again.getByTestId("wb-surface-panel")).toHaveAttribute("aria-pressed", "true")
  expect(await ghostHover(reopened)).toBe("rgb(244, 241, 234)")
})

// Every component page on the work panel, in the four quadrants at 1280 and alone at 375: the panel
// holds the page's matrix, nothing logs an error, and at 375 the page never scrolls sideways.
for (const width of [1280, 375]) {
  test(`every component page draws on the work panel at ${width}px`, async ({ page }) => {
    test.setTimeout(300_000)
    const errors: string[] = []
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text())
    })
    page.on("pageerror", (error) => errors.push(error.message))
    await page.setViewportSize({ width, height: 900 })
    const quadrants = width === 1280
    const bench = await openWorkbench(page, `component=button&surface=panel&proposal=${PICK}${quadrants ? "&quadrants=1&viewport=desktop" : "&design=operations&viewport=mobile"}`)
    const names = await page.locator('[data-testid^="rail-"]').evaluateAll((items) => items.map((item) => item.getAttribute("data-testid")!.slice("rail-".length)))
    // The rail lists every page the Page menu offers.
    const offered = await page.getByLabel("Page").locator('option[value^="component:"]').count()
    expect(names.length).toBe(offered)
    expect(names.length).toBeGreaterThan(30)
    for (const name of names) {
      await page.getByTestId(`rail-${name}`).click()
      await expect(bench).toHaveAttribute("data-component", name)
      await expect(page.getByTestId("wb-surface-panel"), name).toHaveAttribute("aria-pressed", "true")
      const panels = bench.locator('[data-slot="app-shell"] > [data-slot="app-shell-panes"][data-surface="panel"]')
      await expect(panels, name).toHaveCount(quadrants ? 4 : 1)
      expect(await panels.first().locator('td[data-wb-cell], td[data-wb-na]').count(), `${name} draws its matrix on the panel`).toBeGreaterThan(0)
      if (quadrants) {
        // The pick's work panel is white in operations light, #191714 in operations dark.
        const fills = await Promise.all(
          ["operations-light", "operations-dark"].map((quadrant) =>
            bench.locator(`[data-quadrant="${quadrant}"] [data-slot="app-shell-panes"]`).evaluate((el) => getComputedStyle(el).backgroundColor),
          ),
        )
        expect(fills, name).toEqual(["rgb(255, 255, 255)", "rgb(25, 23, 20)"])
      } else {
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
        expect(overflow, `${name} at 375 scrolls sideways`).toBeLessThanOrEqual(0)
      }
    }
    expect(errors).toEqual([])
  })
}

// The matrix styles its own caption, rows and cells only (workbench.css, child combinators). A
// registry Table drawn inside a cell keeps the component's own padding, lines and type: its cells
// compute exactly as a copy of the same table placed outside the matrix, in the same quadrant.
for (const query of [
  "component=table&design=operations",
  `component=table&design=operations&proposal=${PICK}`,
  "component=card&holds=tone&design=operations",
  `component=card&holds=tone&design=operations&proposal=${PICK}&surface=panel`,
  "component=table&design=presentation&surface=card",
]) {
  test(`a Table inside a matrix cell keeps the component's own cells: ${query}`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const bench = await openWorkbench(page, query)
    const table = bench.locator('td[data-wb-cell][data-state="rest"] table[data-slot="table"]').first()
    await expect(table).toBeAttached()
    const { inside, outside } = await table.evaluate((node) => {
      const props = [
        "padding-top",
        "padding-right",
        "padding-bottom",
        "padding-left",
        "min-width",
        "border-bottom-width",
        "border-bottom-style",
        "font-size",
        "line-height",
        "font-weight",
        "white-space",
        "text-align",
        "vertical-align",
      ]
      const read = (root: Element) =>
        [...root.querySelectorAll('[data-slot="table-head"], [data-slot="table-cell"]')].map((cellNode) => {
          const style = getComputedStyle(cellNode)
          return `${cellNode.textContent?.trim()}: ${props.map((prop) => `${prop} ${style.getPropertyValue(prop)}`).join(", ")}`
        })
      // The copy keeps what the table sits in (its card, or the Table's scroll region) and lands
      // in the quadrant beside the matrix, under the same tokens.
      const host = node.closest('td[data-wb-cell] [data-slot="card"]') ?? node.parentElement!
      const copy = host.cloneNode(true) as Element
      node.closest("[data-quadrant]")!.append(copy)
      const result = { inside: read(node), outside: read(copy) }
      copy.remove()
      return result
    })
    expect(inside.length).toBeGreaterThan(0)
    expect(inside).toEqual(outside)
    // And it is the component's padding, not the matrix's 8px (--space-2).
    const padding = await table.locator('[data-slot="table-cell"]').first().evaluate((el) => getComputedStyle(el).paddingLeft)
    expect(padding).not.toBe("8px")
  })
}

test("the matrix's own cells keep their look after the scoping", async ({ page }) => {
  const bench = await openWorkbench(page, "component=button&size=default")
  const own = await bench.locator(".wb-matrix").first().evaluate((table) => {
    const t = table as HTMLTableElement
    const head = t.tHead!.rows[0].cells[0]
    const body = t.tBodies[0].rows[0]
    const read = (el: Element) => {
      const style = getComputedStyle(el)
      return [style.paddingTop, style.minWidth, style.borderBottomWidth, style.fontSize, style.whiteSpace, style.textAlign].join(" ")
    }
    return { caption: getComputedStyle(t.caption!).fontWeight, head: read(head), rowHeader: read(body.cells[0]), cell: read(body.cells[1]) }
  })
  expect(own.caption).toBe("600")
  expect(own.head).toBe("8px 88px 1px 12px nowrap start")
  expect(own.rowHeader).toBe("8px 88px 1px 12px nowrap start")
  expect(own.cell).toMatch(/^8px 88px 1px /)
})

// Step 2: truth, quadrants, accessibility, targets, screenshots ------------------------------------

/** Forces the real pseudo-classes on a node through the DevTools protocol (Chromium only). */
async function forceReal(page: Page, selector: string, classes: string[]) {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send("DOM.enable")
  await cdp.send("CSS.enable")
  const { root } = await cdp.send("DOM.getDocument", { depth: 0 })
  const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector })
  expect(nodeId, selector).toBeGreaterThan(0)
  await cdp.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: classes })
  return cdp
}

for (const { name, query, variant, state, real } of [
  { name: "hover, secondary", query: "", variant: "secondary", state: "hover", real: ["hover"] },
  { name: "hover, the accent", query: "", variant: "default", state: "hover", real: ["hover"] },
  { name: "pressed, outline", query: "", variant: "outline", state: "pressed", real: ["active"] },
  { name: "focus visible, the accent", query: "", variant: "default", state: "focus-visible", real: ["focus", "focus-visible"] },
  { name: "focus visible, A's 1px offset ring", query: `&design=operations&proposal=${PICK}`, variant: "default", state: "focus-visible", real: ["focus", "focus-visible"] },
  { name: "hover, static ud-btn-secondary", query: "", variant: "secondary", state: "hover", real: ["hover"], kind: "static" as const },
]) {
  test(`a forced cell shows the real state: ${name}`, async ({ page }) => {
    const bench = await openWorkbench(page, `component=button&size=default${query}`)
    const kind = name.includes("static") ? "static" : "react"
    const target = cell(bench, kind, variant, "default", state)
    const control = target.locator("button")
    const rest = await look(cell(bench, kind, variant, "default", "rest").locator("button"))

    const forced = await look(control)
    const forcedShot = await target.screenshot({ animations: "disabled" })
    expect(forced, "the forced cell differs from rest").not.toEqual(rest)

    // The same element, unforced, then put in the real state by the browser itself.
    await control.evaluate((el) => {
      el.closest(".wb-cell")!.removeAttribute("data-ud-force-all")
      el.setAttribute("data-truth", "")
    })
    expect(await look(control), "without the attribute it is at rest").toEqual(rest)
    const cdp = await forceReal(page, "[data-truth]", real)
    expect(await look(control)).toEqual(forced)
    expect((await target.screenshot({ animations: "disabled" })).equals(forcedShot), "pixel for pixel").toBe(true)
    await cdp.detach()
  })
}

test("the engine runs again when the proposal or the tokens change", async ({ page }) => {
  const bench = await openWorkbench(page, "component=button&design=operations&size=default")
  const offset = () => cell(bench, "react", "default", "default", "focus-visible").locator("button").evaluate((el) => getComputedStyle(el).outlineOffset)
  // The static ud-btn's hover lives in the tokens sheet itself, so it shows the tokens sheet was read again.
  const hoverFill = () => cell(bench, "static", "secondary", "default", "hover").locator("button").evaluate((el) => getComputedStyle(el).backgroundColor)
  const restFill = () => cell(bench, "static", "secondary", "default", "rest").locator("button").evaluate((el) => getComputedStyle(el).backgroundColor)
  expect(await offset()).toBe("2px")
  const before = Number(await bench.getAttribute("data-forced-rules"))

  // A's focus rule (a 1px offset) lives in the overlay sheet: forced once the overlay loads.
  await page.getByTestId("proposal-select").selectOption(PICK)
  await expect(page.locator("#proposal-link")).toHaveAttribute("data-state", "ready")
  await expect.poll(offset).toBe("1px")
  expect(Number(await bench.getAttribute("data-forced-rules"))).toBeGreaterThan(before)

  // A release snapshot replaces the tokens sheet; its rules are forced again.
  await page.getByTestId("proposal-select").selectOption("")
  const release = await page.evaluate(() => (window as unknown as { UD_VERSIONS?: string[] }).UD_VERSIONS?.[0])
  expect(release).toBeTruthy()
  await page.getByTestId("tokens-select").selectOption(release!)
  await expect.poll(() => page.evaluate(() => (document.getElementById("tokens-link") as HTMLLinkElement).sheet?.href ?? "")).toContain(`/history/${release}/`)
  await expect.poll(async () => (await hoverFill()) !== (await restFill())).toBe(true)
  await expect.poll(offset).toBe("2px")
})

for (const proposal of ["", PICK]) {
  test(`each quadrant draws as its own root would${proposal ? `, with ${proposal}` : ""}`, async ({ page }) => {
    const extra = proposal ? `&proposal=${proposal}` : ""
    const read = (scope: Locator) =>
      scope.locator('td[data-wb-cell][data-size="default"]:not([data-wb-na]) button').evaluateAll((els) =>
        els.map((el) => {
          const td = el.closest("td")!
          const style = getComputedStyle(el)
          const html = el as HTMLElement
          return [
            `${td.dataset.wbKind} ${td.dataset.variant} ${td.dataset.state}`,
            [style.backgroundColor, style.color, style.borderTopColor, style.borderRadius, style.outlineColor, style.outlineOffset, style.boxShadow, style.opacity, style.fontFamily, `${html.offsetWidth}x${html.offsetHeight}`].join(" | "),
          ]
        }),
      )
    const bench = await openWorkbench(page, `component=button&quadrants=1&size=default${extra}`)
    const quadrants = Object.fromEntries(
      await Promise.all(QUADRANTS.map(async (quadrant) => [quadrant, await read(bench.locator(`[data-quadrant="${quadrant}"]`))] as const)),
    )
    for (const quadrant of QUADRANTS) {
      const root = await openWorkbench(page, `component=button&size=default&${ROOT_OF[quadrant]}${extra}`)
      const expected = await read(root.locator('[data-quadrant="root"]'))
      expect(expected.length).toBe(6 * 6 + 4 * 5)
      expect(quadrants[quadrant], quadrant).toEqual(expected)
    }
  })

  test(`axe finds nothing in any quadrant but the known defects${proposal ? `, with ${proposal}` : ""}`, async ({ page }) => {
    await openWorkbench(page, `component=button&quadrants=1${proposal ? `&proposal=${proposal}` : ""}`)
    // Wait for the forced states' transitions (not the pending spinners, which never end), so axe
    // reads the colours each cell settles on.
    await page.evaluate(() =>
      Promise.all(
        document
          .getAnimations()
          .filter((animation) => animation instanceof CSSTransition)
          .map((animation) => animation.finished.catch(() => undefined)),
      ),
    )
    const found: string[] = []
    for (const quadrant of QUADRANTS) {
      const result = await new AxeBuilder({ page }).include(`[data-quadrant="${quadrant}"]`).analyze()
      for (const violation of result.violations) {
        for (const node of violation.nodes) {
          const where = await page.locator(String(node.target[0])).first().evaluate((el) => {
            const td = el.closest<HTMLElement>("td[data-wb-cell]")
            return td ? `${td.dataset.wbKind} ${td.dataset.variant} ${td.dataset.size} ${td.dataset.state}` : el.outerHTML.slice(0, 120)
          })
          found.push(`${quadrant} ${violation.id} ${where}`)
        }
      }
    }
    expect(found.sort()).toEqual(KNOWN_AXE_DEFECTS)
    const chrome = await new AxeBuilder({ page }).include('[data-testid="workbench"]').exclude("[data-quadrant]").analyze()
    expect(chrome.violations, "the workbench's own chrome").toEqual([])
  })
}

test("every cell is named, and a pending cell keeps its name", async ({ page }) => {
  const bench = await openWorkbench(page, "component=button")
  const controls = bench.locator("td[data-wb-cell]:not([data-wb-na]) button")
  await expect(controls).toHaveCount(108 + 20)
  for (const control of await controls.all()) await expect(control).toHaveAccessibleName("Save")
  await expect(cell(bench, "react", "default", "icon", "pending").locator("button")).toHaveAttribute("aria-busy", "true")
})

for (const query of [
  "component=button",
  `component=button&design=operations&proposal=${PICK}`,
  `component=button&design=operations&proposal=${PICK}&surface=card&density=compact`,
  `component=button&design=operations&proposal=${PICK}&surface=panel`,
]) {
  test(`at 375px every control is at least 44px both ways: ${query}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    const bench = await openWorkbench(page, `${query}&viewport=mobile`)
    const small = await bench.locator("td[data-wb-cell]:not([data-wb-na]) button, .wb-rail-item, .wb-segment button").evaluateAll((els) =>
      els
        .map((el) => {
          const html = el as HTMLElement
          const td = html.closest("td")
          const name = td ? `${td.dataset.wbKind} ${td.dataset.variant} ${td.dataset.size} ${td.dataset.state}` : html.textContent
          return { name, width: html.offsetWidth, height: html.offsetHeight }
        })
        .filter((box) => box.width < 44 || box.height < 44),
    )
    expect(small).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "no sideways scroll").toBe(true)
  })
}

for (const proposal of ["", PICK]) {
  test(`the Button matrix matches its baseline${proposal ? `, with ${proposal}` : ""}`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    // embed=1 draws the preview alone: no toolbar above it whose height (the release list arrives
    // late) could move the matrix by a fraction of a pixel between runs.
    const bench = await openWorkbench(page, `embed=1&component=button&quadrants=1&viewport=desktop${proposal ? `&proposal=${proposal}` : ""}`)
    await expect(bench.locator(".wb-quadrants")).toHaveScreenshot(`button-matrix${proposal ? `-${proposal}` : ""}.png`, {
      animations: "disabled",
      // Exact: one token step (#f4f1ea to #f4e9ea) is under Playwright's default colour threshold.
      threshold: 0,
      maxDiffPixels: 0,
    })
  })
}

// Wave 0, slices 2 and 3 (docs/research/2026-12-components/wave-0-plan.md 2.3 and 2.4) -----------

/** A role's value as a quadrant computes it: a probe painted with it, read and removed. */
const roleIn = (quadrant: Locator, role: string) =>
  quadrant.locator("td[data-wb-cell]").first().evaluate((td, role) => {
    const probe = document.createElement("span")
    probe.style.backgroundColor = `var(${role})`
    td.appendChild(probe)
    const value = getComputedStyle(probe).backgroundColor
    probe.remove()
    return value
  }, role)

// W0-27, W0-28: three steps on the solid buttons, none faded. Hover and pressed read their own
// roles, React and ud-btn-primary alike, in every quadrant.
test("the accent and destructive buttons press to their own roles, never by fading", async ({ page }) => {
  const bench = await openWorkbench(page, "component=button&quadrants=1&size=default")
  await page.evaluate(() =>
    Promise.all(document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.finished.catch(() => undefined))),
  )
  for (const quadrant of QUADRANTS) {
    const scope = bench.locator(`[data-quadrant="${quadrant}"]`)
    const look = (kind: "react" | "static", variant: string, state: string) =>
      scope
        .locator(`td[data-wb-cell][data-wb-kind="${kind}"][data-variant="${variant}"][data-size="default"][data-state="${state}"] button`)
        .evaluate((el) => ({ fill: getComputedStyle(el).backgroundColor, opacity: getComputedStyle(el).opacity }))
    for (const kind of ["react", "static"] as const) {
      expect(await look(kind, "default", "hover"), `${quadrant} ${kind} hover`).toEqual({ fill: await roleIn(scope, "--primary-hover"), opacity: "1" })
      expect(await look(kind, "default", "pressed"), `${quadrant} ${kind} pressed`).toEqual({ fill: await roleIn(scope, "--primary-pressed"), opacity: "1" })
    }
    expect(await look("react", "destructive", "pressed"), `${quadrant} destructive pressed`).toEqual({ fill: await roleIn(scope, "--destructive-pressed"), opacity: "1" })
  }
})

// W0-23: ghost and link have no surface at rest, so disabled draws none; ud-btn-ghost the same.
test("a disabled ghost or link button draws no box, React and static", async ({ page }) => {
  const bench = await openWorkbench(page, "component=button&quadrants=1")
  const fills = await bench
    .locator('td[data-wb-cell][data-state="disabled"]:is([data-variant="ghost"], [data-variant="link"]):not([data-wb-na]) button')
    .evaluateAll((els) => els.map((el) => getComputedStyle(el).backgroundColor))
  // ghost and link, React at three sizes and ud-btn-ghost at one, in four quadrants.
  expect(fills.length).toBe(4 * (2 * 3 + 1))
  for (const fill of fills) expect(fill).toBe("rgba(0, 0, 0, 0)")
})

// W0-24, D-33: the link takes its height from its size, so a compact link is as tall as every other
// compact button on a desk (36px), and 44px on a phone (the touch target test above).
test("a compact link is as tall as the other compact buttons at 1280", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const bench = await openWorkbench(page, "component=button&quadrants=1&viewport=desktop")
  for (const quadrant of QUADRANTS) {
    const heights = await bench
      .locator(`[data-quadrant="${quadrant}"] td[data-wb-cell][data-wb-kind="react"][data-size="compact"][data-state="rest"] button`)
      .evaluateAll((els) => els.map((el) => [el.closest("td")!.dataset.variant, (el as HTMLElement).offsetHeight] as const))
    expect(heights.length, quadrant).toBe(6)
    for (const [variant, height] of heights) expect(height, `${quadrant} ${variant}`).toBe(36)
  }
})
