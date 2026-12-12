import { expect, test, type Locator, type Page } from "@playwright/test"

// Wave 0, W0-15 to W0-18 (docs/research/2026-12-components/wave-0-plan.md 2.3): a boundary that
// identifies a control reads 3:1 against what sits behind it (DESIGN.md "Contrast and accessibility",
// "meaningful interface boundaries need at least 3:1"). Axe does not check boundaries, so this spec is
// the proof: the Checkbox box, a ChoiceGroup item, Input, Textarea, NativeSelect, SelectTrigger,
// ud-input, and the Slider's range and thumb, in all four quadrants and on each workbench surface.
// Current tokens, no proposal: the pick's overlay sets its own --input.

const QUADRANTS = ["presentation-light", "presentation-dark", "operations-light", "operations-dark"] as const
const SURFACES = ["page", "card", "muted", "sunken"] as const

/**
 * Known gaps, each listed so it stays visible and a new one fails. Remove a line when it is fixed.
 * - Presentation dark's --muted (#2b2722): the approved dark boundary #786c5a is 2.89:1 on it
 *   (W0-Q1 (c)). A field, a checkbox or a choice on a muted surface in presentation dark.
 * - Operations light: the slider's range (#9e7545) on its track (--border #d6cdb9) is 2.61:1. The
 *   v4.0.0 ladder (proposal A, --border #e4ded0) gives 3.08. tests/contrast.test.mjs lists the same.
 */
const MUTED_DARK = ["checkbox box", "choice-group button", "choice-group swatch", "choice-group rows", "input", "input static", "textarea", "textarea static", "native-select", "select"]
const KNOWN_GAPS = [
  ...MUTED_DARK.map((part) => `presentation-dark muted ${part}`),
  ...SURFACES.map((surface) => `operations-light ${surface} slider range on track`),
].sort()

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

interface Probe {
  /** What the finding is called: "<quadrant> <surface> <name>". */
  name: string
  /** The cell's locator inside a quadrant, then the part inside it. */
  cell: string
  part: string
  /** border: the part's top border against the surface behind it. fill: the part's fill against `against`'s fill. */
  kind: "border" | "fill"
  against?: string
}

const rest = (kind: "react" | "static", values: Record<string, string>) =>
  `td[data-wb-cell][data-wb-kind="${kind}"]${Object.entries(values).map(([axis, value]) => `[data-${axis}="${value}"]`).join("")}[data-state="rest"]`

const PAGES: { component: string; probes: Probe[] }[] = [
  { component: "checkbox", probes: [{ name: "checkbox box", cell: rest("react", { checked: "unchecked" }), part: '[data-slot="checkbox-box"]', kind: "border" }] },
  {
    component: "choice-group",
    probes: ["button", "swatch", "rows"].map((variant) => ({
      name: `choice-group ${variant}`,
      cell: rest("react", { choice: "not chosen", variant }),
      part: '[role="radio"]',
      kind: "border" as const,
    })),
  },
  {
    component: "input",
    probes: [
      { name: "input", cell: rest("react", { field: "empty" }), part: "input", kind: "border" },
      { name: "input static", cell: rest("static", { field: "empty" }), part: ".ud-input", kind: "border" },
    ],
  },
  {
    component: "textarea",
    probes: [
      { name: "textarea", cell: rest("react", { field: "empty" }), part: "textarea", kind: "border" },
      { name: "textarea static", cell: rest("static", { field: "empty" }), part: ".ud-input", kind: "border" },
    ],
  },
  { component: "native-select", probes: [{ name: "native-select", cell: rest("react", { field: "empty" }), part: "select", kind: "border" }] },
  { component: "select", probes: [{ name: "select", cell: rest("react", { field: "empty" }), part: '[role="combobox"]', kind: "border" }] },
  {
    component: "slider",
    probes: [
      { name: "slider range on track", cell: rest("react", { value: "middle" }), part: '[data-slot="slider-range"]', kind: "fill", against: '[data-slot="slider-track"]' },
      { name: "slider thumb on track", cell: rest("react", { value: "middle" }), part: '[role="slider"] > span', kind: "border", against: '[data-slot="slider-track"]' },
      { name: "slider range on surface", cell: rest("react", { value: "middle" }), part: '[data-slot="slider-range"]', kind: "fill", against: '[data-slot="slider"]' },
    ],
  },
]

/** The contrast of a part's border or fill against its track or the first opaque fill behind it. */
function measure(cell: Locator, probe: Probe) {
  return cell.evaluate(
    (td, { part, kind, against }) => {
      const parse = (value: string) => {
        const m = value.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/)
        if (!m) throw new Error(`unreadable colour ${value}`)
        return { rgb: [Number(m[1]), Number(m[2]), Number(m[3])], alpha: m[4] === undefined ? 1 : Number(m[4]) }
      }
      const over = (top: { rgb: number[]; alpha: number }, under: number[]) => top.rgb.map((c, i) => c * top.alpha + under[i] * (1 - top.alpha))
      // The fill behind an element: its ancestors' backgrounds, composited from the first opaque one up.
      const behind = (el: Element | null): number[] => {
        const layers: { rgb: number[]; alpha: number }[] = []
        for (let node = el; node; node = node.parentElement) {
          const layer = parse(getComputedStyle(node).backgroundColor)
          if (layer.alpha > 0) layers.push(layer)
          if (layer.alpha === 1) break
        }
        return layers.reverse().reduce<number[]>((under, layer) => over(layer, under), [255, 255, 255])
      }
      const luminance = (rgb: number[]) => {
        const [r, g, b] = rgb.map((c) => c / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
      }
      const target = td.querySelector(part)
      if (!target) throw new Error(`no ${part} in the cell`)
      const ground = against ? behind(td.querySelector(against)) : behind(target.parentElement)
      const style = getComputedStyle(target)
      const mark = over(parse(kind === "border" ? style.borderTopColor : style.backgroundColor), ground)
      const [light, dark] = [luminance(mark), luminance(ground)].sort((a, b) => b - a)
      return (light + 0.05) / (dark + 0.05)
    },
    { part: probe.part, kind: probe.kind, against: probe.against },
  )
}

for (const { component, probes } of PAGES) {
  test(`${component}: its boundaries read 3:1 in every quadrant, on every surface`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const failing: string[] = []
    const measured: string[] = []
    for (const surface of SURFACES) {
      const bench = await openWorkbench(page, `component=${component}&quadrants=1&viewport=desktop${surface === "page" ? "" : `&surface=${surface}`}`)
      for (const quadrant of QUADRANTS) {
        for (const probe of probes) {
          const cell = bench.locator(`[data-quadrant="${quadrant}"] ${probe.cell}`)
          await expect(cell, `${quadrant} ${surface} ${probe.name}`).toHaveCount(1)
          const ratio = await measure(cell, probe)
          measured.push(`${quadrant} ${surface} ${probe.name} ${ratio.toFixed(2)}`)
          if (ratio < 3) failing.push(`${quadrant} ${surface} ${probe.name}`)
        }
      }
    }
    const expected = KNOWN_GAPS.filter((gap) => probes.some((probe) => gap.endsWith(` ${probe.name}`)))
    expect(failing.sort(), measured.join("\n")).toEqual(expected)
  })
}
