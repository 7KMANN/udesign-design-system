// Frozen v4.3.0 copy of registry/new-york/ui/checkbox.tsx on Radix, taken with git show at wave 5 slice 1 (W5-05,
// Δ-221). The workbench compare block draws it beside the v5 part on Base UI. Never edit it; it goes
// after Kaleb's approval, in v5.1.0, with the Radix devDependencies.
"use client"

import * as React from "react"
import * as CheckboxPrimitive from "@radix-ui/react-checkbox"
import { Check, Minus } from "lucide-react"

import { cn } from "@/lib/utils"

// Three steps on the box (W1-23): rest, hover and pressed. An empty box sits in the canvas tone
// (--background), so it hovers to the canvas ladder's step, which shows in the work panel too, where
// the panel's own hover equals the canvas; a checked box steps --primary, --primary-hover,
// --primary-pressed, as the accent Button does. Hover is only for an enabled box that is not being
// pressed, so it never hides the press or the disabled look, and only an enabled box presses: a
// disabled one shows not-allowed and keeps its look.
const Checkbox = React.forwardRef<React.ElementRef<typeof CheckboxPrimitive.Root>, React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>>(
  ({ className, ...props }, ref) => (
    <CheckboxPrimitive.Root
      ref={ref}
      data-slot="checkbox"
      className={cn("group inline-flex size-[var(--touch-target-min)] shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius)] transition-[transform,scale,background-color,color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] active:scale-[var(--motion-press-scale)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)] focus-visible:outline-[color:var(--interactive-focus)] disabled:cursor-not-allowed disabled:active:scale-100 [&:enabled:active>span]:bg-[var(--interactive-pressed)] [&[data-state=checked]:enabled:active>span]:border-[var(--primary-pressed)] [&[data-state=checked]:enabled:active>span]:bg-[var(--primary-pressed)] [&[data-state=indeterminate]:enabled:active>span]:border-[var(--primary-pressed)] [&[data-state=indeterminate]:enabled:active>span]:bg-[var(--primary-pressed)] hover:[&:enabled:not(:active)[data-state=unchecked]>span]:bg-[var(--canvas-hover)] hover:[&:enabled:not(:active)[data-state=checked]>span]:border-[var(--primary-hover)] hover:[&:enabled:not(:active)[data-state=checked]>span]:bg-[var(--primary-hover)] hover:[&:enabled:not(:active)[data-state=indeterminate]>span]:border-[var(--primary-hover)] hover:[&:enabled:not(:active)[data-state=indeterminate]>span]:bg-[var(--primary-hover)]", className)}
      {...props}
    >
      <span data-slot="checkbox-box" className="flex size-5 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--background)] text-[var(--primary-foreground)] group-data-[state=checked]:border-[var(--primary)] group-data-[state=checked]:bg-[var(--primary)] group-data-[state=indeterminate]:border-[var(--primary)] group-data-[state=indeterminate]:bg-[var(--primary)] group-disabled:border-[var(--interactive-disabled-foreground)] group-disabled:bg-[var(--interactive-disabled)] group-disabled:text-[var(--interactive-disabled-foreground)] [.group:disabled[data-state=checked]_&]:border-[var(--interactive-disabled-foreground)] [.group:disabled[data-state=checked]_&]:bg-[var(--interactive-disabled)] [.group:disabled[data-state=indeterminate]_&]:border-[var(--interactive-disabled-foreground)] [.group:disabled[data-state=indeterminate]_&]:bg-[var(--interactive-disabled)]">
        {/* Checked draws the check; "some" (indeterminate) fills the same and draws a dash. */}
        <CheckboxPrimitive.Indicator data-slot="checkbox-indicator">
          <Check className="size-4 group-data-[state=indeterminate]:hidden" />
          <Minus className="hidden size-4 group-data-[state=indeterminate]:block" />
        </CheckboxPrimitive.Indicator>
      </span>
    </CheckboxPrimitive.Root>
  ),
)
Checkbox.displayName = CheckboxPrimitive.Root.displayName

export { Checkbox }
