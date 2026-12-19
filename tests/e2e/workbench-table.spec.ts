import { expect, test, type Locator, type Page } from "@playwright/test"

// Wave 1, slice 3 (ECH-527, docs/research/2026-12-components/wave-1-plan.md sections 3.4 and 3.8):
// the Table and ud-table as they ship in v4.0.0. Rows at --row-height with --cell-padding-y, the
// 36px column header with --header-divider, a --row-divider line under every body row but the
// table's last (D-70: "tables light"), a group heading row, the scroll region's focus ring, a sticky
// header and sortable headers. Each check reads the table workbench page, React and static.

const QUADRANTS = ["presentation-light", "presentation-dark", "operations-light", "operations-dark"] as const

/** Opens a workbench page and waits for the forced-state engine and the fonts. */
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

const cellOf = (scope: Page | Locator, kind: "react" | "static", example: string, state = "rest") =>
  scope.locator(`td[data-wb-cell][data-wb-kind="${kind}"][data-example="${example}"][data-state="${state}"]`)

/** The role a quadrant resolves, read off a probe placed in it. */
const role = (scope: Locator, name: string) =>
  scope.evaluate((node, prop) => {
    const probe = document.createElement("i")
    probe.style.color = `var(${prop})`
    node.append(probe)
    const colour = getComputedStyle(probe).color
    probe.remove()
    return colour
  }, name)

/** Each body row's line: width and colour of its first cell's bottom border, by row. */
const lines = (table: Locator) =>
  table.evaluate((t) =>
    Array.from((t as HTMLTableElement).tBodies).flatMap((body) =>
      Array.from(body.rows).map((row) => {
        const cells = Array.from(row.cells).map((c) => getComputedStyle(c))
        return {
          width: cells[0].borderBottomWidth,
          colour: cells[0].borderBottomColor,
          same: cells.every((c) => c.borderBottomWidth === cells[0].borderBottomWidth),
          rowWidth: getComputedStyle(row).borderBottomWidth,
        }
      }),
    ),
  )

for (const kind of ["react", "static"] as const) {
  test(`a line under every body row but the last, in --row-divider, on the cells: ${kind}`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const bench = await openWorkbench(page, "component=table&quadrants=1&viewport=desktop")
    for (const quadrant of QUADRANTS) {
      const scope = bench.locator(`[data-quadrant="${quadrant}"]`)
      const divider = await role(scope, "--row-divider")
      for (const example of ["Default", "Grouped", "In a card"]) {
        const found = await lines(cellOf(scope, kind, example).locator("table").first())
        const where = `${quadrant} ${example}`
        expect(found.length, where).toBeGreaterThan(2)
        found.forEach((line, index) => {
          const last = index === found.length - 1
          expect(line.width, `${where} row ${index + 1}`).toBe(last ? "0px" : "1px")
          if (!last) expect(line.colour, `${where} row ${index + 1}`).toBe(divider)
          expect(line.same, `${where} row ${index + 1}: every cell draws it`).toBe(true)
          // The row draws nothing: the cells carry the line, so it shows with collapsed borders too.
          expect(line.rowWidth, `${where} row ${index + 1}`).toBe("0px")
        })
      }
      // The column header: one line in --header-divider, drawn inside its cells.
      const header = await role(scope, "--header-divider")
      const heads = await cellOf(scope, kind, "Default")
        .locator("thead th")
        .evaluateAll((ths) => ths.map((th) => getComputedStyle(th).boxShadow))
      for (const shadow of heads) expect(shadow, quadrant).toMatch(new RegExp(`${header.replace(/[()]/g, "\\$&")} 0px -1px 0px 0px inset$`))
    }
  })
}

// D-69 (proposed): 44px rows and 36px compact on a mouse from md, a 36px column header; cell padding
// follows the row (wave 1 plan 2.10): 6px, then 2px compact. React and static alike.
test("rows 44 and 36 compact, header 36, cell padding 6 and 2, React and static", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const bench = await openWorkbench(page, "component=table&design=operations&theme=light")
  const measure = (kind: "react" | "static", example: string) =>
    cellOf(bench, kind, example)
      .locator("table")
      .first()
      .evaluate((t) => {
        const table = t as HTMLTableElement
        const body = table.tBodies[0].rows[0]
        return {
          head: table.tHead!.rows[0].cells[0].getBoundingClientRect().height,
          row: body.getBoundingClientRect().height,
          padding: getComputedStyle(body.cells[0]).paddingTop,
          inline: getComputedStyle(body.cells[0]).paddingLeft,
        }
      })
  for (const kind of ["react", "static"] as const) {
    expect(await measure(kind, "Default"), kind).toEqual({ head: 36, row: 44, padding: "6px", inline: "12px" })
    expect(await measure(kind, "Compact"), kind).toEqual({ head: 36, row: 36, padding: "2px", inline: "12px" })
  }
})

