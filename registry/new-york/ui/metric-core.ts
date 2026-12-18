// The metric card's core (v5.1.0, Δ-284 proposed): no React, so MetricCard and its static twin,
// ud-metric-card in dist/ud-static.js, read the same tones, directions and words. MetricCard
// re-exports each name, so an import from "@/components/ui/metric-card" keeps working.

/** Whether the change is good (positive), bad (negative) or neither. Colours the change, never the card (D-71). */
export type MetricTone = "positive" | "negative" | "neutral"
/** Which way the figure moved. */
export type MetricTrend = "up" | "down" | "flat"
export type MetricLanguage = "fr" | "en"

/** The word a screen reader hears for the direction, before the change (Δ-146). */
export const METRIC_TREND_WORDS: Record<MetricLanguage, Record<MetricTrend, string>> = {
  fr: { up: "hausse", down: "baisse", flat: "stable" },
  en: { up: "up", down: "down", flat: "no change" },
}

/** The direction a tone takes when none is given: positive up, negative down, neutral flat. */
export const METRIC_DEFAULT_TREND: Record<MetricTone, MetricTrend> = { positive: "up", negative: "down", neutral: "flat" }
