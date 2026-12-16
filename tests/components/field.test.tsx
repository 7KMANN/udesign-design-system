import * as React from "react"
import axe from "axe-core"
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet, FieldTitle } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

import { applyTailwind } from "./tailwind"

// Δ-246: Field's grouping parts, FieldSet, FieldLegend, FieldGroup and FieldTitle, with shadcn's
// names and props, so GlobalVision's forms (the relation and cost forms, the login form) keep their
// calls when its local field-set.tsx goes. Spacing on the roles (DESIGN.md "Layout"): a heading and
// what it heads --space-4, a label and its control or a title and its description --space-2.

describe("Field grouping (Δ-246)", () => {
  it("names a FieldSet by its FieldLegend and marks each part's slot", () => {
    const set = React.createRef<HTMLFieldSetElement>()
    const legend = React.createRef<HTMLLegendElement>()
    const group = React.createRef<HTMLDivElement>()
    render(
      <FieldSet ref={set}>
        <FieldLegend ref={legend}>Adresse de livraison</FieldLegend>
        <FieldDescription>Où livrer la commande.</FieldDescription>
        <FieldGroup ref={group}>
          <Field>
            <FieldLabel htmlFor="rue">Rue</FieldLabel>
            <Input id="rue" />
          </Field>
          <Field>
            <FieldLabel htmlFor="ville">Ville</FieldLabel>
            <Input id="ville" />
          </Field>
        </FieldGroup>
      </FieldSet>,
    )
    const fieldset = screen.getByRole("group", { name: "Adresse de livraison" })
    expect(fieldset.tagName).toBe("FIELDSET")
    expect(fieldset).toBe(set.current)
    expect(fieldset).toHaveAttribute("data-slot", "field-set")
    expect(legend.current?.tagName).toBe("LEGEND")
    expect(legend.current).toHaveAttribute("data-slot", "field-legend")
    // A heading by default, as shadcn's.
    expect(legend.current).toHaveAttribute("data-variant", "legend")
    expect(group.current).toHaveAttribute("data-slot", "field-group")
    expect(screen.getByRole("textbox", { name: "Rue" })).toBeInTheDocument()
  })

  it("takes GlobalVision's calls: a label legend, a grid group, a title named by id", () => {
    render(
      <form>
        <FieldSet>
          <FieldLegend variant="label">Target Location</FieldLegend>
          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="base">Base</FieldLabel>
              <Input id="base" />
            </Field>
          </FieldGroup>
        </FieldSet>
        <Field data-invalid>
          <FieldTitle id="login-person">Qui se connecte</FieldTitle>
          <div role="radiogroup" aria-labelledby="login-person">
            <button type="button" role="radio" aria-checked="false">
              Kaleb
            </button>
          </div>
        </Field>
      </form>,
    )
    const legend = screen.getByText("Target Location")
    expect(legend).toHaveAttribute("data-variant", "label")
    // A caller's grid wins over the group's own column (cn merges them, as in a product).
    const group = legend.parentElement!.querySelector('[data-slot="field-group"]')!
    expect(group).toHaveClass("grid", "gap-4", "sm:grid-cols-2")
    expect(group).not.toHaveClass("flex")
    expect(screen.getByRole("radiogroup", { name: "Qui se connecte" })).toBeInTheDocument()
    expect(screen.getByText("Qui se connecte")).toHaveAttribute("data-slot", "field-title")
  })

  it("spaces on the roles: a heading 16px above, a label 8px, a heading's description 8px under it", async () => {
    const { container } = render(
      <>
        <FieldSet>
          <FieldLegend>Champs</FieldLegend>
          <FieldDescription>Les champs marqués * sont requis.</FieldDescription>
          <FieldGroup />
        </FieldSet>
        <FieldSet>
          <FieldLegend variant="label">Emplacement</FieldLegend>
          <FieldDescription>Base et table.</FieldDescription>
          <FieldGroup />
        </FieldSet>
      </>,
    )
    const removeStyles = await applyTailwind(container)
    try {
      const [heading, label] = screen.getAllByText(/Champs|Emplacement/)
      const [headingNote, labelNote] = screen.getAllByText(/requis|table/)
      expect(getComputedStyle(heading).marginBottom).toBe("1rem")
      expect(getComputedStyle(label).marginBottom).toBe("0.5rem")
      // The pull on a heading legend's description (16 less 8 leaves the --space-2 a title keeps) is a
      // sibling rule in the FieldSet's class, which jsdom's selector engine misreads (it takes the
      // escaped `>` and `+` in the class name for combinators). The browser measures it:
      // tests/e2e/workbench-coverage.spec.ts, "the Field page's sets space on the roles".
      expect(headingNote.closest('[data-slot="field-set"]')!.className).toContain("[&>[data-slot=field-legend][data-variant=legend]+[data-slot=field-description]]:-mt-2")
      expect(labelNote.previousElementSibling).toHaveAttribute("data-variant", "label")
      const group = container.querySelector('[data-slot="field-group"]')!
      expect(getComputedStyle(group).getPropertyValue("gap")).toBe("1rem")
      // The heading reads the profile's body size and the heading weight; the label variant FieldLabel's.
      expect(getComputedStyle(heading).fontSize).toBe("var(--text-body, 1rem)")
      expect(getComputedStyle(heading).fontWeight).toBe("var(--fw-heading, 600)")
      expect(getComputedStyle(label).fontSize).toBe("var(--text-sm, .875rem)")
    } finally {
      removeStyles()
    }
  })

  it("gives a disabled set's legend, and a title over a disabled control, the disabled colour", async () => {
    const { container } = render(
      <>
        <FieldSet disabled>
          <FieldLegend>Facturation</FieldLegend>
          <Field>
            <FieldLabel htmlFor="no">Numéro</FieldLabel>
            <Input id="no" />
          </Field>
        </FieldSet>
        <FieldSet>
          <FieldLegend>Livraison</FieldLegend>
        </FieldSet>
        <Field>
          <FieldTitle>Taille</FieldTitle>
          <Input aria-label="Taille" disabled />
        </Field>
      </>,
    )
    const removeStyles = await applyTailwind(container)
    try {
      expect(screen.getByRole("textbox", { name: "Numéro" })).toBeDisabled()
      expect(getComputedStyle(screen.getByText("Facturation")).color).toBe("var(--interactive-disabled-foreground)")
      expect(getComputedStyle(screen.getByText("Livraison")).color).not.toBe("var(--interactive-disabled-foreground)")
      expect(getComputedStyle(screen.getByText("Taille", { selector: "div" })).color).toBe("var(--interactive-disabled-foreground)")
    } finally {
      removeStyles()
    }
  })

  it("passes axe as a whole form group with its help and error", async () => {
    const { container } = render(
      <FieldSet>
        <FieldLegend>Contact</FieldLegend>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="courriel">Courriel</FieldLabel>
            <Input id="courriel" aria-invalid="true" aria-describedby="courriel-erreur" />
            <FieldError id="courriel-erreur">Entrez un courriel valide.</FieldError>
          </Field>
        </FieldGroup>
      </FieldSet>,
    )
    const results = await axe.run(container)
    expect(results.violations).toEqual([])
  })
})
