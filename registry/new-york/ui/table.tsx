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
}

// The scroll region takes focus so a keyboard can scroll a wide table; its ring is drawn inside
// the region, as ud-table-scroll's is, so the pane's edge never clips it.
// stickyHeader fills the header cells with the surface they sit on: --card-fill inside a Card (its
// own fill, the canvas tone in the work panel), --card elsewhere. It also keeps the header's height
// clear at the top of the region (scroll-padding-top), so a control the keyboard reaches going back
// up scrolls into view below the header, never under it (WCAG 2.4.11, Δ-97).
// The region isolates its stacking (as ud-table-scroll does): the header's --z-sticky orders it over
// the rows inside the table, and the whole table stays under the page's own sticky bars, the toasts
// and every popup, whatever their order in the page.
const Table = React.forwardRef<HTMLTableElement, TableProps>(
  ({ className, scrollLabel = "Scrollable table", stickyHeader = false, ...props }, ref) => (
    <div
      data-slot="table-container"
      aria-label={scrollLabel}
      className={cn(
        "relative isolate w-full overflow-x-auto focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[calc(var(--focus-ring-width,2px)*-1)] focus-visible:outline-[color:var(--interactive-focus)]",
        stickyHeader && "scroll-pt-[var(--table-head-height,var(--row-height,var(--touch-target-min)))]",
      )}
      role="region"
      tabIndex={0}
    >
      <table
        ref={ref}
        data-slot="table"
        data-sticky-header={stickyHeader || undefined}
        className={cn(
          "w-full caption-bottom text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)]",
          stickyHeader && "[&>thead>tr>th]:sticky [&>thead>tr>th]:top-0 [&>thead>tr>th]:z-[var(--z-sticky,10)] [&>thead>tr>th]:bg-[var(--card-fill,var(--card))]",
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
// colour shift. A box-shadow moves no layout.
// Row lines (D-70): a data table draws --row-divider under every body row but the table's last,
// on the cells, so the line shows with collapsed borders and under a sticky header. A list draws
// none: it is not a Table.
// A group heading (data-row="group") is a body row at the row's height whose one header cell,
// <th scope="rowgroup" colSpan={columns}>, names the rows under it: 12/16, weight 600, quiet text.
const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
  ({ className, ...props }, ref) => <tr ref={ref} data-slot="table-row" className={cn("min-h-[var(--touch-target-min)] transition-[background-color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] [tbody>&>*]:border-b-[length:var(--row-divider-width,1px)] [tbody>&>*]:border-b-[var(--row-divider)] [tbody:last-of-type>&:last-child>*]:border-b-0 [tbody>&:not([data-state=selected]):not([data-row=group])]:hover:bg-[var(--interactive-hover)] data-[state=selected]:bg-[var(--interactive-selected)] [&[data-state=selected]>:first-child]:shadow-[inset_2px_0_0_var(--interactive-selected-border)] [&[data-row=group]>th]:h-[var(--row-height,var(--touch-target-min))] [&[data-row=group]>th]:text-[length:var(--text-xs,0.75rem)] [&[data-row=group]>th]:leading-[var(--text-xs-leading,1rem)] [&[data-row=group]>th]:font-semibold [&[data-row=group]>th]:text-[var(--muted-foreground)]", className)} {...props} />,
)
TableRow.displayName = "TableRow"

// `numeric` marks a column of figures: right-aligned, and rendered by the
// profile's numeric pair (--font-numeric), so figures line up in a column (D-19, D-69).
const numeric = "text-right [font-family:var(--font-numeric)] [font-variant-numeric:var(--font-numeric-variant)]"

export type TableSort = "ascending" | "descending" | "none"

export interface TableHeadProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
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
// column carries aria-sort (ARIA 1.2).
const TableHead = React.forwardRef<HTMLTableCellElement, TableHeadProps>(
  ({ children, className, numeric: isNumeric, onSort, sort, ...props }, ref) => {
    const sorted = sort === "ascending" || sort === "descending"
    const Icon = sortIcons[sort ?? "none"]
    return (
      <th ref={ref} data-slot="table-head" aria-sort={sorted ? sort : undefined} className={cn("h-[var(--table-head-height,var(--row-height,var(--touch-target-min)))] px-[var(--cell-padding-x,1rem)] text-left align-middle font-medium text-[var(--muted-foreground)]", isNumeric && "text-right", className)} {...props}>
        {onSort ? (
          <Button type="button" variant="ghost" size="compact" data-sorted={sorted || undefined} onClick={onSort} className={cn("-mx-2 gap-1 px-2 text-[length:inherit] leading-[inherit] text-[var(--muted-foreground)] data-[sorted]:text-[var(--foreground)]", isNumeric && "flex-row-reverse")}>
            {children}
            <Icon className="size-4 shrink-0" aria-hidden="true" />
          </Button>
        ) : (
          children
        )}
      </th>
    )
  },
)
TableHead.displayName = "TableHead"

const TableCell = React.forwardRef<HTMLTableCellElement, React.TdHTMLAttributes<HTMLTableCellElement> & { numeric?: boolean }>(
  ({ className, numeric: isNumeric, ...props }, ref) => <td ref={ref} data-slot="table-cell" className={cn("h-[var(--row-height,var(--touch-target-min))] px-[var(--cell-padding-x,1rem)] py-[var(--cell-padding-y,var(--surface-padding,1rem))] align-middle", isNumeric && numeric, className)} {...props} />,
)
TableCell.displayName = "TableCell"

const TableCaption = React.forwardRef<HTMLTableCaptionElement, React.HTMLAttributes<HTMLTableCaptionElement>>(
  ({ className, ...props }, ref) => <caption ref={ref} data-slot="table-caption" className={cn("mt-4 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)]", className)} {...props} />,
)
TableCaption.displayName = "TableCaption"

export { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow }
