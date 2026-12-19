import * as React from "react"
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface TableProps extends React.HTMLAttributes<HTMLTableElement> {
  /** Accessible name for the scroll region. English by default: pass the interface's language (fr-CA first). */
  scrollLabel?: string
  /**
   * The header cells stick to the top of the table's scroll region while the rows scroll under
   * them. The region scrolls on its own only when it has a height: give it one from the pane that
   * holds still (a parent's `[&_[role=region]]:h-full`). The header's line is drawn inside its
   * cells, so it sticks with them. The header cells stack at --z-sticky, over the rows and any
   * sticky cell (a sticky column's header cell stacks one above it).
   */
  stickyHeader?: boolean
  /**
   * Some cells are sticky="start" (TableHead, TableCell): the body rows rest on the table's surface,
   * so those cells hide what scrolls under them and still take the row's hover and selection.
   */
  stickyColumns?: boolean
  /** Props for the scroll region (role="region"), such as a ref, aria-rowcount's live count or a scroll handler. */
  regionProps?: React.HTMLAttributes<HTMLDivElement> & { ref?: React.Ref<HTMLDivElement> }
}

// The scroll region takes focus so a keyboard can scroll a wide table; its ring is drawn inside
// the region, as ud-table-scroll's is, so the pane's edge never clips it.
// The surface a table sits on (wave 1 issue 3, W3-09): what stays put while the rows scroll, the
// sticky header and the sticky leading columns, takes the fill under the table, so the bare canvas
// shows no white strip. --table-surface is set on the region from where it sits: the canvas
// (--background) by default; the work panel's --card (its --shell-panel) in the operations AppShellPanes;
// --surface-raised in a Dialog, a Sheet or a Drawer; the card's own fill in a Card (--card-fill,
// the panel card in the work panel). Each later context outranks the one before it, so a Card in a
// pane is the card's. A page whose own pane paints another fill sets --table-fill on it, and that
// wins in every context. ud-table-sticky reads the same values.
const surface = [
  "[--table-surface:var(--table-fill,var(--background))]",
  "[:is([data-design=operations],.design-operations)_[data-slot=app-shell-panes]_&]:[--table-surface:var(--table-fill,var(--card))]",
  "[:is([data-slot=dialog-content],[data-slot=sheet-content],[data-slot=drawer-content])_&]:[--table-surface:var(--table-fill,var(--surface-raised))]",
  "[[data-slot=card][data-slot=card][data-slot=card]_&]:[--table-surface:var(--table-fill,var(--card-fill,var(--card)))]",
].join(" ")

// stickyHeader fills the header cells with that surface. It also keeps the header's height clear at
// the top of the region (scroll-padding-top), so a control the keyboard reaches going back up
// scrolls into view below the header, never under it (WCAG 2.4.11, Δ-97).
// stickyColumns (W3-09): TableHead and TableCell with sticky="start" stay at the start while the rest
// scrolls sideways. Body rows then rest on the surface, so the sticky cells inherit an opaque fill
// that still follows the row's hover and selection, and the borders are separate so each sticky cell
// keeps its own row line. DataTable sets it from its columns' meta.
// The region isolates its stacking (as ud-table-scroll does, wave 2 open issue 12): the header's
// --z-sticky orders it over the rows and the sticky cells inside the table, and the whole table stays
// under the page's own sticky bars, the toasts and every popup, whatever their order in the page.
const Table = React.forwardRef<HTMLTableElement, TableProps>(
  ({ className, scrollLabel = "Scrollable table", stickyHeader = false, stickyColumns = false, regionProps, ...props }, ref) => (
    <div
      data-slot="table-container"
      aria-label={scrollLabel}
      role="region"
      tabIndex={0}
      {...regionProps}
      className={cn(
        "relative isolate w-full overflow-x-auto focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[calc(var(--focus-ring-width,2px)*-1)] focus-visible:outline-[color:var(--interactive-focus)]",
        surface,
        stickyHeader && "scroll-pt-[var(--table-head-height,var(--row-height,var(--touch-target-min)))]",
        regionProps?.className,
      )}
    >
      <table
        ref={ref}
        data-slot="table"
        data-sticky-header={stickyHeader || undefined}
        data-sticky-columns={stickyColumns || undefined}
        className={cn(
          "w-full caption-bottom text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)]",
          stickyHeader && "[&>thead>tr>th]:sticky [&>thead>tr>th]:top-0 [&>thead>tr>th]:z-[var(--z-sticky,10)] [&>thead>tr>th]:bg-[var(--table-surface,var(--card-fill,var(--card)))]",
          stickyColumns && "border-separate border-spacing-0 [&>tbody>tr:not([data-state=selected])]:bg-[var(--table-surface,var(--card))]",
          className,
        )}
        {...props}
      />
    </div>
  ),
)
Table.displayName = "Table"

