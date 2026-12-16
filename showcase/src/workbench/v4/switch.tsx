// Frozen v4.3.0 copy of registry/new-york/ui/switch.tsx on Radix, taken with git show at wave 5 slice 1 (W5-05,
// Δ-221). The workbench compare block draws it beside the v5 part on Base UI. Never edit it; it goes
// after Kaleb's approval, in v5.1.0, with the Radix devDependencies.
"use client"

import * as React from "react"
import * as SwitchPrimitive from "@radix-ui/react-switch"

import { cn } from "@/lib/utils"

// Three steps on the track (W1-23): rest, hover and pressed. The off track is a muted fill, so it
// hovers to the canvas ladder's step, which shows on the work panel too; the on track steps
// --primary, --primary-hover, --primary-pressed, as the accent Button does. Hover is only for an
// enabled switch that is not being pressed, so it never hides the press or the disabled look, and
// only an enabled switch presses: a disabled one shows not-allowed and keeps its look.
const Switch = React.forwardRef<React.ElementRef<typeof SwitchPrimitive.Root>, React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>>(
  ({ className, ...props }, ref) => (
    <SwitchPrimitive.Root
      ref={ref}
      data-slot="switch"
      className={cn("group peer relative inline-flex h-[var(--touch-target-min)] w-12 shrink-0 cursor-pointer items-center px-0.5 transition-[transform,scale,background-color,color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] active:scale-[var(--motion-press-scale)] after:absolute after:left-0.5 after:h-6 after:w-11 after:rounded-full after:border after:border-[var(--muted-foreground)] after:bg-[var(--muted)] after:transition-[background-color] after:duration-[var(--motion-duration-fast)] after:ease-[var(--motion-easing-standard)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)] focus-visible:outline-[color:var(--interactive-focus)] disabled:cursor-not-allowed disabled:active:scale-100 data-[state=checked]:after:border-[var(--primary)] data-[state=checked]:after:bg-[var(--primary)] [&[data-state=unchecked]:enabled:active::after]:bg-[var(--interactive-pressed)] [&[data-state=checked]:enabled:active::after]:border-[var(--primary-pressed)] [&[data-state=checked]:enabled:active::after]:bg-[var(--primary-pressed)] hover:[&:enabled:not(:active)[data-state=unchecked]::after]:bg-[var(--canvas-hover)] hover:[&:enabled:not(:active)[data-state=checked]::after]:border-[var(--primary-hover)] hover:[&:enabled:not(:active)[data-state=checked]::after]:bg-[var(--primary-hover)] [&:disabled[data-state=unchecked]::after]:border-[var(--border)] [&:disabled[data-state=unchecked]::after]:bg-[var(--interactive-disabled)] [&:disabled[data-state=checked]::after]:border-[var(--interactive-disabled-foreground)] [&:disabled[data-state=checked]::after]:bg-[var(--interactive-disabled)]", className)}
      {...props}
    >
      <SwitchPrimitive.Thumb data-slot="switch-thumb" className="pointer-events-none z-10 block size-5 rounded-full bg-[var(--muted-foreground)] [box-shadow:var(--shadow-1)] transition-transform duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-standard)] data-[state=checked]:translate-x-[1.375rem] data-[state=checked]:bg-[var(--background)] data-[state=unchecked]:translate-x-0.5 [.group:disabled_&]:bg-[var(--interactive-disabled-foreground)]" />
    </SwitchPrimitive.Root>
  ),
)
Switch.displayName = SwitchPrimitive.Root.displayName

export { Switch }
