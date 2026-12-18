// The Board's plain model (wave 5, W5-15; roadmap spec 24; D-111 and Δ-231 proposed). No React and no
// other item: board.tsx draws it, a test reads it, and a product may move its own data with it.
//
// - The layout: the columns in order, each with its cards' values in order (the order is the
//   priority, so a move within a column is a reorder).
// - step(): where the highlight goes for each key of the board (plan 3.5). Up and Down stay in the
//   column and stop at its ends; Left and Right go to the card at the same position in the next
//   column that has cards, or its last, and skip empty and collapsed columns.
// - The grab: idle, then lifted { value, from, index, to, at }, then dropped or cancelled. While
//   lifted the arrows move the drop slot (to, at); a collapsed column takes it at its top. `at`
//   counts the target's cards without the lifted one, so a drop at the same place changes nothing.
// - dropIndex(), autoScroll() and limitState() for the pointer drag and the column header.
// - The words the live region says, in French and English.

export type BoardLanguage = "fr" | "en"

export interface BoardColumnLayout {
  /** The column's key: a status, a press. */
  column: string
  /** Its cards' values, in their order. */
  values: readonly string[]
  /** Folded to a strip: its cards are not shown, the highlight skips it, a drop lands at its top. */
  collapsed?: boolean
}

export type BoardLayout = readonly BoardColumnLayout[]

/** Where a card is: its column's place in the layout and its own place in the column. */
export interface BoardPlace {
  column: number
  index: number
}

export function placeOf(layout: BoardLayout, value: string | null): BoardPlace | null {
  if (value === null) return null
  for (let column = 0; column < layout.length; column++) {
    const index = layout[column].values.indexOf(value)
    if (index >= 0) return { column, index }
  }
  return null
}

/** The keys the highlight answers. ctrl+Home and ctrl+End go to the first and last card of the board. */
export type BoardKey = "ArrowDown" | "ArrowUp" | "ArrowLeft" | "ArrowRight" | "j" | "k" | "Home" | "End" | "ctrl+Home" | "ctrl+End"

const shown = (column: BoardColumnLayout) => !column.collapsed && column.values.length > 0

function boardEdge(layout: BoardLayout, last: boolean): string | null {
  const columns = layout.filter(shown)
  if (!columns.length) return null
  const column = last ? columns[columns.length - 1] : columns[0]
  return last ? column.values[column.values.length - 1] : column.values[0]
}

/**
 * The next highlight for a key. From no highlight (or one that left the board, or sits in a folded
 * column) every key goes to the first card of the board, ctrl+End to its last. Nothing wraps.
 */
export function step(layout: BoardLayout, at: string | null, key: BoardKey): string | null {
  const place = placeOf(layout, at)
  if (!place || layout[place.column].collapsed) return boardEdge(layout, key === "ctrl+End")
  const values = layout[place.column].values
  switch (key) {
    case "ArrowDown":
    case "j":
      return values[Math.min(values.length - 1, place.index + 1)]
    case "ArrowUp":
    case "k":
      return values[Math.max(0, place.index - 1)]
    case "Home":
      return values[0]
    case "End":
      return values[values.length - 1]
    case "ctrl+Home":
      return boardEdge(layout, false)
    case "ctrl+End":
      return boardEdge(layout, true)
    case "ArrowRight":
    case "ArrowLeft": {
      const direction = key === "ArrowRight" ? 1 : -1
      for (let column = place.column + direction; column >= 0 && column < layout.length; column += direction) {
        const next = layout[column]
        if (!shown(next)) continue
        return next.values[Math.min(place.index, next.values.length - 1)]
      }
      return at
    }
  }
}

// The grab ---------------------------------------------------------------------------------------

export type Grab =
  | { phase: "idle" }
  | { phase: "lifted"; value: string; from: string; index: number; to: string; at: number }
  | { phase: "dropped"; value: string; from: string; index: number; to: string; at: number }
  | { phase: "cancelled"; value: string; from: string; index: number }

export const IDLE: Grab = { phase: "idle" }

/** The places a lifted card may land in a column: its cards without the lifted one, plus one at the end. */
function slots(layout: BoardLayout, column: string, value: string): number {
  const target = layout.find((entry) => entry.column === column)
  if (!target || target.collapsed) return 0
  return target.values.filter((item) => item !== value).length
}

/** Lifts a card. A value that is not on the board, or sits in a folded column, stays idle. */
export function lift(layout: BoardLayout, value: string): Grab {
  const place = placeOf(layout, value)
  if (!place || layout[place.column].collapsed) return IDLE
  const column = layout[place.column].column
  return { phase: "lifted", value, from: column, index: place.index, to: column, at: place.index }
}

