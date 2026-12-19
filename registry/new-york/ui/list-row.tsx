"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Checkbox } from "@/components/ui/checkbox"
import { Counter } from "@/components/ui/counter"
import { SELECTION_WORDS, selectionLanguage, type SelectionWords } from "@/components/ui/selection-core"
import type { UseSelectionResult } from "@/components/ui/use-selection"
import { useShortcut } from "@/components/ui/use-shortcut"

// ListRow (wave 3, roadmap spec 7, D-86 proposed): one item of a list someone works through, such as a
// job queue. Kaleb, Q2: "Title opens, controls work (Recommended)". Rules:
// - The title is the one press: a <button> (opens in the page, such as a peek) or an <a href> (opens a
//   page) whose ::after stretches over the row, so a press anywhere on it opens it. The check, the
//   controls (pickers) and the actions ("•••") sit on top and work in place; their popups stop their
//   events (isolateEvent), so a press in them never opens the row.
// - A row with nothing to open (no href, no onOpen: a machine with its switch) is static (v5.1.0,
//   Δ-261 proposed): its title is text, a <span> with the same Tab stop, description and keys, and
//   the row takes no pointer hand, no hover and no press. Enter and O open nothing; J, K, the long
//   press and the ticks work as on any row. It has no peek, so its controls need a keyboard route of
//   their own (v5.2.0, Q-13): Space on its title presses its first control that works, where Space
//   ticks nothing, and with no ContextMenu around the list its controls stay in the Tab order.
// - A list, not a grid or a listbox: a listbox may not hold the check and the pickers, and a grid's
//   cell navigation is the edit grid's (wave 5). Every control keeps its own role.
// - One Tab stop: the highlighted row's title (roving tabindex). The check, the controls and the
//   actions are tabindex -1, reached by the keys (X or Space, S, A), the row's context menu (Shift+F10)
//   and the peek; a static row with no context menu keeps its controls (Q-13). tabStop="check" makes
//   the check the Tab stop instead (the task tool, D-65 rule 9).
// - J and K (or the arrows) move the highlight, which is apart from the ticks: J and K never tick, a
//   tick never moves the highlight. A click on the title sets it; a press on the check, hover and a
//   Shift or Ctrl tick never do. When the highlighted row leaves, the highlight moves to the next row,
//   else the previous.
// - The ring is drawn inside the row, on the title's ::after, so no pane or list that clips cuts it.
// - Its look is ud-list-row in dist/tokens.css, shared with static pages (D-83's pattern), so the
//   component needs the stylesheet of its release.
// - The check takes no room at rest (wave 4, W4-34; Kaleb: "the checkboxes  deefault dont
//   appear"). On a mouse from 768px it shows on the row pointed at or focused by the keys, and on every
//   row once one is ticked. On touch, and under 768px, a long press (500ms, cancelled by a move over
//   8px) ticks the row and enters selection mode: every row shows its check and a tap toggles instead
//   of opening, until the ticks clear (the bulk bar's Clear selection, Escape, or Back). A row with a
//   leading icon or avatar swaps it with the check, so its title never moves; a row with none opens the
//   check's room at its start, its height unchanged.
//
//   const selection = useSelection({ ids })
//   <ListRows aria-label="Travaux" selection={selection} highlight={h} onHighlightChange={setH}>
//     {jobs.map((job) => (
//       <ListRow key={job.code} value={job.code} title={job.title} onOpen={() => open(job.code)}
//         meta={<ListRowMeta>{due(job)}</ListRowMeta>} controls={<Picker trigger="ghost" … />} />
//     ))}
//   </ListRows>

export interface ListRowWords extends SelectionWords {
  /** The check's name: "Sélectionner 24 casquettes brodées". */
  select: (title: string) => string
  /**
   * ListRowsSelectAll's label: "Tout sélectionner" (Δ-264). Optional, as every word a minor adds, so a
   * v5.0.1 words record still types; LIST_ROW_WORDS' by default.
   */
  selectAll?: string
}

