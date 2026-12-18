// The edit grid's model with no React (wave 5 slice 4, roadmap spec 26, D-112 proposed): where a key
// moves the cell cursor, what a key does in each mode, how a typed figure reads, how money shows and
// sums. EditGrid (edit-grid.tsx) runs it; a product's own grid can run it too. Kaleb, undo: "Apply
// now, 8s Annuler toast (Recommended)": a cell edit applies at once with Annuler, so it never asks.
//
// - The cursor is { row, col }: row 0 is the header row, the body rows follow, and the footer of sums
//   is the last row when there is one. A move stops at the edges; nothing wraps (move).
// - Modes: navigating (the focus is on a cell), editing (a field holds the draft), pending (the new
//   value shows while the page saves it), refused (the page said no: the value goes back), then
//   navigating again (nextMode).
// - Keys (cellKey), navigating: the arrows, Home and End, Ctrl+Home and Ctrl+End, Page Up and Page
//   Down move; Enter or F2 edits (on a header: its menu; on a toggle: toggles); a printable key edits
//   and replaces the value; Space toggles; Delete or Backspace clears; Ctrl or Cmd+C and +V copy and
//   paste one cell; Alt+Left and Alt+Right on a header narrow and widen it by 16px; Shift+F10 or the
//   menu key opens the row's menu; Tab leaves the grid. Editing: Enter and Shift+Enter commit and move
//   down or up; Tab and Shift+Tab commit and move to the next or previous editable cell, wrapping
//   rows; Escape puts the value back; the arrows move the caret. Ctrl or Cmd+Z and Shift+Z (or Ctrl+Y)
//   are the document's undo and redo (undo-core.ts), never the grid's. A key typed while an input
//   method composes is the method's.
// - Figures: parseNumber reads "1 234,50", "1234.50" and "1,234.50"; a bad value is refused (null).
//   formatMoney writes "12,50 $" in French and "$12.50" in English. sum adds in cents, so 0.1 + 0.2
//   is 0.3.
// - Totals while a figure saves (Kaleb, question 69: "Count it at once"): a computed cell and the sums
//   read rowAsCounted, the saved row with the saving figures in place, so they change at once and go
//   back when the save is refused (pendingKey, pendingOf).

export type GridCellKind = "text" | "number" | "money" | "choice" | "toggle" | "computed"

/** Where a cell sits: a column header, a body cell, or a sum in the footer. */
export type GridCellPlace = "header" | "body" | "footer"

export type GridMode = "navigating" | "editing" | "pending" | "refused"

export interface GridCursor {
  row: number
  col: number
}

export interface GridBounds {
  /** Every row the cursor reaches: the header row, the body rows and the footer. */
  rows: number
  cols: number
}

export type GridMoveKey = "ArrowUp" | "ArrowDown" | "ArrowLeft" | "ArrowRight" | "Home" | "End" | "GridStart" | "GridEnd" | "PageUp" | "PageDown"

const clampTo = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/**
 * The cursor after a key: one cell for an arrow, the row's ends for Home and End, the grid's first or
 * last cell for Ctrl+Home and Ctrl+End, the rows in view for Page Up and Page Down. It stops at the
 * edges and never wraps.
 */
export function move(cursor: GridCursor, key: GridMoveKey, bounds: GridBounds, pageRows = 10): GridCursor {
  const lastRow = Math.max(0, bounds.rows - 1)
  const lastCol = Math.max(0, bounds.cols - 1)
  const page = Math.max(1, Math.floor(pageRows))
  const at = { row: clampTo(cursor.row, 0, lastRow), col: clampTo(cursor.col, 0, lastCol) }
  switch (key) {
    case "ArrowUp":
      return { row: Math.max(0, at.row - 1), col: at.col }
    case "ArrowDown":
      return { row: Math.min(lastRow, at.row + 1), col: at.col }
    case "ArrowLeft":
      return { row: at.row, col: Math.max(0, at.col - 1) }
    case "ArrowRight":
      return { row: at.row, col: Math.min(lastCol, at.col + 1) }
    case "Home":
      return { row: at.row, col: 0 }
    case "End":
      return { row: at.row, col: lastCol }
    case "GridStart":
      return { row: 0, col: 0 }
    case "GridEnd":
      return { row: lastRow, col: lastCol }
    case "PageUp":
      return { row: Math.max(0, at.row - page), col: at.col }
    case "PageDown":
      return { row: Math.min(lastRow, at.row + page), col: at.col }
  }
}

