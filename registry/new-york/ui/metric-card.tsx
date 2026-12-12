import * as React from "react"
import { ArrowDown, ArrowUp, Minus } from "lucide-react"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export type MetricTone = "positive" | "negative" | "neutral"
export type MetricTrend = "up" | "down" | "flat"

export interface MetricCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The change, with its sign: "+8", "−3 %", "0". Drawn in the metric tone beside its arrow. */
  change?: React.ReactNode
  /** Context for the figure or its change, in quiet text: "from last week". */
  detail?: React.ReactNode
  label: React.ReactNode
  /** Whether the change is good (positive), bad (negative) or neither. Colours the change, never the card. */
  tone?: MetricTone
  /** Which way the figure moved. Defaults from the tone: positive up, negative down, neutral flat. */
  trend?: MetricTrend
  value: React.ReactNode
}

// Tone lives in the content (D-71): the card is a plain Card in both profiles, and the change is
// drawn in the metric tone with its sign and an arrow, so it never relies on colour alone (ban 11).
// The arrow says which way the figure moved and the tone whether that is good: fewer defects is a
// positive change with a down arrow.
const changeTones: Record<MetricTone, string> = {
  positive: "text-[var(--metric-positive-foreground)]",
  negative: "text-[var(--metric-negative-foreground)]",
  neutral: "text-[var(--metric-neutral-foreground)]",
}
const trendOf: Record<MetricTone, MetricTrend> = { positive: "up", negative: "down", neutral: "flat" }
const arrows = { up: ArrowUp, down: ArrowDown, flat: Minus } as const

const MetricCard = React.forwardRef<HTMLDivElement, MetricCardProps>(
  ({ change, className, detail, label, tone = "neutral", trend, value, ...props }, ref) => {
    const direction = trend ?? trendOf[tone]
    const Arrow = arrows[direction]
    const hasChange = change != null && change !== ""
    return (
      <Card ref={ref} data-tone={tone} className={cn(className)} {...props}>
        <CardHeader className="pb-2"><p data-slot="metric-card-label" className="text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] font-medium text-[var(--muted-foreground)]">{label}</p></CardHeader>
        <CardContent>
          <p data-slot="metric-card-value" className="[font-family:var(--font-numeric)] [font-variant-numeric:var(--font-numeric-variant)] text-2xl font-semibold">{value}</p>
          {hasChange || detail ? (
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)]">
              {hasChange ? (
                <div data-slot="metric-card-change" data-trend={direction} className={cn("inline-flex items-center gap-1 [font-family:var(--font-numeric)] [font-variant-numeric:var(--font-numeric-variant)] font-medium", changeTones[tone])}>
                  <Arrow className="size-4 shrink-0" aria-hidden="true" />
                  {change}
                </div>
              ) : null}
              {detail ? <div data-slot="metric-card-detail" className="text-[var(--muted-foreground)]">{detail}</div> : null}
            </div>
          ) : null}
        </CardContent>
      </Card>
    )
  },
)
MetricCard.displayName = "MetricCard"

export { MetricCard }
