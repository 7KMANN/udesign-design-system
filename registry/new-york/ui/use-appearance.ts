"use client"

import * as React from "react"

/**
 * The Appearance setting (D-70, D-11 amended): theme and density, chosen once for the whole app in
 * its settings page and set on the document root, beside data-design.
 *
 * - theme: light, dark or system. System follows prefers-color-scheme while the page is open.
 *   data-theme on <html> always holds the resolved light or dark.
 * - density: the person's choice. "auto" (until they choose) follows the product; "default" (44px
 *   rows) and "compact" (36px rows on a mouse from md) are written as data-density on <html> and win
 *   everywhere. Operations reads it; presentation ignores it. The floor is not a user choice: a floor
 *   product pins data-density="floor" on <html>, and this hook never overwrites it.
 * - defaultDensity: the product's own density while the person has not chosen. "compact" writes
 *   data-density-default="compact" on <html>. A product may also open one named dense screen compact
 *   (D-11 amended: "like the production table") by putting data-density-default="compact" on that
 *   screen's root; it yields to the person's choice the same way.
 *
 * Stores the pair in localStorage under storageKey (pass null to store nothing), and calls onChange
 * when the person changes it, so a product with accounts saves it per user. initial takes the saved
 * value from the server and wins over the local copy. Put appearanceScript(storageKey) in <head> so
 * the attributes are set before the first paint.
 */

export type AppearanceTheme = "light" | "dark" | "system"
/** The person's density: "auto" until they choose, then "default" (44px rows) or "compact" (36px). */
export type AppearanceDensity = "auto" | "default" | "compact"
/** A product's own density while the person has not chosen. */
export type ProductDensity = "default" | "compact"

export interface Appearance {
  theme: AppearanceTheme
  density: AppearanceDensity
}

export interface UseAppearanceOptions {
  /** The localStorage key. null stores nothing. Defaults to "ud-appearance". */
  storageKey?: string | null
  defaultTheme?: AppearanceTheme
  /** The product's density for the whole app while the person has not chosen. Defaults to "default". */
  defaultDensity?: ProductDensity
  /** The value saved for this person on the server, if any. It wins over the local copy. */
  initial?: Partial<Appearance>
  /** Called with the new pair each time the person changes it. */
  onChange?: (appearance: Appearance) => void
}

export interface UseAppearanceResult extends Appearance {
  /** The theme in effect: theme itself, or what the system asks for when theme is "system". */
  resolvedTheme: "light" | "dark"
  /** The density in effect outside a screen that opens compact: the choice, or the product's default. */
  resolvedDensity: ProductDensity
  setTheme: (theme: AppearanceTheme) => void
  /** "auto" gives the choice back to the product. */
  setDensity: (density: AppearanceDensity) => void
}

export const APPEARANCE_STORAGE_KEY = "ud-appearance"
const DARK_QUERY = "(prefers-color-scheme: dark)"
const THEMES: readonly AppearanceTheme[] = ["light", "dark", "system"]
const DENSITIES: readonly AppearanceDensity[] = ["auto", "default", "compact"]

const isTheme = (value: unknown): value is AppearanceTheme => THEMES.includes(value as AppearanceTheme)
const isDensity = (value: unknown): value is AppearanceDensity => DENSITIES.includes(value as AppearanceDensity)

function readStored(storageKey: string | null): Partial<Appearance> {
  if (!storageKey || typeof window === "undefined") return {}
  try {
    const value = JSON.parse(window.localStorage.getItem(storageKey) ?? "null") as Partial<Appearance> | null
    return {
      ...(isTheme(value?.theme) ? { theme: value.theme } : {}),
      ...(isDensity(value?.density) ? { density: value.density } : {}),
    }
  } catch {
    return {}
  }
}

const systemDark = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(DARK_QUERY).matches

/**
 * Writes the pair on <html>: data-theme, data-density for a chosen density (none for "auto"), and
 * data-density-default when the product's own density is compact. A pinned floor density stays.
 */
