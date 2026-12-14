"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

// ResponsiveCollection: one collection with its desk and phone layouts given separately, switched at
// 768px. mount="both" (the default) renders both trees and hides one with CSS, as it always did.
// mount="one" (W3-11, D-89 proposed) mounts only the tree that fits once the page has hydrated, so a
// long table is never built twice: it reads (min-width: 768px) through useSyncExternalStore, and the
// server snapshot renders both, hidden by the same CSS, so the first client render matches the
// server's and nothing mismatches on hydration. The default stays "both" in v4.2.0 (planner's
// reading: no consumer's behaviour changes).

const DESK = "(min-width: 768px)"

type Fits = "desk" | "phone" | "both"

function subscribe(onChange: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => undefined
  const media = window.matchMedia(DESK)
  media.addEventListener("change", onChange)
  return () => media.removeEventListener("change", onChange)
}

function snapshot(): Fits {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return "both"
  return window.matchMedia(DESK).matches ? "desk" : "phone"
}

const serverSnapshot = (): Fits => "both"

/** "desk" from 768px, "phone" under it, "both" on the server and before hydration. */
export function useCollectionFit(enabled = true): Fits {
  const fits = React.useSyncExternalStore(subscribe, snapshot, serverSnapshot)
  return enabled ? fits : "both"
}

export interface ResponsiveCollectionProps extends React.HTMLAttributes<HTMLDivElement> {
  desktop: React.ReactNode
  mobile: React.ReactNode
  /** "both" renders both layouts and hides one with CSS; "one" mounts only the one that fits after hydration. */
  mount?: "both" | "one"
}

const ResponsiveCollection = React.forwardRef<HTMLDivElement, ResponsiveCollectionProps>(
  ({ className, desktop, mobile, mount = "both", ...props }, ref) => {
    const fits = useCollectionFit(mount === "one")
    return (
      <div ref={ref} data-slot="responsive-collection" data-mount={mount} className={cn("w-full", className)} {...props}>
        {fits !== "desk" ? <div className="md:hidden">{mobile}</div> : null}
        {fits !== "phone" ? <div className="hidden md:block">{desktop}</div> : null}
      </div>
    )
  },
)
ResponsiveCollection.displayName = "ResponsiveCollection"

export { ResponsiveCollection }
