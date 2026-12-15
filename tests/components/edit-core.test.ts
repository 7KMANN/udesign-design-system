import { afterEach, describe, expect, it } from "vitest"

import {
  afterRefusal,
  editKey,
  editLanguageOf,
  normalizeText,
  planCommit,
  refusalReason,
  startsEdit,
  unchanged,
} from "@/components/ui/edit-core"

// W4-22 (D-97 proposed): the edit model with no React. Kaleb, undo: "Apply now, 8s Annuler toast
// (Recommended)". EditableText runs it (editable-text.test.tsx); these are its rules alone.

afterEach(() => {
  document.documentElement.lang = ""
})

describe("editKey", () => {
  it("saves on Enter, puts back on Escape and saves on the blur Tab causes", () => {
    expect(editKey({ key: "Enter" })).toBe("save")
    expect(editKey({ key: "Escape" })).toBe("cancel")
    expect(editKey({ key: "Tab" })).toBe("tab")
    expect(editKey({ key: "Tab", shiftKey: true })).toBe("tab")
    expect(editKey({ key: "a" })).toBeNull()
    expect(editKey({ key: "Backspace" })).toBeNull()
  })

  it("leaves Enter to a multiline field's new line; Ctrl or Cmd+Enter saves there", () => {
    expect(editKey({ key: "Enter" }, true)).toBeNull()
    expect(editKey({ key: "Enter", shiftKey: true }, true)).toBeNull()
    expect(editKey({ key: "Enter", ctrlKey: true }, true)).toBe("save")
    expect(editKey({ key: "Enter", metaKey: true }, true)).toBe("save")
    expect(editKey({ key: "Escape" }, true)).toBe("cancel")
  })

  it("never takes a key an input method is composing, nor Alt+Enter", () => {
    expect(editKey({ key: "Enter", isComposing: true })).toBeNull()
    expect(editKey({ key: "Escape", isComposing: true })).toBeNull()
    expect(editKey({ key: "Enter", altKey: true })).toBeNull()
  })
})

describe("startsEdit", () => {
  it("starts on Enter and F2 with no modifier", () => {
    expect(startsEdit({ key: "Enter" })).toBe(true)
    expect(startsEdit({ key: "F2" })).toBe(true)
    expect(startsEdit({ key: "F2", ctrlKey: true })).toBe(false)
    expect(startsEdit({ key: "Enter", metaKey: true })).toBe(false)
    expect(startsEdit({ key: "Enter", altKey: true })).toBe(false)
    expect(startsEdit({ key: " " })).toBe(false)
    expect(startsEdit({ key: "F2", isComposing: true })).toBe(false)
  })
})

describe("normalizeText and unchanged", () => {
  it("trims one line, and only the end of several so an indent stays", () => {
    expect(normalizeText("  Tuques brodées  ")).toBe("Tuques brodées")
    expect(normalizeText("  Logo, 9 cm\n  fil argent \n\n", true)).toBe("  Logo, 9 cm\n  fil argent")
  })

  it("calls a value that differs only by its outer space unchanged", () => {
    expect(unchanged(" Polos ", "Polos")).toBe(true)
    expect(unchanged("Polos", "polos")).toBe(false)
    expect(unchanged("a\n", "a", true)).toBe(true)
  })
})

describe("planCommit", () => {
  it("saves nothing when the value did not change", () => {
    expect(planCommit("Polos ", "Polos")).toEqual({ kind: "unchanged" })
  })

  it("keeps an empty required value in edit, and saves an empty optional one", () => {
    expect(planCommit("   ", "Polos", { required: true })).toEqual({ kind: "invalid" })
    expect(planCommit("", "Polos")).toEqual({ kind: "save", next: "" })
    // Required wins over unchanged: an empty required value that was empty still may not save.
    expect(planCommit("", "", { required: true })).toEqual({ kind: "invalid" })
  })

  it("saves the normalised text", () => {
    expect(planCommit("  Polos, Garage Lessard ", "Polos")).toEqual({ kind: "save", next: "Polos, Garage Lessard" })
    expect(planCommit("Ligne 1\nLigne 2\n", "Ligne 1", { multiline: true })).toEqual({ kind: "save", next: "Ligne 1\nLigne 2" })
  })
})

describe("a refusal", () => {
  it("puts back the value the person saw before the edit, at rest", () => {
    expect(afterRefusal("Polos")).toEqual({ mode: "idle", shown: "Polos" })
  })

  it("gives the reason the page's promise rejected with, or none", () => {
    expect(refusalReason(new Error("Ce code appartient à un autre client."))).toBe("Ce code appartient à un autre client.")
    expect(refusalReason("Hors ligne")).toBe("Hors ligne")
    expect(refusalReason(new Error("  "))).toBeUndefined()
    expect(refusalReason(undefined)).toBeUndefined()
    expect(refusalReason({ status: 409 })).toBeUndefined()
  })
})

describe("editLanguageOf", () => {
  it("reads the nearest lang, else the page's; English only when it starts with en", () => {
    document.documentElement.lang = "fr-CA"
    const outer = document.createElement("div")
    outer.lang = "en-CA"
    const inner = document.createElement("span")
    outer.append(inner)
    document.body.append(outer)
    expect(editLanguageOf(inner)).toBe("en")
    expect(editLanguageOf(document.body)).toBe("fr")
    expect(editLanguageOf(null)).toBe("fr")
    document.documentElement.lang = "en"
    expect(editLanguageOf()).toBe("en")
    outer.remove()
  })
})
