import * as React from "react"
import axe from "axe-core"
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { AppShell, AppShellHeader, AppShellPane, AppShellPanes, AppShellToolbar } from "@/components/ui/app-shell"
import { Button } from "@/components/ui/button"
import { Lockup } from "@/components/ui/lockup"

// v5.1.0 slice D (Task 17, D-119 proposed, amends D-19; gap sidebar-single-screen): a tool with one
// screen leaves the sidebar out. AppShell sidebar="none" writes data-sidebar="none" and draws one
// column at every width; the toolbar starts with the lockup and the panes fill the width. The work
// panel keeps its inset on all four sides from 768px (css/components.css, slice D), measured in
// tests/e2e/shell-and-record.spec.ts.

const oneScreen = (sidebar?: "full" | "rail" | "auto" | "none") => (
  <AppShell sidebar={sidebar}>
    <AppShellToolbar>
      <Lockup className="h-6" />
      <h1 className="mr-auto">Commandes de l’équipe</h1>
      <Button variant="ghost">Apparence</Button>
    </AppShellToolbar>
    <AppShellPanes>
      <AppShellPane aria-label="Commandes">Commandes</AppShellPane>
    </AppShellPanes>
  </AppShell>
)

describe("AppShell with no sidebar (sidebar-single-screen, D-119)", () => {
  it('sidebar="none" draws one column and writes data-sidebar="none" (sidebar-single-screen, D-119)', () => {
    const { container } = render(oneScreen("none"))
    const shell = container.firstElementChild as HTMLElement
    expect(shell).toHaveAttribute("data-sidebar", "none")
    expect(shell).not.toHaveClass("md:grid-cols-[var(--sidebar-width,14rem)_minmax(0,1fr)]")
    expect(shell).toHaveClass("md:grid-cols-[minmax(0,1fr)]", "max-md:grid-cols-[minmax(0,1fr)]")
    // The rows stay the shell's: the toolbar takes its own height, the panes the rest (D-42).
    expect(shell).toHaveClass("grid-rows-[auto_minmax(0,1fr)]", "md:h-svh", "md:overflow-hidden")
    // The lockup leads the toolbar: the toolbar's first child.
    const toolbar = shell.querySelector('[data-slot="app-shell-toolbar"]') as HTMLElement
    expect(toolbar.firstElementChild).toHaveAttribute("data-slot", "lockup")
    expect(shell.querySelector('[data-slot="app-shell-sidebar"]')).toBeNull()
  })

  it("keeps full, rail and auto on the sidebar's column, full by default (D-103)", () => {
    for (const mode of [undefined, "full", "rail", "auto"] as const) {
      const { container, unmount } = render(oneScreen(mode))
      const shell = container.firstElementChild as HTMLElement
      expect(shell).toHaveAttribute("data-sidebar", mode ?? "full")
      expect(shell).toHaveClass("md:grid-cols-[var(--sidebar-width,14rem)_minmax(0,1fr)]")
      expect(shell).not.toHaveClass("md:grid-cols-[minmax(0,1fr)]")
      unmount()
    }
  })

  it("an AppShellHeader takes the toolbar's place in a shell with no sidebar", () => {
    const { container } = render(
      <AppShell sidebar="none">
        <AppShellHeader breadcrumbs={<Lockup className="h-6" />} title="Commande B-1042" />
        <AppShellPanes>
          <AppShellPane aria-label="Commande">Lignes</AppShellPane>
        </AppShellPanes>
      </AppShell>,
    )
    expect(container.firstElementChild).toHaveAttribute("data-sidebar", "none")
    expect(screen.getByRole("heading", { level: 1, name: "Commande B-1042" })).toBeInTheDocument()
  })

  it("axe finds nothing on a one-screen shell with its lockup in the toolbar", async () => {
    const { container } = render(oneScreen("none"))
    expect((await axe.run(container)).violations.map((v) => v.id)).toEqual([])
  })
})
