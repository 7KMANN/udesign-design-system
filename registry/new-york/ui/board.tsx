"use client"

import * as React from "react"
import { ArrowDownToLine, ArrowRightLeft, ArrowUpToLine, Ellipsis, Lock, TriangleAlert } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  BOARD_WORDS,
  type BoardColumnLayout,
  type BoardKey,
  type BoardLanguage,
  type BoardWords,
  type Grab,
  type GrabKey,
  IDLE,
  autoScroll,
  boardLanguage,
  dropIndex,
  grabMoves,
  lift,
  limitState,
  moveGrab,
  placeOf,
  step,
} from "@/components/ui/board-core"
import { Button } from "@/components/ui/button"
import { LONG_PRESS_MS, LONG_PRESS_SLOP } from "@/components/ui/list-row"
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuSub, MenuSubContent, MenuSubTrigger, MenuTrigger } from "@/components/ui/menu"
import { Picker } from "@/components/ui/picker"
import { watchOverflowEdges } from "@/components/ui/overflow-edges"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { useShortcut } from "@/components/ui/use-shortcut"

// Board (wave 5, W5-16; roadmap spec 24; D-111 proposed): kanban columns of white cards in a stone
// column, for work that moves through stages, such as jobs through production.
// - Kaleb, cards: 'No border ever, tone in content (Recommended)': a card is --board-card on its
//   --board-column, with no border; in dark a card is one ladder step above its column.
// - Kaleb, labels: "E. Show less (Recommended)": a card shows its title, due or Overdue, and its owner.
//   The code, the client, the methods and the quantity are in the peek. The owner is the avatar with
//   the first name beside it, as a list row's (Kaleb, question 73: "Show the first name beside it";
//   D-64, D-104); on a narrow card the name gives way first, with an ellipsis (ud-board-card-meta).
// - Kaleb, Q2: "Title opens, controls work (Recommended)": the title is the one press, stretched over
//   the card; the owner Picker and the "•••" sit on top and work in place.
// - Kaleb, Q3: "Apply now, 8s Annuler toast (Recommended)": the Board only draws. onMove gives the move,
//   the page applies it at once and fires toast.undo; a refusal restores the card and says why.
// - Order within a column is its priority, so a move inside a column is a reorder.
// - Limits are advisory: "4 / 6", "6 / 6" in ink at the limit, the warning icon and "Plein" over it; a
//   drop is still allowed (planner's reading, as GitHub's are).
// - A card moves three ways (WCAG 2.1.1 and 2.5.7, planner's reading): the pointer (a mouse drags after
//   4px, a touch after a 500ms long press within 8px; a mouse or pen held still 200ms shows the lifted
//   ring on the card before it moves, Kaleb's change, Δ-247), the keyboard (Space lifts, the arrows
//   move the slot, Space or Enter drops, Escape cancels; S picks a column and lands at its top) and the
//   card's "•••" menu ("Déplacer vers…", "En haut de la colonne", "En bas de la colonne"), one tap each.
// - Pointer events only: no HTML draggable and no library (roadmap 7.1).
// - One Tab stop for the cards: the highlighted card's title (roving tabindex). The owner and the "•••"
//   are reached by A and Shift+F10. A column's own buttons (its "+", its "•••", a folded column's
//   strip) keep their Tab stops (slice's reading: a button no key reaches fails WCAG 2.1.1).
//   The highlight and the Tab stop are a small store each card reads its own part of, so a focus
//   change draws two cards, not the board (Δ-248).
// - Its look is ud-board in dist/tokens.css, shared with static pages (D-83's pattern), so the
//   component needs the stylesheet of its release.
//
//   <Board label="Production" onMove={(move) => apply(move)} onOpen={(value) => peek.show(value)}>
//     <BoardColumn value="in-production" label="En production" icon={<Factory />} limit={6} sum="38 pièces">
//       <BoardCard value="J-2419" title="120 t-shirts DTF" meta={<DueDate value={job.due} />}
//         owner={({ open, onOpenChange, finalFocus }) => <Picker trigger="ghost" open={open} onOpenChange={onOpenChange} finalFocus={finalFocus}
//           renderValue={([who]) => who ? <span className="inline-flex min-w-0 max-w-full items-center gap-2"><Avatar name={who.label} size="sm" /><span className="truncate">{who.label}</span></span> : null} … />} />
//     </BoardColumn>
//   </Board>

export interface BoardMove {
  value: string
  from: string
  to: string
  /** The card's place in the target column, counted without it: 0 is the top. */
  index: number
  via: "pointer" | "keyboard" | "menu"
}

