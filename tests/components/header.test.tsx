import * as React from "react"
import fs from "node:fs"
import path from "node:path"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import axe from "axe-core"
import { afterEach, describe, expect, it, vi } from "vitest"

import { AppShellHeader, AppShellToolbar } from "@/components/ui/app-shell"
import { BREADCRUMBS_WORDS, Breadcrumbs } from "@/components/ui/breadcrumbs"
import { Button } from "@/components/ui/button"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu"

// Wave 4 slice 3 (W4-19, W4-20; D-102 and Δ-205 proposed): Breadcrumbs writes the ud-breadcrumbs
// markup, the page itself is aria-current, a crumb's chevron hands the product its Menu, the words
// follow the nearest lang, and a router link replaces the plain one. AppShellHeader places its parts,
// makes the title the page's h1 and lets the tabs replace its bottom rule. The phone rule (only the
// parent, as "← Commandes") is CSS: tests/e2e/dates.spec.ts measures it at 375.

afterEach(() => {
  document.documentElement.lang = "en"
})

const css = fs.readFileSync(path.resolve(__dirname, "../../css/components.css"), "utf8")
const catalog = fs.readFileSync(path.resolve(__dirname, "../../examples/static-catalog.html"), "utf8")

const ITEMS = [
  { label: "Commandes", href: "/commandes" },
  { label: "En production", href: "/commandes?vue=production" },
  { label: "J-2418 Casquettes brodées" },
]

