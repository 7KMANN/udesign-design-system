"use client"

import * as React from "react"
import {
  columnVisibilityFeature,
  createColumnHelper,
  FlexRender,
  createSortedRowModel,
  metaHelper,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type ColumnDef,
  type Row,
  type RowData,
  type SortFn,
  type TableFeatures,
  type SortingState,
  type ColumnVisibilityState as VisibilityState,
} from "@tanstack/react-table"
import { defaultRangeExtractor, useVirtualizer, type Range } from "@tanstack/react-virtual"
import { ChevronDown, Ellipsis } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { ContextMenu, ContextMenuContent, ContextMenuTrigger, type ContextMenuContentProps } from "@/components/ui/context-menu"
import { EmptyState } from "@/components/ui/empty-state"
import { ListRow, ListRowGroup, ListRows, type ListRowProps } from "@/components/ui/list-row"
import { Menu, MenuContent, MenuTrigger } from "@/components/ui/menu"
import { Pagination } from "@/components/ui/pagination"
import { ResponsiveCollection } from "@/components/ui/responsive-collection"
import { clearPage, pageState, selectPage, selectRange, toggle as toggleTick } from "@/components/ui/selection-core"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { UseSelectionResult } from "@/components/ui/use-selection"

// DataTable (wave 3, roadmap spec 3, D-89 proposed): the table of records on TanStack Table 9, its
// rows virtual past virtualizeAt on TanStack Virtual 3. It draws with the registry Table, so the
// lines, the header, the hover and the selected fill are Table's (D-70: tables keep a light line).
// - Columns are TanStack column defs (dataTableColumns<T>() gives the typed helper) with meta: label,
//   numeric, sticky: "start" (stays at the start as the rest scrolls sideways), hideable, width and
//   minWidth in pixels, aggregate "sum" or "count" (the group row's figures).
// - One column sorts at a time, from its header's ghost button; a numeric column starts highest
//   first. columnVisibility hides columns (display options write it); the grouped column hides.
// - grouping: one column. Each group is its own body, its heading a body row at --row-height (Δ-60)
//   with the fold button, the count and the aggregates, sticky under the header. The groups keep
//   meta.groupOrder, so a sort never moves a group.
// - selection (useSelection) draws the check column, 32 on a mouse and 44 on touch: TanStack's row
//   selection is not used, so a list and a table share one model, "select all" included. Shift+click
//   or Shift+Space ranges in the order shown; Escape clears the ticks when no popup is open.
// - A row has no press (rule 2). It opens from its title cell (rowTitle): a link with rowHref, a
//   button with onOpen. Cells hold figures people select and copy (planner's reading of Q2).
// - currentRow names the row a Peek shows, as ListRow's current (Δ-268): its title aria-current, its
//   <tr> data-current with the hover tone kept (a selected row keeps its fill) and, in forced colours,
//   a Highlight frame inside the row (Δ-218); the phone list's ListRow gets current.
// - rowActions(row) fills the row's trailing "•••" Menu and its ContextMenu (right click, Shift+F10,
//   the menu key, a long press). The "•••" shows on hover, focus, while open and on touch.
// - loading draws skeleton rows; empty draws an EmptyState by cause in a full-width cell.
// - page, pageCount and onPageChange add Pagination under the table; onLoadMore a "Show 100 more".
// - Past virtualizeAt rows (1,000), on a fine pointer from 768px, only the rows in view render,
//   between two spacer rows, with aria-rowcount and aria-rowindex (DESIGN.md "Data tables" lists
//   the limits). On a coarse pointer the table pages 100 at a time instead.
// - mobile renders each row as a ListRow under 768px, 25 a page with the phone Pagination, in the
//   desk's order (the groups' order, then the sort); mobilePage and onMobilePageChange keep its page
//   in the page's address. Only the layout that fits mounts (ResponsiveCollection mount="one").
//   Grouped, the rows sit under ListRowGroup headings that fold as the desk's do, and mobile hears the
//   grouping column, so a row does not repeat its group's name (v5.2.0 P-20).

export interface DataTableColumnMeta {
  /** The column's name where its header is not text: display options, the aggregate's hidden word. */
  label?: string
  numeric?: boolean
  /** Stays at the start while the rest scrolls sideways. Give it a width. */
  sticky?: "start"
  /** Display options may hide it. */
  hideable?: boolean
  /** Pixels. Required for a sticky column, and in virtual mode (table-layout: fixed) where set. */
  width?: number
  minWidth?: number
  /** The group row shows this column's sum, or its count of filled cells. */
  aggregate?: "sum" | "count"
  /** Writes an aggregate: money, a count. */
  formatAggregate?: (value: number) => React.ReactNode
  /** The group heading for one of this column's values, when the rows are grouped by it. */
  groupLabel?: (value: unknown) => React.ReactNode
  /** The groups' order, when the rows are grouped by it; values not listed follow in the order met. */
  groupOrder?: readonly unknown[]
  /** Classes for this column's cells. */
  cellClassName?: string
}

// One comparator for every column: numbers by value, the rest as text with numbers in it read as
// numbers (UD-2041 before UD-2100) and accents ignored. Ascending only; the table reverses it. One
// shared collator: localeCompare with options builds one per call, which costs a second on 10,000 rows.
let collator: Intl.Collator | null = null
const natural: SortFn<TableFeatures, RowData> = (rowA, rowB, columnId) => {
  const a = rowA.getValue<unknown>(columnId)
  const b = rowB.getValue<unknown>(columnId)
  if (typeof a === "number" && typeof b === "number") return a - b
  collator ??= new Intl.Collator(undefined, { numeric: true, sensitivity: "base" })
  return collator.compare(String(a ?? ""), String(b ?? ""))
}

/** The features DataTable registers: sorting, visibility and its typed column meta. */
export const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { natural },
  columnVisibilityFeature,
  columnMeta: metaHelper<DataTableColumnMeta>(),
})
export type DataTableFeatures = typeof dataTableFeatures
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- TanStack's own value type for a list of columns, as col.columns returns; unknown refuses a typed column (col.accessor("code") in a DataTableColumn<Job>[])
export type DataTableColumn<TData extends RowData> = ColumnDef<DataTableFeatures, TData, any>

/** The typed column helper: const col = dataTableColumns<Job>(); col.columns([col.accessor("code", {...})]). */
export function dataTableColumns<TData extends RowData>() {
  return createColumnHelper<DataTableFeatures, TData>()
}

export type DataTableEmptyCause = "no-results" | "nothing-yet" | "error"

/** What a phone row hears besides its data (DataTable's mobile). */
export interface DataTableMobileContext {
  /** The column the rows are grouped by, which each group's heading names: the row leaves it out. null when not grouped. */
  grouping: string | null
}

export interface DataTableEmpty {
  /** Why there are no rows: a filter found nothing, nothing exists yet, or loading failed. */
  cause: DataTableEmptyCause
  title?: React.ReactNode
  description?: React.ReactNode
  /** no-results: "Effacer les filtres". */
  onClear?: () => void
  /** error: "Réessayer". */
  onRetry?: () => void
  /** nothing-yet: the create action, the one action. */
  action?: React.ReactNode
}

