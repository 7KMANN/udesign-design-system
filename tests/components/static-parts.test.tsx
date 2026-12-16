import * as React from "react"
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { CHOICE_RANGES, choiceColumns } from "@/components/ui/choice-group"
import { CHOICE_WORDS, choiceColumnVars, choiceIntrinsic, choiceKeyTarget } from "@/components/ui/choice-group-core"
import { CopyButton } from "@/components/ui/copy-button"
import { COPY_WORDS, copyLanguage, copyText, selectText, textOf } from "@/components/ui/copy-core"
import { KBD_KEYS as REACT_KBD_KEYS, kbdLabel as reactKbdLabel } from "@/components/ui/kbd"
import { KBD_KEYS as STATIC_KBD_KEYS, kbdLabel as staticKbdLabel, markup as kbdMarkup } from "../../js/static/kbd"
import { markup as choiceMarkup } from "../../js/static/choice-group"
import { markup as copyMarkup } from "../../js/static/copy"
import { markup as checkboxMarkup } from "../../js/static/checkbox"
import { markup as productTileMarkup } from "../../js/static/product-tile"
import { confirmMarkup, markup as dialogMarkup, sheetMarkup } from "../../js/static/dialog"
import { markup as toastRegionMarkup } from "../../js/static/toast"
import { esc, attr } from "../../js/static/html"

// Wave 2, slice 4 (W2-25 to W2-30, D-83 proposed): the cores the React parts and dist/ud-static.js
// share, the static modules' markup, and CopyButton. The built script's behaviour in a page is
// tests/static-build.test.mjs; the browser's own dialog, popover and clipboard are
// tests/e2e/static-catalog.spec.ts.

