"use client"

import * as React from "react"
import { Slider as SliderPrimitive } from "@base-ui/react/slider"

import { cn } from "@/lib/utils"

export interface SliderProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "dir" | "onChange"> {
  /** The thumbs' values, one number per thumb, as in v4. */
  value?: number[]
  defaultValue?: number[]
  /** Each move, with the values as an array. Base UI's details come second. */
  onValueChange?: (value: number[], details: SliderPrimitive.Root.ChangeEventDetails) => void
  /** The end of a drag or a key press (v4's onValueCommit). */
  onValueCommitted?: (value: number[], details: SliderPrimitive.Root.CommitEventDetails) => void
  min?: number
  max?: number
  step?: number
  /** Page Up, Page Down and Shift with an arrow: 10 steps by default, as Radix's were. */
  largeStep?: number
  minStepsBetweenValues?: number
  orientation?: "horizontal" | "vertical"
  disabled?: boolean
  name?: string
  "aria-valuetext"?: string
}

// On Base UI's Slider since v5.0.0 (W5-07, D-109, Δ-222). The values stay arrays, one per thumb.
// Each thumb holds a native <input type="range"> that takes the focus and the keys, so the focus
// ring is drawn on the thumb while its input shows a keyboard focus. The thumb sits inside the track
// (Base UI positions it there) and keeps inside its ends, as Radix's did (thumbAlignment "edge").
// The fill spans the value itself, from min (or the first thumb of a range) to the value, as Radix's
// Range did. With the thumbs held inside the track (thumbAlignment "edge"), Base UI's own fill runs
// between the thumbs' centres, which would show a stub of fill at min and a gap of track at max.
function rangeStyle(state: SliderPrimitive.Indicator.State): React.CSSProperties {
  const at = (value: number) => ((value - state.min) / (state.max - state.min)) * 100
  const start = state.values.length > 1 ? at(state.values[0]) : 0
  const end = at(state.values[state.values.length - 1])
  return { insetInlineStart: `${start}%`, width: `${end - start}%` }
}

const Slider = React.forwardRef<HTMLDivElement, SliderProps>(
  (
    { className, value, defaultValue, min = 0, max = 100, step = 1, largeStep, onValueChange, onValueCommitted, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, "aria-valuetext": ariaValueText, ...props },
    ref,
  ) => {
    const thumbValues = value ?? defaultValue ?? [min]
    return (
      <SliderPrimitive.Root
        ref={ref}
        data-slot="slider"
        value={value}
        // With neither given, one thumb at min, as Radix's default; an array keeps the callbacks on arrays.
        defaultValue={value === undefined ? (defaultValue ?? [min]) : undefined}
        min={min}
        max={max}
        step={step}
        largeStep={largeStep ?? step * 10}
        thumbAlignment="edge"
        onValueChange={onValueChange ? (next, details) => onValueChange(Array.isArray(next) ? [...next] : [next], details) : undefined}
        onValueCommitted={onValueCommitted ? (next, details) => onValueCommitted(Array.isArray(next) ? [...next] : [next], details) : undefined}
        className={cn("relative w-full touch-none select-none data-[disabled]:cursor-not-allowed", className)}
        {...props}
      >
        <SliderPrimitive.Control data-slot="slider-control" className="relative flex w-full cursor-pointer items-center data-[disabled]:cursor-not-allowed">
          <SliderPrimitive.Track data-slot="slider-track" className="h-1.5 w-full grow rounded-full bg-[var(--border)]">
            <SliderPrimitive.Indicator data-slot="slider-range" style={rangeStyle} className="h-full rounded-full bg-[var(--interactive-selected-border)] data-[disabled]:bg-[var(--interactive-disabled-foreground)]" />
            {thumbValues.map((_, index) => (
              <SliderPrimitive.Thumb
                key={index}
                index={index}
                data-slot="slider-thumb"
                aria-label={ariaLabel}
                aria-labelledby={ariaLabelledBy}
                aria-valuetext={ariaValueText}
                className="group flex size-[var(--touch-target-min)] cursor-pointer items-center justify-center rounded-full [outline:2px_solid_transparent] has-[:focus-visible]:outline has-[:focus-visible]:outline-[length:var(--focus-ring-width,2px)] has-[:focus-visible]:outline-offset-[length:var(--focus-ring-offset,2px)] has-[:focus-visible]:outline-[color:var(--interactive-focus)] data-[disabled]:cursor-not-allowed"
              >
                <span className="pointer-events-none block size-5 rounded-full border border-[var(--muted-foreground)] bg-[var(--background)] [box-shadow:var(--shadow-1)] transition-[transform,scale,background-color,border-color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] group-active:scale-[var(--motion-press-scale)] group-active:bg-[var(--interactive-pressed)] [.group[data-disabled]_&]:scale-100 [.group[data-disabled]_&]:border-[var(--interactive-disabled-foreground)] [.group[data-disabled]_&]:bg-[var(--interactive-disabled)]" />
              </SliderPrimitive.Thumb>
            ))}
          </SliderPrimitive.Track>
        </SliderPrimitive.Control>
      </SliderPrimitive.Root>
    )
  },
)
Slider.displayName = "Slider"

export { Slider }