// Plan 3.8: a group heading is a body row, <th scope="rowgroup"> spanning the columns, at a body row's
// height, its label 12/16 600 in the muted text. It is never hovered.
test("a group heading is a body row at the row's height, its label 12/16 600 muted, React and static", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const bench = await openWorkbench(page, "component=table&design=operations&theme=light")
  const muted = await role(bench.locator('[data-quadrant="root"]'), "--muted-foreground")
  for (const kind of ["react", "static"] as const) {
    for (const state of ["rest", "hover"]) {
      const groups = cellOf(bench, kind, "Grouped", state).locator(kind === "react" ? 'tr[data-row="group"]' : "tr.ud-table-group")
      await expect(groups, kind).toHaveCount(2)
      const read = await groups.first().evaluate((row) => {
        const th = (row as HTMLTableRowElement).cells[0]
        const style = getComputedStyle(th)
        const body = row.nextElementSibling as HTMLTableRowElement
        return {
          scope: th.getAttribute("scope"),
          span: th.colSpan,
          height: row.getBoundingClientRect().height,
          size: style.fontSize,
          leading: style.lineHeight,
          weight: style.fontWeight,
          colour: style.color,
          fill: getComputedStyle(row).backgroundColor,
          bodyFill: getComputedStyle(body).backgroundColor,
        }
      })
      const where = `${kind} ${state}`
      expect(read, where).toMatchObject({ scope: "rowgroup", span: 3, height: 44, size: "12px", leading: "16px", weight: "600", colour: muted })
      // The hover column forces every row's hover: the body rows take it, the heading does not.
      expect(read.fill, `${where}: no hover on a heading`).toBe("rgba(0, 0, 0, 0)")
      if (state === "hover") expect(read.bodyFill, `${where}: a body row hovers`).not.toBe("rgba(0, 0, 0, 0)")
    }
  }
})

// Plan 2.12 and 3.8: the React Table's scroll region draws the ring ud-table-scroll draws.
test("the scroll region shows the same focus ring as ud-table-scroll", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const bench = await openWorkbench(page, "component=table&design=operations&theme=light")
  const ring = async (region: Locator) => {
    await region.focus()
    return region.evaluate((el) => {
      const style = getComputedStyle(el)
      return { visible: el.matches(":focus-visible"), style: style.outlineStyle, width: style.outlineWidth, offset: style.outlineOffset, colour: style.outlineColor }
    })
  }
  await page.keyboard.press("Shift+Tab")
  const react = await ring(cellOf(bench, "react", "Default").getByRole("region"))
  await page.keyboard.press("Shift+Tab")
  const statik = await ring(cellOf(bench, "static", "Default").getByRole("region"))
  expect(react.visible).toBe(true)
  expect(react).toEqual(statik)
  expect(react).toMatchObject({ style: "solid", width: "2px", offset: "-2px" })
  expect(react.colour).toBe(await role(bench.locator('[data-quadrant="root"]'), "--interactive-focus"))
})