/** What the owner slot receives when it is a function: A opens it. */
export interface BoardOwnerControl {
  open: boolean
  onOpenChange: (open: boolean) => void
  /**
   * Where the focus goes when the owner's popup closes: the card's title. Pass it to the Picker's
   * finalFocus, so Escape or a pick hands the focus back to the card, not to the owner's trigger
   * (which takes no Tab stop).
   */
  finalFocus: () => HTMLElement | null
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

/** A press that moves this far with a mouse or a pen is a drag; less is a click that opens the card. */
export const DRAG_THRESHOLD = 4

/**
 * A mouse or pen press held still this long is long enough to be a move: the card takes the lifted
 * ring where it sits (`data-armed`), before the pointer moves, and moving it past DRAG_THRESHOLD then
 * lifts it. A release with no move is still a click that opens the card. Kaleb's change on the drag
 * (2026-12-16): "as soon as the click is long enough to be a move then it appears".
 * Why 200ms: it is the drag delay Windows itself uses (OLE's DD_DEFDRAGDELAY, 200ms), after which a
 * held button counts as a drag there too. An ordinary click is released before it, so a quick click
 * shows nothing new, and 200ms still reads as at once to a hand that holds. A touch keeps
 * LONG_PRESS_MS: before it, a finger that moves scrolls.
 */
export const DRAG_HOLD_MS = 200

const CONTROLS = '[data-slot="board-card-owner"], [data-slot="board-card-actions"]'
const FOCUSABLE = 'button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"]), [role="button"], [role="combobox"]'

interface ColumnInfo {
  value: string
  label: string
  collapsed: boolean
  count: number
}

interface ColumnSnapshot {
  values: string[]
  tops: number[]
  heights: number[]
  padTop: number
  gap: number
}

/** A card being moved, by the pointer or the keyboard, measured at rest when it lifted. */
interface Moving {
  via: "pointer" | "keyboard"
  value: string
  from: string
  index: number
  /** The column the slot is in; null while the pointer is outside every column. */
  to: string | null
  at: number
  height: number
  /** The card's markup, its ids taken off, drawn in the keyboard's slot. */
  html: string
  snapshot: Record<string, ColumnSnapshot>
}

/**
 * The highlight and the Tab stop, which every press or J and K changes. Each card reads its own part
 * (useCardFocus), so a change draws the card it leaves and the card it reaches, not every card of the
 * board (Δ-248): in the context they made a whole-board render on each focus change.
 */
interface FocusState {
  highlight: string | null
  tabStop: string | null
}

interface FocusStore {
  get: () => FocusState
  set: (next: FocusState) => void
  subscribe: (listener: () => void) => () => void
}

function createFocusStore(initial: FocusState): FocusStore {
  let state = initial
  const listeners = new Set<() => void>()
  return {
    get: () => state,
    set: (next) => {
      if (next.highlight === state.highlight && next.tabStop === state.tabStop) return
      state = next
      listeners.forEach((listener) => listener())
    },
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}

/** Whether this card is the highlighted one and the one Tab stop: the store's part for one card. */
function useCardFocus(store: FocusStore, value: string): { highlighted: boolean; isTabStop: boolean } {
  const read = () => {
    const state = store.get()
    return (state.highlight === value ? 1 : 0) | (state.tabStop === value ? 2 : 0)
  }
  const bits = React.useSyncExternalStore(store.subscribe, read, read)
  return { highlighted: (bits & 1) === 1, isTabStop: (bits & 2) === 2 }
}

interface BoardContextValue {
  words: BoardWords
  /** Nothing moves its cards here (Δ-269): no moves in a card's menu. */
  readOnly: boolean
  headingLevel: 2 | 3 | 4
  instructionsId: string
  /** The highlight and the Tab stop, read per card (useCardFocus). */
  focus: FocusStore
  columns: ColumnInfo[]
  layout: BoardColumnLayout[]
  moving: Moving | null
  setHighlight: (value: string) => void
  menuFor: string | null
  setMenuFor: (value: string | null) => void
  statusFor: string | null
  setStatusFor: (value: string | null) => void
  ownerFor: string | null
  setOwnerFor: (value: string | null) => void
  move: (value: string, to: string, index: number, via: BoardMove["via"]) => void
  pointerDown: (event: React.PointerEvent<HTMLElement>, value: string, locked: boolean) => void
  /** A card's click after a drag or a long press opens nothing: true once after one, and clears it. */
  takeSwallowClick: () => boolean
  /** Space lifted or dropped on the way down, so its key up must not click the title open: true once, and clears it. */
  takeSpace: () => boolean
  focusCard: (value: string) => void
  open: (value: string, event: React.MouseEvent<HTMLElement>) => void
}

const BoardContext = React.createContext<BoardContextValue | null>(null)

function useBoard(part: string): BoardContextValue {
  const context = React.useContext(BoardContext)
  if (!context) throw new Error(`${part} must be inside <Board>`)
  return context
}

const cardsIn = (root: ParentNode | null) => (root ? Array.from(root.querySelectorAll<HTMLElement>('[data-slot="board-card"]')) : [])
const columnsIn = (root: ParentNode | null) => (root ? Array.from(root.querySelectorAll<HTMLElement>('[data-slot="board-column"]')) : [])

/** The board's columns and cards as they are drawn, read from the page (a folded column draws none). */
function readBoard(root: HTMLElement | null): { layout: BoardColumnLayout[]; columns: ColumnInfo[] } {
  const layout: BoardColumnLayout[] = []
  const columns: ColumnInfo[] = []
  for (const node of columnsIn(root)) {
    const value = node.dataset.value ?? ""
    const collapsed = node.hasAttribute("data-collapsed")
    const values = cardsIn(node).map((card) => card.dataset.value ?? "")
    layout.push({ column: value, values, collapsed })
    columns.push({ value, label: node.dataset.label ?? value, collapsed, count: Number(node.dataset.count ?? values.length) })
  }
  return { layout, columns }
}

const sameBoard = (a: { layout: BoardColumnLayout[]; columns: ColumnInfo[] }, b: { layout: BoardColumnLayout[]; columns: ColumnInfo[] }) =>
  JSON.stringify(a) === JSON.stringify(b)

/** Each column's cards at rest: their tops and heights in their list, its padding and its gap. */
function measure(root: HTMLElement): Record<string, ColumnSnapshot> {
  const snapshot: Record<string, ColumnSnapshot> = {}
  for (const column of columnsIn(root)) {
    const list = column.querySelector<HTMLElement>('[data-slot="board-cards"]')
    const cards = cardsIn(list)
    const style = list ? window.getComputedStyle(list) : null
    snapshot[column.dataset.value ?? ""] = {
      values: cards.map((card) => card.dataset.value ?? ""),
      tops: cards.map((card) => card.offsetTop),
      heights: cards.map((card) => card.offsetHeight),
      padTop: style ? parseFloat(style.paddingTop) || 0 : 0,
      gap: style ? parseFloat(style.rowGap) || 8 : 8,
    }
  }
  return snapshot
}

/** A card's markup for a copy: no ids (they are the original's), so no reference points at it. */
function copyMarkup(card: HTMLElement): string {
  const clone = card.cloneNode(true) as HTMLElement
  clone.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"))
  clone.querySelectorAll('[data-slot="board-card-status"]').forEach((node) => node.remove())
  return clone.innerHTML
}

/** How far a card slides while another is moved: the gap opens at the slot; the moved one's own room closes in its column. */
function shiftOf(moving: Moving | null, column: string, value: string): number {
  if (!moving || moving.to === null || column !== moving.to || value === moving.value) return 0
  const snap = moving.snapshot[column]
  if (!snap) return 0
  const natural = snap.values.indexOf(value)
  if (natural < 0) return 0
  const room = moving.height + snap.gap
  const same = moving.from === moving.to
  let place = natural
  let shift = 0
  if (same && natural > moving.index) {
    place = natural - 1
    shift -= room
  }
  if (place >= moving.at) shift += room
  return shift
}

/** The slot's top in its list, at rest coordinates: where the moved card lands. */
function slotTop(moving: Moving): number | null {
  if (moving.to === null) return null
  const snap = moving.snapshot[moving.to]
  if (!snap) return null
  const room = moving.height + snap.gap
  const same = moving.from === moving.to
  const others = snap.values.map((value, index) => ({ value, index })).filter((entry) => entry.value !== moving.value)
  const topOf = (index: number) => snap.tops[index] - (same && index > moving.index ? room : 0)
  if (moving.at < others.length) return topOf(others[moving.at].index)
  const last = others[others.length - 1]
  if (last) return topOf(last.index) + snap.heights[last.index] + snap.gap
  return snap.padTop
}

/** A press on a card, until it ends: a drag once it passed the threshold or the long press. */
interface DragRecord {
  id: number
  type: string
  value: string
  x: number
  y: number
  started: boolean
  /** A touch's long press, or a mouse or pen's hold (DRAG_HOLD_MS) that arms the card. */
  timer: ReturnType<typeof setTimeout> | null
  offsetX: number
  offsetY: number
  /** The copy that follows the pointer, on <body>. */
  copy: HTMLElement | null
  lastX: number
  lastY: number
  frame: number
  cleanup: () => void
}

export interface BoardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** The board's name, on its region: "Production". */
  label: string
  /** A card moved. The page applies it at once (Q3) and fires toast.undo; the Board only draws. */
  onMove?: (move: BoardMove) => void
  /**
   * A view others move (Δ-269): no card lifts (Space, S, a held pointer, a drag), the cards' menus
   * leave out the moves, and the instruction says "Flèches pour parcourir, Entrée pour ouvrir."; the
   * arrows, Enter and onOpen work. By default true when there is no onMove; it wins over onMove.
   */
  readOnly?: boolean
  /** A card opened: a click, Enter or O. The click's detail is 0 when a key opened it. */
  onOpen?: (value: string, event: React.MouseEvent<HTMLElement>) => void
  /**
   * The highlighted card: the keyboard's place. A page that holds it renders on each focus change, so
   * it memoizes the columns and cards it passes here (on what they show), or every card draws again on
   * each press; the Board itself draws only the card the highlight leaves and the one it reaches (Δ-248).
   */
  highlight?: string | null
  defaultHighlight?: string | null
  onHighlightChange?: (value: string | null) => void
  /** The page's Escape step when no card is lifted (closing its peek). Return true when it took it. */
  onEscape?: () => boolean | void
  /** Every word, in place of the language's (BOARD_WORDS). */
  words?: Partial<BoardWords>
  /** By default the board's nearest lang. */
  lang?: BoardLanguage
  /** The columns' heading level. 2 by default. */
  headingLevel?: 2 | 3 | 4
  /**
   * Where J and K listen. "board" (the default): on the board, from a card. "page": on the whole page
   * as well (the board is the screen's subject, as ListRow's keys="page"), so J and K keep moving the
   * highlight from the page's peek; from there only the highlight moves, the focus stays.
   */
  keys?: "board" | "page"
}

const Board = React.forwardRef<HTMLDivElement, BoardProps>(
  (
    {
      label,
      onMove,
      readOnly: readOnlyProp,
      onOpen,
      highlight: highlightProp,
      defaultHighlight = null,
      onHighlightChange,
      onEscape,
      words: wordProps,
      lang,
      headingLevel = 2,
      keys = "board",
      className,
      children,
      onFocusCapture,
      onBlurCapture,
      ...props
    },
    ref,
  ) => {
    const rootRef = React.useRef<HTMLDivElement | null>(null)
    const setRoot = React.useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node
        if (typeof ref === "function") ref(node)
        else if (ref) ref.current = node
      },
      [ref],
    )
    const id = React.useId()
    const instructionsId = `${id}-instructions`
    const [language, setLanguage] = React.useState<BoardLanguage>(lang ?? "fr")
    useIsomorphicLayoutEffect(() => setLanguage(lang ?? boardLanguage(rootRef.current)), [lang])
    const words = React.useMemo(() => ({ ...BOARD_WORDS[language], ...wordProps }), [language, wordProps])
    const wordsRef = React.useRef(words)
    // Read-only (Δ-269): what the page said, or no onMove. The handlers read it from the ref.
    const readOnly = readOnlyProp ?? onMove === undefined
    const readOnlyRef = React.useRef(readOnly)

