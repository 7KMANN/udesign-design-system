import * as React from "react"
import fs from "node:fs"
import path from "node:path"
import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Avatar } from "@/components/ui/avatar"
import { DescriptionDetails, DescriptionList, DescriptionTerm } from "@/components/ui/description-list"
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer"
import { LONG_PRESS_MS, LONG_PRESS_SLOP, ListRow, ListRows } from "@/components/ui/list-row"
import { useSelection, type UseSelectionResult } from "@/components/ui/use-selection"

// Wave 4 slice 2. W4-34 (Δ-215 proposed, amends D-86, D-87, D-88): Kaleb, "the
// checkboxes  deefault dont appear. they use horizontal space and really breaks the view on hthe mobile
// ops queue for example so we need to fix so long click to select then checkboxes appear i guess and
// when checkboxes appear dont full break the viewe like now its all seperate using too much vertical
// rest is fine". A long press (500ms, cancelled by a move over 8px) ticks the row and enters selection
// mode, where a tap toggles; the mode ends on Clear, Escape or Back. Then W4-09 (Drawer full), W4-13
// (the dense DescriptionList, D-98) and W4-14 (Avatar sm, D-104). The browser half: the check hidden at
// rest and shown on hover, a real long press at 375 (tests/e2e/peek.spec.ts and list-row.spec.ts).

const JOBS = [
  { id: "J-1", title: "24 casquettes brodées" },
  { id: "J-2", title: "48 t-shirts DTF" },
  { id: "J-3", title: "60 tuques" },
]

let latest: UseSelectionResult | null = null

function Queue({ onOpen = () => undefined, onSelectingChange }: { onOpen?: (id: string) => void; onSelectingChange?: (selecting: boolean) => void }) {
  const selection = useSelection({ ids: JOBS.map((job) => job.id) })
  latest = selection
  return (
    <ListRows aria-label="Travaux" selection={selection} onSelectingChange={onSelectingChange}>
      {JOBS.map((job) => (
        <ListRow key={job.id} value={job.id} title={job.title} onOpen={() => onOpen(job.id)} />
      ))}
    </ListRows>
  )
}

/** A pointer event jsdom can carry: a MouseEvent with the pointer's fields. */
function pointer(target: Element, type: string, { x = 10, y = 10, pointerType = "touch" }: { x?: number; y?: number; pointerType?: string } = {}) {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, clientX: x, clientY: y })
  Object.defineProperty(event, "pointerType", { value: pointerType })
  Object.defineProperty(event, "isPrimary", { value: true })
  Object.defineProperty(event, "pointerId", { value: 1 })
  act(() => {
    target.dispatchEvent(event)
  })
  return event
}

const title = (text: string) => screen.getByText(text, { selector: '[data-slot="list-row-title"]' })
const root = () => document.querySelector<HTMLElement>('[data-slot="list-rows"]')!
const ticked = () => [...(latest?.state.ids ?? [])]

