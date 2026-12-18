import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Locator, type Page } from "@playwright/test"

// The component workbench (ECH-527, docs/research/2026-12-components/workbench.md steps 0 to 2):
// showcase/src/workbench/. The cells carry their axes as data attributes (data-variant, data-size,
// data-state, data-wb-kind), so these tests read the grid without importing the spec.

// Wave 1 (W1-08): proposal A. Quiet Canvas is the operations base, so the checks and baselines that
// ran with it as an overlay run on the base. No proposal is live (proposals/README.md).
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
  await page.getByTestId("wb-density-compact").click()
  await page.getByTestId("wb-measure-on").click()
  await page.getByTestId("wb-size-compact").click()
  await page.getByTestId("wb-quadrants-all").click()
  await expect.poll(() => page.evaluate(() => location.search)).toMatch(
    /&component=button&quadrants=1&surface=card&density=compact&measure=1&size=compact$/,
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
  await expect(reopened.locator('[data-wb-specimen][data-density="compact"]')).toHaveCount(4)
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
  // Wave 4 (W4-07, D-105): "icon and label" draws a bare icon, sized by the button; "wrap" a label
  // on two lines.
  const sizes = ["default", "compact", "icon", "icon and label", "wrap"]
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
  // The static twin: ud-btn has the six variants in every state, pending through aria-busy (D-73),
  // and one padding, plain, with a bare icon and with ud-btn-wrap; the compact and icon blocks each
  // say why they have no static row.
  await expect(bench.locator('td[data-wb-cell][data-wb-kind="static"]:not([data-wb-na])')).toHaveCount(3 * 6 * 6)
  const gaps = bench.locator('[data-wb-kind="static"][data-wb-na]')
  await expect(gaps).toHaveCount(2)
  for (const text of await gaps.allInnerTexts()) expect(text).toMatch(/^n\/a .{20,}/)
  await expect(bench.getByRole("heading", { name: "Specimen" })).toBeVisible()
})

