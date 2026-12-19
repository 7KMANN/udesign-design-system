// The Appearance section for static pages (v5.2.0, Q-07), the twin of AppearanceSettings: the same
// words, order and classes (registry/new-york/ui/appearance-core.ts), both choices the segmented
// ud-choice-group. py/udstatic/appearance.py writes the same bytes. No single keys' switch: a static
// page has no single-key shortcut, and the stored switch is kept as it was.
//
//   <section class="ud-appearance" data-slot="appearance-settings" data-storage-key="ud-appearance" aria-labelledby="ud-appearance-title">
//     <div class="ud-appearance-header"><h2 class="ud-h2 ud-appearance-title" id="ud-appearance-title">Apparence</h2>
//       <p class="ud-appearance-description">S’applique à tout l’outil, sur cet appareil.</p></div>
//     <div class="ud-appearance-field" data-field="theme"><span class="ud-appearance-label" id="ud-appearance-theme-label">Thème</span>
//       <div class="ud-choice-group" … data-variant="segmented">…</div></div>
//     <div class="ud-appearance-field" data-field="density">…</div>
//   </section>
//
// Mounted, it shows the choice kept under data-storage-key (the tool's own key, so the choice people
// made before carries over), applies each choice at once on <html> as the React hook does (data-theme,
// data-density, data-density-default from data-default-density), keeps it, and follows another tab and,
// on Système, the device. Put the hook's appearanceScript() in <head> of every page for the first paint.

import type { AppearanceDensity, AppearanceSingleKeys, AppearanceTheme, ProductDensity } from "../../registry/new-york/ui/use-appearance"
import {
  APPEARANCE_DARK_QUERY,
  APPEARANCE_DEFAULT_KEY,
  APPEARANCE_WORDS,
  densityChoices,
  densityNote,
  readAppearance,
  resolveTheme,
  shownDensity,
  themeChoices,
  writeAppearance,
  type AppearanceWords,
} from "../../registry/new-york/ui/appearance-core"
import { markup as choiceGroupMarkup, select } from "./choice-group"
import { attr, claim, esc, within, type StaticLanguage } from "./html"

export interface AppearanceOptions {
  /** The words' language; French by default. */
  lang?: StaticLanguage
  /** The ids' stem: "<id>-title", "<id>-theme" and so on. Defaults to "ud-appearance". */
  id?: string
  /** The localStorage key: the tool's own, so the choice people made carries over. Defaults to "ud-appearance". */
  storageKey?: string
  /** The theme while the person has not chosen. Defaults to "system". */
  defaultTheme?: AppearanceTheme
  /** The product's density while the person has not chosen. Defaults to "default". */
  defaultDensity?: ProductDensity
  /** Shows Densité. A presentation tool, or one with no rows, passes false. Defaults to true. */
  density?: boolean
  /** The screens that open compact until the person chooses: Densité then offers Automatique first. */
  compactScreens?: string
  /** The tool also keeps the choice in the person's account. */
  account?: boolean
  /** The heading and its description; false in a dialog whose title says it. Defaults to true. */
  heading?: boolean
}

