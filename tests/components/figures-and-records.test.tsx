import * as React from "react"
import { fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { EMPTY_STATE_WORDS, EmptyState } from "@/components/ui/empty-state"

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