/**
 * The next (or previous) cell a person can edit, in reading order, wrapping from a row's end to the
 * next row's start: where Tab goes after a commit. Null when there is none past the cursor.
 */
export function nextEditable(cursor: GridCursor, direction: 1 | -1, bounds: GridBounds, editable: (row: number, col: number) => boolean): GridCursor | null {
  const cols = Math.max(1, bounds.cols)
  const total = bounds.rows * cols
  for (let index = cursor.row * cols + cursor.col + direction; index >= 0 && index < total; index += direction) {
    const row = Math.floor(index / cols)
    const col = index % cols
    if (editable(row, col)) return { row, col }
  }
  return null
}

// ---------------------------------------------------------------------------------------------
// The modes

export type GridModeEvent =
  /** Enter, F2 or a typed key on an editable cell. */
  | "edit"
  /** Escape: the value goes back. */
  | "cancel"
  /** The draft cannot save (required, a bad figure, the column's own check): stays in edit. */
  | "invalid"
  /** The value is the same: nothing to save. */
  | "unchanged"
  /** A save starts (a commit, a toggle, a paste, a clear, a pick). */
  | "save"
  /** The page saved it. */
  | "saved"
  /** The page refused it. */
  | "refuse"
  /** The refused value went back. */
  | "restored"

/** One step of the mode machine. An event a mode does not take leaves it where it is. */
export function nextMode(mode: GridMode, event: GridModeEvent): GridMode {
  switch (mode) {
    case "navigating":
      if (event === "edit") return "editing"
      if (event === "save") return "pending"
      return mode
    case "editing":
      if (event === "cancel" || event === "unchanged") return "navigating"
      if (event === "invalid") return "editing"
      if (event === "save") return "pending"
      return mode
    case "pending":
      if (event === "saved") return "navigating"
      if (event === "refuse") return "refused"
      return mode
    case "refused":
      return event === "restored" ? "navigating" : mode
  }
}

// ---------------------------------------------------------------------------------------------
// The keys

/** The parts of a keyboard event the model reads, so a test or a plain script can pass its own. */
export interface GridKeyEvent {
  key: string
  ctrlKey?: boolean
  metaKey?: boolean
  shiftKey?: boolean
  altKey?: boolean
  isComposing?: boolean
}

export type GridKeyAction =
  | { type: "move"; key: GridMoveKey }
  /** Edits; with replace, the typed key replaces the value. */
  | { type: "edit"; replace?: string }
  | { type: "toggle" }
  | { type: "clear" }
  /** A header's menu (Enter, F2). */
  | { type: "menu" }
  /** The row's menu (Shift+F10, the menu key). */
  | { type: "rowMenu" }
  /** The browser's own copy and paste run; the grid fills and reads the clipboard. */
  | { type: "copy" }
  | { type: "paste" }
  /** Alt+Left and Alt+Right on a header: the column's width, in px. */
  | { type: "resize"; delta: number }
  /** Commits the draft, then moves. */
  | { type: "commit"; then: "down" | "up" | "next" | "previous" }
  | { type: "cancel" }
  /** The cell cannot change: the grid says why and changes nothing. */
  | { type: "readOnly" }
  /** Tab while navigating: the focus leaves the grid, as from any one control. */
  | { type: "leave" }
  /** Taken and nothing to do, so the page does not scroll (Space off a toggle). */
  | { type: "ignore" }

/** A key that types one character: a letter, a figure, a sign, never with Ctrl, Alt or Meta. */
export function isPrintableKey(event: GridKeyEvent): boolean {
  if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return false
  return [...event.key].length === 1 && event.key !== " "
}

const MOVE_KEYS: Record<string, GridMoveKey> = {
  ArrowUp: "ArrowUp",
  ArrowDown: "ArrowDown",
  ArrowLeft: "ArrowLeft",
  ArrowRight: "ArrowRight",
  Home: "Home",
  End: "End",
  PageUp: "PageUp",
  PageDown: "PageDown",
}

export interface CellKeyOptions {
  /** A header, a body cell (the default) or a sum in the footer. */
  place?: GridCellPlace
  /** The cell cannot change here (a locked row, editable(row) false). A computed cell never can. */
  readOnly?: boolean
}

/**
 * What a key does on a cell of this kind in this mode, or null when it is not the grid's: the
 * browser, the field or the document's undo takes it.
 */
