"use client"

import * as React from "react"
import {
  columnVisibilityFeature,
  createColumnHelper,
  createSortedRowModel,
  metaHelper,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type Column,
  type ColumnDef,
  type Row,
  type RowData,
  type SortFn,
  type TableFeatures,
  type SortingState,
  type ColumnVisibilityState as VisibilityState,
} from "@tanstack/react-table"
import { ArrowDown, ArrowUp, ChevronDown, Copy, Ellipsis, Lock, Plus, Trash2 } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { Drawer, DrawerClose, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { editLanguageOf, refusalReason } from "@/components/ui/edit-core"
import { EditableText } from "@/components/ui/editable-text"
import {
  EDIT_GRID_WORDS,
  WIDTH_MAX,
  cellKey,
  clampWidth,
  figureDraft,
  formatMoney,
  formatNumber,
  move,
  nextEditable,
  parseNumber,
  parseToggle,
  pendingKey,
  pendingOf,
  readWidths,
  roundTo,
  rowAsCounted,
  sum,
  widthsKey,
  type EditGridWords,
  type GridCellKind,
  type GridCellPlace,
  type GridCursor,
  type GridLanguage,
} from "@/components/ui/grid-core"
import { IconButton } from "@/components/ui/icon-button"
import { Input } from "@/components/ui/input"
import { ListRow, ListRowMeta, ListRows } from "@/components/ui/list-row"
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import { NativeSelect } from "@/components/ui/native-select"
import { Pagination } from "@/components/ui/pagination"
import { Property, PropertyList, usePropertyField } from "@/components/ui/property-list"
import { ResponsiveCollection } from "@/components/ui/responsive-collection"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableFooter, TableHeader, TableRow } from "@/components/ui/table"
import { toast } from "@/components/ui/toaster"

// EditGrid (wave 5 slice 4, roadmap spec 26, D-112 proposed): a table whose cells a person edits from
// the keyboard, for the cost tables (a job's cost lines, a price grid). TanStack Table 9 under the
// registry Table; not in core: it fires toasts and needs TanStack. The model is grid-core.ts.
//
// Kaleb, undo: "Apply now, 8s Annuler toast (Recommended)". Every cell change applies at once and
// offers Annuler; Ctrl or Cmd+Z undoes it and Ctrl or Cmd+Shift+Z (or Ctrl+Y) redoes it, outside a
// field. A delete confirms first (ConfirmDialog), never undone. Rows: "Lists none, tables light
// (Recommended)": a grid is a table, so it keeps the light --row-divider (D-70); its rows take
// --row-height (44 by default, 36 compact, D-108).
//
// - Structure: <table role="grid"> with aria-label, aria-rowcount and aria-colcount; the header cells
//   are columnheaders with aria-sort; the first column's cells are rowheaders (th scope="row"); the rest
//   are gridcells, aria-readonly where read only (a locked row, a computed column). A tfoot of sums.
//   The header and the first column are sticky.
// - Focus: one Tab stop (a roving tabindex). Tab enters at the last active cell, the first editable
//   one the first time. The keys are grid-core's cellKey, every one of plan 3.6's two tables.
// - States: pending (a Spinner and aria-busy while the page saves; the line's computed cells and the
//   sums count the new value at once and go back with it on a refusal, as a spreadsheet does: Kaleb,
//   question 69, "Count it at once"; grid-core's rowAsCounted), invalid (aria-invalid, a danger
//   outline and the message under the cell, tied by aria-describedby), refused (the value goes back,
//   toast.error says why, the focus stays).
// - Each commit fires toast.undo with the grid's id as its group: a new edit replaces the toast and
//   every edit stays on the stack, so Ctrl+Z walks them back one at a time.
// - The header's menu: sort, group by (groupable columns), hide (back through DisplayOptions).
//   Widths: drag the header's edge, or Alt+Left and Alt+Right by 16px; kept in localStorage
//   (ud-grid-widths:<id>), never under the column's minWidth.
// - Under 768px (ResponsiveCollection mount="one") the rows are ListRows: the row header as the title,
//   the summed column as meta, the row's menu; a row opens a full Drawer of its properties, with the
//   same commit, refusal and undo; the totals under the list; the phone Pagination past 25 lines.

export type { GridCellKind } from "@/components/ui/grid-core"

export interface EditGridOption {
  value: string
  label: string
}

/** A column's meta: what kind of cell it is and how it edits. */
export interface EditGridColumnMeta {
  /** The column's name: its header, the menus, the toasts and the phone's labels. */
  label: string
  kind: GridCellKind
  /** A choice column's options. */
  options?: readonly EditGridOption[]
  /** A computed column's figure: money, a number (the default) or text. */
  format?: "money" | "number" | "text"
  /** The currency of a money column, CAD by default. */
  currency?: string
  /**
   * A money column's decimals (or a computed `format: "money"`'s), 2 by default; 3 for a unit cost
   * such as 0,035 $. Shown, typed, rounded and summed at them (Δ-266).
   */
  decimals?: 2 | 3
  /** Pixels, 160 by default. */
  width?: number
  /** The least a drag or Alt+Left leaves it, 64 by default. */
  minWidth?: number
  /** The first column always sticks; another column may too. */
  sticky?: "start"
  /** The footer and the group headings sum it. */
  sum?: boolean
  /** An empty value may not save. */
  required?: boolean
  /** The value's own check: a message refuses it. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- the meta cannot name the row's type; unknown would refuse a column's (value, row) => row.qty
  validate?: (value: unknown, row: any) => string | null | undefined
  /** Whether this row's cell may change; true by default. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- the meta cannot name the row's type; unknown would refuse a column's (row) => row.done
  editable?: (row: any) => boolean
  /** The header's menu offers "Grouper par cette colonne". */
  groupable?: boolean
  /** The header's menu offers "Masquer la colonne". True by default, never for the first column. */
  hideable?: boolean
  /** Where the value sits: the end for figures by default. */
  align?: "start" | "end"
}

// One comparator for every column, as DataTable's: numbers by value, the rest as text with numbers in
// it read as numbers and accents ignored.
let collator: Intl.Collator | null = null
const natural: SortFn<TableFeatures, RowData> = (rowA, rowB, columnId) => {
  const a = rowA.getValue<unknown>(columnId)
  const b = rowB.getValue<unknown>(columnId)
  if (typeof a === "number" && typeof b === "number") return a - b
  if (typeof a === "boolean" && typeof b === "boolean") return Number(a) - Number(b)
  collator ??= new Intl.Collator(undefined, { numeric: true, sensitivity: "base" })
  return collator.compare(String(a ?? ""), String(b ?? ""))
}

/** The features EditGrid registers: sorting, visibility and its typed column meta. */
export const editGridFeatures = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { natural },
  columnVisibilityFeature,
  columnMeta: metaHelper<EditGridColumnMeta>(),
})
export type EditGridFeatures = typeof editGridFeatures
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- TanStack's own value type for a list of columns, as col.columns returns; unknown refuses a typed column (col.accessor("qty") in an EditGridColumn<Line>[])
export type EditGridColumn<TData extends RowData> = ColumnDef<EditGridFeatures, TData, any>

/** The typed column helper: const col = editGridColumns<Line>(); col.columns([col.accessor("qty", { meta: {...} })]). */
export function editGridColumns<TData extends RowData>() {
  return createColumnHelper<EditGridFeatures, TData>()
}

/** One change a person made: the page saves it (or refuses it by rejecting). */
export interface EditGridChange<TData> {
  rowId: string
  columnId: string
  value: unknown
  previous: unknown
  row: TData
}