/** The keys that move a lifted card's drop slot. */
export type GrabKey = "ArrowDown" | "ArrowUp" | "ArrowLeft" | "ArrowRight" | "Home" | "End"

/**
 * Moves the drop slot. Up and Down within the column, stopping at its ends; Left and Right to the
 * neighbouring column, empty or folded included, keeping the position or the end; a folded column
 * takes the card at its top.
 */
export function moveGrab(layout: BoardLayout, grab: Grab, key: GrabKey): Grab {
  if (grab.phase !== "lifted") return grab
  const last = slots(layout, grab.to, grab.value)
  switch (key) {
    case "ArrowUp":
      return { ...grab, at: Math.max(0, grab.at - 1) }
    case "ArrowDown":
      return { ...grab, at: Math.min(last, grab.at + 1) }
    case "Home":
      return { ...grab, at: 0 }
    case "End":
      return { ...grab, at: last }
    case "ArrowLeft":
    case "ArrowRight": {
      const here = layout.findIndex((entry) => entry.column === grab.to)
      const next = layout[here + (key === "ArrowRight" ? 1 : -1)]
      if (here < 0 || !next) return grab
      const at = next.collapsed ? 0 : Math.min(grab.at, slots(layout, next.column, grab.value))
      return { ...grab, to: next.column, at }
    }
  }
}

/** Points a lifted card's slot at a column and a place, as the pointer does. */
export function aimGrab(layout: BoardLayout, grab: Grab, to: string, at: number): Grab {
  if (grab.phase !== "lifted") return grab
  const target = layout.find((entry) => entry.column === to)
  if (!target) return grab
  return { ...grab, to, at: target.collapsed ? 0 : Math.max(0, Math.min(at, slots(layout, to, grab.value))) }
}

export function dropGrab(grab: Grab): Grab {
  if (grab.phase !== "lifted") return grab
  return { ...grab, phase: "dropped" }
}

export function cancelGrab(grab: Grab): Grab {
  if (grab.phase !== "lifted") return grab
  return { phase: "cancelled", value: grab.value, from: grab.from, index: grab.index }
}

/** A drop that changes something: another column, or another place in its own. */
export function grabMoves(grab: Grab): boolean {
  return (grab.phase === "lifted" || grab.phase === "dropped") && (grab.to !== grab.from || grab.at !== grab.index)
}

/** What a move does to the layout: the card leaves its column and lands at index in the other. */
export interface BoardMoveTarget {
  value: string
  to: string
  index: number
}

/** The layout after a move, for a product that keeps its columns as the layout. */
export function moveValue(layout: BoardLayout, move: BoardMoveTarget): BoardColumnLayout[] {
  const without = layout.map((entry) => ({ ...entry, values: entry.values.filter((value) => value !== move.value) }))
  return without.map((entry) => {
    if (entry.column !== move.to) return entry
    const values = [...entry.values]
    values.splice(Math.max(0, Math.min(move.index, values.length)), 0, move.value)
    return { ...entry, values }
  })
}

// The pointer ------------------------------------------------------------------------------------

export interface BoardRect {
  top: number
  height: number
}

/**
 * Where a card held at pointerY lands among the target's cards (without the one held), measured at
 * rest: the number of cards whose middle is above the pointer.
 */
export function dropIndex(pointerY: number, rects: readonly BoardRect[]): number {
  let index = 0
  for (const rect of rects) {
    if (pointerY > rect.top + rect.height / 2) index++
    else break
  }
  return index
}

export interface BoardBox {
  left: number
  top: number
  right: number
  bottom: number
}

function scrollSpeed(position: number, start: number, end: number, edge: number, max: number): number {
  const band = Math.min(edge, Math.max(0, (end - start) / 2))
  if (band <= 0) return 0
  const depth = position < start + band ? start + band - position : position > end - band ? -(position - (end - band)) : 0
  if (depth === 0) return 0
  const speed = Math.max(1, Math.round((max * Math.min(band, Math.abs(depth))) / band))
  return depth > 0 ? -speed : speed
}

/**
 * The scroll a held card asks of its container on each frame, in pixels: within `edge` of a side the
 * speed grows with the depth into the band, up to `max` at the side and past it.
 */
export function autoScroll(pointer: { x: number; y: number }, rect: BoardBox, edge = 48, max = 16): { x: number; y: number } {
  return { x: scrollSpeed(pointer.x, rect.left, rect.right, edge, max), y: scrollSpeed(pointer.y, rect.top, rect.bottom, edge, max) }
}

