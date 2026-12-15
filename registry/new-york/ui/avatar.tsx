import * as React from "react"

import { cn } from "@/lib/utils"

export interface AvatarProps {
  /** The person's name. The avatar shows the first letter of its first word. */
  name: string
  /** sm (24px) is a row's size (D-104), md (32px) the default, lg (40px) a header's. */
  size?: "sm" | "md" | "lg"
  className?: string
}

// sm: 24px with 11/12 type, the size of a person in a list row (wave 4, D-104 proposed, amends D-64).
const sizes = {
  sm: "size-6 text-[length:0.6875rem]",
  md: "size-8 text-[length:var(--text-sm,0.875rem)]",
  lg: "size-10 text-base",
} as const

// The initial of the first word, uppercased with Quebec French rules. Array.from keeps a
// letter outside the basic plane whole.
function initial(name: string) {
  const [first = ""] = Array.from(name.trim())
  return first.toLocaleUpperCase("fr-CA")
}

// Decorative: a person's name always stands beside it, so assistive technology reads the
// name once and skips the letter. Never place it alone. A name with no letter (empty or
// only whitespace) draws nothing. The ref reaches the span.
const Avatar = React.forwardRef<HTMLSpanElement, AvatarProps>(({ name, size = "md", className }, ref) => {
  const letter = initial(name)
  // No letter, no circle: an empty one would be a meaningless mark.
  if (!letter) return null
  return (
    <span
      ref={ref}
      data-slot="avatar"
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-full border border-[var(--tone-brand-border)] bg-[var(--tone-brand-surface)] font-semibold leading-none text-[var(--tone-brand-foreground)]",
        sizes[size],
        className,
      )}
    >
      {letter}
    </span>
  )
})
Avatar.displayName = "Avatar"

export { Avatar }