// The one line under the column header, --header-divider, is drawn inside the header cells (an
// inset shadow) rather than as a border, so a sticky header keeps it while the rows scroll.
const TableHeader = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => <thead ref={ref} data-slot="table-header" className={cn("[&>tr>th]:shadow-[inset_0_calc(var(--border-width,1px)*-1)_0_var(--header-divider)]", className)} {...props} />,
)
TableHeader.displayName = "TableHeader"

const TableBody = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => <tbody ref={ref} data-slot="table-body" className={cn(className)} {...props} />,
)
TableBody.displayName = "TableBody"

const TableFooter = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => <tfoot ref={ref} data-slot="table-footer" className={cn("border-t-[length:var(--border-width,1px)] border-[var(--border)] bg-[var(--muted)] font-medium", className)} {...props} />,
)
TableFooter.displayName = "TableFooter"

// No pressed state: a <tr> cannot take focus or a key press, so press styling
// would promise a click the keyboard cannot make. A clickable row is Pressable.
// Hover lights a body row only, as ud-table does: a header or footer row is not something to
// act on, and neither is a group heading. A selected row keeps its selected fill under the
// pointer, and its first cell draws a 2px bar at the row's start, so the selection is more than a
// colour shift. A box-shadow moves no layout. Its tag (a subtle Badge or StatusBadge) sits on --card
// (v5.2.0), as on a ticked ListRow: a tint nearly merged into the selected fill.
// Row lines (D-70): a data table draws --row-divider under every body row but the table's last,
// on the cells, so the line shows with collapsed borders and under a sticky header. A list draws
// none: it is not a Table.
// A group heading (data-row="group") is a body row at the row's height whose one header cell,
// <th scope="rowgroup" colSpan={columns}>, names the rows under it: 12/16, weight 600, quiet text.
// A long or virtual table names its rows for assistive technology: aria-rowcount on Table (every
// row, the header row included) and aria-rowindex on each TableRow (from 1, the header row's), as
// DataTable writes them; both pass through as attributes.
const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
  ({ className, ...props }, ref) => <tr ref={ref} data-slot="table-row" className={cn("min-h-[var(--touch-target-min)] transition-[background-color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] [tbody>&>*]:border-b-[length:var(--row-divider-width,1px)] [tbody>&>*]:border-b-[var(--row-divider)] [tbody:last-of-type>&:last-child>*]:border-b-0 [tbody>&:not([data-state=selected]):not([data-row=group])]:hover:bg-[var(--interactive-hover)] data-[state=selected]:bg-[var(--interactive-selected)] [&[data-state=selected]>:first-child]:shadow-[inset_2px_0_0_var(--interactive-selected-border)] [&[data-state=selected]_[data-slot=badge][data-variant=subtle]]:bg-[var(--card)] [&[data-row=group]>th]:h-[var(--row-height,var(--touch-target-min))] [&[data-row=group]>th]:text-[length:var(--text-xs,0.75rem)] [&[data-row=group]>th]:leading-[var(--text-xs-leading,1rem)] [&[data-row=group]>th]:font-semibold [&[data-row=group]>th]:text-[var(--muted-foreground)]", className)} {...props} />,
)
TableRow.displayName = "TableRow"

// `numeric` marks a column of figures: right-aligned, and rendered by the
// profile's numeric pair (--font-numeric), so figures line up in a column (D-19, D-69).
const numeric = "text-right [font-family:var(--font-numeric)] [font-variant-numeric:var(--font-numeric-variant)]"

export type TableSort = "ascending" | "descending" | "none"

/**
 * A cell that stays at the start while the rest of the row scrolls sideways (W3-09): sticky="start"
 * with its offset from the table's start edge (the widths of the sticky cells before it). It takes
 * its row's fill (Table stickyColumns makes the rows opaque), and a header cell sits over the rows.
 * stickyEdge marks the last sticky cell: a 1px line at its end once the table has scrolled sideways
 * (data-scrolled on the region).
 */
export interface StickyCellProps {
  sticky?: "start"
  /** The start offset, a length: "0px", "2.75rem", or a number of pixels. */
  stickyOffset?: string | number
  stickyEdge?: boolean
}

const stickyCell = "sticky z-[1] [background-color:inherit] [&[data-sticky-edge]]:after:pointer-events-none [&[data-sticky-edge]]:after:absolute [&[data-sticky-edge]]:after:inset-y-0 [&[data-sticky-edge]]:after:right-0 [&[data-sticky-edge]]:after:w-[var(--border-width,1px)] [&[data-sticky-edge]]:after:content-[''] [[data-scrolled]_&[data-sticky-edge]]:after:bg-[var(--border)]"