export function cellKey(event: GridKeyEvent, kind: GridCellKind, mode: GridMode, options: CellKeyOptions = {}): GridKeyAction | null {
  if (event.isComposing) return null
  const mod = Boolean(event.ctrlKey || event.metaKey)
  const place = options.place ?? "body"

  if (mode === "editing") {
    switch (event.key) {
      case "Enter":
        if (event.altKey || mod) return null
        return { type: "commit", then: event.shiftKey ? "up" : "down" }
      case "Tab":
        if (event.altKey || mod) return null
        return { type: "commit", then: event.shiftKey ? "previous" : "next" }
      case "Escape":
        return { type: "cancel" }
      default:
        // The arrows move the caret; every other key types.
        return null
    }
  }

  // pending and refused navigate as navigating does: the person may move on while a save runs.
  const lower = event.key.toLowerCase()
  // Undo and redo are the document's (undo-core.ts): Ctrl or Cmd+Z, Shift+Z, Ctrl+Y.
  if (mod && (lower === "z" || lower === "y")) return null
  if (mod && !event.altKey && !event.shiftKey && lower === "c") return { type: "copy" }
  if (mod && !event.altKey && !event.shiftKey && lower === "v") return { type: "paste" }

  if ((event.key === "F10" && event.shiftKey && !mod && !event.altKey) || event.key === "ContextMenu") {
    return place === "body" ? { type: "rowMenu" } : { type: "ignore" }
  }

  if (event.altKey && !mod) {
    if (place === "header" && (event.key === "ArrowLeft" || event.key === "ArrowRight")) return { type: "resize", delta: event.key === "ArrowLeft" ? -WIDTH_STEP : WIDTH_STEP }
    return null
  }

  if (event.key === "Home" || event.key === "End") {
    if (mod) return { type: "move", key: event.key === "Home" ? "GridStart" : "GridEnd" }
    if (event.shiftKey) return null
    return { type: "move", key: MOVE_KEYS[event.key] }
  }
  if (MOVE_KEYS[event.key]) {
    if (mod || event.shiftKey) return null
    return { type: "move", key: MOVE_KEYS[event.key] }
  }

  if (event.key === "Tab") return { type: "leave" }
  if (mod) return null

  if (place === "header") {
    if (event.key === "Enter" || event.key === "F2") return { type: "menu" }
    if (event.key === " ") return { type: "ignore" }
    return null
  }

  const readOnly = place === "footer" || kind === "computed" || Boolean(options.readOnly)
  const editsOrSays: GridKeyAction = readOnly ? { type: "readOnly" } : { type: "edit" }

  switch (event.key) {
    case "Enter":
    case "F2":
      if (event.shiftKey && event.key === "Enter") return null
      if (!readOnly && kind === "toggle") return { type: "toggle" }
      return editsOrSays
    case " ":
      if (kind === "toggle") return readOnly ? { type: "readOnly" } : { type: "toggle" }
      return { type: "ignore" }
    case "Delete":
    case "Backspace":
      return readOnly ? { type: "readOnly" } : { type: "clear" }
    default:
      break
  }
  if (isPrintableKey(event)) {
    if (readOnly) return { type: "readOnly" }
    if (kind === "toggle") return null
    // A choice opens its list; the typed key does not pick (the platform's list types ahead itself).
    if (kind === "choice") return { type: "edit" }
    return { type: "edit", replace: event.key }
  }
  return null
}

// ---------------------------------------------------------------------------------------------
// Figures

export type GridLanguage = "fr" | "en"

// What a typed figure may carry and is not its value: spaces (French groups its thousands with a
// space, often a no-break one), a currency sign.
const FIGURE_NOISE = /[\s\u00a0\u202f\u2009$€£]|CAD|USD/gi

/**
 * A figure as a person types it, or null when it is not one (empty included). French reads
 * "1 234,50" and "1234.50"; English reads "1,234.50" and "1234.50"; both take a leading minus and a
 * currency sign. With both a comma and a point, the last one is the decimal mark.
 */
