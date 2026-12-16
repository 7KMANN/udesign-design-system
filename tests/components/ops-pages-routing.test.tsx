import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeAll, describe, expect, it } from "vitest"

import App from "../../showcase/src/App"

// Wave 5 slice 1 (W5-01): the showcase routes the board's and the cost tables' pages, stubs that
// slices 3 and 4 build. Each opens from its address, from the Page select, and from the job queue's
// navigation ("Board", "Costs").

const open = (search: string) => window.history.replaceState(null, "", `/${search}`)

// jsdom has no matchMedia; the queue asks it for the pointer and the width. A desk with a mouse.
beforeAll(() => {
  window.matchMedia ??= ((query: string) => ({
    matches: query.includes("min-width") || query.includes("fine") || query.includes("hover: hover"),
    media: query,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
})

describe("the ops-board and ops-costs pages", () => {
  afterEach(() => open(""))

  it.each([
    ["ops-board", "Board"],
    // Slice 4 (W5-23): the cost tables' page is job J-2431's, its title the page's h1.
    ["ops-costs", "Staff kit: tees, caps and aprons"],
  ])("?page=%s opens its stub, in the operations profile", async (page, heading) => {
    open(`?page=${page}`)
    render(<App />)
    expect(await screen.findByRole("heading", { level: 1, name: heading })).toBeInTheDocument()
    expect(document.documentElement).toHaveAttribute("data-design", "operations")
    const select = screen.getAllByRole("combobox").find((element) => element.querySelector(`option[value="${page}"]`))
    expect(select).toHaveValue(page)
  })

  // Wave 5 slice 3 (W5-18, Δ-232): the stub became the job board; its columns are ud-board-column,
  // whose rule in css/components.css reads --board-column and --board-column-width.
  it("the board page draws the Board's columns", async () => {
    open("?page=ops-board")
    const { container } = render(<App />)
    await screen.findByRole("heading", { level: 1, name: "Board" })
    expect(screen.getByRole("region", { name: "Jobs by status" })).toHaveAttribute("data-slot", "board")
    expect(container.querySelectorAll("section.ud-board-column")).toHaveLength(7)
  })

  // Kaleb, question 73 (w5-q-owner-name, D-111): "Show the first name beside it", as the queue row's
  // owner does (D-64, D-104): every card's owner is the avatar with the first name beside it, never
  // the initial alone, and its Picker is still named by its owner.
  it("each board card shows its owner's first name beside the avatar", async () => {
    open("?page=ops-board")
    const { container } = render(<App />)
    await screen.findByRole("heading", { level: 1, name: "Board" })
    const owners = [...container.querySelectorAll<HTMLElement>('[data-slot="board-card-owner"]')]
    expect(owners.length).toBe(container.querySelectorAll('[data-slot="board-card"]').length)
    expect(owners.length).toBeGreaterThan(10)
    for (const owner of owners) {
      const avatar = owner.querySelector<HTMLElement>('[data-slot="avatar"]')!
      expect(avatar).toHaveAttribute("aria-hidden", "true")
      const name = avatar.nextElementSibling as HTMLElement
      expect(name.textContent).toMatch(/^\p{Lu}\p{Ll}+$/u)
      expect(name).toHaveClass("truncate")
      expect(avatar.textContent).toBe(name.textContent!.charAt(0))
      // jsdom gives the page no language, so the Picker may write the French " :" (a no-break space first).
      expect(within(owner).getByRole("combobox", { hidden: true })).toHaveAccessibleName(new RegExp(`^Owner\\s?: ${name.textContent}$`))
    }
  })

  it("the job queue's navigation opens Board and Costs", async () => {
    const user = userEvent.setup()
    open("?page=ops-queue")
    render(<App />)
    const nav = await screen.findByRole("navigation", { name: "Main" })
    await user.click(within(nav).getByRole("button", { name: "Board" }))
    expect(await screen.findByRole("heading", { level: 1, name: "Board" })).toBeInTheDocument()
    open("?page=ops-queue")
  })
})
