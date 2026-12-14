import * as React from "react"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import axe from "axe-core"
import { describe, expect, it, vi } from "vitest"

import { Pagination, paginationRange } from "@/components/ui/pagination"

// Pagination (W3-12, D-95 proposed; Kaleb, 2026-12-12: "Previous, Page 5 of 12, Next
// (Recommended)"). It writes ud-pagination's markup, so the static rules (one line under 768px, the
// numbers from 768px, the current page on the selected role) style both; the widths are measured in
// the browser: tests/e2e/data-table.spec.ts and the workbench's pagination page.

describe("paginationRange", () => {
  it("shows every page up to seven, then the ends, the current page's neighbours and the gaps", () => {
    expect(paginationRange(1, 1)).toEqual([1])
    expect(paginationRange(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7])
    expect(paginationRange(5, 12)).toEqual([1, "gap", 4, 5, 6, "gap", 12])
    expect(paginationRange(1, 12)).toEqual([1, 2, "gap", 12])
    expect(paginationRange(12, 12)).toEqual([1, "gap", 11, 12])
    expect(paginationRange(0, 0)).toEqual([])
  })

  it("never hides a single page behind a gap", () => {
    // From 4 the gap before would hide only 2, so 2 shows; from 9 of 12 the gap after hides only 11.
    expect(paginationRange(4, 12)).toEqual([1, 2, 3, 4, 5, "gap", 12])
    expect(paginationRange(9, 12)).toEqual([1, "gap", 8, 9, 10, 11, 12])
    for (let count = 8; count <= 30; count += 1) {
      for (let page = 1; page <= count; page += 1) {
        const range = paginationRange(page, count)
        range.forEach((item, index) => {
          if (item !== "gap") return
          const before = range[index - 1] as number
          const after = range[index + 1] as number
          expect(after - before, `${page} of ${count}`).toBeGreaterThan(2)
        })
      }
    }
  })
})

describe("Pagination", () => {
  it("writes the ud-pagination markup: the ends, the numbers, the gaps and the phone line", () => {
    render(<Pagination page={5} pageCount={12} onPageChange={() => undefined} />)
    const nav = screen.getByRole("navigation", { name: "Pagination" })
    expect(nav).toHaveClass("ud-pagination")
    expect(nav).toHaveAttribute("data-slot", "pagination")
    const children = [...nav.children]
    expect(children[0]).toHaveClass("ud-pagination-prev")
    expect(children[0]).toHaveTextContent("Précédent")
    expect(children.at(-1)).toHaveClass("ud-pagination-next")
    expect(children.at(-1)).toHaveTextContent("Suivant")
    expect(children.at(-2)).toHaveClass("ud-pagination-page")
    expect(children.at(-2)).toHaveTextContent("Page 5 sur 12")
    expect(nav.querySelectorAll(':scope > span[aria-hidden="true"]')).toHaveLength(2)
    expect(within(nav).getByRole("button", { name: "5" })).toHaveAttribute("aria-current", "page")
    expect(within(nav).getAllByRole("button").map((button) => button.textContent)).toEqual(["Précédent", "1", "4", "5", "6", "12", "Suivant"])
  })

  it("changes the page in place with buttons; the current page and a closed end do nothing", async () => {
    const onPageChange = vi.fn()
    const user = userEvent.setup()
    render(<Pagination page={1} pageCount={3} onPageChange={onPageChange} />)
    const previous = screen.getByRole("button", { name: "Précédent" })
    expect(previous).toHaveAttribute("aria-disabled", "true")
    expect(previous).toHaveAttribute("type", "button")
    await user.click(previous)
    await user.click(screen.getByRole("button", { name: "1" }))
    expect(onPageChange).not.toHaveBeenCalled()
    await user.click(screen.getByRole("button", { name: "Suivant" }))
    await user.click(screen.getByRole("button", { name: "3" }))
    expect(onPageChange.mock.calls).toEqual([[2], [3]])
  })

  it("writes links with href; a closed end is a link with no address", () => {
    render(<Pagination page={3} pageCount={3} href={(page) => `?page=${page}`} />)
    const nav = screen.getByRole("navigation")
    const next = nav.querySelector(".ud-pagination-next")!
    expect(next.tagName).toBe("A")
    expect(next).not.toHaveAttribute("href")
    expect(next).toHaveAttribute("aria-disabled", "true")
    expect(screen.getByRole("link", { name: "Précédent" })).toHaveAttribute("href", "?page=2")
    expect(screen.getByRole("link", { name: "3" })).toHaveAttribute("aria-current", "page")
  })

  it("speaks the nearest lang, and takes a name for what it pages", () => {
    render(
      <div lang="en">
        <Pagination page={5} pageCount={12} onPageChange={() => undefined} label="Catalog pages" />
      </div>,
    )
    const nav = screen.getByRole("navigation", { name: "Catalog pages" })
    expect(within(nav).getByRole("button", { name: "Previous" })).toBeInTheDocument()
    expect(within(nav).getByRole("button", { name: "Next" })).toBeInTheDocument()
    expect(nav.querySelector(".ud-pagination-page")).toHaveTextContent("Page 5 of 12")
  })

  it("keeps the page inside 1 to pageCount", () => {
    render(<Pagination page={40} pageCount={4} onPageChange={() => undefined} />)
    expect(screen.getByRole("button", { name: "4" })).toHaveAttribute("aria-current", "page")
    expect(screen.getByRole("button", { name: "Suivant" })).toHaveAttribute("aria-disabled", "true")
  })

  it("renders without axe violations, as buttons and as links", async () => {
    const { container } = render(
      <main>
        <Pagination page={5} pageCount={12} onPageChange={() => undefined} label="Pages des travaux" />
        <Pagination page={1} pageCount={4} href={(page) => `?page=${page}`} label="Pages du catalogue" />
      </main>,
    )
    expect((await axe.run(container)).violations).toEqual([])
  })

  it("forwards its ref to the nav", () => {
    const ref = React.createRef<HTMLElement>()
    render(<Pagination ref={ref} page={1} pageCount={2} />)
    expect(ref.current?.tagName).toBe("NAV")
  })
})
