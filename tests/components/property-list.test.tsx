import * as React from "react"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import axe from "axe-core"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { EditableText } from "@/components/ui/editable-text"
import { Picker } from "@/components/ui/picker"
import { Property, PROPERTY_SEARCH_FROM, PropertyFoot, PropertyGroup, PropertyList } from "@/components/ui/property-list"

// W4-23 (D-97 proposed): a record's properties. Now is Friday 11 December 2026 at 12:00 in Toronto.
// The browser (both profiles and themes, 375): ?component=property-list and tests/e2e/record.spec.ts.
const NOW = "2026-12-11T17:00:00Z"
const ZONE = "America/Toronto"
const STATUS = [
  { value: "production", label: "En production" },
  { value: "ready", label: "Prêt" },
]

async function noViolations(container: HTMLElement) {
  const result = await axe.run(container, { rules: { region: { enabled: false } } })
  expect(result.violations.map((violation) => violation.id)).toEqual([])
}

beforeEach(() => {
  document.documentElement.lang = "fr-CA"
})

afterEach(() => vi.unstubAllGlobals())

describe("PropertyList", () => {
  it("is a <dl>: each label 12/16 muted over its value, no row lines, no card", async () => {
    const { container } = render(
      <PropertyList>
        <Property label="Statut">
          <Picker trigger="ghost" label="Statut" items={STATUS} value="production" />
        </Property>
        <Property label="Prochaine étape">
          <EditableText value="Envoyer l'épreuve" onCommit={() => {}} />
        </Property>
      </PropertyList>,
    )
    const list = container.querySelector('[data-slot="property-list"]')!
    const dl = list.querySelector("dl")!
    expect(dl).toHaveAttribute("data-slot", "property-items")
    expect(dl.querySelectorAll(':scope > [data-slot="property"]')).toHaveLength(2)
    const label = screen.getByText("Statut", { selector: "dt" })
    expect(label.className).toContain("text-[length:var(--text-xs,0.75rem)]")
    expect(label.className).toContain("leading-[var(--text-xs-leading,1rem)]")
    expect(label.className).toContain("text-[var(--muted-foreground)]")
    const value = label.nextElementSibling as HTMLElement
    expect(value.tagName).toBe("DD")
    expect(value.className).toContain("text-[length:var(--text-sm,0.875rem)]")
    for (const node of [list, dl, ...dl.children]) {
      expect((node as HTMLElement).className).not.toMatch(/\bborder\b|border-b|shadow|bg-\[var\(--card\)\]/)
    }
    // The value is its control, named by its label and its value.
    expect(screen.getByRole("combobox", { name: /Statut/ })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Prochaine étape Envoyer l'épreuve" })).toBeInTheDocument()
    await noViolations(container)
  })

  it("a read-only value is plain text with a lock that says why, on hover, focus and a press", async () => {
    const user = userEvent.setup()
    const { container } = render(
      <PropertyList>
        <Property label="Facture" readOnly="Émise : elle change dans Invoice Ninja.">
          F-1042
        </Property>
      </PropertyList>,
    )
    const property = container.querySelector('[data-slot="property"]')!
    expect(property).toHaveAttribute("data-readonly")
    expect(within(property as HTMLElement).queryByRole("button", { name: /F-1042/ })).toBeNull()
    const lock = screen.getByRole("button", { name: "Pourquoi verrouillé" })
    expect(lock).toHaveAttribute("data-slot", "property-lock")
    expect(lock).toHaveAttribute("aria-expanded", "false")
    // 24px on a mouse from 768px, the 44px target on touch and under it.
    expect(lock.className).toContain("size-11")
    expect(lock.className).toContain("md:pointer-fine:size-6")
    expect(lock.className).toContain("active:bg-[var(--interactive-pressed)]")
    const reason = container.querySelector('[data-slot="property-reason"]') as HTMLElement
    expect(reason).not.toBeVisible()
    await user.click(lock)
    expect(lock).toHaveAttribute("aria-expanded", "true")
    expect(reason).toBeVisible()
    expect(reason).toHaveTextContent("Émise : elle change dans Invoice Ninja.")
    expect(lock.getAttribute("aria-controls")).toBe(reason.id)
    await noViolations(container)
  })

  it("names an empty value's action, never a dash", () => {
    render(
      <PropertyList>
        <Property label="Transporteur" readOnly="Choisi à l'impression de l'étiquette." empty="Pas encore choisi" />
        <Property label="Note" empty="Ajouter une note" />
      </PropertyList>,
    )
    expect(screen.getByText("Pas encore choisi")).toBeInTheDocument()
    expect(screen.getByText("Ajouter une note")).toHaveAttribute("data-slot", "property-empty")
    expect(document.body.textContent).not.toMatch(/\u2014|\u2013/)
  })

  it("shows no search up to 12 properties", () => {
    render(
      <PropertyList>
        {Array.from({ length: PROPERTY_SEARCH_FROM - 1 }, (_, index) => (
          <Property key={index} label={`Propriété ${index + 1}`}>
            valeur
          </Property>
        ))}
      </PropertyList>,
    )
    expect(PROPERTY_SEARCH_FROM).toBe(13)
    expect(screen.queryByRole("search")).toBeNull()
  })

  it("past 12, a search filters by label, accents aside, through groups; nothing found is said", async () => {
    const user = userEvent.setup()
    const labels = ["Statut", "Responsable", "Échéance", "Paiement", "Méthode", "Quantité", "Client", "Contact", "Vêtement", "Couleur", "Position", "Fil"]
    const { container } = render(
      <PropertyList>
        {labels.map((label) => (
          <Property key={label} label={label}>
            valeur
          </Property>
        ))}
        <PropertyGroup heading="Livraison">
          <Property label="Adresse">1 rue Exemple</Property>
          <Property label="Transporteur">Purolator</Property>
        </PropertyGroup>
      </PropertyList>,
    )
    const search = screen.getByRole("searchbox", { name: "Filtrer les propriétés" })
    await user.type(search, "echeance")
    expect(container.querySelectorAll('[data-slot="property"]')).toHaveLength(1)
    expect(screen.getByText("Échéance")).toBeInTheDocument()
    expect(screen.queryByText("Livraison")).toBeNull()
    await user.clear(search)
    await user.type(search, "transp")
    expect(screen.getByText("Livraison")).toBeInTheDocument()
    expect(screen.getByText("Transporteur").closest("details")).toHaveAttribute("open")
    expect(screen.queryByText("Adresse")).toBeNull()
    await user.clear(search)
    await user.type(search, "zzz")
    expect(container.querySelectorAll('[data-slot="property"]')).toHaveLength(0)
    expect(screen.getByRole("status")).toHaveTextContent("Aucune propriété ne correspond")
    await user.clear(search)
    expect(container.querySelectorAll('[data-slot="property"]')).toHaveLength(14)
    expect(screen.getByRole("status")).toBeEmptyDOMElement()
  })

  it("a group folds its properties through Disclosure", async () => {
    const user = userEvent.setup()
    render(
      <PropertyList>
        <PropertyGroup heading="Livraison">
          <Property label="Adresse">1 rue Exemple</Property>
        </PropertyGroup>
      </PropertyList>,
    )
    const group = screen.getByText("Livraison").closest("details")!
    expect(group).toHaveClass("ud-disclosure")
    expect(group).toHaveAttribute("data-slot", "property-group")
    expect(group).toHaveAttribute("open")
    await user.click(screen.getByText("Livraison"))
    expect(group).not.toHaveAttribute("open")
  })

  it("the foot says who made the record and when it changed, each time a Tab stop on a mouse", async () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: true, media: query, addEventListener() {}, removeEventListener() {} }))
    const { container } = render(
      <PropertyList>
        <PropertyFoot created="2026-12-08T17:00:00Z" createdBy="Jules" updated="2026-12-10T15:00:00Z" now={NOW} zone={ZONE} />
      </PropertyList>,
    )
    const foot = container.querySelector('[data-slot="property-foot"]') as HTMLElement
    expect(foot.textContent).toContain("Créée")
    expect(foot.textContent).toContain("il y a 3 jours")
    expect(foot.textContent).toContain("par Jules")
    expect(foot.textContent).toContain("Modifiée")
    expect(foot.textContent).toContain("hier")
    expect(foot.textContent).toContain("·")
    const times = foot.querySelectorAll('[data-slot="relative-time"]')
    expect(times).toHaveLength(2)
    for (const time of times) expect(time).toHaveAttribute("tabindex", "0")
    await noViolations(container)
  })

  it("on touch and under 768px the foot's times are text, no 16px Tab stop (ban 20)", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }))
    const { container } = render(<PropertyFoot created="2026-12-08T17:00:00Z" now={NOW} zone={ZONE} />)
    const time = container.querySelector('[data-slot="relative-time"]')!
    expect(time).not.toHaveAttribute("tabindex")
    expect(time).toHaveAttribute("title", expect.stringContaining("décembre 2026"))
  })

  it("speaks English after the nearest lang", () => {
    const { container } = render(
      <div lang="en">
        <PropertyList>
          <Property label="Invoice" readOnly="Issued.">
            F-1042
          </Property>
          <PropertyFoot created="2026-12-08T17:00:00Z" createdBy="Jules" now={NOW} zone={ZONE} />
        </PropertyList>
      </div>,
    )
    expect(screen.getByRole("button", { name: "Why it is locked" })).toBeInTheDocument()
    const foot = container.querySelector('[data-slot="property-foot"]')!
    expect(foot.textContent).toMatch(/^Created 3 days ago.* by Jules$/)
    expect(foot.textContent).not.toContain("·")
  })
})
