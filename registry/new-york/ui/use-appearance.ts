"use client"

import * as React from "react"

import {
  APPEARANCE_STORAGE_KEY,
  DARK_QUERY,
  isDensity,
  isSingleKeys,
  isTheme,
  type AppearanceDensity,
  type AppearanceSingleKeys,
  type AppearanceTheme,
  type ProductDensity,
} from "@/components/ui/appearance-script"

/**
 * The Appearance setting (D-70, D-11 amended): theme and density, chosen once for the whole app in
 * its settings page and set on the document root, beside data-design.
 *
 * - theme: light, dark or system. System follows prefers-color-scheme while the page is open.
 *   data-theme on <html> always holds the resolved light or dark.
 * - density: the person's choice. "auto" (until they choose) follows the product; "default" (44px
 *   rows) and "compact" (36px rows on a mouse from md) are written as data-density on <html> and win
 *   everywhere. Operations reads it; presentation ignores it. There is no floor density any more
 *   (Kaleb, 2026-12-12: "Yep remove floor"; Δ-142): a data-density="floor" left on <html> selects no
 *   tokens, and this hook replaces it with the person's choice, or removes it while that is "auto".
 * - singleKeys: "on" (the default) or "off". Off writes data-single-keys="off" on <html>, and every
 *   single-key shortcut (J, K, X, S, A...; use-shortcut.ts) stands down, so a person who speaks to the
 *   computer or presses keys by accident is not surprised (WCAG 2.1.4; D-88, proposed). Space, Enter,
 *   the arrows, Escape and Ctrl shortcuts keep working.
 * - defaultDensity: the product's own density while the person has not chosen. "compact" writes
 *   data-density-default="compact" on <html>. A product may also open one named dense screen compact
 *   (D-11 amended: "like the production table") by putting data-density-default="compact" on that
 *   screen's root; it yields to the person's choice the same way.
 *
 * Stores the pair in localStorage under storageKey (pass null to store nothing), and calls onChange
 * when the person changes it, so a product with accounts saves it per user. initial takes the saved
 * value from the server and wins over the local copy. Put appearanceScript(storageKey) in <head> so
 * the attributes are set before the first paint: a server layout writes <AppearanceScript /> from
 * appearance-script, which has no "use client". Call the hook once per app: AppearanceProvider holds
 * it, and the settings section and the pages read useAppearanceContext() (Δ-274).
 */

// The types, the storage key and the pre-paint script live in appearance-script.tsx, a module without
// "use client", so a server root layout can write the script (Δ-274); this module re-exports them, so
// its own import path still works.
export {
  APPEARANCE_STORAGE_KEY,
  AppearanceScript,
  appearanceScript,
  type AppearanceDensity,
  type AppearanceScriptProps,
  type AppearanceSingleKeys,
  type AppearanceTheme,
  type ProductDensity,
} from "@/components/ui/appearance-script"

export interface Appearance {
  theme: AppearanceTheme
  density: AppearanceDensity
  /** Missing in a value saved before v4.2.0: read as "on". */
  singleKeys?: AppearanceSingleKeys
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
  /** The single-key shortcuts' switch (D-88). */
  singleKeys: AppearanceSingleKeys
  setSingleKeys: (singleKeys: AppearanceSingleKeys) => void
}


function readStored(storageKey: string | null): Partial<Appearance> {
  if (!storageKey || typeof window === "undefined") return {}
  try {
    const value = JSON.parse(window.localStorage.getItem(storageKey) ?? "null") as Partial<Appearance> | null
    return {
      ...(isTheme(value?.theme) ? { theme: value.theme } : {}),
      ...(isDensity(value?.density) ? { density: value.density } : {}),
      ...(isSingleKeys(value?.singleKeys) ? { singleKeys: value.singleKeys } : {}),
    }
  } catch {
    return {}
  }
}

const systemDark = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(DARK_QUERY).matches

/**
 * Writes the pair on <html>: data-theme, data-density for a chosen density (none for "auto"), and
 * data-density-default when the product's own density is compact. Any other data-density, such as
 * the removed "floor", is replaced (Δ-142). singleKeys "off" writes data-single-keys="off"; "on" removes it.
 */
export function applyAppearance(theme: "light" | "dark", density: AppearanceDensity, root?: HTMLElement, defaultDensity: ProductDensity = "default", singleKeys: AppearanceSingleKeys = "on") {
  const element = root ?? (typeof document === "undefined" ? null : document.documentElement)
  if (!element) return
  element.setAttribute("data-theme", theme)
  if (defaultDensity === "compact") element.setAttribute("data-density-default", "compact")
  else element.removeAttribute("data-density-default")
  if (density === "auto") element.removeAttribute("data-density")
  else element.setAttribute("data-density", density)
  if (singleKeys === "off") element.setAttribute("data-single-keys", "off")
  else element.removeAttribute("data-single-keys")
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

export function useAppearance({
  storageKey = APPEARANCE_STORAGE_KEY,
  defaultTheme = "system",
  defaultDensity = "default",
  initial,
  onChange,
}: UseAppearanceOptions = {}): UseAppearanceResult {
  const [appearance, setAppearance] = React.useState<Required<Appearance>>(() => {
    const stored = readStored(storageKey)
    return {
      theme: isTheme(initial?.theme) ? initial.theme : (stored.theme ?? defaultTheme),
      density: isDensity(initial?.density) ? initial.density : (stored.density ?? "auto"),
      singleKeys: isSingleKeys(initial?.singleKeys) ? initial.singleKeys : (stored.singleKeys ?? "on"),
    }
  })
  const [prefersDark, setPrefersDark] = React.useState(systemDark)
  const onChangeRef = React.useRef(onChange)
  // The newest callback, set as the render commits (before any layout effect or event can run).
  React.useInsertionEffect(() => {
    onChangeRef.current = onChange
  })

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
      setAppearance((value) => ({ theme: stored.theme ?? value.theme, density: stored.density ?? value.density, singleKeys: stored.singleKeys ?? value.singleKeys }))
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [storageKey])

  const resolvedTheme: "light" | "dark" = appearance.theme === "system" ? (prefersDark ? "dark" : "light") : appearance.theme

  const productDensity: ProductDensity = defaultDensity === "compact" ? "compact" : "default"
  const resolvedDensity: ProductDensity = appearance.density === "auto" ? productDensity : appearance.density

  useIsomorphicLayoutEffect(() => {
    applyAppearance(resolvedTheme, appearance.density, undefined, productDensity, appearance.singleKeys)
  }, [resolvedTheme, appearance.density, productDensity, appearance.singleKeys])

  const current = React.useRef<Required<Appearance>>(appearance)
  // The committed appearance, set as the render commits; update() also sets it at once.
  React.useInsertionEffect(() => {
    current.current = appearance
  })
  const update = React.useCallback(
    (change: Partial<Required<Appearance>>) => {
      const value = current.current
      const next = { ...value, ...change }
      if (next.theme === value.theme && next.density === value.density && next.singleKeys === value.singleKeys) return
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
  const setSingleKeys = React.useCallback((singleKeys: AppearanceSingleKeys) => update({ singleKeys }), [update])

  return { ...appearance, resolvedTheme, resolvedDensity, setTheme, setDensity, setSingleKeys }
}
