import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MetricCard } from "@/components/ui/metric-card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, type TableSort } from "@/components/ui/table"

// Wave 1, slice 3 (W1-16 to W1-18): Card's action slot and its scope in the panes, a Dialog and a
// Sheet; MetricCard's change; Table's sort, sticky header and group row. Classes and markup are read
// here; tests/e2e/workbench-card.spec.ts and workbench-table.spec.ts measure the rendered result.

describe("Card (W1-16, D-71)", () => {
  it("reads --card-border and --card-fill, and in a pane, a Dialog or a Sheet takes the panel card and the canvas ladder", () => {
    render(<Card data-testid="card">Body</Card>)
    const card = screen.getByTestId("card")
    expect(card).toHaveClass("border-[var(--card-border,var(--border))]", "bg-[var(--card-fill,var(--card))]", "rounded-[var(--radius-lg)]", "[box-shadow:var(--shadow-2)]")
    const scope = "[:where([data-slot=app-shell-panes],[data-slot=dialog-content],[data-slot=sheet-content])_&]:"
    expect(card).toHaveClass(
      `${scope}[--card-fill:var(--panel-card)]`,
      `${scope}[--background:var(--panel-card-field)]`,
      `${scope}[--interactive-hover:var(--canvas-hover)]`,
      `${scope}[--interactive-pressed:var(--canvas-pressed)]`,
    )
  })

  it("lets a caller's fill and border win, as a selected card needs", () => {
    render(<Card data-testid="card" className="bg-[var(--interactive-selected)] border-[var(--interactive-selected-border)]" />)
    const card = screen.getByTestId("card")
    expect(card).toHaveClass("bg-[var(--interactive-selected)]", "border-[var(--interactive-selected-border)]")
    expect(card).not.toHaveClass("bg-[var(--card-fill,var(--card))]", "border-[var(--card-border,var(--border))]")
  })

  it("puts one action on the title's line through CardAction, and stays a column without one", () => {
    render(
      <>
        <Card>
          <CardHeader data-testid="with">
            <CardTitle>Open jobs</CardTitle>
            <CardAction>
              <button type="button">View all</button>
            </CardAction>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader data-testid="without">
            <CardTitle>Notes</CardTitle>
          </CardHeader>
        </Card>
      </>,
    )
    const action = screen.getByRole("button", { name: "View all" }).parentElement!
    expect(action).toHaveAttribute("data-slot", "card-action")
    expect(action).toHaveClass("col-start-2", "row-start-1", "justify-self-end")
    // The grid applies only when the header holds an action (has-[...]), so a header without one
    // keeps its column and any flex a page gives it.
    expect(screen.getByTestId("with")).toHaveClass("flex", "flex-col", "has-[[data-slot=card-action]]:grid", "has-[[data-slot=card-action]]:grid-cols-[minmax(0,1fr)_auto]")
    expect(screen.getByRole("heading", { name: "Open jobs" })).toHaveClass("font-[number:var(--fw-heading,600)]")
  })
})