    // The highlight: the page's or the board's own.
    const [inner, setInner] = React.useState<string | null>(defaultHighlight)
    const highlight = highlightProp !== undefined ? highlightProp : inner
    const highlightRef = React.useRef(highlight)
    // The newest words, mode and highlight, set as the render commits (before any layout effect or key
    // can run), not during render; setHighlight also sets the highlight at once.
    React.useInsertionEffect(() => {
      wordsRef.current = words
      readOnlyRef.current = readOnly
      highlightRef.current = highlight
    })
    const setHighlight = React.useCallback(
      (value: string | null) => {
        if (value === highlightRef.current) return
        highlightRef.current = value
        if (highlightProp === undefined) setInner(value)
        onHighlightChange?.(value)
      },
      [highlightProp, onHighlightChange],
    )

    // The columns and cards as drawn.
    const [board, setBoard] = React.useState<{ layout: BoardColumnLayout[]; columns: ColumnInfo[] }>({ layout: [], columns: [] })
    const boardRef = React.useRef(board)
    useIsomorphicLayoutEffect(() => {
      const next = readBoard(rootRef.current)
      if (!sameBoard(next, boardRef.current)) {
        boardRef.current = next
        setBoard(next)
      }
    })
    const { layout, columns } = board
    const allValues = layout.filter((column) => !column.collapsed).flatMap((column) => column.values)
    const tabStop = highlight !== null && allValues.includes(highlight) ? highlight : (allValues[0] ?? null)
    // The cards read the highlight and the Tab stop from here, each its own part (Δ-248).
    const [focusStore] = React.useState(() => createFocusStore({ highlight, tabStop }))
    useIsomorphicLayoutEffect(() => focusStore.set({ highlight, tabStop }), [focusStore, highlight, tabStop])

    // v5.2.0: the end that hides columns fades, so a cut column reads as more to come (overflow-edges.ts).
    React.useEffect(() => {
      if (!rootRef.current) return
      return watchOverflowEdges(rootRef.current).stop
    }, [])