export function parseNumber(text: string, lang: GridLanguage = "fr"): number | null {
  let raw = String(text ?? "").replace(FIGURE_NOISE, "").replace(/\u2212/g, "-")
  if (raw === "") return null
  let sign = 1
  if (raw.startsWith("-")) {
    sign = -1
    raw = raw.slice(1)
  }
  const commas = (raw.match(/,/g) ?? []).length
  const points = (raw.match(/\./g) ?? []).length
  let normal: string
  if (commas && points) {
    const decimal = raw.lastIndexOf(",") > raw.lastIndexOf(".") ? "," : "."
    const group = decimal === "," ? "." : ","
    if ((decimal === "," ? commas : points) > 1) return null
    normal = raw.split(group).join("").replace(decimal, ".")
  } else if (commas) {
    if (lang === "en" && /^\d{1,3}(,\d{3})+$/.test(raw)) normal = raw.replace(/,/g, "")
    else if (commas === 1) normal = raw.replace(",", ".")
    else return null
  } else if (points > 1) {
    if (!/^\d{1,3}(\.\d{3})+$/.test(raw)) return null
    normal = raw.replace(/\./g, "")
  } else {
    normal = raw
  }
  if (!/^(\d+(\.\d*)?|\.\d+)$/.test(normal)) return null
  const value = sign * Number(normal)
  return Number.isFinite(value) ? value : null
}

const formatters = new Map<string, Intl.NumberFormat>()
function formatter(lang: GridLanguage, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = `${lang}:${JSON.stringify(options)}`
  let found = formatters.get(key)
  if (!found) {
    found = new Intl.NumberFormat(lang === "en" ? "en-CA" : "fr-CA", options)
    formatters.set(key, found)
  }
  return found
}

/**
 * Money as the interface writes it: "12,50 $" in French, "$12.50" in English. `decimals` (2 or 3, for
 * a unit cost such as "0,035 $") writes exactly that many; without it the currency's own (2 for CAD).
 */