beforeEach(() => {
  document.documentElement.lang = "fr-CA"
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe("choice-group-core.ts (W2-28)", () => {
  it("is the React group's own: the same ranges and columns, re-exported from choice-group.tsx", () => {
    expect(CHOICE_RANGES).toHaveLength(13)
    expect(choiceColumnVars(5)).toEqual(CHOICE_RANGES.map((range, i) => [`--choice-columns-${i + 1}`, choiceColumns(5, range)]))
    expect(choiceIntrinsic(2, "button")).toBe(8.5)
    expect(choiceIntrinsic(9, "swatch")).toBe(9.25)
    expect(choiceIntrinsic(1, "swatch")).toBe(2.75)
  })

  it("names the keys a radio group handles, and leaves the rest alone", () => {
    const key = (name: string, extra: Partial<KeyboardEvent> = {}) => ({ key: name, altKey: false, ctrlKey: false, metaKey: false, shiftKey: false, ...extra })
    expect(choiceKeyTarget(key("ArrowRight"), 1, 4)).toBe(2)
    expect(choiceKeyTarget(key("ArrowDown"), 3, 4)).toBe(0)
    expect(choiceKeyTarget(key("ArrowLeft"), 0, 4)).toBe(3)
    expect(choiceKeyTarget(key("ArrowUp"), 2, 4)).toBe(1)
    expect(choiceKeyTarget(key("Home"), 2, 4)).toBe(0)
    expect(choiceKeyTarget(key("End"), 0, 4)).toBe(3)
    expect(choiceKeyTarget(key("ArrowRight", { shiftKey: true }), 1, 4)).toBeNull()
    expect(choiceKeyTarget(key("Tab"), 1, 4)).toBeNull()
    expect(choiceKeyTarget(key("ArrowRight"), -1, 4)).toBeNull()
    expect(CHOICE_WORDS.fr.unavailable).toBe("indisponible")
  })
})

describe("the static modules write the React twins' markup (W2-25)", () => {
  it("escapes as Python's html.escape does", () => {
    expect(esc(`<a href="x">L'été & co</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;L&#x27;été &amp; co&lt;/a&gt;")
    expect(attr("hidden", true)).toBe(" hidden")
    expect(attr("hidden", false)).toBe("")
    expect(attr("id", undefined)).toBe("")
  })

  it("Kbd: the static words are the React Kbd's, key for key", () => {
    expect(STATIC_KBD_KEYS).toEqual(REACT_KBD_KEYS)
    for (const platform of ["mac", "other"] as const) {
      for (const lang of ["fr", "en"] as const) {
        for (const key of ["mod", "shift", "enter", "escape", "z", "F10"]) expect(staticKbdLabel(key, platform, lang)).toBe(reactKbdLabel(key, platform, lang))
      }
    }
    expect(kbdMarkup({ keys: "mod+z" })).toBe('<span class="ud-kbd-group" aria-hidden="true"><kbd class="ud-kbd" data-ud-key="mod">Ctrl</kbd><kbd class="ud-kbd">Z</kbd></span>')
  })

  it("ChoiceGroup: the data-slots and columns the stylesheet reads, one Tab stop, the names in words", () => {
    document.body.innerHTML = choiceMarkup({ choices: [{ value: "S", label: "S" }, { value: "M", label: "M" }, { value: "L", label: "L", disabled: true }], value: "M", label: "Taille", name: "taille", note: "Le L revient en janvier.", id: "t" })
    const group = document.querySelector('[data-slot="choice-group"]') as HTMLElement
    const items = screen.getByRole("radiogroup", { name: "Taille" })
    expect(group.dataset.variant).toBe("button")
    expect(items.getAttribute("data-slot")).toBe("choice-group-items")
    expect(items.style.getPropertyValue("--choice-columns-4")).toBe(String(choiceColumns(3, CHOICE_RANGES[3])))
    expect(items).toHaveAccessibleDescription("Le L revient en janvier.")
    expect(screen.getAllByRole("radio").map((radio) => radio.getAttribute("tabindex"))).toEqual(["-1", "0", "-1"])
    expect(screen.getByRole("radio", { name: "L, indisponible" })).toBeDisabled()
    expect((document.querySelector('input[type="hidden"]') as HTMLInputElement).value).toBe("M")
    document.body.innerHTML = choiceMarkup({ variant: "swatch", choices: [{ value: "noir", label: "Noir", swatch: "#000; color: red" }], label: "Couleur" })
    expect(screen.getByRole("radio", { name: "Noir" }).querySelector(".ud-choice-swatch")?.getAttribute("style")).toBe("--swatch: #000 color: red")
    document.body.innerHTML = choiceMarkup({ variant: "rows", choices: [{ value: "a", label: "Standard", detail: "2 à 3 semaines" }], label: "Délai" })
    expect(screen.getByRole("radio", { name: "Standard, 2 à 3 semaines" })).toBeInTheDocument()
  })

  it("Dialog, sheet and confirm: named by their title, described by their line, the confirm an alertdialog with Cancel first", () => {
    document.body.innerHTML = dialogMarkup({ id: "a", title: "Adresse", description: "Où livrer" }) + sheetMarkup({ id: "s", title: "Filtres", side: "bottom" }) + confirmMarkup({ id: "c", title: "Supprimer 3 commandes" })
    const dialog = document.getElementById("a") as HTMLElement
    expect(dialog.dataset.size).toBe("md")
    expect(dialog.getAttribute("aria-labelledby")).toBe("a-title")
    expect(document.getElementById("a-title")?.textContent).toBe("Adresse")
    expect(dialog.querySelector(".ud-dialog-close")?.getAttribute("aria-label")).toBe("Fermer")
    expect((document.getElementById("s") as HTMLElement).dataset.side).toBe("bottom")
    const confirm = document.getElementById("c") as HTMLElement
    expect(confirm.getAttribute("role")).toBe("alertdialog")
    const buttons = Array.from(confirm.querySelectorAll("button"))
    expect(buttons.map((button) => button.textContent)).toEqual(["Annuler", "Supprimer 3 commandes"])
    expect(buttons[0].hasAttribute("autofocus")).toBe(true)
    expect(buttons[1].className).toBe("ud-btn ud-btn-destructive")
    expect(confirm.querySelector(".ud-dialog-close")).toBeNull()
    // D-115: the neutral confirm is the accent, the trash one secondary; Cancel stays first and focused.
    document.body.innerHTML = confirmMarkup({ id: "n", title: "Passer la commande", tone: "neutral" }) + confirmMarkup({ id: "t", title: "Mettre à la corbeille", tone: "trash" })
    const neutral = Array.from(document.getElementById("n")!.querySelectorAll("button"))
    expect(neutral.map((button) => button.className)).toEqual(["ud-btn ud-btn-outline", "ud-btn ud-btn-primary"])
    expect(neutral[0].hasAttribute("autofocus")).toBe(true)
    expect(document.getElementById("t")!.querySelector('[type="submit"]')!.className).toBe("ud-btn ud-btn-secondary")
  })

  it("Toast region, copy, checkbox and product tile", () => {
    expect(toastRegionMarkup()).toBe('<div class="ud-toast-region" role="status" aria-label="Notifications"></div>')
    expect(copyMarkup({ value: "x" })).toBe('<button class="ud-btn ud-btn-outline ud-copy" type="button" data-ud-copy="x"><span class="ud-copy-label">Copier</span></button>')
    expect(copyMarkup({ fromId: "lien", lang: "en", variant: "ghost" })).toBe('<button class="ud-btn ud-btn-ghost ud-copy" type="button" data-ud-copy-from="lien"><span class="ud-copy-label">Copy</span></button>')
    document.body.innerHTML = checkboxMarkup({ label: "Inter", name: "polices", checked: true })
    expect(screen.getByRole("checkbox", { name: "Inter" })).toBeChecked()
    document.body.innerHTML = productTileMarkup({ title: "Heavy Tee", meta: "8 couleurs", href: "tee.html", src: "tee.jpg", selected: true })
    const tile = screen.getByRole("link", { name: "Heavy Tee 8 couleurs" })
    expect(tile).toHaveAttribute("aria-current", "true")
    expect(tile.querySelector("img")).toHaveAttribute("loading", "lazy")
    document.body.innerHTML = productTileMarkup({ title: "Casquette", src: "cap.jpg", fit: "cover", priority: true })
    const picker = screen.getByRole("button", { name: "Casquette" })
    expect(picker).toHaveAttribute("aria-pressed", "false")
    expect(picker.querySelector("img")).toHaveAttribute("fetchpriority", "high")
    expect(picker.querySelector(".ud-product-tile-photo")).toHaveAttribute("data-fit", "cover")
  })
})

describe("copy-core.ts (W2-29)", () => {
  it("writes to the clipboard and says false when it cannot", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    await expect(copyText("abc", { clipboard: { writeText } as unknown as Clipboard })).resolves.toBe(true)
    expect(writeText).toHaveBeenCalledWith("abc")
    await expect(copyText("abc", { clipboard: { writeText: vi.fn().mockRejectedValue(new Error("no")) } as unknown as Clipboard })).resolves.toBe(false)
    await expect(copyText("abc", {} as Pick<Navigator, "clipboard">)).resolves.toBe(false)
  })

  it("reads a field's value or an element's text, and selects it for a copy by hand", () => {
    document.body.innerHTML = '<input id="f" value="UD-1042"><code id="c"> ABC </code>'
    expect(textOf(document.getElementById("f"))).toBe("UD-1042")
    expect(textOf(document.getElementById("c"))).toBe("ABC")
    selectText(document.getElementById("c"))
    expect(window.getSelection()?.toString()).toBe(" ABC ")
    expect(copyLanguage(null)).toBe("fr")
    expect(COPY_WORDS.fr).toEqual({ copy: "Copier", copied: "Copié", failed: "Copie impossible" })
  })
})

describe("CopyButton (W2-29)", () => {
  const withClipboard = (writeText: (text: string) => Promise<void>) => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true })
  }

  it("copies, says Copié once in a polite region, shows the check until the blur", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    withClipboard(writeText)
    const onCopied = vi.fn()
    render(<CopyButton value="https://udesign.ca/b/ab12" onCopied={onCopied} />)
    const button = screen.getByRole("button", { name: "Copier" })
    expect(button).toHaveAttribute("data-variant", "outline")
    button.focus()
    await act(async () => {
      fireEvent.click(button)
    })
    expect(writeText).toHaveBeenCalledWith("https://udesign.ca/b/ab12")
    expect(onCopied).toHaveBeenCalledWith(true)
    expect(button).toHaveTextContent("Copié")
    expect(button).toHaveAttribute("data-copy-state", "copied")
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Copié"))
    act(() => {
      button.blur()
    })
    expect(button).toHaveTextContent("Copier")
  })

  it("says Copie impossible and selects the text where the page shows it when the clipboard refuses", async () => {
    withClipboard(vi.fn().mockRejectedValue(new Error("denied")))
    const Shown = () => {
      const ref = React.useRef<HTMLElement>(null)
      return (
        <>
          <code ref={ref}>ABC-123</code>
          <CopyButton value="ABC-123" selectTarget={() => ref.current} />
        </>
      )
    }
    render(<Shown />)
    const button = screen.getByRole("button", { name: "Copier" })
    await act(async () => {
      fireEvent.click(button)
    })
    expect(button).toHaveTextContent("Copie impossible")
    expect(window.getSelection()?.toString()).toBe("ABC-123")
  })

  it("keeps an icon-only copy named in words, follows <html lang>, and takes its words as props", async () => {
    withClipboard(vi.fn().mockResolvedValue(undefined))
    document.documentElement.lang = "en"
    const { rerender } = render(<CopyButton value="x" size="icon" variant="ghost" />)
    await waitFor(() => expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument())
    rerender(<CopyButton value="x" lang="fr" label="Copier le lien" words={{ copied: "Lien copié" }} />)
    const button = screen.getByRole("button", { name: "Copier le lien" })
    await act(async () => {
      fireEvent.click(button)
    })
    expect(button).toHaveTextContent("Lien copié")
  })
})