export interface EditGridProps<TData extends RowData> {
  /** The grid's id: its widths in localStorage (ud-grid-widths:<id>) and its undo toast. */
  id: string
  /** The grid's name. */
  "aria-label": string
  data: TData[]
  columns: EditGridColumn<TData>[]
  getRowId: (row: TData) => string
  /** Saves a change. A promise shows the wait; a rejection is a refusal, its message the reason. */
  onCommit: (change: EditGridChange<TData>) => void | Promise<unknown>
  /** The row's name in its menu, the toasts and the phone list: the first column's value by default. */
  rowLabel?: (row: TData) => string
  /** A locked row cannot change: return the reason the lock gives ("Facturée sur F-1042"). */
  locked?: (row: TData) => string | null | undefined
  /** The row menu's "Dupliquer". Return the new row's id to move there. */
  onDuplicateRow?: (row: TData) => string | void | Promise<string | void>
  /** The row menu's "Supprimer la ligne", after its ConfirmDialog. */
  onDeleteRow?: (row: TData) => void | Promise<void>
  /** More items for the row's menu, before the delete. */
  rowMenu?: (row: TData) => React.ReactNode
  /** "+ Ajouter une ligne" after the grid. Return the new row's id: its first editable cell edits. */
  onAddRow?: () => string | void | Promise<string | void>
  sorting?: SortingState
  defaultSorting?: SortingState
  onSortingChange?: (sorting: SortingState) => void
  /** Hidden columns are false. The page offers them back through DisplayOptions. */
  columnVisibility?: VisibilityState
  defaultColumnVisibility?: VisibilityState
  onColumnVisibilityChange?: (visibility: VisibilityState) => void
  /** The column the rows are grouped by, or null. */
  grouping?: string | null
  defaultGrouping?: string | null
  onGroupingChange?: (columnId: string | null) => void
  /** The undo toast's title for a change: "Coût unitaire : 12,50 $" by default. */
  describe?: (change: EditGridChange<TData> & { column: string; shown: string }) => string
  /** The phone list's rows a page; 25 by default. */
  phonePageSize?: number
  lang?: GridLanguage
  words?: Partial<EditGridWords>
  className?: string
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

const HEADER = "\u0000header"
const FOOTER = "\u0000footer"
const ACTIONS = "\u0000actions"
const ACTIONS_WIDTH = 56
const DEFAULT_WIDTH = 160
const DEFAULT_MIN = 64

type AnyRow<TData extends RowData> = Row<EditGridFeatures, TData>
type AnyColumn<TData extends RowData> = Column<EditGridFeatures, TData, unknown>

const metaOf = <TData extends RowData>(column: AnyColumn<TData>): EditGridColumnMeta =>
  (column.columnDef.meta as EditGridColumnMeta | undefined) ?? { label: column.id, kind: "text" }

const isFigure = (meta: EditGridColumnMeta) =>
  meta.kind === "number" || meta.kind === "money" || (meta.kind === "computed" && meta.format !== "text")

const isEmptyValue = (value: unknown) => value === null || value === undefined || (typeof value === "string" && value.trim() === "")

const sameValue = (a: unknown, b: unknown) => (isEmptyValue(a) && isEmptyValue(b)) || Object.is(a, b)

/** A value as the cell shows it. */
export function showValue(meta: EditGridColumnMeta, value: unknown, lang: GridLanguage, words: EditGridWords = EDIT_GRID_WORDS[lang]): string {
  if (isEmptyValue(value)) return ""
  const kind = meta.kind === "computed" ? (meta.format ?? "number") : meta.kind
  switch (kind) {
    case "money":
      return typeof value === "number" ? formatMoney(value, lang, meta.currency, meta.decimals) : String(value)
    case "number":
      return typeof value === "number" ? formatNumber(value, lang) : String(value)
    case "choice":
      return meta.options?.find((option) => option.value === value)?.label ?? String(value)
    case "toggle":
      return value ? words.yes : words.no
    default:
      return String(value)
  }
}

/**
 * A value as its field starts: a figure with the language's decimal mark and no group mark
 * (figureDraft). Money keeps every decimal it has, at least its column's ("0,035", "3,00"), so an
 * untouched field reads back the stored figure and saves nothing (Δ-258, Δ-266). It is written to 15
 * significant digits first, so a figure computed before it was stored opens as the one meant (0.1 + 0.2
 * as "0,30", not "0,30000000000000004"); any decimal of up to 15 significant digits comes back exactly.
 */
function draftOf(meta: EditGridColumnMeta, value: unknown, lang: GridLanguage): string {
  if (isEmptyValue(value)) return ""
  if ((meta.kind === "money" || meta.kind === "number") && typeof value === "number" && Number.isFinite(value)) {
    return figureDraft(value, lang, meta.kind === "money" ? (meta.decimals ?? 2) : 0)
  }
  return String(value)
}

type Parsed = { ok: true; value: unknown } | { ok: false; message: string }

/** A typed or pasted text as the column's value, or the reason it is refused. */
function parseValue(meta: EditGridColumnMeta, text: string, lang: GridLanguage, words: EditGridWords, pasted = false): Parsed {
  const trimmed = text.trim()
  switch (meta.kind) {
    case "number":
    case "money": {
      if (trimmed === "") return { ok: true, value: null }
      const figure = parseNumber(trimmed, lang)
      if (figure === null) return { ok: false, message: words.invalidNumber }
      return { ok: true, value: meta.kind === "money" ? roundTo(figure, meta.decimals ?? 2) : figure }
    }
    case "choice": {
      if (trimmed === "") return { ok: true, value: null }
      const found = meta.options?.find((option) => option.value === trimmed || (pasted && option.label.toLowerCase() === trimmed.toLowerCase()))
      return found ? { ok: true, value: found.value } : { ok: false, message: words.invalidValue }
    }
    case "toggle": {
      const on = parseToggle(trimmed)
      return on === null ? { ok: false, message: words.invalidValue } : { ok: true, value: on }
    }
    default:
      return { ok: true, value: trimmed }
  }
}

/** The value's checks after it parsed: required, then the column's own. */
function checkValue(meta: EditGridColumnMeta, value: unknown, row: unknown, words: EditGridWords): string | null {
  if (meta.required && isEmptyValue(value)) return words.required
  return meta.validate?.(value, row) ?? null
}

// The cells. Each is a --row-height box with no block padding, so an editor and a Switch sit inside
// it without moving the row. A cell takes focus with the focus ring inside its edge. The first column
// sticks (W3-09's rule): it takes its row's fill and draws its end line once the grid scrolls sideways.
// No outline at rest: a transparent one turns CanvasText in forced colours, which drew a 2px box round
// every cell and left the active one looking like the rest. In forced colours the active cell's ring is
// Highlight and an invalid one's CanvasText, so the two stay apart (W5-28, Δ-245).
const cellBase =
  "relative h-[var(--row-height,var(--touch-target-min))] px-[var(--cell-padding-x,1rem)] py-0 align-middle focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[calc(var(--focus-ring-width,2px)*-1)] focus-visible:outline-[color:var(--interactive-focus)] forced-colors:focus-visible:outline-[color:Highlight] aria-[invalid=true]:outline aria-[invalid=true]:outline-[length:var(--focus-ring-width,2px)] aria-[invalid=true]:outline-offset-[calc(var(--focus-ring-width,2px)*-1)] aria-[invalid=true]:outline-[color:var(--tone-danger-foreground)]"
const stickyCell =
  "sticky z-[1] [background-color:inherit] after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:w-[var(--border-width,1px)] after:content-[''] [[data-scrolled]_&]:after:bg-[var(--border)]"
const figureCell = "text-right [font-family:var(--font-numeric)] [font-variant-numeric:var(--font-numeric-variant)]"
const headCell =
  "relative h-[var(--table-head-height,var(--row-height,var(--touch-target-min)))] px-[calc(var(--cell-padding-x,1rem)-0.5rem)] text-left align-middle font-medium text-[var(--muted-foreground)]"
// The "•••" shows on the row's hover, its focus and while open; always on touch and under 768px.
const moreClass =
  "opacity-0 [tr:hover_&]:opacity-100 focus-visible:opacity-100 data-[popup-open]:opacity-100 pointer-coarse:opacity-100 max-md:opacity-100 transition-opacity duration-[var(--motion-duration-fast)]"
// The message under an invalid cell: danger text on the popup's surface, over the rows below.
const messageClass =
  "pointer-events-none absolute left-0 top-full z-[calc(var(--z-sticky,10)+2)] mt-0.5 w-max max-w-[16rem] rounded-[var(--radius-sm)] border border-[var(--overlay-border,var(--border))] bg-[var(--popover)] px-2 py-1 text-left text-[length:var(--text-xs,0.75rem)] leading-[var(--text-xs-leading,1rem)] font-normal text-[var(--tone-danger-foreground)] [box-shadow:var(--shadow-2,var(--shadow-1))]"

type Editing = { row: string; col: string; draft: string; error: string | null }
type Target = { row: string; col: string }

interface SaveOptions {
  /** Offer Annuler (a change a person made); undo and redo themselves do not. */
  undoable: boolean
  /** Toast the refusal; the phone's EditableText toasts its own. */
  toastRefusal: boolean
  from?: HTMLElement | null
}

function useLanguage(node: React.RefObject<HTMLElement | null>, lang: GridLanguage | undefined): GridLanguage {
  const [language, setLanguage] = React.useState<GridLanguage>(lang ?? "fr")
  useIsomorphicLayoutEffect(() => setLanguage(lang ?? editLanguageOf(node.current)), [lang])
  return language
}

function useControlled<T>(value: T | undefined, initial: T, onChange?: (next: T) => void): [T, (next: T) => void] {
  const [inner, setInner] = React.useState<T>(initial)
  const shown = value === undefined ? inner : value
  const set = React.useCallback(
    (next: T) => {
      if (value === undefined) setInner(next)
      onChange?.(next)
    },
    [value, onChange],
  )
  return [shown, set]
}

/** A choice or a toggle inside the phone's Property: named by its label. */
function PropertyChoice({ value, options, onPick, disabled }: { value: unknown; options: readonly EditGridOption[]; onPick: (next: string) => void; disabled?: boolean }) {
  const field = usePropertyField()
  return (
    <NativeSelect aria-labelledby={field?.labelId} value={value == null ? "" : String(value)} disabled={disabled} onChange={(event) => onPick(event.currentTarget.value)}>
      {value == null || value === "" ? <option value="" /> : null}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </NativeSelect>
  )
}

function PropertyToggle({ checked, onToggle }: { checked: boolean; onToggle: (next: boolean) => void }) {
  const field = usePropertyField()
  return <Switch aria-labelledby={field?.labelId} checked={checked} onCheckedChange={(next) => onToggle(next)} />
}

function EditGridInner<TData extends RowData>(
  {
    id,
    "aria-label": ariaLabel,
    data,
    columns,
    getRowId,
    onCommit,
    rowLabel: rowLabelProp,
    locked,
    onDuplicateRow,
    onDeleteRow,
    rowMenu,
    onAddRow,
    sorting: sortingProp,
    defaultSorting = [],
    onSortingChange,
    columnVisibility: visibilityProp,
    defaultColumnVisibility = {},
    onColumnVisibilityChange,
    grouping: groupingProp,
    defaultGrouping = null,
    onGroupingChange,
    describe,
    phonePageSize = 25,
    lang,
    words: wordProps,
    className,
  }: EditGridProps<TData>,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const setRoot = React.useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )
  const language = useLanguage(rootRef, lang)
  const words = { ...EDIT_GRID_WORDS[language], ...wordProps }
  const uid = React.useId()