describe("MetricCard (W1-17, D-71)", () => {
  it("carries no tone fill or border; the change has the metric tone, its sign and an arrow", () => {
    render(
      <>
        <MetricCard data-testid="up" label="Orders this week" value="42" tone="positive" change="+8" detail="from last week" />
        <MetricCard data-testid="down" label="Jobs on time" value="91%" tone="negative" change="−4 points" />
        <MetricCard data-testid="flat" label="Open quotes" value="18" tone="neutral" change="±0" />
        <MetricCard data-testid="good-down" label="Reprints" value="3" tone="positive" trend="down" change="−2" />
        <MetricCard data-testid="none" label="Hoodies in stock" value="1,240" tone="positive" />
      </>,
    )
    for (const id of ["up", "down", "flat", "good-down", "none"]) {
      const card = screen.getByTestId(id)
      expect(card).toHaveAttribute("data-slot", "card")
      expect(card.className, id).not.toMatch(/--metric-[a-z]+-(surface|border)/)
    }
    const change = (id: string) => screen.getByTestId(id).querySelector('[data-slot="metric-card-change"]') as HTMLElement
    expect(change("up")).toHaveAttribute("data-trend", "up")
    expect(change("up")).toHaveClass("text-[var(--metric-positive-foreground)]")
    expect(change("up")).toHaveTextContent("+8")
    expect(change("up").querySelector("svg")).toHaveClass("lucide-arrow-up")
    expect(change("up").querySelector("svg")).toHaveAttribute("aria-hidden", "true")
    expect(change("down")).toHaveClass("text-[var(--metric-negative-foreground)]")
    expect(change("down").querySelector("svg")).toHaveClass("lucide-arrow-down")
    expect(change("flat")).toHaveClass("text-[var(--metric-neutral-foreground)]")
    expect(change("flat").querySelector("svg")).toHaveClass("lucide-minus")
    // The arrow says which way the figure moved, the tone whether that is good.
    expect(change("good-down")).toHaveClass("text-[var(--metric-positive-foreground)]")
    expect(change("good-down").querySelector("svg")).toHaveClass("lucide-arrow-down")
    expect(change("none")).toBeNull()
    expect(screen.getByText("from last week")).toHaveAttribute("data-slot", "metric-card-detail")
  })

  // Δ-146 (Kaleb, 2026-12-12: "Arrow plus hidden word (Recommended)"): the arrow is hidden from a
  // screen reader, so a word only it hears says the direction, before the change; the meaning never
  // rests on the colour. French first, English where the nearest lang starts with "en", as Alert does.
  it("says the direction in a word only a screen reader hears: hausse, baisse, stable, or up, down, no change", () => {
    const previous = document.documentElement.lang
    try {
      document.documentElement.lang = "fr-CA"
      const { unmount } = render(
        <>
          <MetricCard data-testid="up" label="Commandes" value="42" tone="positive" change="+8" />
          <MetricCard data-testid="down" label="À l'heure" value="91 %" tone="negative" change="−4 points" />
          <MetricCard data-testid="flat" label="Soumissions" value="18" change="±0" />
          <MetricCard data-testid="good-down" label="Reprises" value="3" tone="positive" trend="down" change="−2" />
          <div lang="en">
            <MetricCard data-testid="en" label="Orders" value="42" tone="positive" change="+8" />
          </div>
          <MetricCard data-testid="prop" lang="en" label="Late jobs" value="2" tone="positive" trend="down" change="−1" />
          <MetricCard data-testid="words" words={{ up: "en hausse" }} label="Ventes" value="12" tone="positive" change="+3" />
        </>,
      )
      const word = (id: string) => screen.getByTestId(id).querySelector('[data-slot="metric-card-trend"]') as HTMLElement
      const change = (id: string) => screen.getByTestId(id).querySelector('[data-slot="metric-card-change"]') as HTMLElement
      expect(word("up")).toHaveTextContent("hausse")
      expect(word("up")).toHaveClass("sr-only")
      expect(word("up")).not.toHaveAttribute("aria-hidden")
      // Read in order: the word, then the change, so "hausse +8".
      expect(change("up").textContent).toBe("hausse +8")
      expect(change("up").querySelector("svg")).toHaveAttribute("aria-hidden", "true")
      expect(word("down")).toHaveTextContent("baisse")
      expect(word("flat")).toHaveTextContent("stable")
      // The word follows the arrow, not the tone: fewer reprints is good, and still a baisse.
      expect(word("good-down")).toHaveTextContent("baisse")
      expect(word("en")).toHaveTextContent("up")
      expect(change("en").textContent).toBe("up +8")
      expect(word("prop")).toHaveTextContent("down")
      expect(screen.getByTestId("prop")).not.toHaveAttribute("lang")
      expect(word("words")).toHaveTextContent("en hausse")
      unmount()

      document.documentElement.lang = "en"
      render(<MetricCard data-testid="page-en" label="Open quotes" value="18" tone="neutral" change="±0" />)
      expect(word("page-en")).toHaveTextContent("no change")
    } finally {
      document.documentElement.lang = previous
    }
  })
})

