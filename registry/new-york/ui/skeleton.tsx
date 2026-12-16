import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"

import { asChildToRender, type AsChildProp } from "@/components/ui/as-child-shim"
import { cn } from "@/lib/utils"

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement>, AsChildProp {
  /**
   * Draws the placeholder on another element instead of a div (D-58, D-109), such as a span where
   * only phrasing content may go, inside a button, a link or a line of text:
   * <Skeleton render={<span className="inline-block h-4 w-16" />} />.
   */
  render?: useRender.RenderProp
}

/**
 * A placeholder that mirrors the dimensions of the content it stands in for.
 * A fallback of a different height causes a jump on arrival, which reads worse
 * than the blank pause it replaced - size this to the real thing.
 *
 * The pulse is one arbitrary animation, Tailwind's pulse keyframes on the motion roles, as the
 * static ud-skeleton draws it. Under Tailwind 4 a separate [animation-duration:...] outside the
 * motion-safe variant loses to animate-pulse's shorthand, and the pulse ran at 2s.
 */
const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>((input, ref) => {
  const { className, render, ...props } = asChildToRender(input)
  const own = {
    "data-slot": "skeleton",
    "aria-hidden": true,
    className: cn("rounded-[var(--radius)] bg-[var(--muted)] motion-safe:animate-[pulse_var(--motion-duration-ambient)_var(--motion-easing-standard)_infinite]", className),
  }
  return useRender({ render, ref, defaultTagName: "div", props: mergeProps<"div">(own, props) })
})
Skeleton.displayName = "Skeleton"

export { Skeleton }
