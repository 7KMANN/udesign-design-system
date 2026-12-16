"use client"

import * as React from "react"
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { Check, Minus } from "lucide-react"

import { cn } from "@/lib/utils"

// Three steps on the box (W1-23): rest, hover and pressed. An empty box sits in the canvas tone
// (--background), so it hovers to the canvas ladder's step, which shows in the work panel too, where
// the panel's own hover equals the canvas; a checked box steps --primary, --primary-hover,
// --primary-pressed, as the accent Button does. Hover is only for an enabled box that is not being
// pressed, so it never hides the press or the disabled look, and only an enabled box presses: a
// disabled one shows not-allowed and keeps its look.
export interface CheckboxProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "checked" | "defaultChecked" | "onChange" | "value" | "type"> {
  /** true, false, or "indeterminate" ("some": the box fills and draws a dash), as in v4. */
  checked?: boolean | "indeterminate"
  defaultChecked?: boolean | "indeterminate"
  /** The new value, always a boolean: an indeterminate box becomes true. Base UI's details come second. */
  onCheckedChange?: (checked: boolean, details: CheckboxPrimitive.Root.ChangeEventDetails) => void
  /** The form field: the box posts name=on (or its value) when checked, through Base UI's hidden input. */
  name?: string
  value?: string
  required?: boolean
  readOnly?: boolean
  inputRef?: React.Ref<HTMLInputElement>
}

// On Base UI's Checkbox since v5.0.0 (W5-06, D-109, Δ-222). The root renders a native <button> (Base
// UI's nativeButton), as Radix's did: it keeps :disabled and :enabled for the stylesheet below, takes
// the id, so a <label htmlFor> names and toggles it, and a Space press clicks it. Base UI writes the
// state as data-checked, data-unchecked and data-indeterminate, where Radix wrote one state attribute, and puts a hidden
// <input type="checkbox"> beside the button for forms. An uncontrolled box that starts indeterminate
// (defaultChecked="indeterminate") leaves it on its first change, as Radix's did.
const Checkbox = React.forwardRef<HTMLButtonElement, CheckboxProps>(({ checked, className, defaultChecked, onCheckedChange, ...props }, ref) => {
  const [mixedAtFirst, setMixedAtFirst] = React.useState(defaultChecked === "indeterminate")
  return (
    <CheckboxPrimitive.Root
      ref={ref as React.Ref<HTMLElement>}
      data-slot="checkbox"
      render={<button type="button" />}
      nativeButton
      checked={checked === undefined ? undefined : checked === true}
      defaultChecked={defaultChecked === undefined ? undefined : defaultChecked === true}
      indeterminate={checked === undefined ? mixedAtFirst : checked === "indeterminate"}
      onCheckedChange={(next, details) => {
        setMixedAtFirst(false)
        onCheckedChange?.(next, details)
      }}
      className={cn("group inline-flex size-[var(--touch-target-min)] shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius)] transition-[transform,scale,background-color,color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] active:scale-[var(--motion-press-scale)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)] focus-visible:outline-[color:var(--interactive-focus)] disabled:cursor-not-allowed disabled:active:scale-100 [&:enabled:active>span]:bg-[var(--interactive-pressed)] [&[data-checked]:enabled:active>span]:border-[var(--primary-pressed)] [&[data-checked]:enabled:active>span]:bg-[var(--primary-pressed)] [&[data-indeterminate]:enabled:active>span]:border-[var(--primary-pressed)] [&[data-indeterminate]:enabled:active>span]:bg-[var(--primary-pressed)] hover:[&:enabled:not(:active)[data-unchecked]>span]:bg-[var(--canvas-hover)] hover:[&:enabled:not(:active)[data-checked]>span]:border-[var(--primary-hover)] hover:[&:enabled:not(:active)[data-checked]>span]:bg-[var(--primary-hover)] hover:[&:enabled:not(:active)[data-indeterminate]>span]:border-[var(--primary-hover)] hover:[&:enabled:not(:active)[data-indeterminate]>span]:bg-[var(--primary-hover)]", className)}
      {...(props as Omit<React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>, "className">)}
    >
      <span data-slot="checkbox-box" className="flex size-5 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--background)] text-[var(--primary-foreground)] group-data-[checked]:border-[var(--primary)] group-data-[checked]:bg-[var(--primary)] group-data-[indeterminate]:border-[var(--primary)] group-data-[indeterminate]:bg-[var(--primary)] group-disabled:border-[var(--interactive-disabled-foreground)] group-disabled:bg-[var(--interactive-disabled)] group-disabled:text-[var(--interactive-disabled-foreground)] [.group:disabled[data-checked]_&]:border-[var(--interactive-disabled-foreground)] [.group:disabled[data-checked]_&]:bg-[var(--interactive-disabled)] [.group:disabled[data-indeterminate]_&]:border-[var(--interactive-disabled-foreground)] [.group:disabled[data-indeterminate]_&]:bg-[var(--interactive-disabled)]">
        {/* Checked draws the check; "some" (indeterminate) fills the same and draws a dash. */}
        <CheckboxPrimitive.Indicator data-slot="checkbox-indicator">
          <Check className="size-4 group-data-[indeterminate]:hidden" />
          <Minus className="hidden size-4 group-data-[indeterminate]:block" />
        </CheckboxPrimitive.Indicator>
      </span>
    </CheckboxPrimitive.Root>
  )
})
Checkbox.displayName = "Checkbox"

export { Checkbox }
