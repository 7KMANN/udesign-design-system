import * as React from "react"
import axe from "axe-core"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { APPEARANCE_WORDS, densityChoices, densityNote, readAppearance, themeChoices, writeAppearance } from "@/components/ui/appearance-core"
import { AppearanceProvider } from "@/components/ui/appearance-provider"
import { AppearanceSettings } from "@/components/ui/appearance-settings"
import { applyAppearance } from "@/components/ui/use-appearance"
import { markup as appearanceMarkup } from "../../js/static/appearance"

// v5.2.0 (Q-07): the Appearance setting as a registry part, AppearanceSettings, and its static twin
// ud-appearance. One order and one set of words, both choices segmented; it reads the app's
// AppearanceProvider (Δ-274), so the setting is held once. The static twin writes the same classes and
// words (udStatic.markup.appearance, py/udstatic appearance()) and runs the same core.

const clean = () => {
  localStorage.clear()
  for (const name of ["data-theme", "data-density", "data-density-default", "data-single-keys"]) document.documentElement.removeAttribute(name)
}

beforeEach(() => {
  clean()
  document.documentElement.lang = "fr-CA"
})

afterEach(() => {
  clean()
  vi.restoreAllMocks()
})

const names = (group: HTMLElement) => within(group).getAllByRole("radio").map((radio) => radio.textContent)