export interface DataTableWords {
  /** The header check: "Sélectionner les lignes affichées". */
  selectAll: string
  /** A row's check: "Sélectionner UD-2041". */
  select: (label: string) => string
  /** The "•••" and the context menu: "Actions pour UD-2041", "Actions pour 3 lignes". */
  actions: (label: string) => string
  /** The rows' noun after a count, said after a group's count: "lignes". */
  rowNoun: (count: number) => string
  /** The "•••" column's hidden header. */
  actionsColumn: string
  /** The check column's hidden header while there is nothing to tick (loading, empty): "Sélection". */
  checkColumn: string
  loadMore: string
  loading: string
  clear: string
  retry: string
  empty: Record<DataTableEmptyCause, string>
}

export const DATA_TABLE_WORDS: Record<"fr" | "en", DataTableWords> = {
  fr: {
    selectAll: "Sélectionner les lignes affichées",
    select: (label) => `Sélectionner ${label}`,
    actions: (label) => `Actions pour ${label}`,
    rowNoun: (count) => (count === 1 ? "ligne" : "lignes"),
    actionsColumn: "Actions",
    checkColumn: "Sélection",
    loadMore: "Afficher 100 de plus",
    loading: "Chargement",
    clear: "Effacer les filtres",
    retry: "Réessayer",
    empty: { "no-results": "Aucun résultat", "nothing-yet": "Rien pour l’instant", error: "Chargement impossible" },
  },
  en: {
    selectAll: "Select all shown rows",
    select: (label) => `Select ${label}`,
    actions: (label) => `Actions for ${label}`,
    rowNoun: (count) => (count === 1 ? "row" : "rows"),
    actionsColumn: "Actions",
    checkColumn: "Selection",
    loadMore: "Show 100 more",
    loading: "Loading",
    clear: "Clear filters",
    retry: "Retry",
    empty: { "no-results": "No results", "nothing-yet": "Nothing yet", error: "Could not load" },
  },
}

function languageOf(element: Element | null): "fr" | "en" {
  const lang = element?.closest("[lang]")?.getAttribute("lang") ?? (typeof document === "undefined" ? "" : document.documentElement.lang)
  return /^en/i.test(lang ?? "") ? "en" : "fr"
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

// The pointer and width that may virtualize: a fine pointer from 768px. The server and the first
// client render say no, so the markup matches on hydration.
const VIRTUAL_MEDIA = "(min-width: 768px) and (pointer: fine)"
function subscribeVirtual(onChange: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => undefined
  const media = window.matchMedia(VIRTUAL_MEDIA)
  media.addEventListener("change", onChange)
  return () => media.removeEventListener("change", onChange)
}
const virtualSnapshot = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(VIRTUAL_MEDIA).matches
const virtualServerSnapshot = () => false

/** --row-height on the region, in pixels: the virtual rows' estimate before they are measured. */
function rowHeightOf(element: Element | null): number {
  if (!element || typeof window === "undefined") return 44
  const value = getComputedStyle(element).getPropertyValue("--row-height").trim()
  const number = parseFloat(value)
  if (!Number.isFinite(number)) return 44
  if (value.endsWith("rem")) return number * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16)
  return number
}

// The check column: the check is --control-height square (32 on a mouse, 44 on touch and under
// 768px), and its visible 20px box lines up with the other columns' text edge.
const checkColumn = "calc(max(0px, calc(var(--cell-padding-x, 1rem) - (var(--control-height) - 1.25rem) / 2)) + var(--control-height))"
const checkCell =
  "w-[calc(max(0px,calc(var(--cell-padding-x,1rem)_-_(var(--control-height)_-_1.25rem)_/_2))_+_var(--control-height))] py-0 pr-0 pl-[max(0px,calc(var(--cell-padding-x,1rem)_-_(var(--control-height)_-_1.25rem)_/_2))]"

// A control as tall as the row (44 on touch and under 768px) overlaps the row's 1px line by that
// width, so the row stays 44 and not 45: the check, the title and the "•••". Only there: on a mouse
// the row is taller than its controls, and they stay centred in it.
const rowLine = "pointer-coarse:mb-[calc(var(--row-divider-width,1px)*-1)] max-md:mb-[calc(var(--row-divider-width,1px)*-1)]"

// The checks rest hidden, as a list's do (v5.2.0 P-03, extends Δ-215 from lists to tables): on a mouse
// from 768px a row's check shows on the row pointed at or holding the focus, and every check shows
// once a row is ticked (data-selecting on the table); the header's shows on the table pointed at or
// while it holds the focus. On touch and under 768px they always show. The box only fades: the column
// keeps its width and the check its place in the accessibility tree and the Tab order, so nothing
// moves and a screen reader still ticks it. It fades in on fast, in a box of its own, so the check's
// own press stays instant.
const checkAtRest =
  "inline-flex transition-opacity duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-standard)] [@media(hover:hover)_and_(pointer:fine)_and_(min-width:768px)]:[[data-slot=data-table]:not([data-selecting])_tbody_tr:not(:hover):not(:focus-within)_&]:opacity-0"
const headCheckAtRest =
  "inline-flex transition-opacity duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-standard)] [@media(hover:hover)_and_(pointer:fine)_and_(min-width:768px)]:[[data-slot=data-table]:not([data-selecting])_table:not(:hover)_thead_tr:not(:focus-within)_&]:opacity-0"

// The title cell's open target: a link or a button in the text, never a stretched row (rule 2: the
// row has no press). Its press and ring are its own. It is a --touch-target-min box (44 on touch and
// under 768px, 32 on a mouse from 768px), so its cell drops its vertical padding.
const titleClass =
  "pointer-coarse:mb-[calc(var(--row-divider-width,1px)*-1)] max-md:mb-[calc(var(--row-divider-width,1px)*-1)] inline-flex min-h-[var(--touch-target-min)] min-w-[var(--touch-target-min)] items-center rounded-[var(--radius-sm)] text-left font-medium text-[var(--foreground)] underline-offset-2 transition-[transform,scale,background-color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] hover:underline active:scale-[var(--motion-press-scale)] active:bg-[var(--interactive-pressed)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)] focus-visible:outline-[color:var(--interactive-focus)]"

// Whether one text holds the other as whole words, case ignored: "Commande UD-2041" holds "UD-2041",
// but "UD-2041" does not hold the figure "20" (Δ-256). Every text holds the empty one.
const wordCharacter = /[\p{L}\p{N}]/u
function holdsText(outer: string, inner: string) {
  const text = outer.toLowerCase()
  const part = inner.toLowerCase()
  if (part === "") return true
  for (let at = text.indexOf(part); at !== -1; at = text.indexOf(part, at + 1)) {
    if (!wordCharacter.test(text[at - 1] ?? "") && !wordCharacter.test(text[at + part.length] ?? "")) return true
  }
  return false
}