    // The card's own controls are reached by keys (A, Shift+F10), never by Tab.
    React.useEffect(() => {
      const root = rootRef.current
      if (!root) return
      const untab = () => {
        root.querySelectorAll<HTMLElement>(CONTROLS).forEach((slot) => {
          slot.querySelectorAll<HTMLElement>(FOCUSABLE).forEach((node) => {
            if (node.getAttribute("tabindex") !== "-1") node.setAttribute("tabindex", "-1")
          })
        })
      }
      untab()
      if (typeof MutationObserver === "undefined") return
      const observer = new MutationObserver(untab)
      observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ["tabindex"] })
      return () => observer.disconnect()
    }, [])

    // The ring shows while the keys move the highlight; a press hands the board back to the pointer.
    const [keyed, setKeyed] = React.useState(false)
    React.useEffect(() => {
      if (!keyed) return
      const onPointer = () => setKeyed(false)
      document.addEventListener("pointerdown", onPointer, true)
      return () => document.removeEventListener("pointerdown", onPointer, true)
    }, [keyed])

    // One polite region. The same words twice in a row are said again: a no-break space alternates.
    const [announcement, setAnnouncement] = React.useState("")
    const say = React.useCallback((text: string) => setAnnouncement((before) => (before === text ? `${text}\u00a0` : text)), [])

    const [menuFor, setMenuFor] = React.useState<string | null>(null)
    const [statusFor, setStatusFor] = React.useState<string | null>(null)
    const [ownerFor, setOwnerFor] = React.useState<string | null>(null)

    const titleOf = (value: string | null) => {
      if (value === null) return null
      const card = cardsIn(rootRef.current).find((node) => node.dataset.value === value)
      return card?.querySelector<HTMLElement>('[data-slot="board-card-title"]') ?? null
    }
    const focusCard = React.useCallback((value: string) => {
      const card = cardsIn(rootRef.current).find((node) => node.dataset.value === value)
      const title = card?.querySelector<HTMLElement>('[data-slot="board-card-title"]')
      if (!title) return
      title.focus({ preventScroll: true })
      card?.scrollIntoView?.({ block: "nearest", inline: "nearest" })
    }, [])

    // A card's title had the focus, and nothing outside the board took it since: when that title is
    // drawn again as a new element (Ctrl+Z puts the card back in its column, the page moves it), the
    // browser drops the focus to <body>, and the board hands it to the highlighted card's title.
    const hadCardFocus = React.useRef(false)
    useIsomorphicLayoutEffect(() => {
      if (!hadCardFocus.current || typeof document === "undefined") return
      const active = document.activeElement
      if (active && active !== document.body) return
      const value = highlightRef.current
      if (value !== null) focusCard(value)
    })

    // After a move the card is drawn at its new place, perhaps as a new element: the focus follows it,
    // found by its value once it sits in the column it went to.
    const focusAfter = React.useRef<{ value: string; to: string; until: number } | null>(null)
    useIsomorphicLayoutEffect(() => {
      const wanted = focusAfter.current
      if (!wanted) return
      if (Date.now() > wanted.until) {
        focusAfter.current = null
        return
      }
      const card = cardsIn(rootRef.current).find((node) => node.dataset.value === wanted.value)
      const column = card?.closest<HTMLElement>('[data-slot="board-column"]')?.dataset.value
      if (!card || column !== wanted.to) return
      focusAfter.current = null
      const title = card.querySelector<HTMLElement>('[data-slot="board-card-title"]')
      if (title && document.activeElement !== title) title.focus({ preventScroll: true })
      card.scrollIntoView?.({ block: "nearest", inline: "nearest" })
    })

    const columnLabel = (value: string | null) => boardRef.current.columns.find((column) => column.value === value)?.label ?? value ?? ""
    const titleText = (value: string) => cardsIn(rootRef.current).find((node) => node.dataset.value === value)?.dataset.title ?? value

    const move = React.useCallback(
      (value: string, to: string, index: number, via: BoardMove["via"]) => {
        const place = placeOf(boardRef.current.layout, value)
        if (!place || readOnlyRef.current) return
        const from = boardRef.current.layout[place.column].column
        if (from === to && index === place.index) return
        focusAfter.current = { value, to, until: Date.now() + 2000 }
        setHighlight(value)
        say(wordsRef.current.dropped(columnLabel(to), index + 1))
        onMove?.({ value, from, to, index, via })
      },
      // columnLabel reads the ref.
      [onMove, say, setHighlight],
    )

    // The moving card: the keyboard's grab, or the pointer's drag.
    const [moving, setMovingState] = React.useState<Moving | null>(null)
    const movingRef = React.useRef<Moving | null>(null)
    const setMoving = React.useCallback((next: Moving | null) => {
      movingRef.current = next
      setMovingState(next)
    }, [])
    const grabRef = React.useRef<Grab>(IDLE)

    /** The slot's column count after the drop: its cards, the moved one included. */
    const countAt = (to: string, value: string) => {
      const column = boardRef.current.columns.find((entry) => entry.value === to)
      const target = boardRef.current.layout.find((entry) => entry.column === to)
      if (!column || !target) return 1
      const others = column.collapsed ? column.count : target.values.filter((item) => item !== value).length
      return others + 1
    }

    // The keyboard's grab ---------------------------------------------------------------------------
    const liftCard = (value: string, locked: boolean) => {
      const root = rootRef.current
      if (!root || readOnlyRef.current) return false
      if (locked) {
        say(wordsRef.current.locked(titleText(value)))
        return true
      }
      const grab = lift(boardRef.current.layout, value)
      if (grab.phase !== "lifted") return false
      const card = cardsIn(root).find((node) => node.dataset.value === value)
      if (!card) return false
      grabRef.current = grab
      setMoving({ via: "keyboard", value, from: grab.from, index: grab.index, to: grab.to, at: grab.at, height: card.offsetHeight, html: copyMarkup(card), snapshot: measure(root) })
      const count = boardRef.current.layout.find((entry) => entry.column === grab.from)?.values.length ?? 1
      say(wordsRef.current.lifted(titleText(value), columnLabel(grab.from), grab.index + 1, count))
      return true
    }
    const stepGrab = (key: GrabKey) => {
      const grab = moveGrab(boardRef.current.layout, grabRef.current, key)
      const current = movingRef.current
      if (grab.phase !== "lifted" || !current) return
      grabRef.current = grab
      if (grab.to === current.to && grab.at === current.at) return
      setMoving({ ...current, to: grab.to, at: grab.at })
      say(wordsRef.current.moved(columnLabel(grab.to), grab.at + 1, countAt(grab.to, grab.value)))
    }
    const dropKeyboard = () => {
      const grab = grabRef.current
      grabRef.current = IDLE
      setMoving(null)
      if (grab.phase !== "lifted") return
      if (!grabMoves(grab)) {
        say(wordsRef.current.cancelled)
        return
      }
      move(grab.value, grab.to, grab.at, "keyboard")
    }
    const cancelKeyboard = React.useCallback(() => {
      if (grabRef.current.phase !== "lifted") return false
      grabRef.current = IDLE
      setMoving(null)
      say(wordsRef.current.cancelled)
      return true
    }, [say, setMoving])

    // A press anywhere, or the focus leaving the board, cancels a keyboard grab.
    React.useEffect(() => {
      if (moving?.via !== "keyboard") return
      const onPointer = () => cancelKeyboard()
      document.addEventListener("pointerdown", onPointer, true)
      return () => document.removeEventListener("pointerdown", onPointer, true)
    }, [moving?.via, cancelKeyboard])
    // The slot stays in sight as the keys move it.
    useIsomorphicLayoutEffect(() => {
      if (moving?.via !== "keyboard") return
      const root = rootRef.current
      const target = root?.querySelector<HTMLElement>('[data-slot="board-drop-slot"]') ?? root?.querySelector<HTMLElement>('[data-slot="board-column"][data-drop-target]')
      target?.scrollIntoView?.({ block: "nearest", inline: "nearest" })
    }, [moving?.via, moving?.to, moving?.at])

    // The pointer's drag ------------------------------------------------------------------------------
    const drag = React.useRef<DragRecord | null>(null)
    // A card's click after a drag or a long press opens nothing (takeSwallowClick).
    const swallowClick = React.useRef(false)
    const [dragging, setDragging] = React.useState(false)

    const aim = (x: number, y: number) => {
      const root = rootRef.current
      const current = movingRef.current
      if (!root || !current) return
      const hit = document.elementFromPoint(x, y)
      const columnNode = hit?.closest<HTMLElement>('[data-slot="board-column"]')
      let to: string | null = null
      let at = 0
      if (columnNode && root.contains(columnNode)) {
        to = columnNode.dataset.value ?? null
        if (to !== null && !columnNode.hasAttribute("data-collapsed")) {
          const list = columnNode.querySelector<HTMLElement>('[data-slot="board-cards"]')
          const snap = current.snapshot[to]
          if (list && snap) {
            const top = list.getBoundingClientRect().top + list.clientTop - list.scrollTop
            const room = current.height + snap.gap
            const same = current.from === to
            const rects = snap.values
              .map((value, index) => ({ value, index }))
              .filter((entry) => entry.value !== current.value)
              .map((entry) => ({ top: top + snap.tops[entry.index] - (same && entry.index > current.index ? room : 0), height: snap.heights[entry.index] }))
            at = dropIndex(y, rects)
          }
        }
      }
      if (to !== current.to || at !== current.at) setMoving({ ...current, to, at })
    }

    const endDrag = (commit: boolean) => {
      const held = drag.current
      if (!held) return
      drag.current = null
      held.cleanup()
      if (!held.started) return
      setDragging(false)
      document.documentElement.removeAttribute("data-board-dragging")
      const current = movingRef.current
      const copy = held.copy
      const changes = current && current.to !== null && (current.to !== current.from || current.at !== current.index)
      if (commit && current && changes && current.to !== null) {
        copy?.remove()
        setMoving(null)
        move(current.value, current.to, current.at, "pointer")
        return
      }
      // Cancelled, or dropped outside every column: the copy settles back on standard (it jumps under
      // reduced motion, whose durations are 0), then the card shows again.
      if (current && current.to === null) say(wordsRef.current.cancelled)
      const origin = current ? cardsIn(rootRef.current).find((node) => node.dataset.value === current.value) : null
      const box = origin?.getBoundingClientRect()
      const duration = parseFloat(window.getComputedStyle(document.documentElement).getPropertyValue("--motion-duration-standard")) || 0
      if (copy && box && duration > 0) {
        copy.style.transition = `left ${duration}ms var(--motion-easing-standard), top ${duration}ms var(--motion-easing-standard)`
        copy.style.left = `${box.left}px`
        copy.style.top = `${box.top}px`
        window.setTimeout(() => {
          copy.remove()
          if (movingRef.current?.via === "pointer") setMoving(null)
        }, duration + 20)
      } else {
        copy?.remove()
        setMoving(null)
      }
    }

    const pointerDown = (event: React.PointerEvent<HTMLElement>, value: string, locked: boolean) => {
      // Read-only: a press is only the title's click, which opens the card.
      if (event.button !== 0 || !event.isPrimary || locked || drag.current || readOnlyRef.current) return
      if (event.target instanceof Element && event.target.closest(CONTROLS)) return
      const root = rootRef.current
      const card = event.currentTarget
      if (!root) return
      swallowClick.current = false
      const box = card.getBoundingClientRect()
      const touch = event.pointerType === "touch"

      const begin = (x: number, y: number) => {
        const held = drag.current
        if (!held || held.started) return
        held.started = true
        if (held.timer) clearTimeout(held.timer)
        // The copy takes the ring over from the card, whose place stays empty.
        card.removeAttribute("data-armed")
        swallowClick.current = true
        const now = card.getBoundingClientRect()
        const place = placeOf(boardRef.current.layout, value)
        const from = place ? boardRef.current.layout[place.column].column : ""
        // The copy that follows the pointer: on <body>, so no clipping parent cuts it; out of the
        // accessibility tree and inert, its ids taken off.
        const copy = document.createElement("div")
        copy.className = "ud-board-card"
        copy.setAttribute("data-drag-copy", "")
        copy.setAttribute("aria-hidden", "true")
        copy.setAttribute("inert", "")
        copy.innerHTML = copyMarkup(card)
        copy.style.left = `${now.left}px`
        copy.style.top = `${now.top}px`
        copy.style.width = `${now.width}px`
        copy.style.height = `${now.height}px`
        copy.style.padding = window.getComputedStyle(card).padding
        document.body.appendChild(copy)
        held.copy = copy
        held.offsetX = held.x - now.left
        held.offsetY = held.y - now.top
        setDragging(true)
        document.documentElement.setAttribute("data-board-dragging", "")
        setMoving({ via: "pointer", value, from, index: place?.index ?? 0, to: from, at: place?.index ?? 0, height: card.offsetHeight, html: "", snapshot: measure(root) })
        if (touch) {
          // Lifted, a touch drags: the page must not pan under it.
          const stop = (touchEvent: TouchEvent) => touchEvent.preventDefault()
          document.addEventListener("touchmove", stop, { passive: false })
          const previous = held.cleanup
          held.cleanup = () => {
            previous()
            document.removeEventListener("touchmove", stop)
          }
          if (typeof navigator !== "undefined") navigator.vibrate?.(10)
        }
        follow(x, y)
        // Within 48px of the board's sides it scrolls sideways; within 48px of a list's ends the list scrolls.
        const tick = () => {
          const current = drag.current
          if (!current || !current.started) return
          const rootBox = root.getBoundingClientRect()
          const side = autoScroll({ x: current.lastX, y: current.lastY }, rootBox)
          if (side.x) root.scrollLeft += side.x
          const to = movingRef.current?.to
          const list = to ? columnsIn(root).find((node) => node.dataset.value === to)?.querySelector<HTMLElement>('[data-slot="board-cards"]') : null
          if (list) {
            const listBox = list.getBoundingClientRect()
            const ends = autoScroll({ x: current.lastX, y: current.lastY }, listBox)
            if (ends.y && current.lastX >= listBox.left && current.lastX <= listBox.right) list.scrollTop += ends.y
          }
          if (side.x || list) aim(current.lastX, current.lastY)
          current.frame = window.requestAnimationFrame(tick)
        }
        held.frame = window.requestAnimationFrame(tick)
      }

      const follow = (x: number, y: number) => {
        const held = drag.current
        if (!held?.copy) return
        held.lastX = x
        held.lastY = y
        held.copy.style.left = `${x - held.offsetX}px`
        held.copy.style.top = `${y - held.offsetY}px`
        aim(x, y)
      }

      const onMove = (moveEvent: PointerEvent) => {
        const held = drag.current
        if (!held || moveEvent.pointerId !== held.id) return
        held.lastX = moveEvent.clientX
        held.lastY = moveEvent.clientY
        if (held.started) {
          follow(moveEvent.clientX, moveEvent.clientY)
          return
        }
        const distance = Math.hypot(moveEvent.clientX - held.x, moveEvent.clientY - held.y)
        if (touch) {
          // Before the long press, a touch that moves scrolls.
          if (distance > LONG_PRESS_SLOP) endDrag(false)
        } else if (distance >= DRAG_THRESHOLD) begin(moveEvent.clientX, moveEvent.clientY)
      }
      const onUp = (upEvent: PointerEvent) => {
        if (drag.current && upEvent.pointerId === drag.current.id) endDrag(true)
      }
      const onCancel = (cancelEvent: PointerEvent) => {
        if (drag.current && cancelEvent.pointerId === drag.current.id) endDrag(false)
      }
      const onKey = (keyEvent: KeyboardEvent) => {
        if (keyEvent.key !== "Escape" || !drag.current?.started) return
        keyEvent.preventDefault()
        keyEvent.stopPropagation()
        say(wordsRef.current.cancelled)
        endDrag(false)
      }
      // Android opens its own menu on a long press: the drag takes it.
      const onMenu = (menuEvent: Event) => {
        if (drag.current) menuEvent.preventDefault()
      }
      window.addEventListener("pointermove", onMove)
      window.addEventListener("pointerup", onUp)
      window.addEventListener("pointercancel", onCancel)
      window.addEventListener("keydown", onKey, true)
      window.addEventListener("contextmenu", onMenu, true)
      const record: DragRecord = {
        id: event.pointerId,
        type: event.pointerType,
        value,
        x: event.clientX,
        y: event.clientY,
        started: false,
        timer: null,
        offsetX: event.clientX - box.left,
        offsetY: event.clientY - box.top,
        copy: null,
        lastX: event.clientX,
        lastY: event.clientY,
        frame: 0,
        // endDrag clears drag.current before it calls this, so it reads the record itself.
        cleanup: () => {
          window.removeEventListener("pointermove", onMove)
          window.removeEventListener("pointerup", onUp)
          window.removeEventListener("pointercancel", onCancel)
          window.removeEventListener("keydown", onKey, true)
          window.removeEventListener("contextmenu", onMenu, true)
          if (record.timer) clearTimeout(record.timer)
          if (record.frame) window.cancelAnimationFrame(record.frame)
          card.removeAttribute("data-armed")
        },
      }
      // A touch lifts after a 500ms long press that stays within 8px (ListRow's numbers): the copy and
      // its ring show then, before the finger moves. A mouse or pen held still for DRAG_HOLD_MS arms
      // the card: the ring shows on it in place, and the drag itself still starts at DRAG_THRESHOLD.
      // The mark is written on the card itself, not through state, so the ring waits for no render of
      // the board (React does not manage the attribute, so a render leaves it alone).
      if (touch) record.timer = setTimeout(() => begin(record.lastX, record.lastY), LONG_PRESS_MS)
      else
        record.timer = setTimeout(() => {
          record.timer = null
          if (drag.current === record && !record.started) card.setAttribute("data-armed", "")
        }, DRAG_HOLD_MS)
      drag.current = record
    }
    // Chromium decides at the touch's start whether its moves may be cancelled: a listener that is
    // not passive must already be on the board then, or the lifted card's touch pans the page. A
    // read-only board lifts nothing, so its scroll waits on no listener.
    React.useEffect(() => {
      const root = rootRef.current
      if (!root || readOnly) return
      const hold = (event: TouchEvent) => {
        if (drag.current?.started && event.cancelable) event.preventDefault()
      }
      root.addEventListener("touchmove", hold, { passive: false })
      return () => root.removeEventListener("touchmove", hold)
    }, [readOnly])
    React.useEffect(
      () => () => {
        const held = drag.current
        drag.current = null
        held?.cleanup()
        held?.copy?.remove()
        if (held?.started) document.documentElement.removeAttribute("data-board-dragging")
      },
      [],
    )

    const spaceTook = React.useRef(false)

    // The keys ------------------------------------------------------------------------------------------
    const target = rootRef
    const lifted = () => grabRef.current.phase === "lifted"
    /** The card keys act from a card or the board itself, not from a column's own buttons. */
    const fromCards = (event: KeyboardEvent) => {
      const node = event.target as Element | null
      return node === rootRef.current || Boolean(node?.closest?.('[data-slot="board-card"]'))
    }
    const go = (key: BoardKey, moveFocus = true) => {
      const next = step(boardRef.current.layout, highlightRef.current !== null && allValues.includes(highlightRef.current) ? highlightRef.current : null, key)
      if (next === null) return false
      setHighlight(next)
      setKeyed(true)
      if (moveFocus) focusCard(next)
      return true
    }
    // J and K. keys="page" listens on the document too: from the page outside the board (its peek)
    // only the highlight moves, as ListRow's do; from nowhere (<body>) the focus follows.
    const pageKeys = keys === "page"
    const jk = (key: "j" | "k", event: KeyboardEvent) => {
      if (lifted()) return false
      const node = event.target as Node | null
      const inBoard = node instanceof Node && Boolean(rootRef.current?.contains(node))
      if (inBoard || !pageKeys) return fromCards(event) && go(key)
      const nowhere = node === document.body || node === document.documentElement
      return go(key, nowhere)
    }
    const cardLocked = (value: string | null) => Boolean(value && cardsIn(rootRef.current).find((node) => node.dataset.value === value)?.hasAttribute("data-locked"))

    useShortcut("ArrowDown", (event) => (lifted() ? (stepGrab("ArrowDown"), true) : fromCards(event) && go("ArrowDown")), { target })
    useShortcut("ArrowUp", (event) => (lifted() ? (stepGrab("ArrowUp"), true) : fromCards(event) && go("ArrowUp")), { target })
    useShortcut("ArrowLeft", (event) => (lifted() ? (stepGrab("ArrowLeft"), true) : fromCards(event) && go("ArrowLeft")), { target })
    useShortcut("ArrowRight", (event) => (lifted() ? (stepGrab("ArrowRight"), true) : fromCards(event) && go("ArrowRight")), { target })
    useShortcut("j", (event) => jk("j", event), { target: pageKeys ? "document" : target })
    useShortcut("k", (event) => jk("k", event), { target: pageKeys ? "document" : target })
    useShortcut("Home", (event) => (lifted() ? (stepGrab("Home"), true) : fromCards(event) && go("Home")), { target })
    useShortcut("End", (event) => (lifted() ? (stepGrab("End"), true) : fromCards(event) && go("End")), { target })
    useShortcut("ctrl+Home", (event) => !lifted() && fromCards(event) && go("ctrl+Home"), { target })
    useShortcut("ctrl+End", (event) => !lifted() && fromCards(event) && go("ctrl+End"), { target })
    // Space lifts the card whose title has the focus, and drops a lifted one; Enter drops too.
    useShortcut(
      "space",
      (event) => {
        if (lifted()) {
          spaceTook.current = true
          dropKeyboard()
          return true
        }
        // Read-only: Space is the title's own (a button's opens it).
        if (readOnlyRef.current) return false
        const from = event.target as HTMLElement
        if (!from.matches?.('[data-slot="board-card-title"]')) return false
        const value = from.closest<HTMLElement>('[data-slot="board-card"]')?.dataset.value ?? null
        if (value === null) return false
        setHighlight(value)
        spaceTook.current = true
        return liftCard(value, cardLocked(value))
      },
      { target, single: false },
    )
    useShortcut("Enter", () => (lifted() ? (dropKeyboard(), true) : false), { target })
    useShortcut(
      "o",
      (event) => {
        if (lifted() || !fromCards(event)) return false
        const title = titleOf(highlightRef.current)
        if (!title) return false
        title.click()
        return true
      },
      { target },
    )
    useShortcut(
      "Escape",
      () => {
        if (cancelKeyboard()) return true
        return onEscape?.() === true
      },
      { target },
    )
    // S: the status, a pick of the columns; the card lands at the top of the one picked (D-86's S).
    useShortcut(
      "s",
      (event) => {
        const value = highlightRef.current
        if (readOnlyRef.current || lifted() || !fromCards(event) || value === null || !allValues.includes(value)) return false
        if (cardLocked(value)) {
          say(wordsRef.current.locked(titleText(value)))
          return true
        }
        setStatusFor(value)
        return true
      },
      { target },
    )
    // A: the owner (D-86). A function slot opens through its control; a node through its button.
    useShortcut(
      "a",
      (event) => {
        const value = highlightRef.current
        if (lifted() || !fromCards(event) || value === null || !allValues.includes(value)) return false
        const card = cardsIn(rootRef.current).find((node) => node.dataset.value === value)
        const owner = card?.querySelector<HTMLElement>('[data-slot="board-card-owner"]')
        if (!owner) return false
        if (owner.hasAttribute("data-controlled")) setOwnerFor(value)
        else owner.querySelector<HTMLElement>("button, [role='combobox']")?.click()
        return true
      },
      { target },
    )
    useShortcut(
      ["shift+F10", "ContextMenu"],
      (event) => {
        const value = highlightRef.current
        if (lifted() || !fromCards(event) || value === null || !allValues.includes(value)) return false
        // A read-only card with none of the page's items has no "•••": nothing to open.
        const card = cardsIn(rootRef.current).find((node) => node.dataset.value === value)
        if (!card?.querySelector('[data-slot="board-card-actions"]')) return false
        setMenuFor(value)
        return true
      },
      { target, single: false },
    )

    // The context holds what changes rarely, so a render of the board (a press that moves the focus, J
    // and K) leaves the columns and the cards alone: the handlers are stable and call the latest ones,
    // and the highlight is the focus store's (Δ-248).
    const latest = React.useRef({ setHighlight, move, pointerDown, onOpen })
    React.useInsertionEffect(() => {
      latest.current = { setHighlight, move, pointerDown, onOpen }
    })
    const handlers = React.useMemo(
      () => ({
        setHighlight: (value: string) => latest.current.setHighlight(value),
        move: (value: string, to: string, index: number, via: BoardMove["via"]) => latest.current.move(value, to, index, via),
        pointerDown: (event: React.PointerEvent<HTMLElement>, value: string, locked: boolean) => latest.current.pointerDown(event, value, locked),
        open: (value: string, event: React.MouseEvent<HTMLElement>) => latest.current.onOpen?.(value, event),
      }),
      [],
    )
    // The two marks a card reads once and clears: the board owns them, so the card asks.
    const takeSwallowClick = React.useCallback(() => {
      const was = swallowClick.current
      swallowClick.current = false
      return was
    }, [])
    const takeSpace = React.useCallback(() => {
      const was = spaceTook.current
      spaceTook.current = false
      return was
    }, [])
    const context = React.useMemo<BoardContextValue>(
      () => ({
        words,
        readOnly,
        headingLevel,
        instructionsId,
        focus: focusStore,
        columns,
        layout,
        moving,
        menuFor,
        setMenuFor,
        statusFor,
        setStatusFor,
        ownerFor,
        setOwnerFor,
        takeSwallowClick,
        takeSpace,
        focusCard,
        ...handlers,
      }),
      [words, readOnly, headingLevel, instructionsId, focusStore, columns, layout, moving, menuFor, setMenuFor, statusFor, setStatusFor, ownerFor, setOwnerFor, takeSwallowClick, takeSpace, focusCard, handlers],
    )

    return (
      <BoardContext.Provider value={context}>
        <div
          ref={setRoot}
          role="region"
          aria-label={label}
          data-slot="board"
          data-keyboard={keyed ? "" : undefined}
          data-dragging={dragging ? "" : undefined}
          data-lifted={moving?.via === "keyboard" ? "" : undefined}
          data-read-only={readOnly ? "" : undefined}
          className={cn("ud-board", className)}
          onKeyDownCapture={(event) => {
            // Tab while a card is lifted cancels the move; the focus goes on as usual.
            if (event.key === "Tab" && lifted()) cancelKeyboard()
          }}
          onFocusCapture={(event) => {
            onFocusCapture?.(event)
            hadCardFocus.current = (event.target as Element).matches?.('[data-slot="board-card-title"]') ?? false
          }}
          onBlurCapture={(event) => {
            onBlurCapture?.(event)
            const next = event.relatedTarget as Node | null
            if (lifted() && next && !rootRef.current?.contains(next)) cancelKeyboard()
            // The focus left the board for something else: the board no longer brings it back. A blur
            // with nowhere to go is a press on the page's blank, unless the title was taken out of the
            // page (a remount), which the next render sees: its element is no longer connected.
            if (next && !rootRef.current?.contains(next)) hadCardFocus.current = false
            else if (!next) {
              const left = event.target as Node
              queueMicrotask(() => {
                if (left.isConnected) hadCardFocus.current = false
              })
            }
          }}
          {...props}
        >
          {children}
          {/* The one instruction every card's title points at, and the one polite region. */}
          <span id={instructionsId} className="sr-only">
            {readOnly ? (words.instructionsReadOnly ?? BOARD_WORDS[language].instructionsReadOnly) : words.instructions}
          </span>
          <span role="status" className="sr-only" data-slot="board-announcer">
            {announcement}
          </span>
        </div>
      </BoardContext.Provider>
    )
  },
)
Board.displayName = "Board"

