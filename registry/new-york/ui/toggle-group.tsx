"use client"

import * as React from "react"
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group"

import { cn } from "@/lib/utils"

// ToggleGroup (wave 3, W3-24, D-93 proposed): several choices, each on or off on its own, such as the
// properties a list shows. On Base UI's ToggleGroup and Toggle (D-76): a role="group" of buttons with
// aria-pressed, one Tab stop, the arrow keys move between them (Home, End), Space and Enter press.
// It renders the static twin's classes, ud-toggle-group and ud-toggle in dist/tokens.css, so the
// React group and a static page's checkboxes read one rule set. On: the selected fill and edge plus a
// check before the label, never the fill alone (ban 11). One choice of a few is a ChoiceGroup
// (variant="segmented" in a toolbar), not this.

export interface ToggleGroupProps extends Omit<React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive>, "multiple" | "className" | "value" | "defaultValue" | "onValueChange"> {
  /** The values that are on, controlled. */
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  className?: string
}

const ToggleGroup = React.forwardRef<HTMLDivElement, ToggleGroupProps>(({ className, onValueChange, ...props }, ref) => (
  <ToggleGroupPrimitive
    ref={ref}
    data-slot="toggle-group"
    // Several on at once: a group where only one may be on is a ChoiceGroup.
    multiple
    onValueChange={onValueChange ? (value) => onValueChange(value as string[]) : undefined}
    className={cn("ud-toggle-group", className)}
    {...props}
  />
))
ToggleGroup.displayName = "ToggleGroup"

export interface ToggleGroupItemProps extends Omit<React.ComponentPropsWithoutRef<typeof TogglePrimitive>, "className"> {
  /** What the group's value holds while this one is on. */
  value: string
  className?: string
}

const ToggleGroupItem = React.forwardRef<HTMLButtonElement, ToggleGroupItemProps>(({ children, className, ...props }, ref) => (
  <TogglePrimitive ref={ref} data-slot="toggle-group-item" className={cn("ud-toggle", className)} {...props}>
    {/* lucide's check, drawn by ud-toggle-check: shown while on, the same mark a static toggle carries. */}
    <svg className="ud-toggle-check" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M20 6 9 17l-5-5" />
    </svg>
    {children}
  </TogglePrimitive>
))
ToggleGroupItem.displayName = "ToggleGroupItem"

export { ToggleGroup, ToggleGroupItem }