beforeEach(() => {
  vi.useFakeTimers()
  latest = null
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe("the long press (W4-34, Δ-215)", () => {
  it("is 500ms and 8px", () => {
    expect(LONG_PRESS_MS).toBe(500)
    expect(LONG_PRESS_SLOP).toBe(8)
  })

  it("held 500ms on touch, it ticks the row and enters selection mode; the row shows the press while held", () => {
    const modes: boolean[] = []
    render(<Queue onSelectingChange={(next) => modes.push(next)} />)
    expect(root()).toHaveAttribute("data-long-press", "select")
    expect(root()).not.toHaveAttribute("data-selecting")
    const row = title("48 t-shirts DTF")
    pointer(row, "pointerdown")
    expect(row.closest("li")).toHaveAttribute("data-pressing")
    act(() => void vi.advanceTimersByTime(LONG_PRESS_MS - 1))
    expect(ticked()).toEqual([])
    act(() => void vi.advanceTimersByTime(1))
    expect(ticked()).toEqual(["J-2"])
    expect(root()).toHaveAttribute("data-selecting")
    expect(row.closest("li")).not.toHaveAttribute("data-pressing")
    expect(modes).toEqual([true])
  })

  it("a move over 8px cancels it; a move within 8px does not", () => {
    render(<Queue />)
    const row = title("60 tuques")
    pointer(row, "pointerdown", { x: 10, y: 10 })
    pointer(row, "pointermove", { x: 10, y: 19 })
    act(() => void vi.advanceTimersByTime(800))
    expect(ticked()).toEqual([])
    expect(row.closest("li")).not.toHaveAttribute("data-pressing")
    pointer(row, "pointerdown", { x: 10, y: 10 })
    pointer(row, "pointermove", { x: 15, y: 16 })
    act(() => void vi.advanceTimersByTime(LONG_PRESS_MS))
    expect(ticked()).toEqual(["J-3"])
  })

  it("a lift before the time is a tap that opens the row; the click after a long press does not open it", () => {
    const opened: string[] = []
    render(<Queue onOpen={(id) => opened.push(id)} />)
    const row = title("24 casquettes brodées")
    pointer(row, "pointerdown")
    act(() => void vi.advanceTimersByTime(200))
    pointer(row, "pointerup")
    fireEvent.click(row, { detail: 1 })
    expect(opened).toEqual(["J-1"])
    expect(ticked()).toEqual([])
    pointer(row, "pointerdown")
    act(() => void vi.advanceTimersByTime(LONG_PRESS_MS))
    pointer(row, "pointerup")
    fireEvent.click(row, { detail: 1 })
    expect(opened).toEqual(["J-1"])
    expect(ticked()).toEqual(["J-1"])
  })

  // Skeptic FIX-NOW 2 (Δ-218): the status Picker stops its pointer events from reaching the row and
  // opens on the mouse down a touch sends as it lifts. The row listens in the capture phase and swallows
  // that mouse down and the click, so a long press on a control ticks the row and opens nothing.
  it("a long press on a control that stops its own events ticks the row and the control opens nothing", () => {
    const pressed: string[] = []
    function WithControl() {
      const selection = useSelection({ ids: JOBS.map((job) => job.id) })
      latest = selection
      return (
        <ListRows aria-label="Travaux" selection={selection}>
          {JOBS.map((job) => (
            <ListRow
              key={job.id}
              value={job.id}
              title={job.title}
              controls={
                <button
                  type="button"
                  data-testid={`status-${job.id}`}
                  onPointerDown={(event) => event.stopPropagation()}
                  onMouseDown={() => pressed.push(`down ${job.id}`)}
                  onClick={(event) => {
                    event.stopPropagation()
                    pressed.push(`click ${job.id}`)
                  }}
                >
                  En production
                </button>
              }
            />
          ))}
        </ListRows>
      )
    }
    render(<WithControl />)
    const status = screen.getByTestId("status-J-2")
    pointer(status, "pointerdown")
    act(() => void vi.advanceTimersByTime(LONG_PRESS_MS))
    pointer(status, "pointerup")
    fireEvent.mouseDown(status)
    fireEvent.click(status, { detail: 1 })
    expect(ticked()).toEqual(["J-2"])
    expect(root()).toHaveAttribute("data-selecting")
    expect(pressed).toEqual([])
    // A short tap on a control is the control's.
    pointer(screen.getByTestId("status-J-3"), "pointerdown")
    act(() => void vi.advanceTimersByTime(200))
    pointer(screen.getByTestId("status-J-3"), "pointerup")
    fireEvent.mouseDown(screen.getByTestId("status-J-3"))
    fireEvent.click(screen.getByTestId("status-J-3"), { detail: 1 })
    expect(pressed).toEqual(["down J-3", "click J-3"])
    expect(ticked()).toEqual(["J-2"])
  })

  it("in selection mode a tap toggles the row instead of opening it; a key still opens", () => {
    const opened: string[] = []
    render(<Queue onOpen={(id) => opened.push(id)} />)
    pointer(title("24 casquettes brodées"), "pointerdown")
    act(() => void vi.advanceTimersByTime(LONG_PRESS_MS))
    pointer(title("24 casquettes brodées"), "pointerup")
    fireEvent.click(title("24 casquettes brodées"), { detail: 1 })
    fireEvent.click(title("60 tuques"), { detail: 1 })
    expect(ticked().sort()).toEqual(["J-1", "J-3"])
    fireEvent.click(title("60 tuques"), { detail: 1 })
    expect(ticked()).toEqual(["J-1"])
    expect(opened).toEqual([])
    fireEvent.click(title("48 t-shirts DTF"), { detail: 0 })
    expect(opened).toEqual(["J-2"])
  })

  it("the browser's own menu at the same time ticks at once and stays shut", () => {
    render(<Queue />)
    const row = title("48 t-shirts DTF")
    pointer(row, "pointerdown")
    act(() => void vi.advanceTimersByTime(300))
    const menu = new MouseEvent("contextmenu", { bubbles: true, cancelable: true })
    act(() => void row.dispatchEvent(menu))
    expect(menu.defaultPrevented).toBe(true)
    expect(ticked()).toEqual(["J-2"])
  })

  it("a mouse on a desk never long-presses; a mouse under 768px does", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }))
    render(<Queue />)
    pointer(title("60 tuques"), "pointerdown", { pointerType: "mouse" })
    act(() => void vi.advanceTimersByTime(800))
    expect(ticked()).toEqual([])
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("max-width: 767.98px"), media: query, addEventListener() {}, removeEventListener() {} }))
    pointer(title("60 tuques"), "pointerdown", { pointerType: "mouse" })
    act(() => void vi.advanceTimersByTime(LONG_PRESS_MS))
    expect(ticked()).toEqual(["J-3"])
  })

  it("the mode ends when the ticks clear, on Escape, and on Back, which clears the ticks", () => {
    const back = vi.spyOn(window.history, "back").mockImplementation(() => undefined)
    render(<Queue />)
    const enter = (text: string) => {
      pointer(title(text), "pointerdown")
      act(() => void vi.advanceTimersByTime(LONG_PRESS_MS))
      pointer(title(text), "pointerup")
    }
    // The ticks clear (the bulk bar's Clear): the mode ends and its history entry comes off.
    enter("24 casquettes brodées")
    expect(window.history.state).toHaveProperty("udListSelecting")
    act(() => latest!.clear())
    expect(root()).not.toHaveAttribute("data-selecting")
    expect(back).toHaveBeenCalledTimes(1)
    back.mockRestore()

    // Escape: the mode and the ticks go.
    window.history.replaceState(null, "")
    enter("48 t-shirts DTF")
    act(() => title("48 t-shirts DTF").focus())
    fireEvent.keyDown(title("48 t-shirts DTF"), { key: "Escape" })
    expect(root()).not.toHaveAttribute("data-selecting")
    expect(ticked()).toEqual([])

    // Back: the browser left the mode's entry.
    window.history.replaceState(null, "")
    enter("60 tuques")
    expect(root()).toHaveAttribute("data-selecting")
    act(() => {
      window.history.replaceState(null, "")
      window.dispatchEvent(new PopStateEvent("popstate", { state: null }))
    })
    expect(root()).not.toHaveAttribute("data-selecting")
    expect(ticked()).toEqual([])
  })

  it("longPress={false} turns it off; with no selection there is none", () => {
    function Off() {
      const selection = useSelection({ ids: ["J-1"] })
      latest = selection
      return (
        <ListRows aria-label="Travaux" selection={selection} longPress={false}>
          <ListRow value="J-1" title="Un travail" />
        </ListRows>
      )
    }
    render(<Off />)
    expect(root()).not.toHaveAttribute("data-long-press")
    pointer(title("Un travail"), "pointerdown")
    act(() => void vi.advanceTimersByTime(800))
    expect(ticked()).toEqual([])
  })
})