  const [sorting, setSorting] = useControlled<SortingState>(sortingProp, defaultSorting, onSortingChange)
  const [visibility, setVisibility] = useControlled<VisibilityState>(visibilityProp, defaultColumnVisibility, onColumnVisibilityChange)
  const [grouping, setGrouping] = useControlled<string | null>(groupingProp, defaultGrouping, onGroupingChange)

  const table = useTable({
    features: editGridFeatures,
    columns,
    data,
    getRowId: (row: TData) => getRowId(row),
    state: { sorting, columnVisibility: visibility },
    onSortingChange: (updater) => setSorting(typeof updater === "function" ? updater(sorting) : updater),
    onColumnVisibilityChange: (updater) => setVisibility(typeof updater === "function" ? updater(visibility) : updater),
    enableSortingRemoval: true,
    enableMultiSort: false,
    defaultColumn: { sortFn: "natural" },
  })

  const sortedRows = table.getRowModel().rows as AnyRow<TData>[]
  const allColumns = table.getAllLeafColumns() as AnyColumn<TData>[]
  const visibleColumns = table.getVisibleLeafColumns() as AnyColumn<TData>[]
  const firstColumn = allColumns[0]
  // The first column is the rows' header: it never hides.
  const columnsShown = visibleColumns.includes(firstColumn) ? visibleColumns : [firstColumn, ...visibleColumns]
  const groupColumn = grouping ? allColumns.find((column) => column.id === grouping) : undefined

  /* eslint-disable react-hooks/preserve-manual-memoization -- the group column is a TanStack column, which the compiler takes as changed by every later call on the columns; the memo stands as written */
  const groups = React.useMemo(() => {
    if (!groupColumn) return null
    const buckets = new Map<string, AnyRow<TData>[]>()
    for (const row of sortedRows) {
      const key = String(row.getValue(groupColumn.id) ?? "")
      buckets.set(key, [...(buckets.get(key) ?? []), row])
    }
    const meta = metaOf(groupColumn)
    const order = meta.options?.map((option) => option.value) ?? []
    return [...buckets.entries()]
      .sort(([a], [b]) => {
        const ia = order.indexOf(a)
        const ib = order.indexOf(b)
        return (ia === -1 ? order.length : ia) - (ib === -1 ? order.length : ib)
      })
      .map(([key, rows]) => ({ key, rows }))
  }, [groupColumn, sortedRows])
  /* eslint-enable react-hooks/preserve-manual-memoization */

  const bodyRows = groups ? groups.flatMap((group) => group.rows) : sortedRows
  const byId = React.useMemo(() => new Map(bodyRows.map((row) => [row.id, row])), [bodyRows])
  const summed = columnsShown.filter((column) => metaOf(column).sum)
  const hasFooter = summed.length > 0
  const withActions = Boolean(onDuplicateRow || onDeleteRow || rowMenu)

  const rowKeys = [HEADER, ...bodyRows.map((row) => row.id), ...(hasFooter ? [FOOTER] : [])]
  const colKeys = [...columnsShown.map((column) => column.id), ...(withActions ? [ACTIONS] : [])]
  const bounds = { rows: rowKeys.length, cols: colKeys.length }

  const labelOf = React.useCallback(
    (row: AnyRow<TData> | undefined): string => {
      if (!row) return ""
      if (rowLabelProp) return rowLabelProp(row.original)
      return showValue(metaOf(firstColumn), row.getValue(firstColumn.id), language, words)
    },
    // words follow language; the first column and the label prop are what change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rowLabelProp, firstColumn, language],
  )

  // ---------------------------------------------------------------------------------------------
  // Widths

  const [widths, setWidths] = React.useState<Record<string, number>>({})
  useIsomorphicLayoutEffect(() => {
    try {
      setWidths(readWidths(window.localStorage.getItem(widthsKey(id))))
    } catch {
      setWidths({})
    }
  }, [id])
  const widthOf = (column: AnyColumn<TData>) => {
    const meta = metaOf(column)
    return clampWidth(widths[column.id] ?? meta.width ?? DEFAULT_WIDTH, meta.minWidth ?? DEFAULT_MIN, WIDTH_MAX)
  }
  const setWidth = (column: AnyColumn<TData>, px: number, keep: boolean) => {
    const meta = metaOf(column)
    const next = clampWidth(px, meta.minWidth ?? DEFAULT_MIN, WIDTH_MAX)
    setWidths((current) => {
      const all = { ...current, [column.id]: next }
      if (keep) {
        try {
          window.localStorage.setItem(widthsKey(id), JSON.stringify(all))
        } catch {
          // Private mode or a full store: the width holds for this visit only.
        }
      }
      return all
    })
    return next
  }

  // ---------------------------------------------------------------------------------------------
  // What is said: one polite region, the same words said twice still heard.

  const [said, setSaid] = React.useState("")
  const say = React.useCallback((text: string) => setSaid((current) => (current.replace(/\u200b$/, "") === text ? `${text}\u200b` : text)), [])

  // ---------------------------------------------------------------------------------------------
  // The cursor and the focus

  const firstEditable = (): Target => {
    for (const row of bodyRows) {
      for (const column of columnsShown) {
        if (editableAt(row, column)) return { row: row.id, col: column.id }
      }
    }
    return { row: bodyRows[0]?.id ?? HEADER, col: columnsShown[0]?.id ?? "" }
  }

  const [active, setActive] = React.useState<Target | null>(null)
  const current: Target = (() => {
    if (active && rowKeys.includes(active.row) && colKeys.includes(active.col)) return active
    return firstEditable()
  })()

  const tableRef = React.useRef<HTMLTableElement | null>(null)
  const regionRef = React.useRef<HTMLDivElement | null>(null)

  const cellAt = (row: number, col: number) => tableRef.current?.querySelector<HTMLElement>(`[data-grid-row="${row}"][data-grid-col="${col}"]`) ?? null
  const targetIn = (cell: HTMLElement | null) => cell?.querySelector<HTMLElement>("[data-grid-target]") ?? cell
  const focusQueue = React.useRef<Target | null>(null)
  // Whether the last move came from a key. Firefox does not show a focus ring on a cell the script
  // focuses after a key when the grid was first clicked, so a move by key asks for it (focusVisible);
  // a click still shows none, as in Chromium (W5-28, Δ-245).
  const byKey = React.useRef(false)

  const focusTarget = React.useCallback(
    (target: Target) => {
      setActive(target)
      focusQueue.current = target
    },
    [setActive],
  )
  // After the render that set the cursor (a new row, a moved column), the focus follows.
  React.useLayoutEffect(() => {
    const target = focusQueue.current
    if (!target) return
    const row = rowKeys.indexOf(target.row)
    const col = colKeys.indexOf(target.col)
    if (row < 0 || col < 0) return
    focusQueue.current = null
    targetIn(cellAt(row, col))?.focus(byKey.current ? ({ focusVisible: true } as FocusOptions) : undefined)
  })
  const focusAt = (at: GridCursor) => focusTarget({ row: rowKeys[at.row], col: colKeys[at.col] })

  const pageRows = () => {
    const region = regionRef.current
    const sample = tableRef.current?.querySelector<HTMLElement>("tbody tr")
    if (!region || !sample || !sample.offsetHeight) return 10
    return Math.max(1, Math.floor(region.clientHeight / sample.offsetHeight) - 1)
  }

  // ---------------------------------------------------------------------------------------------
  // Editing, pending, invalid

  const [editing, setEditingState] = React.useState<Editing | null>(null)
  const editingRef = React.useRef<Editing | null>(null)
  const setEditing = (next: Editing | null) => {
    editingRef.current = next
    setEditingState(next)
  }
  // The value saving, shown at once: key "row\0col" (pendingKey).
  const [pending, setPending] = React.useState<Record<string, unknown>>({})
  // A refusal said in place (a required cell cleared, a bad paste), until the cursor moves.
  const [problem, setProblem] = React.useState<{ row: string; col: string; message: string } | null>(null)
  // A key or a press on a cell that cannot change: the same words the live region says, drawn under
  // the cell in the quiet tone (it refuses nothing), until the next key or move (AGENTS.md rule 1).
  const [notice, setNotice] = React.useState<{ row: string; col: string; message: string } | null>(null)
  const keyOf = pendingKey