// The row its Peek shows (currentRow, Δ-268) keeps the hover tone, as ListRow's current does; the
// selector outweighs the sticky columns' surface on the rows, and a selected row keeps its fill. In
// forced colours the tone is gone, so a Highlight frame inside the row says it (Δ-218): the row's
// outline, and since a sticky cell paints over it, each sticky cell's own, clipped at its sides so no
// line shows between cells (the row's first cell keeps its start edge).
const currentRowClass = cn(
  "[&[data-current]:not([data-state=selected])]:bg-[var(--interactive-hover)]",
  "forced-colors:[&[data-current]]:outline forced-colors:[&[data-current]]:outline-[length:var(--focus-ring-width,2px)] forced-colors:[&[data-current]]:outline-[color:Highlight] forced-colors:[&[data-current]]:outline-offset-[calc(var(--focus-ring-width,2px)*-1)]",
  "forced-colors:[&[data-current]>[data-sticky]]:outline forced-colors:[&[data-current]>[data-sticky]]:outline-[length:var(--focus-ring-width,2px)] forced-colors:[&[data-current]>[data-sticky]]:outline-[color:Highlight] forced-colors:[&[data-current]>[data-sticky]]:outline-offset-[calc(var(--focus-ring-width,2px)*-1)]",
  "forced-colors:[&[data-current]>[data-sticky]]:[clip-path:inset(0_var(--focus-ring-width,2px))] forced-colors:[&[data-current]>[data-sticky]:first-child]:[clip-path:inset(0_var(--focus-ring-width,2px)_0_0)]",
)

// The trailing "•••": shown on the row's hover, on focus, while its menu is open and on touch, so a
// long table does not repeat it on every row at rest.
const moreClass =
  "opacity-0 [tr:hover_&]:opacity-100 focus-visible:opacity-100 data-[popup-open]:opacity-100 pointer-coarse:opacity-100 max-md:opacity-100 transition-opacity duration-[var(--motion-duration-fast)]"

type Group<TData extends RowData> = { key: string; value: unknown; rows: Row<DataTableFeatures, TData>[] }
type Item<TData extends RowData> = { kind: "group"; group: Group<TData> } | { kind: "row"; row: Row<DataTableFeatures, TData> }

export interface DataTableProps<TData extends RowData> extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  data: TData[]
  columns: DataTableColumn<TData>[]
  getRowId: (row: TData) => string
  /** The table's name, and its scroll region's: "Travaux en production". */
  scrollLabel: string
  sorting?: SortingState
  defaultSorting?: SortingState
  onSortingChange?: (sorting: SortingState) => void
  columnVisibility?: VisibilityState
  onColumnVisibilityChange?: (visibility: VisibilityState) => void
  /** One column id, or null. Its column hides, as each group's heading names it. */
  grouping?: string | null
  /** The folded groups' keys (String(value)). */
  folded?: readonly string[]
  onFoldedChange?: (folded: string[]) => void
  selection?: UseSelectionResult
  /** The column whose cell opens the row. */
  rowTitle?: string
  onOpen?: (row: TData) => void
  rowHref?: (row: TData) => string
  /** Your router's link for rowHref (ban 17): it receives href, className and children. */
  linkAs?: React.ElementType
  /**
   * The id (getRowId) of the row its Peek shows, or null: its title gets aria-current="true" and its
   * row data-current, and it keeps the hover tone; in the phone list its ListRow gets current (Δ-268)
   * when mobile returns the ListRow itself. A mobile that wraps it passes current itself.
   */
  currentRow?: string | null
  /** The row's name: in its check, its menu and the menu's name, and after its title's text where the title's cell does not show it. Its code. */
  rowLabel: (row: TData) => string
  /** The row's menu items: the trailing "•••" and the context menu. */
  rowActions?: (row: TData) => React.ReactNode
  /** The menus' name; by default "Actions for {rowLabel}". */
  rowActionsLabel?: (row: TData) => string
  /** Props for the context menu's popup, such as a data-testid. */
  contextMenuProps?: Partial<ContextMenuContentProps>
  /** Attributes for a row's <tr>, such as data-* hooks. */
  rowProps?: (row: TData) => React.HTMLAttributes<HTMLTableRowElement> & Record<`data-${string}`, string | undefined>
  loading?: boolean
  loadingRows?: number
  empty?: DataTableEmpty
  page?: number
  pageCount?: number
  onPageChange?: (page: number) => void
  onLoadMore?: () => void
  /** Rows past which the table renders only those in view. */
  virtualizeAt?: number
  stickyHeader?: boolean
  /**
   * A row under 768px: a ListRow. Without it the table shows at every width. Grouped, the rows sit under
   * the groups' headings, and context.grouping names the column the headings give, which the row leaves
   * out of its meta (v5.2.0 P-20).
   */
  mobile?: (row: TData, context: DataTableMobileContext) => React.ReactNode
  /** Rows a page in the phone list. */
  mobilePageSize?: number
  /**
   * The level of a group's heading in the phone list. Defaults to 2: a table sits under its page's h1.
   * Give 3 when it sits under a section's h2.
   */
  groupHeadingLevel?: 2 | 3 | 4
  /** The phone list's page, controlled: keep it in the address (a page param) so a reload and Back keep it. */
  mobilePage?: number
  onMobilePageChange?: (page: number) => void
  /** The view bar above the rows, one height in both states (Δ-101): the count, or BulkBar placement="bar". */
  bar?: React.ReactNode
  words?: Partial<DataTableWords>
  lang?: "fr" | "en"
  /** Classes for the <table>. */
  tableClassName?: string
}

const COARSE_PAGE = 100

type RowExtra = { index: number; measure?: (element: HTMLTableRowElement | null) => void; rowIndex: number }
type RowRenderer<TData extends RowData> = (row: Row<DataTableFeatures, TData>, selected: boolean, extra?: RowExtra, current?: boolean) => React.ReactNode

interface MemoRowProps<TData extends RowData> {
  row: Row<DataTableFeatures, TData>
  selected: boolean
  /** The row its Peek shows (currentRow). */
  current: boolean
  index?: number
  rowIndex?: number
  measure?: (element: HTMLTableRowElement | null) => void
  render: RowRenderer<TData>
}

function MemoRowInner<TData extends RowData>({ row, selected, current, index, rowIndex, measure, render }: MemoRowProps<TData>) {
  return <>{render(row, selected, index === undefined || rowIndex === undefined ? undefined : { index, rowIndex, measure }, current)}</>
}

/** A body row, rendered again only when its row, its tick, its place or the renderer changes. */
const MemoRow = React.memo(MemoRowInner) as <TData extends RowData>(props: MemoRowProps<TData> & { key?: React.Key }) => React.ReactElement

/** The row's "•••": its items are built when it opens, not for every row on every render. */
function RowMenu({ label, children }: { label: string; children: () => React.ReactNode }) {
  const [shown, setShown] = React.useState(false)
  return (
    <Menu
      onOpenChange={(open) => {
        if (open) setShown(true)
      }}
      onOpenChangeComplete={(open) => {
        if (!open) setShown(false)
      }}
    >
      <MenuTrigger render={<Button variant="ghost" size="icon" aria-label={label} className={cn(rowLine, moreClass)} />}>
        <Ellipsis className="size-4" aria-hidden="true" />
      </MenuTrigger>
      <MenuContent aria-label={label}>{shown ? children() : null}</MenuContent>
    </Menu>
  )
}

