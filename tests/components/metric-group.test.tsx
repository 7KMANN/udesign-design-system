import * as React from "react"
import { render, screen } from "@testing-library/react"
import axe from "axe-core"
import { describe, expect, it } from "vitest"

import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { MetricCard } from "@/components/ui/metric-card"
import { MetricGroup } from "@/components/ui/metric-group"

// v5.2.0 (Q-01, P-02, Δ-306 proposed): MetricGroup, several figures in one surface parted by 1px lines,
// and a MetricCard inside a card is a flat figure. The look is the static twin's, ud-metric-group in
// css/components.css (tests/component-css.test.mjs); the layout in a browser is
// tests/e2e/metric-group.spec.ts. Kaleb on Boutique's eight figures in one card: "each items don't
// have seperation is that our design system like that no outline or whatsoever".

describe("MetricGroup (Q-01)", () => {
  it("is one Card with the static twin's class, a named group of MetricCards", async () => {
    const { container } = render(
      <MetricGroup aria-label="Totaux">
        <MetricCard label="Personnes" value="24" />
        <MetricCard label="Commandes envoyées" value="18" tone="positive" change="+3" />
        <MetricCard label="Sans commande" value="6" />
      </MetricGroup>,
    )
    const group = screen.getByRole("group", { name: "Totaux" })
    // A part that renders another keeps its slot (README): MetricGroup is a card, marked as a group.
    expect(group).toHaveAttribute("data-slot", "card")
    expect(group).toHaveAttribute("data-metric-group")
    expect(group).toHaveClass("ud-metric-group")
    expect(group.children).toHaveLength(3)
    for (const figure of group.children) expect(figure).toHaveAttribute("data-metric")
    const result = await axe.run(container, { rules: { region: { enabled: false } } })
    expect(result.violations.map((violation) => violation.id)).toEqual([])
  })

  it("takes a role of the caller's and passes its props and ref through", () => {
    const ref = React.createRef<HTMLDivElement>()
    render(
      <MetricGroup ref={ref} role="region" aria-label="Semaine" className="mt-4" data-testid="figures">
        <MetricCard label="Pièces" value="1 798" />
      </MetricGroup>,
    )
    const group = screen.getByTestId("figures")
    expect(ref.current).toBe(group)
    expect(group).toHaveAttribute("role", "region")
    expect(group).toHaveClass("ud-metric-group", "mt-4")
  })

  it("can sit in a Card, as Boutique's totals do: the card's own header, then the figures", () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle as="h2">Sommaire</CardTitle>
        </CardHeader>
        <MetricGroup aria-label="Sommaire">
          <MetricCard label="Sous-total" value="1 240,00 $" />
          <MetricCard label="Total avec taxes" value="1 425,69 $" />
        </MetricGroup>
      </Card>,
    )
    expect(screen.getByRole("group", { name: "Sommaire" }).closest('[data-slot="card"]:not([data-metric-group])')).not.toBeNull()
  })
})

describe("MetricCard (P-02)", () => {
  it("marks its root, so a card or a group around it makes it a flat figure", () => {
    render(<MetricCard label="Commandes" value="42" />)
    const root = screen.getByText("Commandes").closest('[data-slot="card"]')!
    expect(root).toHaveAttribute("data-metric")
  })

  it("draws its figure at the page title's size, at most 24px: 20px in operations, off text-2xl (P-02)", () => {
    render(<MetricCard label="Commandes" value="42" />)
    const value = screen.getByText("42")
    expect(value).toHaveClass("text-[length:min(var(--text-h1,1.5rem),1.5rem)]")
    expect(value.className).not.toMatch(/(?:^|\s)text-2xl(?:\s|$)/)
    // A figure longer than its cell wraps inside it rather than running past it (ban 29).
    expect(value).toHaveClass("[overflow-wrap:anywhere]")
  })
})
