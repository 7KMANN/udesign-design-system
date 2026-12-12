import * as React from "react"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export type MetricTone = "positive" | "negative" | "neutral"

export interface MetricCardProps extends React.HTMLAttributes<HTMLDivElement> {
  detail?: React.ReactNode
  label: React.ReactNode
  tone?: MetricTone
  value: React.ReactNode
}

const metricTones: Record<MetricTone, string> = {
  positive: "border-[var(--metric-positive-border)] bg-[var(--metric-positive-surface)] text-[var(--metric-positive-foreground)]",
  negative: "border-[var(--metric-negative-border)] bg-[var(--metric-negative-surface)] text-[var(--metric-negative-foreground)]",
  neutral: "border-[var(--metric-neutral-border)] bg-[var(--metric-neutral-surface)] text-[var(--metric-neutral-foreground)]",
}

const MetricCard = React.forwardRef<HTMLDivElement, MetricCardProps>(
  ({ className, detail, label, tone = "neutral", value, ...props }, ref) => (
    <Card ref={ref} data-tone={tone} className={cn(metricTones[tone], className)} {...props}>
      <CardHeader className="pb-2"><p data-slot="metric-card-label" className="text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] font-medium">{label}</p></CardHeader>
      <CardContent>
        <p data-slot="metric-card-value" className="[font-family:var(--font-numeric)] [font-variant-numeric:var(--font-numeric-variant)] text-2xl font-semibold">{value}</p>
        {detail ? <div data-slot="metric-card-detail" className="mt-1 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)]">{detail}</div> : null}
      </CardContent>
    </Card>
  ),
)
MetricCard.displayName = "MetricCard"

export { MetricCard }