function DataTableInner<TData extends RowData>(
  {
    data,
    columns,
    getRowId,
    scrollLabel,
    sorting: sortingProp,
    defaultSorting = [],
    onSortingChange,
    columnVisibility: visibilityProp,
    onColumnVisibilityChange,
    grouping = null,
    folded: foldedProp,
    onFoldedChange,
    selection,
    rowTitle,
    onOpen,
    rowHref,
    linkAs: LinkAs = "a",
    currentRow = null,
    rowLabel,
    rowActions,
    rowActionsLabel,
    contextMenuProps,
    rowProps,
    loading = false,
    loadingRows = 5,
    empty,
    page,
    pageCount,
    onPageChange,
    onLoadMore,
    virtualizeAt = 1000,
    stickyHeader = true,
    mobile,
    mobilePageSize = 25,
    groupHeadingLevel = 2,
    mobilePage,
    onMobilePageChange,
    bar,
    words: wordProps,
    lang,
    className,
    tableClassName,
    ...props
  }: DataTableProps<TData>,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const setRoot = React.useCallback(
    (element: HTMLDivElement | null) => {
      rootRef.current = element
      if (typeof ref === "function") ref(element)
      else if (ref) ref.current = element
    },
    [ref],
  )
  const [language, setLanguage] = React.useState<"fr" | "en">(lang ?? "fr")
  useIsomorphicLayoutEffect(() => setLanguage(lang ?? languageOf(rootRef.current)), [lang])
  const words = React.useMemo(() => ({ ...DATA_TABLE_WORDS[language], ...wordProps }), [language, wordProps])

  const [innerSorting, setInnerSorting] = React.useState<SortingState>(defaultSorting)
  const sorting = sortingProp ?? innerSorting
  const setSorting = (next: SortingState) => {
    if (sortingProp === undefined) setInnerSorting(next)
    onSortingChange?.(next)
  }
  const [innerVisibility, setInnerVisibility] = React.useState<VisibilityState>({})
  const columnVisibility = visibilityProp ?? innerVisibility
  const visibility = React.useMemo(() => (grouping ? { ...columnVisibility, [grouping]: false } : columnVisibility), [columnVisibility, grouping])
  const [innerFolded, setInnerFolded] = React.useState<readonly string[]>([])
  const folded = foldedProp ?? innerFolded
  const fold = (key: string) => {
    const next = folded.includes(key) ? folded.filter((k) => k !== key) : [...folded, key]
    if (foldedProp === undefined) setInnerFolded(next)
    onFoldedChange?.(next)
  }

  const table = useTable({
    features: dataTableFeatures,
    columns,
    data,
    getRowId: (row: TData) => getRowId(row),
    state: { sorting, columnVisibility: visibility },
    onSortingChange: (updater) => setSorting(typeof updater === "function" ? updater(sorting) : updater),
    onColumnVisibilityChange: (updater) => {
      const next = typeof updater === "function" ? updater(columnVisibility) : updater
      if (visibilityProp === undefined) setInnerVisibility(next)
      onColumnVisibilityChange?.(next)
    },
    enableSortingRemoval: false,
    enableMultiSort: false,
    defaultColumn: { sortFn: "natural" },
  })

  const rows = table.getRowModel().rows
  const leafColumns = table.getVisibleLeafColumns()
  const withCheck = Boolean(selection)
  const withActions = Boolean(rowActions)
  const columnCount = leafColumns.length + (withCheck ? 1 : 0) + (withActions ? 1 : 0)

  // Groups: one column's values, in meta.groupOrder, then in the order met.
  const groupColumn = grouping ? table.getAllLeafColumns().find((column) => column.id === grouping) : undefined
  const groupMeta = groupColumn?.columnDef.meta
  const groups: Group<TData>[] = React.useMemo(() => {
    if (!grouping) return [{ key: "all", value: null, rows }]
    const buckets = new Map<unknown, Row<DataTableFeatures, TData>[]>()
    for (const row of rows) {
      const value = row.getValue<unknown>(grouping)
      const bucket = buckets.get(value)
      if (bucket) bucket.push(row)
      else buckets.set(value, [row])
    }
    const order = [...(groupMeta?.groupOrder ?? []).filter((value) => buckets.has(value)), ...[...buckets.keys()].filter((value) => !(groupMeta?.groupOrder ?? []).includes(value))]
    return order.map((value) => ({ key: String(value), value, rows: buckets.get(value)! }))
  }, [grouping, rows, groupMeta])
  const grouped = Boolean(grouping)
  const leafCount = rows.length

  const items: Item<TData>[] = React.useMemo(
    () => groups.flatMap((group) => [...(grouped ? [{ kind: "group" as const, group }] : []), ...(folded.includes(group.key) ? [] : group.rows.map((row) => ({ kind: "row" as const, row })))]),
    [groups, grouped, folded],
  )

  // Virtual on a fine pointer from 768px past virtualizeAt; on a coarse pointer the table pages.
  const fineDesk = React.useSyncExternalStore(subscribeVirtual, virtualSnapshot, virtualServerSnapshot)
  const long = leafCount > virtualizeAt && !loading
  const virtual = long && fineDesk
  const coarsePaged = long && !fineDesk && page === undefined
  const [coarsePage, setCoarsePage] = React.useState(1)
  const coarseCount = Math.max(1, Math.ceil(items.length / COARSE_PAGE))
  const coarseCurrent = Math.min(coarsePage, coarseCount)
  const shownItems = coarsePaged ? items.slice((coarseCurrent - 1) * COARSE_PAGE, coarseCurrent * COARSE_PAGE) : items

  // The order the checks range over: every leaf row shown, in order (all of them in virtual mode).
  const order = React.useMemo(() => shownItems.flatMap((item) => (item.kind === "row" ? [item.row.id] : [])), [shownItems])

  const regionRef = React.useRef<HTMLDivElement | null>(null)
  const focusIndex = React.useRef<number | null>(null)
  const [estimate, setEstimate] = React.useState(44)
  useIsomorphicLayoutEffect(() => {
    if (virtual) setEstimate(rowHeightOf(regionRef.current))
  }, [virtual])
  const keepFocused = React.useCallback((range: Range) => {
    const out = defaultRangeExtractor(range)
    const focused = focusIndex.current
    if (focused !== null && focused < range.count && !out.includes(focused)) {
      out.push(focused)
      out.sort((a, b) => a - b)
    }
    return out
  }, [])
  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Virtual's own API; the compiler leaves DataTable unmemoized, as it is written to be
  const virtualizer = useVirtualizer<HTMLDivElement, HTMLTableRowElement>({
    count: virtual ? items.length : 0,
    getScrollElement: () => regionRef.current,
    estimateSize: () => estimate,
    getItemKey: (index) => {
      const item = items[index]
      return item ? (item.kind === "row" ? item.row.id : `group:${item.group.key}`) : index
    },
    overscan: 10,
    rangeExtractor: keepFocused,
  })

  // The sticky edge's line shows once the region has scrolled sideways.
  const [scrolledX, setScrolledX] = React.useState(false)

  const [menuRow, setMenuRow] = React.useState<string | null>(null)
  const rowsById = React.useMemo(() => new Map(rows.map((row) => [row.id, row.original])), [rows])
  const menuData = menuRow ? rowsById.get(menuRow) : undefined
  const labelFor = (row: TData) => (rowActionsLabel ? rowActionsLabel(row) : words.actions(rowLabel(row)))

  const ticked = (id: string) => selection?.isSelected(id) ?? false
  const headerState = selection ? pageState(selection.state, order) : "none"
  // The rows are memoized (a scroll re-renders only the rows it brings in), so a check reads the
  // selection and the order as they are at the click, not as they were when its row rendered.
  const selectionRef = React.useRef(selection)
  const orderRef = React.useRef(order)
  useIsomorphicLayoutEffect(() => {
    selectionRef.current = selection
    orderRef.current = order
  })
  const tick = React.useCallback((id: string, event: { shiftKey: boolean }) => {
    const current = selectionRef.current
    if (!current) return
    current.set(event.shiftKey ? selectRange(current.state, orderRef.current, id) : toggleTick(current.state, id))
  }, [])

  // Sticky leading columns: each offset is the check column plus the widths of the sticky ones before it.
  const { stickyOffsets, lastSticky } = React.useMemo(() => {
    const offsets = new Map<string, string>()
    let offset = withCheck ? checkColumn : "0px"
    let last: string | null = null
    for (const column of leafColumns) {
      const meta = column.columnDef.meta
      if (meta?.sticky !== "start") break
      offsets.set(column.id, offset)
      offset = `calc(${offset} + ${meta.width ?? 0}px)`
      last = column.id
    }
    return { stickyOffsets: offsets, lastSticky: last }
  }, [leafColumns, withCheck])
  const anySticky = stickyOffsets.size > 0
  const stickyFor = React.useCallback(
    (id: string) => (stickyOffsets.has(id) ? { sticky: "start" as const, stickyOffset: stickyOffsets.get(id), stickyEdge: id === lastSticky } : {}),
    [stickyOffsets, lastSticky],
  )
  const minWidth = leafColumns.reduce((sum, column) => sum + (column.columnDef.meta?.width ?? column.columnDef.meta?.minWidth ?? 128), (withCheck ? 52 : 0) + (withActions ? 52 : 0))

  const sortedOf = (id: string) => {
    const entry = sorting.find((sort) => sort.id === id)
    return entry ? (entry.desc ? "descending" : "ascending") : "none"
  }
  const onSort = (id: string, numeric: boolean) => () => {
    const entry = sorting.find((sort) => sort.id === id)
    setSorting([{ id, desc: entry ? !entry.desc : numeric }])
  }

  // Shift+Space on a check ranges, as Shift+click does; the key's own click then does nothing.
  const skipClick = React.useRef(false)

  // One body row. Memoized with its inputs, so the rows already in the page do not render again as the
  // table scrolls; a tick, a sort or a column change renders them again.
  const renderRow: RowRenderer<TData> = React.useCallback(
    (row, selected, extra, current = false) => {
      const id = row.id
      const own = rowProps?.(row.original) ?? {}
      const label = rowLabel(row.original)
      const menuLabel = rowActionsLabel ? rowActionsLabel(row.original) : words.actions(label)
      // The title is named by its cell, then the row label, so a bare figure ("10") or an empty cell
      // still says which row it opens (Δ-256). Nothing is added where the cell's text holds the label
      // or the label holds the cell's text; an empty cell holds nothing, and takes the label alone.
      const titleFor = (content: React.ReactNode, text: string) => {
        const shown = text.trim()
        const labelText = label.trim()
        const held = shown !== "" && (holdsText(shown, labelText) || holdsText(labelText, shown))
        const extra = held || labelText === "" ? null : <span className="sr-only">{shown ? `, ${label}` : label}</span>
        if (rowHref) {
          return (
            <LinkAs href={rowHref(row.original)} className={titleClass} data-slot="data-table-title" aria-current={current ? "true" : undefined}>
              {content}
              {extra}
            </LinkAs>
          )
        }
        if (onOpen) {
          return (
            <button type="button" className={titleClass} data-slot="data-table-title" aria-current={current ? "true" : undefined} onClick={() => onOpen(row.original)}>
              {content}
              {extra}
            </button>
          )
        }
        return content
      }
      return (
        <TableRow
          ref={extra?.measure}
          data-index={extra?.index}
          aria-rowindex={extra?.rowIndex}
          data-row-id={id}
          data-state={selected ? "selected" : undefined}
          data-current={current || undefined}
          {...own}
          className={cn(currentRowClass, own.className)}
        >
          {withCheck ? (
            <TableCell className={checkCell} sticky={anySticky ? "start" : undefined} stickyOffset={0} data-slot="data-table-check">
              <span data-slot="data-table-check-box" className={checkAtRest}>
                <Checkbox
                  className={cn(rowLine, "size-[var(--control-height)]")}
                  checked={selected}
                  aria-label={words.select(label)}
                  onMouseDown={(event) => {
                    if (event.shiftKey) event.preventDefault()
                  }}
                  onClick={(event) => {
                    event.preventDefault()
                    if (skipClick.current) {
                      skipClick.current = false
                      return
                    }
                    tick(id, event)
                  }}
                  onKeyDown={(event) => {
                    if (event.key === " " && event.shiftKey) {
                      event.preventDefault()
                      skipClick.current = true
                      tick(id, event)
                    }
                  }}
                  onKeyUp={(event) => {
                    if (event.key === " " && event.shiftKey) event.preventDefault()
                  }}
                />
              </span>
            </TableCell>
          ) : null}
          {row.getVisibleCells().map((cell) => {
            const meta = cell.column.columnDef.meta
            const content = <FlexRender cell={cell} />
            return (
              <TableCell
                key={cell.id}
                numeric={meta?.numeric}
                {...stickyFor(cell.column.id)}
                className={cn(virtual && "truncate whitespace-nowrap", cell.column.id === rowTitle && (rowHref || onOpen) && "py-0", meta?.cellClassName)}
              >
                {cell.column.id === rowTitle ? titleFor(content, String(cell.getValue() ?? "")) : content}
              </TableCell>
            )
          })}
          {rowActions ? (
            <TableCell className="w-[calc(var(--control-height)+var(--space-4))] py-0 pl-0 text-right" data-slot="data-table-actions">
              <RowMenu label={menuLabel}>{() => rowActions(row.original)}</RowMenu>
            </TableCell>
          ) : null}
        </TableRow>
      )
    },
    // leafColumns: a column shown or hidden renders the rows again, as row.getVisibleCells() changes.
    // The table instance is not a dependency: TanStack 9 gives a new one on every render, and the
    // standalone FlexRender reads the cell alone.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- leafColumns is read through row.getVisibleCells(), which the rule cannot see
    [leafColumns, withCheck, anySticky, stickyFor, virtual, rowTitle, rowHref, onOpen, LinkAs, rowLabel, rowActions, rowActionsLabel, rowProps, words, tick],
  )
  const rowElement = (row: Row<DataTableFeatures, TData>, extra?: RowExtra) => (
    <MemoRow key={row.id} row={row} selected={ticked(row.id)} current={currentRow !== null && row.id === currentRow} index={extra?.index} rowIndex={extra?.rowIndex} measure={extra?.measure} render={renderRow} />
  )

  const aggregateOf = (group: Group<TData>, id: string, kind: "sum" | "count") =>
    kind === "count"
      ? group.rows.filter((row) => row.getValue(id) !== undefined && row.getValue(id) !== null && row.getValue(id) !== "").length
      : group.rows.reduce((sum, row) => sum + (Number(row.getValue(id)) || 0), 0)

  const groupRow = (group: Group<TData>, bodyId: string, extra?: RowExtra) => {
    const open = !folded.includes(group.key)
    // The heading spans the columns up to the first aggregate; each aggregate sits in its column.
    const cells = leafColumns.map((column) => ({ id: column.id, meta: column.columnDef.meta }))
    const firstAggregate = cells.findIndex((cell) => cell.meta?.aggregate)
    const span = (withCheck ? 1 : 0) + (firstAggregate === -1 ? cells.length : firstAggregate)
    const rest = firstAggregate === -1 ? [] : cells.slice(firstAggregate)
    const label = groupMeta?.groupLabel ? groupMeta.groupLabel(group.value) : String(group.value ?? "")
    const stickTop = !virtual && stickyHeader
    const fill = cn("bg-[var(--muted)]", stickTop && "sticky top-[var(--table-head-height,var(--row-height,var(--touch-target-min)))] z-[2]")
    return (
      <TableRow
        key={`group:${group.key}`}
        ref={extra?.measure}
        data-index={extra?.index}
        aria-rowindex={extra?.rowIndex}
        data-row="group"
        className="[--interactive-hover:var(--canvas-hover)] [--interactive-pressed:var(--canvas-pressed)]"
      >
        <TableHead scope="rowgroup" colSpan={span} className={cn(fill, "py-0", stickTop && "z-[3]")}>
          {/* The label stays in view when the table scrolls sideways. */}
          <span className="sticky left-[var(--cell-padding-x,1rem)] inline-flex">
            <Button variant="ghost" size="compact" aria-expanded={open} aria-controls={virtual ? undefined : bodyId} onClick={() => fold(group.key)} className="-mx-2 px-[var(--space-2)] font-semibold" data-slot="data-table-group-toggle">
              <ChevronDown aria-hidden="true" className={cn("size-4 transition-transform duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-standard)]", !open && "-rotate-90")} />
              {typeof label === "string" ? <span>{label}</span> : label}
              <span className="font-normal text-[var(--muted-foreground)] [font-variant-numeric:tabular-nums]">
                {group.rows.length}
                <span className="sr-only"> {words.rowNoun(group.rows.length)}</span>
              </span>
            </Button>
          </span>
        </TableHead>
        {rest.map((cell) =>
          cell.meta?.aggregate ? (
            <TableCell key={cell.id} numeric={cell.meta.numeric} className={cn(fill, "whitespace-nowrap font-semibold")}>
              <span className="sr-only">{cell.meta.label ?? cell.id} </span>
              {cell.meta.formatAggregate ? cell.meta.formatAggregate(aggregateOf(group, cell.id, cell.meta.aggregate)) : aggregateOf(group, cell.id, cell.meta.aggregate)}
            </TableCell>
          ) : (
            <TableCell key={cell.id} className={fill} />
          ),
        )}
        {withActions ? <TableCell className={fill} /> : null}
      </TableRow>
    )
  }

  const idBase = React.useId()
  const showEmpty = !loading && leafCount === 0 && empty

  const head = (
    <TableHeader>
      <TableRow aria-rowindex={virtual || coarsePaged ? 1 : undefined}>
        {withCheck && (loading || order.length === 0) ? (
          // Nothing to tick (v5.2.0 P-21): no select-all box while the rows load or when there are none,
          // only the column's hidden name; the cell keeps its width, so nothing moves when they come.
          <TableHead className={checkCell} sticky={anySticky ? "start" : undefined} stickyOffset={0}>
            <span className="sr-only">{words.checkColumn}</span>
          </TableHead>
        ) : withCheck ? (
          <TableHead className={checkCell} sticky={anySticky ? "start" : undefined} stickyOffset={0}>
            <span data-slot="data-table-check-box" className={headCheckAtRest}>
              <Checkbox
                className="size-[var(--control-height)]"
                checked={headerState === "all" ? true : headerState === "some" ? "indeterminate" : false}
                aria-label={words.selectAll}
                onCheckedChange={() => {
                  if (!selection) return
                  selection.set(headerState === "all" ? clearPage(selection.state, order) : selectPage(selection.state, order))
                }}
              />
            </span>
          </TableHead>
        ) : null}
        {table.getHeaderGroups()[0]?.headers.map((header) => {
          const meta = header.column.columnDef.meta
          const canSort = header.column.getCanSort()
          return (
            <TableHead
              key={header.id}
              numeric={meta?.numeric}
              {...stickyFor(header.column.id)}
              sort={canSort ? sortedOf(header.column.id) : undefined}
              onSort={canSort ? onSort(header.column.id, Boolean(meta?.numeric)) : undefined}
              className="whitespace-nowrap"
            >
              {header.isPlaceholder ? null : <FlexRender header={header} />}
            </TableHead>
          )
        })}
        {withActions ? (
          <TableHead className="w-[calc(var(--control-height)+var(--space-4))]">
            <span className="sr-only">{words.actionsColumn}</span>
          </TableHead>
        ) : null}
      </TableRow>
    </TableHeader>
  )

  const colgroup = (
    <colgroup>
      {withCheck ? <col style={{ width: checkColumn }} /> : null}
      {leafColumns.map((column) => {
        const meta = column.columnDef.meta
        return <col key={column.id} style={{ width: meta?.width, minWidth: meta?.minWidth }} />
      })}
      {withActions ? <col style={{ width: "calc(var(--control-height) + var(--space-4))" }} /> : null}
    </colgroup>
  )

  // The cause goes through to EmptyState (D-95): its icon, its words and its one secondary action.
  const emptyState: React.ReactNode = showEmpty ? (
    <EmptyState
      cause={empty.cause}
      title={empty.title ?? words.empty[empty.cause]}
      description={empty.description}
      action={empty.action}
      onClear={empty.onClear}
      onRetry={empty.onRetry}
      words={{ clear: words.clear, retry: words.retry }}
    />
  ) : null

  let bodies: React.ReactNode
  if (loading) {
    bodies = (
      <TableBody aria-hidden="true">
        {Array.from({ length: loadingRows }, (_, index) => (
          <TableRow key={index} data-row="skeleton">
            {/* The check and the "•••" draw no placeholder: they are controls, not content. The bar is
                --secondary, one step off the canvas, the work panel's card and a card (on the
                operations canvas --muted is the canvas itself). A number column's bar sits at the
                end, where its figures will (v5.2.0 P-21), so nothing jumps when they come. */}
            {withCheck ? <TableCell className={checkCell} /> : null}
            {leafColumns.map((column) => {
              const numericColumn = Boolean(column.columnDef.meta?.numeric)
              return (
                <TableCell key={column.id} numeric={numericColumn}>
                  <Skeleton className={cn("h-4 w-[70%] bg-[var(--secondary)]", numericColumn && "ml-auto")} />
                </TableCell>
              )
            })}
            {withActions ? <TableCell /> : null}
          </TableRow>
        ))}
      </TableBody>
    )
  } else if (showEmpty) {
    bodies = (
      <TableBody>
        <TableRow data-row="empty">
          <TableCell colSpan={columnCount} className="p-[var(--surface-padding,1rem)]">
            {emptyState}
          </TableCell>
        </TableRow>
      </TableBody>
    )
  } else if (virtual) {
    const spacer = (key: string, height: number) => (
      <tr key={key} aria-hidden="true" data-spacer="">
        <td colSpan={columnCount} style={{ height, padding: 0, border: 0 }} />
      </tr>
    )
    const out: React.ReactNode[] = []
    let cursor = 0
    for (const virtualItem of virtualizer.getVirtualItems()) {
      if (virtualItem.start > cursor) out.push(spacer(`gap-${virtualItem.index}`, virtualItem.start - cursor))
      const item = items[virtualItem.index]
      if (!item) continue
      const extra = { index: virtualItem.index, measure: virtualizer.measureElement, rowIndex: virtualItem.index + 2 }
      out.push(item.kind === "row" ? rowElement(item.row, extra) : groupRow(item.group, "", extra))
      cursor = virtualItem.end
    }
    const total = virtualizer.getTotalSize()
    if (total > cursor) out.push(spacer("gap-end", total - cursor))
    bodies = (
      <TableBody
        onFocus={(event) => {
          const row = (event.target as HTMLElement).closest<HTMLElement>("tr[data-index]")
          if (row) focusIndex.current = Number(row.dataset.index)
        }}
      >
        {out}
      </TableBody>
    )
  } else if (coarsePaged) {
    bodies = (
      <TableBody>
        {shownItems.map((item, index) => {
          const extra = { index, measure: undefined, rowIndex: (coarseCurrent - 1) * COARSE_PAGE + index + 2 }
          return item.kind === "row" ? rowElement(item.row, extra) : groupRow(item.group, "", extra)
        })}
      </TableBody>
    )
  } else {
    bodies = groups.map((group) => {
      const bodyId = `${idBase}-g-${group.key}`
      const open = !folded.includes(group.key)
      return (
        <TableBody key={group.key} id={bodyId}>
          {grouped ? groupRow(group, bodyId) : null}
          {open ? group.rows.map((row) => rowElement(row)) : null}
        </TableBody>
      )
    })
  }

  const desk = (
    <ContextMenu>
      {/* display: contents, so the table keeps its region; the events still bubble here. */}
      <ContextMenuTrigger
        className="contents"
        onContextMenu={(event) => {
          const id = (event.target as HTMLElement).closest<HTMLElement>("tr[data-row-id]")?.dataset.rowId ?? null
          if (!id || !rowActions) {
            // A heading, a group row or a table with no menu: the browser's own stays.
            ;(event as unknown as { preventBaseUIHandler?: () => void }).preventBaseUIHandler?.()
            return
          }
          setMenuRow(id)
        }}
        // A long press opens on Base UI's timer and sends no contextmenu (iOS sends none), so the row
        // is read on the touch too, never left at the last right-clicked row.
        onTouchStart={(event) => {
          const id = (event.target as HTMLElement).closest<HTMLElement>("tr[data-row-id]")?.dataset.rowId ?? null
          if (!id || !rowActions) {
            setMenuRow(null)
            ;(event as unknown as { preventBaseUIHandler?: () => void }).preventBaseUIHandler?.()
            return
          }
          setMenuRow(id)
        }}
      >
        <Table
          scrollLabel={scrollLabel}
          // The table is named too, not only its scroll region (Δ-256).
          aria-label={scrollLabel}
          stickyHeader={stickyHeader}
          stickyColumns={anySticky}
          aria-rowcount={virtual || coarsePaged ? items.length + 1 : undefined}
          aria-busy={loading || undefined}
          data-virtual={virtual || undefined}
          className={cn(virtual && "[table-layout:fixed]", tableClassName)}
          style={virtual ? { minWidth } : undefined}
          regionProps={{
            ref: regionRef,
            onScroll: (event) => {
              const next = event.currentTarget.scrollLeft > 0
              if (next !== scrolledX) setScrolledX(next)
            },
            onKeyDown: (event) => {
              // Escape clears the ticks when no popup is open (a popup's Escape stays in its portal).
              if (event.key !== "Escape" || event.defaultPrevented || !selection?.count) return
              if (!event.currentTarget.contains(event.target as Node)) return
              selection.clear()
            },
            // A sticky group row sits under the header: a control the keyboard reaches scrolls in below both.
            // Virtual rows need a region with a height; never taller than the viewport.
            className: cn(grouped && !virtual && stickyHeader && "scroll-pt-[calc(var(--table-head-height,var(--row-height,var(--touch-target-min)))_+_var(--row-height,var(--touch-target-min)))]", virtual && "max-h-[100svh]"),
            ...({ "data-scrolled": scrolledX || undefined } as Record<string, unknown>),
          }}
        >
          {virtual ? colgroup : null}
          {head}
          {bodies}
        </Table>
      </ContextMenuTrigger>
      {rowActions ? (
        <ContextMenuContent
          aria-label={menuData ? labelFor(menuData) : words.actionsColumn}
          // Closing puts the focus on the row's check, else its title (rule 2: the row's own control).
          finalFocus={() => {
            const rowEl = regionRef.current?.querySelector<HTMLElement>(`tr[data-row-id="${CSS.escape(menuRow ?? "")}"]`)
            return rowEl?.querySelector<HTMLElement>('[data-slot="data-table-check"] button, [data-slot="data-table-title"]') ?? true
          }}
          {...contextMenuProps}
        >
          {menuData ? rowActions(menuData) : null}
        </ContextMenuContent>
      ) : null}
    </ContextMenu>
  )

  const footer =
    !loading && (coarsePaged || (page !== undefined && pageCount !== undefined && pageCount > 1) || onLoadMore) ? (
      <div data-slot="data-table-footer" className="flex justify-center px-[var(--cell-padding-x,1rem)] py-[var(--space-3)]">
        {coarsePaged ? (
          <Pagination page={coarseCurrent} pageCount={coarseCount} onPageChange={setCoarsePage} lang={language} />
        ) : page !== undefined && pageCount !== undefined ? (
          <Pagination page={page} pageCount={pageCount} onPageChange={onPageChange} lang={language} />
        ) : (
          <Button variant="secondary" onClick={onLoadMore}>
            {words.loadMore}
          </Button>
        )}
      </div>
    ) : null

  return (
    <div ref={setRoot} data-slot="data-table" data-selecting={selection && selection.count > 0 ? "" : undefined} className={cn("flex min-h-0 flex-col", className)} {...props}>
      {bar}
      {loading ? (
        <p role="status" className="sr-only">
          {words.loading}
        </p>
      ) : null}
      {mobile ? (
        <ResponsiveCollection
          mount="one"
          className="min-h-0 flex-1 md:flex md:flex-col md:[&>div:last-child]:min-h-0 md:[&>div:last-child]:flex-1"
          desktop={
            <div className="flex h-full min-h-0 flex-col">
              <div className="min-h-0 flex-1 [&_[data-slot=table-container]]:h-full [&_[data-slot=table-container]]:overflow-auto">{desk}</div>
              {footer}
            </div>
          }
          mobile={
            <PhoneList
              // The view's order: grouped, the groups in meta.groupOrder, each in the sort, as the desk
              // shows them (a sort never moves a group), each under its heading (v5.2.0 P-20).
              items={groups.flatMap((group) => group.rows.map((row) => row.original))}
              groups={
                grouped
                  ? groups.map((group) => ({
                      key: group.key,
                      label: groupMeta?.groupLabel ? groupMeta.groupLabel(group.value) : String(group.value ?? ""),
                      rows: group.rows.map((row) => row.original),
                    }))
                  : null
              }
              grouping={grouped ? (grouping ?? null) : null}
              folded={folded}
              onFold={fold}
              getRowId={getRowId}
              render={mobile}
              currentRow={currentRow}
              selection={selection}
              label={scrollLabel}
              pageSize={mobilePageSize}
              headingLevel={groupHeadingLevel}
              page={mobilePage}
              onPageChange={onMobilePageChange}
              lang={language}
              empty={showEmpty ? <div className="p-[var(--surface-padding,1rem)]">{emptyState}</div> : null}
            />
          }
        />
      ) : (
        <>
          <div className="min-h-0 flex-1 [&_[data-slot=table-container]]:h-full [&_[data-slot=table-container]]:overflow-auto">{desk}</div>
          {footer}
        </>
      )}
    </div>
  )
}

