// The Appearance setting's words, order and attributes, shared by AppearanceSettings and its static
// twin ud-appearance (v5.2.0, Q-07). Five tools drew the setting five ways: a menu of checks, a dialog
// with System first, theme buttons, density as rows. One order and one set of words, both choices
// segmented: Thème (Clair, Sombre, Système), then Densité (Automatique when the product has a screen
// that opens compact, Standard, Compacte). No React and no import that brings it: the static script
// (dist/ud-static.js) runs this module, and py/udstatic/appearance.py ports its words.

import type { AppearanceDensity, AppearanceSingleKeys, AppearanceTheme, ProductDensity } from "@/components/ui/use-appearance"

export type AppearanceLanguage = "fr" | "en"

export interface AppearanceWords {
  /** The section's heading. */
  title: string
  /** Under the heading, where the product keeps the choice on this device only. */
  description: string
  /** Under the heading, where the product also keeps it in the person's account. */
  descriptionAccount: string
  theme: string
  light: string
  dark: string
  system: string
  /** Under the theme's choice. */
  themeNote: string
  density: string
  automatic: string
  standard: string
  compact: string
  /** Under the density's choice: what it changes, and the two heights, since a segment shows no detail. */
  densityNote: string
  /** Added when the product has a screen that opens compact: {screens} and {rest} are filled in. */
  automaticNote: string
  /** Ends the density's note. */
  touchNote: string
  /** The single-key shortcuts' switch (D-88). */
  shortcuts: string
  shortcutsHelp: string
}

export const APPEARANCE_WORDS: Record<AppearanceLanguage, AppearanceWords> = {
  fr: {
    title: "Apparence",
    description: "S’applique à tout l’outil, sur cet appareil.",
    descriptionAccount: "S’applique à tout l’outil, sur cet appareil et dans votre compte.",
    theme: "Thème",
    light: "Clair",
    dark: "Sombre",
    system: "Système",
    themeNote: "Système suit le réglage clair ou sombre de l’appareil.",
    density: "Densité",
    automatic: "Automatique",
    standard: "Standard",
    compact: "Compacte",
    densityNote: "La hauteur des rangées des tableaux sur un ordinateur, 44 px en Standard et 36 px en Compacte.",
    automaticNote: "Automatique met {screens} en 36 px et le reste en {rest} px.",
    touchNote: "Un écran tactile garde 44 px.",
    shortcuts: "Raccourcis d’une touche",
    shortcutsHelp: "J, K, X et les autres lettres agissent sans Ctrl. Désactivez-les si elles vous gênent.",
  },
  en: {
    title: "Appearance",
    description: "Applies to the whole tool, on this device.",
    descriptionAccount: "Applies to the whole tool, on this device and in your account.",
    theme: "Theme",
    light: "Light",
    dark: "Dark",
    system: "System",
    themeNote: "System follows the device’s light or dark setting.",
    density: "Density",
    automatic: "Automatic",
    standard: "Standard",
    compact: "Compact",
    densityNote: "The height of table rows on a computer, 44 px in Standard and 36 px in Compact.",
    automaticNote: "Automatic sets {screens} at 36 px and the rest at {rest} px.",
    touchNote: "A touch screen keeps 44 px.",
    shortcuts: "Single-key shortcuts",
    shortcutsHelp: "J, K, X and the other letters act without Ctrl. Turn them off if they get in your way.",
  },
}

/** The storage key both twins use by default, the hook's own (appearance-script.tsx). */
export const APPEARANCE_DEFAULT_KEY = "ud-appearance"
const DARK = "(prefers-color-scheme: dark)"

/** The one order: light, dark, system. */
export const APPEARANCE_THEMES: readonly AppearanceTheme[] = ["light", "dark", "system"]

export interface AppearanceChoice {
  value: string
  label: string
}

/** The theme's choices, in the one order. */
export function themeChoices(words: AppearanceWords): AppearanceChoice[] {
  return APPEARANCE_THEMES.map((value) => ({ value, label: words[value] }))
}

/** The density's choices: Automatique first only for a product with a screen that opens compact (D-11 amended). */
export function densityChoices(words: AppearanceWords, automatic: boolean): AppearanceChoice[] {
  const fixed = [
    { value: "default", label: words.standard },
    { value: "compact", label: words.compact },
  ]
  return automatic ? [{ value: "auto", label: words.automatic }, ...fixed] : fixed
}

/** The density's note: the heights, what Automatique keeps compact when it is offered, and touch. */
export function densityNote(words: AppearanceWords, compactScreens: string | undefined, defaultDensity: ProductDensity): string {
  // A function as the replacement: a "$" in the product's words stays a "$".
  const rest = defaultDensity === "compact" ? "36" : "44"
  const automatic = compactScreens ? ` ${words.automaticNote.replace("{screens}", () => compactScreens).replace("{rest}", () => rest)}` : ""
  return `${words.densityNote}${automatic} ${words.touchNote}`
}

/**
 * The density the choice shows: the stored one where Automatique is offered; otherwise, while the
 * person has not chosen, the one in effect, the product's.
 */
export function shownDensity(density: AppearanceDensity, automatic: boolean, defaultDensity: ProductDensity): AppearanceDensity {
  if (automatic || density !== "auto") return density
  return defaultDensity
}

export interface StoredAppearance {
  theme?: AppearanceTheme
  density?: AppearanceDensity
  singleKeys?: AppearanceSingleKeys
}

/** What the storage holds under key, each value checked; nothing when it holds nothing readable. */
export function readAppearance(storage: Pick<Storage, "getItem"> | null | undefined, key: string): StoredAppearance {
  if (!storage) return {}
  try {
    const value = JSON.parse(storage.getItem(key) ?? "null") as Record<string, unknown> | null
    if (!value || typeof value !== "object") return {}
    const out: StoredAppearance = {}
    if (value.theme === "light" || value.theme === "dark" || value.theme === "system") out.theme = value.theme
    if (value.density === "auto" || value.density === "default" || value.density === "compact") out.density = value.density
    if (value.singleKeys === "on" || value.singleKeys === "off") out.singleKeys = value.singleKeys
    return out
  } catch {
    return {}
  }
}

/** The light or dark a theme asks for, System by the device. */
export function resolveTheme(theme: AppearanceTheme, view: Pick<Window, "matchMedia"> | undefined = typeof window === "undefined" ? undefined : window): "light" | "dark" {
  if (theme !== "system") return theme
  return typeof view?.matchMedia === "function" && view.matchMedia(DARK).matches ? "dark" : "light"
}

/** The query System follows. */
export const APPEARANCE_DARK_QUERY = DARK

/**
 * Writes the setting on root, as use-appearance.ts's applyAppearance does (a test holds the two
 * equal): data-theme, data-density for a chosen density (none for "auto"), data-density-default when
 * the product's own density is compact, data-single-keys="off" when the single keys are off.
 */
export function writeAppearance(root: Element, theme: "light" | "dark", density: AppearanceDensity, defaultDensity: ProductDensity = "default", singleKeys: AppearanceSingleKeys = "on"): void {
  root.setAttribute("data-theme", theme)
  if (defaultDensity === "compact") root.setAttribute("data-density-default", "compact")
  else root.removeAttribute("data-density-default")
  if (density === "auto") root.removeAttribute("data-density")
  else root.setAttribute("data-density", density)
  if (singleKeys === "off") root.setAttribute("data-single-keys", "off")
  else root.removeAttribute("data-single-keys")
}