/** The section as a string. */
export function markup(options: AppearanceOptions = {}): string {
  const lang = options.lang ?? "fr"
  const words: AppearanceWords = APPEARANCE_WORDS[lang]
  const base = options.id ?? "ud-appearance"
  const defaultTheme = options.defaultTheme ?? "system"
  const defaultDensity: ProductDensity = options.defaultDensity === "compact" ? "compact" : "default"
  const heading = options.heading ?? true
  const automatic = Boolean(options.compactScreens)
  const tag = heading ? "section" : "div"
  const field = (name: string, label: string, group: string) =>
    `<div class="ud-appearance-field"${attr("data-field", name)}><span class="ud-appearance-label"${attr("id", `${base}-${name}-label`)}>${esc(label)}</span>${group}</div>`
  return (
    `<${tag} class="ud-appearance" data-slot="appearance-settings"${attr("data-storage-key", options.storageKey ?? APPEARANCE_DEFAULT_KEY)}${attr("data-default-theme", defaultTheme === "system" ? null : defaultTheme)}${attr("data-default-density", defaultDensity === "compact" ? "compact" : null)}${attr("aria-labelledby", heading ? `${base}-title` : null)}>` +
    (heading
      ? `<div class="ud-appearance-header"><h2 class="ud-h2 ud-appearance-title"${attr("id", `${base}-title`)}>${esc(words.title)}</h2><p class="ud-appearance-description">${esc(options.account ? words.descriptionAccount : words.description)}</p></div>`
      : "") +
    field("theme", words.theme, choiceGroupMarkup({ id: `${base}-theme`, variant: "segmented", labelledBy: `${base}-theme-label`, choices: themeChoices(words), value: defaultTheme, note: words.themeNote, lang })) +
    (options.density === false
      ? ""
      : field(
          "density",
          words.density,
          choiceGroupMarkup({
            id: `${base}-density`,
            variant: "segmented",
            labelledBy: `${base}-density-label`,
            choices: densityChoices(words, automatic),
            value: automatic ? "auto" : defaultDensity,
            note: densityNote(words, options.compactScreens, defaultDensity),
            lang,
          }),
        )) +
    `</${tag}>`
  )
}

const storageOf = (view: Window): Storage | null => {
  try {
    return view.localStorage
  } catch {
    return null
  }
}

/** Mounts every ud-appearance in root: shows the kept choice, applies each choice on <html>, keeps it. */
export function mount(root: ParentNode): void {
  for (const section of within(root, ".ud-appearance")) {
    if (!claim(section, "Appearance")) continue
    const doc = section.ownerDocument
    const view = doc.defaultView
    if (!view) continue
    const key = section.getAttribute("data-storage-key") || APPEARANCE_DEFAULT_KEY
    const preset = section.getAttribute("data-default-theme")
    const defaultTheme: AppearanceTheme = preset === "light" || preset === "dark" ? preset : "system"
    const defaultDensity: ProductDensity = section.getAttribute("data-default-density") === "compact" ? "compact" : "default"
    const group = (name: string) => section.querySelector<HTMLElement>(`[data-field="${name}"] .ud-choice-group`)
    const automatic = Boolean(group("density")?.querySelector('[role="radio"][value="auto"]'))
    let state: { theme: AppearanceTheme; density: AppearanceDensity; singleKeys: AppearanceSingleKeys } = { theme: defaultTheme, density: "auto", singleKeys: "on" }

    const read = () => {
      const stored = readAppearance(storageOf(view), key)
      state = { theme: stored.theme ?? defaultTheme, density: stored.density ?? "auto", singleKeys: stored.singleKeys ?? "on" }
    }
    const show = () => {
      const theme = group("theme")
      const density = group("density")
      if (theme) select(theme, state.theme)
      if (density) select(density, shownDensity(state.density, automatic, defaultDensity))
    }
    const apply = () => writeAppearance(doc.documentElement, resolveTheme(state.theme, view), state.density, defaultDensity, state.singleKeys)

    read()
    show()
    apply()

    section.addEventListener("change", (event) => {
      const field = (event.target as Element).closest("[data-field]")?.getAttribute("data-field")
      const value = (event as CustomEvent<{ value: string }>).detail?.value
      if (!value || (field !== "theme" && field !== "density")) return
      state = field === "theme" ? { ...state, theme: value as AppearanceTheme } : { ...state, density: value as AppearanceDensity }
      try {
        storageOf(view)?.setItem(key, JSON.stringify(state))
      } catch {
        // Storage full or blocked: the setting still applies to this page.
      }
      apply()
    })
    // Another tab changed it: follow.
    view.addEventListener("storage", (event) => {
      if (event.key !== key) return
      read()
      show()
      apply()
    })
    // Système follows the device while the page is open.
    const media = typeof view.matchMedia === "function" ? view.matchMedia(APPEARANCE_DARK_QUERY) : null
    media?.addEventListener?.("change", () => {
      if (state.theme === "system") apply()
    })
  }
}
