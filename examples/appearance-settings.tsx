// Reference screen, a settings section: the Appearance setting (D-70, D-11 amended), the registry part
// AppearanceSettings since v5.2.0 (Q-07). Theme and density are chosen once, here, for the whole app,
// and set on <html> beside data-design. Never a switch on a table or a page. Put it in the product's
// settings page (GlobalVision's user settings, Boutique's organizer settings), in either profile: a
// presentation product passes density={false}: presentation reads no density (D-70), and a control
// that changes nothing is a dead control (D-11, Δ-100). A tool with no sidebar opens it from a ghost
// toolbar button in a Dialog, with heading={false} (D-119).
// One order and one set of words, both choices segmented: Thème (Clair, Sombre, Système), Densité
// (Standard, Compacte). Until the person chooses, the product's own density applies (defaultDensity,
// and any screen that opens compact with data-density-default="compact", like the production table).
// A product with such a screen names it in compactScreens: Densité then offers Automatique, which
// keeps it. Single-key shortcuts (D-88): an operations product with J, K, X and the other single keys
// offers the switch to turn them off (WCAG 2.1.4); a product with no single key passes
// shortcuts={false}.
// In a product, AppearanceProvider sits once in the root layout, around the whole app, with the tool's
// own storageKey (so the choice people made before carries over), and <AppearanceScript /> in <head>
// (Δ-274). This screen holds its own provider only so it stands alone.
"use client"

import { AppearanceProvider } from "@/components/ui/appearance-provider"
import { AppearanceSettings as AppearanceSection } from "@/components/ui/appearance-settings"
import type { Appearance, ProductDensity } from "@/components/ui/use-appearance"

export interface AppearanceSettingsProps {
  /** The value saved for this person on the server, if the product has accounts. */
  saved?: Partial<Appearance>
  /** Saves the new pair for this person, for example through a server action. The page has already changed. */
  onSave?: (appearance: Appearance) => void
  /** Shows the Densité choice. Operations only: a presentation product passes false. Defaults to true. */
  density?: boolean
  /** The product's density while the person has not chosen (pass the same to AppearanceScript). */
  defaultDensity?: ProductDensity
  /** The screens that open compact while the person has not chosen, for example "le tableau de production". */
  compactScreens?: string
  /** Shows the single-key shortcuts' switch. Defaults to density: an operations product has the keys. */
  shortcuts?: boolean
}

export function AppearanceSettings({ saved, onSave, density = true, defaultDensity = "default", compactScreens, shortcuts }: AppearanceSettingsProps) {
  // Applies on the spot and is kept in this browser; onSave keeps it for the person's account.
  // A choice that applies at once has no save button: this section spends no accent (rule 5).
  return (
    <AppearanceProvider initial={saved} onChange={onSave} defaultDensity={defaultDensity}>
      <AppearanceSection density={density} defaultDensity={defaultDensity} compactScreens={compactScreens} shortcuts={shortcuts} account={Boolean(onSave)} />
    </AppearanceProvider>
  )
}