export function formatMoney(value: number, lang: GridLanguage = "fr", currency = "CAD", decimals?: 2 | 3): string {
  const options: Intl.NumberFormatOptions = { style: "currency", currency, currencyDisplay: "narrowSymbol" }
  if (decimals !== undefined) Object.assign(options, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
  return formatter(lang, options).format(value)
}

/** A figure written out with every decimal it has: "0.035", 1e21 as its 22 digits; no exponent, no group mark. */
function plainFigure(value: number): string {
  const [mantissa, power = "0"] = String(Math.abs(value)).split("e")
  const [whole, fraction = ""] = mantissa.split(".")
  const digits = whole + fraction
  const point = whole.length + Number(power)
  const written = point <= 0 ? `0.${"0".repeat(-point)}${digits}` : point >= digits.length ? digits + "0".repeat(point - digits.length) : `${digits.slice(0, point)}.${digits.slice(point)}`
  return value < 0 ? `-${written}` : written
}

/**
 * The figure as it was meant: written to 15 significant digits, so one computed before it was stored
 * reads as the one meant (0.1 + 0.2 as 0.3, not 0.30000000000000004). Any decimal of up to 15
 * significant digits comes back exactly.
 */
const meant = (value: number) => Number(value.toPrecision(15))

/**
 * A figure as a field starts (Δ-266): the exact figure, with the language's decimal mark, no group
 * mark and at least `minDecimals` decimals ("0,035" and "3,00" at 2; "2,5" and "3" at 0). Money's
 * field starts at its column's decimals; an untouched field reads back the stored figure and saves
 * nothing (Δ-258). EditGrid and CommittedInput share it.
 */
export function figureDraft(value: number, lang: GridLanguage, minDecimals = 0): string {
  if (!Number.isFinite(value)) return ""
  const [whole, fraction = ""] = plainFigure(meant(value)).split(".")
  const decimals = fraction.padEnd(minDecimals, "0")
  const figure = decimals ? `${whole}.${decimals}` : whole
  return lang === "fr" ? figure.replace(".", ",") : figure
}

/**
 * The figure rounded to `decimals`, as a person rounds (Δ-266): on its decimal digits, half away from
 * zero, so 1.005 is 1.01 and -1.005 is -1.01 (Math.round on 1.005 * 100, 100.49999999999999, gives
 * 1.00). The figure is read as it was meant first (0.285 * 3 as 0.855, so 0.86).
 */
export function roundTo(value: number, decimals: number): number {
  if (!Number.isFinite(value)) return value
  const shifted = Number(`${plainFigure(Math.abs(meant(value)))}e${decimals}`)
  const rounded = Number(`${plainFigure(Math.round(shifted))}e-${decimals}`)
  return value < 0 && rounded !== 0 ? -rounded : rounded
}

/** A figure as the interface writes it: "1 234,5" in French, "1,234.5" in English, up to two decimals. */
export function formatNumber(value: number, lang: GridLanguage = "fr"): string {
  return formatter(lang, { maximumFractionDigits: 2 }).format(value)
}

/**
 * The sum of the figures, added in units of `10 ** -decimals` (cents by default, so 0.1 + 0.2 is 0.3;
 * thousandths for a money column at 3 decimals, Δ-266). Empty and non-figures count as 0.
 */
export function sum(values: ReadonlyArray<number | null | undefined>, decimals = 2): number {
  const unit = 10 ** decimals
  let units = 0
  for (const value of values) {
    if (typeof value !== "number" || !Number.isFinite(value)) continue
    units += Math.round(value * unit)
  }
  return units / unit
}

// ---------------------------------------------------------------------------------------------
// The totals while a figure saves (D-112; Kaleb, question 69: "Count it at once")
//
// A changed figure shows at once while the page saves it (pending). The line's computed cells and
// the sums count it at once too, as a spreadsheet does: they read the row as it counts, the saved row
// with each saving value in its field. A refused save drops its value, so they read the saved row
// again and go back with the cell.

/** The key a saving value is kept under: its row's id and its column's id. */
export const pendingKey = (rowId: string, columnId: string) => `${rowId}\u0000${columnId}`

/** The values one row is saving, by column id, out of the grid's saving values (keyed by pendingKey). */
export function pendingOf(pending: Readonly<Record<string, unknown>>, rowId: string): Record<string, unknown> {
  const prefix = pendingKey(rowId, "")
  const out: Record<string, unknown> = {}
  for (const key of Object.keys(pending)) {
    if (key.startsWith(prefix)) out[key.slice(prefix.length)] = pending[key]
  }
  return out
}

/** A copy of the target with the value at the path; each object on the way is copied, its prototype kept. */
function withField(target: unknown, path: readonly string[], value: unknown): unknown {
  const [head, ...rest] = path
  const base: Record<string, unknown> = target !== null && typeof target === "object" ? (target as Record<string, unknown>) : {}
  const copy: Record<string, unknown> = Array.isArray(base) ? ([...base] as unknown as Record<string, unknown>) : Object.assign(Object.create(Object.getPrototypeOf(base)), base)
  copy[head] = rest.length ? withField(base[head], rest, value) : value
  return copy
}

/**
 * The row as it counts while its figures save: a copy of the saved row with each saving value in its
 * column's field ("unit", or "price.unit" inside an object, as an accessor key reads). The saved row
 * is not touched; with nothing saving it is returned as it is. A column whose field is unknown (an
 * accessor function, fieldOf undefined) is left out: what reads it waits for the save.
 */
export function rowAsCounted<T>(row: T, saving: Readonly<Record<string, unknown>>, fieldOf: (columnId: string) => string | undefined): T {
  let out: unknown = row
  for (const [columnId, value] of Object.entries(saving)) {
    const field = fieldOf(columnId)
    if (!field) continue
    out = withField(out, field.split("."), value)
  }
  return out as T
}

/** A column's width in whole pixels, between its least and its most; its least wins over its most. */
export function clampWidth(px: number, min: number, max: number): number {
  return Math.max(Math.round(min), Math.min(Math.round(max), Math.round(px)))
}

/** A column grows or narrows by this much per Alt+arrow. */
export const WIDTH_STEP = 16
/** The widest a column grows by a drag or the keys. */
export const WIDTH_MAX = 640

/** The key in localStorage that keeps a grid's widths. */
export const widthsKey = (id: string) => `ud-grid-widths:${id}`

/** A grid's kept widths, read from what localStorage holds: only whole positive pixels. */
export function readWidths(raw: string | null | undefined): Record<string, number> {
  if (!raw) return {}
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {}
    const out: Record<string, number> = {}
    for (const [id, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof value === "number" && Number.isFinite(value) && value > 0) out[id] = Math.round(value)
    }
    return out
  } catch {
    return {}
  }
}

// ---------------------------------------------------------------------------------------------
// The words

