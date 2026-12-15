import * as React from "react"

import { cn } from "@/lib/utils"

// The operations archetype (D-19, D-20, D-69). A fixed viewport with a persistent
// sidebar: panes scroll, the page does not. Figures align in columns wherever the
// profile makes them tabular. Below md the viewport is released and the page scrolls,
// because a fixed viewport on a phone traps content behind the keyboard and the browser
// chrome. The rows are the same at every width: the toolbar keeps its own height and the
// panes take the rest, so a page shorter than the screen never stretches the toolbar.
//
// The work panel (D-69): the toolbar and the panes form one panel, --shell-panel, with its
// own hover ladder (--panel-hover, --panel-pressed). From md it sits inset on the canvas
// (--shell-inset on top, right and bottom), with --shell-radius corners and a 1px
// --shell-edge rim; the panes clip to it. Below md it runs full bleed. The sidebar sits on
// the canvas beside it, with no edge (--sidebar-border-width). AppShell sets the body size
// on itself (--text-body, --text-body-leading), so a page needs no size of its own.
// Every geometry token is a hook with today's value as the fallback.

const AppShell = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="app-shell"
      className={cn(
        "grid min-h-svh grid-rows-[auto_minmax(0,1fr)] max-md:grid-cols-[minmax(0,1fr)] bg-[var(--background)] text-[var(--foreground)] text-[length:var(--text-body)] leading-[var(--text-body-leading,1.25rem)] [font-variant-numeric:var(--font-numeric-variant)] md:h-svh md:grid-cols-[var(--sidebar-width,14rem)_minmax(0,1fr)] md:overflow-hidden",
        className,
      )}
      {...props}
    />
  ),
)
AppShell.displayName = "AppShell"

// Put a <nav> inside, laid out as a column, built from NavItem and NavGroup. From md
// only: on phones the same nav opens in a Sheet (side="left") from a menu Button in the
// toolbar, one nav component rendered in both places so they never drift (udesign-docs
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

// The top of the work panel: --toolbar-height (44), the rim on three
// sides from md and the header divider under it. Its controls keep the profile's own
// height: 32 on a mouse from md in operations, 44 on touch and below md (ban 20).
const AppShellToolbar = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  ({ className, ...props }, ref) => (
    <header
      ref={ref}
      data-slot="app-shell-toolbar"
      className={cn(
        "flex min-h-[var(--toolbar-height,var(--control-height))] items-center gap-2 border-b border-[var(--header-divider)] bg-[var(--card)] px-[var(--toolbar-padding-x,1rem)] [--interactive-hover:var(--panel-hover)] [--interactive-pressed:var(--panel-pressed)] md:mr-[var(--shell-inset,0px)] md:mt-[var(--shell-inset,0px)] md:rounded-t-[var(--shell-radius,0px)] md:border-x md:border-t md:border-x-[var(--shell-edge)] md:border-t-[var(--shell-edge)]",
        className,
      )}
      {...props}
    />
  ),
)
AppShellToolbar.displayName = "AppShellToolbar"

// Panes sit side by side from md, equal width by default. Pass a column
// template to size them, for example `md:grid-cols-[minmax(0,1fr)_24rem]`.
// The lower part of the work panel: --shell-panel fills it at every width; from md
// --shell-radius rounds its bottom corners, the rim closes it and it clips its panes.
// The panes sit side by side from md, each an equal column. A docked peek (wave 4, D-96: a
// [data-slot=peek][data-mode=docked] child) takes an auto column after the list's minmax(0,1fr), so
// it sizes itself from --peek-width or its stored width. The panes are the floating peek's
// containing block (relative).
const AppShellPanes = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  ({ className, ...props }, ref) => (
    <main
      ref={ref}
      data-slot="app-shell-panes"
      className={cn(
        "relative grid max-md:grid-cols-[minmax(0,1fr)] md:[&:has(>[data-slot=peek][data-mode=docked])]:grid-cols-[minmax(0,1fr)_auto] bg-[var(--shell-panel,transparent)] [--interactive-hover:var(--panel-hover)] [--interactive-pressed:var(--panel-pressed)] md:min-h-0 md:grid-flow-col md:auto-cols-[minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)] md:mb-[var(--shell-inset,0px)] md:mr-[var(--shell-inset,0px)] md:overflow-hidden md:rounded-b-[var(--shell-radius,0px)] md:border md:border-t-0 md:border-[var(--shell-edge)]",
        className,
      )}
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