test("density, measure and the card surface reach the matrix", async ({ page }) => {
  // Operations on a mouse: 32px controls, compact included (D-69: compact moves rows, never a control;
  // the floor's 40 is gone, Δ-142); presentation has no density.
  const height = (bench: Locator) => cell(bench, "react", "default", "default", "rest").locator("button").evaluate((el) => (el as HTMLElement).offsetHeight)
  let bench = await openWorkbench(page, "component=button&design=operations&size=default&measure=1")
  expect(await height(bench)).toBe(32)
  await expect(cell(bench, "react", "default", "default", "rest").locator("[data-wb-measure]")).toHaveText(/× 32$/)
  await page.getByTestId("wb-density-compact").click()
  await expect(bench.locator('[data-wb-specimen][data-density="compact"]')).toHaveCount(1)
  expect(await height(bench)).toBe(32)
  await expect(cell(bench, "react", "default", "default", "rest").locator("[data-wb-measure]")).toHaveText(/× 32$/)
  await expect(page.getByTestId("density-inert")).toHaveCount(0)

  // The card surface is the registry Card, white on the stone canvas. Operations has one secondary
  // fill, #e9e3d6, on the canvas and in a card alike. (Its border goes when Card reads --card-border,
  // W1-16; that slice asserts it.)
  const fill = () => cell(bench, "react", "secondary", "default", "rest").locator("button").evaluate((el) => getComputedStyle(el).backgroundColor)
  expect(await fill()).toBe("rgb(233, 227, 214)")
  await page.getByTestId("wb-surface-card").click()
  const card = bench.locator('[data-slot="card"][data-surface="card"]')
  await expect(card).toHaveCount(1)
  expect(await card.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(255, 255, 255)")
  await expect.poll(fill).toBe("rgb(233, 227, 214)")

  bench = await openWorkbench(page, "component=button&density=compact")
  await expect(page.getByTestId("density-inert")).toBeVisible()
})

// Wave 1, W1-06 (D-69, D-70): the pointer and density conditions of tokens/conditions.tokens.json
// reach the components. Measured, not computed: wave 1 plan 3.2 and 2.10.
const buttonHeight = (bench: Locator) => cell(bench, "react", "default", "default", "rest").locator("button").evaluate((el) => (el as HTMLElement).offsetHeight)
const tableHeights = (bench: Locator, example: string) =>
  bench.getByRole("region", { name: `Orders, ${example}, rest`, exact: true }).first().evaluate((region) => {
    // :scope: the matrix around the region is a table too.
    const head = region.querySelector(":scope thead th") as HTMLElement
    const rows = Array.from(region.querySelectorAll(":scope tbody tr")) as HTMLElement[]
    const cellPadding = getComputedStyle(region.querySelector(":scope tbody td")!).paddingTop
    return { head: head.offsetHeight, rows: rows.map((row) => row.offsetHeight), cellPadding }
  })

test("on a mouse from md: controls 32; rows 44, compact 36; headers 36; an old floor address is the default", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  expect(await page.evaluate(() => matchMedia("(pointer: fine)").matches)).toBe(true)
  let bench = await openWorkbench(page, "component=button&design=operations&size=default")
  expect(await buttonHeight(bench)).toBe(32)
  // The floor density is gone (Kaleb, 2026-12-12: "Yep remove floor"; Δ-142): density=floor in an
  // address reads as the default, so the button keeps 32 and the specimen carries no density.
  bench = await openWorkbench(page, "component=button&design=operations&size=default&density=floor")
  expect(await buttonHeight(bench)).toBe(32)
  await expect(bench.locator("[data-wb-specimen][data-density]")).toHaveCount(0)
  bench = await openWorkbench(page, "component=button&design=presentation&size=default")
  expect(await buttonHeight(bench), "presentation keeps 44 on a mouse").toBe(44)

  bench = await openWorkbench(page, "component=table&design=operations")
  expect(await tableHeights(bench, "no density of its own")).toEqual({ head: 36, rows: [44, 44, 44], cellPadding: "6px" })
  expect(await tableHeights(bench, "default")).toEqual({ head: 36, rows: [44, 44, 44], cellPadding: "6px" })
  expect(await tableHeights(bench, "compact")).toEqual({ head: 36, rows: [36, 36, 36], cellPadding: "2px" })
  // A value the tokens do not name selects nothing: comfortable is gone (wave 1 plan 3.2), and so is
  // its example (W1-18); so is the floor (Δ-142). Set on a table, either leaves the default rows.
  for (const value of ["comfortable", "floor"]) {
    await bench
      .getByRole("region", { name: "Orders, no density of its own, rest", exact: true })
      .first()
      .evaluate((region, density) => region.setAttribute("data-density", density), value)
    expect(await tableHeights(bench, "no density of its own"), value).toEqual({ head: 36, rows: [44, 44, 44], cellPadding: "6px" })
  }
  // Density set on the whole specimen, as on <html>, reaches a table with none of its own.
  bench = await openWorkbench(page, "component=table&design=operations&density=compact")
  expect((await tableHeights(bench, "no density of its own")).rows).toEqual([36, 36, 36])
  // "default" inside a compact region writes the profile's own values back.
  expect((await tableHeights(bench, "default")).rows).toEqual([44, 44, 44])
})

test("below 768px a mouse keeps 44: controls, rows and the compact density", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  let bench = await openWorkbench(page, "component=button&design=operations&size=default&viewport=mobile")
  expect(await buttonHeight(bench)).toBe(44)
  bench = await openWorkbench(page, "component=button&design=operations&size=default&viewport=mobile&density=compact")
  expect(await buttonHeight(bench), "compact moves rows, never a control (ban 20)").toBe(44)
  bench = await openWorkbench(page, "component=table&design=operations&viewport=mobile")
  expect(await tableHeights(bench, "compact")).toEqual({ head: 44, rows: [44, 44, 44], cellPadding: "0px" })
})

test.describe("on touch", () => {
  test.use({ hasTouch: true })

  test("touch keeps 44 at every width, compact included", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches), "touch emulation reports a coarse pointer").toBe(true)
    let bench = await openWorkbench(page, "component=button&design=operations&size=default")
    expect(await buttonHeight(bench)).toBe(44)
    bench = await openWorkbench(page, "component=button&design=operations&size=default&density=compact")
    expect(await buttonHeight(bench)).toBe(44)
    bench = await openWorkbench(page, "component=table&design=operations")
    expect(await tableHeights(bench, "compact")).toEqual({ head: 44, rows: [44, 44, 44], cellPadding: "0px" })
  })
})

