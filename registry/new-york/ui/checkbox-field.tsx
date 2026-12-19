"use client"

import * as React from "react"

import { Checkbox, type CheckboxProps } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"

export interface CheckboxFieldProps extends CheckboxProps {
  /** The words, which name the box: the whole line is the press. */
  children: React.ReactNode
}

/**
 * A checkbox and its words on one line (v5.2.0 Q-06), the React twin of the static
 * ud-checkbox-field: a <label> around Checkbox and its words, which name it. The 20px box lines up
 * with the text above it, its 44px target pulled out on the start side, and the words sit --space-2
 * after the box. The whole line is the press: it hovers and presses the box, as the static field's
 * line does, and the ring goes round the 20px square. The pulled-out target sits in its container's
 * padding: keep it clear of an overflow: hidden edge.
 *
 * The checkbox's props go to the box, with its ref; className goes on the line.
 */
const CheckboxField = React.forwardRef<HTMLButtonElement, CheckboxFieldProps>(({ children, className, id: idProp, disabled, ...props }, ref) => {
  const ownId = React.useId()
  const id = idProp ?? ownId
  return (
    <label htmlFor={id} data-slot="checkbox-field" data-disabled={disabled ? "" : undefined} className={cn("ud-checkbox-field", className)}>
      <Checkbox ref={ref} id={id} disabled={disabled} {...props} />
      <span data-slot="checkbox-field-label">{children}</span>
    </label>
  )
})
CheckboxField.displayName = "CheckboxField"

export { CheckboxField }