// Plan 3.8: stickyHeader (React) and ud-table-sticky (static): the header cells stay in view while
// the rows scroll under them, the divider with them, on an opaque fill: the surface under the table
// (W3-09, Δ-162), on the workbench's Page surface the canvas.
test("a sticky header stays visible as the rows scroll under it, React and static", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const bench = await openWorkbench(page, "component=table&design=operations&theme=light")
  for (const kind of ["react", "static"] as const) {
    const region = cellOf(bench, kind, "Sorted, sticky header").getByRole("region")
    await region.scrollIntoViewIfNeeded()
    const before = await region.evaluate((el) => {
      const head = el.querySelector("thead th")!.getBoundingClientRect().top
      return { head, region: el.getBoundingClientRect().top, scrolls: el.scrollHeight > el.clientHeight }
    })
    expect(before.scrolls, `${kind}: the region has rows to scroll`).toBe(true)
    await region.evaluate((el) => el.scrollTo({ top: 60 }))
    const after = await region.evaluate((el) => {
      const th = el.querySelector("thead th")!
      const box = th.getBoundingClientRect()
      const hit = document.elementFromPoint(box.left + 4, box.top + box.height / 2)
      // W3-09 (wave 1 issue 3, Δ-162): the fill is the surface under the table, here the page canvas.
      const probe = document.createElement("div")
      probe.style.background = "var(--background)"
      el.parentElement!.appendChild(probe)
      const canvas = getComputedStyle(probe).backgroundColor
      probe.remove()
      return { head: box.top, scrolled: el.scrollTop, onTop: th.contains(hit), fill: getComputedStyle(th).backgroundColor, canvas, line: getComputedStyle(th).boxShadow }
    })
    expect(after.scrolled, kind).toBe(60)
    expect(after.head, `${kind}: the header did not move`).toBeCloseTo(before.head, 0)
    expect(after.onTop, `${kind}: the header is drawn over the rows`).toBe(true)
    expect(after.fill, `${kind}: an opaque fill, the canvas it sits on`).toBe(after.canvas)
    expect(after.fill, `${kind}: opaque`).toMatch(/^rgb\(/)
    expect(after.line, `${kind}: the divider sticks with it`).toMatch(/ 0px -1px 0px 0px inset$/)
  }
})

// Wave 2 open issue 12: the sticky header stacks at --z-sticky (it read z-index 1, and --z-sticky had
// no reader), inside a region that isolates its stacking: over the rows and over a sticky cell (a
// sticky column's, z-index 1), and the table whole stays under what the page lays over it, a sticky
// bar of the page's own (z-index 2), a toast (--z-toast) or a popup (--z-popover). React and static.
test("a sticky header stacks at --z-sticky inside its region: over a sticky cell, under the page's bars, toasts and popups", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const bench = await openWorkbench(page, "component=table&design=operations&theme=light")
  for (const kind of ["react", "static"] as const) {
    const region = cellOf(bench, kind, "Sorted, sticky header").getByRole("region")
    await region.scrollIntoViewIfNeeded()
    const stack = await region.evaluate((el) => {
      const th = el.querySelector("thead th") as HTMLElement
      const probe = document.createElement("i")
      probe.style.zIndex = "var(--z-sticky)"
      probe.style.position = "relative"
      th.appendChild(probe)
      const sticky = getComputedStyle(probe).zIndex
      probe.remove()
      return { z: getComputedStyle(th).zIndex, sticky, isolation: getComputedStyle(el).isolation }
    })
    expect(stack.sticky, `${kind}: --z-sticky resolves`).toBe("10")
    expect(stack.z, `${kind}: the header cells read --z-sticky`).toBe(stack.sticky)
    expect(stack.isolation, `${kind}: the region isolates its stacking`).toBe("isolate")

    await region.evaluate((el) => el.scrollTo({ top: 60 }))
    // A body cell made sticky as a sticky column's is (z-index 1), now under the header: the header wins.
    const overCell = await region.evaluate((el) => {
      const th = el.querySelector("thead th")!
      const box = th.getBoundingClientRect()
      const x = box.left + 4
      const y = box.top + box.height / 2
      const cell = Array.from(el.querySelectorAll("tbody td")).find((td) => {
        const r = td.getBoundingClientRect()
        return r.left <= x && r.right > x && r.top <= y && r.bottom > y
      }) as HTMLElement | undefined
      if (!cell) return "no row under the header"
      cell.style.position = "sticky"
      cell.style.left = "0px"
      cell.style.zIndex = "1"
      const onTop = th.contains(document.elementFromPoint(x, y))
      cell.style.removeProperty("position")
      cell.style.removeProperty("left")
      cell.style.removeProperty("z-index")
      return onTop
    })
    expect(overCell, `${kind}: the header is drawn over a sticky cell`).toBe(true)

    // What the page lays over the header wins: its own sticky bar at 2, a toast, a popup.
    for (const z of ["2", "var(--z-toast)", "var(--z-popover)"]) {
      const covered = await region.evaluate((el, zIndex) => {
        const box = el.querySelector("thead th")!.getBoundingClientRect()
        const layer = document.createElement("div")
        layer.style.cssText = `position: fixed; left: ${box.left}px; top: ${box.top}px; width: ${box.width}px; height: ${box.height}px; z-index: ${zIndex};`
        document.body.appendChild(layer)
        const hit = document.elementFromPoint(box.left + 4, box.top + box.height / 2)
        layer.remove()
        return hit === layer
      }, z)
      expect(covered, `${kind}: a layer at ${z} covers the header`).toBe(true)
    }
    await region.evaluate((el) => el.scrollTo({ top: 0 }))
  }
})

