// Metric card for static pages (v5.1.0, Δ-284 proposed): the twin of the registry's MetricCard, on
// ud-card, with the tones, directions and words of registry/new-york/ui/metric-core.ts. One figure and
// its change: the change in its metric tone (data-tone) with its sign, an arrow (lucide's arrow-up,
// arrow-down or minus, ISC licence, Lucide Icons and Contributors) that a screen reader skips, and the
// direction word it hears instead (Δ-146). The card carries no tone fill or border (D-71). Markup only:
// it needs no script. py/udstatic/metric_card.py writes the same bytes.
//
//   <div class="ud-card ud-metric-card" data-tone="positive"><p class="ud-metric-card-label">Commandes</p><p class="ud-metric-card-value">48</p><div class="ud-metric-card-change" data-tone="positive" data-trend="up"><svg ...></svg><span class="ud-metric-card-trend">hausse </span>+8</div><div class="ud-metric-card-detail">depuis lundi</div></div>

import { METRIC_DEFAULT_TREND, METRIC_TREND_WORDS, type MetricTone, type MetricTrend } from "../../registry/new-york/ui/metric-core"
import { attr, esc, type StaticLanguage } from "./html"

export interface MetricCardOptions {
  label: string
  /** The figure, as the page writes it: "48", "1 240", "91 %". */
  value: string | number
  /** The change, with its sign: "+8", "−3 %". None, or "", draws no change. */
  change?: string | number
  /** Whether the change is good (positive), bad (negative) or neither; neutral by default. */
  tone?: MetricTone
  /** Which way the figure moved; by default the tone's (positive up, negative down, neutral flat). */
  trend?: MetricTrend
  /** Context in quiet text: "depuis lundi". */
  detail?: string
  lang?: StaticLanguage
}

const PATHS: Record<MetricTrend, string> = {
  up: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
  down: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
  flat: '<path d="M5 12h14"/>',
}

/** The card as a string. */
export function markup(options: MetricCardOptions): string {
  const tone = options.tone ?? "neutral"
  const trend = options.trend ?? METRIC_DEFAULT_TREND[tone]
  const words = METRIC_TREND_WORDS[options.lang ?? "fr"]
  const change =
    options.change === undefined || options.change === null || options.change === ""
      ? ""
      : `<div class="ud-metric-card-change"${attr("data-tone", tone)}${attr("data-trend", trend)}><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[trend]}</svg><span class="ud-metric-card-trend">${esc(words[trend])} </span>${esc(options.change)}</div>`
  const detail = options.detail ? `<div class="ud-metric-card-detail">${esc(options.detail)}</div>` : ""
  return `<div class="ud-card ud-metric-card"${attr("data-tone", tone)}><p class="ud-metric-card-label">${esc(options.label)}</p><p class="ud-metric-card-value">${esc(options.value)}</p>${change}${detail}</div>`
}

// Metric group (v5.2.0, Q-01, Δ-306 proposed): the twin of MetricGroup. Several figures read together,
// in one surface parted by 1px lines (ud-metric-group in css/components.css): two or more figures
// side by side are a group, a lone figure may be a card. Markup only. The group's language reaches
// every card that does not set its own. py/udstatic/metric_card.py's metric_group writes the same bytes.
//
//   <div class="ud-card ud-metric-group" role="group" aria-label="Sommaire"><div class="ud-card ud-metric-card" data-tone="neutral">…</div>…</div>

export interface MetricGroupOptions {
  /** The figures, in order: each what markup() takes. */
  metrics: MetricCardOptions[]
  /** What the figures are, read as the group's name: "Sommaire". */
  label?: string
  lang?: StaticLanguage
}

/** The group as a string. */
export function groupMarkup(options: MetricGroupOptions): string {
  const cards = options.metrics.map((metric) => markup({ ...metric, lang: metric.lang ?? options.lang })).join("")
  return `<div class="ud-card ud-metric-group" role="group"${attr("aria-label", options.label)}>${cards}</div>`
}
