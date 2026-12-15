import * as React from "react"
import fs from "node:fs"
import path from "node:path"
import { render } from "@testing-library/react"
import { compile, optimize } from "@tailwindcss/node"
import { Save } from "lucide-react"
import { describe, expect, it } from "vitest"

import { AppShellPanes } from "@/components/ui/app-shell"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

// Wave 4 slice 1 (W4-04, W4-07; D-96's column, D-105, Δ-214): Button wrap and its icon sizing,
// CardDescription as a block, and the shell's room for a docked peek. The browser draws them on
// ?component=button and ?component=card (workbench.spec.ts and workbench-card.spec.ts).

/** The CSS Tailwind 4 writes for an element's classes, as the showcase and the products build it. */
async function cssFor(element: Element): Promise<string> {
  const names = new Set<string>()
  for (const node of [element, ...element.querySelectorAll("[class]")]) for (const name of (node.getAttribute("class") ?? "").split(/\s+/)) if (name) names.add(name)
  const compiler = await compile('@import "tailwindcss/theme.css" theme(inline reference);\n@tailwind utilities;', { base: process.cwd(), onDependency: () => {} })
  return optimize(compiler.build([...names])).code
}

const css = fs.readFileSync(path.join(process.cwd(), "css/components.css"), "utf8")

describe("Button wrap (D-105, Boutique Q8)", () => {
  it("lets the label take two lines: the height a floor, balanced, centred, 6px above and below", async () => {
    const { container } = render(
      <Button variant="secondary" wrap>
        Marquer comme payé
      </Button>,
    )
    const button = container.querySelector("button")!
    expect(button).toHaveAttribute("data-wrap", "true")
    const classes = button.className.split(" ")
    for (const name of ["h-auto", "min-h-[max(var(--control-height),var(--touch-target-min))]", "whitespace-normal", "[text-wrap:balance]", "py-1.5", "text-center", "shrink"]) expect(classes).toContain(name)
    // tailwind-merge drops what wrap replaces, so no stale height or nowrap fights it.
    for (const name of ["h-[var(--control-height)]", "whitespace-nowrap", "py-0", "shrink-0"]) expect(classes).not.toContain(name)
    const out = await cssFor(button)
    expect(out).toMatch(/text-wrap:\s*balance/)
    expect(out).toMatch(/min-height:\s*max\(var\(--control-height\),\s*var\(--touch-target-min\)\)/)
  })

  it("keeps compact's padding, and an icon button ignores it", () => {
    const compact = render(<Button size="compact" wrap>Envoyer la facture</Button>).container.querySelector("button")!
    expect(compact.className).toContain("px-[var(--control-padding-x-compact,0.75rem)]")
    expect(compact).toHaveAttribute("data-wrap", "true")
    const icon = render(
      <Button size="icon" wrap aria-label="Enregistrer">
        <Save aria-hidden="true" />
      </Button>,
    ).container.querySelector("button")!
    expect(icon).not.toHaveAttribute("data-wrap")
    expect(icon.className).toContain("whitespace-nowrap")
    expect(icon.className).toContain("size-[var(--control-height)]")
  })

  it("is off by default: one line at --control-height", () => {
    const button = render(<Button>Save</Button>).container.querySelector("button")!
    expect(button).not.toHaveAttribute("data-wrap")
    expect(button.className).toContain("h-[var(--control-height)]")
    expect(button.className).toContain("whitespace-nowrap")
  })

  it("has a static twin, ud-btn-wrap, that an icon button ignores", () => {
    const rule = css.match(/\.ud-btn-wrap:where\(:not\(\.ud-btn-icon\)\) \{([^}]*)\}/)?.[1] ?? ""
    expect(rule).toMatch(/height: auto;/)
    expect(rule).toMatch(/min-height: max\(var\(--control-height\), var\(--touch-target-min\)\);/)
    expect(rule).toMatch(/white-space: normal;/)
    expect(rule).toMatch(/text-wrap: balance;/)
    expect(rule).toMatch(/padding-block: 0\.375rem;/)
    expect(rule).toMatch(/text-align: center;/)
  })
})