describe("AppearanceSettings", () => {
  it("is one section named Apparence: Thème then Densité, both segmented, in the one order", () => {
    render(
      <AppearanceProvider storageKey={null}>
        <AppearanceSettings />
      </AppearanceProvider>,
    )
    const section = screen.getByRole("region", { name: "Apparence" })
    expect(section).toHaveClass("ud-appearance")
    expect(section).toHaveAttribute("data-slot", "appearance-settings")
    expect(screen.getByText("S’applique à tout l’outil, sur cet appareil.")).toHaveClass("ud-appearance-description")
    const [theme, density] = screen.getAllByRole("radiogroup")
    expect(theme).toHaveAccessibleName("Thème")
    expect(names(theme)).toEqual(["Clair", "Sombre", "Système"])
    expect(density).toHaveAccessibleName("Densité")
    expect(names(density)).toEqual(["Standard", "Compacte"])
    for (const group of [theme, density]) expect(group).toHaveAttribute("data-variant", "segmented")
    expect(theme).toHaveAccessibleDescription("Système suit le réglage clair ou sombre de l’appareil.")
    expect(density).toHaveAccessibleDescription("La hauteur des rangées des tableaux sur un ordinateur, 44 px en Standard et 36 px en Compacte. Un écran tactile garde 44 px.")
    expect(screen.getByRole("switch", { name: "Raccourcis d’une touche" })).toBeChecked()
  })

  it("applies each choice at once on <html> and keeps it under the provider's key", async () => {
    const onChange = vi.fn()
    render(
      <AppearanceProvider storageKey="parquet-appearance" onChange={onChange}>
        <AppearanceSettings />
      </AppearanceProvider>,
    )
    await userEvent.click(screen.getByRole("radio", { name: "Sombre" }))
    expect(document.documentElement).toHaveAttribute("data-theme", "dark")
    await userEvent.click(screen.getByRole("radio", { name: "Compacte" }))
    expect(document.documentElement).toHaveAttribute("data-density", "compact")
    await userEvent.click(screen.getByRole("switch", { name: "Raccourcis d’une touche" }))
    expect(document.documentElement).toHaveAttribute("data-single-keys", "off")
    expect(JSON.parse(localStorage.getItem("parquet-appearance") ?? "null")).toEqual({ theme: "dark", density: "compact", singleKeys: "off" })
    expect(onChange).toHaveBeenLastCalledWith({ theme: "dark", density: "compact", singleKeys: "off" })
  })

  it("offers Automatique first only for a product with a screen that opens compact, and says what it keeps", async () => {
    render(
      <AppearanceProvider storageKey={null}>
        <AppearanceSettings compactScreens="le tableau de production" />
      </AppearanceProvider>,
    )
    const density = screen.getAllByRole("radiogroup")[1]
    expect(names(density)).toEqual(["Automatique", "Standard", "Compacte"])
    expect(screen.getByRole("radio", { name: "Automatique" })).toBeChecked()
    expect(density).toHaveAccessibleDescription(/Automatique met le tableau de production en 36 px et le reste en 44 px\. Un écran tactile garde 44 px\.$/)
    await userEvent.click(screen.getByRole("radio", { name: "Standard" }))
    expect(document.documentElement).toHaveAttribute("data-density", "default")
    await userEvent.click(screen.getByRole("radio", { name: "Automatique" }))
    expect(document.documentElement).not.toHaveAttribute("data-density")
  })

  it("shows the product's density as chosen until the person chooses, where there is no Automatique", () => {
    render(
      <AppearanceProvider storageKey={null} defaultDensity="compact">
        <AppearanceSettings defaultDensity="compact" />
      </AppearanceProvider>,
    )
    expect(screen.getByRole("radio", { name: "Compacte" })).toBeChecked()
    expect(document.documentElement).not.toHaveAttribute("data-density")
  })

  it("leaves Densité and the switch out with density={false}, and the switch alone with shortcuts={false}", () => {
    const { unmount } = render(
      <AppearanceProvider storageKey={null}>
        <AppearanceSettings density={false} />
      </AppearanceProvider>,
    )
    expect(screen.getAllByRole("radiogroup")).toHaveLength(1)
    expect(screen.queryByText("Densité")).toBeNull()
    expect(screen.queryByRole("switch")).toBeNull()
    unmount()
    render(
      <AppearanceProvider storageKey={null}>
        <AppearanceSettings shortcuts={false} />
      </AppearanceProvider>,
    )
    expect(screen.getAllByRole("radiogroup")).toHaveLength(2)
    expect(screen.queryByRole("switch")).toBeNull()
  })

  it("draws no heading in a dialog that has its own (heading={false}), and names the account when it saves there", () => {
    const { container, unmount } = render(
      <AppearanceProvider storageKey={null}>
        <AppearanceSettings heading={false} />
      </AppearanceProvider>,
    )
    expect(screen.queryByRole("heading")).toBeNull()
    expect(screen.queryByRole("region")).toBeNull()
    expect(container.querySelector(".ud-appearance")?.tagName).toBe("DIV")
    unmount()
    render(
      <AppearanceProvider storageKey={null}>
        <AppearanceSettings account />
      </AppearanceProvider>,
    )
    expect(screen.getByText("S’applique à tout l’outil, sur cet appareil et dans votre compte.")).toBeInTheDocument()
  })

  it("speaks English under lang=en, and takes words as props", () => {
    render(
      <div lang="en">
        <AppearanceProvider storageKey={null}>
          <AppearanceSettings compactScreens="the production table" words={{ title: "Display" }} />
        </AppearanceProvider>
      </div>,
    )
    expect(screen.getByRole("region", { name: "Display" })).toBeInTheDocument()
    const [theme, density] = screen.getAllByRole("radiogroup")
    expect(names(theme)).toEqual(["Light", "Dark", "System"])
    expect(names(density)).toEqual(["Automatic", "Standard", "Compact"])
    expect(density).toHaveAccessibleDescription(/Automatic sets the production table at 36 px and the rest at 44 px\./)
  })

  it("needs an AppearanceProvider above it, so the setting is held once", () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => render(<AppearanceSettings />)).toThrow(/AppearanceProvider/)
  })

  it("renders without axe violations", async () => {
    const { container } = render(
      <AppearanceProvider storageKey={null}>
        <AppearanceSettings compactScreens="le tableau de production" />
      </AppearanceProvider>,
    )
    expect((await axe.run(container)).violations).toEqual([])
  })
})

