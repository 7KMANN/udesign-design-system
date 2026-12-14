import * as React from "react"

import { cn } from "@/lib/utils"

// Progress (roadmap spec 22, D-95 proposed): how far a known amount of work has gone, as a bar, with
// the value in words for a screen reader, the React twin of ud-progress (D-74).
//
//   <Progress value={18} max={24} label="Tailles reçues" valueText="18 tailles reçues sur 24" />
//   <Progress label="Envoi de maquette.pdf" />              // no value: the length is not known yet
//
// - role="progressbar" with aria-valuemin 0, aria-valuemax and aria-valuenow; valueText becomes
//   aria-valuetext ("3 of 5 steps"), so the number is said in words, never by the bar alone (ban 11).
// - Without a value it is indeterminate: no aria-valuenow, aria-busy, and a short fill that travels
//   the track on --motion-loop-spin; under reduced motion it rests as a full, faded fill.
// - The track and its fill are the Slider's roles (--border, --interactive-selected-border): the fill
//   reads 3:1 on its track and on the page (tests/contrast.test.mjs). The fill moves on
//   --motion-duration-standard.
// - No Base UI: it renders the static twin's classes (ud-progress, ud-progress-indicator), so both
//   read one stylesheet in dist/tokens.css. In core.
// - A wait inside a control (a button, a field) is a Spinner in that control, never a bar.

export interface ProgressProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** How much is done, from 0 to max. Leave it out while the amount is not known. */
  value?: number | null
  /** The whole amount: 100 by default. */
  max?: number
  /** The bar's name, when no visible text names it (aria-labelledby otherwise). */
  label?: string
  /** The value in words: "18 tailles reçues sur 24". */
  valueText?: string
}

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(({ className, label, max = 100, style, value, valueText, ...props }, ref) => {
  const whole = Number.isFinite(max) && max > 0 ? max : 100
  const known = typeof value === "number" && Number.isFinite(value)
  const now = known ? Math.min(whole, Math.max(0, value)) : undefined
  return (
    <div
      ref={ref}
      data-slot="progress"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={whole}
      aria-valuenow={now}
      aria-valuetext={valueText}
      aria-busy={known ? undefined : true}
      data-indeterminate={known ? undefined : ""}
      className={cn("ud-progress", className)}
      style={style}
      {...props}
    >
      <div data-slot="progress-indicator" className="ud-progress-indicator" style={known ? { inlineSize: `${((now as number) / whole) * 100}%` } : undefined} />
    </div>
  )
})
Progress.displayName = "Progress"

export { Progress }