describe("Button icons (D-105, GlobalVision Q8)", () => {
  it("sizes an icon 16px unless it sets a size-*, never shrinks it and lets the press through", async () => {
    const { container } = render(
      <Button>
        <Save aria-hidden="true" />
        Save
      </Button>,
    )
    const button = container.querySelector("button")!
    for (const name of ["shrink-0", "[&_svg]:pointer-events-none", "[&_svg]:shrink-0", "[&_svg:not([class*='size-'])]:size-4"]) expect(button.className.split(" ")).toContain(name)
    const out = await cssFor(button)
    expect(out).toMatch(/svg:not\(\[class\*=['"]?size-['"]?\]\)\s*\{\s*width:\s*1rem;\s*height:\s*1rem;/)
    expect(out).toMatch(/svg\s*\{[^}]*pointer-events:\s*none/)
  })

  it("gives the static ud-btn's icons the same 16px, under any page class of its own", () => {
    expect(css).toMatch(/\.ud-btn :where\(svg\) \{ flex-shrink: 0; pointer-events: none; \}/)
    expect(css).toMatch(/\.ud-btn :where\(svg:not\(\[class\*="size-"\]\)\) \{ inline-size: 1rem; block-size: 1rem; \}/)
  })
})

describe("CardDescription (D-105)", () => {
  it("is a block with a div ref, so it may hold a list", () => {
    const ref = React.createRef<HTMLDivElement>()
    const { container } = render(
      <Card>
        <CardHeader>
          <CardTitle>Commande 1042</CardTitle>
          <CardDescription ref={ref}>
            Deux boîtes, prêtes vendredi.
            <ul>
              <li>24 casquettes</li>
            </ul>
          </CardDescription>
        </CardHeader>
      </Card>,
    )
    const description = container.querySelector('[data-slot="card-description"]')!
    expect(description.tagName).toBe("DIV")
    expect(ref.current).toBeInstanceOf(HTMLDivElement)
    expect(description.querySelector("ul")).not.toBeNull()
    expect(description.className).toContain("text-[var(--muted-foreground)]")
  })

  it("has a static twin, ud-card-description, on any element", () => {
    const rule = css.match(/\.ud-card-description \{([^}]*)\}/)?.[1] ?? ""
    expect(rule).toMatch(/font-size: var\(--text-sm, 0\.875rem\);/)
    expect(rule).toMatch(/color: var\(--muted-foreground\);/)
  })
})

describe("AppShellPanes: room for a docked peek (W4-04, D-96)", () => {
  it("is the floating peek's containing block and gives a docked peek an auto column from md", async () => {
    const { container } = render(
      <AppShellPanes>
        <section aria-label="Travaux">Liste</section>
        <aside data-slot="peek" data-mode="docked" aria-label="Aperçu">
          Aperçu
        </aside>
      </AppShellPanes>,
    )
    const panes = container.querySelector('[data-slot="app-shell-panes"]')!
    expect(panes.className.split(" ")).toContain("relative")
    expect(panes.className).toContain("md:[&:has(>[data-slot=peek][data-mode=docked])]:grid-cols-[minmax(0,1fr)_auto]")
    const out = await cssFor(panes)
    expect(out).toMatch(/:has\(\s*>\s*\[data-slot="?peek"?\]\[data-mode="?docked"?\]\)\s*\{\s*grid-template-columns:\s*minmax\(0,\s*1fr\) auto;/)
    expect(out).toMatch(/@media \(min-width: 48rem\)/)
  })

  it("keeps equal columns while no docked peek is a child", () => {
    const panes = render(<AppShellPanes><section aria-label="Un">1</section></AppShellPanes>).container.querySelector('[data-slot="app-shell-panes"]')!
    expect(panes.className).toContain("md:auto-cols-[minmax(0,1fr)]")
    expect(panes.className).toContain("md:grid-flow-col")
  })
})