describe("appearance-core.ts (Q-07)", () => {
  it("writes on <html> exactly what the hook's applyAppearance writes", () => {
    const a = document.createElement("div")
    const b = document.createElement("div")
    b.setAttribute("data-density", "floor")
    a.setAttribute("data-density", "floor")
    for (const theme of ["light", "dark"] as const) {
      for (const density of ["auto", "default", "compact"] as const) {
        for (const product of ["default", "compact"] as const) {
          for (const keys of ["on", "off"] as const) {
            applyAppearance(theme, density, a, product, keys)
            writeAppearance(b, theme, density, product, keys)
            expect(b.outerHTML, `${theme} ${density} ${product} ${keys}`).toBe(a.outerHTML)
          }
        }
      }
    }
  })

  it("reads only what it knows from storage", () => {
    const storage = (value: string | null) => ({ getItem: () => value })
    expect(readAppearance(storage('{"theme":"dark","density":"compact","singleKeys":"off"}'), "k")).toEqual({ theme: "dark", density: "compact", singleKeys: "off" })
    expect(readAppearance(storage('{"theme":"blue","density":"floor"}'), "k")).toEqual({})
    expect(readAppearance(storage("not json"), "k")).toEqual({})
    expect(readAppearance(null, "k")).toEqual({})
  })

  it("keeps the one order and the words", () => {
    expect(themeChoices(APPEARANCE_WORDS.fr).map((c) => c.label)).toEqual(["Clair", "Sombre", "Système"])
    expect(densityChoices(APPEARANCE_WORDS.fr, true).map((c) => c.value)).toEqual(["auto", "default", "compact"])
    expect(densityNote(APPEARANCE_WORDS.fr, "le tableau de production", "compact")).toBe(
      "La hauteur des rangées des tableaux sur un ordinateur, 44 px en Standard et 36 px en Compacte. Automatique met le tableau de production en 36 px et le reste en 36 px. Un écran tactile garde 44 px.",
    )
  })
})

describe("the static twin ud-appearance (Q-07)", () => {
  it("writes the React part's classes, words and order, both choices segmented", () => {
    document.body.innerHTML = appearanceMarkup({ compactScreens: "le tableau de production" })
    const section = document.querySelector<HTMLElement>(".ud-appearance")!
    expect(section.tagName).toBe("SECTION")
    expect(section).toHaveAttribute("data-slot", "appearance-settings")
    expect(section).toHaveAttribute("data-storage-key", "ud-appearance")
    expect(section).toHaveAccessibleName("Apparence")
    const groups = [...section.querySelectorAll<HTMLElement>('[role="radiogroup"]')]
    expect(groups.map((group) => group.getAttribute("data-variant"))).toEqual(["segmented", "segmented"])
    expect(groups[0]).toHaveAccessibleName("Thème")
    expect(names(groups[0])).toEqual(["Clair", "Sombre", "Système"])
    expect(names(groups[1])).toEqual(["Automatique", "Standard", "Compacte"])
    expect(groups[1]).toHaveAccessibleDescription(densityNote(APPEARANCE_WORDS.fr, "le tableau de production", "default"))
    expect([...section.querySelectorAll("[data-field]")].map((field) => field.getAttribute("data-field"))).toEqual(["theme", "density"])
    expect(section.querySelector('[role="switch"]')).toBeNull()
    document.body.innerHTML = ""
  })

  it("leaves Densité out, takes its own key and product density, and drops the heading in a dialog", () => {
    document.body.innerHTML = appearanceMarkup({ density: false, storageKey: "xk-appearance", lang: "en" })
    expect(document.querySelectorAll('[role="radiogroup"]')).toHaveLength(1)
    expect(document.querySelector(".ud-appearance")).toHaveAttribute("data-storage-key", "xk-appearance")
    expect(document.querySelector(".ud-appearance-title")).toHaveTextContent("Appearance")
    document.body.innerHTML = appearanceMarkup({ heading: false, defaultDensity: "compact" })
    expect(document.querySelector(".ud-appearance")?.tagName).toBe("DIV")
    expect(document.querySelector(".ud-appearance")).toHaveAttribute("data-default-density", "compact")
    expect(document.querySelector(".ud-appearance-title")).toBeNull()
    expect(document.querySelector('[role="radio"][aria-checked="true"][value="compact"]')).not.toBeNull()
    document.body.innerHTML = ""
  })
})
