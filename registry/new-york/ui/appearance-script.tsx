import * as React from "react"

// The Appearance setting's pre-paint script (v5.1.0, Δ-274 proposed; gap appearance-script-client).
// No "use client" and no client import: a server root layout writes it into <head>, so data-theme,
// data-density, data-density-default and data-single-keys are on <html> before the first paint and the
// page never flashes the other theme or density. use-appearance.ts imports it from here and re-exports
// it, so its own import path still works on the client.
//
//   // app/layout.tsx, a server component
//   import { AppearanceScript } from "@/components/ui/appearance-script"
//   <html lang="fr-CA" data-design="operations" suppressHydrationWarning>
//     <head><AppearanceScript defaultDensity="compact" /></head>
//
// Pass the same storageKey, defaultTheme and defaultDensity as the hook (or AppearanceProvider), and
// the page's nonce when its Content-Security-Policy asks for one.

export type AppearanceTheme = "light" | "dark" | "system"
/** The person's density: "auto" until they choose, then "default" (44px rows) or "compact" (36px). */
export type AppearanceDensity = "auto" | "default" | "compact"
/** A product's own density while the person has not chosen. */
export type ProductDensity = "default" | "compact"
/** Single-key shortcuts: on by default; off for a person they get in the way of (WCAG 2.1.4). */
export type AppearanceSingleKeys = "on" | "off"

export const APPEARANCE_STORAGE_KEY = "ud-appearance"
export const DARK_QUERY = "(prefers-color-scheme: dark)"
const THEMES: readonly AppearanceTheme[] = ["light", "dark", "system"]
const DENSITIES: readonly AppearanceDensity[] = ["auto", "default", "compact"]

export const isTheme = (value: unknown): value is AppearanceTheme => THEMES.includes(value as AppearanceTheme)
export const isDensity = (value: unknown): value is AppearanceDensity => DENSITIES.includes(value as AppearanceDensity)
export const isSingleKeys = (value: unknown): value is AppearanceSingleKeys => value === "on" || value === "off"

/**
 * A script for <head>, so data-theme, data-density, data-density-default and data-single-keys are on <html> before
 * the first paint and the page never flashes the other theme or density. Pass the same
 * defaultTheme and defaultDensity as the hook. Next.js: <AppearanceScript /> in the root layout's
 * <head>, or <script dangerouslySetInnerHTML={{ __html: appearanceScript() }} />, with
 * suppressHydrationWarning on <html>.
 */
export function appearanceScript(
  storageKey: string = APPEARANCE_STORAGE_KEY,
  { defaultTheme = "system", defaultDensity = "default" }: { defaultTheme?: AppearanceTheme; defaultDensity?: ProductDensity } = {},
): string {
  const key = JSON.stringify(storageKey)
  const theme = JSON.stringify(isTheme(defaultTheme) ? defaultTheme : "system")
  const productDefault = defaultDensity === "compact" ? `d.setAttribute("data-density-default","compact");` : ""
  return `(function(){var d=document.documentElement,s={};try{s=JSON.parse(localStorage.getItem(${key})||"null")||{}}catch(e){}var t=s.theme==="light"||s.theme==="dark"||s.theme==="system"?s.theme:${theme};if(t==="system")t=window.matchMedia&&window.matchMedia(${JSON.stringify(DARK_QUERY)}).matches?"dark":"light";d.setAttribute("data-theme",t);${productDefault}if(s.density==="compact"||s.density==="default")d.setAttribute("data-density",s.density);else d.removeAttribute("data-density");if(s.singleKeys==="off")d.setAttribute("data-single-keys","off")})()`
}

export interface AppearanceScriptProps {
  /** The localStorage key, the hook's own. Defaults to "ud-appearance". */
  storageKey?: string
  defaultTheme?: AppearanceTheme
  /** The product's density while the person has not chosen, the hook's defaultDensity. */
  defaultDensity?: ProductDensity
  /** The page's Content-Security-Policy nonce, when it asks for one. */
  nonce?: string
}

/**
 * appearanceScript() as an element for a server layout's <head>. React writes it into the HTML the
 * server sends, and the browser runs it while the page parses; React never runs it again.
 */
function AppearanceScript({ storageKey, defaultTheme, defaultDensity, nonce }: AppearanceScriptProps): React.JSX.Element {
  return <script data-slot="appearance-script" nonce={nonce} dangerouslySetInnerHTML={{ __html: appearanceScript(storageKey, { defaultTheme, defaultDensity }) }} />
}

export { AppearanceScript }
