// Frozen v4.3.0 copy of registry/new-york/ui/select.tsx on Radix, taken with git show at wave 5 slice 1 (W5-05,
// Δ-221). The workbench compare block draws it beside the v5 part on Base UI. Never edit it; it goes
// after Kaleb's approval, in v5.1.0, with the Radix devDependencies.
"use client"

import * as React from "react"
import * as SelectPrimitive from "@radix-ui/react-select"
import { Check, ChevronDown, ChevronUp } from "lucide-react"

import { cn } from "@/lib/utils"
import { usePortalAnchor, useRegionAttributes } from "@/components/ui/use-overlay"

const Select = SelectPrimitive.Root

const SelectGroup = React.forwardRef<React.ElementRef<typeof SelectPrimitive.Group>, React.ComponentPropsWithoutRef<typeof SelectPrimitive.Group>>(
  (props, ref) => <SelectPrimitive.Group ref={ref} data-slot="select-group" {...props} />,
)
SelectGroup.displayName = SelectPrimitive.Group.displayName

const SelectValue = React.forwardRef<React.ElementRef<typeof SelectPrimitive.Value>, React.ComponentPropsWithoutRef<typeof SelectPrimitive.Value>>(
  (props, ref) => <SelectPrimitive.Value ref={ref} data-slot="select-value" {...props} />,
)
SelectValue.displayName = SelectPrimitive.Value.displayName

// The trigger's rest fill is --background, the canvas tone, so its hover and press read the canvas
// ladder wherever it sits: in the work panel or a dialog the panel's hover is that same tone (Δ-96).
const SelectTrigger = React.forwardRef<React.ElementRef<typeof SelectPrimitive.Trigger>, React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>>(
  ({ children, className, ...props }, ref) => (
    <SelectPrimitive.Trigger
      ref={ref}
      data-slot="select-trigger"
      className={cn(
        "flex h-[var(--control-height)] min-h-[var(--touch-target-min)] w-full cursor-pointer items-center justify-between rounded-[var(--radius)] border border-[var(--input)] bg-[var(--background)] px-[var(--field-padding-x,0.75rem)] py-[var(--field-padding-y,0.5rem)] text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--foreground)] transition-[transform,scale,background-color,color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] [--interactive-hover:var(--canvas-hover)] [--interactive-pressed:var(--canvas-pressed)] hover:bg-[var(--interactive-hover)] enabled:active:scale-[var(--motion-press-scale)] active:bg-[var(--interactive-pressed)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[calc(var(--focus-ring-width,2px)*-1)] focus-visible:outline-[color:var(--interactive-focus)] disabled:cursor-not-allowed disabled:bg-[var(--interactive-disabled)] disabled:text-[var(--interactive-disabled-foreground)] aria-[invalid=true]:border-[var(--tone-danger-foreground)] [&>span]:truncate",
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild><ChevronDown className="size-4 opacity-60" aria-hidden="true" /></SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  ),
)
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName

const SelectScrollUpButton = React.forwardRef<React.ElementRef<typeof SelectPrimitive.ScrollUpButton>, React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollUpButton>>(
  ({ className, ...props }, ref) => <SelectPrimitive.ScrollUpButton ref={ref} data-slot="select-scroll-up-button" className={cn("flex min-h-[var(--touch-target-min)] cursor-default items-center justify-center py-1", className)} {...props}><ChevronUp className="size-4" /></SelectPrimitive.ScrollUpButton>,
)
SelectScrollUpButton.displayName = SelectPrimitive.ScrollUpButton.displayName

const SelectScrollDownButton = React.forwardRef<React.ElementRef<typeof SelectPrimitive.ScrollDownButton>, React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollDownButton>>(
  ({ className, ...props }, ref) => <SelectPrimitive.ScrollDownButton ref={ref} data-slot="select-scroll-down-button" className={cn("flex min-h-[var(--touch-target-min)] cursor-default items-center justify-center py-1", className)} {...props}><ChevronDown className="size-4" /></SelectPrimitive.ScrollDownButton>,
)
SelectScrollDownButton.displayName = SelectPrimitive.ScrollDownButton.displayName

export interface SelectContentProps extends React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content> {
  /** Where the list renders, in place of <body>: for example a frame or a preview. Radix Portal's container. */
  container?: HTMLElement | null
}

// The list is a popup on the shared overlay surface (wave 2, plan 3.1): --popover, the one overlay
// edge, --shadow-3, --radius-lg and --z-popover, so it shows above an open dialog. It copies the
// region it was opened from (data-scenario, data-density) onto itself (use-overlay).
const SelectContent = React.forwardRef<React.ElementRef<typeof SelectPrimitive.Content>, SelectContentProps>(
  ({ children, className, container, position = "popper", ...props }, ref) => {
    const [anchor, anchorNode] = usePortalAnchor()
    const region = useRegionAttributes(anchorNode)
    return (
      <>
        {anchor}
        <SelectPrimitive.Portal container={container}>
          <SelectPrimitive.Content
            ref={ref}
            data-slot="select-content"
            position={position}
            className={cn(
              "relative z-[var(--z-popover,60)] max-h-96 min-w-32 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--overlay-border,var(--border))] bg-[var(--popover)] text-[var(--popover-foreground)] [box-shadow:var(--shadow-3)]",
              position === "popper" && "data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1",
              className,
            )}
            {...region}
            {...props}
          >
            <SelectScrollUpButton />
            <SelectPrimitive.Viewport data-slot="select-viewport" className={cn("p-1", position === "popper" && "h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]")}>{children}</SelectPrimitive.Viewport>
            <SelectScrollDownButton />
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </>
    )
  },
)
SelectContent.displayName = SelectPrimitive.Content.displayName

const SelectLabel = React.forwardRef<React.ElementRef<typeof SelectPrimitive.Label>, React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>>(
  ({ className, ...props }, ref) => <SelectPrimitive.Label ref={ref} data-slot="select-label" className={cn("px-2 py-1.5 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] font-semibold", className)} {...props} />,
)
SelectLabel.displayName = SelectPrimitive.Label.displayName

const SelectItem = React.forwardRef<React.ElementRef<typeof SelectPrimitive.Item>, React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>>(
  ({ children, className, ...props }, ref) => (
    <SelectPrimitive.Item
      ref={ref}
      data-slot="select-item"
      className={cn("relative flex min-h-[var(--touch-target-min)] w-full cursor-pointer select-none items-center rounded-[var(--radius-sm)] py-2 pl-8 pr-2 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] [outline:2px_solid_transparent] focus:bg-[var(--interactive-selected)] focus:text-[var(--interactive-selected-foreground)] active:bg-[var(--interactive-pressed)] data-[disabled]:cursor-not-allowed data-[disabled]:active:bg-transparent data-[disabled]:text-[var(--interactive-disabled-foreground)]", className)}
      {...props}
    >
      <span className="absolute left-2 flex size-4 items-center justify-center"><SelectPrimitive.ItemIndicator data-slot="select-item-indicator"><Check className="size-4" /></SelectPrimitive.ItemIndicator></span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  ),
)
SelectItem.displayName = SelectPrimitive.Item.displayName

const SelectSeparator = React.forwardRef<React.ElementRef<typeof SelectPrimitive.Separator>, React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>>(
  ({ className, ...props }, ref) => <SelectPrimitive.Separator ref={ref} data-slot="select-separator" className={cn("-mx-1 my-1 h-px bg-[var(--border)]", className)} {...props} />,
)
SelectSeparator.displayName = SelectPrimitive.Separator.displayName

export { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger, SelectValue }
