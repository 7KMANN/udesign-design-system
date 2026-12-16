import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"

import { asChildToRender, type AsChildProp } from "@/components/ui/as-child-shim"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, AsChildProp {
  /**
   * Renders another element in the button's place (D-109): an element, render={<a href="/x" />},
   * or a function, render={(props) => <Link {...props} />}. The button's children, classes, ref
   * and handlers reach it; its data-slot, data-variant and data-size stay.
   */
  render?: useRender.RenderProp
  /**
   * The action is in flight (D-73). The label turns transparent and keeps the
   * button's width, a spinner shows after --motion-delay-indicator, and the
   * button reports aria-busy. It keeps focus: it is aria-disabled, not
   * disabled, so a keyboard user stays on it, and clicks, Enter and Space do
   * nothing until pending ends. The label stays the accessible name, so a
   * pending button needs no aria-label of its own (D-39).
   *
   * With render the rendered element shows it too: the children are still the button's.
   */
  pending?: boolean
  /**
   * One height for every size (D-69): --control-height, 32px on a mouse from
   * md in operations, 44px on touch and below md.
   * compact narrows the inline padding only; icon is a square.
   */
  size?: "compact" | "default" | "icon"
  variant?: "default" | "secondary" | "outline" | "ghost" | "destructive" | "link"
  /**
   * The label may take two lines (D-105, Boutique Q8: "Design system adds a wrapping size"): the
   * height becomes a minimum, the lines are balanced and centred, 6px above and below. For a
   * French label in a narrow column. An icon button ignores it.
   */
  wrap?: boolean
}

// Press treatment is per-variant on purpose: a neutral surface darkens to the
// pressed role, a solid surface to its own pressed role, so rest, hover and
// pressed are three steps whose text holds 4.5:1. Secondary has its own two
// steps (--secondary-hover, --secondary-pressed), so it moves the same way in
// both themes; destructive hovers to its own role, never by fading. Every
// variant keeps a non-motion signal, because --motion-press-scale collapses to
// 1 under prefers-reduced-motion and colour does not. Ghost and link have no
// surface, so disabled draws none either: they keep the disabled text colour only.
//
// The pointer says what a press does: the hand on an enabled button, not-allowed on a disabled
// one, progress on a pending one. A disabled button keeps the pointer's events, so it can say so;
// the browser sends it no click, and its disabled colours, which Tailwind writes after hover and
// active, hide those steps.
const buttonVariants = {
  default: "bg-[var(--primary)] text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)] active:bg-[var(--primary-pressed)]",
  secondary: "bg-[var(--secondary)] text-[var(--secondary-foreground)] hover:bg-[var(--secondary-hover)] active:bg-[var(--secondary-pressed)]",
  outline: "border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:bg-[var(--interactive-hover)] active:bg-[var(--interactive-pressed)]",
  ghost: "text-[var(--foreground)] hover:bg-[var(--interactive-hover)] active:bg-[var(--interactive-pressed)] disabled:bg-transparent",
  destructive: "bg-[var(--destructive)] text-[var(--destructive-foreground)] hover:bg-[var(--destructive-hover)] active:bg-[var(--destructive-pressed)]",
  link: "text-[var(--foreground)] underline-offset-4 hover:underline active:opacity-80 disabled:bg-transparent disabled:no-underline disabled:opacity-100",
} as const

// One height (D-69). The label is the body size at weight 500 (W0-11): 14px in
// operations, presentation's own body size there. min-h holds the touch floor.
const buttonSizes = {
  compact: "h-[var(--control-height)] min-h-[var(--touch-target-min)] px-[var(--control-padding-x-compact,0.75rem)] py-0",
  default: "h-[var(--control-height)] min-h-[var(--touch-target-min)] px-[var(--control-padding-x,1rem)] py-0",
  icon: "size-[var(--control-height)] min-h-[var(--touch-target-min)] min-w-[var(--touch-target-min)] p-0",
} as const

// D-105 (W4-07): a wrapping label. The height is a floor, the label wraps and centres, and the button
// may shrink in a row so the label has a narrower line to wrap on. ud-btn-wrap is the static twin.
const wrapClasses =
  "h-auto min-h-[max(var(--control-height),var(--touch-target-min))] shrink whitespace-normal py-1.5 text-center [text-wrap:balance]"

