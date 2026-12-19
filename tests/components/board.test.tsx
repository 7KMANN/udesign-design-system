import * as React from "react"
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import axe from "axe-core"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Board, BoardCard, BoardColumn, DRAG_HOLD_MS, DRAG_THRESHOLD, type BoardMove } from "@/components/ui/board"
import { moveValue, type BoardColumnLayout, type BoardWords } from "@/components/ui/board-core"
import { LONG_PRESS_MS } from "@/components/ui/list-row"
import { MenuItem } from "@/components/ui/menu"
import { Picker } from "@/components/ui/picker"

// Board (W5-16; D-111 and Δ-231 proposed). Roles and names, the counts, one Tab stop, the keyboard
// move with its words and onMove, the focus after a move, S, A, the menu path and a locked card.
// The pointer drag, the snap at 375 and the engines are measured in a browser: tests/e2e/board.spec.ts.

const TITLES: Record<string, string> = {
  "J-1": "24 casquettes brodées",
  "J-2": "48 t-shirts DTF",
  "J-3": "60 tuques",
  "J-4": "36 cotons ouatés",
  "J-5": "12 polos",
}
const START: BoardColumnLayout[] = [
  { column: "todo", values: ["J-1", "J-2"] },
  { column: "doing", values: ["J-3", "J-4", "J-5"] },
  { column: "done", values: [] },
]
const LABELS: Record<string, string> = { todo: "À faire", doing: "En production", done: "Prêt" }

function Production({
  onMove = () => undefined,
  onOpen = () => undefined,
  locked = [],
  start = START,
  ownerOpen,
  ownerDrawn,
  limit = 2,
}: {
  onMove?: (move: BoardMove) => void
  onOpen?: (value: string) => void
  locked?: string[]
  start?: BoardColumnLayout[]
  ownerOpen?: (value: string, open: boolean) => void
  /** Each time a card draws its owner: the card rendered. */
  ownerDrawn?: (value: string) => void
  limit?: number
}) {
  const [layout, setLayout] = React.useState(start)
  return (
    <div lang="fr">
      <Board
        label="Production"
        onMove={(move) => {
          onMove(move)
          setLayout((current) => moveValue(current, { value: move.value, to: move.to, index: move.index }))
        }}
        onOpen={(value) => onOpen(value)}
      >
        {layout.map((column) => (
          <BoardColumn key={column.column} value={column.column} label={LABELS[column.column]} limit={column.column === "doing" ? limit : undefined}>
            {column.values.map((value) => (
              <BoardCard
                key={value}
                value={value}
                title={TITLES[value]}
                locked={locked.includes(value)}
                meta={<span>ven. 18 déc.</span>}
                owner={(control) => (
                  ownerDrawn?.(value),
                  <Picker
                    label="Responsable"
                    trigger="ghost"
                    items={[{ value: "Maya", label: "Maya" }, { value: "Léo", label: "Léo" }]}
                    value="Maya"
                    open={control.open}
                    onOpenChange={(next) => {
                      ownerOpen?.(value, next)
                      control.onOpenChange(next)
                    }}
                    finalFocus={control.finalFocus}
                  />
                )}
              />
            ))}
          </BoardColumn>
        ))}
      </Board>
    </div>
  )
}

const titleOf = (value: string) => screen.getByRole("button", { name: TITLES[value] })
const said = () => document.querySelector('[data-slot="board-announcer"]')?.textContent?.replace(/ $/, "") ?? ""
const columnOf = (value: string) => titleOf(value).closest<HTMLElement>('[data-slot="board-column"]')?.dataset.value

afterEach(() => {
  document.documentElement.removeAttribute("data-single-keys")
  document.documentElement.removeAttribute("data-theme")
})

describe("Board: what it says", () => {
  it("is a region; each column a section named by its heading, with its count in words; the cards a list", () => {
    render(<Production />)
    expect(screen.getByRole("region", { name: "Production" })).toBeInTheDocument()
    expect(screen.getByRole("heading", { level: 2, name: "À faire, 2 commandes" })).toBeInTheDocument()
    // Over the advisory limit: the words say it full, the eye reads "3 / 2" and "Plein".
    const doing = screen.getByRole("heading", { level: 2, name: "En production, 3 commandes sur 2, plein" })
    const column = doing.closest("section")!
    expect(column).toHaveAttribute("aria-labelledby", doing.id)
    const limit = column.querySelector(".ud-board-limit")!
    expect(limit).toHaveAttribute("aria-hidden", "true")
    expect(limit).toHaveAttribute("data-over")
    expect(limit.textContent).toBe("3 / 2Plein")
    expect(within(column).getByRole("list")).toBeInTheDocument()
    expect(within(column).getAllByRole("listitem")).toHaveLength(3)
    // The empty column says so.
    expect(screen.getByText("Aucune commande")).toBeInTheDocument()
  })

  it("marks the limit in ink when the column is at it", () => {
    render(<Production limit={3} />)
    const limit = screen.getByRole("heading", { name: "En production, 3 commandes sur 3" }).closest("section")!.querySelector(".ud-board-limit")!
    expect(limit).toHaveAttribute("data-at")
    expect(limit).not.toHaveAttribute("data-over")
  })

  it("points every title at the one instruction", () => {
    render(<Production />)
    const instruction = screen.getByText("Espace pour soulever, flèches pour déplacer, Espace pour déposer, Échap pour annuler. S pour changer de colonne.")
    for (const value of Object.keys(TITLES)) expect(titleOf(value).getAttribute("aria-describedby")).toContain(instruction.id)
    expect(document.querySelectorAll('[role="status"][data-slot="board-announcer"]')).toHaveLength(1)
  })

  it("speaks English under an English lang", () => {
    render(
      <div lang="en">
        <Board label="Jobs" onMove={() => undefined}>
          <BoardColumn value="a" label="To do" limit={1}>
            <BoardCard value="x" title="One" />
            <BoardCard value="y" title="Two" />
          </BoardColumn>
        </Board>
      </div>,
    )
    expect(screen.getByRole("heading", { name: "To do, 2 of 1 jobs, full" })).toBeInTheDocument()
    expect(screen.getByText("Space to lift, arrows to move, Space to drop, Escape to cancel. S to change column.")).toBeInTheDocument()
  })

  it("passes axe in both themes", async () => {
    const { container } = render(<Production />)
    for (const theme of ["light", "dark"]) {
      document.documentElement.setAttribute("data-theme", theme)
      const result = await axe.run(container, { rules: { region: { enabled: false } } })
      expect(result.violations.map((violation) => `${theme} ${violation.id}`)).toEqual([])
    }
  })
})