// The work panel surface and the matrix's own cells ------------------------------------------------

test("the Surface control offers the work panel, and the address holds it", async ({ page, context }) => {
  const bench = await openWorkbench(page, "component=button&design=operations")
  const option = page.getByTestId("wb-surface-panel")
  await expect(option).toHaveText("Work panel")
  await expect(option).toHaveAttribute("aria-pressed", "false")
  await option.click()
  await expect(option).toHaveAttribute("aria-pressed", "true")
  await expect.poll(() => page.evaluate(() => location.search)).toMatch(/&surface=panel$/)
  await expect(bench.locator('[data-slot="app-shell-panes"][data-surface="panel"] td[data-wb-cell]').first()).toBeAttached()
  // A ghost button's hover on the white panel: AppShell scopes the panel ladder in its panes (W1-10),
  // so it is --panel-hover #f4f1ea, not the canvas ladder's #efe9dd.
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
    // One walk through every page: wave 2 added nine overlay pages, and at 1280 with the four
    // quadrants a loaded machine passed 300s (wave 2 slice 3).
    test.setTimeout(600_000)
    const errors: string[] = []
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text())
    })
    page.on("pageerror", (error) => errors.push(error.message))
    await page.setViewportSize({ width, height: 900 })
    const quadrants = width === 1280
    const bench = await openWorkbench(page, `component=button&surface=panel${quadrants ? "&quadrants=1&viewport=desktop" : "&design=operations&viewport=mobile"}`)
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
        // The work panel is white in operations light, #191714 in operations dark (D-69).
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
  "component=card&holds=tone&design=operations",
  "component=card&holds=tone&design=operations&surface=panel",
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

/**
 * How many pixels differ between two PNG shots of the same size, read in the page's canvas. A pixel
 * counts when a channel moves by more than SHADE: a shade of anti-aliasing is not another state, and a
 * wrong ring (its colour, its width, its offset) moves its pixels by far more.
 */
const SHADE = 8
const differingPixels = (page: Page, a: Buffer, b: Buffer) =>
  page.evaluate(async ([a, b, shade]) => {
    const load = (src: string) => new Promise<HTMLImageElement>((done) => { const img = new Image(); img.onload = () => done(img); img.src = src })
    const read = (img: HTMLImageElement) => {
      const canvas = document.createElement("canvas")
      canvas.width = img.width
      canvas.height = img.height
      const context = canvas.getContext("2d")!
      context.drawImage(img, 0, 0)
      return context.getImageData(0, 0, img.width, img.height).data
    }
    const [first, second] = await Promise.all([load(a as string), load(b as string)])
    if (first.width !== second.width || first.height !== second.height) return Number.POSITIVE_INFINITY
    const [x, y] = [read(first), read(second)]
    const moved = (i: number) => Math.abs(x[i] - y[i]) > (shade as number)
    let count = 0
    for (let i = 0; i < x.length; i += 4) if (moved(i) || moved(i + 1) || moved(i + 2)) count += 1
    return count
  }, [`data:image/png;base64,${a.toString("base64")}`, `data:image/png;base64,${b.toString("base64")}`, SHADE] as const)

for (const { name, query, variant, state, real } of [
  { name: "hover, secondary", query: "", variant: "secondary", state: "hover", real: ["hover"] },
  { name: "hover, the accent", query: "", variant: "default", state: "hover", real: ["hover"] },
  { name: "pressed, outline", query: "", variant: "outline", state: "pressed", real: ["active"] },
  { name: "focus visible, the accent", query: "", variant: "default", state: "focus-visible", real: ["focus", "focus-visible"] },
  { name: "focus visible, operations' 1px offset ring", query: "&design=operations", variant: "default", state: "focus-visible", real: ["focus", "focus-visible"] },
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
    // Pixel for pixel, but for a focus ring's anti-aliased corner: a label at the body size (W0-11)
    // can make the button a fractional width (68.95px in presentation), and Chromium rasterises the
    // ring of a really focused element at that edge a shade differently (measured: 11 pixels). With
    // Geist as the body face (W4-08, Δ-194) the accent's button is 68.95px wide and the shades reach 48
    // pixels at the ring's corners and edges, none more than 5 of 255 apart: SHADE leaves them out.
    expect(await differingPixels(page, await target.screenshot({ animations: "disabled" }), forcedShot), "pixel for pixel, but the ring's edge").toBeLessThanOrEqual(16)
    await cdp.detach()
  })
}