describe("Table (W1-18, D-69, D-70)", () => {
  function Sorted() {
    const [sort, setSort] = React.useState<TableSort>("none")
    return (
      <Table scrollLabel="Jobs" stickyHeader>
        <TableHeader>
          <TableRow>
            <TableHead sort={sort} onSort={() => setSort((s) => (s === "ascending" ? "descending" : "ascending"))}>
              Due
            </TableHead>
            <TableHead numeric sort="none" onSort={() => undefined}>
              Qty
            </TableHead>
            <TableHead>Client</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow data-row="group">
            <TableHead scope="rowgroup" colSpan={3}>
              Waiting
            </TableHead>
          </TableRow>
          <TableRow>
            <TableCell>Dec 16</TableCell>
            <TableCell numeric>36</TableCell>
            <TableCell>Club exemple</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    )
  }

  it("renders a sortable header as a ghost button with the order's arrow, and aria-sort on the sorted th only", async () => {
    const user = userEvent.setup()
    render(<Sorted />)
    const due = screen.getByRole("columnheader", { name: "Due" })
    const button = screen.getByRole("button", { name: "Due" })
    expect(button).toHaveAttribute("type", "button")
    expect(button).toHaveAttribute("data-slot", "button")
    expect(due).not.toHaveAttribute("aria-sort")
    expect(button.querySelector("svg")).toHaveClass("lucide-chevrons-up-down")
    await user.click(button)
    expect(due).toHaveAttribute("aria-sort", "ascending")
    expect(button.querySelector("svg")).toHaveClass("lucide-arrow-up")
    expect(button).toHaveAttribute("data-sorted")
    await user.click(button)
    expect(due).toHaveAttribute("aria-sort", "descending")
    expect(button.querySelector("svg")).toHaveClass("lucide-arrow-down")
    // A numeric column puts its arrow before the label; a column with no onSort has no button.
    expect(screen.getByRole("button", { name: "Qty" })).toHaveClass("flex-row-reverse")
    expect(screen.getByRole("columnheader", { name: "Client" }).querySelector("button")).toBeNull()
  })

  it("sticks the header cells on an opaque fill when stickyHeader is set, and draws the region's focus ring", () => {
    const { container } = render(<Sorted />)
    const table = container.querySelector("table") as HTMLElement
    expect(table).toHaveAttribute("data-sticky-header")
    // W3-09 (wave 1 issue 3): the fill is the surface under the table, set on the region by context.
    expect(table).toHaveClass("[&>thead>tr>th]:sticky", "[&>thead>tr>th]:top-0", "[&>thead>tr>th]:bg-[var(--table-surface,var(--card-fill,var(--card)))]")
    const region = screen.getByRole("region", { name: "Jobs" })
    expect(region).toHaveClass(
      "[--table-surface:var(--table-fill,var(--background))]",
      "[[data-slot=card][data-slot=card][data-slot=card]_&]:[--table-surface:var(--table-fill,var(--card-fill,var(--card)))]",
    )
    expect(region).toHaveAttribute("tabindex", "0")
    expect(region).toHaveClass("focus-visible:outline-[color:var(--interactive-focus)]", "focus-visible:outline-offset-[calc(var(--focus-ring-width,2px)*-1)]")
  })

  it("draws a group heading as a body row at the row's height, its label 12/16 600 muted, never hovered", () => {
    render(<Sorted />)
    const heading = screen.getByRole("rowheader", { name: "Waiting" })
    expect(heading).toHaveAttribute("scope", "rowgroup")
    const row = heading.parentElement!
    expect(row).toHaveAttribute("data-row", "group")
    expect(row).toHaveClass(
      "[&[data-row=group]>th]:h-[var(--row-height,var(--touch-target-min))]",
      "[&[data-row=group]>th]:text-[length:var(--text-xs,0.75rem)]",
      "[&[data-row=group]>th]:leading-[var(--text-xs-leading,1rem)]",
      "[&[data-row=group]>th]:font-semibold",
      "[&[data-row=group]>th]:text-[var(--muted-foreground)]",
      "[tbody>&:not([data-state=selected]):not([data-row=group])]:hover:bg-[var(--interactive-hover)]",
    )
  })
})