export interface BoardColumnProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** The column's key: the status or the press it stands for. */
  value: string
  /** Its name: "En production". */
  label: string
  /** A 16px status icon before the name. */
  icon?: React.ReactNode
  /** The advisory limit: "4 / 6", then "Plein" over it. */
  limit?: number
  /** A sum after the count: "38 pièces". */
  sum?: React.ReactNode
  /** Folded to a 44px strip that still takes drops at its top. */
  collapsed?: boolean
  defaultCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  /** Its count while folded (its cards are not drawn then); by default its children's. */
  count?: number
  /** Buttons in the header, such as a ghost "+" (IconButton "Nouvelle commande"). */
  actions?: React.ReactNode
  /** The column's own items in its "•••", after Replier. */
  menu?: React.ReactNode
  /** An empty column's one line; by default "Aucune commande". */
  empty?: React.ReactNode
  /** Three skeleton cards while its cards load. */
  loading?: boolean
}

const BoardColumn = React.forwardRef<HTMLElement, BoardColumnProps>(
  (
    { value, label, icon, limit, sum, collapsed: collapsedProp, defaultCollapsed = false, onCollapsedChange, count: countProp, actions, menu, empty, loading = false, children, className, ...props },
    ref,
  ) => {
    const context = useBoard("BoardColumn")
    const { words, moving } = context
    const id = React.useId()
    const [inner, setInner] = React.useState(defaultCollapsed)
    const collapsed = collapsedProp ?? inner
    const sectionRef = React.useRef<HTMLElement | null>(null)
    const setSection = React.useCallback(
      (node: HTMLElement | null) => {
        sectionRef.current = node
        if (typeof ref === "function") ref(node)
        else if (ref) ref.current = node
      },
      [ref],
    )
    // A person folded or opened the column: the button they pressed is gone with the header it sat in,
    // so the focus goes to the button that took its place, the strip when folded and the column's
    // "•••" when open, never to <body>.
    const toggling = React.useRef(false)
    // Replier was picked in the column's "•••": its menu must not hand the focus back to that trigger.
    const folding = React.useRef(false)
    const setCollapsed = (next: boolean) => {
      toggling.current = true
      if (collapsedProp === undefined) setInner(next)
      onCollapsedChange?.(next)
    }
    useIsomorphicLayoutEffect(() => {
      if (!collapsed) folding.current = false
      if (!toggling.current) return
      toggling.current = false
      const node = sectionRef.current?.querySelector<HTMLElement>(collapsed ? '[data-slot="board-column-toggle"]' : '[data-slot="board-column-more"]')
      node?.focus({ preventScroll: true })
    }, [collapsed])
    const cards = React.Children.toArray(children).filter(React.isValidElement)
    const count = countProp ?? cards.length
    const state = limitState(count, limit)
    const Heading = `h${context.headingLevel}` as "h2"
    const target = moving !== null && moving.to === value
    const said = `${words.count(count, limit)}${state === "over" ? `, ${words.full.toLocaleLowerCase()}` : ""}`
    const shown = limit !== undefined ? `${count} / ${limit}` : String(count)
    const slot = moving && target && !collapsed ? slotTop(moving) : null
    const growing = moving && target && moving.from !== moving.to ? moving.height + (moving.snapshot[value]?.gap ?? 8) : 0

    if (collapsed) {
      return (
        <section
          ref={setSection}
          data-slot="board-column"
          data-value={value}
          data-label={label}
          data-count={count}
          data-collapsed=""
          data-drop-target={target ? "" : undefined}
          aria-labelledby={`${id}-heading`}
          className={cn("ud-board-column", className)}
          {...props}
        >
          <div className="ud-board-column-header">
            <Heading id={`${id}-heading`}>
              <button type="button" data-slot="board-column-toggle" aria-expanded="false" onClick={() => setCollapsed(false)}>
                {icon ? <span aria-hidden="true" data-slot="board-column-icon">{icon}</span> : null}
                <span data-slot="board-column-name">{label}</span>
                <span aria-hidden="true" className="ud-board-limit" data-at={state === "at" ? "" : undefined} data-over={state === "over" ? "" : undefined}>
                  {count}
                </span>
                <span data-slot="board-column-count">{`, ${said}, ${words.expand}`}</span>
              </button>
            </Heading>
          </div>
        </section>
      )
    }

    return (
      <section
        ref={setSection}
        data-slot="board-column"
        data-value={value}
        data-label={label}
        data-count={count}
        data-drop-target={target ? "" : undefined}
        aria-labelledby={`${id}-heading`}
        aria-busy={loading || undefined}
        className={cn("ud-board-column", className)}
        {...props}
      >
        <div className="ud-board-column-header">
          <Heading id={`${id}-heading`}>
            {icon ? <span aria-hidden="true" data-slot="board-column-icon">{icon}</span> : null}
            <span data-slot="board-column-name">{label}</span>
            <span data-slot="board-column-count">{`, ${said}`}</span>
          </Heading>
          {/* The count a sighted person reads; the heading says it in words. */}
          <span aria-hidden="true" className="ud-board-limit" data-at={state === "at" ? "" : undefined} data-over={state === "over" ? "" : undefined}>
            {shown}
            {state === "over" ? (
              <>
                <TriangleAlert data-slot="board-limit-icon" />
                {words.full}
              </>
            ) : null}
          </span>
          {sum ? <span data-slot="board-column-sum">{sum}</span> : null}
          <span data-slot="board-column-actions">
            {actions}
            <Menu>
              <MenuTrigger render={<Button variant="ghost" size="icon" aria-label={words.columnMore(label)} data-slot="board-column-more" />}>
                <Ellipsis aria-hidden="true" />
              </MenuTrigger>
              {/* Replier takes the trigger away: the column moves the focus to its strip itself. */}
              <MenuContent aria-label={words.columnMore(label)} align="end" finalFocus={() => !folding.current}>
                <MenuItem
                  onClick={() => {
                    folding.current = true
                    setCollapsed(true)
                  }}
                >
                  {words.collapse}
                </MenuItem>
                {menu ? (
                  <>
                    <MenuSeparator />
                    {menu}
                  </>
                ) : null}
              </MenuContent>
            </Menu>
          </span>
        </div>
        {/* An empty column says so under its header; the list still fills the column below. */}
        {!loading && count === 0 && !target ? <p data-slot="board-empty">{empty ?? words.empty}</p> : null}
        <ul role="list" data-slot="board-cards" className="ud-board-cards" style={growing ? { paddingBlockEnd: `calc(var(--space-2) + ${growing}px)` } : undefined}>
          {loading
            ? [0, 1, 2].map((index) => (
                <li key={`loading-${index}`} aria-hidden="true" data-slot="board-card-loading" className="ud-board-card">
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-3 w-2/5" />
                </li>
              ))
            : children}
          {slot !== null && moving ? (
            moving.via === "keyboard" ? (
              <li
                aria-hidden="true"
                inert
                data-slot="board-drop-slot"
                data-copy=""
                style={{ top: slot, height: moving.height }}
              >
                <div className="ud-board-card" data-lifted="" dangerouslySetInnerHTML={{ __html: moving.html }} />
              </li>
            ) : (
              <li aria-hidden="true" data-slot="board-drop-slot" style={{ top: slot, height: moving.height }} />
            )
          ) : null}
        </ul>
      </section>
    )
  },
)
BoardColumn.displayName = "BoardColumn"