// No proposal is live since wave 1 (W1-08), so this checks the tokens half; the overlay half comes
// back with the next live proposal.
test("the engine runs again when the tokens change", async ({ page }) => {
  const bench = await openWorkbench(page, "component=button&design=operations&size=default")
  const offset = () => cell(bench, "react", "default", "default", "focus-visible").locator("button").evaluate((el) => getComputedStyle(el).outlineOffset)
  // The static ud-btn's hover lives in the tokens sheet itself, so it shows the tokens sheet was read again.
  const hoverFill = () => cell(bench, "static", "secondary", "default", "hover").locator("button").evaluate((el) => getComputedStyle(el).backgroundColor)
  const restFill = () => cell(bench, "static", "secondary", "default", "rest").locator("button").evaluate((el) => getComputedStyle(el).backgroundColor)
  // Operations' 1px focus offset (D-69), forced from the worktree's tokens.
  expect(await offset()).toBe("1px")

  // A release snapshot replaces the tokens sheet; its rules are forced again. A named snapshot, so the
  // expectation does not move with the next release: v3.9.0's sheet has no --focus-ring-offset, so the
  // button falls back to its own 2px. The test took the newest release before, and since v5.0.0
  // (8d6ce3c) that one sets operations' 1px, the worktree's: the offset no longer changed.
  const release = "v3.9.0"
  await expect.poll(() => page.evaluate(() => (window as unknown as { UD_VERSIONS?: string[] }).UD_VERSIONS ?? [])).toContain(release)
  await page.getByTestId("tokens-select").selectOption(release)
  await expect.poll(() => page.evaluate(() => (document.getElementById("tokens-link") as HTMLLinkElement).sheet?.href ?? "")).toContain(`/history/${release}/`)
  await expect.poll(async () => (await hoverFill()) !== (await restFill())).toBe(true)
  await expect.poll(offset).toBe("2px")
})

test("each quadrant draws as its own root would", async ({ page }) => {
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
  const bench = await openWorkbench(page, `component=button&quadrants=1&size=default`)
  const quadrants = Object.fromEntries(
    await Promise.all(QUADRANTS.map(async (quadrant) => [quadrant, await read(bench.locator(`[data-quadrant="${quadrant}"]`))] as const)),
  )
  for (const quadrant of QUADRANTS) {
    const root = await openWorkbench(page, `component=button&size=default&${ROOT_OF[quadrant]}`)
    const expected = await read(root.locator('[data-quadrant="root"]'))
    expect(expected.length).toBe(6 * 6 + 6 * 6)
    expect(quadrants[quadrant], quadrant).toEqual(expected)
  }
})

