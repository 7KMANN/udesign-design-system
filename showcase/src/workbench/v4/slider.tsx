// Frozen v4.3.0 copy of registry/new-york/ui/slider.tsx on Radix, taken with git show at wave 5 slice 1 (W5-05,
// Δ-221). The workbench compare block draws it beside the v5 part on Base UI. Never edit it; it goes
// after Kaleb's approval, in v5.1.0, with the Radix devDependencies.
"use client"

import * as React from "react"
import * as SliderPrimitive from "@radix-ui/react-slider"

import { cn } from "@/lib/utils"

const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>
>(({ className, value, defaultValue, min = 0, max = 100, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, "aria-valuetext": ariaValueText, ...props }, ref) => {
  const thumbValues = value ?? defaultValue ?? [min]
  return (
    <SliderPrimitive.Root
      ref={ref}
      data-slot="slider"
      value={value}
      defaultValue={defaultValue}
      min={min}
      max={max}
      className={cn(
        "relative flex w-full cursor-pointer touch-none select-none items-center data-[disabled]:cursor-not-allowed",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track data-slot="slider-track" className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-[var(--border)]">
        <SliderPrimitive.Range data-slot="slider-range" className="absolute h-full rounded-full bg-[var(--interactive-selected-border)] data-[disabled]:bg-[var(--interactive-disabled-foreground)]" />
      </SliderPrimitive.Track>
      {thumbValues.map((_, index) => (
        <SliderPrimitive.Thumb
          key={index}
          data-slot="slider-thumb"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-valuetext={ariaValueText}
          className="group relative flex size-[var(--touch-target-min)] cursor-pointer items-center justify-center rounded-full [outline:2px_solid_transparent] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)] focus-visible:outline-[color:var(--interactive-focus)] data-[disabled]:cursor-not-allowed"
        >
          <span className="pointer-events-none block size-5 rounded-full border border-[var(--muted-foreground)] bg-[var(--background)] [box-shadow:var(--shadow-1)] transition-[transform,scale,background-color,border-color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] group-active:scale-[var(--motion-press-scale)] group-active:bg-[var(--interactive-pressed)] [.group[data-disabled]_&]:scale-100 [.group[data-disabled]_&]:border-[var(--interactive-disabled-foreground)] [.group[data-disabled]_&]:bg-[var(--interactive-disabled)]" />
        </SliderPrimitive.Thumb>
      ))}
    </SliderPrimitive.Root>
  )
})
Slider.displayName = SliderPrimitive.Root.displayName

export { Slider }