export function applyAppearance(theme: "light" | "dark", density: AppearanceDensity, root?: HTMLElement, defaultDensity: ProductDensity = "default") {
  const element = root ?? (typeof document === "undefined" ? null : document.documentElement)
  if (!element) return
  element.setAttribute("data-theme", theme)
  if (defaultDensity === "compact") element.setAttribute("data-density-default", "compact")
  else element.removeAttribute("data-density-default")
  if (element.getAttribute("data-density") === "floor") return
  if (density === "auto") element.removeAttribute("data-density")
  else element.setAttribute("data-density", density)
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

export function useAppearance({
  storageKey = APPEARANCE_STORAGE_KEY,
  defaultTheme = "system",
  defaultDensity = "default",
  initial,
  onChange,
}: UseAppearanceOptions = {}): UseAppearanceResult {
  const [appearance, setAppearance] = React.useState<Appearance>(() => {
    const stored = readStored(storageKey)
    return {
      theme: isTheme(initial?.theme) ? initial.theme : (stored.theme ?? defaultTheme),
      density: isDensity(initial?.density) ? initial.density : (stored.density ?? "auto"),
    }
  })
  const [prefersDark, setPrefersDark] = React.useState(systemDark)
  const onChangeRef = React.useRef(onChange)
  onChangeRef.current = onChange

  // System follows the media query while the page is open.
  React.useEffect(() => {
    if (appearance.theme !== "system" || typeof window === "undefined" || typeof window.matchMedia !== "function") return
    const media = window.matchMedia(DARK_QUERY)
    const update = () => setPrefersDark(media.matches)
    update()
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [appearance.theme])

  // Another tab changed it: follow.
  React.useEffect(() => {
    if (!storageKey || typeof window === "undefined") return
    const onStorage = (event: StorageEvent) => {
      if (event.key !== storageKey) return
      const stored = readStored(storageKey)
      setAppearance((value) => ({ theme: stored.theme ?? value.theme, density: stored.density ?? value.density }))
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [storageKey])

  const resolvedTheme: "light" | "dark" = appearance.theme === "system" ? (prefersDark ? "dark" : "light") : appearance.theme

  const productDensity: ProductDensity = defaultDensity === "compact" ? "compact" : "default"
  const resolvedDensity: ProductDensity = appearance.density === "auto" ? productDensity : appearance.density

  useIsomorphicLayoutEffect(() => {
    applyAppearance(resolvedTheme, appearance.density, undefined, productDensity)
  }, [resolvedTheme, appearance.density, productDensity])

  const current = React.useRef(appearance)
  current.current = appearance
  const update = React.useCallback(
    (change: Partial<Appearance>) => {
      const value = current.current
      const next = { ...value, ...change }
      if (next.theme === value.theme && next.density === value.density) return
      current.current = next
      setAppearance(next)
      if (storageKey && typeof window !== "undefined") {
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(next))
        } catch {
          // Storage full or blocked: the setting still applies to this page.
        }
      }
      onChangeRef.current?.(next)
    },
    [storageKey],
  )

  const setTheme = React.useCallback((theme: AppearanceTheme) => update({ theme }), [update])
  const setDensity = React.useCallback((density: AppearanceDensity) => update({ density }), [update])

  return { ...appearance, resolvedTheme, resolvedDensity, setTheme, setDensity }
}

/**
 * A script for <head>, so data-theme, data-density and data-density-default are on <html> before
 * the first paint and the page never flashes the other theme or density. Pass the same
 * defaultTheme and defaultDensity as the hook. Next.js: <script dangerouslySetInnerHTML={{ __html:
 * appearanceScript() }} /> in the root layout's <head>, with suppressHydrationWarning on <html>.
 */
export function appearanceScript(
  storageKey: string = APPEARANCE_STORAGE_KEY,
  { defaultTheme = "system", defaultDensity = "default" }: { defaultTheme?: AppearanceTheme; defaultDensity?: ProductDensity } = {},
): string {
  const key = JSON.stringify(storageKey)
  const theme = JSON.stringify(isTheme(defaultTheme) ? defaultTheme : "system")
  const productDefault = defaultDensity === "compact" ? `d.setAttribute("data-density-default","compact");` : ""
  return `(function(){var d=document.documentElement,s={};try{s=JSON.parse(localStorage.getItem(${key})||"null")||{}}catch(e){}var t=s.theme==="light"||s.theme==="dark"||s.theme==="system"?s.theme:${theme};if(t==="system")t=window.matchMedia&&window.matchMedia(${JSON.stringify(DARK_QUERY)}).matches?"dark":"light";d.setAttribute("data-theme",t);${productDefault}if(d.getAttribute("data-density")!=="floor"){if(s.density==="compact"||s.density==="default")d.setAttribute("data-density",s.density);else d.removeAttribute("data-density")}})()`
}
