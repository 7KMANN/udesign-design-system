"use client"

import * as React from "react"

import { useAppearance, type UseAppearanceOptions, type UseAppearanceResult } from "@/components/ui/use-appearance"

// AppearanceProvider (v5.1.0, Δ-274 proposed; gap appearance-provider): the Appearance setting held
// once for the whole app. useAppearance keeps its state per call and follows the system's colour
// scheme only while it is mounted, so a product calls it once, here, around the app in its root
// layout: theme and density then apply on every page, System follows the device live everywhere, and
// one call writes <html>. The settings section and any page read the same state with
// useAppearanceContext(). It renders no element of its own.
//
//   // app/layout.tsx (a server component): the script, then the provider
//   <head><AppearanceScript /></head>
//   <body><AppearanceProvider onChange={saveForUser}>{children}</AppearanceProvider></body>
//
//   // the settings section, a client component
//   const { theme, setTheme, density, setDensity } = useAppearanceContext()
//
// It takes the hook's options (storageKey, defaultTheme, defaultDensity, initial, onChange): pass
// AppearanceScript the same storageKey, defaultTheme and defaultDensity.

const AppearanceContext = React.createContext<UseAppearanceResult | null>(null)
AppearanceContext.displayName = "AppearanceContext"

export interface AppearanceProviderProps extends UseAppearanceOptions {
  children: React.ReactNode
}

function AppearanceProvider({ children, ...options }: AppearanceProviderProps): React.JSX.Element {
  const appearance = useAppearance(options)
  return <AppearanceContext.Provider value={appearance}>{children}</AppearanceContext.Provider>
}

/** The app's Appearance: theme, density, the single keys and their setters, from the AppearanceProvider above. */
export function useAppearanceContext(): UseAppearanceResult {
  const value = React.useContext(AppearanceContext)
  if (!value) throw new Error("useAppearanceContext needs an AppearanceProvider above it")
  return value
}

export { AppearanceProvider }
