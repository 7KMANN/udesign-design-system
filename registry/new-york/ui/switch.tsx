"use client"

import * as React from "react"
import { Switch as SwitchPrimitive } from "@base-ui/react/switch"

import { cn } from "@/lib/utils"

// Three steps on the track (W1-23): rest, hover and pressed. The off track is a muted fill, so it
// hovers to the canvas ladder's step, which shows on the work panel too; the on track steps
// --primary, --primary-hover, --primary-pressed, as the accent Button does. Hover is only for an
// enabled switch that is not being pressed, so it never hides the press or the disabled look, and
// only an enabled switch presses: a disabled one shows not-allowed and keeps its look.
export interface SwitchProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "checked" | "defaultChecked" | "onChange" | "value" | "type"> {
  checked?: boolean
  defaultChecked?: boolean
  /** The new value; Base UI's details come second. */
  onCheckedChange?: (checked: boolean, details: SwitchPrimitive.Root.ChangeEventDetails) => void
  /** The form field, through Base UI's hidden input. */
  name?: string
  value?: string
  required?: boolean
  readOnly?: boolean
  inputRef?: React.Ref<HTMLInputElement>
}

// On Base UI's Switch since v5.0.0 (W5-07, D-109, Δ-222). The root renders a native <button>, as
// Radix's did (nativeButton): :disabled and :enabled keep working, a <label htmlFor> names and
// toggles it. The state is data-checked and data-unchecked, on the root and the thumb.
const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  ({ className, ...props }, ref) => (
    <SwitchPrimitive.Root
      ref={ref as React.Ref<HTMLElement>}
      data-slot="switch"
      render={<button type="button" />}
      nativeButton
      className={cn("group peer relative inline-flex h-[var(--touch-target-min)] w-12 shrink-0 cursor-pointer items-center px-0.5 transition-[transform,scale,background-color,color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] active:scale-[var(--motion-press-scale)] after:absolute after:left-0.5 after:h-6 after:w-11 after:rounded-full after:border after:border-[var(--muted-foreground)] after:bg-[var(--muted)] after:transition-[background-color] after:duration-[var(--motion-duration-fast)] after:ease-[var(--motion-easing-standard)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)] focus-visible:outline-[color:var(--interactive-focus)] disabled:cursor-not-allowed disabled:active:scale-100 data-[checked]:after:border-[var(--primary)] data-[checked]:after:bg-[var(--primary)] [&[data-unchecked]:enabled:active::after]:bg-[var(--interactive-pressed)] [&[data-checked]:enabled:active::after]:border-[var(--primary-pressed)] [&[data-checked]:enabled:active::after]:bg-[var(--primary-pressed)] hover:[&:enabled:not(:active)[data-unchecked]::after]:bg-[var(--canvas-hover)] hover:[&:enabled:not(:active)[data-checked]::after]:border-[var(--primary-hover)] hover:[&:enabled:not(:active)[data-checked]::after]:bg-[var(--primary-hover)] [&:disabled[data-unchecked]::after]:border-[var(--border)] [&:disabled[data-unchecked]::after]:bg-[var(--interactive-disabled)] [&:disabled[data-checked]::after]:border-[var(--interactive-disabled-foreground)] [&:disabled[data-checked]::after]:bg-[var(--interactive-disabled)]", className)}
      {...(props as Omit<React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>, "className">)}
    >
      <SwitchPrimitive.Thumb data-slot="switch-thumb" className="pointer-events-none z-10 block size-5 rounded-full bg-[var(--muted-foreground)] [box-shadow:var(--shadow-1)] transition-transform duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-standard)] data-[checked]:translate-x-[1.375rem] data-[checked]:bg-[var(--background)] data-[unchecked]:translate-x-0.5 [.group:disabled_&]:bg-[var(--interactive-disabled-foreground)]" />
    </SwitchPrimitive.Root>
  ),
)
Switch.displayName = "Switch"

export { Switch }