describe("the check at rest, in CSS (W4-34)", () => {
  const css = fs.readFileSync(path.join(process.cwd(), "css/components.css"), "utf8")
  const flat = css.replace(/\s+/g, " ")

  it("draws nothing and keeps no room at rest, but stays in the accessibility tree", () => {
    expect(flat).toContain('.ud-list-row-check:not([data-check="custom"]) { opacity: 0; pointer-events: none;')
    // No display: none or visibility: hidden on the check, so a screen reader still reaches it.
    // (A lead hides while the check shows in its box; the check itself never does.)
    const rules = flat.match(/[^{}]+\{[^}]*\}/g) ?? []
    const hidingTheCheck = rules.filter((rule) => /(display: none|visibility: hidden)/.test(rule) && rule.split("{")[0].split(",").some((selector) => /\.ud-list-row-check\s*$/.test(selector.trim())))
    expect(hidingTheCheck).toEqual([])
    // The check is out of the flow: absolute, so it never takes the title's room.
    expect(flat).toMatch(/\.ud-list-row-check \{ position: absolute;/)
  })

  it("shows on a desk on the row pointed at or focused by the keys, and on every row once one is ticked", () => {
    expect(flat).toContain("@media (hover: hover) and (pointer: fine) and (min-width: 768px) { .ud-list-row:is(:hover, :has(:focus-visible)) > .ud-list-row-check { opacity: 1; pointer-events: auto; }")
    expect(flat).toContain(":is(.ud-list-rows[data-ticking], .ud-list-rows[data-selecting], .ud-list-rows:has(.ud-list-row-check :checked)) .ud-list-row > .ud-list-row-check")
  })

  it("a static list on touch always shows its checks (the known limit)", () => {
    expect(flat).toContain("@media (hover: none), (pointer: coarse), (max-width: 767.98px) { .ud-list-rows:not([data-slot]) .ud-list-row > .ud-list-row-check { opacity: 1; pointer-events: auto; }")
  })

  it("in selection mode the controls and the \"•••\" take no pointer, so a tap on them lands on the title (Δ-218)", () => {
    expect(flat).toContain(".ud-list-rows[data-selecting] :is(.ud-list-row-controls, .ud-list-row-actions) { pointer-events: none; }")
  })

  it("narrow, the controls' 44px reach into the row's padding, so a stacked row is shorter", () => {
    expect(flat).toContain(".ud-list-row-controls { margin-block: min(0px, (var(--text-sm-leading, 1.25rem) + var(--space-3) - var(--control-height)) / 2); }")
  })
})