  const alive = React.useRef(true)
  React.useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])
  const dataRef = React.useRef(data)
  // The newest rows, set as the render commits (before any layout effect or event can run).
  React.useInsertionEffect(() => {
    dataRef.current = data
  })

  const lockedReason = (row: AnyRow<TData>) => locked?.(row.original) || null
  function editableAt(row: AnyRow<TData>, column: AnyColumn<TData>): boolean {
    const meta = metaOf(column)
    if (meta.kind === "computed") return false
    if (locked?.(row.original)) return false
    return meta.editable ? meta.editable(row.original) : true
  }
  // The field a column reads in the row: its accessor key, unknown for an accessor function.
  const fieldOf = (columnId: string) => {
    const key = (allColumns.find((item) => item.id === columnId)?.columnDef as { accessorKey?: unknown } | undefined)?.accessorKey
    return typeof key === "string" ? key : undefined
  }
  /**
   * A cell's value as it shows and counts: the saving value at once; a computed cell from the row as
   * it counts, so the line's Total and the sums change with a saving figure and go back if the save is
   * refused, as a spreadsheet does (D-112; Kaleb, question 69: "Count it at once").
   */
  const valueOf = (row: AnyRow<TData>, column: AnyColumn<TData>) => {
    const key = keyOf(row.id, column.id)
    if (key in pending) return pending[key]
    if (metaOf(column).kind !== "computed" || !column.accessorFn) return row.getValue(column.id)
    const saving = pendingOf(pending, row.id)
    if (Object.keys(saving).length === 0) return row.getValue(column.id)
    return column.accessorFn(rowAsCounted(row.original, saving, fieldOf), row.index)
  }

  const findRow = (rowId: string): TData | undefined => dataRef.current.find((item) => getRowId(item) === rowId)

  const save = (target: Target, value: unknown, previous: unknown, options: SaveOptions): Promise<void> => {
    const column = allColumns.find((item) => item.id === target.col)
    const original = findRow(target.row)
    if (!column || original === undefined) return Promise.reject(new Error(words.refused(target.col)))
    const meta = metaOf(column)
    const key = keyOf(target.row, target.col)
    setPending((now) => ({ ...now, [key]: value }))
    const change: EditGridChange<TData> = { rowId: target.row, columnId: target.col, value, previous, row: original }
    const done = () =>
      setPending((now) => {
        const rest = { ...now }
        delete rest[key]
        return rest
      })
    return Promise.resolve()
      .then(() => onCommit(change))
      .then(
        () => {
          if (alive.current) done()
          if (!options.undoable) return
          const shown = showValue(meta, value, language, words)
          const title = describe
            ? describe({ ...change, column: meta.label, shown })
            : isEmptyValue(value)
              ? words.cleared(meta.label)
              : words.changed(meta.label, shown)
          toast.undo(
            title,
            async () => {
              await save(target, previous, value, { undoable: false, toastRefusal: false })
            },
            {
              group: `ud-grid-${id}`,
              redo: async () => {
                await save(target, value, previous, { undoable: false, toastRefusal: false })
              },
              description: (rowLabelProp ? rowLabelProp(original) : labelOf(byId.get(target.row))) || undefined,
              from: options.from ?? rootRef.current,
              lang: language,
            },
          )
        },
        (error: unknown) => {
          if (alive.current) done()
          if (options.toastRefusal) toast.error(words.refused(meta.label), { description: refusalReason(error), from: options.from ?? rootRef.current })
          throw error
        },
      )
  }

  /** Saves from the desk grid: the refusal toasts, the focus stays where the person is. */
  const commitCell = (row: AnyRow<TData>, column: AnyColumn<TData>, value: unknown) => {
    const previous = row.getValue(column.id)
    if (sameValue(value, previous)) return
    const from = cellAt(rowKeys.indexOf(row.id), colKeys.indexOf(column.id))
    save({ row: row.id, col: column.id }, value, previous, { undoable: true, toastRefusal: true, from }).catch(() => {
      // Refused: the value went back (pending cleared) and the toast said why.
    })
  }

  const startEdit = (row: AnyRow<TData>, column: AnyColumn<TData>, replace?: string) => {
    const meta = metaOf(column)
    if (keyOf(row.id, column.id) in pending) {
      say(words.saving)
      return
    }
    setProblem(null)
    setEditing({ row: row.id, col: column.id, draft: replace ?? draftOf(meta, valueOf(row, column), language), error: null })
  }

  const cancelEdit = (refocus: boolean) => {
    const was = editingRef.current
    setEditing(null)
    if (was && refocus) focusTarget({ row: was.row, col: was.col })
  }

  /** Commits the draft. False when it is refused in place (invalid): the field stays. */
  const commitEdit = (refocus: boolean, draftNow?: string): boolean => {
    const was = editingRef.current
    if (!was) return true
    const row = byId.get(was.row)
    const column = allColumns.find((item) => item.id === was.col)
    if (!row || !column) {
      setEditing(null)
      return true
    }
    const meta = metaOf(column)
    const draft = draftNow ?? was.draft
    const parsed = parseValue(meta, draft, language, words)
    const message = parsed.ok ? checkValue(meta, parsed.value, row.original, words) : parsed.message
    if (message) {
      setEditing({ ...was, draft, error: message })
      say(message)
      return false
    }
    setEditing(null)
    // A field left as it started keeps the value as it is: an untouched 0,035 is not rounded to 0,04.
    if (parsed.ok && draft !== draftOf(meta, valueOf(row, column), language)) commitCell(row, column, parsed.value)
    if (refocus) focusTarget({ row: was.row, col: was.col })
    return true
  }

  // ---------------------------------------------------------------------------------------------
  // The row's menu and the delete

  const [menuRow, setMenuRow] = React.useState<string | null>(null)
  const menuFrom = React.useRef<Target | null>(null)
  const [confirmRow, setConfirmRow] = React.useState<string | null>(null)
  const confirmFrom = React.useRef<{ target: Target; next: string | null } | null>(null)

  const openRowMenu = (rowId: string, from: Target | null) => {
    menuFrom.current = from
    setMenuRow(rowId)
    // Opened from a cell by Shift+F10 or the menu key: the first item takes the focus, as a key on
    // the "•••" gives it.
    if (from && typeof window !== "undefined") {
      let tries = 0
      const focusFirst = () => {
        const menus = document.querySelectorAll<HTMLElement>('[role="menu"]')
        const item = menus[menus.length - 1]?.querySelector<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])')
        if (item) item.focus()
        else if (++tries < 10) window.requestAnimationFrame(focusFirst)
      }
      window.requestAnimationFrame(focusFirst)
    }
  }

  // A menu item that moves the focus itself (Dupliquer to the copy, Supprimer to its confirm): the
  // menu does not hand it back to its trigger when it closes.
  const menuMovesFocus = React.useRef(false)
  // A new row (added or duplicated): the cursor goes to it once it renders (the effect below).
  const pendingNew = React.useRef<{ row: string; edit: boolean } | null>(null)
  const [, rerender] = React.useReducer((n: number) => n + 1, 0)

  const duplicate = async (row: AnyRow<TData>) => {
    menuMovesFocus.current = true
    const made = await onDuplicateRow?.(row.original)
    if (typeof made === "string") {
      pendingNew.current = { row: made, edit: false }
      rerender()
    }
  }

  const askDelete = (row: AnyRow<TData>, from: Target | null) => {
    const index = bodyRows.findIndex((item) => item.id === row.id)
    const next = bodyRows[index + 1]?.id ?? bodyRows[index - 1]?.id ?? null
    confirmFrom.current = { target: from ?? { row: row.id, col: columnsShown[0].id }, next }
    menuMovesFocus.current = true
    setConfirmRow(row.id)
  }

  // A new row (added or duplicated) takes the cursor once it renders; an added one edits.
  React.useEffect(() => {
    const wanted = pendingNew.current
    if (!wanted) return
    const row = byId.get(wanted.row)
    if (!row) return
    pendingNew.current = null
    const column = columnsShown.find((item) => editableAt(row, item)) ?? columnsShown[0]
    focusTarget({ row: row.id, col: column.id })
    if (wanted.edit) startEdit(row, column)
  })

  const addRow = async () => {
    const made = await onAddRow?.()
    if (typeof made === "string") {
      pendingNew.current = { row: made, edit: true }
      rerender()
    }
  }

  const readOnlySay = (row: AnyRow<TData> | undefined, column: AnyColumn<TData> | undefined) => {
    const reason = row ? lockedReason(row) : null
    const message = reason
      ? language === "fr"
        ? `${words.readOnly}\u00a0: ${reason}`
        : `${words.readOnly}: ${reason}`
      : column && metaOf(column).kind === "computed"
        ? words.computed
        : words.readOnly
    say(message)
    if (row && column) setNotice({ row: row.id, col: column.id, message })
  }

  // ---------------------------------------------------------------------------------------------
  // Copy and paste: the browser's own events, so the clipboard needs no permission.

  const pasteInto = (rowIndex: number, colIndex: number, text: string) => {
    const row = byId.get(rowKeys[rowIndex])
    const column = allColumns.find((item) => item.id === colKeys[colIndex])
    if (!row || !column) return
    if (!editableAt(row, column)) {
      readOnlySay(row, column)
      return
    }
    const meta = metaOf(column)
    const parsed = parseValue(meta, text, language, words, true)
    const message = parsed.ok ? checkValue(meta, parsed.value, row.original, words) : parsed.message
    if (message || !parsed.ok) {
      setProblem({ row: row.id, col: column.id, message: message ?? words.invalidValue })
      say(message ?? words.invalidValue)
      return
    }
    setProblem(null)
    commitCell(row, column, parsed.value)
  }

  const copySource = React.useRef<string | null>(null)
  React.useEffect(() => {
    const within = () => {
      const focused = document.activeElement
      if (!focused || !tableRef.current?.contains(focused)) return null
      if (focused.matches("input, textarea, select")) return null
      const cell = focused.closest<HTMLElement>("[data-grid-row]")
      if (!cell) return null
      return { row: Number(cell.dataset.gridRow), col: Number(cell.dataset.gridCol), cell }
    }
    const onCopy = (event: ClipboardEvent) => {
      const at = within()
      if (!at) return
      const text = at.cell.dataset.gridText ?? at.cell.innerText.trim()
      event.clipboardData?.setData("text/plain", text)
      event.preventDefault()
      copySource.current = text
      say(`${text}`)
    }
    const onPaste = (event: ClipboardEvent) => {
      const at = within()
      if (!at) return
      const text = event.clipboardData?.getData("text/plain") ?? ""
      event.preventDefault()
      pasteInto(at.row, at.col, text.replace(/\r?\n$/, "").split(/\r?\n/)[0].split("\t")[0])
    }
    document.addEventListener("copy", onCopy)
    document.addEventListener("paste", onPaste)
    return () => {
      document.removeEventListener("copy", onCopy)
      document.removeEventListener("paste", onPaste)
    }
  })

  // ---------------------------------------------------------------------------------------------
  // The keys

  const onKeyDownCapture = (event: React.KeyboardEvent<HTMLTableElement>) => {
    byKey.current = true
    // The read-only notice lasts until the next key; a key on a read-only cell draws it again.
    if (notice && !["Shift", "Control", "Alt", "Meta"].includes(event.key)) setNotice(null)
    const element = event.target as HTMLElement
    const cell = element.closest<HTMLElement>("[data-grid-row]")
    if (!cell || !tableRef.current?.contains(cell)) return
    // A key inside an open popup (a header's menu) is the popup's.
    if (element.closest('[role="menu"], [role="dialog"], [role="alertdialog"]')) return
    const at: GridCursor = { row: Number(cell.dataset.gridRow), col: Number(cell.dataset.gridCol) }
    const rowKey = rowKeys[at.row]
    const colKey = colKeys[at.col]
    const place: GridCellPlace = rowKey === HEADER ? "header" : rowKey === FOOTER ? "footer" : "body"
    const row = byId.get(rowKey)
    const column = allColumns.find((item) => item.id === colKey)
    const meta = column ? metaOf(column) : null
    const kind: GridCellKind = meta?.kind ?? "computed"
    const isEditor = element.hasAttribute("data-grid-editor")
    const mode = isEditor && editingRef.current ? "editing" : row && column && keyOf(row.id, column.id) in pending ? "pending" : "navigating"
    const readOnly = colKey === ACTIONS || !row || !column || !editableAt(row, column)
    const action = cellKey(event.nativeEvent, colKey === ACTIONS ? "computed" : kind, mode, { place, readOnly })
    if (!action) return

    const take = () => {
      event.preventDefault()
      event.stopPropagation()
    }

    switch (action.type) {
      case "move": {
        take()
        if (problem) setProblem(null)
        focusAt(move(at, action.key, bounds, pageRows()))
        return
      }
      case "commit": {
        take()
        const draft = (element as HTMLInputElement | HTMLSelectElement).value
        if (!commitEdit(false, draft)) return
        const next =
          action.then === "down"
            ? move(at, "ArrowDown", bounds)
            : action.then === "up"
              ? move(at, "ArrowUp", bounds)
              : nextEditable(at, action.then === "next" ? 1 : -1, bounds, (r, c) => {
                  const candidate = byId.get(rowKeys[r])
                  const col = allColumns.find((item) => item.id === colKeys[c])
                  return Boolean(candidate && col && editableAt(candidate, col))
                })
        // Enter on the last row, or Tab with no editable cell left: the cursor stays.
        const landing = next && rowKeys[next.row] !== HEADER && rowKeys[next.row] !== FOOTER ? next : at
        focusAt(landing)
        return
      }
      case "cancel": {
        take()
        cancelEdit(true)
        return
      }
      case "edit": {
        if (!row || !column) return
        take()
        startEdit(row, column, action.replace)
        return
      }
      case "toggle": {
        if (!row || !column) return
        // On the Checkbox, Space is its own click: one change, never two.
        if (element.matches("[data-slot=checkbox]") && event.key === " ") return
        take()
        commitCell(row, column, !valueOf(row, column))
        return
      }
      case "clear": {
        if (!row || !column || !meta) return
        take()
        const empty = kind === "toggle" ? false : null
        const message = checkValue(meta, empty, row.original, words)
        if (message) {
          setProblem({ row: row.id, col: column.id, message })
          say(message)
          return
        }
        setProblem(null)
        commitCell(row, column, empty)
        return
      }
      case "menu": {
        // Enter is the trigger's own click; F2 clicks it.
        if (event.key === "Enter") return
        take()
        targetIn(cell)?.click()
        return
      }
      case "rowMenu": {
        if (!row) return
        take()
        if (withActions) openRowMenu(row.id, { row: rowKey, col: colKey })
        return
      }
      case "copy":
      case "paste":
        // The document's copy and paste events do the work.
        return
      case "resize": {
        if (!column) return
        take()
        const width = setWidth(column, widthOf(column) + action.delta, true)
        say(words.width(metaOf(column).label, width))
        return
      }
      case "readOnly": {
        take()
        readOnlySay(row, column)
        return
      }
      case "leave":
        // Tab leaves the grid from its one stop, as from any one control.
        return
      case "ignore":
        take()
        return
    }
  }

  // A focus anywhere in the grid (a click, a Tab back in) moves the cursor there.
  const onFocusCapture = (event: React.FocusEvent<HTMLTableElement>) => {
    const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-grid-row]")
    if (!cell) return
    const row = rowKeys[Number(cell.dataset.gridRow)]
    const col = colKeys[Number(cell.dataset.gridCol)]
    if (row === undefined || col === undefined) return
    if (current.row !== row || current.col !== col) {
      setActive({ row, col })
      if (problem && (problem.row !== row || problem.col !== col)) setProblem(null)
    }
    if (notice && (notice.row !== row || notice.col !== col)) setNotice(null)
  }

  // A press on the cell that already had the cursor edits it, as a second click does in a sheet.
  const pressedActive = React.useRef(false)
  const cellPointer = (row: AnyRow<TData>, column: AnyColumn<TData>) => ({
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      pressedActive.current = document.activeElement === event.currentTarget && current.row === row.id && current.col === column.id
    },
    onClick: (event: React.MouseEvent<HTMLElement>) => {
      if (event.target !== event.currentTarget && !(event.target as HTMLElement).closest("[data-grid-value]")) return
      if (!pressedActive.current) return
      pressedActive.current = false
      if (editableAt(row, column)) startEdit(row, column)
      else readOnlySay(row, column)
    },
    onDoubleClick: (event: React.MouseEvent<HTMLElement>) => {
      if ((event.target as HTMLElement).closest("button, select, input")) return
      if (editableAt(row, column)) startEdit(row, column)
    },
  })

  // ---------------------------------------------------------------------------------------------
  // Rendering

  const totalWidth = columnsShown.reduce((total, column) => total + widthOf(column), 0) + (withActions ? ACTIONS_WIDTH : 0)
  const stickyOffsets = new Map<string, number>()
  {
    let offset = 0
    for (const column of columnsShown) {
      if (column === firstColumn || metaOf(column).sticky === "start") {
        stickyOffsets.set(column.id, offset)
        offset += widthOf(column)
      }
    }
  }
  const lastSticky = [...stickyOffsets.keys()].pop()
  const stickyStart = [...stickyOffsets.keys()].reduce((total, key) => total + widthOf(allColumns.find((column) => column.id === key)!), 0)

  const tab = (rowKey: string, colKey: string) => (current.row === rowKey && current.col === colKey ? 0 : -1)
  const hintId = `${uid}-hint`
  const totalRows = 1 + bodyRows.length + (groups?.length ?? 0) + (hasFooter ? 1 : 0)
  let rowIndex = 1

  const sortOf = (column: AnyColumn<TData>) => {
    const found = sorting.find((item) => item.id === column.id)
    return found ? (found.desc ? "descending" : "ascending") : undefined
  }

  const headerCell = (column: AnyColumn<TData>, colIndex: number) => {
    const meta = metaOf(column)
    const sort = sortOf(column)
    const SortIcon = sort === "descending" ? ArrowDown : ArrowUp
    const hideable = column !== firstColumn && meta.hideable !== false
    const offset = stickyOffsets.get(column.id)
    return (
      <th
        key={column.id}
        role="columnheader"
        scope="col"
        data-grid-row={0}
        data-grid-col={colIndex}
        aria-sort={sort}
        className={cn(
          headCell,
          "sticky top-0 z-[var(--z-sticky,10)] bg-[var(--table-surface,var(--card-fill,var(--card)))]",
          // Table's [&>thead>tr>th]:z-[…] rule outranks a plain class, so the sticky corner says it
          // with !: it paints over the headers that scroll under it (fix list item 5).
          offset !== undefined && "z-[calc(var(--z-sticky,10)+1)]! after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:w-[var(--border-width,1px)] after:content-['']",
          offset !== undefined && column.id === lastSticky && "[[data-scrolled]_&]:after:bg-[var(--border)]",
          isFigure(meta) && meta.align !== "start" && "text-right",
        )}
        style={offset !== undefined ? { insetInlineStart: `${offset}px` } : undefined}
      >
        <Menu>
          <MenuTrigger
            render={
              <Button
                variant="ghost"
                size="compact"
                data-grid-target=""
                tabIndex={tab(HEADER, column.id)}
                aria-label={words.columnMenu(meta.label)}
                className={cn(
                  "group/head w-full max-w-full justify-start gap-1 px-2 text-[length:inherit] leading-[inherit] font-medium text-[var(--muted-foreground)] data-[sorted]:text-[var(--foreground)] focus-visible:outline-offset-[calc(var(--focus-ring-width,2px)*-1)]",
                  isFigure(meta) && meta.align !== "start" && "flex-row-reverse",
                )}
                data-sorted={sort ? "" : undefined}
              />
            }
          >
            <span className="min-w-0 truncate">{meta.label}</span>
            {sort ? <SortIcon className="size-4 shrink-0" aria-hidden="true" /> : null}
            {/* The menu's chevron rests hidden on a mouse (v5.2.0 P-08): it shows on the header's hover or
                focus and while its menu is open, and only fades, so the label never moves. */}
            <ChevronDown
              className="size-3.5 shrink-0 opacity-60 [@media(hover:hover)]:opacity-0 group-hover/head:opacity-60 group-focus-visible/head:opacity-60 group-data-[popup-open]/head:opacity-60 transition-opacity duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-standard)]"
              aria-hidden="true"
            />
          </MenuTrigger>
          <MenuContent aria-label={words.columnMenu(meta.label)}>
            <MenuItem icon={<ArrowUp />} onClick={() => setSorting([{ id: column.id, desc: false }])}>
              {words.sortAscending}
            </MenuItem>
            <MenuItem icon={<ArrowDown />} onClick={() => setSorting([{ id: column.id, desc: true }])}>
              {words.sortDescending}
            </MenuItem>
            {sort ? <MenuItem onClick={() => setSorting([])}>{words.clearSort}</MenuItem> : null}
            {meta.groupable || hideable ? <MenuSeparator /> : null}
            {meta.groupable ? (
              grouping === column.id ? (
                <MenuItem onClick={() => setGrouping(null)}>{words.ungroup}</MenuItem>
              ) : (
                <MenuItem onClick={() => setGrouping(column.id)}>{words.groupBy}</MenuItem>
              )
            ) : null}
            {hideable ? (
              <MenuItem
                onClick={() => {
                  setVisibility({ ...visibility, [column.id]: false })
                  // The cursor moves to the column before it.
                  focusTarget({ row: HEADER, col: columnsShown[Math.max(0, colIndex - 1)].id })
                }}
              >
                {words.hide}
              </MenuItem>
            ) : null}
          </MenuContent>
        </Menu>
        <span
          aria-hidden="true"
          data-slot="edit-grid-resize"
          className="absolute inset-y-1 right-0 z-[2] w-2 cursor-col-resize touch-none rounded-full hover:bg-[var(--border)] active:bg-[var(--interactive-focus)]"
          onPointerDown={(event) => {
            if (event.button !== 0) return
            event.preventDefault()
            const handle = event.currentTarget
            const startX = event.clientX
            const start = widthOf(column)
            handle.setPointerCapture?.(event.pointerId)
            let last = start
            const onMove = (moved: PointerEvent) => {
              last = setWidth(column, start + moved.clientX - startX, false)
            }
            const onUp = () => {
              handle.removeEventListener("pointermove", onMove)
              handle.removeEventListener("pointerup", onUp)
              handle.removeEventListener("pointercancel", onUp)
              setWidth(column, last, true)
              say(words.width(meta.label, last))
            }
            handle.addEventListener("pointermove", onMove)
            handle.addEventListener("pointerup", onUp)
            handle.addEventListener("pointercancel", onUp)
          }}
        />
      </th>
    )
  }

  const editorFor = (row: AnyRow<TData>, meta: EditGridColumnMeta, state: Editing, messageId: string) => {
    const shared = {
      "data-grid-editor": "",
      "data-grid-target": "",
      "aria-label": `${meta.label}, ${labelOf(row)}`,
      "aria-invalid": state.error ? true : undefined,
      "aria-describedby": state.error ? messageId : undefined,
    }
    if (meta.kind === "choice") {
      return (
        <NativeSelect
          {...shared}
          autoFocus
          ref={(node) => {
            if (!node || node.dataset.opened) return
            node.dataset.opened = "1"
            node.focus()
            try {
              ;(node as HTMLSelectElement & { showPicker?: () => void }).showPicker?.()
            } catch {
              // showPicker needs a user gesture in some browsers: the select stays focused.
            }
          }}
          className="absolute inset-0 [&>select]:h-full [&>select]:min-h-0 [&>select]:rounded-none [&>select]:border-0 [&>select]:pl-[var(--cell-padding-x,1rem)]"
          value={state.draft}
          onChange={(event) => {
            const value = event.currentTarget.value
            setEditing({ ...state, draft: value })
            // A pick commits at once.
            commitEdit(true, value)
          }}
          onBlur={() => {
            if (editingRef.current?.row === state.row && editingRef.current?.col === state.col) cancelEdit(false)
          }}
        >
          {isEmptyValue(state.draft) ? <option value="" /> : null}
          {meta.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </NativeSelect>
      )
    }
    return (
      <Input
        {...shared}
        ref={(node) => {
          if (!node || node.dataset.opened) return
          node.dataset.opened = "1"
          node.focus()
          const end = node.value.length
          node.setSelectionRange(end, end)
        }}
        inputMode={meta.kind === "number" || meta.kind === "money" ? "decimal" : undefined}
        value={state.draft}
        onChange={(event) => setEditing({ ...state, draft: event.currentTarget.value, error: null })}
        onBlur={(event) => {
          // Blur commits; a refused draft stays, marked, until the person returns.
          if (editingRef.current?.row === state.row && editingRef.current?.col === state.col) commitEdit(false, event.currentTarget.value)
        }}
        className={cn(
          "absolute inset-0 h-full min-h-0 rounded-none border-0 bg-[var(--background)] px-[var(--cell-padding-x,1rem)] py-0 outline outline-[length:var(--focus-ring-width,2px)] outline-offset-[calc(var(--focus-ring-width,2px)*-1)] outline-[color:var(--interactive-focus)] aria-[invalid=true]:outline-[color:var(--tone-danger-foreground)] md:text-[length:var(--text-sm,0.875rem)] md:leading-[var(--text-sm-leading,1.25rem)]",
          isFigure(meta) && meta.align !== "start" && figureCell,
        )}
      />
    )
  }

  const bodyCell = (row: AnyRow<TData>, column: AnyColumn<TData>, rowAt: number, colIndex: number) => {
    const meta = metaOf(column)
    const first = column === firstColumn
    const value = valueOf(row, column)
    const shown = showValue(meta, value, language, words)
    const key = keyOf(row.id, column.id)
    const isPending = key in pending
    const state = editing && editing.row === row.id && editing.col === column.id ? editing : null
    const place = problem && problem.row === row.id && problem.col === column.id ? problem.message : null
    // A required cell left empty (a line added, then Escape) is drawn invalid, as Delete there refuses:
    // its words show while it is the active cell.
    const missing = !state && Boolean(meta.required) && isEmptyValue(value)
    const isActive = current.row === row.id && current.col === column.id
    const message = state?.error ?? place ?? (missing && isActive ? words.required : null)
    const noted = !message && notice && notice.row === row.id && notice.col === column.id ? notice.message : null
    const messageId = `${uid}-${rowAt}-${colIndex}-message`
    const editable = editableAt(row, column)
    const reason = first ? lockedReason(row) : null
    const lockId = `${uid}-${rowAt}-lock`
    const offset = stickyOffsets.get(column.id)
    const Cell = first ? "th" : "td"
    const toggle = meta.kind === "toggle" && !state
    const ownTarget = !toggle && !state
    const describedBy = [message && !state ? messageId : null, reason ? lockId : null].filter(Boolean).join(" ") || undefined
    return (
      <Cell
        key={column.id}
        role={first ? "rowheader" : "gridcell"}
        scope={first ? "row" : undefined}
        data-grid-row={rowAt}
        data-grid-col={colIndex}
        data-grid-text={toggle ? (value ? "1" : "0") : shown}
        data-kind={meta.kind}
        data-editing={state ? "" : undefined}
        tabIndex={ownTarget ? tab(row.id, column.id) : undefined}
        aria-readonly={!editable || undefined}
        aria-busy={isPending || undefined}
        aria-invalid={(message || missing) && !state ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          cellBase,
          first ? "text-left font-medium text-[var(--foreground)]" : "text-[var(--foreground)]",
          offset !== undefined && stickyCell,
          offset !== undefined && column.id !== lastSticky && "after:hidden",
          isFigure(meta) && meta.align !== "start" && figureCell,
          // A computed total is a figure to read, the one a person opens the grid for (v5.2.0 P-15): in
          // the text colour at 500. No hover box and no caret already say it is not edited.
          meta.kind === "computed" && "font-medium",
          toggle && "py-0",
          // The cell that holds a message rises over its neighbours, so the message under it shows over
          // the next row's cells, the sticky first column's included.
          (message || noted) && "z-[3]",
        )}
        style={offset !== undefined ? { insetInlineStart: `${offset}px` } : undefined}
        {...(toggle || state ? {} : cellPointer(row, column))}
      >
        {state ? (
          editorFor(row, meta, state, messageId)
        ) : toggle ? (
          <span className={cn("-ml-3 flex items-center", meta.align === "end" && "justify-end")}>
            <Checkbox
              data-grid-target=""
              tabIndex={tab(row.id, column.id)}
              aria-label={`${meta.label}, ${labelOf(row)}`}
              checked={Boolean(value)}
              readOnly={!editable}
              aria-readonly={!editable || undefined}
              onCheckedChange={(next) => {
                if (!editable) return
                commitCell(row, column, next)
              }}
            />
            {isPending ? <Spinner size="sm" className="ml-2 text-[var(--muted-foreground)]" /> : null}
          </span>
        ) : (
          <span className={cn("flex min-w-0 items-center gap-1.5", isFigure(meta) && meta.align !== "start" && "justify-end")}>
            <span data-grid-value="" className="min-w-0 truncate">
              {shown}
            </span>
            {isPending ? <Spinner size="sm" className="shrink-0 text-[var(--muted-foreground)]" label={words.saving} /> : null}
            {/* The lock never moves the words (v5.2.0 P-15): at the cell's end after text, at its start
                before a figure, so a locked row's words and figures keep every row's edges. */}
            {reason ? (
              <IconButton
                variant="ghost"
                tabIndex={-1}
                icon={<Lock className="size-3.5" aria-hidden="true" />}
                label={reason}
                className={cn(
                  "shrink-0 text-[var(--muted-foreground)] md:pointer-fine:size-6 md:pointer-fine:min-h-6 md:pointer-fine:min-w-6",
                  isFigure(meta) && meta.align !== "start" ? "order-first mr-auto -ml-2" : "ml-auto -mr-2",
                )}
                // A Tooltip never opens on touch: a press shows the reason under the cell too.
                onClick={() => readOnlySay(row, column)}
              />
            ) : null}
          </span>
        )}
        {reason ? (
          <span id={lockId} className="sr-only">
            {reason}
          </span>
        ) : null}
        {message ? (
          <span id={messageId} data-slot="edit-grid-message" className={messageClass}>
            {message}
          </span>
        ) : noted ? (
          // The live region says it; this is the same words for the eye.
          <span aria-hidden="true" data-slot="edit-grid-notice" className={cn(messageClass, "text-[var(--muted-foreground)]")}>
            {noted}
          </span>
        ) : null}
      </Cell>
    )
  }

  const actionsCell = (row: AnyRow<TData>, rowAt: number) => {
    const label = labelOf(row)
    const open = menuRow === row.id
    return (
      <td key={ACTIONS} role="gridcell" data-grid-row={rowAt} data-grid-col={colKeys.length - 1} className={cn(cellBase, "px-1 text-right")}>
        <Menu
          open={open}
          onOpenChange={(next) => {
            if (!next) setMenuRow(null)
            else openRowMenu(row.id, null)
          }}
        >
          <MenuTrigger
            render={<Button variant="ghost" size="icon" data-grid-target="" tabIndex={tab(row.id, ACTIONS)} aria-label={words.rowMenu(label)} className={moreClass} />}
          >
            <Ellipsis className="size-4" aria-hidden="true" />
          </MenuTrigger>
          <MenuContent
            aria-label={words.rowMenu(label)}
            finalFocus={() => {
              const from = menuFrom.current
              menuFrom.current = null
              if (menuMovesFocus.current) {
                menuMovesFocus.current = false
                return false
              }
              if (!from) return true
              return targetIn(cellAt(rowKeys.indexOf(from.row), colKeys.indexOf(from.col))) ?? true
            }}
          >
            {open ? (
              <>
                {onDuplicateRow ? (
                  <MenuItem icon={<Copy />} onClick={() => void duplicate(row)}>
                    {words.duplicate}
                  </MenuItem>
                ) : null}
                {rowMenu?.(row.original)}
                {onDeleteRow ? (
                  <>
                    {onDuplicateRow || rowMenu ? <MenuSeparator /> : null}
                    <MenuItem variant="destructive" icon={<Trash2 />} disabled={Boolean(lockedReason(row))} onClick={() => askDelete(row, menuFrom.current)}>
                      {words.deleteRow}
                    </MenuItem>
                  </>
                ) : null}
              </>
            ) : null}
          </MenuContent>
        </Menu>
      </td>
    )
  }

  // A money column at 3 decimals sums in thousandths; every other figure in cents (Δ-266).
  const sumOf = (rows: AnyRow<TData>[], column: AnyColumn<TData>) => sum(rows.map((row) => valueOf(row, column) as number), metaOf(column).decimals ?? 2)
  const sumText = (rows: AnyRow<TData>[], column: AnyColumn<TData>) => {
    const meta = metaOf(column)
    return showValue({ ...meta, kind: meta.kind === "computed" ? "computed" : meta.kind }, sumOf(rows, column), language, words)
  }

  const bodyRow = (row: AnyRow<TData>) => {
    const rowAt = rowKeys.indexOf(row.id)
    const index = ++rowIndex
    return (
      <TableRow key={row.id} aria-rowindex={index} data-row-id={row.id} data-locked={lockedReason(row) ? "" : undefined}>
        {columnsShown.map((column, colIndex) => bodyCell(row, column, rowAt, colIndex))}
        {withActions ? actionsCell(row, rowAt) : null}
      </TableRow>
    )
  }

  const footerRowAt = rowKeys.length - 1
  const grid = (
    <div className="grid gap-2">
      <Table
        ref={tableRef}
        role="grid"
        aria-label={ariaLabel}
        aria-rowcount={totalRows}
        aria-colcount={colKeys.length}
        aria-describedby={hintId}
        data-edit-grid=""
        stickyHeader
        stickyColumns
        className="table-fixed"
        // The grid fills its pane (v5.2.0 P-15): the widths are minimums, and the last column takes the
        // rest, so the grid ends at the pane's inset; narrower, it scrolls at the widths' sum.
        style={{ width: "100%", minWidth: `${totalWidth}px` }}
        regionProps={{
          ref: regionRef,
          // The grid is the one Tab stop: its cells move the scroll. -1 keeps Firefox, which puts any
          // scroll container in the Tab order, from adding the region as a second stop.
          role: undefined,
          tabIndex: -1,
          "aria-label": undefined,
          style: { scrollPaddingInlineStart: `${stickyStart}px` },
          onScroll: (event) => {
            const region = event.currentTarget
            if (region.scrollLeft > 0) region.setAttribute("data-scrolled", "")
            else region.removeAttribute("data-scrolled")
          },
        }}
        onKeyDownCapture={onKeyDownCapture}
        onPointerDownCapture={() => {
          byKey.current = false
        }}
        onFocusCapture={onFocusCapture}
      >
        <colgroup>
          {columnsShown.map((column, index) => (
            <col key={column.id} style={index === columnsShown.length - 1 ? undefined : { width: `${widthOf(column)}px` }} />
          ))}
          {withActions ? <col style={{ width: `${ACTIONS_WIDTH}px` }} /> : null}
        </colgroup>
        <TableHeader>
          <TableRow aria-rowindex={1}>
            {columnsShown.map((column, colIndex) => headerCell(column, colIndex))}
            {withActions ? (
              <th role="columnheader" scope="col" data-grid-row={0} data-grid-col={colKeys.length - 1} tabIndex={tab(HEADER, ACTIONS)} className={cn(headCell, cellBase, "sticky top-0 z-[var(--z-sticky,10)] bg-[var(--table-surface,var(--card-fill,var(--card)))]")}>
                <span className="sr-only">{words.actions}</span>
              </th>
            ) : null}
          </TableRow>
        </TableHeader>
        {groups ? (
          groups.map((group) => {
            const meta = metaOf(groupColumn!)
            const heading = showValue(meta, group.key || null, language, words) || words.noValue
            const sums = summed.map((column) => `${metaOf(column).label} ${sumText(group.rows, column)}`).join(", ")
            const index = ++rowIndex
            return (
              <TableBody key={group.key}>
                <TableRow data-row="group" aria-rowindex={index}>
                  <th scope="rowgroup" colSpan={colKeys.length} className="px-[var(--cell-padding-x,1rem)] text-left">
                    <span className="sticky left-[var(--cell-padding-x,1rem)]">
                      {heading} · {words.rows(group.rows.length)}
                      {sums ? ` · ${sums}` : ""}
                    </span>
                  </th>
                </TableRow>
                {group.rows.map((row) => bodyRow(row))}
              </TableBody>
            )
          })
        ) : (
          <TableBody>{bodyRows.map((row) => bodyRow(row))}</TableBody>
        )}
        {hasFooter ? (
          <TableFooter className="bg-[var(--table-surface,var(--card))] border-t-0 [&>tr>*]:shadow-[inset_0_var(--border-width,1px)_0_var(--header-divider,var(--border))]">
            <TableRow aria-rowindex={totalRows}>
              {columnsShown.map((column, colIndex) => {
                const meta = metaOf(column)
                const first = column === firstColumn
                const offset = stickyOffsets.get(column.id)
                const text = first ? words.total : meta.sum ? sumText(bodyRows, column) : ""
                const Cell = first ? "th" : "td"
                return (
                  <Cell
                    key={column.id}
                    role={first ? "rowheader" : "gridcell"}
                    scope={first ? "row" : undefined}
                    data-grid-row={footerRowAt}
                    data-grid-col={colIndex}
                    data-grid-text={text}
                    data-sum={meta.sum ? column.id : undefined}
                    tabIndex={tab(FOOTER, column.id)}
                    aria-readonly
                    className={cn(cellBase, "text-left font-semibold text-[var(--foreground)]", offset !== undefined && stickyCell, offset !== undefined && column.id !== lastSticky && "after:hidden", isFigure(meta) && meta.align !== "start" && figureCell)}
                    style={offset !== undefined ? { insetInlineStart: `${offset}px` } : undefined}
                  >
                    {text}
                  </Cell>
                )
              })}
              {withActions ? <td role="gridcell" data-grid-row={footerRowAt} data-grid-col={colKeys.length - 1} tabIndex={tab(FOOTER, ACTIONS)} aria-readonly className={cellBase} /> : null}
            </TableRow>
          </TableFooter>
        ) : null}
      </Table>
      <span id={hintId} className="sr-only">
        {words.hint}
      </span>
    </div>
  )

  // ---------------------------------------------------------------------------------------------
  // Under 768px: the rows as a list, each opening its properties in a full Drawer

  const [phonePage, setPhonePage] = React.useState(1)
  const [opened, setOpened] = React.useState<string | null>(null)
  const [highlight, setHighlight] = React.useState<string | null>(null)
  const phonePageCount = Math.max(1, Math.ceil(bodyRows.length / phonePageSize))
  const page = Math.min(phonePage, phonePageCount)
  const phoneRows = bodyRows.slice((page - 1) * phonePageSize, page * phonePageSize)
  const metaColumn = summed[summed.length - 1]
  const openedRow = opened ? byId.get(opened) : undefined

  const phoneSave = (row: AnyRow<TData>, column: AnyColumn<TData>, value: unknown, toastRefusal: boolean) => {
    const previous = row.getValue(column.id)
    if (sameValue(value, previous)) return Promise.resolve()
    return save({ row: row.id, col: column.id }, value, previous, { undoable: true, toastRefusal, from: rootRef.current })
  }

  const phoneProperty = (row: AnyRow<TData>, column: AnyColumn<TData>) => {
    const meta = metaOf(column)
    const value = valueOf(row, column)
    const shown = showValue(meta, value, language, words)
    const reason = lockedReason(row)
    if (reason || meta.kind === "computed" || !editableAt(row, column)) {
      return (
        <Property key={column.id} label={meta.label} readOnly={reason ?? (meta.kind === "computed" ? words.computed : words.readOnly)} lang={language}>
          {meta.kind === "toggle" ? (value ? words.yes : words.no) : shown}
        </Property>
      )
    }
    if (meta.kind === "choice") {
      return (
        <Property key={column.id} label={meta.label} lang={language}>
          <PropertyChoice value={value} options={meta.options ?? []} onPick={(next) => void phoneSave(row, column, next === "" ? null : next, true).catch(() => undefined)} />
        </Property>
      )
    }
    if (meta.kind === "toggle") {
      return (
        <Property key={column.id} label={meta.label} lang={language}>
          <PropertyToggle checked={Boolean(value)} onToggle={(next) => void phoneSave(row, column, next, true).catch(() => undefined)} />
        </Property>
      )
    }
    return (
      <Property key={column.id} label={meta.label} lang={language}>
        <EditableText
          value={shown}
          // The field starts with the exact figure while the drawer shows the rounded one, as the
          // desk's field does (Δ-258, Δ-286).
          editValue={isFigure(meta) ? draftOf(meta, value, language) : undefined}
          required={meta.required}
          lang={language}
          inputMode={meta.kind === "number" || meta.kind === "money" ? "decimal" : undefined}
          // A figure the grid cannot read, or its column refuses, keeps the field open with its
          // message, as the desk's editor does; the typing stays.
          validate={(next) => {
            const parsed = parseValue(meta, next, language, words)
            if (!parsed.ok) return parsed.message
            return checkValue(meta, parsed.value, row.original, words)
          }}
          onCommit={(next) => {
            const parsed = parseValue(meta, next, language, words)
            if (!parsed.ok) return Promise.reject(new Error(parsed.message))
            // EditableText says its own refusal; the grid's save offers Annuler and Rétablir.
            return phoneSave(row, column, parsed.value, false)
          }}
        />
      </Property>
    )
  }

  const phone = (
    <div className="grid gap-3" data-slot="edit-grid-list">
      <ListRows aria-label={ariaLabel} keys="list" highlight={highlight} onHighlightChange={setHighlight} lang={language}>
        {phoneRows.map((row) => {
          const label = labelOf(row)
          const reason = lockedReason(row)
          return (
            <ListRow
              key={row.id}
              value={row.id}
              title={label}
              titleText={label}
              onOpen={() => setOpened(row.id)}
              // The lock is trailing meta, after the summed figure (v5.2.0 P-15), so a locked row's title
              // starts where every row's does; its reason is in the title's description.
              meta={
                metaColumn || reason ? (
                  <>
                    {metaColumn ? <ListRowMeta className={figureCell}>{showValue(metaOf(metaColumn), valueOf(row, metaColumn), language, words)}</ListRowMeta> : null}
                    {reason ? (
                      <ListRowMeta>
                        <Lock className="size-4 text-[var(--muted-foreground)]" aria-hidden="true" />
                      </ListRowMeta>
                    ) : null}
                    {reason ? <ListRowMeta className="sr-only">{reason}</ListRowMeta> : null}
                  </>
                ) : undefined
              }
              // The "•••" is a 32px box on the title's line, its 44px target a ::before 6px out all round,
              // so the line is 32 high, not 44, and a stacked row is 70, not 82 (v5.2.0 P-10).
              actions={
                withActions ? (
                  <Menu>
                    <MenuTrigger
                      render={<Button variant="ghost" size="icon" aria-label={words.rowMenu(label)} className="size-8 min-h-0 min-w-0 before:absolute before:-inset-1.5 before:content-['']" />}
                    >
                      <Ellipsis className="size-4" aria-hidden="true" />
                    </MenuTrigger>
                    <MenuContent aria-label={words.rowMenu(label)}>
                      {onDuplicateRow ? (
                        <MenuItem icon={<Copy />} onClick={() => void duplicate(row)}>
                          {words.duplicate}
                        </MenuItem>
                      ) : null}
                      {rowMenu?.(row.original)}
                      {onDeleteRow ? (
                        <>
                          {onDuplicateRow || rowMenu ? <MenuSeparator /> : null}
                          <MenuItem variant="destructive" icon={<Trash2 />} disabled={Boolean(reason)} onClick={() => askDelete(row, null)}>
                            {words.deleteRow}
                          </MenuItem>
                        </>
                      ) : null}
                    </MenuContent>
                  </Menu>
                ) : undefined
              }
            />
          )
        })}
      </ListRows>
      {phonePageCount > 1 ? <Pagination page={page} pageCount={phonePageCount} onPageChange={setPhonePage} lang={language} /> : null}
      {hasFooter ? (
        <section aria-label={words.totals} data-slot="edit-grid-totals" className="grid gap-1 px-[var(--content-gutter-mobile,1rem)]">
          <dl className="m-0 grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)]">
            {summed.map((column) => (
              <React.Fragment key={column.id}>
                <dt className="m-0 text-[var(--muted-foreground)]">{metaOf(column).label}</dt>
                <dd className={cn("m-0 font-semibold text-[var(--foreground)]", figureCell)}>{sumText(bodyRows, column)}</dd>
              </React.Fragment>
            ))}
          </dl>
        </section>
      ) : null}
      <Drawer open={Boolean(openedRow)} onOpenChange={(open) => !open && setOpened(null)}>
        {openedRow ? (
          <DrawerContent size="full" aria-label={labelOf(openedRow)}>
            {/* Close sits in the header, as the peek's does, so the drawer's foot stays free for the
                toasts its slot shows there. */}
            <DrawerHeader className="flex-row items-center justify-between gap-2">
              <DrawerTitle className="min-w-0">{labelOf(openedRow)}</DrawerTitle>
              <DrawerClose render={<Button variant="ghost" />}>{language === "fr" ? "Fermer" : "Close"}</DrawerClose>
            </DrawerHeader>
            <PropertyList lang={language}>{allColumns.filter((column) => columnsShown.includes(column)).map((column) => phoneProperty(openedRow, column))}</PropertyList>
          </DrawerContent>
        ) : null}
      </Drawer>
    </div>
  )

  const confirming = confirmRow ? byId.get(confirmRow) : undefined
  return (
    <div ref={setRoot} data-grid-id={id} data-slot="edit-grid" className={cn("grid min-w-0 gap-2", className)}>
      <ResponsiveCollection mount="one" desktop={grid} mobile={phone} />
      {onAddRow ? (
        <div>
          <Button variant="ghost" onClick={() => void addRow()} className="gap-1.5">
            <Plus className="size-4" aria-hidden="true" />
            {words.addRow}
          </Button>
        </div>
      ) : null}
      <span role="status" aria-live="polite" className="sr-only">
        {said}
      </span>
      {onDeleteRow ? (
        <ConfirmDialog
          open={Boolean(confirmRow)}
          onOpenChange={(open) => !open && setConfirmRow(null)}
          title={words.deleteTitle(confirming ? labelOf(confirming) : "")}
          description={words.deleteDescription}
          confirmLabel={words.deleteRow}
          onConfirm={async () => {
            if (confirming) await onDeleteRow(confirming.original)
          }}
          finalFocus={() => {
            const from = confirmFrom.current
            confirmFrom.current = null
            if (!from) return null
            const stillThere = findRow(from.target.row) !== undefined
            const rowKey = stillThere ? from.target.row : from.next
            if (!rowKey) return rootRef.current?.querySelector<HTMLElement>("[data-grid-target], [data-grid-row][tabindex]") ?? null
            const row = rowKeys.indexOf(rowKey)
            const col = Math.max(0, colKeys.indexOf(from.target.col))
            if (row < 0) return null
            if (!stillThere) setActive({ row: rowKey, col: colKeys[col] })
            return targetIn(cellAt(row, col))
          }}
        />
      ) : null}
    </div>
  )
}

/**
 * A table whose cells a person edits from the keyboard. Generic over the row type: the columns are
 * TanStack column defs with EditGridColumnMeta (editGridColumns<Row>()).
 */
const EditGrid = React.forwardRef(EditGridInner) as <TData extends RowData>(props: EditGridProps<TData> & { ref?: React.Ref<HTMLDivElement> }) => React.ReactElement

export { EditGrid }
export type { SortingState, VisibilityState as EditGridVisibility }
