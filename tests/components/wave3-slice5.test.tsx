import * as React from "react"
import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { EmptyState } from "@/components/ui/empty-state"
import { Progress } from "@/components/ui/progress"

// Wave 3 slice 5 (W3-33, W3-34; D-95 proposed): EmptyState by cause and Progress, the React twins that
// render their static classes.

describe("EmptyState by cause", () => {
  it("gives each cause its words, its icon and its one secondary action", () => {
    document.documentElement.lang = "en"
    const onClear = vi.fn()
    const onRetry = vi.fn()
    const { rerender, container } = render(<EmptyState cause="no-results" onClear={onClear} />)
    expect(screen.getByRole("heading", { level: 3, name: "No results" })).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }))
    expect(onClear).toHaveBeenCalledTimes(1)
    expect(container.querySelector('[data-slot="empty-state"]')).toHaveAttribute("data-cause", "no-results")
    expect(container.querySelector(".ud-empty-state-icon svg")).not.toBeNull()

    rerender(<EmptyState cause="error" onRetry={onRetry} />)
    expect(screen.getByRole("heading", { name: "Could not load" })).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Retry" }))
    expect(onRetry).toHaveBeenCalledTimes(1)

    rerender(<EmptyState cause="nothing-yet" />)
    expect(screen.getByRole("heading", { name: "Nothing yet" })).toBeInTheDocument()
    expect(screen.queryByRole("button")).toBeNull()
  })

  it("speaks French on a French page, and every word is a prop", () => {
    document.documentElement.lang = "fr-CA"
    const { rerender } = render(<EmptyState cause="no-results" onClear={() => undefined} />)
    expect(screen.getByRole("heading", { name: "Aucun résultat" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Effacer les filtres" })).toBeInTheDocument()
    rerender(<EmptyState cause="error" onRetry={() => undefined} words={{ retry: "Recharger" }} />)
    expect(screen.getByRole("heading", { name: "Chargement impossible" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Recharger" })).toBeInTheDocument()
    rerender(<EmptyState cause="no-results" lang="en" />)
    expect(screen.getByRole("heading", { name: "No results" })).toBeInTheDocument()
    document.documentElement.lang = "en"
  })

  it("shows at most one action: action wins, and only the first of several", () => {
    render(
      <EmptyState
        cause="no-results"
        onClear={() => undefined}
        action={[
          <button key="a" type="button">
            New job
          </button>,
          <button key="b" type="button">
            Import
          </button>,
        ]}
      />,
    )
    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual(["New job"])
  })

  it("renders the static twin's classes, and a title of its own over the cause's", () => {
    const { container } = render(<EmptyState cause="nothing-yet" title="No orders yet" description="Orders show up here." icon={null} />)
    const root = container.firstElementChild as HTMLElement
    expect(root).toHaveClass("ud-empty-state")
    expect(root.querySelector(".ud-empty-state-title")).toHaveTextContent("No orders yet")
    expect(root.querySelector(".ud-empty-state-description")).toHaveTextContent("Orders show up here.")
    expect(root.querySelector(".ud-empty-state-icon")).toBeNull()
  })
})

describe("Progress", () => {
  it("is a progressbar with its value, its max and its words", () => {
    render(<Progress value={18} max={24} label="Sizes received" valueText="18 sizes received of 24" />)
    const bar = screen.getByRole("progressbar", { name: "Sizes received" })
    expect(bar).toHaveAttribute("aria-valuemin", "0")
    expect(bar).toHaveAttribute("aria-valuemax", "24")
    expect(bar).toHaveAttribute("aria-valuenow", "18")
    expect(bar).toHaveAttribute("aria-valuetext", "18 sizes received of 24")
    expect(bar).toHaveClass("ud-progress")
    expect(bar.querySelector(".ud-progress-indicator")).toHaveStyle({ inlineSize: "75%" })
    expect(bar).not.toHaveAttribute("aria-busy")
  })

  it("clamps the value into 0 to max, and defaults max to 100", () => {
    const { rerender } = render(<Progress value={140} label="Upload" />)
    const bar = screen.getByRole("progressbar")
    expect(bar).toHaveAttribute("aria-valuemax", "100")
    expect(bar).toHaveAttribute("aria-valuenow", "100")
    rerender(<Progress value={-5} label="Upload" />)
    expect(bar).toHaveAttribute("aria-valuenow", "0")
    expect(bar.querySelector(".ud-progress-indicator")).toHaveStyle({ inlineSize: "0%" })
  })

  it("is indeterminate without a value: busy, no aria-valuenow", () => {
    render(<Progress label="Uploading artwork.pdf" />)
    const bar = screen.getByRole("progressbar", { name: "Uploading artwork.pdf" })
    expect(bar).not.toHaveAttribute("aria-valuenow")
    expect(bar).toHaveAttribute("aria-busy", "true")
    expect(bar).toHaveAttribute("data-indeterminate", "")
    expect((bar.querySelector(".ud-progress-indicator") as HTMLElement).style.inlineSize).toBe("")
  })

  it("can be named by visible words", () => {
    render(
      <>
        <p id="words">18 of 24</p>
        <Progress aria-labelledby="words" value={18} max={24} />
      </>,
    )
    expect(screen.getByRole("progressbar", { name: "18 of 24" })).toBeInTheDocument()
  })
})

// Keeps React in scope for the JSX transform of older tooling.
void React