describe("Breadcrumbs (W4-19)", () => {
  it("names the trail, links the ancestors and marks the page itself", () => {
    render(<Breadcrumbs items={ITEMS} lang="fr" />)
    const nav = screen.getByRole("navigation", { name: "Fil d'Ariane" })
    expect(nav).toHaveClass("ud-breadcrumbs")
    expect(nav).toHaveAttribute("data-slot", "breadcrumbs")
    const list = within(nav).getByRole("list")
    expect(within(list).getAllByRole("listitem")).toHaveLength(3)
    expect(within(nav).getByRole("link", { name: "Commandes" })).toHaveAttribute("href", "/commandes")
    expect(within(nav).getByRole("link", { name: "En production" })).toHaveAttribute("href", "/commandes?vue=production")
    const current = within(nav).getByText("J-2418 Casquettes brodées")
    expect(current.tagName).toBe("SPAN")
    expect(current).toHaveAttribute("aria-current", "page")
    // The page itself is never a link, even with an href.
    expect(within(nav).getAllByRole("link")).toHaveLength(2)
  })

  it("draws no separator in the markup: the stylesheet does, with empty alternative text", () => {
    const { container } = render(<Breadcrumbs items={ITEMS} lang="fr" />)
    expect(container.textContent).toBe("CommandesEn productionJ-2418 Casquettes brodées")
    expect(css).toMatch(/\.ud-breadcrumbs li \+ li::before \{\s*content: "\/";\s*content: "\/" \/ "";/)
  })

  it("an ancestor without an href is plain text", () => {
    render(<Breadcrumbs items={[{ label: "Atelier" }, { label: "Commandes", href: "/commandes" }, { label: "J-2418" }]} lang="fr" />)
    expect(screen.getByText("Atelier").tagName).toBe("SPAN")
    expect(screen.getByText("Atelier")).not.toHaveAttribute("aria-current")
  })

  it("renders the product's router link (ban 17)", () => {
    // linkAs, as DataTable's (Kaleb, question 122, option b).
    const RouterLink = vi.fn(({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) => (
      <a href={href} className={className} data-router="">
        {children}
      </a>
    ))
    render(<Breadcrumbs items={ITEMS} linkAs={RouterLink} lang="fr" />)
    expect(RouterLink).toHaveBeenCalledTimes(2)
    expect(RouterLink.mock.calls[0][0]).toMatchObject({ href: "/commandes", children: "Commandes" })
    expect(screen.getByRole("link", { name: "Commandes" })).toHaveAttribute("data-router")
  })

  it("a crumb's chevron hands its button to the product's Menu", async () => {
    const user = userEvent.setup()
    const pick = vi.fn()
    render(
      <Breadcrumbs
        lang="fr"
        items={[
          ITEMS[0],
          {
            ...ITEMS[1],
            menu: (trigger) => (
              <Menu>
                <MenuTrigger render={trigger} />
                <MenuContent aria-label="Vues">
                  <MenuItem onClick={pick}>En retard</MenuItem>
                </MenuContent>
              </Menu>
            ),
          },
          ITEMS[2],
        ]}
      />,
    )
    const chevron = screen.getByRole("button", { name: "Autres vues : En production" })
    expect(chevron).toHaveClass("ud-breadcrumbs-menu")
    expect(chevron).toHaveAttribute("aria-haspopup", "menu")
    expect(chevron).toHaveAttribute("data-slot", "breadcrumbs-menu")
    expect(chevron.closest("li")).toHaveTextContent("En production")
    await user.click(chevron)
    // The menu opens a tick after the click returns (Base UI), so wait for it rather than read it at once.
    await waitFor(() => expect(chevron).toHaveAttribute("aria-expanded", "true"))
    await user.click(await screen.findByRole("menuitem", { name: "En retard" }))
    expect(pick).toHaveBeenCalledTimes(1)
  })

  it("speaks the nearest lang, and every word is a prop", () => {
    const { unmount } = render(
      <div lang="en-CA">
        <Breadcrumbs items={[{ label: "Orders", href: "/orders", menu: (trigger) => trigger }, { label: "J-2418" }]} />
      </div>,
    )
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Other views: Orders" })).toBeInTheDocument()
    unmount()
    render(<Breadcrumbs items={ITEMS} lang="fr" words={{ label: "Vous êtes ici" }} />)
    expect(screen.getByRole("navigation", { name: "Vous êtes ici" })).toBeInTheDocument()
    expect(BREADCRUMBS_WORDS.en.menu("Orders")).toBe("Other views: Orders")
  })

  it("writes the static catalog's ud-breadcrumbs markup", () => {
    const section = catalog.match(/<nav class="ud-breadcrumbs" aria-label="Fil d'Ariane"[^>]*>[\s\S]*?<\/nav>/)?.[0]
    expect(section, "examples/static-catalog.html shows ud-breadcrumbs").toBeTruthy()
    const host = document.createElement("div")
    host.innerHTML = section!
    const staticNav = host.firstElementChild!
    // The catalog's own crumbs, rendered by the React Breadcrumbs.
    const items = [...staticNav.querySelectorAll("li")].map((li) => {
      const link = li.querySelector("a")
      return { label: li.textContent!.trim(), href: link?.getAttribute("href") ?? undefined }
    })
    const { container } = render(<Breadcrumbs items={items} lang="fr" />)
    const reactNav = container.firstElementChild!
    const shape = (nav: Element) => ({
      nav: [nav.tagName, nav.getAttribute("class"), nav.getAttribute("aria-label")],
      items: [...nav.querySelectorAll("ol > li")].map((li) =>
        [...li.children].map((child) => [child.tagName, child.getAttribute("href"), child.getAttribute("aria-current"), child.textContent!.trim()]),
      ),
    })
    expect(shape(reactNav)).toEqual(shape(staticNav))
  })

  it("renders without axe violations", async () => {
    const { container } = render(
      <main>
        <Breadcrumbs items={[ITEMS[0], { ...ITEMS[1], menu: (trigger) => trigger }, ITEMS[2]]} lang="fr" />
      </main>,
    )
    expect((await axe.run(container)).violations).toEqual([])
  })
})

describe("AppShellHeader (W4-20)", () => {
  const header = (extra: Partial<React.ComponentProps<typeof AppShellHeader>> = {}) => (
    <AppShellHeader
      breadcrumbs={<Breadcrumbs items={ITEMS} lang="fr" />}
      actions={
        <Button variant="ghost" size="icon" aria-label="Copier le lien">
          ⧉
        </Button>
      }
      accent={<Button>Facturer</Button>}
      title="J-2418 Casquettes brodées"
      badge={<span>Brodé</span>}
      description="Club de soccer Les Faucons, 48 casquettes"
      {...extra}
    />
  )

  it("places the breadcrumbs, the actions, the accent, the title and its description", () => {
    const { container } = render(header())
    const root = container.querySelector('[data-slot="app-shell-header"]')!
    expect(root.tagName).toBe("HEADER")
    expect(root.querySelector('[data-slot="app-shell-header-breadcrumbs"]')).toContainElement(screen.getByRole("navigation"))
    expect(root.querySelector('[data-slot="app-shell-header-actions"]')).toContainElement(screen.getByRole("button", { name: "Copier le lien" }))
    expect(root.querySelector('[data-slot="app-shell-header-accent"]')).toContainElement(screen.getByRole("button", { name: "Facturer" }))
    expect(screen.getByRole("heading", { level: 1, name: "J-2418 Casquettes brodées" })).toHaveAttribute("data-slot", "app-shell-header-title")
    expect(root.querySelector('[data-slot="app-shell-header-badge"]')).toHaveTextContent("Brodé")
    expect(root.querySelector('[data-slot="app-shell-header-description"]')).toHaveTextContent("Club de soccer Les Faucons")
    // The grid: crumbs and actions on the first row; the accent under the title below 768px, after the actions from it.
    expect(root.className).toContain("[grid-template-areas:'crumbs_actions'_'heading_heading'_'accent_accent'_'tabs_tabs']")
    expect(root.className).toContain("md:[grid-template-areas:'crumbs_actions_accent'_'heading_heading_heading'_'tabs_tabs_tabs']")
    expect(root.querySelector('[data-slot="app-shell-header-accent"]')!.className).toContain("max-md:[&>*]:w-full")
  })

  it("sits on the toolbar's panel top, and its tabs replace the bottom rule", () => {
    const { container, rerender } = render(header())
    const root = () => container.querySelector('[data-slot="app-shell-header"]')!
    expect(root()).not.toHaveAttribute("data-tabs")
    expect(root().className).toContain("border-b border-[var(--header-divider)]")
    rerender(header({ tabs: <nav aria-label="Sections">Aperçu</nav> }))
    expect(root()).toHaveAttribute("data-tabs", "")
    expect(root().className).toContain("data-[tabs]:border-b-0")
    expect(root().querySelector('[data-slot="app-shell-header-tabs"]')!.className).toContain("shadow-[inset_0_-1px_0_var(--header-divider)]")
    // The toolbar keeps the same top: the card fill, the padding and the panel's ladder.
    const toolbar = render(<AppShellToolbar>Commandes</AppShellToolbar>).container.firstElementChild!
    for (const part of ["bg-[var(--card)]", "px-[var(--toolbar-padding-x,1rem)]", "[--interactive-hover:var(--panel-hover)]", "md:rounded-t-[var(--shell-radius,0px)]"]) {
      expect(toolbar.className).toContain(part)
      expect(root().className).toContain(part)
    }
  })

  it("leaves out what it is not given", () => {
    const { container } = render(<AppShellHeader breadcrumbs={<Breadcrumbs items={ITEMS} lang="fr" />} />)
    for (const slot of ["actions", "accent", "heading", "tabs"]) {
      expect(container.querySelector(`[data-slot="app-shell-header-${slot}"]`)).toBeNull()
    }
    expect(screen.queryByRole("heading")).toBeNull()
  })

  it("renders a status before the title", () => {
    render(header({ status: <span role="img" aria-label="En production">●</span> }))
    const heading = screen.getByRole("heading", { level: 1 })
    const status = screen.getByRole("img", { name: "En production" })
    expect(status.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it("renders without axe violations", async () => {
    const { container } = render(<div>{header({ tabs: <nav aria-label="Sections"><a href="#apercu" aria-current="page">Aperçu</a></nav> })}</div>)
    expect((await axe.run(container, { rules: { region: { enabled: false } } })).violations).toEqual([])
  })
})
