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
//
// The rail (wave 4, W4-28, D-103 proposed): sidebar="full" (the default), "rail" or "auto", written as
// data-sidebar. From 768px the rail is --sidebar-rail-width (4rem) wide; "auto" is full and folds to
// the rail at 880px or less. dist/tokens.css draws it (css/components.css, one rule set for this
// shell and ud-app-shell[data-sidebar]): the column, the NavItems' labels and counts out of sight
// but in their names, the group headings hidden. The person's choice is useSidebarMode() and the
// toggle SidebarToggle, both in nav-item. It sets no state, so it stays a server component.
//
// No sidebar (v5.1.0, D-119 proposed, amends D-19; gap sidebar-single-screen): "a tool with one screen
// does not need a sidebar". sidebar="none" draws one column at every width: leave AppShellSidebar out,
// put the lockup at the toolbar's start, and the Appearance setting, if the sidebar held it, behind a
// toolbar button that opens it in a Dialog. From 768px the work panel keeps its inset on the left too
// (css/components.css, for this shell and ud-app-shell[data-sidebar="none"] alike). The screen is still
// in AppShell (ban 27).
//
//   <AppShell sidebar="none">
//     <AppShellToolbar><Lockup className="h-6" /><h1 className="ud-h1 mr-auto">…</h1>…</AppShellToolbar>
//     <AppShellPanes>…</AppShellPanes>
//   </AppShell>

export interface AppShellProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * How the sidebar shows from 768px: "full" (--sidebar-width), "rail" (--sidebar-rail-width), "auto" (the
   * rail at 880px or less), or "none", a tool with one screen: no sidebar, one column (D-119).
   */
  sidebar?: "full" | "rail" | "auto" | "none"
}