export interface EditGridWords {
  /** The ghost button after the grid. */
  addRow: string
  sortAscending: string
  sortDescending: string
  clearSort: string
  groupBy: string
  ungroup: string
  hide: string
  /** A header's menu button: "Options de la colonne Coût unitaire". */
  columnMenu: (label: string) => string
  /** A row's "•••" and its menu: "Actions pour Broderie poitrine". */
  rowMenu: (label: string) => string
  /** The actions column's hidden header. */
  actions: string
  duplicate: string
  deleteRow: string
  /** The confirm's title, a statement. */
  deleteTitle: (label: string) => string
  deleteDescription: string
  /** Under an empty required cell. */
  required: string
  invalidNumber: string
  invalidValue: string
  /** The error toast's title when the page refuses a change. */
  refused: (label: string) => string
  /** Said when a key tries to change a cell that cannot change. */
  readOnly: string
  computed: string
  /** The lock's name on a locked row. */
  locked: string
  /** The footer's row header. */
  total: string
  /** The undo toast's title: "Coût unitaire : 12,50 $". */
  changed: (column: string, value: string) => string
  /** A cell emptied. */
  cleared: (column: string) => string
  /** A width said after Alt+arrow or a drag: "Coût unitaire : 160 px". */
  width: (label: string, px: number) => string
  /** The separator's name. */
  resize: (label: string) => string
  saving: string
  /** A group heading's count. */
  rows: (count: number) => string
  /** A group heading for the rows with no value. */
  noValue: string
  /** The hint on the grid: how to edit. */
  hint: string
  yes: string
  no: string
  /** The phone list's name and its totals' heading. */
  totals: string
}

export const EDIT_GRID_WORDS: Record<GridLanguage, EditGridWords> = {
  fr: {
    addRow: "Ajouter une ligne",
    sortAscending: "Trier croissant",
    sortDescending: "Trier décroissant",
    clearSort: "Retirer le tri",
    groupBy: "Grouper par cette colonne",
    ungroup: "Retirer le groupe",
    hide: "Masquer la colonne",
    columnMenu: (label) => `Options de la colonne ${label}`,
    rowMenu: (label) => `Actions pour ${label}`,
    actions: "Actions",
    duplicate: "Dupliquer",
    deleteRow: "Supprimer la ligne",
    deleteTitle: (label) => `Supprimer la ligne « ${label} »`,
    deleteDescription: "La ligne et ses montants ne reviennent pas.",
    required: "Obligatoire",
    invalidNumber: "Nombre invalide",
    invalidValue: "Valeur invalide",
    refused: (label) => `${label} : non enregistré`,
    readOnly: "Lecture seule",
    computed: "Calculé",
    locked: "Pourquoi verrouillée",
    total: "Total",
    changed: (column, value) => `${column} : ${value}`,
    cleared: (column) => `${column} : effacé`,
    width: (label, px) => `${label} : ${px} px`,
    resize: (label) => `Largeur de ${label}`,
    saving: "Enregistrement",
    rows: (count) => (count === 1 ? "1 ligne" : `${count} lignes`),
    noValue: "Sans valeur",
    hint: "Entrée ou F2 pour modifier, Échap pour annuler",
    yes: "Oui",
    no: "Non",
    totals: "Totaux",
  },
  en: {
    addRow: "Add a line",
    sortAscending: "Sort ascending",
    sortDescending: "Sort descending",
    clearSort: "Clear sort",
    groupBy: "Group by this column",
    ungroup: "Clear grouping",
    hide: "Hide column",
    columnMenu: (label) => `${label} column options`,
    rowMenu: (label) => `Actions for ${label}`,
    actions: "Actions",
    duplicate: "Duplicate",
    deleteRow: "Delete line",
    deleteTitle: (label) => `Delete the line “${label}”`,
    deleteDescription: "The line and its amounts do not come back.",
    required: "Required",
    invalidNumber: "Invalid number",
    invalidValue: "Invalid value",
    refused: (label) => `${label}: not saved`,
    readOnly: "Read only",
    computed: "Calculated",
    locked: "Why it is locked",
    total: "Total",
    changed: (column, value) => `${column}: ${value}`,
    cleared: (column) => `${column}: cleared`,
    width: (label, px) => `${label}: ${px} px`,
    resize: (label) => `Width of ${label}`,
    saving: "Saving",
    rows: (count) => (count === 1 ? "1 line" : `${count} lines`),
    noValue: "No value",
    hint: "Enter or F2 to edit, Escape to cancel",
    yes: "Yes",
    no: "No",
    totals: "Totals",
  },
}

/** A pasted or typed yes or no, in either language; null when it is neither. */
export function parseToggle(text: string): boolean | null {
  const value = String(text ?? "").trim().toLowerCase()
  if (["1", "true", "yes", "y", "oui", "o", "vrai", "on", "x", "✓"].includes(value)) return true
  if (["0", "false", "no", "n", "non", "faux", "off", ""].includes(value)) return false
  return null
}