function stickyProps({ sticky, stickyOffset, stickyEdge }: StickyCellProps, style: React.CSSProperties | undefined) {
  if (sticky !== "start") return { style }
  const offset = typeof stickyOffset === "number" ? `${stickyOffset}px` : (stickyOffset ?? "0px")
  return {
    "data-sticky": "start",
    "data-sticky-edge": stickyEdge ? "" : undefined,
    style: { insetInlineStart: offset, ...style },
  }
}

export interface TableHeadProps extends React.ThHTMLAttributes<HTMLTableCellElement>, StickyCellProps {
  numeric?: boolean
  /** The column's sort order, written as aria-sort on the header cell (left off at "none"). */
  sort?: TableSort
  /** Makes the header a sort control: a ghost button around its label, with the order's arrow. */
  onSort?: () => void
}

const sortIcons = { ascending: ArrowUp, descending: ArrowDown, none: ChevronsUpDown } as const

// A sortable header is a ghost button set flush with its column's text: the arrow after the label,
// before it in a numeric column so the labels line up with the figures. aria-sort tells a screen
// reader the order; the eye gets the arrow and the label in the text colour. Only the sorted
// column carries aria-sort (ARIA 1.2). On a mouse an unsorted column's ⇅ rests hidden and shows on
// the header's hover or focus (v5.2.0 P-08): only the sorted arrow is worth showing at rest. It only
// fades, so the label never moves; touch, which has no hover, keeps it shown.
const unsortedGlyph = "[@media(hover:hover)]:opacity-0 group-hover/head:opacity-100 group-focus-visible/head:opacity-100 transition-opacity duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-standard)]"
const TableHead = React.forwardRef<HTMLTableCellElement, TableHeadProps>(
  ({ children, className, numeric: isNumeric, onSort, sort, sticky, stickyOffset, stickyEdge, style, ...props }, ref) => {
    const sorted = sort === "ascending" || sort === "descending"
    const Icon = sortIcons[sort ?? "none"]
    return (
      <th ref={ref} data-slot="table-head" aria-sort={sorted ? sort : undefined} {...stickyProps({ sticky, stickyOffset, stickyEdge }, style)} className={cn("h-[var(--table-head-height,var(--row-height,var(--touch-target-min)))] px-[var(--cell-padding-x,1rem)] text-left align-middle font-medium text-[var(--muted-foreground)]", isNumeric && "text-right", sticky === "start" && cn(stickyCell, "[thead_&[data-sticky]]:z-[calc(var(--z-sticky,10)+1)] [thead_&[data-sticky]]:bg-[var(--table-surface,var(--card-fill,var(--card)))]"), className)} {...props}>
        {onSort ? (
          <Button type="button" variant="ghost" size="compact" data-sorted={sorted || undefined} onClick={onSort} className={cn("group/head -mx-2 gap-1 px-2 text-[length:inherit] leading-[inherit] text-[var(--muted-foreground)] data-[sorted]:text-[var(--foreground)]", isNumeric && "flex-row-reverse")}>
            {children}
            <Icon className={cn("size-4 shrink-0", !sorted && unsortedGlyph)} aria-hidden="true" />
          </Button>
        ) : (
          children
        )}
      </th>
    )
  },
)
TableHead.displayName = "TableHead"

export interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement>, StickyCellProps {
  numeric?: boolean
}

const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(
  ({ className, numeric: isNumeric, sticky, stickyOffset, stickyEdge, style, ...props }, ref) => (
    <td ref={ref} data-slot="table-cell" {...stickyProps({ sticky, stickyOffset, stickyEdge }, style)} className={cn("h-[var(--row-height,var(--touch-target-min))] px-[var(--cell-padding-x,1rem)] py-[var(--cell-padding-y,var(--surface-padding,1rem))] align-middle", isNumeric && numeric, sticky === "start" && stickyCell, className)} {...props} />
  ),
)
TableCell.displayName = "TableCell"

// The caption starts at the table's start (v5.2.0, Q-12): centred, it centred on the whole table, off
// screen when a phone scrolls the table sideways.
const TableCaption = React.forwardRef<HTMLTableCaptionElement, React.HTMLAttributes<HTMLTableCaptionElement>>(
  ({ className, ...props }, ref) => <caption ref={ref} data-slot="table-caption" className={cn("mt-4 text-start text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)]", className)} {...props} />,
)
TableCaption.displayName = "TableCaption"

export { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow }
