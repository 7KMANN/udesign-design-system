import * as React from "react"

import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

// MetricGroup (v5.2.0, Q-01 and P-02, Δ-306 proposed): several figures read together, in one surface,
// parted by 1px lines. Two or more figures side by side are a MetricGroup; a lone figure may be a
// MetricCard. Kaleb on Boutique's eight figures in one card: "each items don't have seperation is
// that our design system like that no outline or whatsoever". The tools each drew it their own way
// (tiles, a strip, loose figures); this is the one way.
//
//   <MetricGroup aria-label="Sommaire">
//     <MetricCard label="Personnes" value="24" />
//     <MetricCard label="Commandes envoyées" value="18" />
//     <MetricCard label="Pièces commandées" value="212" />
//   </MetricGroup>
//
// - One surface: on the panel it is itself one card (it renders Card, and keeps its slot, "card",
//   with data-metric-group); inside a card it takes that card's fill, with no border, corners or
//   shadow of its own (D-71: no card inside a card). Put it straight in the Card, after the
//   CardHeader, or in CardContent: either way the first figure lines up with the card's title.
// - Each child is a cell: --surface-padding all round, the MetricCard in it a flat figure (no fill,
//   no padding of its own). A child that wraps a MetricCard (a Pressable, for a figure that opens
//   something) is the cell, and the figure inside it is flat too.
// - Cells by the room the group has (a container query, not the screen): one to a row under 20rem,
//   two from 20rem, four from 40rem; a group that fills one row shares it (three figures are three
//   thirds). A 1px --row-divider between columns and between rows, never on the outer edge and never
//   under an empty cell.
// - The look is the static twin's, ud-metric-group in dist/tokens.css (css/components.css), so a page
//   that renders MetricGroup links the token stylesheet, as it does for EmptyState and RecordLayout.
//   udStatic.markup.metricGroup and the Python metric_group write the same group for a static page.
// - role="group" by default, so its aria-label names it; a caller may pass another role.

export type MetricGroupProps = React.HTMLAttributes<HTMLDivElement>

const MetricGroup = React.forwardRef<HTMLDivElement, MetricGroupProps>(({ className, role = "group", ...props }, ref) => (
  <Card ref={ref} role={role} data-metric-group="" className={cn("ud-metric-group", className)} {...props} />
))
MetricGroup.displayName = "MetricGroup"

export { MetricGroup }
