import type * as React from "react"
import type { Button } from "@/components/ui/button"
import type { Pressable } from "@/components/ui/pressable"

// v5.0.0 removed asChild (D-109, Δ-239): render replaces it, so a v4 call site fails to type-check.
// `npm run typecheck:registry` and `npx tsc --noEmit -p .` both read this folder: each line below
// compiles only if the prop is gone, and fails the check (an unused @ts-expect-error) if asChild comes
// back. tests/components/render.test.tsx holds this file in place.

// @ts-expect-error v5.0.0 removed asChild from Button (D-109, Δ-239).
export const buttonAsChild: React.ComponentProps<typeof Button> = { asChild: true }

// @ts-expect-error the same for Pressable.
export const pressableAsChild: React.ComponentProps<typeof Pressable> = { asChild: true }
