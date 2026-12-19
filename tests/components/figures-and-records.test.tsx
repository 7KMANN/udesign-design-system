import * as React from "react"
import { fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { AppShellHeader } from "@/components/ui/app-shell"
import { EditableText } from "@/components/ui/editable-text"
import { EMPTY_STATE_WORDS, EmptyState } from "@/components/ui/empty-state"
import { pickerTriggerLooks } from "@/components/ui/picker"
import { TimeField } from "@/components/ui/time-field"

// v5.2.0 slice s2, "Figures and records" (ECH-527): the findings of
// docs/research/2026-12-components/v5.2.0-review/ that change an existing part. MetricGroup, the new
// part, has its own file (metric-group.test.tsx); CommittedInput's kept value (Q-14) is in
// committed-input.test.tsx and the due date's colour (P-12) in due-and-relative.test.tsx.

afterEach(() => {
  document.documentElement.lang = "en"
})

describe("EmptyState says what clears the list (P-22)", () => {
  it("a search that left nothing offers to clear the search, in either language", () => {
    document.documentElement.lang = "en"
    const onClear = vi.fn()
    const { rerender } = render(<EmptyState cause="no-results" clears="search" onClear={onClear} />)
    fireEvent.click(screen.getByRole("button", { name: "Clear search" }))
    expect(onClear).toHaveBeenCalledTimes(1)
    rerender(<EmptyState cause="no-results" clears="search" onClear={onClear} lang="fr" />)
    expect(screen.getByRole("button", { name: "Effacer la recherche" })).toBeInTheDocument()
    expect(EMPTY_STATE_WORDS.fr.clearSearch).toBe("Effacer la recherche")
    expect(EMPTY_STATE_WORDS.en.clearSearch).toBe("Clear search")
  })

  it("filters stay the default, and the word is a prop", () => {
    const { rerender } = render(<EmptyState cause="no-results" lang="en" onClear={() => undefined} />)
    expect(screen.getByRole("button", { name: "Clear filters" })).toBeInTheDocument()
    rerender(<EmptyState cause="no-results" lang="en" clears="filters" onClear={() => undefined} />)
    expect(screen.getByRole("button", { name: "Clear filters" })).toBeInTheDocument()
    rerender(<EmptyState cause="no-results" lang="en" clears="search" words={{ clearSearch: "Show every job" }} onClear={() => undefined} />)
    expect(screen.getByRole("button", { name: "Show every job" })).toBeInTheDocument()
  })
})

describe("AppShellHeader's title row wraps instead of squeezing the title (P-17)", () => {
  it("keeps the status icon with the title and lets the badge drop under a long title", () => {
    const { container } = render(
      <AppShellHeader
        title="Kit du personnel : t-shirts, casquettes et tabliers brodés pour les trois succursales"
        status={<svg aria-label="En production" role="img" />}
        badge={<span>En production</span>}
        description="Café Boréal"
      />,
    )
    const title = container.querySelector('[data-slot="app-shell-header-title"]') as HTMLElement
    const badge = container.querySelector('[data-slot="app-shell-header-badge"]') as HTMLElement
    const status = container.querySelector('[data-slot="app-shell-header-status"]') as HTMLElement
    const row = badge.parentElement as HTMLElement
    // The row wraps, with a small gap between its lines.
    expect(row).toHaveClass("flex", "flex-wrap", "gap-y-1")
    // The status and the title are one item of the row, which never wraps inside: the icon stays at the
    // title's start, the title shrinks and wraps its words, and only the badge drops to the next line.
    const lead = title.parentElement as HTMLElement
    expect(lead).toBe(status.parentElement)
    expect(lead.parentElement).toBe(row)
    expect(lead).toHaveClass("flex", "min-w-0", "items-center")
    expect(lead.className).not.toMatch(/flex-wrap/)
    expect([...row.children]).toEqual([lead, badge])
  })
})

describe("a property's words line up whatever holds them (trivia: the property list's 1px)", () => {
  // The ghost Picker reaches 8px out (-mx-2) with 8px of padding and no border: its words sit on the
  // column's start. EditableText and the ghost TimeField keep a 1px transparent border, so the same
  // px-2 put their words 1px right of it. Their padding is 8px less that border.
  it("the ghost Picker: 8px out, 8px in, no border", () => {
    expect(pickerTriggerLooks.ghost).toMatch(/(?:^|\s)-mx-2(?:\s|$)/)
    expect(pickerTriggerLooks.ghost).toMatch(/(?:^|\s)px-2(?:\s|$)/)
    expect(pickerTriggerLooks.ghost).not.toMatch(/(?:^|\s)border(?:\s|$)/)
  })

  it("EditableText's value and field: 8px out, the 1px border and 7px in", async () => {
    render(<EditableText label="Next step" value="Send the proof" onCommit={() => {}} />)
    const value = screen.getByRole("button", { name: /Next step/ })
    expect(value).toHaveClass("-mx-2", "border", "border-transparent", "px-[calc(0.5rem-1px)]")
    expect(value).not.toHaveClass("px-2")
  })

  it("the ghost TimeField: 8px out, the 1px border and 7px in", () => {
    render(<TimeField trigger="ghost" aria-label="Pickup time" value={null} onValueChange={() => {}} />)
    const field = screen.getByRole("combobox", { name: "Pickup time" })
    expect(field).toHaveClass("-mx-2", "border", "border-transparent", "px-[calc(0.5rem-1px)]")
    expect(field).not.toHaveClass("px-2")
  })
})