/**
 * The phone list's row a Peek shows: the ListRow mobile returned gets current (Δ-268). Only a ListRow:
 * any other node (a wrapper, a Fragment, a page's own row) is returned as it is, so no wrapper gets a
 * prop it does not know, and such a mobile passes current itself (final review).
 */
function withCurrent(node: React.ReactNode): React.ReactNode {
  return React.isValidElement<ListRowProps>(node) && node.type === ListRow ? React.cloneElement(node, { current: true }) : node
}

interface PhoneGroup<TData> {
  key: string
  label: React.ReactNode
  rows: TData[]
}
interface PhoneSection<TData> extends PhoneGroup<TData> {
  /** The group's whole count, on every page it shows on. */
  count: number
}

/**
 * The grouped phone list's pages: pageSize rows each, the headings apart. A group cut by a page starts
 * the next page under its heading again; a folded group is its heading alone, on the page it falls on.
 */
function phonePages<TData>(groups: readonly PhoneGroup<TData>[], folded: readonly string[], pageSize: number): PhoneSection<TData>[][] {
  const pages: PhoneSection<TData>[][] = []
  let page: PhoneSection<TData>[] = []
  let count = 0
  for (const group of groups) {
    if (folded.includes(group.key)) {
      page.push({ ...group, count: group.rows.length, rows: [] })
      continue
    }
    for (const row of group.rows) {
      if (count === pageSize) {
        pages.push(page)
        page = []
        count = 0
      }
      const last = page[page.length - 1]
      if (last && last.key === group.key) last.rows.push(row)
      else page.push({ key: group.key, label: group.label, count: group.rows.length, rows: [row] })
      count += 1
    }
  }
  pages.push(page)
  return pages
}