export const LIST_ROW_WORDS: Record<"fr" | "en", Required<ListRowWords>> = {
  fr: { ...SELECTION_WORDS.fr, select: (title) => `Sélectionner ${title}`, selectAll: "Tout sélectionner" },
  en: { ...SELECTION_WORDS.en, select: (title) => `Select ${title}`, selectAll: "Select all" },
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

/** A long press ticks its row: 500ms, the ContextMenu's long press (D-78), cancelled past 8px of movement. */
export const LONG_PRESS_MS = 500
export const LONG_PRESS_SLOP = 8

/** A press that is a long press here: touch and pen at any width, a mouse only under 768px (where no hover shows the check). */
function longPressPointer(pointerType: string): boolean {
  if (pointerType !== "mouse") return true
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(max-width: 767.98px)").matches
}

// The area a ContextMenu opens on (context-menu.tsx): around a list, its rows' controls are reached by the menu.
const CONTEXT_MENU_AREA = "[data-slot=context-menu-trigger]"
const FOCUSABLE ='button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"]), [role="button"], [role="checkbox"], [role="combobox"]'
const ITEM = '[data-slot="list-row"], [data-slot="list-row-group-toggle"]'
const CONTROLS = '[data-slot="list-row-controls"], [data-slot="list-row-actions"]'

interface ListRowsContextValue {
  highlight: string | null
  tabStop: string | null
  tabStopPart: "title" | "check"
  selection?: UseSelectionResult
  words: ListRowWords
  setHighlight: (value: string) => void
  /** Space on a title ticks (a selection, and the keys listen): its key up must not open the row. */
  spaceTicks: boolean
  /** A press on a title: Shift ranges, Ctrl or Cmd toggles a button title. True when it took the press. */
  titlePress: (value: string, event: React.MouseEvent<HTMLElement>) => boolean
  checkPress: (value: string, event: React.MouseEvent<HTMLElement>) => void
  /** Selection mode (a long press on touch): every check shows and a tap toggles instead of opening. */
  selecting: boolean
  /** A long press ticks its row and enters selection mode. */
  longPress: boolean
  longPressTick: (value: string) => void
  /** A tick refused on a row that cannot be ticked (Δ-263): its reason, said in the polite region. */
  refuse: (reason: string) => void
}

const ListRowsContext = React.createContext<ListRowsContextValue | null>(null)

function useListRows(part: string): ListRowsContextValue {
  const context = React.useContext(ListRowsContext)
  if (!context) throw new Error(`${part} must be inside <ListRows>`)
  return context
}

/** The rows and group headings shown, in the order J and K walk them. */
function itemsIn(root: HTMLElement | null): HTMLElement[] {
  return root ? Array.from(root.querySelectorAll<HTMLElement>(ITEM)) : []
}

/** A mark for the history entry selection mode pushes, new each time it starts (read only in a handler). */
function newHistoryMark(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

/** Why a row cannot be ticked (ListRow's unselectable, Δ-263), or null when it can. */
function refusalOf(item: HTMLElement | null | undefined): string | null {
  if (!item?.hasAttribute("data-unselectable")) return null
  return item.querySelector('[data-slot="list-row-unselectable"]')?.textContent || null
}

/**
 * The element that takes the focus for an item: a group's toggle, a row's title, or its check with
 * tabStop="check". Only an enabled check: a disabled one (a row that cannot be ticked, Δ-263) takes no
 * focus, so its title does, and ListRow makes that title the Tab stop.
 */
function focusTarget(item: HTMLElement | null, part: "title" | "check"): HTMLElement | null {
  if (!item) return null
  if (item.matches('[data-slot="list-row-group-toggle"]')) return item
  if (part === "check") {
    const check = item.querySelector<HTMLElement>('[data-slot="list-row-check"] :is(button, input, [role="checkbox"])')
    if (check && !check.matches(':disabled, [aria-disabled="true"]')) return check
  }
  return item.querySelector<HTMLElement>('[data-slot="list-row-title"]')
}

export interface ListRowsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** The list's name, on its <ul>. A grouped list names each group by its heading instead. */
  "aria-label"?: string
  /** The selection (useSelection). Each row gets its check, and the count is said in a polite region. */
  selection?: UseSelectionResult
  /** The highlighted row's value: the keyboard's place, apart from the ticks. */
  highlight?: string | null
  defaultHighlight?: string | null
  onHighlightChange?: (value: string | null) => void
  /** Where the keys listen: the whole page (the list is the screen's subject), inside the list, or nowhere. */
  keys?: "page" | "list" | "none"
  /** The row's Tab stop: its title (the default) or its check (the task tool, D-65 rule 9). */
  tabStop?: "title" | "check"
  /** Children are ListRowGroup sections instead of rows. */
  grouped?: boolean
  /** The page's own Escape step, between an open popup and clearing the ticks (closing its peek). Return true when it took the press. */
  onEscape?: () => boolean | void
  /** Every word, in place of the page language's (LIST_ROW_WORDS). */
  words?: Partial<ListRowWords>
  /** The words' language; by default the list's nearest lang, else <html lang>. */
  lang?: "fr" | "en"
  /**
   * Selection mode: every row shows its check and a tap on a row toggles it instead of opening it.
   * A long press enters it; it ends when the ticks clear (Clear selection, Escape) or on Back.
   * Controlled with onSelectingChange, such as a "Sélectionner" button in a phone toolbar.
   */
  selecting?: boolean
  defaultSelecting?: boolean
  onSelectingChange?: (selecting: boolean) => void
  /** A long press on a row ticks it and enters selection mode (touch, and a mouse under 768px). On by default with a selection. */
  longPress?: boolean
  /** Back leaves the selection mode a long press entered, through a history entry of its own (Android's Back). On by default. */
  selectionBack?: boolean
}

const ListRows = React.forwardRef<HTMLDivElement, ListRowsProps>(
  (
    {
      "aria-label": ariaLabel,
      children,
      className,
      defaultHighlight = null,
      grouped = false,
      highlight: highlightProp,
      keys = "page",
      lang,
      onEscape,
      onHighlightChange,
      selection,
      tabStop: tabStopPart = "title",
      words: wordProps,
      selecting: selectingProp,
      defaultSelecting = false,
      onSelectingChange,
      longPress: longPressProp = true,
      selectionBack = true,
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
    const [language, setLanguage] = React.useState<"fr" | "en">(lang ?? "fr")
    useIsomorphicLayoutEffect(() => setLanguage(lang ?? selectionLanguage(rootRef.current)), [lang])
    const words = { ...LIST_ROW_WORDS[language], ...wordProps }

    const [inner, setInner] = React.useState<string | null>(defaultHighlight)
    const highlight = highlightProp !== undefined ? highlightProp : inner
    const highlightRef = React.useRef(highlight)
    // The committed highlight, set as the render commits; setHighlight also sets it at once.
    React.useInsertionEffect(() => {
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

    // The order shown, read from the rows rendered: a folded group's rows are not there.
    const [order, setOrder] = React.useState<string[]>([])
    const orderRef = React.useRef<string[]>([])
    const focusInside = React.useRef(false)
    useIsomorphicLayoutEffect(() => {
      const root = rootRef.current
      const next = itemsIn(root).map((item) => item.dataset.value ?? "")
      const previous = orderRef.current
      orderRef.current = next
      if (next.length !== previous.length || next.some((value, index) => value !== previous[index])) setOrder(next)
      // The highlighted row left (filtered out, archived): the next row, else the previous one. The
      // focus follows only if it was in the list and has nowhere else to be.
      const current = highlightRef.current
      if (current !== null && !next.includes(current) && previous.includes(current)) {
        const at = previous.indexOf(current)
        const after = previous.slice(at + 1).find((value) => next.includes(value))
        const before = previous.slice(0, at).reverse().find((value) => next.includes(value))
        const moved = after ?? before ?? null
        const active = document.activeElement
        const lost = focusInside.current && (!active || active === document.body || !active.isConnected)
        setHighlight(moved)
        if (lost && moved) {
          const item = itemsIn(root).find((node) => node.dataset.value === moved) ?? null
          window.requestAnimationFrame(() => focusTarget(item, tabStopPart)?.focus())
        }
      }
    })

    // The controls and the actions are reached by keys, the context menu and the peek: never by Tab.
    // A control that renders later, or sets its own tabindex again, is caught by the observer. A static
    // row has no peek: with no ContextMenu around the list, its controls keep their Tab stop (v5.2.0,
    // Q-13), and one taken before the row turned static gets its own tabindex back.
    React.useEffect(() => {
      const root = rootRef.current
      if (!root) return
      const taken = new WeakMap<HTMLElement, string | null>()
      const untab = () => {
        const menu = Boolean(root.closest(CONTEXT_MENU_AREA))
        root.querySelectorAll<HTMLElement>('[data-slot="list-row-controls"], [data-slot="list-row-actions"]').forEach((slot) => {
          const keep = !menu && Boolean(slot.closest('[data-slot="list-row"]')?.hasAttribute("data-static"))
          slot.querySelectorAll<HTMLElement>(FOCUSABLE).forEach((node) => {
            if (keep) {
              if (!taken.has(node)) return
              const own = taken.get(node) ?? null
              taken.delete(node)
              if (own === null) node.removeAttribute("tabindex")
              else node.setAttribute("tabindex", own)
            } else if (node.getAttribute("tabindex") !== "-1") {
              taken.set(node, node.getAttribute("tabindex"))
              node.setAttribute("tabindex", "-1")
            }
          })
        })
      }
      untab()
      if (typeof MutationObserver === "undefined") return
      const observer = new MutationObserver(untab)
      observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ["tabindex", "data-static"] })
      return () => observer.disconnect()
    }, [])

    const tabStop = highlight !== null && order.includes(highlight) ? highlight : (order[0] ?? null)

    // The highlight's ring shows while the keys move it, also when the focus is in the peek; a press
    // anywhere hands the list back to the pointer, and the hover tone alone marks the row.
    const [keyed, setKeyed] = React.useState(false)
    React.useEffect(() => {
      if (!keyed) return
      const onPointer = () => setKeyed(false)
      document.addEventListener("pointerdown", onPointer, true)
      return () => document.removeEventListener("pointerdown", onPointer, true)
    }, [keyed])

    // The count, said once per change in a polite region mounted with the list.
    const count = selection?.count ?? 0
    const [announcement, setAnnouncement] = React.useState("")
    const lastCount = React.useRef(count)
    React.useEffect(() => {
      if (lastCount.current === count) return
      const before = lastCount.current
      lastCount.current = count
      setAnnouncement(count > 0 ? words.count(count) : before > 0 ? words.cleared : "")
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [count])
    // A tick refused (Δ-263) says the row's reason; the same reason again changes the region by a
    // no-break space, so it is said each time.
    const refuse = React.useCallback((reason: string) => setAnnouncement((now) => (now === reason ? `${reason}\u00a0` : reason)), [])

    // Selection mode (W4-34): a long press enters it; the ticks clearing ends it.
    const [innerSelecting, setInnerSelecting] = React.useState(defaultSelecting)
    const selecting = Boolean(selection) && (selectingProp ?? innerSelecting)
    const selectingRef = React.useRef(selecting)
    // The committed mode, set as the render commits; setSelecting also sets it at once.
    React.useInsertionEffect(() => {
      selectingRef.current = selecting
    })
    const setSelecting = React.useCallback(
      (next: boolean) => {
        if (next === selectingRef.current) return
        selectingRef.current = next
        if (selectingProp === undefined) setInnerSelecting(next)
        onSelectingChange?.(next)
      },
      [selectingProp, onSelectingChange],
    )
    const lastTicked = React.useRef(count)
    React.useEffect(() => {
      const before = lastTicked.current
      lastTicked.current = count
      if (before > 0 && count === 0) setSelecting(false)
    }, [count, setSelecting])
    // Back leaves the mode a long press entered: the mode holds a history entry of its own, the same
    // address with a mark in its state (the router's own state kept). Leaving it another way takes the
    // entry back off.
    const historyMark = React.useRef<string | null>(null)
    const clearRef = React.useRef<() => void>(() => undefined)
    React.useInsertionEffect(() => {
      clearRef.current = () => selection?.clear()
    })
    React.useEffect(() => {
      if (!selecting || !historyMark.current || typeof window === "undefined") return
      const mark = historyMark.current
      const onPop = () => {
        const state = window.history.state as Record<string, unknown> | null
        if (state?.udListSelecting === mark) return
        historyMark.current = null
        setSelecting(false)
        clearRef.current()
      }
      window.addEventListener("popstate", onPop)
      return () => window.removeEventListener("popstate", onPop)
    }, [selecting, setSelecting])
    React.useEffect(() => {
      if (selecting || !historyMark.current || typeof window === "undefined") return
      const mark = historyMark.current
      historyMark.current = null
      if ((window.history.state as Record<string, unknown> | null)?.udListSelecting === mark) window.history.back()
    }, [selecting])
    const longPress = Boolean(selection) && longPressProp
    const longPressTick = (value: string) => {
      if (!selection) return
      // A row that cannot be ticked: the long press says why, and selection mode does not start.
      const refused = refusalOf(items().find((node) => node.dataset.value === value))
      if (refused) {
        refuse(refused)
        return
      }
      if (!selection.isSelected(value)) selection.setSelected(value, true)
      if (!selectingRef.current && selectionBack && typeof window !== "undefined" && !historyMark.current) {
        const mark = newHistoryMark()
        historyMark.current = mark
        window.history.pushState({ ...((window.history.state as Record<string, unknown> | null) ?? {}), udListSelecting: mark }, "")
      }
      setSelecting(true)
    }

    const items = () => itemsIn(rootRef.current)
    const inList = (target: EventTarget | null) => target instanceof Node && Boolean(rootRef.current?.contains(target))
    const onPage = (target: EventTarget | null) => inList(target) || target === document.body || target === document.documentElement
    const isRow = (value: string | null) => value !== null && items().some((item) => item.dataset.slot === "list-row" && item.dataset.value === value)
    const refusal = (value: string | null) => (value === null ? null : refusalOf(items().find((item) => item.dataset.slot === "list-row" && item.dataset.value === value)))

    const focusValue = (value: string, moveFocus: boolean) => {
      const item = items().find((node) => node.dataset.value === value) ?? null
      const target = focusTarget(item, tabStopPart)
      if (!target) return
      // The row scrolls into view, not its title, so its whole height clears a floating bulk bar
      // (its scroll margin, --bulk-bar-room).
      if (moveFocus) target.focus({ preventScroll: true })
      item?.scrollIntoView?.({ block: "nearest" })
    }

    const move = (delta: 1 | -1 | "first" | "last", event: KeyboardEvent, extend = false) => {
      const values = items().map((item) => item.dataset.value ?? "")
      if (!values.length) return false
      const at = highlightRef.current === null ? -1 : values.indexOf(highlightRef.current)
      const index =
        delta === "first" ? 0 : delta === "last" ? values.length - 1 : at < 0 ? (delta > 0 ? 0 : values.length - 1) : Math.min(values.length - 1, Math.max(0, at + delta))
      const from = highlightRef.current
      const to = values[index]
      // A row that cannot be ticked (Δ-263) is stepped over by the range: from it, the range runs from
      // the anchor; to it, nothing is ticked.
      if (extend && selection && from !== null && isRow(from) && isRow(to) && from !== to && !refusal(to)) {
        if (refusal(from)) selection.range(to)
        else selection.extend(from, to)
      }
      setHighlight(to)
      setKeyed(true)
      // The focus follows from the list or from nowhere; from the peek, only the highlight moves.
      focusValue(to, onPage(event.target))
      return true
    }

    const titleOf = (value: string | null) => {
      if (value === null) return null
      const item = items().find((node) => node.dataset.value === value)
      return item?.querySelector<HTMLElement>('[data-slot="list-row-title"]') ?? null
    }

    const target = keys === "list" ? rootRef : "document"
    const enabled = keys !== "none"
    const arrowsHere = (event: KeyboardEvent) => (keys === "page" ? onPage(event.target) : inList(event.target))

    useShortcut(["j", "ArrowDown"], (event) => (event.key === "ArrowDown" && !arrowsHere(event) ? false : move(1, event)), { target, enabled })
    useShortcut(["k", "ArrowUp"], (event) => (event.key === "ArrowUp" && !arrowsHere(event) ? false : move(-1, event)), { target, enabled })
    useShortcut(["shift+j", "shift+ArrowDown"], (event) => (event.key === "ArrowDown" && !arrowsHere(event) ? false : move(1, event, true)), { target, enabled })
    useShortcut(["shift+k", "shift+ArrowUp"], (event) => (event.key === "ArrowUp" && !arrowsHere(event) ? false : move(-1, event, true)), { target, enabled })
    useShortcut(["Home", "End"], (event) => (inList(event.target) ? move(event.key === "Home" ? "first" : "last", event) : false), { target, enabled })
    // Enter on a title is the title's own click, on a check the check's (ListRowCheck); from nowhere it opens.
    useShortcut(
      "Enter",
      (event) => {
        if (event.target !== document.body) return false
        const title = titleOf(highlightRef.current)
        if (!title) return false
        title.click()
        return true
      },
      { target, enabled },
    )
    useShortcut(
      "o",
      () => {
        const title = titleOf(highlightRef.current)
        if (!title) return false
        title.click()
        return true
      },
      { target, enabled },
    )
    // X, Shift+X: tick the highlighted row, or the range to it.
    useShortcut(
      ["x", "shift+x"],
      (event) => {
        const value = highlightRef.current
        if (!selection || !isRow(value)) return false
        const refused = refusal(value)
        if (refused) {
          refuse(refused)
          return true
        }
        if (event.shiftKey) selection.range(value as string)
        else selection.toggle(value as string)
        return true
      },
      { target, enabled },
    )
    // Space on a title ticks where rows can be ticked; on the check it is the check's own.
    useShortcut(
      ["space", "shift+space"],
      (event) => {
        const from = event.target as HTMLElement
        if (!selection || !inList(from) || !from.matches?.('[data-slot="list-row-title"]')) return false
        const value = from.closest<HTMLElement>('[data-slot="list-row"]')?.dataset.value ?? null
        if (value === null) return false
        setHighlight(value)
        const refused = refusal(value)
        if (refused) {
          refuse(refused)
          return true
        }
        if (event.shiftKey) selection.range(value)
        else selection.toggle(value)
        return true
      },
      { target, enabled, single: false },
    )
    useShortcut(
      "mod+a",
      (event) => {
        if (!selection || !inList(event.target)) return false
        selection.selectPage()
        return true
      },
      { target, enabled },
    )
    // Escape: an open popup took it first (use-overlay's guard); then the page's step (its peek); then the ticks.
    useShortcut(
      "Escape",
      (event) => {
        if (keys === "list" && !inList(event.target)) return false
        if (onEscape?.() === true) return true
        if (selection && selection.count > 0) {
          selection.clear()
          setSelecting(false)
          return true
        }
        if (selectingRef.current) {
          setSelecting(false)
          return true
        }
        return false
      },
      { target, enabled },
    )
    // T folds the highlighted row's group, or the highlighted group; nothing to fold leaves the key alone.
    useShortcut(
      "t",
      () => {
        const value = highlightRef.current
        const item = items().find((node) => node.dataset.value === value)
        const group = item?.closest<HTMLElement>('[data-slot="list-row-group"]')
        const toggle = group?.querySelector<HTMLElement>('[data-slot="list-row-group-toggle"]')
        if (!toggle) return false
        const groupValue = toggle.dataset.value ?? null
        toggle.click()
        if (groupValue !== null) {
          setHighlight(groupValue)
          window.requestAnimationFrame(() => toggle.focus({ preventScroll: true }))
        }
        return true
      },
      { target, enabled },
    )

    const context: ListRowsContextValue = {
      highlight,
      tabStop,
      tabStopPart,
      selection,
      words,
      setHighlight,
      spaceTicks: Boolean(selection) && enabled,
      // A tick never moves the highlight (nor the peek that follows it): Shift and Ctrl or Cmd+click
      // tick and return first; only the plain press that opens the row sets the highlight.
      titlePress: (value, event) => {
        // A link keeps Ctrl or Cmd+click for a new tab, as a middle click does.
        const shift = Boolean(selection) && event.shiftKey
        const ctrl = Boolean(selection) && (event.ctrlKey || event.metaKey) && event.currentTarget.tagName !== "A"
        if (shift || ctrl) {
          event.preventDefault()
          const refused = refusal(value)
          if (refused) refuse(refused)
          else if (shift) selection!.range(value)
          else selection!.toggle(value)
          return true
        }
        setHighlight(value)
        return false
      },
      checkPress: (value, event) => {
        event.preventDefault()
        event.stopPropagation()
        if (!selection) return
        const refused = refusal(value)
        if (refused) refuse(refused)
        else if (event.shiftKey) selection.range(value)
        else selection.toggle(value)
      },
      selecting,
      longPress,
      longPressTick,
      refuse,
    }

    return (
      <ListRowsContext.Provider value={context}>
        <div
          ref={setRoot}
          data-slot="list-rows"
          data-ticking={count > 0 ? "" : undefined}
          data-selecting={selecting ? "" : undefined}
          // A ContextMenu around the list leaves a touch's long press to the selection (context-menu.tsx).
          data-long-press={longPress ? "select" : undefined}
          data-keyboard={keyed ? "" : undefined}
          className={cn("ud-list-rows", className)}
          onFocusCapture={() => {
            focusInside.current = true
          }}
          onBlurCapture={(event) => {
            const next = event.relatedTarget as Node | null
            if (next && !rootRef.current?.contains(next)) focusInside.current = false
          }}
          {...props}
        >
          {grouped ? children : <ul aria-label={ariaLabel}>{children}</ul>}
          {/* The count, said once per change; outside the rows, so it takes no room (D-51). */}
          {selection ? (
            <span role="status" className="sr-only">
              {announcement}
            </span>
          ) : null}
        </div>
      </ListRowsContext.Provider>
    )
  },
)
ListRows.displayName = "ListRows"

export interface ListRowGroupProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** The group's key in the J and K order; distinct from every row's value. */
  value: string
  /** The heading: "En production". */
  label: React.ReactNode
  /** The rows in it, shown after the label; nothing at 0. */
  count?: number
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** The heading's level. Defaults to 3. */
  headingLevel?: 2 | 3 | 4
}

const ListRowGroup = React.forwardRef<HTMLElement, ListRowGroupProps>(
  ({ value, label, count, open: openProp, defaultOpen = true, onOpenChange, headingLevel = 3, children, className, ...props }, ref) => {
    const context = useListRows("ListRowGroup")
    const [inner, setInner] = React.useState(defaultOpen)
    const open = openProp ?? inner
    const id = React.useId()
    const Heading = `h${headingLevel}` as "h3"
    const toggle = () => {
      const next = !open
      if (openProp === undefined) setInner(next)
      onOpenChange?.(next)
    }
    return (
      <section ref={ref} data-slot="list-row-group" data-value={value} className={cn("ud-list-group", className)} {...props}>
        <Heading id={`${id}-heading`}>
          <button
            type="button"
            data-slot="list-row-group-toggle"
            data-value={value}
            className="ud-list-group-toggle"
            aria-expanded={open}
            tabIndex={context.tabStop === value ? 0 : -1}
            onClick={() => {
              context.setHighlight(value)
              toggle()
            }}
            onFocus={() => context.setHighlight(value)}
          >
            {label}
            {count !== undefined ? <Counter count={count} /> : null}
          </button>
        </Heading>
        {open ? <ul aria-labelledby={`${id}-heading`}>{children}</ul> : null}
      </section>
    )
  },
)
ListRowGroup.displayName = "ListRowGroup"

export interface ListRowMetaProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Leaves as the list narrows: 1 first (under 56rem), then 2 (48rem), then 3 (40rem). */
  drop?: 1 | 2 | 3
}

/** One read-only fact in a row's meta slot: a date, a code, a count. */
const ListRowMeta = React.forwardRef<HTMLSpanElement, ListRowMetaProps>(({ drop, ...props }, ref) => (
  <span ref={ref} data-slot="list-row-meta" data-drop={drop} {...props} />
))
ListRowMeta.displayName = "ListRowMeta"

export interface ListRowCheckProps {
  value: string
  /** Its name: "Sélectionner 24 casquettes brodées". */
  label: string
  disabled?: boolean
  tabIndex?: number
  /** Its description: the reason a row cannot be ticked (Δ-263). */
  "aria-describedby"?: string
}

/**
 * The selection's check, which ListRow adds when ListRows has a selection: a click toggles the row and
 * sets the anchor, Shift+click ranges from the anchor, and neither opens the row nor moves the focus.
 */
const ListRowCheck = React.forwardRef<HTMLButtonElement, ListRowCheckProps>(({ value, label, disabled, tabIndex = -1, "aria-describedby": describedBy }, ref) => {
  const context = useListRows("ListRowCheck")
  return (
    <Checkbox
      ref={ref}
      checked={context.selection?.isSelected(value) ?? false}
      disabled={disabled}
      tabIndex={tabIndex}
      aria-label={label}
      aria-describedby={describedBy}
      onMouseDown={(event) => {
        if (event.shiftKey) event.preventDefault()
      }}
      // Enter on the check opens its row (the task tool's check is the Tab stop, D-65 rule 9); Radix
      // takes Enter on a checkbox first, so the document's keys never see it.
      onKeyDown={(event) => {
        if (event.key !== "Enter" || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return
        event.preventDefault()
        event.currentTarget.closest('[data-slot="list-row"]')?.querySelector<HTMLElement>('[data-slot="list-row-title"]')?.click()
      }}
      onClick={(event) => context.checkPress(value, event)}
      className="size-[var(--control-height)]"
    />
  )
})
ListRowCheck.displayName = "ListRowCheck"

/**
 * What linkAs receives (v5.1.0, Δ-262): every prop the plain <a> title gets (href, className,
 * data-slot, tabIndex, aria-current, aria-describedby, the focus, mouse, key and click handlers,
 * children). A router's link (Next's Link) takes them as they are.
 */
export type ListRowLinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; ref?: React.Ref<HTMLAnchorElement> }

export interface ListRowProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, "title" | "value" | "unselectable"> {
  /** The row's key: its id in the selection and the highlight. */
  value: string
  /** The title, the row's name and its one press. */
  title: React.ReactNode
  /** The title's words for the check's name, when title is not a string. */
  titleText?: string
  /** Opens a page: the title is a link. */
  href?: string
  /**
   * The product's router link for the href title (ban 17), as DataTable's linkAs: linkAs={Link}, so an
   * open never reloads the page. Read only with href. A plain <a> without it (Δ-262).
   */
  linkAs?: React.ElementType<ListRowLinkProps>
  /**
   * Opens in the page (a peek): the title is a button. It receives the click, whose detail is 0 when
   * a key opened it (Enter, O), so a peek can keep the focus on the row (usePeek's openFromRow).
   * With neither href nor onOpen the row has nothing to open: its title is text, in the Tab order,
   * and the row has no press (Δ-261).
   */
  onOpen?: (event: React.MouseEvent<HTMLButtonElement>) => void
  /**
   * A 16px icon or a 24px avatar before the title, inside it. With a selection, the check takes its
   * place when it shows, so the title never moves (W4-34).
   */
  leading?: React.ReactNode
  /** Read-only facts (ListRowMeta), in the title's description for a screen reader. */
  meta?: React.ReactNode
  /** Controls that work in place, such as ghost Pickers: on top of the stretched title. */
  controls?: React.ReactNode
  /** The row's "•••" menu: shown on hover, on focus, while open, and always on touch. */
  actions?: React.ReactNode
  /**
   * In place of the selection's check, such as the task tool's TaskCheck. A function receives the
   * check's tabIndex (0 on the Tab stop with tabStop="check") and whether the row is highlighted.
   */
  check?: React.ReactNode | ((state: { tabIndex: number; highlighted: boolean }) => React.ReactNode)
  /** Its peek is open: aria-current="true", and the hover tone stays. */
  current?: boolean
  disabled?: boolean
  /**
   * Why the row cannot be ticked, in words ("Non payée"), such as a line a bulk action cannot apply to
   * (Δ-263). Its check is disabled and described by it, the reason shows beside it whenever the checks
   * show, and X, Space, a Shift or Ctrl press, a tap in selection mode and a long press tick nothing and
   * say it. Its title opens as any row's. The caller leaves its id out of useSelection's ids, so Ctrl+A,
   * a Shift range and "Select all 312" skip it.
   */
  unselectable?: string
}

const ListRow = React.forwardRef<HTMLLIElement, ListRowProps>(
  (
    { value, title, titleText, href, linkAs: LinkAs = "a", onOpen, leading, meta, controls, actions, check, current = false, disabled = false, unselectable, className, ...props },
    ref,
  ) => {
    const context = useListRows("ListRow")
    const { selection, words } = context
    const id = React.useId()
    const ticked = selection?.isSelected(value) ?? false
    const highlighted = context.highlight === value
    const isTabStop = context.tabStop === value
    const name = titleText ?? (typeof title === "string" ? title : value)
    // A row that cannot be ticked (Δ-263) says why: its reason describes its check and its title.
    const refusal = selection && check === undefined && unselectable ? unselectable : null
    const describedBy = [refusal ? `${id}-unselectable` : null, meta ? `${id}-meta` : null, controls ? `${id}-controls` : null].filter(Boolean).join(" ") || undefined
    // Nothing to open (Δ-261): the title is text, and the row has no press of its own.
    const isStatic = href === undefined && onOpen === undefined
    // With tabStop="check", the selection's check is the Tab stop only when it can take the focus: on a
    // disabled row or one that cannot be ticked (Δ-263) the title is, as focusTarget falls back to it.
    const checkOff = check === undefined && (disabled || Boolean(refusal))
    const titleTab = isTabStop && (context.tabStopPart === "title" || (!selection && !check) || checkOff) ? 0 : -1
    const checkTab = isTabStop && context.tabStopPart === "check" && !checkOff ? 0 : -1
    const spaceTook = React.useRef(false)
    // A check focused by a press is a tick, which never moves the highlight; focused by the keyboard
    // (Tab onto the task tool's check), it is the keyboard's place. On the slot, so a custom check
    // (TaskCheck) gets it too.
    const pointer = React.useRef(false)

    // The long press (W4-34): held 500ms without moving 8px, it ticks the row and enters
    // selection mode. The row shows the pressed tone while held; a move, a scroll (pointercancel) or a
    // lift before the time is an ordinary tap. The click that may follow a long press, and the
    // browser's own menu, are swallowed. It listens on the whole row in the capture phase, so a long
    // touch on a control ticks the row too and opens nothing: a Picker stops its own pointer events
    // from reaching the row (Q2), and opens on the mouse down a touch sends as it lifts, which the row
    // swallows with the click. A mouse press on a control is the control's: it opens on the press.
    const [pressing, setPressing] = React.useState(false)
    const press = React.useRef<{ id: number; x: number; y: number; timer: ReturnType<typeof setTimeout> } | null>(null)
    const swallowClick = React.useRef(false)
    const endPress = () => {
      if (press.current) clearTimeout(press.current.timer)
      press.current = null
      setPressing(false)
    }
    React.useEffect(() => () => {
      if (press.current) clearTimeout(press.current.timer)
    }, [])
    const firePress = () => {
      endPress()
      swallowClick.current = true
      context.longPressTick(value)
    }
    const longPressProps = context.longPress && !disabled
      ? {
          onPointerDownCapture: (event: React.PointerEvent<HTMLElement>) => {
            swallowClick.current = false
            if (event.button !== 0 || !event.isPrimary || !longPressPointer(event.pointerType)) return
            if (event.pointerType === "mouse" && event.target instanceof Element && event.target.closest(CONTROLS)) return
            endPress()
            press.current = { id: event.pointerId, x: event.clientX, y: event.clientY, timer: setTimeout(firePress, LONG_PRESS_MS) }
            setPressing(true)
          },
          onPointerMoveCapture: (event: React.PointerEvent<HTMLElement>) => {
            const held = press.current
            if (!held || held.id !== event.pointerId) return
            if (Math.hypot(event.clientX - held.x, event.clientY - held.y) > LONG_PRESS_SLOP) endPress()
          },
          onPointerUpCapture: endPress,
          onPointerCancelCapture: endPress,
          onPointerLeave: endPress,
          // Android sends its menu at about the same time: it ticks now, and the browser's menu stays shut.
          onContextMenuCapture: (event: React.MouseEvent<HTMLElement>) => {
            if (!press.current && !swallowClick.current) return
            event.preventDefault()
            event.stopPropagation()
            if (press.current) firePress()
          },
        }
      : null

    const titleProps = {
      "data-slot": "list-row-title",
      className: "ud-list-row-title",
      tabIndex: titleTab,
      "aria-current": current ? ("true" as const) : undefined,
      "aria-describedby": describedBy,
      onFocus: () => context.setHighlight(value),
      // Shift+press ranges, so it must not select the text it crosses; neither it nor a Ctrl or Cmd+press
      // on a button title (a tick) takes the focus, whose arrival would set the highlight.
      onMouseDown: (event: React.MouseEvent<HTMLElement>) => {
        if (selection && (event.shiftKey || ((event.ctrlKey || event.metaKey) && event.currentTarget.tagName !== "A"))) event.preventDefault()
      },
      onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
        spaceTook.current = event.key === " " && context.spaceTicks
        // A static row's Space, where it ticks nothing, presses its first control that works (Q-13).
        if (isStatic && event.key === " " && !context.spaceTicks && !event.defaultPrevented && !disabled) {
          const control = event.currentTarget
            .closest('[data-slot="list-row"]')
            ?.querySelector<HTMLElement>('[data-slot="list-row-controls"] :is(button, a[href], input, select, [role="button"], [role="switch"], [role="checkbox"], [role="combobox"]):not(:disabled):not([aria-disabled="true"])')
          if (control) {
            event.preventDefault()
            control.click()
          }
        }
      },
      // Space ticked on the way down (ListRows' keys): its key up must not click the title open.
      onKeyUp: (event: React.KeyboardEvent<HTMLElement>) => {
        if (event.key === " " && spaceTook.current) event.preventDefault()
        spaceTook.current = false
      },
    }
    /**
     * In selection mode a tap (not a key: its click has detail 0) toggles the row instead of opening
     * it. True when the press was taken. (The click after a long press never gets here: the row's
     * onClickCapture swallows it. In selection mode the controls take no pointer, CSS, so a tap on
     * them lands on the title and toggles too.)
     */
    const pressTaken = (event: React.MouseEvent<HTMLElement>) => {
      if (context.selecting && selection && event.detail > 0 && !event.shiftKey && !event.ctrlKey && !event.metaKey) {
        event.preventDefault()
        if (refusal) context.refuse(refusal)
        else selection.toggle(value)
        return true
      }
      return false
    }
    const inner = (
      <>
        {leading ? (
          <span aria-hidden="true" className="ud-list-row-lead">
            {leading}
          </span>
        ) : null}
        {title}
      </>
    )

    return (
      <li
        ref={ref}
        data-slot="list-row"
        data-value={value}
        data-highlighted={highlighted ? "" : undefined}
        data-ticked={ticked ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        data-lead={leading ? "" : undefined}
        data-pressing={pressing ? "" : undefined}
        data-static={isStatic ? "" : undefined}
        data-unselectable={refusal ? "" : undefined}
        className={cn("ud-list-row", className)}
        {...longPressProps}
        {...props}
        // The mouse down and the click a touch sends after a long press, wherever in the row they land,
        // do nothing. A key's click (detail 0) always goes through.
        onMouseDownCapture={(event) => {
          if (swallowClick.current) {
            event.preventDefault()
            event.stopPropagation()
            return
          }
          props.onMouseDownCapture?.(event)
        }}
        onClickCapture={(event) => {
          if (swallowClick.current && event.detail > 0) {
            swallowClick.current = false
            event.preventDefault()
            event.stopPropagation()
            return
          }
          props.onClickCapture?.(event)
        }}
      >
        {check !== undefined || selection ? (
          <span
            data-slot="list-row-check"
            // A custom check (the task tool's TaskCheck) is the row's own control and always shows; the
            // selection's check shows only when it is wanted (W4-34).
            data-check={check !== undefined ? "custom" : undefined}
            className="ud-list-row-check"
            onPointerDownCapture={() => {
              pointer.current = true
            }}
            onFocus={() => {
              if (!pointer.current) context.setHighlight(value)
              pointer.current = false
            }}
          >
            {check !== undefined ? (
              typeof check === "function" ? check({ tabIndex: checkTab, highlighted }) : check
            ) : (
              <ListRowCheck
                value={value}
                label={words.select(name)}
                disabled={disabled || Boolean(refusal)}
                tabIndex={checkTab}
                aria-describedby={refusal ? `${id}-unselectable` : undefined}
              />
            )}
          </span>
        ) : null}
        {href !== undefined ? (
          // The router's link (linkAs) takes what the plain <a> takes. A disabled row keeps a plain <a>
          // with no href, so no router can still move to it.
          disabled ? (
            <a {...titleProps} aria-disabled onClick={(event) => event.preventDefault()}>
              {inner}
            </a>
          ) : (
            <LinkAs
              {...titleProps}
              href={href}
              onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
                if (pressTaken(event)) return
                context.titlePress(value, event)
              }}
            >
              {inner}
            </LinkAs>
          )
        ) : isStatic ? (
          // Text in the Tab order: the keys, the ticks and the description as a button title's, no press.
          <span
            {...titleProps}
            aria-disabled={disabled || undefined}
            onClick={(event) => {
              if (disabled) return
              if (pressTaken(event)) return
              context.titlePress(value, event)
            }}
          >
            {inner}
          </span>
        ) : (
          <button
            {...titleProps}
            type="button"
            disabled={disabled}
            onClick={(event) => {
              if (pressTaken(event)) return
              if (context.titlePress(value, event)) return
              onOpen?.(event)
            }}
          >
            {inner}
          </button>
        )}
        {refusal ? (
          // In the meta's place and tone, first; shown whenever the checks show (Δ-215's rules).
          <span id={`${id}-unselectable`} data-slot="list-row-unselectable" className="ud-list-row-unselectable">
            {refusal}
          </span>
        ) : null}
        {meta ? (
          <span id={`${id}-meta`} data-slot="list-row-meta-list" className="ud-list-row-meta">
            {meta}
          </span>
        ) : null}
        {controls ? (
          <span id={`${id}-controls`} data-slot="list-row-controls" className="ud-list-row-controls">
            {controls}
          </span>
        ) : null}
        {actions ? (
          <span data-slot="list-row-actions" className="ud-list-row-actions">
            {actions}
          </span>
        ) : null}
      </li>
    )
  },
)
ListRow.displayName = "ListRow"