// Plan 3.8: TableHead sort and onSort render a ghost button with the order's arrow, and aria-sort on
// the sorted column's th only. Static: ud-table-sort in a th that carries aria-sort.
test("a sortable header is a ghost button with its arrow, and aria-sort names the sorted column", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const bench = await openWorkbench(page, "component=table&design=operations&theme=light")
  const react = cellOf(bench, "react", "Sorted, sticky header")
  const head = (name: string) => react.getByRole("columnheader", { name })
  const icon = (name: string) => head(name).locator("svg").getAttribute("class")
  await expect(head("Pieces")).toHaveAttribute("aria-sort", "descending")
  await expect(head("Order")).not.toHaveAttribute("aria-sort", /.*/)
  await expect(head("Item").getByRole("button")).toHaveCount(0)
  expect(await icon("Pieces")).toContain("lucide-arrow-down")
  expect(await icon("Order")).toContain("lucide-chevrons-up-down")
  const button = head("Order").getByRole("button", { name: "Order" })
  expect(await button.evaluate((el) => getComputedStyle(el).backgroundColor), "ghost: no fill at rest").toBe("rgba(0, 0, 0, 0)")
  const firstCode = () => react.locator("tbody tr").first().locator("td").first().innerText()
  expect(await firstCode()).toBe("UD-1044")
  await button.click()
  await expect(head("Order")).toHaveAttribute("aria-sort", "descending")
  await expect(head("Pieces")).not.toHaveAttribute("aria-sort", /.*/)
  expect(await icon("Pieces")).toContain("lucide-chevrons-up-down")
  expect(await firstCode()).toBe("UD-1046")
  await button.click()
  await expect(head("Order")).toHaveAttribute("aria-sort", "ascending")
  expect(await icon("Order")).toContain("lucide-arrow-up")
  expect(await firstCode()).toBe("UD-1041")
  // A numeric column puts its arrow before the label, so the label stays on the column's edge.
  const pieces = await head("Pieces").evaluate((th) => {
    const [label, svg] = [th.querySelector("button")!, th.querySelector("svg")!].map((el) => el.getBoundingClientRect())
    return { svgRight: svg.right, buttonRight: label.right }
  })
  expect(pieces.svgRight).toBeLessThan(pieces.buttonRight - 8)

  const statik = cellOf(bench, "static", "Sorted, sticky header")
  const sorted = statik.locator('th[aria-sort="descending"]')
  await expect(sorted).toHaveCount(1)
  await expect(sorted.locator("button.ud-table-sort")).toHaveText("Pieces")
  const mask = (locator: Locator) => locator.evaluate((el) => getComputedStyle(el, "::after").maskImage)
  expect(await mask(sorted.locator(".ud-table-sort"))).toContain("M12 5v14")
  expect(await mask(statik.locator("th:not([aria-sort]) .ud-table-sort"))).toContain("m7 15 5 5 5-5")
  await page.mouse.move(0, 0)
  // The same size and colours as Table's: a compact ghost button, the muted label, the sorted one in the text colour.
  const looks = async (scope: Locator, selector: string) =>
    scope.locator(selector).evaluate((el) => {
      const style = getComputedStyle(el)
      return { height: el.getBoundingClientRect().height, fill: style.backgroundColor, colour: style.color }
    })
  // The clicked button's hover fill fades out after the mouse leaves (its colour transition), so read
  // the React side until it rests rather than once: a read mid-fade sees a fill the static one never has.
  const rest = { sorted: await looks(statik, "th[aria-sort] .ud-table-sort"), unsorted: await looks(statik, "th:not([aria-sort]) .ud-table-sort") }
  await expect.poll(() => looks(react, "th[aria-sort] button")).toEqual(rest.sorted)
  await expect.poll(() => looks(react, "th:not([aria-sort]) button")).toEqual(rest.unsorted)
})