/** The column's count against its limit. With no limit a column is always under. Limits are advisory. */
export type LimitState = "under" | "at" | "over"

export function limitState(count: number, limit?: number | null): LimitState {
  if (limit === undefined || limit === null) return "under"
  return count < limit ? "under" : count === limit ? "at" : "over"
}

// The words --------------------------------------------------------------------------------------

export interface BoardWords {
  /** The one hidden instruction every card's title points at. */
  instructions: string
  /**
   * The same on a read-only board, where nothing lifts (Δ-269). Optional, as every word a minor adds,
   * so a v5.0.1 words record still types; BOARD_WORDS' by default.
   */
  instructionsReadOnly?: string
  /** Lifted: "120 t-shirts DTF soulevée. En production, position 2 sur 6." */
  lifted: (title: string, column: string, position: number, count: number) => string
  /** Each step of a lifted card: "À faire, position 1 sur 4." */
  moved: (column: string, position: number, count: number) => string
  /** "Déplacée vers À faire, position 1." */
  dropped: (column: string, position: number) => string
  cancelled: string
  /** A locked card does not lift. */
  locked: (title: string) => string
  /** The lock's name. */
  lockedLabel: string
  /** The column's hidden count: "4 commandes sur 6", "4 commandes". */
  count: (count: number, limit?: number | null) => string
  /** Over the limit, shown and said. */
  full: string
  /** An empty column's one line. */
  empty: string
  /** The status Picker S opens, and the card menu's submenu. */
  status: string
  moveTo: string
  toTop: string
  toBottom: string
  /** The card's "•••". */
  more: (title: string) => string
  /** The column's "•••", and its first item. */
  columnMore: (column: string) => string
  collapse: string
  /** The folded strip's name after the column's: "déplier". */
  expand: string
  loading: string
}

export const BOARD_WORDS: Record<BoardLanguage, Required<BoardWords>> = {
  fr: {
    instructions: "Espace pour soulever, flèches pour déplacer, Espace pour déposer, Échap pour annuler. S pour changer de colonne.",
    instructionsReadOnly: "Flèches pour parcourir, Entrée pour ouvrir.",
    lifted: (title, column, position, count) => `${title} soulevée. ${column}, position ${position} sur ${count}.`,
    moved: (column, position, count) => `${column}, position ${position} sur ${count}.`,
    dropped: (column, position) => `Déplacée vers ${column}, position ${position}.`,
    cancelled: "Déplacement annulé.",
    locked: (title) => `${title} est verrouillée.`,
    lockedLabel: "Verrouillée",
    count: (count, limit) => {
      const noun = count > 1 ? "commandes" : "commande"
      return limit === undefined || limit === null ? `${count} ${noun}` : `${count} ${noun} sur ${limit}`
    },
    full: "Plein",
    empty: "Aucune commande",
    status: "Statut",
    moveTo: "Déplacer vers…",
    toTop: "En haut de la colonne",
    toBottom: "En bas de la colonne",
    more: (title) => `Plus d'actions pour ${title}`,
    columnMore: (column) => `Actions pour la colonne ${column}`,
    collapse: "Replier",
    expand: "déplier",
    loading: "Chargement",
  },
  en: {
    instructions: "Space to lift, arrows to move, Space to drop, Escape to cancel. S to change column.",
    instructionsReadOnly: "Arrows to move around, Enter to open.",
    lifted: (title, column, position, count) => `${title} lifted. ${column}, position ${position} of ${count}.`,
    moved: (column, position, count) => `${column}, position ${position} of ${count}.`,
    dropped: (column, position) => `Moved to ${column}, position ${position}.`,
    cancelled: "Move cancelled.",
    locked: (title) => `${title} is locked.`,
    lockedLabel: "Locked",
    count: (count, limit) => {
      const noun = count === 1 ? "job" : "jobs"
      return limit === undefined || limit === null ? `${count} ${noun}` : `${count} of ${limit} ${noun}`
    },
    full: "Full",
    empty: "No jobs",
    status: "Status",
    moveTo: "Move to…",
    toTop: "To the top of the column",
    toBottom: "To the bottom of the column",
    more: (title) => `More actions for ${title}`,
    columnMore: (column) => `Actions for the ${column} column`,
    collapse: "Collapse",
    expand: "expand",
    loading: "Loading",
  },
}

/** The words' language: the nearest lang, English when it starts with "en", French otherwise. */
export function boardLanguage(node: { closest?: (selector: string) => { getAttribute: (name: string) => string | null } | null } | null): BoardLanguage {
  const lang = node?.closest?.("[lang]")?.getAttribute("lang") ?? ""
  return /^en/i.test(lang) ? "en" : "fr"
}
