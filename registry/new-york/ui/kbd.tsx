"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

// Kbd (wave 2, roadmap spec 14, D-78 proposed): a keycap that names a shortcut beside the control it
// runs, in a menu item, a tooltip or a hint line. It is decoration: aria-hidden, since a screen
// reader hears the shortcut from aria-keyshortcuts on the control itself, never from the keycap.
//
//   <Button aria-keyshortcuts="Control+Z">Annuler <KbdGroup keys="mod+z" /></Button>
//   <MenuItem>Copier le lien <MenuShortcut><KbdGroup keys="mod+l" /></MenuShortcut></MenuItem>
//   <Kbd>J</Kbd>
//
// A named key (mod, ctrl, alt, shift, enter, escape, tab, space, backspace, delete, up, down,
// left, right) follows the platform and the page's language: a Mac shows its symbols (⌘ ⌥ ⇧ ⌃),
// Windows and the rest show words, in French "Ctrl", "Alt", "Maj". "mod" is ⌘ on a Mac and Ctrl
// elsewhere. Any other key is written as given ("K", "J", "/"). Every word is also a prop.
//
// 20px high, at least 20 wide, 4px inline, 12/16 at weight 500 with tabular figures, --radius-sm
// corners, on --muted with its own edge, --kbd-border, a literal 1px: A's --border-width: 0 inside
// panes cannot remove a keycap's edge (Δ-108). Static twin: <kbd class="ud-kbd">.

export type KbdPlatform = "mac" | "other"
export type KbdLanguage = "fr" | "en"
export type KbdKeyName = "mod" | "ctrl" | "alt" | "shift" | "enter" | "escape" | "tab" | "space" | "backspace" | "delete" | "up" | "down" | "left" | "right"

/** What each named key shows: a Mac's symbols, and the words of every other platform, in French and English. */
export const KBD_KEYS: Record<KbdPlatform, Record<KbdLanguage, Record<KbdKeyName, string>>> = {
  mac: {
    fr: { mod: "⌘", ctrl: "⌃", alt: "⌥", shift: "⇧", enter: "↩", escape: "Échap", tab: "⇥", space: "Espace", backspace: "⌫", delete: "⌦", up: "↑", down: "↓", left: "←", right: "→" },
    en: { mod: "⌘", ctrl: "⌃", alt: "⌥", shift: "⇧", enter: "↩", escape: "Esc", tab: "⇥", space: "Space", backspace: "⌫", delete: "⌦", up: "↑", down: "↓", left: "←", right: "→" },
  },
  other: {
    fr: { mod: "Ctrl", ctrl: "Ctrl", alt: "Alt", shift: "Maj", enter: "Entrée", escape: "Échap", tab: "Tab", space: "Espace", backspace: "Retour", delete: "Suppr", up: "↑", down: "↓", left: "←", right: "→" },
    en: { mod: "Ctrl", ctrl: "Ctrl", alt: "Alt", shift: "Shift", enter: "Enter", escape: "Esc", tab: "Tab", space: "Space", backspace: "Backspace", delete: "Del", up: "↑", down: "↓", left: "←", right: "→" },
  },
}

const NAMES = new Set(Object.keys(KBD_KEYS.other.en))
const isKeyName = (key: string): key is KbdKeyName => NAMES.has(key.toLowerCase())

/** A Mac, an iPhone or an iPad: they show symbols. Read once on the client; the server says "other". */
export function kbdPlatform(nav: Pick<Navigator, "platform" | "userAgent"> | undefined = typeof navigator === "undefined" ? undefined : navigator): KbdPlatform {
  if (!nav) return "other"
  const platform = (nav as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ?? nav.platform ?? ""
  return /mac|iphone|ipad|ipod/i.test(platform) || (!platform && /Mac OS X/.test(nav.userAgent)) ? "mac" : "other"
}

/** The document's language for the keycaps' words: English when <html lang> starts with "en", French otherwise (as the gallery's). */
export function kbdLanguage(doc: Document | undefined = typeof document === "undefined" ? undefined : document): KbdLanguage {
  return doc && /^en/i.test(doc.documentElement.lang) ? "en" : "fr"
}

const subscribe = () => () => undefined
/** The platform, read after hydration: the server renders the words, a Mac swaps in its symbols on the client. */
function usePlatform(platform?: KbdPlatform): KbdPlatform {
  const detected = React.useSyncExternalStore(subscribe, () => kbdPlatform(), () => "other" as const)
  return platform ?? detected
}

/** What one key shows: a named key's symbol or word, a letter in capitals as on the keycap, or the key as given. */
export function kbdLabel(key: string, platform: KbdPlatform, language: KbdLanguage): string {
  if (isKeyName(key)) return KBD_KEYS[platform][language][key.toLowerCase() as KbdKeyName]
  return key.length === 1 ? key.toUpperCase() : key
}

export interface KbdProps extends React.HTMLAttributes<HTMLElement> {
  /** A named key (mod, shift, enter...) shown for the platform and language; or write the key as children. */
  name?: KbdKeyName
  /** Overrides the platform read from the browser. */
  platform?: KbdPlatform
  /** Overrides the language read from <html lang>. */
  lang?: KbdLanguage
}

// A keycap's own look. One line, centred; it never wraps or shrinks below its key.
const kbdClasses =
  "inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--kbd-border,var(--border))] bg-[var(--muted)] px-1 [font-family:var(--font-body)] text-[length:var(--text-xs,0.75rem)] leading-[var(--text-xs-leading,1rem)] font-medium [font-variant-numeric:tabular-nums] whitespace-nowrap text-[var(--muted-foreground)]"

const Kbd = React.forwardRef<HTMLElement, KbdProps>(({ children, className, lang, name, platform, ...props }, ref) => {
  const shownPlatform = usePlatform(platform)
  const language = lang ?? kbdLanguage()
  return (
    <kbd ref={ref} data-slot="kbd" aria-hidden="true" className={cn(kbdClasses, className)} {...props}>
      {name ? kbdLabel(name, shownPlatform, language) : children}
    </kbd>
  )
})
Kbd.displayName = "Kbd"

export interface KbdGroupProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** The keys, joined by "+": "mod+z", "shift+f10", "J". Or write Kbds as children. */
  keys?: string
  platform?: KbdPlatform
  lang?: KbdLanguage
}

// Keys pressed together, side by side 4px apart, with no "+" between them.
const KbdGroup = React.forwardRef<HTMLSpanElement, KbdGroupProps>(({ children, className, keys, lang, platform, ...props }, ref) => {
  const shownPlatform = usePlatform(platform)
  const language = lang ?? kbdLanguage()
  return (
    <span ref={ref} data-slot="kbd-group" aria-hidden="true" className={cn("inline-flex shrink-0 items-center gap-1", className)} {...props}>
      {keys
        ? keys
            .split("+")
            .filter(Boolean)
            .map((key, index) => (
              <kbd key={`${key}-${index}`} data-slot="kbd" className={kbdClasses}>
                {kbdLabel(key, shownPlatform, language)}
              </kbd>
            ))
        : children}
    </span>
  )
})
KbdGroup.displayName = "KbdGroup"

export { Kbd, KbdGroup }
