import * as React from "react"

import { cn } from "@/lib/utils"

// The operations archetype (D-19, D-20). A fixed viewport with a persistent
// sidebar: panes scroll, the page does not. Hierarchy comes from structure, so
// panes butt against each other on hairlines with no gap and no elevation.
// Figures align in columns wherever the profile makes them tabular.
// Below md the viewport is released and the page scrolls, because a fixed
// viewport on a phone traps content behind the keyboard and the browser chrome.
// The rows are the same at every width: the toolbar keeps its own height and the
// panes take the rest, so a page shorter than the screen never stretches the toolbar.
// Its geometry reads the token hooks (--sidebar-width, --toolbar-*, --shell-*), each
// with today's value as the fallback. --shell-inset, --shell-radius and --shell-panel
// apply from md only and default to 0, 0 and transparent, so by default nothing moves.

const AppShell = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="app-shell"
      className={cn(
        "grid min-h-svh grid-rows-[auto_minmax(0,1fr)] max-md:grid-cols-[minmax(0,1fr)] bg-[var(--background)] text-[var(--foreground)] [font-variant-numeric:var(--font-numeric-variant)] md:h-svh md:grid-cols-[var(--sidebar-width,14rem)_minmax(0,1fr)] md:overflow-hidden",
        className,
      )}
      {...props}
    />
  ),
)
AppShell.displayName = "AppShell"

// Put a <nav> inside, laid out as a column. From md only: on phones the same
// nav opens in a Sheet (side="left") from a menu Button in the toolbar, one nav
// component rendered in both places so they never drift (udesign-docs
// standards/design/mobile-accessibility.md). examples/operations-queue.tsx shows it.
const AppShellSidebar = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  ({ className, ...props }, ref) => (
    <aside
      ref={ref}
      data-slot="app-shell-sidebar"
      className={cn(
        "max-md:hidden border-r-[length:var(--sidebar-border-width,1px)] border-[var(--sidebar-border)] bg-[var(--sidebar)] text-[var(--sidebar-foreground)] md:row-span-2 md:overflow-y-auto md:overflow-x-hidden",
        className,
      )}
      {...props}
    />
  ),
)
AppShellSidebar.displayName = "AppShellSidebar"

// On a desktop mouse the toolbar's controls go compact (36px), the way Button
// size="compact" does, so a field does not fill the 44px bar edge to edge. The
// tokens are set on the children, not the bar, which keeps its own height,
// --toolbar-height (the 44px --control-height by default).
// Touch keeps the 44px floor (ban 20).
const AppShellToolbar = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  ({ className, ...props }, ref) => (
    <header
      ref={ref}
      data-slot="app-shell-toolbar"
      className={cn("flex min-h-[var(--toolbar-height,var(--control-height))] items-center gap-2 md:[@media(pointer:fine)]:[&>*]:[--control-height:var(--control-height-compact)] md:[@media(pointer:fine)]:[&>*]:[--touch-target-min:var(--control-height-compact)] border-b border-[var(--border)] bg-[var(--card)] px-[var(--toolbar-padding-x,1rem)] md:mr-[var(--shell-inset,0px)] md:mt-[var(--shell-inset,0px)] md:rounded-t-[var(--shell-radius,0px)]", className)}
      {...props}
    />
  ),
)
AppShellToolbar.displayName = "AppShellToolbar"

// Panes sit side by side from md, equal width by default. Pass a column
// template to size them, for example `md:grid-cols-[minmax(0,1fr)_24rem]`.
// From md it is the lower part of the work area: --shell-panel fills it and
// --shell-radius rounds its bottom corners. It does not clip its panes.
const AppShellPanes = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  ({ className, ...props }, ref) => (
    <main
      ref={ref}
      data-slot="app-shell-panes"
      className={cn("grid max-md:grid-cols-[minmax(0,1fr)] md:min-h-0 md:grid-flow-col md:auto-cols-[minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)] md:mb-[var(--shell-inset,0px)] md:mr-[var(--shell-inset,0px)] md:rounded-b-[var(--shell-radius,0px)] md:bg-[var(--shell-panel,transparent)]", className)}
      {...props}
    />
  ),
)
AppShellPanes.displayName = "AppShellPanes"

// Give each pane an aria-label so it is a named region a screen reader can jump to.
const AppShellPane = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  ({ className, ...props }, ref) => (
    <section
      ref={ref}
      data-slot="app-shell-pane"
      className={cn(
        "min-w-0 border-t border-[var(--border)] first:border-t-0 md:min-h-0 md:overflow-y-auto md:border-l md:border-t-0 md:first:border-l-0",
        className,
      )}
      {...props}
    />
  ),
)
AppShellPane.displayName = "AppShellPane"

export { AppShell, AppShellPane, AppShellPanes, AppShellSidebar, AppShellToolbar }