export interface ListRowsSelectAllProps extends Omit<React.HTMLAttributes<HTMLLabelElement>, "onChange"> {
  /** The list's useSelection: the box reads its page and ticks or clears it. */
  selection: UseSelectionResult
  /** Its label, in place of the page language's (LIST_ROW_WORDS.selectAll). */
  words?: Partial<ListRowWords>
  /** The label's language; by default the nearest lang, else <html lang>. */
  lang?: "fr" | "en"
}

/**
 * "Tout sélectionner" (v5.1.0, Δ-264): a check with its visible label, for those who do not know Ctrl
 * or Cmd+A. It shows only once a row is ticked (Kaleb, 2026-12-18: "Shown only once a row is ticked,
 * beside the count"): with nothing ticked it draws nothing. Checked when every row of the page is
 * ticked, mixed when some are. A press ticks the page (selectPage), or clears it when all are ticked
 * (clearPage); cleared from the box itself, it stays while it holds the focus, so the focus is not
 * lost, and goes when the focus leaves it. The caller puts it beside the selection's count, on the
 * same useSelection as ListRows.
 */
const ListRowsSelectAll = React.forwardRef<HTMLLabelElement, ListRowsSelectAllProps>(({ selection, words: wordProps, lang, className, ...props }, ref) => {
  const labelRef = React.useRef<HTMLLabelElement | null>(null)
  const [language, setLanguage] = React.useState<"fr" | "en">(lang ?? "fr")
  const [held, setHeld] = React.useState(false)
  const shown = selection.count > 0 || held
  // Read once it is drawn: with nothing ticked there is no label to read the language from.
  useIsomorphicLayoutEffect(() => setLanguage(lang ?? selectionLanguage(labelRef.current)), [lang, shown])
  const words = { ...LIST_ROW_WORDS[language], ...wordProps }
  const id = React.useId()
  const empty = selection.ids.length === 0
  if (!shown) return null
  return (
    <label
      ref={(node) => {
        labelRef.current = node
        if (typeof ref === "function") ref(node)
        else if (ref) ref.current = node
      }}
      htmlFor={id}
      data-slot="list-rows-select-all"
      data-disabled={empty ? "" : undefined}
      className={cn(
        "inline-flex min-h-[var(--touch-target-min)] items-center gap-[var(--space-1)] text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--foreground)] select-none data-[disabled]:text-[var(--interactive-disabled-foreground)]",
        className,
      )}
      {...props}
      onFocus={(event) => {
        setHeld(true)
        props.onFocus?.(event)
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHeld(false)
        props.onBlur?.(event)
      }}
    >
      <Checkbox
        id={id}
        checked={selection.page === "all" ? true : selection.page === "some" ? "indeterminate" : false}
        disabled={empty}
        onCheckedChange={() => (selection.page === "all" ? selection.clearPage() : selection.selectPage())}
      />
      <span>{words.selectAll ?? LIST_ROW_WORDS[language].selectAll}</span>
    </label>
  )
})
ListRowsSelectAll.displayName = "ListRowsSelectAll"

export { ListRows, ListRowGroup, ListRow, ListRowMeta, ListRowCheck, ListRowsSelectAll }