const AppShell = React.forwardRef<HTMLDivElement, AppShellProps>(
  ({ className, sidebar = "full", ...props }, ref) => (
    <div
      ref={ref}
      data-slot="app-shell"
      data-sidebar={sidebar}
      className={cn(
        "grid min-h-svh grid-rows-[auto_minmax(0,1fr)] max-md:grid-cols-[minmax(0,1fr)] bg-[var(--background)] text-[var(--foreground)] text-[length:var(--text-body)] leading-[var(--text-body-leading,1.25rem)] [font-variant-numeric:var(--font-numeric-variant)] md:h-svh md:overflow-hidden",
        sidebar === "none" ? "md:grid-cols-[minmax(0,1fr)]" : "md:grid-cols-[var(--sidebar-width,14rem)_minmax(0,1fr)]",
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

// The top of the work panel, shared by AppShellToolbar and AppShellHeader (W4-20): the card fill,
// the inline padding, the panel's own ladder, the rim on three sides from md and the header
// divider under it.
const panelTop =
  "border-b border-[var(--header-divider)] bg-[var(--card)] px-[var(--toolbar-padding-x,1rem)] [--interactive-hover:var(--panel-hover)] [--interactive-pressed:var(--panel-pressed)] md:mr-[var(--shell-inset,0px)] md:mt-[var(--shell-inset,0px)] md:rounded-t-[var(--shell-radius,0px)] md:border-x md:border-t md:border-x-[var(--shell-edge)] md:border-t-[var(--shell-edge)]"

// The top of the work panel: --toolbar-height (44), the rim on three
// sides from md and the header divider under it. Its controls keep the profile's own
// height: 32 on a mouse from md in operations, 44 on touch and below md (ban 20).
const AppShellToolbar = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  ({ className, ...props }, ref) => (
    <header
      ref={ref}
      data-slot="app-shell-toolbar"
      className={cn("flex min-h-[var(--toolbar-height,var(--control-height))] items-center gap-2", panelTop, className)}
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

// AppShellHeader (wave 4, W4-20, roadmap spec 20, D-102 proposed): the top of a page that has a
// place, in place of AppShellToolbar, a name of its own beside D-52's PageHeader. One 44 row, the
// toolbar's height and rim: the breadcrumbs, then the actions (copy the link, "•••", then the page's
// one accent). A record page adds the title rows: an h1 at 20/600 (title takes a node, so an
// editable title is the product's own), a status icon before it, a trailing badge, a description,
// and tabs (underline Tabs or LinkTabs) whose own line replaces the bottom rule.
// The title row wraps (v5.2.0, P-17): the status icon stays at the title's start, and the badge drops
// under a long title instead of squeezing it, as it did to about 150px at 375. `status` is an icon
// only (it sizes [&_svg]:size-4); the record's one status box is the badge, after the title (D-75),
// and a category is words in the description, never a second box.
// Under 768px the breadcrumbs show the parent alone, after a back chevron, and the accent moves under the
// title at full width, the same element placed by the grid, never a copy. The product folds its other
// actions into its "•••" there: its copy button wears max-md:hidden and its Menu lists the copy
// under md:hidden. It sets no state, so it stays a server component.
//
//   <AppShellHeader
//     breadcrumbs={<Breadcrumbs items={crumbs} linkAs={Link} />}
//     actions={<><CopyButton className="max-md:hidden" ... /><RecordMenu /></>}
//     accent={<Button>Lancer la production</Button>}
//     title="J-2418, 48 casquettes brodées"
//     badge={<StatusBadge tone="progress">En production</StatusBadge>}
//     description="Club de soccer Les Faucons · Brodé"
//     tabs={<LinkTabs aria-label="Sections">...</LinkTabs>}
//   />
export interface AppShellHeaderProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** The first row's start: a Breadcrumbs. */
  breadcrumbs?: React.ReactNode
  /** The first row's end: copy the link, "•••". */
  actions?: React.ReactNode
  /** The page's one accent action: last in the first row from 768px, under the title below it. */
  accent?: React.ReactNode
  /** The h1 of a record page, 20/600. A node, so the product can make it editable. */
  title?: React.ReactNode
  /** An icon only, before the title, with its own accessible name: never a chip or a tag (P-17). */
  status?: React.ReactNode
  /** The record's one box after the title, its status (D-75); it drops under a long title. */
  badge?: React.ReactNode
  /** A line under the title, muted. */
  description?: React.ReactNode
  /** The page's sections, underline Tabs or LinkTabs: their line replaces the header's bottom rule. */
  tabs?: React.ReactNode
}

const AppShellHeader = React.forwardRef<HTMLElement, AppShellHeaderProps>(
  ({ accent, actions, badge, breadcrumbs, className, description, status, tabs, title, ...props }, ref) => (
    <header
      ref={ref}
      data-slot="app-shell-header"
      data-tabs={tabs ? "" : undefined}
      className={cn(
        "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 [grid-template-areas:'crumbs_actions'_'heading_heading'_'accent_accent'_'tabs_tabs'] md:grid-cols-[minmax(0,1fr)_auto_auto] md:[grid-template-areas:'crumbs_actions_accent'_'heading_heading_heading'_'tabs_tabs_tabs']",
        panelTop,
        "data-[tabs]:border-b-0",
        className,
      )}
      {...props}
    >
      <div data-slot="app-shell-header-breadcrumbs" className="flex min-h-[var(--toolbar-height,var(--control-height))] min-w-0 items-center [grid-area:crumbs]">
        {breadcrumbs}
      </div>
      {actions ? (
        <div data-slot="app-shell-header-actions" className="flex min-h-[var(--toolbar-height,var(--control-height))] items-center justify-end gap-1 [grid-area:actions]">
          {actions}
        </div>
      ) : null}
      {accent ? (
        <div data-slot="app-shell-header-accent" className="flex items-center pb-3 [grid-area:accent] max-md:[&>*]:w-full md:min-h-[var(--toolbar-height,var(--control-height))] md:pb-0">
          {accent}
        </div>
      ) : null}
      {title ? (
        <div data-slot="app-shell-header-heading" className="flex min-w-0 flex-col gap-1 pb-3 pt-1 [grid-area:heading]">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <div className="flex min-w-0 items-center gap-2">
              {status ? (
                <span data-slot="app-shell-header-status" className="flex shrink-0 items-center [&_svg]:size-4">
                  {status}
                </span>
              ) : null}
              <h1
                data-slot="app-shell-header-title"
                className="m-0 min-w-0 text-[length:var(--text-h1,1.25rem)] leading-[1.4] font-[number:var(--fw-heading,600)] text-[var(--foreground)] [overflow-wrap:anywhere]"
              >
                {title}
              </h1>
            </div>
            {badge ? (
              <span data-slot="app-shell-header-badge" className="flex shrink-0 items-center">
                {badge}
              </span>
            ) : null}
          </div>
          {description ? (
            <p data-slot="app-shell-header-description" className="m-0 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)]">
              {description}
            </p>
          ) : null}
        </div>
      ) : null}
      {tabs ? (
        <div data-slot="app-shell-header-tabs" className="-mx-[var(--toolbar-padding-x,1rem)] min-w-0 px-[var(--toolbar-padding-x,1rem)] shadow-[inset_0_-1px_0_var(--header-divider)] [grid-area:tabs]">
          {tabs}
        </div>
      ) : null}
    </header>
  ),
)
AppShellHeader.displayName = "AppShellHeader"

export { AppShell, AppShellHeader, AppShellPane, AppShellPanes, AppShellSidebar, AppShellToolbar }