describe("Board: one Tab stop and the highlight", () => {
  it("gives the cards one Tab stop, which follows the keys", async () => {
    const user = userEvent.setup()
    render(<Production />)
    const stops = () => Object.keys(TITLES).filter((value) => titleOf(value).tabIndex === 0)
    expect(stops()).toEqual(["J-1"])
    // A column's own buttons keep their Tab stops (slice's reading of WCAG 2.1.1): the first column's
    // "•••" comes before its cards.
    await user.tab()
    expect(screen.getByRole("button", { name: "Actions pour la colonne À faire" })).toHaveFocus()
    await user.tab()
    expect(titleOf("J-1")).toHaveFocus()
    await user.keyboard("j")
    expect(titleOf("J-2")).toHaveFocus()
    expect(stops()).toEqual(["J-2"])
    await user.keyboard("{ArrowRight}")
    expect(titleOf("J-4")).toHaveFocus()
    await user.keyboard("{End}")
    expect(titleOf("J-5")).toHaveFocus()
    await user.keyboard("k")
    expect(titleOf("J-4")).toHaveFocus()
    await user.keyboard("{Home}")
    expect(titleOf("J-3")).toHaveFocus()
    await user.keyboard("{ArrowLeft}")
    expect(titleOf("J-1")).toHaveFocus()
    await user.keyboard("{Control>}{End}{/Control}")
    expect(titleOf("J-5")).toHaveFocus()
    await user.keyboard("{Control>}{Home}{/Control}")
    expect(titleOf("J-1")).toHaveFocus()
    // The card's own controls are reached by keys, never by Tab.
    expect(screen.getAllByRole("button", { name: /Plus d'actions pour/ }).every((button) => button.tabIndex === -1)).toBe(true)
  })

  // Δ-248: the highlight and the Tab stop are the focus store's, each card reading its own part, so a
  // focus change draws the card it leaves and the one it reaches, not the whole board (it took about
  // 160ms of a development build's press on the showcase's board, before the armed ring).
  it("a focus change draws the card it leaves and the one it reaches, not every card", async () => {
    const user = userEvent.setup()
    const drawn: string[] = []
    render(<Production ownerDrawn={(value) => drawn.push(value)} />)
    await user.tab()
    await user.tab()
    expect(titleOf("J-1")).toHaveFocus()
    drawn.length = 0
    await user.keyboard("j")
    expect(titleOf("J-2")).toHaveFocus()
    expect([...new Set(drawn)].sort()).toEqual(["J-1", "J-2"])
    // A press on a card that has not the focus yet: the same two.
    drawn.length = 0
    await user.click(titleOf("J-4"))
    expect(titleOf("J-4")).toHaveFocus()
    expect([...new Set(drawn)].sort()).toEqual(["J-2", "J-4"])
  })

  it("opens with Enter, O and a click", async () => {
    const user = userEvent.setup()
    const onOpen = vi.fn()
    render(<Production onOpen={onOpen} />)
    await user.click(titleOf("J-2"))
    expect(onOpen).toHaveBeenLastCalledWith("J-2")
    titleOf("J-1").focus()
    await user.keyboard("{Enter}")
    expect(onOpen).toHaveBeenLastCalledWith("J-1")
    await user.keyboard("j")
    await user.keyboard("o")
    expect(onOpen).toHaveBeenLastCalledWith("J-2")
  })

  it("turns J, K, O and S off with single keys off; the arrows stay", async () => {
    const user = userEvent.setup()
    document.documentElement.setAttribute("data-single-keys", "off")
    render(<Production />)
    titleOf("J-1").focus()
    await user.keyboard("j")
    expect(titleOf("J-1")).toHaveFocus()
    await user.keyboard("{ArrowDown}")
    expect(titleOf("J-2")).toHaveFocus()
  })
})

describe("Board: the keyboard move", () => {
  it("lifts with Space, moves the slot with the arrows, drops with Space and says each step", async () => {
    const user = userEvent.setup()
    const onMove = vi.fn()
    const onOpen = vi.fn()
    render(<Production onMove={onMove} onOpen={onOpen} />)
    titleOf("J-2").focus()
    await user.keyboard(" ")
    expect(said()).toBe("48 t-shirts DTF soulevée. À faire, position 2 sur 2.")
    expect(screen.getByRole("region", { name: "Production" })).toHaveAttribute("data-lifted")
    await user.keyboard("{ArrowUp}")
    expect(said()).toBe("À faire, position 1 sur 2.")
    await user.keyboard("{ArrowRight}")
    expect(said()).toBe("En production, position 1 sur 4.")
    await user.keyboard("{ArrowDown}")
    expect(said()).toBe("En production, position 2 sur 4.")
    await user.keyboard(" ")
    expect(onMove).toHaveBeenCalledWith({ value: "J-2", from: "todo", to: "doing", index: 1, via: "keyboard" })
    expect(said()).toBe("Déplacée vers En production, position 2.")
    // The card is drawn at its new place, and the focus followed it there; Space did not open it.
    await waitFor(() => expect(columnOf("J-2")).toBe("doing"))
    expect(titleOf("J-2")).toHaveFocus()
    expect(onOpen).not.toHaveBeenCalled()
    expect(screen.getByRole("region", { name: "Production" })).not.toHaveAttribute("data-lifted")
  })

  it("drops with Enter, and takes a folded or empty column at its top", async () => {
    const user = userEvent.setup()
    const onMove = vi.fn()
    render(<Production onMove={onMove} />)
    titleOf("J-5").focus()
    await user.keyboard(" {ArrowRight}")
    expect(said()).toBe("Prêt, position 1 sur 1.")
    await user.keyboard("{Enter}")
    expect(onMove).toHaveBeenCalledWith({ value: "J-5", from: "doing", to: "done", index: 0, via: "keyboard" })
    await waitFor(() => expect(columnOf("J-5")).toBe("done"))
  })

  it("cancels with Escape, Tab or a press: nothing moves", async () => {
    const user = userEvent.setup()
    const onMove = vi.fn()
    render(<Production onMove={onMove} />)
    titleOf("J-1").focus()
    await user.keyboard(" {ArrowRight}{Escape}")
    expect(said()).toBe("Déplacement annulé.")
    expect(screen.getByRole("region", { name: "Production" })).not.toHaveAttribute("data-lifted")
    await user.keyboard(" {ArrowDown}")
    await user.tab()
    expect(said()).toBe("Déplacement annulé.")
    titleOf("J-1").focus()
    await user.keyboard(" ")
    fireEvent.pointerDown(document.body)
    expect(said()).toBe("Déplacement annulé.")
    expect(onMove).not.toHaveBeenCalled()
    expect(columnOf("J-1")).toBe("todo")
  })

  it("says a drop at the same place is cancelled and calls nothing", async () => {
    const user = userEvent.setup()
    const onMove = vi.fn()
    render(<Production onMove={onMove} />)
    titleOf("J-3").focus()
    await user.keyboard("  ")
    expect(said()).toBe("Déplacement annulé.")
    expect(onMove).not.toHaveBeenCalled()
  })

  it("does not lift a locked card, and says why", async () => {
    const user = userEvent.setup()
    const onMove = vi.fn()
    render(<Production onMove={onMove} locked={["J-1"]} />)
    expect(screen.getByRole("img", { name: "Verrouillée" })).toBeInTheDocument()
    titleOf("J-1").focus()
    await user.keyboard(" ")
    expect(said()).toBe("24 casquettes brodées est verrouillée.")
    expect(screen.getByRole("region", { name: "Production" })).not.toHaveAttribute("data-lifted")
    expect(onMove).not.toHaveBeenCalled()
    await user.keyboard("s")
    expect(said()).toBe("24 casquettes brodées est verrouillée.")
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
  })
})

// Kaleb's change on w5-board-drag (2026-12-16, Δ-247): "the selection ring should appear when you long
// press so as soon as the click is long enough to be a move then it appears not when yo ustart moing".
// A mouse or pen held still for DRAG_HOLD_MS arms the card (data-armed, the lifted ring in place) with
// no copy yet; a touch shows the copy and its ring at the long press. Neither waits for a move. The
// look itself (the ring, forced colours, reduced motion) is measured in a browser: tests/e2e/board.ts.
describe("Board: the ring shows once a press is long enough to be a move", () => {
  /** A primary pointer event (jsdom has no PointerEvent), sent from the target up to the window. */
  const pointer = (type: string, target: Element, { pointerType = "mouse", x = 20, y = 20 } = {}) => {
    const event = new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, clientX: x, clientY: y })
    Object.defineProperty(event, "pointerType", { value: pointerType })
    Object.defineProperty(event, "isPrimary", { value: true })
    Object.defineProperty(event, "pointerId", { value: 1 })
    act(() => {
      target.dispatchEvent(event)
    })
  }
  const wait = (ms: number) =>
    act(() => {
      vi.advanceTimersByTime(ms)
    })
  const cardOf = (value: string) => titleOf(value).closest<HTMLElement>('[data-slot="board-card"]')!
  const copy = () => document.querySelector("[data-drag-copy]")
  const elementFromPoint = document.elementFromPoint

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] })
    // jsdom draws nothing: no point is over a column, so a lifted card aims at none.
    document.elementFromPoint = () => null
  })
  afterEach(() => {
    vi.useRealTimers()
    document.elementFromPoint = elementFromPoint
    document.querySelectorAll("[data-drag-copy]").forEach((node) => node.remove())
  })

  it("holds the hold near 200ms, above the 4px threshold's click and under the touch's long press", () => {
    expect(DRAG_THRESHOLD).toBe(4)
    expect(DRAG_HOLD_MS).toBeGreaterThanOrEqual(150)
    expect(DRAG_HOLD_MS).toBeLessThanOrEqual(200)
    expect(DRAG_HOLD_MS).toBeLessThan(LONG_PRESS_MS)
  })

  for (const pointerType of ["mouse", "pen"]) {
    it(`${pointerType}: held still for DRAG_HOLD_MS, the card wears the ring with no copy; released, it opens`, () => {
      const onOpen = vi.fn()
      render(<Production onOpen={onOpen} />)
      pointer("pointerdown", titleOf("J-1"), { pointerType })
      wait(DRAG_HOLD_MS - 1)
      expect(cardOf("J-1")).not.toHaveAttribute("data-armed")
      wait(1)
      expect(cardOf("J-1")).toHaveAttribute("data-armed", "")
      expect(document.querySelectorAll("[data-armed]")).toHaveLength(1)
      expect(copy()).toBeNull()
      expect(cardOf("J-1")).not.toHaveAttribute("data-moving-origin")
      // The mark is the card's own, not React's: a render of the board while it is held leaves it.
      act(() => titleOf("J-2").focus())
      expect(cardOf("J-2")).toHaveAttribute("data-highlighted", "")
      expect(cardOf("J-1")).toHaveAttribute("data-armed", "")
      // Released where it was: still a click, which opens the card.
      pointer("pointerup", titleOf("J-1"), { pointerType })
      expect(cardOf("J-1")).not.toHaveAttribute("data-armed")
      fireEvent.click(titleOf("J-1"), { detail: 1 })
      expect(onOpen).toHaveBeenCalledWith("J-1")
    })
  }

  it("a quick click shows nothing new and opens the card", () => {
    const onOpen = vi.fn()
    render(<Production onOpen={onOpen} />)
    pointer("pointerdown", titleOf("J-2"))
    wait(DRAG_HOLD_MS / 2)
    expect(document.querySelector("[data-armed]")).toBeNull()
    pointer("pointerup", titleOf("J-2"))
    fireEvent.click(titleOf("J-2"), { detail: 1 })
    expect(onOpen).toHaveBeenCalledWith("J-2")
    wait(LONG_PRESS_MS)
    expect(document.querySelector("[data-armed]")).toBeNull()
    expect(copy()).toBeNull()
  })

  it("armed, a move past 4px lifts it as before: the copy takes the ring, the card's place stays empty", () => {
    const onOpen = vi.fn()
    const onMove = vi.fn()
    render(<Production onOpen={onOpen} onMove={onMove} />)
    pointer("pointerdown", titleOf("J-3"))
    wait(DRAG_HOLD_MS)
    expect(cardOf("J-3")).toHaveAttribute("data-armed", "")
    pointer("pointermove", titleOf("J-3"), { x: 20 + DRAG_THRESHOLD - 1, y: 20 })
    expect(copy()).toBeNull()
    pointer("pointermove", titleOf("J-3"), { x: 20 + DRAG_THRESHOLD + 2, y: 20 })
    expect(copy()).not.toBeNull()
    expect(cardOf("J-3")).toHaveAttribute("data-moving-origin", "")
    expect(cardOf("J-3")).not.toHaveAttribute("data-armed")
    // Dropped over no column: cancelled, and the drag's click opens nothing.
    pointer("pointerup", titleOf("J-3"))
    fireEvent.click(titleOf("J-3"), { detail: 1 })
    expect(onMove).not.toHaveBeenCalled()
    expect(onOpen).not.toHaveBeenCalled()
    expect(copy()).toBeNull()
  })

  it("a move past 4px before the hold lifts at once, as before, and never arms the card", () => {
    render(<Production />)
    pointer("pointerdown", titleOf("J-4"))
    wait(DRAG_HOLD_MS / 2)
    pointer("pointermove", titleOf("J-4"), { x: 30, y: 20 })
    expect(copy()).not.toBeNull()
    wait(DRAG_HOLD_MS)
    expect(document.querySelector("[data-armed]")).toBeNull()
    pointer("pointerup", titleOf("J-4"))
  })

  it("touch: nothing at the mouse's hold; at the long press the copy and its ring, with no move", () => {
    const onMove = vi.fn()
    const onOpen = vi.fn()
    render(<Production onMove={onMove} onOpen={onOpen} />)
    pointer("pointerdown", titleOf("J-1"), { pointerType: "touch" })
    wait(DRAG_HOLD_MS)
    expect(document.querySelector("[data-armed]")).toBeNull()
    expect(copy()).toBeNull()
    wait(LONG_PRESS_MS - DRAG_HOLD_MS - 1)
    expect(copy()).toBeNull()
    wait(1)
    expect(copy()).not.toBeNull()
    expect(cardOf("J-1")).toHaveAttribute("data-moving-origin", "")
    // Lifted where it was: nothing moves and nothing opens.
    pointer("pointerup", titleOf("J-1"), { pointerType: "touch" })
    fireEvent.click(titleOf("J-1"), { detail: 1 })
    expect(copy()).toBeNull()
    expect(onMove).not.toHaveBeenCalled()
    expect(onOpen).not.toHaveBeenCalled()
  })

  it("never arms a locked card, nor a press on a card's owner or its \"•••\"", () => {
    render(<Production locked={["J-1"]} />)
    pointer("pointerdown", titleOf("J-1"))
    wait(DRAG_HOLD_MS)
    expect(document.querySelector("[data-armed]")).toBeNull()
    pointer("pointerup", titleOf("J-1"))
    const more = within(cardOf("J-2")).getByRole("button", { name: /Plus d'actions pour/ })
    pointer("pointerdown", more)
    wait(DRAG_HOLD_MS)
    expect(document.querySelector("[data-armed]")).toBeNull()
    pointer("pointerup", more)
  })
})

describe("Board: S, A and the menu", () => {
  it("S picks a column, and the card lands at its top", async () => {
    const user = userEvent.setup()
    const onMove = vi.fn()
    render(<Production onMove={onMove} />)
    titleOf("J-1").focus()
    await user.keyboard("s")
    const list = await screen.findByRole("listbox")
    await user.click(within(list).getByRole("option", { name: "Prêt" }))
    expect(onMove).toHaveBeenCalledWith({ value: "J-1", from: "todo", to: "done", index: 0, via: "keyboard" })
    await waitFor(() => expect(columnOf("J-1")).toBe("done"))
    await waitFor(() => expect(titleOf("J-1")).toHaveFocus())
  })

  it("A opens the card's owner", async () => {
    const user = userEvent.setup()
    const ownerOpen = vi.fn()
    render(<Production ownerOpen={ownerOpen} />)
    titleOf("J-1").focus()
    await user.keyboard("j")
    await user.keyboard("a")
    expect(await screen.findByRole("listbox")).toBeInTheDocument()
    expect(document.querySelector('[data-value="J-2"] [data-slot="picker"]')).toHaveAttribute("aria-expanded", "true")
  })

  it("Shift+F10 opens the card's menu; En bas de la colonne reorders it", async () => {
    const user = userEvent.setup()
    const onMove = vi.fn()
    render(<Production onMove={onMove} />)
    titleOf("J-3").focus()
    await user.keyboard("{Shift>}{F10}{/Shift}")
    const menu = await screen.findByRole("menu", { name: "Plus d'actions pour 60 tuques" })
    expect(within(menu).getByRole("menuitem", { name: "En haut de la colonne" })).toHaveAttribute("aria-disabled", "true")
    await user.click(within(menu).getByRole("menuitem", { name: "En bas de la colonne" }))
    expect(onMove).toHaveBeenLastCalledWith({ value: "J-3", from: "doing", to: "doing", index: 2, via: "menu" })
    await waitFor(() => expect(document.querySelectorAll('[data-value="doing"] [data-slot="board-card"]')[2]).toHaveAttribute("data-value", "J-3"))
  })

  it("the card's \"•••\" opens the same menu with a press: Déplacer vers… lists the columns", async () => {
    const user = userEvent.setup()
    const onMove = vi.fn()
    render(<Production onMove={onMove} />)
    await user.click(screen.getByRole("button", { name: "Plus d'actions pour 24 casquettes brodées" }))
    const next = await screen.findByRole("menu", { name: "Plus d'actions pour 24 casquettes brodées" })
    await user.click(within(next).getByRole("menuitem", { name: "Déplacer vers…" }))
    const columns = await screen.findByRole("menu", { name: "Déplacer vers…" })
    expect(within(columns).getByRole("menuitem", { name: "À faire" })).toHaveAttribute("aria-disabled", "true")
    // The parent menu takes no pointer while its submenu is open (Base UI's hover guard): a click, not a pointer path.
    fireEvent.click(within(columns).getByRole("menuitem", { name: "En production" }))
    expect(onMove).toHaveBeenLastCalledWith({ value: "J-1", from: "todo", to: "doing", index: 0, via: "menu" })
    await waitFor(() => expect(columnOf("J-1")).toBe("doing"))
  })

  it("disables the moves of a locked card in its menu", async () => {
    const user = userEvent.setup()
    render(<Production locked={["J-4"]} />)
    await user.click(screen.getByRole("button", { name: "Plus d'actions pour 36 cotons ouatés" }))
    const menu = await screen.findByRole("menu")
    for (const name of ["Déplacer vers…", "En haut de la colonne", "En bas de la colonne"]) {
      expect(within(menu).getByRole("menuitem", { name })).toHaveAttribute("aria-disabled", "true")
    }
  })
})

describe("Board: the columns", () => {
  // v5.2.0 (the board's trivia line): at 1280 the fourth column was cut with no sign that the board
  // scrolls. The board marks the end that hides columns (overflow-edges.ts), and that end fades.
  it("marks the end that hides columns, so it fades", async () => {
    const width = vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(function (this: HTMLElement) {
      return this.classList.contains("ud-board") ? 1200 : 0
    })
    const client = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (this: HTMLElement) {
      return this.classList.contains("ud-board") ? 900 : 0
    })
    render(<Production />)
    const board = screen.getByRole("region", { name: /Production/ })
    expect(board).toHaveClass("ud-board")
    await waitFor(() => expect(board).toHaveAttribute("data-overflow-end"))
    expect(board).not.toHaveAttribute("data-overflow-start")
    width.mockRestore()
    client.mockRestore()
  })

  it("folds a column to a strip that says its count and opens again", async () => {
    const user = userEvent.setup()
    const onCollapsedChange = vi.fn()
    function Folding() {
      const [collapsed, setCollapsed] = React.useState(false)
      return (
        <div lang="fr">
          <Board label="Production">
            <BoardColumn
              value="done"
              label="Livrées"
              collapsed={collapsed}
              onCollapsedChange={(next) => {
                onCollapsedChange(next)
                setCollapsed(next)
              }}
            >
              <BoardCard value="x" title="Une" />
              <BoardCard value="y" title="Deux" />
            </BoardColumn>
          </Board>
        </div>
      )
    }
    render(<Folding />)
    await user.click(screen.getByRole("button", { name: "Actions pour la colonne Livrées" }))
    await user.click(await screen.findByRole("menuitem", { name: "Replier" }))
    expect(onCollapsedChange).toHaveBeenLastCalledWith(true)
    const strip = await screen.findByRole("button", { name: "Livrées, 2 commandes, déplier" })
    expect(strip).toHaveAttribute("aria-expanded", "false")
    expect(strip.closest("section")).toHaveAttribute("data-collapsed")
    await user.click(strip)
    expect(onCollapsedChange).toHaveBeenLastCalledWith(false)
    expect(screen.getByRole("button", { name: "Une" })).toBeInTheDocument()
  })

  it("shows three skeleton cards while loading, and the page's header buttons", () => {
    render(
      <Board label="Production">
        <BoardColumn value="a" label="Expédition" loading actions={<button type="button">Nouvelle commande</button>} sum="38 pièces" />
      </Board>,
    )
    const column = screen.getByRole("heading", { name: /Expédition/ }).closest("section")!
    expect(column).toHaveAttribute("aria-busy", "true")
    expect(column.querySelectorAll('[data-slot="board-card-loading"]')).toHaveLength(3)
    expect(within(column).getByRole("button", { name: "Nouvelle commande" })).toBeInTheDocument()
    expect(within(column).getByText("38 pièces")).toBeInTheDocument()
  })

  it("keeps a column's buttons out of the card keys", async () => {
    const user = userEvent.setup()
    render(<Production />)
    const more = screen.getByRole("button", { name: "Actions pour la colonne À faire" })
    more.focus()
    await user.keyboard("{ArrowDown}")
    // The arrows on a column's own button do not jump into the cards.
    expect(titleOf("J-1")).not.toHaveFocus()
    await act(async () => undefined)
  })
})

// The skeptic's pass on wave 5 (fix list items 2, 3, 4 and 23): where the focus goes when the card or
// the button that had it is drawn again, and J and K from outside the board.
describe("Board: the focus stays on the board", () => {
  it("hands the focus to the highlighted card's title when the page draws that card again (Ctrl+Z put it back)", async () => {
    let setLayout: React.Dispatch<React.SetStateAction<BoardColumnLayout[]>> = () => undefined
    function Remount() {
      const [layout, set] = React.useState(START)
      setLayout = set
      return (
        <div lang="fr">
          <Board label="Production">
            {layout.map((column) => (
              <BoardColumn key={column.column} value={column.column} label={LABELS[column.column]}>
                {column.values.map((value) => (
                  <BoardCard key={value} value={value} title={TITLES[value]} />
                ))}
              </BoardColumn>
            ))}
          </Board>
        </div>
      )
    }
    render(<Remount />)
    titleOf("J-1").focus()
    expect(titleOf("J-1")).toHaveFocus()
    // The page moves it (an undo): a new element in another column.
    act(() => setLayout((current) => moveValue(current, { value: "J-1", to: "done", index: 0 })))
    await waitFor(() => expect(columnOf("J-1")).toBe("done"))
    expect(titleOf("J-1")).toHaveFocus()
  })

  it("leaves the focus where the person put it outside the board", async () => {
    let setLayout: React.Dispatch<React.SetStateAction<BoardColumnLayout[]>> = () => undefined
    function Outside() {
      const [layout, set] = React.useState(START)
      setLayout = set
      return (
        <div lang="fr">
          <button type="button">Ailleurs</button>
          <Board label="Production">
            {layout.map((column) => (
              <BoardColumn key={column.column} value={column.column} label={LABELS[column.column]}>
                {column.values.map((value) => (
                  <BoardCard key={value} value={value} title={TITLES[value]} />
                ))}
              </BoardColumn>
            ))}
          </Board>
        </div>
      )
    }
    const user = userEvent.setup()
    render(<Outside />)
    titleOf("J-1").focus()
    await user.click(screen.getByRole("button", { name: "Ailleurs" }))
    act(() => setLayout((current) => moveValue(current, { value: "J-1", to: "done", index: 0 })))
    await waitFor(() => expect(columnOf("J-1")).toBe("done"))
    expect(screen.getByRole("button", { name: "Ailleurs" })).toHaveFocus()
  })

  it("Replier gives the focus to the strip; the strip gives it to the column's \"•••\"", async () => {
    const user = userEvent.setup()
    function Folding() {
      const [collapsed, setCollapsed] = React.useState(false)
      return (
        <div lang="fr">
          <Board label="Production">
            <BoardColumn value="done" label="Livrées" collapsed={collapsed} onCollapsedChange={setCollapsed}>
              <BoardCard value="x" title="Une" />
            </BoardColumn>
          </Board>
        </div>
      )
    }
    render(<Folding />)
    screen.getByRole("button", { name: "Actions pour la colonne Livrées" }).focus()
    await user.keyboard("{Enter}")
    const replier = await screen.findByRole("menuitem", { name: "Replier" })
    await waitFor(() => expect(replier).toHaveFocus())
    await user.keyboard("{Enter}")
    const strip = await screen.findByRole("button", { name: "Livrées, 1 commande, déplier" })
    await waitFor(() => expect(strip).toHaveFocus())
    // A frame later the menu's own close has run: the focus is still on the strip.
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)))
    expect(strip).toHaveFocus()
    await user.keyboard("{Enter}")
    await waitFor(() => expect(screen.getByRole("button", { name: "Actions pour la colonne Livrées" })).toHaveFocus())
  })

  it("Escape in the column's \"•••\" still gives the focus back to it", async () => {
    const user = userEvent.setup()
    render(<Production />)
    const more = screen.getByRole("button", { name: "Actions pour la colonne À faire" })
    await user.click(more)
    await screen.findByRole("menuitem", { name: "Replier" })
    await user.keyboard("{Escape}")
    await waitFor(() => expect(more).toHaveFocus())
  })

  it("A, then Escape, gives the focus back to the card's title, not the owner's trigger", async () => {
    const user = userEvent.setup()
    render(<Production />)
    titleOf("J-1").focus()
    await user.keyboard("a")
    expect(await screen.findByRole("listbox")).toBeInTheDocument()
    await user.keyboard("{Escape}")
    await waitFor(() => expect(titleOf("J-1")).toHaveFocus())
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)))
    expect(titleOf("J-1")).toHaveFocus()
  })

  it("keys=\"page\": J and K move the highlight from outside the board and leave the focus there", async () => {
    const user = userEvent.setup()
    const highlights: (string | null)[] = []
    render(
      <div lang="fr">
        <aside aria-label="Aperçu">
          <button type="button">Dans l’aperçu</button>
        </aside>
        <Board label="Production" keys="page" onHighlightChange={(value) => highlights.push(value)}>
          <BoardColumn value="todo" label="À faire">
            <BoardCard value="J-1" title={TITLES["J-1"]} />
            <BoardCard value="J-2" title={TITLES["J-2"]} />
          </BoardColumn>
        </Board>
      </div>,
    )
    titleOf("J-1").focus()
    const inPeek = screen.getByRole("button", { name: "Dans l’aperçu" })
    inPeek.focus()
    await user.keyboard("j")
    expect(highlights.at(-1)).toBe("J-2")
    expect(document.querySelector('[data-value="J-2"]')).toHaveAttribute("data-highlighted")
    expect(inPeek).toHaveFocus()
    await user.keyboard("k")
    expect(highlights.at(-1)).toBe("J-1")
    expect(inPeek).toHaveFocus()
  })

  it("keys=\"board\", the default: J outside the board does nothing", async () => {
    const user = userEvent.setup()
    const onHighlightChange = vi.fn()
    render(
      <div lang="fr">
        <button type="button">Ailleurs</button>
        <Board label="Production" onHighlightChange={onHighlightChange}>
          <BoardColumn value="todo" label="À faire">
            <BoardCard value="J-1" title={TITLES["J-1"]} />
            <BoardCard value="J-2" title={TITLES["J-2"]} />
          </BoardColumn>
        </Board>
      </div>,
    )
    screen.getByRole("button", { name: "Ailleurs" }).focus()
    await user.keyboard("j")
    expect(onHighlightChange).not.toHaveBeenCalled()
  })
})

// v5.1.0 (board-read-only, Δ-269): a board nobody moves from this page (a view others move). Without
// onMove it is read-only; readOnly wins over onMove, and readOnly={false} keeps the lift.
describe("A read-only board (board-read-only, Δ-269)", () => {
  function Viewer({
    onOpen = () => undefined,
    onMove,
    readOnly,
    withMenu = ["J-1"],
    locked = [],
    lang = "fr",
    words,
  }: {
    onOpen?: (value: string) => void
    onMove?: (move: BoardMove) => void
    readOnly?: boolean
    withMenu?: string[]
    locked?: string[]
    lang?: "fr" | "en"
    words?: Partial<BoardWords>
  }) {
    return (
      <div lang={lang}>
        <Board label="Production" onOpen={(value) => onOpen(value)} onMove={onMove} readOnly={readOnly} words={words}>
          {START.map((column) => (
            <BoardColumn key={column.column} value={column.column} label={LABELS[column.column]}>
              {column.values.map((value) => (
                <BoardCard
                  key={value}
                  value={value}
                  title={TITLES[value]}
                  locked={locked.includes(value)}
                  meta={<span>ven. 18 déc.</span>}
                  menu={withMenu.includes(value) ? <MenuItem>Ouvrir la commande</MenuItem> : undefined}
                />
              ))}
            </BoardColumn>
          ))}
        </Board>
      </div>
    )
  }
  const moveNames = ["Déplacer vers…", "En haut de la colonne", "En bas de la colonne"]

  it("a board without onMove: Space lifts nothing, the menu has no moves, the instructions say Enter to open", async () => {
    const user = userEvent.setup()
    const onOpen = vi.fn()
    render(<Viewer onOpen={onOpen} locked={["J-3"]} />)
    const region = screen.getByRole("region", { name: "Production" })
    expect(region).toHaveAttribute("data-read-only", "")
    // The one instruction every title points at says what works here.
    const instruction = screen.getByText("Flèches pour parcourir, Entrée pour ouvrir.")
    expect(titleOf("J-1").getAttribute("aria-describedby")).toContain(instruction.id)
    expect(screen.queryByText(/Espace pour soulever/)).toBeNull()
    // Space lifts nothing and says nothing; a button's Space opens it, as any button's.
    titleOf("J-1").focus()
    await user.keyboard(" ")
    expect(said()).toBe("")
    expect(region).not.toHaveAttribute("data-lifted")
    expect(document.querySelector("[data-moving-origin]")).toBeNull()
    expect(onOpen).toHaveBeenLastCalledWith("J-1")
    // The arrows move the highlight, Enter opens.
    await user.keyboard("{ArrowDown}")
    expect(titleOf("J-2")).toHaveFocus()
    await user.keyboard("{Enter}")
    expect(onOpen).toHaveBeenLastCalledWith("J-2")
    await user.keyboard("{ArrowRight}")
    expect(titleOf("J-4")).toHaveFocus()
    await user.keyboard("{ArrowUp}")
    expect(titleOf("J-3")).toHaveFocus()
    // S picks no column, and a locked card says nothing of its lock: nothing lifts here. The lock still shows.
    await user.keyboard("s")
    expect(screen.queryByRole("listbox")).toBeNull()
    expect(said()).toBe("")
    expect(within(titleOf("J-3").closest("li")!).getByRole("img", { name: "Verrouillée" })).toBeInTheDocument()
    expect(document.querySelectorAll('[data-slot="board-card-lock"]')).toHaveLength(1)
    // The "•••" holds only the page's items; a card with none has no "•••", and Shift+F10 opens nothing.
    await user.click(screen.getByRole("button", { name: "Plus d'actions pour 24 casquettes brodées" }))
    const menu = await screen.findByRole("menu", { name: "Plus d'actions pour 24 casquettes brodées" })
    expect(within(menu).getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Ouvrir la commande"])
    expect(menu.querySelector('[role="separator"]')).toBeNull()
    await user.keyboard("{Escape}")
    expect(screen.queryByRole("button", { name: "Plus d'actions pour 48 t-shirts DTF" })).toBeNull()
    titleOf("J-2").focus()
    await user.keyboard("{Shift>}{F10}{/Shift}")
    expect(screen.queryByRole("menu")).toBeNull()
    for (const name of moveNames) expect(screen.queryByRole("menuitem", { name })).toBeNull()
  })

  it("readOnly wins over onMove", async () => {
    const user = userEvent.setup()
    const onMove = vi.fn()
    render(<Viewer readOnly onMove={onMove} withMenu={["J-1", "J-2"]} />)
    expect(screen.getByRole("region", { name: "Production" })).toHaveAttribute("data-read-only", "")
    titleOf("J-1").focus()
    await user.keyboard("s")
    expect(screen.queryByRole("listbox")).toBeNull()
    await user.keyboard(" ")
    await user.keyboard("{ArrowRight}")
    await user.keyboard(" ")
    await user.click(screen.getByRole("button", { name: "Plus d'actions pour 48 t-shirts DTF" }))
    const menu = await screen.findByRole("menu")
    for (const name of moveNames) expect(within(menu).queryByRole("menuitem", { name })).toBeNull()
    expect(onMove).not.toHaveBeenCalled()
    expect(columnOf("J-1")).toBe("todo")
  })

  it("speaks English under an English lang, and readOnly={false} keeps the lift without onMove", async () => {
    const user = userEvent.setup()
    const { unmount } = render(<Viewer lang="en" />)
    expect(screen.getByText("Arrows to move around, Enter to open.")).toBeInTheDocument()
    unmount()
    render(<Viewer readOnly={false} />)
    expect(screen.getByRole("region", { name: "Production" })).not.toHaveAttribute("data-read-only")
    expect(screen.getByText(/^Espace pour soulever/)).toBeInTheDocument()
    titleOf("J-2").focus()
    await user.keyboard(" ")
    expect(said()).toBe("48 t-shirts DTF soulevée. À faire, position 2 sur 2.")
    await user.keyboard("{Escape}")
    expect(said()).toBe("Déplacement annulé.")
  })

  // The final review: instructionsReadOnly is optional, so a v5.0.1 words record still types; a record
  // without it takes BOARD_WORDS' instruction.
  it("words without instructionsReadOnly keep the language's read-only instruction (Δ-269)", () => {
    render(<Viewer words={{ instructionsReadOnly: undefined }} />)
    const instruction = screen.getByText("Flèches pour parcourir, Entrée pour ouvrir.")
    expect(titleOf("J-1").getAttribute("aria-describedby")).toContain(instruction.id)
  })
})