// The phone list: the rows as ListRows, 25 a page, with the phone Pagination under them; grouped, under
// the groups' headings.
function PhoneList<TData extends RowData>({
  items,
  groups,
  grouping,
  folded,
  onFold,
  getRowId,
  render,
  currentRow,
  selection,
  label,
  pageSize,
  headingLevel,
  page: pageProp,
  onPageChange,
  lang,
  empty,
}: {
  items: TData[]
  groups: PhoneGroup<TData>[] | null
  grouping: string | null
  folded: readonly string[]
  onFold: (key: string) => void
  getRowId: (row: TData) => string
  render: (row: TData, context: DataTableMobileContext) => React.ReactNode
  currentRow: string | null
  selection?: UseSelectionResult
  label: string
  pageSize: number
  headingLevel: 2 | 3 | 4
  page?: number
  onPageChange?: (page: number) => void
  lang: "fr" | "en"
  empty: React.ReactNode
}) {
  const [inner, setInner] = React.useState(1)
  const page = pageProp ?? inner
  const setPage = (next: number) => {
    if (pageProp === undefined) setInner(next)
    onPageChange?.(next)
  }
  const pages = React.useMemo(() => (groups ? phonePages(groups, folded, pageSize) : null), [groups, folded, pageSize])
  const pageCount = pages ? Math.max(1, pages.length) : Math.max(1, Math.ceil(items.length / pageSize))
  const current = Math.min(page, pageCount)
  const listRef = React.useRef<HTMLDivElement>(null)
  if (empty && items.length === 0) return <>{empty}</>
  const context: DataTableMobileContext = { grouping }
  const rowOf = (row: TData) => {
    const id = getRowId(row)
    return <React.Fragment key={id}>{id === currentRow ? withCurrent(render(row, context)) : render(row, context)}</React.Fragment>
  }
  return (
    <div data-slot="data-table-phone" className="grid">
      {pages ? (
        <ListRows ref={listRef} aria-label={label} selection={selection} keys="list" lang={lang} grouped>
          {(pages[current - 1] ?? []).map((section) => (
            <ListRowGroup key={section.key} value={`group:${section.key}`} label={section.label} count={section.count} headingLevel={headingLevel} open={!folded.includes(section.key)} onOpenChange={() => onFold(section.key)}>
              {section.rows.map(rowOf)}
            </ListRowGroup>
          ))}
        </ListRows>
      ) : (
        <ListRows ref={listRef} aria-label={label} selection={selection} keys="list" lang={lang}>
          {items.slice((current - 1) * pageSize, current * pageSize).map(rowOf)}
        </ListRows>
      )}
      {pageCount > 1 ? (
        <div className="flex justify-center px-[var(--space-4)] py-[var(--space-3)]">
          <Pagination
            page={current}
            pageCount={pageCount}
            lang={lang}
            onPageChange={(next) => {
              setPage(next)
              listRef.current?.scrollIntoView({ block: "start" })
            }}
          />
        </div>
      ) : null}
    </div>
  )
}

const DataTable = React.forwardRef(DataTableInner) as <TData extends RowData>(props: DataTableProps<TData> & { ref?: React.ForwardedRef<HTMLDivElement> }) => React.ReactElement

export { DataTable }

export type { SortingState, VisibilityState as DataTableVisibility }
