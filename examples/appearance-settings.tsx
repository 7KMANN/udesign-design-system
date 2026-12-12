// Reference screen, a settings section: the Appearance setting (D-70, proposed). Theme and
// density are chosen once, here, for the whole app, and set on <html> beside data-design. Never
// a switch on a table or a page. Put it in the product's settings page (GlobalVision's user
// settings, Boutique's organizer settings), in either profile: a presentation product passes
// density={false}: presentation reads no density (D-70), and a control that changes nothing is a
// dead control (D-11, Δ-100).
// Put appearanceScript() from the same module in the root layout's <head>, so the attributes are
// on <html> before the first paint. Copy the parts you need.
"use client"

import * as React from "react"

import { ChoiceGroup } from "@/components/ui/choice-group"
import { useAppearance, type Appearance, type AppearanceDensity, type AppearanceTheme } from "@/components/ui/use-appearance"

const THEMES = [
  { value: "light", label: "Clair" },
  { value: "dark", label: "Sombre" },
  { value: "system", label: "Système" },
]

const DENSITIES = [
  { value: "default", label: "Standard", detail: "44 px" },
  { value: "compact", label: "Compacte", detail: "36 px" },
]

export interface AppearanceSettingsProps {
  /** The value saved for this person on the server, if the product has accounts. */
  saved?: Partial<Appearance>
  /** Saves the new pair for this person, for example through a server action. The page has already changed. */
  onSave?: (appearance: Appearance) => void
  /** Shows the Densité choice. Operations only: a presentation product passes false. Defaults to true. */
  density?: boolean
}

export function AppearanceSettings({ saved, onSave, density: showDensity = true }: AppearanceSettingsProps) {
  // Applies on the spot and is kept in this browser; onSave keeps it for the person's account.
  // A choice that applies at once has no save button: this section spends no accent (rule 5).
  const { theme, density, setTheme, setDensity } = useAppearance({ initial: saved, onChange: onSave })
  const id = React.useId()

  return (
    <section aria-labelledby={`${id}-title`} className="grid max-w-[36rem] gap-6">
      {/* A title and its description sit --space-2 apart (D-50). */}
      <div className="grid gap-2">
        <h2 id={`${id}-title`} className="ud-h2">
          Apparence
        </h2>
        <p className="text-[var(--muted-foreground)]">S’applique à tout l’outil, sur cet appareil et dans votre compte.</p>
      </div>

      <div className="grid gap-2">
        <span id={`${id}-theme`} className="font-medium">
          Thème
        </span>
        <ChoiceGroup
          aria-labelledby={`${id}-theme`}
          choices={THEMES}
          value={theme}
          onValueChange={(value) => setTheme(value as AppearanceTheme)}
          note="Système suit le réglage clair ou sombre de l’appareil."
        />
      </div>

      {showDensity ? (
        <div className="grid gap-2">
          <span id={`${id}-density`} className="font-medium">
            Densité
          </span>
          {/* rows: each choice shows its row height at its end, the figure it is chosen by. */}
          <ChoiceGroup
            variant="rows"
            aria-labelledby={`${id}-density`}
            choices={DENSITIES}
            value={density}
            onValueChange={(value) => setDensity(value as AppearanceDensity)}
            note="La hauteur des rangées dans les tableaux, sur un ordinateur. Un écran tactile garde 44 px."
          />
        </div>
      ) : null}
    </section>
  )
}
