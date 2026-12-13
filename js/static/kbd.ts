// Keycaps for static pages (wave 2, W2-10's ud-kbd, written by W2-25's script). The words are the
// React Kbd's (registry/new-york/ui/kbd.tsx, KBD_KEYS), and tests/components/static-parts.test.ts
// holds the two tables equal. The markup writes the words of Windows and the rest, in the page's
// language; on a Mac, mount swaps each named key for its symbol (⌘ ⌥ ⇧), as the React Kbd does after
// hydration. A keycap is decoration: the control it labels carries aria-keyshortcuts.
//
//   markup({ keys: "mod+z" }) writes
//   <span class="ud-kbd-group" aria-hidden="true"><kbd class="ud-kbd" data-ud-key="mod">Ctrl</kbd><kbd class="ud-kbd">Z</kbd></span>

import { attr, claim, esc, pageLanguage, within, type StaticLanguage } from "./html"

export type KbdPlatform = "mac" | "other"
type KeyName = "mod" | "ctrl" | "alt" | "shift" | "enter" | "escape" | "tab" | "space" | "backspace" | "delete" | "up" | "down" | "left" | "right"

export const KBD_KEYS: Record<KbdPlatform, Record<StaticLanguage, Record<KeyName, string>>> = {
  mac: {
    fr: { mod: "⌘", ctrl: "⌃", alt: "⌥", shift: "⇧", enter: "↩", escape: "Échap", tab: "⇥", space: "Espace", backspace: "⌫", delete: "⌦", up: "↑", down: "↓", left: "←", right: "→" },
    en: { mod: "⌘", ctrl: "⌃", alt: "⌥", shift: "⇧", enter: "↩", escape: "Esc", tab: "⇥", space: "Space", backspace: "⌫", delete: "⌦", up: "↑", down: "↓", left: "←", right: "→" },
  },
  other: {
    fr: { mod: "Ctrl", ctrl: "Ctrl", alt: "Alt", shift: "Maj", enter: "Entrée", escape: "Échap", tab: "Tab", space: "Espace", backspace: "Retour", delete: "Suppr", up: "↑", down: "↓", left: "←", right: "→" },
    en: { mod: "Ctrl", ctrl: "Ctrl", alt: "Alt", shift: "Shift", enter: "Enter", escape: "Esc", tab: "Tab", space: "Space", backspace: "Backspace", delete: "Del", up: "↑", down: "↓", left: "←", right: "→" },
  },
}

const isKeyName = (key: string): key is KeyName => Object.prototype.hasOwnProperty.call(KBD_KEYS.other.en, key.toLowerCase())

/** A Mac, an iPhone or an iPad show symbols; every other platform the words. */
export function kbdPlatform(nav: Pick<Navigator, "platform" | "userAgent"> | undefined = typeof navigator === "undefined" ? undefined : navigator): KbdPlatform {
  if (!nav) return "other"
  const platform = (nav as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ?? nav.platform ?? ""
  return /mac|iphone|ipad|ipod/i.test(platform) || (!platform && /Mac OS X/.test(nav.userAgent)) ? "mac" : "other"
}

/** What one key shows: a named key's symbol or word, a letter in capitals, or the key as given. */
export function kbdLabel(key: string, platform: KbdPlatform, lang: StaticLanguage): string {
  if (isKeyName(key)) return KBD_KEYS[platform][lang][key.toLowerCase() as KeyName]
  return key.length === 1 ? key.toUpperCase() : key
}

export interface KbdOptions {
  /** One key ("j", "escape") or keys pressed together, joined by "+" ("mod+z"). */
  keys: string
  /** The words' language; French by default. */
  lang?: StaticLanguage
}

function cap(key: string, lang: StaticLanguage, hidden: boolean): string {
  const named = isKeyName(key) ? key.toLowerCase() : null
  return `<kbd class="ud-kbd"${hidden ? attr("aria-hidden", "true") : ""}${attr("data-ud-key", named)}>${esc(kbdLabel(key, "other", lang))}</kbd>`
}

/** The keycap, or the group of keycaps, as a string. */
export function markup({ keys, lang = "fr" }: KbdOptions): string {
  const parts = keys.split("+").filter(Boolean)
  if (parts.length === 1) return cap(parts[0], lang, true)
  return `<span class="ud-kbd-group" aria-hidden="true">${parts.map((key) => cap(key, lang, false)).join("")}</span>`
}

/** On a Mac, each named keycap shows the Mac's symbol. */
export function mount(root: ParentNode, platform: KbdPlatform = kbdPlatform()): void {
  for (const cap of within(root, ".ud-kbd[data-ud-key]")) {
    if (!claim(cap, "Kbd") || platform === "other") continue
    cap.textContent = kbdLabel(cap.getAttribute("data-ud-key") ?? "", "mac", pageLanguage(cap))
  }
}
