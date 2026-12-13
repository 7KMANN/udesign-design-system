"use client"

import * as React from "react"

import { Button, type ButtonProps } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

export interface IconButtonProps extends Omit<ButtonProps, "aria-label" | "children" | "size"> {
  icon: React.ReactNode
  label: string
  /**
   * Shows the label in a Tooltip (D-82): after --motion-delay-tooltip on hover, at once on keyboard
   * focus, never on touch. On by default, so an icon alone always says what it does; false where the
   * caller puts its own Tooltip around it, or where the icon is named on screen beside it.
   */
  tooltip?: boolean
  /** A shortcut the button runs, as KbdGroup keys ("mod+k"): shown in the tooltip, named on the button. */
  shortcut?: string
}

/** Whether the element shows a keyboard focus: a focus that follows a pointer press does not. */
function keyboardFocus(element: Element): boolean {
  try {
    return element.matches(":focus-visible")
  } catch {
    return true
  }
}

// Button size="icon": a square at --control-height, as tall as every Button beside it (D-69),
// never under the touch floor. Its name shows in a Tooltip (W2-23's cut line, built in slice 5): the
// tooltip's content is mounted only while it shows, so the button adds nothing to the page at rest,
// and a focus the page moves there itself (a closing dialog returning it after a press) does not
// open it; a keyboard focus does. A disabled button shows none: Chromium still sends it pointer
// moves, Firefox does not, and a press on it must change nothing. The tree stays the same, so
// a button that turns disabled keeps its place. The tooltip repeats the button's name, so the button
// does not point at it (aria-describedby): a screen reader would say the name twice. A shortcut is
// already named by aria-keyshortcuts. A caller's own aria-describedby still wins.
const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(({ className, icon, label, onFocus, shortcut, tooltip = true, ...props }, ref) => {
  const [open, setOpen] = React.useState(false)
  const shown = open && !props.disabled
  const button = (
    <Button ref={ref} aria-label={label} className={cn("shrink-0", className)} size="icon" onFocus={onFocus} {...props}>
      {icon}
    </Button>
  )
  if (!tooltip) return button
  return (
    <Tooltip open={shown} onOpenChange={(next) => setOpen(next && !props.disabled)} shortcut={shortcut}>
      <TooltipTrigger
        asChild
        aria-describedby={undefined}
        onFocus={(event) => {
          // Radix opens on any focus; open on a keyboard focus only.
          if (!keyboardFocus(event.currentTarget)) event.preventDefault()
        }}
      >
        {button}
      </TooltipTrigger>
      {shown ? <TooltipContent>{label}</TooltipContent> : null}
    </Tooltip>
  )
})
IconButton.displayName = "IconButton"

export { IconButton }
