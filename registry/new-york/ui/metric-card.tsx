"use client"

import * as React from "react"
import { ArrowDown, ArrowUp, Minus } from "lucide-react"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import {
  METRIC_DEFAULT_TREND,
  METRIC_TREND_WORDS as SHARED_TREND_WORDS,
  type MetricLanguage,
  type MetricTone,
  type MetricTrend,
} from "@/components/ui/metric-core"
import { cn } from "@/lib/utils"

// The tones, directions and words live in metric-core.ts (v5.1.0, Δ-284), which the static twin
// ud-metric-card reads too; they are re-exported here, so an import from metric-card keeps working.
export type { MetricLanguage, MetricTone, MetricTrend }

/** The word a screen reader hears for the direction, before the change (Δ-146). */
export const METRIC_TREND_WORDS: Record<MetricLanguage, Record<MetricTrend, string>> = SHARED_TREND_WORDS

/** The language of the words: the nearest lang above the element, else <html lang>. English when it starts with "en". */
export function metricLanguage(from?: Element | null): MetricLanguage {
  if (typeof document === "undefined") return "fr"
  const lang = from?.closest("[lang]")?.getAttribute("lang") ?? document.documentElement.lang ?? ""
  return /^en/i.test(lang) ? "en" : "fr"
}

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
  /** The language of the direction word, over the nearest lang. */
  lang?: MetricLanguage
  /** Any direction word, over the language's ("hausse", "baisse", "stable"). */
  words?: Partial<Record<MetricTrend, string>>
}

// Tone lives in the content (D-71): the card is a plain Card in both profiles, and the change is
// drawn in the metric tone with its sign and an arrow, so it never relies on colour alone (ban 11).
// The arrow says which way the figure moved and the tone whether that is good: fewer defects is a
// positive change with a down arrow. The arrow is decoration to a screen reader, so a word only it
// hears says the direction first (Kaleb, 2026-12-12: "Arrow plus hidden word (Recommended)"; Δ-146):
// "hausse", "baisse" or "stable", in English "up", "down" or "no change", after the nearest lang.
const changeTones: Record<MetricTone, string> = {
  positive: "text-[var(--metric-positive-foreground)]",
  negative: "text-[var(--metric-negative-foreground)]",
  neutral: "text-[var(--metric-neutral-foreground)]",
}
// v5.2.0 (P-02, Q-01, Δ-306 proposed): the root carries data-metric. Inside a card or a MetricGroup the
// card is a flat figure, with no fill, edge, corners or shadow (D-71: no card inside a card); the
// rule is ud-metric-group's, in css/components.css, which the token stylesheet carries. The figure is
// the page title's size at most 24px, min(--text-h1, 1.5rem): 20px in operations, where a fixed 24px was
// larger than the page's own h1, and 24px in presentation as before. A figure longer than its cell
// wraps inside it (ban 29).
const trendOf = METRIC_DEFAULT_TREND
const arrows = { up: ArrowUp, down: ArrowDown, flat: Minus } as const

const MetricCard = React.forwardRef<HTMLDivElement, MetricCardProps>(
  ({ change, className, detail, label, lang, tone = "neutral", trend, value, words: wordsProp, ...props }, ref) => {
    const own = React.useRef<HTMLDivElement | null>(null)
    const [language, setLanguage] = React.useState<MetricLanguage>(lang ?? "fr")
    React.useEffect(() => {
      setLanguage(lang ?? metricLanguage(own.current))
    }, [lang])
    const setRef = (node: HTMLDivElement | null) => {
      own.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    }
    const direction = trend ?? trendOf[tone]
    const Arrow = arrows[direction]
    const word = { ...METRIC_TREND_WORDS[language], ...wordsProp }[direction]
    const hasChange = change != null && change !== ""
    return (
      <Card ref={setRef} data-tone={tone} data-metric="" className={cn(className)} {...props}>
        <CardHeader className="pb-2"><p data-slot="metric-card-label" className="text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] font-medium text-[var(--muted-foreground)]">{label}</p></CardHeader>
        <CardContent>
          <p data-slot="metric-card-value" className="[font-family:var(--font-numeric)] [font-variant-numeric:var(--font-numeric-variant)] text-[length:min(var(--text-h1,1.5rem),1.5rem)] leading-[min(calc(var(--text-h1,1.5rem)*1.4),2rem)] font-semibold [overflow-wrap:anywhere]">{value}</p>
          {hasChange || detail ? (
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)]">
              {hasChange ? (
                <div data-slot="metric-card-change" data-trend={direction} className={cn("inline-flex items-center gap-1 [font-family:var(--font-numeric)] [font-variant-numeric:var(--font-numeric-variant)] font-medium", changeTones[tone])}>
                  <Arrow className="size-4 shrink-0" aria-hidden="true" />
                  <span data-slot="metric-card-trend" className="sr-only">{`${word} `}</span>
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
