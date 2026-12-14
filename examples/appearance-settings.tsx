// Reference screen, a settings section: the Appearance setting (D-70, D-11 amended, proposed).
// Theme and density are chosen once, here, for the whole app, and set on <html> beside
// data-design. Never a switch on a table or a page. Put it in the product's settings page
// (GlobalVision's user settings, Boutique's organizer settings), in either profile: a presentation
// product passes density={false}: presentation reads no density (D-70), and a control that changes
// nothing is a dead control (D-11, Δ-100).
// Until the person chooses, the product's own density applies (defaultDensity, and any screen that
// opens compact with data-density-default="compact", like the production table). A product with
// such a screen names it in compactScreens: the section then offers Automatique, which keeps it.
// Single-key shortcuts (D-88, proposed): an operations product with J, K, X and the other single
// keys offers the switch to turn them off (WCAG 2.1.4); it writes data-single-keys="off" on <html>,
// which every useShortcut reads. A product with no single key passes shortcuts={false}.
// Put appearanceScript() from the same module in the root layout's <head>, so the attributes are
// on <html> before the first paint. Copy the parts you need.
"use client"

import * as React from "react"

import { ChoiceGroup } from "@/components/ui/choice-group"
import { Switch } from "@/components/ui/switch"
import { useAppearance, type Appearance, type AppearanceDensity, type AppearanceTheme, type ProductDensity } from "@/components/ui/use-appearance"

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
  /** The product's density while the person has not chosen (pass the same to appearanceScript). */
  defaultDensity?: ProductDensity
  /**
   * The screens that open compact while the person has not chosen, in a few words that fit the
   * note's sentence, for example "le tableau de production". Given, the section offers Automatique
   * first, which keeps them.
   */
  compactScreens?: string
  /** Shows the single-key shortcuts' switch. Defaults to density: an operations product has the keys. */
  shortcuts?: boolean
}

export function AppearanceSettings({ saved, onSave, density: showDensity = true, defaultDensity = "default", compactScreens, shortcuts }: AppearanceSettingsProps) {
  // Applies on the spot and is kept in this browser; onSave keeps it for the person's account.
  // A choice that applies at once has no save button: this section spends no accent (rule 5).
  const { theme, density, resolvedDensity, singleKeys, setTheme, setDensity, setSingleKeys } = useAppearance({ initial: saved, onChange: onSave, defaultDensity })
  const showShortcuts = shortcuts ?? showDensity
  const id = React.useId()
  // Automatique only when it differs from both fixed choices: a product with no screen of its own
  // density would show a third choice that changes nothing (show less).
  const densities = compactScreens ? [{ value: "auto", label: "Automatique", detail: "Selon l’écran" }, ...DENSITIES] : DENSITIES
  const densityValue = compactScreens ? density : density === "auto" ? resolvedDensity : density
  const automatic = compactScreens
    ? ` Automatique met ${compactScreens} en 36 px et le reste en ${defaultDensity === "compact" ? 36 : 44} px.`
    : ""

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
            choices={densities}
            value={densityValue}
            onValueChange={(value) => setDensity(value as AppearanceDensity)}
            note={`La hauteur des rangées dans les tableaux, sur un ordinateur.${automatic} Un écran tactile garde 44 px.`}
          />
        </div>
      ) : null}

      {showShortcuts ? (
        // One switch, applied at once: the label names it, the help line says what it changes.
        <div className="flex items-start justify-between gap-4">
          <div className="grid gap-1">
            <label htmlFor={`${id}-keys`} className="font-medium">
              Raccourcis d’une touche
            </label>
            <p id={`${id}-keys-help`} className="text-[var(--muted-foreground)]">
              J, K, X et les autres lettres agissent sans Ctrl. Désactivez-les si elles vous gênent.
            </p>
          </div>
          <Switch
            id={`${id}-keys`}
            aria-describedby={`${id}-keys-help`}
            checked={singleKeys === "on"}
            onCheckedChange={(on) => setSingleKeys(on ? "on" : "off")}
          />
        </div>
      ) : null}
    </section>
  )
}
