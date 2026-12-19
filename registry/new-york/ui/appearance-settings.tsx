"use client"

import * as React from "react"

import {
  APPEARANCE_WORDS,
  densityChoices,
  densityNote,
  shownDensity,
  themeChoices,
  type AppearanceLanguage,
  type AppearanceWords,
} from "@/components/ui/appearance-core"
import { useAppearanceContext } from "@/components/ui/appearance-provider"
import type { AppearanceDensity, AppearanceTheme, ProductDensity } from "@/components/ui/use-appearance"
import { ChoiceGroup } from "@/components/ui/choice-group"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

// AppearanceSettings (v5.2.0, Q-07): the Appearance setting's section (D-70), one part where five tools
// drew it five ways. Thème (Clair, Sombre, Système), then Densité (Standard, Compacte, and Automatique
// first for a product with a screen that opens compact, D-11 amended), both segmented (D-93), then the
// single keys' switch (D-88). Each choice applies at once, so the section has no save button and spends
// no accent (rule 5). It reads the app's AppearanceProvider (Δ-274): the setting is held once, in the
// root layout, with its storage key, defaults and onChange (pass the tool's own key, so the choice
// people made before carries over). The words and the order are appearance-core.ts's, which the static
// twin ud-appearance (dist/ud-static.js, py/udstatic) shares; the look is the ud-appearance classes.
//
//   <AppearanceProvider storageKey="parquet-appearance" onChange={saveForUser}>…</AppearanceProvider>
//   <AppearanceSettings compactScreens="le tableau de production" account />
//   <AppearanceSettings density={false} />          // a presentation product: no rows to make dense
//   <DialogContent><DialogTitle>Apparence</DialogTitle><AppearanceSettings heading={false} /></DialogContent>

export type { AppearanceWords } from "@/components/ui/appearance-core"

export interface AppearanceSettingsProps extends Omit<React.ComponentPropsWithoutRef<"section">, "children"> {
  /** Shows Densité. Operations only: a presentation product, or a tool with no rows, passes false. Defaults to true. */
  density?: boolean
  /** Shows the single keys' switch. Defaults to density: an operations product has the keys. */
  shortcuts?: boolean
  /** The product's density while the person has not chosen: the provider's defaultDensity. */
  defaultDensity?: ProductDensity
  /**
   * The screens that open compact while the person has not chosen, in words that fit the note's
   * sentence ("le tableau de production"). Given, Densité offers Automatique first, which keeps them.
   */
  compactScreens?: string
  /** The product also keeps the choice in the person's account (the provider's onChange saves it). */
  account?: boolean
  /** The section's heading and description. false in a Dialog whose title already says Apparence. Defaults to true. */
  heading?: boolean
  /** The words' language; by default the nearest lang, else <html lang>. */
  lang?: AppearanceLanguage
  /** Words over the language's. */
  words?: Partial<AppearanceWords>
}

/** The words' language: the nearest lang, else <html lang>; English when it starts with "en". */
function languageOf(element: Element | null): AppearanceLanguage {
  const lang = element?.closest("[lang]")?.getAttribute("lang") ?? (typeof document === "undefined" ? "" : document.documentElement.lang)
  return /^en/i.test(lang ?? "") ? "en" : "fr"
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

const AppearanceSettings = React.forwardRef<HTMLElement, AppearanceSettingsProps>(
  (
    { density: showDensity = true, shortcuts, defaultDensity = "default", compactScreens, account = false, heading = true, lang, words: wordProps, className, ...props },
    ref,
  ) => {
    const { theme, density, singleKeys, setTheme, setDensity, setSingleKeys } = useAppearanceContext()
    const own = React.useRef<HTMLElement | null>(null)
    const setRefs = (node: HTMLElement | null) => {
      own.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    }
    const [language, setLanguage] = React.useState<AppearanceLanguage>(lang ?? "fr")
    useIsomorphicLayoutEffect(() => setLanguage(lang ?? languageOf(own.current)), [lang])
    const words = { ...APPEARANCE_WORDS[language], ...wordProps }
    const id = React.useId()
    const automatic = Boolean(compactScreens)
    const showShortcuts = shortcuts ?? showDensity

    const body = (
      <>
        {heading ? (
          // A title and its description sit --space-2 apart (D-50).
          <div className="ud-appearance-header">
            <h2 id={`${id}-title`} className="ud-h2 ud-appearance-title">
              {words.title}
            </h2>
            <p className="ud-appearance-description">{account ? words.descriptionAccount : words.description}</p>
          </div>
        ) : null}

        <div className="ud-appearance-field" data-field="theme">
          <span id={`${id}-theme`} className="ud-appearance-label">
            {words.theme}
          </span>
          <ChoiceGroup
            variant="segmented"
            aria-labelledby={`${id}-theme`}
            choices={themeChoices(words)}
            value={theme}
            onValueChange={(value) => setTheme(value as AppearanceTheme)}
            note={words.themeNote}
          />
        </div>

        {showDensity ? (
          <div className="ud-appearance-field" data-field="density">
            <span id={`${id}-density`} className="ud-appearance-label">
              {words.density}
            </span>
            {/* A segment shows no detail: the note says the two heights. */}
            <ChoiceGroup
              variant="segmented"
              aria-labelledby={`${id}-density`}
              choices={densityChoices(words, automatic)}
              value={shownDensity(density, automatic, defaultDensity)}
              onValueChange={(value) => setDensity(value as AppearanceDensity)}
              note={densityNote(words, compactScreens, defaultDensity)}
            />
          </div>
        ) : null}

        {showShortcuts ? (
          // One switch, applied at once: the label names it, the help line says what it changes.
          <div className="ud-appearance-switch" data-field="shortcuts">
            <div className="ud-appearance-header">
              <label htmlFor={`${id}-keys`} className="ud-appearance-label">
                {words.shortcuts}
              </label>
              <p id={`${id}-keys-help`} className="ud-appearance-description">
                {words.shortcutsHelp}
              </p>
            </div>
            <Switch id={`${id}-keys`} aria-describedby={`${id}-keys-help`} checked={singleKeys === "on"} onCheckedChange={(on) => setSingleKeys(on ? "on" : "off")} />
          </div>
        ) : null}
      </>
    )

    return heading ? (
      <section ref={setRefs} aria-labelledby={`${id}-title`} data-slot="appearance-settings" className={cn("ud-appearance", className)} {...props}>
        {body}
      </section>
    ) : (
      <div ref={setRefs as React.Ref<HTMLDivElement>} data-slot="appearance-settings" className={cn("ud-appearance", className)} {...(props as React.HTMLAttributes<HTMLDivElement>)}>
        {body}
      </div>
    )
  },
)
AppearanceSettings.displayName = "AppearanceSettings"

export { AppearanceSettings }
