import * as React from "react"

import { cn } from "@/lib/utils"

export interface TableProps extends React.HTMLAttributes<HTMLTableElement> {
  /** Accessible name for the scroll region. English by default: pass the interface's language (fr-CA first). */
  scrollLabel?: string
}

const Table = React.forwardRef<HTMLTableElement, TableProps>(
  ({ className, scrollLabel = "Scrollable table", ...props }, ref) => (
    <div data-slot="table-container" aria-label={scrollLabel} className="relative w-full overflow-x-auto" role="region" tabIndex={0}>
      <table ref={ref} data-slot="table" className={cn("w-full caption-bottom text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)]", className)} {...props} />
    </div>
  ),
)
Table.displayName = "Table"

const TableHeader = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => <thead ref={ref} data-slot="table-header" className={cn("[&_tr]:border-b-[length:var(--border-width,1px)] [&_tr]:border-[var(--border)]", className)} {...props} />,
)
TableHeader.displayName = "TableHeader"

const TableBody = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => <tbody ref={ref} data-slot="table-body" className={cn("[&_tr:last-child]:border-0", className)} {...props} />,
)
TableBody.displayName = "TableBody"

const TableFooter = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => <tfoot ref={ref} data-slot="table-footer" className={cn("border-t-[length:var(--border-width,1px)] border-[var(--border)] bg-[var(--muted)] font-medium", className)} {...props} />,
)
TableFooter.displayName = "TableFooter"

// No pressed state: a <tr> cannot take focus or a key press, so press styling
// would promise a click the keyboard cannot make. A clickable row is Pressable.
// Hover lights a body row only, as ud-table does: a header or footer row is not something to
// act on, and the header's muted text on the hover fill falls under 4.5:1. A selected row keeps
// its selected fill under the pointer, and its first cell draws a 2px bar at the row's start, so
// the selection is more than a colour shift. A box-shadow moves no layout.
const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
  ({ className, ...props }, ref) => <tr ref={ref} data-slot="table-row" className={cn("min-h-[var(--touch-target-min)] border-b-[length:var(--border-width,1px)] border-[var(--border)] transition-[background-color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] [tbody>&:not([data-state=selected])]:hover:bg-[var(--interactive-hover)] data-[state=selected]:bg-[var(--interactive-selected)] [&[data-state=selected]>:first-child]:shadow-[inset_2px_0_0_var(--interactive-selected-border)]", className)} {...props} />,
)
TableRow.displayName = "TableRow"

// `numeric` marks a column of figures: right-aligned, and rendered by the
// profile's numeric pair, so operations columns are tabular mono (D-19).
const numeric = "text-right [font-family:var(--font-numeric)] [font-variant-numeric:var(--font-numeric-variant)]"

const TableHead = React.forwardRef<HTMLTableCellElement, React.ThHTMLAttributes<HTMLTableCellElement> & { numeric?: boolean }>(
  ({ className, numeric: isNumeric, ...props }, ref) => <th ref={ref} data-slot="table-head" className={cn("h-[var(--table-head-height,var(--row-height,var(--touch-target-min)))] px-[var(--cell-padding-x,1rem)] text-left align-middle font-medium text-[var(--muted-foreground)]", isNumeric && "text-right", className)} {...props} />,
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