describe("Avatar sm (W4-14, D-104)", () => {
  beforeEach(() => vi.useRealTimers())

  it("is 24px with 11px initials; md stays 32", () => {
    const { container } = render(
      <>
        <Avatar name="Théo Gagnon" size="sm" />
        <Avatar name="Maya Tremblay" />
      </>,
    )
    const [small, medium] = [...container.querySelectorAll('[data-slot="avatar"]')]
    expect(small.className).toContain("size-6")
    expect(small.className).toContain("text-[length:0.6875rem]")
    expect(medium.className).toContain("size-8")
    expect(css()).toMatch(/\.ud-avatar-sm \{[^}]*inline-size: 1\.5rem;/)
  })
})

const css = () => fs.readFileSync(path.join(process.cwd(), "css/components.css"), "utf8")

describe("DescriptionList dense (W4-13, D-98)", () => {
  beforeEach(() => vi.useRealTimers())

  it("puts 12px muted labels beside the values in two columns, and stacks under a 20rem container", () => {
    const { container } = render(
      <DescriptionList variant="dense">
        <DescriptionTerm>Client</DescriptionTerm>
        <DescriptionDetails>Atelier Montréal</DescriptionDetails>
      </DescriptionList>,
    )
    const list = container.querySelector("dl")!
    expect(list).toHaveAttribute("data-variant", "dense")
    expect(list.className).toContain("grid-cols-[max-content_minmax(0,1fr)]")
    expect(list.className).toContain("@container")
    const term = container.querySelector("dt")!
    expect(term.className).toContain("text-[length:var(--text-xs,0.75rem)]")
    expect(term.className).toContain("text-[var(--muted-foreground)]")
    expect(term.className).toContain("@max-[20rem]:col-span-full")
    expect(container.querySelector("dd")!.className).toContain("text-[var(--foreground)]")
    const flat = css().replace(/\s+/g, " ")
    expect(flat).toMatch(/\.ud-description-list-dense \{[^}]*container-type: inline-size;/)
    expect(flat).toMatch(/@container \(width < 20rem\)/)
  })

  it("leaves the default list as it was", () => {
    const { container } = render(
      <DescriptionList>
        <DescriptionTerm>Client</DescriptionTerm>
        <DescriptionDetails>Atelier Montréal</DescriptionDetails>
      </DescriptionList>,
    )
    expect(container.querySelector("dl")).not.toHaveAttribute("data-variant")
  })
})

describe('Drawer size="full" (W4-09, Δ-199)', () => {
  beforeEach(() => vi.useRealTimers())

  it("takes the screen's full height under its safe area, with no width cap, and passes bodyClassName", async () => {
    render(
      <Drawer open onOpenChange={() => undefined}>
        <DrawerContent size="full" bodyClassName="gap-0 px-0" initialFocus={false}>
          <DrawerTitle>Un travail</DrawerTitle>
        </DrawerContent>
      </Drawer>,
    )
    const dialog = await screen.findByRole("dialog", { name: "Un travail" })
    expect(dialog).toHaveAttribute("data-size", "full")
    expect(dialog.className).toContain("data-[size=full]:h-[calc(100svh-env(safe-area-inset-top,0px))]")
    expect(dialog.className).toContain("data-[size=full]:max-w-none")
    expect(dialog.querySelector(".gap-0.px-0")).not.toBeNull()
  })

  it("defaults to the 85svh sheet", async () => {
    render(
      <Drawer open onOpenChange={() => undefined}>
        <DrawerContent initialFocus={false}>
          <DrawerTitle>Un autre</DrawerTitle>
        </DrawerContent>
      </Drawer>,
    )
    expect(await screen.findByRole("dialog", { name: "Un autre" })).toHaveAttribute("data-size", "default")
  })
})