test("axe finds nothing in any quadrant but the known defects", async ({ page }) => {
  await openWorkbench(page, "component=button&quadrants=1")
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

test("every cell is named, and a pending cell keeps its name", async ({ page }) => {
  const bench = await openWorkbench(page, "component=button")
  const controls = bench.locator("td[data-wb-cell]:not([data-wb-na]) button")
  // Five blocks of React cells, three of static ones (W4-07 added "icon and label" and "wrap").
  await expect(controls).toHaveCount(5 * 36 + 3 * 36)
  for (const control of await controls.all()) await expect(control).toHaveAccessibleName(/^(Save|Marquer comme payé)$/)
  await expect(cell(bench, "react", "default", "icon", "pending").locator("button")).toHaveAttribute("aria-busy", "true")
})

for (const query of [
  "component=button",
  "component=button&design=operations",
  "component=button&design=operations&surface=card&density=compact",
  "component=button&design=operations&surface=panel",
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

// Skeptic FIX-NOW 7 (Δ-218): a static row's class list wraps in its header cell and never runs over the
// specimens beside it, on the pages whose lists are longest.
for (const component of ["button", "peek", "record-layout", "timeline"]) {
  test(`a static row's class list stays inside its header cell: ${component}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    const bench = await openWorkbench(page, `component=${component}`)
    const kinds = bench.locator("tbody th .wb-row-kind")
    expect(await kinds.count()).toBeGreaterThan(0)
    const over = await kinds.evaluateAll((els) =>
      els
        .map((el) => {
          const th = el.closest("th")!.getBoundingClientRect()
          const kind = el.getBoundingClientRect()
          return { text: el.textContent, over: Math.round(Math.max(kind.right - th.right, el.scrollWidth - el.clientWidth)) }
        })
        .filter((row) => row.over > 0),
    )
    expect(over).toEqual([])
  })
}

test("the Button matrix matches its baseline", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  // embed=1 draws the preview alone: no toolbar above it whose height (the release list arrives
  // late) could move the matrix by a fraction of a pixel between runs.
  const bench = await openWorkbench(page, "embed=1&component=button&quadrants=1&viewport=desktop")
  await expect(bench.locator(".wb-quadrants")).toHaveScreenshot("button-matrix.png", {
    animations: "disabled",
    // Exact: one token step (#f4f1ea to #f4e9ea) is under Playwright's default colour threshold.
    threshold: 0,
    maxDiffPixels: 0,
  })
})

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
  // ghost and link, React at five sizes and ud-btn-ghost and ud-btn-link at three, in four quadrants.
  expect(fills.length).toBe(4 * (2 * 5 + 2 * 3))
  for (const fill of fills) expect(fill).toBe("rgba(0, 0, 0, 0)")
})

// W0-24, D-69: the link takes its height from its size, and every size is --control-height, so a
// compact link is as tall as every other button on a desk (32 in operations on a mouse; 44 in
// presentation, where compact now narrows the padding only), and 44px on a phone.
test("a compact link is as tall as the other compact buttons at 1280", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const bench = await openWorkbench(page, "component=button&quadrants=1&viewport=desktop")
  for (const quadrant of QUADRANTS) {
    const heights = await bench
      .locator(`[data-quadrant="${quadrant}"] td[data-wb-cell][data-wb-kind="react"][data-size="compact"][data-state="rest"] button`)
      .evaluateAll((els) => els.map((el) => [el.closest("td")!.dataset.variant, (el as HTMLElement).offsetHeight] as const))
    expect(heights.length, quadrant).toBe(6)
    for (const [variant, height] of heights) expect(height, `${quadrant} ${variant}`).toBe(quadrant.startsWith("operations") ? 32 : 44)
  }
})

// W1-21 (D-69): one height. Compact narrows the padding only, the icon size is a square, and the
// label is the body size at weight 500 (W0-11), React and ud-btn alike.
test("every Button size is one height; compact is narrower; the icon is a square", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const bench = await openWorkbench(page, "component=button&quadrants=1&viewport=desktop")
  for (const quadrant of QUADRANTS) {
    const scope = bench.locator(`[data-quadrant="${quadrant}"]`)
    const box = (kind: "react" | "static", size: string) =>
      scope
        .locator(`td[data-wb-cell][data-wb-kind="${kind}"][data-variant="secondary"][data-size="${size}"][data-state="rest"] button`)
        .evaluate((el) => {
          const style = getComputedStyle(el)
          return { height: (el as HTMLElement).offsetHeight, width: (el as HTMLElement).offsetWidth, padding: style.paddingLeft, size: style.fontSize, weight: style.fontWeight, leading: style.lineHeight }
        })
    const expected = quadrant.startsWith("operations") ? 32 : 44
    const [standard, compact, icon, twin] = [await box("react", "default"), await box("react", "compact"), await box("react", "icon"), await box("static", "default")]
    expect([standard.height, compact.height, icon.height, icon.width, twin.height], quadrant).toEqual([expected, expected, expected, expected, expected])
    expect(compact.width, `${quadrant}: compact narrows the padding`).toBeLessThan(standard.width)
    // ud-btn keeps a 1px transparent border on every variant, so it is 2px wider than a borderless Button.
    expect({ ...twin, width: twin.width - 2 }, `${quadrant}: ud-btn is Button`).toEqual(standard)
    expect(standard.size, quadrant).toBe(quadrant.startsWith("operations") ? "14px" : "16px")
    expect(standard.weight, quadrant).toBe("500")
  }
})

// W1-21: the secondary steps and the destructive hover read their own roles, React and ud-btn alike.
test("secondary and destructive step to their own roles, React and static", async ({ page }) => {
  const bench = await openWorkbench(page, "component=button&quadrants=1&size=default")
  await page.evaluate(() =>
    Promise.all(document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.finished.catch(() => undefined))),
  )
  for (const quadrant of QUADRANTS) {
    const scope = bench.locator(`[data-quadrant="${quadrant}"]`)
    const fill = (kind: "react" | "static", variant: string, state: string) =>
      scope
        .locator(`td[data-wb-cell][data-wb-kind="${kind}"][data-variant="${variant}"][data-size="default"][data-state="${state}"] button`)
        .evaluate((el) => ({ fill: getComputedStyle(el).backgroundColor, opacity: getComputedStyle(el).opacity }))
    for (const kind of ["react", "static"] as const) {
      expect(await fill(kind, "secondary", "hover"), `${quadrant} ${kind} secondary hover`).toEqual({ fill: await roleIn(scope, "--secondary-hover"), opacity: "1" })
      expect(await fill(kind, "secondary", "pressed"), `${quadrant} ${kind} secondary pressed`).toEqual({ fill: await roleIn(scope, "--secondary-pressed"), opacity: "1" })
      expect(await fill(kind, "destructive", "hover"), `${quadrant} ${kind} destructive hover`).toEqual({ fill: await roleIn(scope, "--destructive-hover"), opacity: "1" })
      expect(await fill(kind, "destructive", "pressed"), `${quadrant} ${kind} destructive pressed`).toEqual({ fill: await roleIn(scope, "--destructive-pressed"), opacity: "1" })
    }
  }
})

// D-73: a pending button keeps focus and its place in the tab order; a click, Enter or Space on it
// goes nowhere; its label is transparent and its spinner shows; its width does not move.
test("a pending button keeps focus and ignores Enter, Space and clicks", async ({ page }) => {
  const bench = await openWorkbench(page, "component=button&size=default")
  await page.evaluate(() => {
    ;(window as unknown as { clicks: string[] }).clicks = []
    document.addEventListener("click", (event) => {
      const td = (event.target as HTMLElement).closest("td")
      ;(window as unknown as { clicks: string[] }).clicks.push(`${td?.dataset.wbKind} ${td?.dataset.variant} ${td?.dataset.state}`)
    })
  })
  const clicks = () => page.evaluate(() => (window as unknown as { clicks: string[] }).clicks.splice(0))
  for (const variant of ["default", "secondary", "destructive"]) {
    const pending = cell(bench, "react", variant, "default", "pending").locator("button")
    const rest = cell(bench, "react", variant, "default", "rest").locator("button")
    await expect(pending).toHaveAttribute("aria-busy", "true")
    await expect(pending).toHaveAttribute("aria-disabled", "true")
    // Not disabled: Playwright reads aria-disabled as disabled, so the property itself is read.
    expect(await pending.evaluate((el) => (el as HTMLButtonElement).disabled), `${variant}: not disabled`).toBe(false)
    expect(await pending.evaluate((el) => (el as HTMLElement).offsetWidth), `${variant}: the width holds`).toBe(await rest.evaluate((el) => (el as HTMLElement).offsetWidth))
    await expect(pending.locator('[data-slot="button-spinner"]')).toBeVisible()
    await pending.focus()
    await page.keyboard.press("Enter")
    await page.keyboard.press(" ")
    await pending.click({ force: true })
    await expect(pending, `${variant}: focus stays`).toBeFocused()
    expect(await clicks(), `${variant}: nothing reaches the page`).toEqual([])
    // The same button at rest takes the click, so the listener hears a real one.
    await rest.click()
    expect(await clicks()).toEqual([`react ${variant} rest`])
  }
  // The static twin: aria-busy and aria-disabled, focusable, its ring after --motion-delay-indicator.
  const twin = cell(bench, "static", "default", "default", "pending").locator("button")
  await expect(twin).toHaveAttribute("aria-busy", "true")
  await twin.focus()
  await expect(twin).toBeFocused()
  expect(await twin.evaluate((el) => getComputedStyle(el, "::after").content)).toBe('""')
  expect(await twin.evaluate((el) => getComputedStyle(el).webkitTextFillColor)).toBe("rgba(0, 0, 0, 0)")
})
