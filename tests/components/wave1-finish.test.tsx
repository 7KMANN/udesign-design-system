import * as React from "react"
import fs from "node:fs"
import path from "node:path"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { NativeSelect } from "@/components/ui/native-select"
import { Select, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table"
import { appearanceScript } from "@/components/ui/use-appearance"

import { AppearanceSettings } from "../../examples/appearance-settings"

// Wave 1's finishing fixes (Δ-95 to Δ-105, round 27): what the markup and classes promise. The
// browser measures the result in tests/e2e/wave1-finish.spec.ts.

const root = path.resolve(__dirname, "../..")
const canvasLadder = ["[--interactive-hover:var(--canvas-hover)]", "[--interactive-pressed:var(--canvas-pressed)]"]

describe("a select reads the canvas ladder (Δ-96)", () => {
  it("NativeSelect's select and SelectTrigger scope the canvas hover and press on themselves", () => {
    render(
      <>
        <NativeSelect aria-label="Grouper par" defaultValue="a">
          <option value="a">Statut</option>
        </NativeSelect>
        <Select>
          <SelectTrigger aria-label="Filtrer">
            <SelectValue placeholder="Tous" />
          </SelectTrigger>
        </Select>
      </>,
    )
    expect(screen.getByRole("combobox", { name: "Grouper par" })).toHaveClass(...canvasLadder, "hover:bg-[var(--interactive-hover)]")
    expect(screen.getByRole("combobox", { name: "Filtrer" })).toHaveClass(...canvasLadder, "hover:bg-[var(--interactive-hover)]")
  })
})

describe("a sticky header keeps a focused row in view (Δ-97, WCAG 2.4.11)", () => {
  const scrollPadding = "scroll-pt-[var(--table-head-height,var(--row-height,var(--touch-target-min)))]"
  const table = (sticky: boolean) => (
    <Table stickyHeader={sticky} scrollLabel={sticky ? "Collante" : "Simple"}>
      <TableBody>
        <TableRow>
          <TableCell>UD-1041</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  )

  it("stickyHeader pads the top of its scroll region by the header's height", () => {
    render(table(true))
    expect(screen.getByRole("region", { name: "Collante" })).toHaveClass(scrollPadding)
  })

  it("a table without a sticky header leaves the region's scroll padding alone", () => {
    render(table(false))
    expect(screen.getByRole("region", { name: "Simple" })).not.toHaveClass(scrollPadding)
  })
})

describe("the Appearance example (Δ-100, Δ-103)", () => {
  it("shows the Densité choice by default, and a presentation product leaves it out with density={false}", () => {
    localStorage.clear()
    const { unmount } = render(<AppearanceSettings />)
    expect(screen.getAllByRole("radiogroup")).toHaveLength(2)
    expect(screen.getByText("Densité")).toBeInTheDocument()
    unmount()
    render(<AppearanceSettings density={false} />)
    expect(screen.getAllByRole("radiogroup")).toHaveLength(1)
    expect(screen.queryByText("Densité")).not.toBeInTheDocument()
    expect(screen.getByRole("radio", { name: "Sombre" })).toBeInTheDocument()
  })

  it("its title and description sit --space-2 apart (D-50)", () => {
    // v5.2.0 (Q-07): the registry part's ud-appearance-header, gap --space-2 (tests/component-css.test.mjs).
    render(<AppearanceSettings />)
    expect(screen.getByRole("heading", { name: "Apparence" }).parentElement).toHaveClass("ud-appearance-header")
  })

  it("the showcase page runs appearanceScript('ud-appearance') in <head>, word for word, before the first paint", () => {
    const html = fs.readFileSync(path.join(root, "showcase/examples.html"), "utf8")
    const head = html.slice(0, html.indexOf("</head>"))
    expect(head).toContain(appearanceScript("ud-appearance"))
    expect(head).toMatch(/if \(screen === 'appearance'\) \{\s*\(function\(\)/)
  })

  it("the showcase entry passes density only in operations, and names the screen that opens compact", () => {
    const entry = fs.readFileSync(path.join(root, "showcase/src/examples-main.tsx"), "utf8")
    expect(entry).toContain(
      "<AppearanceSettings density={document.documentElement.dataset.design === 'operations'} compactScreens=\"le tableau de production\" />",
    )
  })

  it("offers Automatique only for a product with a screen that opens compact (D-11 amended)", async () => {
    localStorage.clear()
    const { unmount } = render(<AppearanceSettings />)
    expect(screen.queryByRole("radio", { name: /Automatique/ })).not.toBeInTheDocument()
    // Nothing chosen yet: the choice shows what is in effect, the product's default.
    expect(screen.getByRole("radio", { name: /Standard/ })).toBeChecked()
    unmount()
    render(<AppearanceSettings compactScreens="le tableau de production" />)
    expect(screen.getByRole("radio", { name: /Automatique/ })).toBeChecked()
    expect(screen.getByText(/Automatique met le tableau de production en 36 px et le reste en 44 px\./)).toBeInTheDocument()
    expect(document.documentElement).not.toHaveAttribute("data-density")
    await userEvent.click(screen.getByRole("radio", { name: /Standard/ }))
    expect(document.documentElement).toHaveAttribute("data-density", "default")
    await userEvent.click(screen.getByRole("radio", { name: /Automatique/ }))
    expect(document.documentElement).not.toHaveAttribute("data-density")
    localStorage.clear()
  })
})
