import * as React from "react"

import { cn } from "@/lib/utils"

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

// One line of text sits as an Input's does (D-69, W1-22): the block padding is what the line
// leaves of --control-height, so rows={1} is exactly --control-height tall (32px on a mouse from md
// in operations, 44px on touch and below md, 40px on the floor), and each further row adds a line.
const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    data-slot="textarea"
    className={cn(
      "flex min-h-[var(--control-height)] w-full rounded-[var(--radius)] border border-[var(--input)] bg-[var(--background)] px-[var(--field-padding-x,0.75rem)] py-[calc((var(--control-height)_-_1lh_-_2px)_/_2)] text-base text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[calc(var(--focus-ring-width,2px)*-1)] focus-visible:outline-[color:var(--interactive-focus)] disabled:cursor-not-allowed disabled:bg-[var(--interactive-disabled)] disabled:text-[var(--interactive-disabled-foreground)] aria-[invalid=true]:border-[var(--tone-danger-foreground)] md:text-[length:var(--text-sm,0.875rem)] md:leading-[var(--text-sm-leading,1.25rem)]",
      // Without rows it opens at 6rem; rows sets its height, and rows={1} is as tall as an Input.
      "[&:not([rows])]:min-h-24",
      className,
    )}
    {...props}
  />
))
Textarea.displayName = "Textarea"

export { Textarea }