// A pending button keeps its rest look: no hover and no press while it ignores them.
const restOnly = (classes: string) =>
  classes
    .split(" ")
    .filter((name) => !/^(?:hover|active):/.test(name))
    .join(" ")

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>((input, ref) => {
  const { "aria-disabled": ariaDisabled, children, className, disabled, onClick, pending = false, render, size = "default", type, variant = "default", wrap = false, ...props } = asChildToRender(input)
  const busy = pending
  const wraps = wrap && size !== "icon"
  const own = {
    "data-slot": "button",
    // data-variant and data-size key a stylesheet rule for buttons (W2-06): a Base UI part that
    // renders a Button (render={<Button />}) writes its own data-slot over this one, and keeps these.
    "data-variant": variant,
    "data-size": size,
    "data-wrap": wraps || undefined,
    "aria-busy": pending || undefined,
    "aria-disabled": busy && !disabled ? true : ariaDisabled,
    // The default element is the v4 one: a <button> with the type the caller gives, none by default.
    type,
    disabled: render ? undefined : disabled,
    // aria-disabled keeps the button in the tab order, so it ignores the activation
    // itself: a click, and Enter or Space (which the browser turns into a click), also
    // the submit of its form.
    onClick: busy
      ? (event: React.MouseEvent<HTMLButtonElement>) => {
          event.preventDefault()
          event.stopPropagation()
        }
      : onClick,
    className: cn(
      // Icons as GlobalVision's copy sizes them (D-105, GlobalVision Q8): the button never shrinks in a
      // row, an icon takes no pointer events and never shrinks, and is 16px unless it sets a size-*.
      "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius)] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 text-[length:var(--text-body,1rem)] leading-[var(--text-body-leading,1.5rem)] font-medium transition-[transform,scale,background-color,color,opacity] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] active:scale-[var(--motion-press-scale)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)] focus-visible:outline-[color:var(--interactive-focus)] disabled:cursor-not-allowed disabled:active:scale-100",
      // Forced colours (W2-36, Δ-118): the browser drops every fill, so a button draws an edge, as
      // ud-btn's transparent border does; a pressed toggle (aria-pressed) is filled with Highlight,
      // important, so a hover or a press, whose own colours show once the palette is off, never
      // leaves HighlightText on them; an unavailable one reads GrayText.
      "forced-colors:border forced-colors:border-[color:ButtonText] forced-colors:aria-pressed:enabled:[forced-color-adjust:none] forced-colors:aria-pressed:enabled:border-[color:Highlight]! forced-colors:aria-pressed:enabled:bg-[color:Highlight]! forced-colors:aria-pressed:enabled:text-[color:HighlightText]! forced-colors:disabled:border-[color:GrayText] forced-colors:disabled:text-[color:GrayText]",
      // A pending button keeps its own colours. Greying it out reads as
      // "broken", which is the opposite of what it is doing.
      busy ? "cursor-progress active:scale-100" : "disabled:bg-[var(--interactive-disabled)] disabled:text-[var(--interactive-disabled-foreground)]",
      busy ? restOnly(buttonVariants[variant]) : buttonVariants[variant],
      buttonSizes[size],
      wraps && wrapClasses,
      className,
    ),
    children: busy ? (
      <>
        {/* The spinner waits --motion-delay-indicator before it shows, so an action that
            ends sooner never flashes one. The delay is not collapsed under reduced motion. */}
        <span
          aria-hidden="true"
          data-slot="button-spinner"
          className="pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-standard)] delay-[var(--motion-delay-indicator)] starting:opacity-0"
        >
          <Spinner />
        </span>
        {/* Transparent: it keeps the width and stays the button's accessible name.
            visibility: hidden would drop the label from the accessibility tree. */}
        <span className="inline-flex items-center gap-2 opacity-0">{children}</span>
      </>
    ) : (
      children
    ),
  }
  // The caller's props come last, as in v4: they win over the button's own, and their handlers run
  // before its own (Base UI's mergeProps).
  return useRender({ render, ref, defaultTagName: "button", props: mergeProps<"button">(own, props) })
})
Button.displayName = "Button"

export { Button, buttonSizes, buttonVariants }
