import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { Circle, CircleCheck, Contrast, Info, OctagonAlert, Star, TriangleAlert, type LucideIcon } from "lucide-react"

import { asChildToRender, type AsChildProp } from "@/components/ui/as-child-shim"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

export type UDesignTone = "neutral" | "info" | "success" | "warning" | "danger" | "progress" | "brand"
export type BadgeVariant = "subtle" | "solid" | "icon"

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, AsChildProp {
  /**
   * Renders another element in the badge's place (D-109), an element or a function, such as
   * render={<time dateTime="2026-12-09" />}. The badge's mark comes first inside it, then its children.
   */
  render?: useRender.RenderProp
  /**
   * The status is still working (W0-09): sets aria-busy and draws a Spinner, before the word in
   * the tag, in place of the tone's icon in the icon variant. The word stays.
   */
  busy?: boolean
  tone?: UDesignTone
  /**
   * subtle (the default) is the tag: the tone's fill and text, 4px corners, no border, no dot.
   * solid fills it with the tone's solid colour, for the one lifecycle state of a record.
   * icon is the word in the text colour after the tone's icon, with no box (D-72).
   */
  variant?: BadgeVariant
  /**
   * Wraps a long label inside its container instead of running past its edge (ban 29),
   * as on a card on a phone. Off by default: a badge holds one line, so a status in a
   * table column or a toolbar stays whole and the table scrolls instead.
   */
  wrap?: boolean
}

/**
 * One icon per tone, chosen once here (D-72), so no status needs an icon of its own. The shape
 * and the word carry the meaning in the icon variant, never the colour alone (ban 11).
 * css/components.css draws the same lucide paths for ud-badge-icon.
 */
const toneIcons: Record<UDesignTone, LucideIcon> = {
  neutral: Circle,
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  danger: OctagonAlert,
  progress: Contrast,
  brand: Star,
}

const toneClasses: Record<UDesignTone, Record<BadgeVariant, string>> = {
  neutral: {
    subtle: "bg-[var(--tone-neutral-surface)] text-[var(--tone-neutral-foreground)]",
    solid: "bg-[var(--tone-neutral-solid)] text-[var(--tone-neutral-solid-foreground)]",
    icon: "text-[var(--tone-neutral-foreground)]",
  },
  info: {
    subtle: "bg-[var(--tone-info-surface)] text-[var(--tone-info-foreground)]",
    solid: "bg-[var(--tone-info-solid)] text-[var(--tone-info-solid-foreground)]",
    icon: "text-[var(--tone-info-foreground)]",
  },
  success: {
    subtle: "bg-[var(--tone-success-surface)] text-[var(--tone-success-foreground)]",
    solid: "bg-[var(--tone-success-solid)] text-[var(--tone-success-solid-foreground)]",
    icon: "text-[var(--tone-success-foreground)]",
  },
  warning: {
    subtle: "bg-[var(--tone-warning-surface)] text-[var(--tone-warning-foreground)]",
    solid: "bg-[var(--tone-warning-solid)] text-[var(--tone-warning-solid-foreground)]",
    icon: "text-[var(--tone-warning-foreground)]",
  },
  danger: {
    subtle: "bg-[var(--tone-danger-surface)] text-[var(--tone-danger-foreground)]",
    solid: "bg-[var(--tone-danger-solid)] text-[var(--tone-danger-solid-foreground)]",
    icon: "text-[var(--tone-danger-foreground)]",
  },
  progress: {
    subtle: "bg-[var(--tone-progress-surface)] text-[var(--tone-progress-foreground)]",
    solid: "bg-[var(--tone-progress-solid)] text-[var(--tone-progress-solid-foreground)]",
    icon: "text-[var(--tone-progress-foreground)]",
  },
  brand: {
    subtle: "bg-[var(--tone-brand-surface)] text-[var(--tone-brand-foreground)]",
    solid: "bg-[var(--tone-brand-solid)] text-[var(--tone-brand-solid-foreground)]",
    icon: "text-[var(--tone-brand-foreground)]",
  },
}

// The tag (subtle, solid): --badge-height high (20px in operations, 24px in presentation), its
// block padding what the line leaves of that height (2px, 4px) and its inline padding
// (height - 8px) / 2 (6px, 8px). 12/16 at --badge-weight. The icon variant: --text-sm in the text
// colour, its icon 4px under the line (14px in operations, 16px in presentation), 6px from the word.
const tagClasses =
  "min-h-[var(--badge-height,24px)] gap-1 rounded-[var(--badge-radius,4px)] px-[calc((var(--badge-height,24px)_-_0.5rem)_/_2)] py-[calc((var(--badge-height,24px)_-_var(--text-xs-leading,1rem))_/_2)] text-[length:var(--text-xs,0.75rem)] leading-[var(--text-xs-leading,1rem)]"
const iconClasses =
  "min-h-[var(--badge-height,24px)] gap-1.5 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--foreground)]"
const iconSize = "size-[calc(var(--text-sm-leading,1.25rem)_-_4px)] shrink-0"

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>((input, ref) => {
  const { busy = false, children, className, render, tone = "neutral", variant = "subtle", wrap = false, ...props } = asChildToRender(input)
  // outline was removed in v4.0.0 (D-72): a caller that still passes it gets the tag.
  const look: BadgeVariant = variant === "solid" || variant === "icon" ? variant : "subtle"
  const ToneIcon = toneIcons[tone] ?? Circle
  const mark =
    look === "icon" ? (
      busy ? (
        <Spinner className={cn(iconSize, toneClasses[tone].icon)} />
      ) : (
        <ToneIcon aria-hidden="true" data-slot="badge-icon" className={cn(iconSize, toneClasses[tone].icon)} />
      )
    ) : busy ? (
      <Spinner size="sm" />
    ) : null
  const own = {
    "data-slot": "badge",
    "data-variant": look,
    "aria-busy": busy || undefined,
    className: cn(
      "inline-flex items-center font-[number:var(--badge-weight,600)] [font-variant-numeric:var(--font-numeric-variant)]",
      look === "icon" ? iconClasses : cn(tagClasses, toneClasses[tone][look]),
      wrap ? "max-w-full whitespace-normal text-left [overflow-wrap:anywhere]" : "whitespace-nowrap",
      className,
    ),
    // The mark first, then the words: with render they go inside the rendered element, as v4's
    // Slottable put them inside the child.
    children: (
      <>
        {mark}
        {children}
      </>
    ),
  }
  return useRender({ render, ref, defaultTagName: "span", props: mergeProps<"span">(own, props) })
})
Badge.displayName = "Badge"

export { Badge, toneClasses, toneIcons }
