import * as React from "react"

import { Button, type ButtonProps } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface IconButtonProps extends Omit<ButtonProps, "aria-label" | "children" | "size"> {
  icon: React.ReactNode
  label: string
}

// Button size="icon": a square at --control-height, as tall as every Button beside it (D-69),
// never under the touch floor.
const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(({ className, icon, label, ...props }, ref) => (
  <Button ref={ref} aria-label={label} className={cn("shrink-0", className)} size="icon" {...props}>
    {icon}
  </Button>
))
IconButton.displayName = "IconButton"

export { IconButton }