export interface BoardCardProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, "title" | "value"> {
  /** The card's key: the job's code. */
  value: string
  /** The title, the card's name and its one press. Two lines at most. */
  title: React.ReactNode
  /** The title's words for the announcements, when title is not a string. */
  titleText?: string
  /** Opens a page: the title is a link. Otherwise a button that calls the Board's onOpen. */
  href?: string
  /** The meta line: DueDate (due or Overdue), never the code or a description (Labels E). */
  meta?: React.ReactNode
  /**
   * The owner at the meta line's end: a ghost Picker whose value is Avatar sm with the first name
   * beside it (D-64, D-104), never the avatar alone; the name in a `truncate` span inside a
   * `max-w-full` row, so a narrow card cuts it with an ellipsis. A function receives A's control.
   */
  owner?: React.ReactNode | ((control: BoardOwnerControl) => React.ReactNode)
  /** The page's own items in the card's "•••", after the moves. */
  menu?: React.ReactNode
  /** Shows a lock; it cannot be lifted or moved. */
  locked?: boolean
  /** Its change is saving. */
  pending?: boolean
  /** Its peek is open: aria-current, and the hover tone stays. */
  current?: boolean
}

const BoardCard = React.forwardRef<HTMLLIElement, BoardCardProps>(
  ({ value, title, titleText, href, meta, owner, menu, locked = false, pending = false, current = false, className, style, onPointerDown, onClickCapture, ...props }, ref) => {
    const context = useBoard("BoardCard")
    const { words, moving, columns, layout, readOnly } = context
    const id = React.useId()
    const name = titleText ?? (typeof title === "string" ? title : value)
    const place = placeOf(layout, value)
    const column = place ? layout[place.column] : null
    const columnValue = column?.column ?? ""
    const index = place?.index ?? 0
    const last = (column?.values.length ?? 1) - 1
    const { highlighted, isTabStop } = useCardFocus(context.focus, value)
    const origin = moving?.value === value
    const shift = shiftOf(moving, columnValue, value)
    const menuOpen = context.menuFor === value
    const statusOpen = context.statusFor === value
    const ownerOpen = context.ownerFor === value
    const titleSelector = () => document.querySelector<HTMLElement>(`[data-slot="board-card"][data-value="${CSS.escape(value)}"] [data-slot="board-card-title"]`)

    const titleProps = {
      "data-slot": "board-card-title",
      tabIndex: isTabStop ? 0 : -1,
      "aria-current": current ? ("true" as const) : undefined,
      "aria-describedby": [meta || owner || locked ? `${id}-meta` : null, context.instructionsId].filter(Boolean).join(" "),
      onFocus: () => context.setHighlight(value),
      onKeyUp: (event: React.KeyboardEvent<HTMLElement>) => {
        // Space lifted or dropped on its way down: its key up must not click the title open.
        const took = context.takeSpace()
        if (event.key === " " && took) event.preventDefault()
      },
    }

    // Read-only (Δ-269): no moves, and no "•••" when the page gave no items either.
    const moves = readOnly ? null : (
      <>
        <MenuSub>
          <MenuSubTrigger icon={<ArrowRightLeft />} disabled={locked}>
            {words.moveTo}
          </MenuSubTrigger>
          <MenuSubContent aria-label={words.moveTo}>
            {columns.map((entry) => (
              <MenuItem key={entry.value} disabled={entry.value === columnValue} onClick={() => context.move(value, entry.value, 0, "menu")}>
                {entry.label}
              </MenuItem>
            ))}
          </MenuSubContent>
        </MenuSub>
        <MenuItem icon={<ArrowUpToLine />} disabled={locked || index === 0} onClick={() => context.move(value, columnValue, 0, "menu")}>
          {words.toTop}
        </MenuItem>
        <MenuItem icon={<ArrowDownToLine />} disabled={locked || index >= last} onClick={() => context.move(value, columnValue, last, "menu")}>
          {words.toBottom}
        </MenuItem>
      </>
    )

    return (
      <li
        ref={ref}
        data-slot="board-card"
        data-value={value}
        data-title={name}
        data-highlighted={highlighted ? "" : undefined}
        data-locked={locked ? "" : undefined}
        data-current={current ? "" : undefined}
        data-moving-origin={origin ? "" : undefined}
        data-shifted={moving ? "" : undefined}
        aria-busy={pending || undefined}
        className={cn("ud-board-card", className)}
        style={shift ? { ...style, transform: `translateY(${shift}px)` } : style}
        onPointerDown={(event) => {
          onPointerDown?.(event)
          if (!event.defaultPrevented) context.pointerDown(event, value, locked)
        }}
        // The click a drag or a long press ends with opens nothing; a key's click (detail 0) always goes through.
        onClickCapture={(event) => {
          onClickCapture?.(event)
          if (event.detail > 0 && context.takeSwallowClick()) {
            event.preventDefault()
            event.stopPropagation()
          }
        }}
        {...props}
      >
        {href !== undefined ? (
          <a {...titleProps} className="ud-board-card-title" href={href}>
            {title}
          </a>
        ) : (
          <button {...titleProps} className="ud-board-card-title" type="button" onClick={(event) => context.open(value, event)}>
            {title}
          </button>
        )}
        {meta || owner || locked || pending ? (
          <div id={`${id}-meta`} className="ud-board-card-meta">
            {locked ? <Lock role="img" aria-label={words.lockedLabel} data-slot="board-card-lock" /> : null}
            {pending ? <Spinner size="sm" /> : null}
            {meta}
            {owner ? (
              <span data-slot="board-card-owner" data-controlled={typeof owner === "function" ? "" : undefined}>
                {typeof owner === "function"
                  ? owner({
                      open: ownerOpen,
                      onOpenChange: (next) => context.setOwnerFor(next ? value : null),
                      // The popup hands the focus back to the card's title, after Base UI's own return.
                      finalFocus: titleSelector,
                    })
                  : owner}
              </span>
            ) : null}
          </div>
        ) : null}
        {moves || menu ? (
          <span data-slot="board-card-actions">
            <Menu open={menuOpen} onOpenChange={(next) => context.setMenuFor(next ? value : null)}>
              <MenuTrigger render={<Button variant="ghost" size="icon" aria-label={words.more(name)} />}>
                <Ellipsis aria-hidden="true" />
              </MenuTrigger>
              <MenuContent aria-label={words.more(name)} align="end" finalFocus={() => titleSelector() ?? true}>
                {moves}
                {moves && menu ? <MenuSeparator /> : null}
                {menu}
              </MenuContent>
            </Menu>
          </span>
        ) : null}
        {statusOpen ? (
          // S: the columns as a status Picker, on the card; a pick lands the card at that column's top.
          <span data-slot="board-card-status" className="pointer-events-none absolute inset-0">
            <Picker
              label={words.status}
              items={columns.map((entry) => ({ value: entry.value, label: entry.label }))}
              value={columnValue}
              open
              onOpenChange={(next) => {
                if (next) return
                context.setStatusFor(null)
                window.requestAnimationFrame(() => {
                  const title = titleSelector()
                  if (title && !title.contains(document.activeElement)) title.focus({ preventScroll: true })
                })
              }}
              onValueChange={(next) => {
                if (next && next !== columnValue) context.move(value, next, 0, "keyboard")
              }}
              className="absolute inset-0 h-auto min-h-0 opacity-0"
            />
          </span>
        ) : null}
      </li>
    )
  },
)
BoardCard.displayName = "BoardCard"

export { Board, BoardColumn, BoardCard }
