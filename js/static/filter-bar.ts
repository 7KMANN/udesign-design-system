// The static filter row (v5.1.0, Δ-282): the twin of FilterBar for a page without React, as Gatts and
// Parquet each built from native selects. Its words are FILTER_BAR_WORDS, read from
// registry/new-york/ui/view-state.ts, so the two twins say the same. py/udstatic/filter_bar.py writes
// the same bytes.
//
//   <div class="ud-filter-bar" role="group" aria-label="Filtres">
//     <span class="ud-filter-chip" role="group" aria-label="Filtre Statut" data-field="status">
//       <span class="ud-filter-chip-field">Statut</span>
//       <select class="ud-filter-chip-op" aria-label="Opérateur du filtre Statut"><option value="is" lang="en" selected>is</option><option value="is-not" lang="en">is not</option></select>
//       <select class="ud-filter-chip-value" aria-label="Statut"><option value="production" selected>En production</option>...</select>
//       <button class="ud-filter-chip-remove" type="button" aria-label="Retirer le filtre Statut"></button>
//     </span>
//     <span class="ud-filter-add"><select aria-label="Ajouter un filtre"><option value="" selected>+ Filtre</option><option value="owner">Responsable</option></select></span>
//   </div>
//
// One value per chip: a static chip's value is one native select. A single field (Δ-281) says "is"
// as text, <span class="ud-filter-chip-op" data-fixed>. The operator words are English in every
// language (Kaleb, 2026-12-18), so on a French row each option and the fixed word carry lang="en"
// (FILTER_BAR_WORDS' operatorLang); the select's name stays French. The page applies the filters itself:
// - a field chosen in "+ Filtre" sends a bubbling "ud-filter-add" event { field } from the row, and
//   the select goes back to "+ Filtre". The arrow keys on the closed select (Chromium on Windows
//   fires "change" on each) add nothing until Enter; leaving it puts "+ Filtre" back, and so does
//   opening the list (the mouse, Alt+Down, Space or F4), so the field on show can still be picked in
//   it. On a Mac the arrows open the list, so a choice there adds at once;
// - a chip's remove sends a cancelable "ud-filter-remove" { field } and, unless the page cancels it,
//   takes the chip away and gives the focus to "+ Filtre";
// - the operator and the value fire their native "change".

import { FILTER_BAR_WORDS } from "../../registry/new-york/ui/view-state"
import { attr, claim, esc, within, type StaticLanguage } from "./html"
import { kbdPlatform } from "./kbd"

export interface FilterOptionItem {
  value: string
  label: string
}

export interface FilterChipOptions {
  /** The field's id: the chip's data-field, and the detail of its remove event. */
  field: string
  label: string
  /** "is" by default; "is-not" for a negated filter. A single field is always "is". */
  op?: "is" | "is-not"
  /** The server reads one value and no "is not" (Δ-281): "is" as text. */
  single?: boolean
  options: readonly FilterOptionItem[]
  /** The one value the chip holds. */
  value?: string | null
  lang?: StaticLanguage
}

export interface FilterAddOptions {
  /** The fields the page can still add, in their order. */
  fields: readonly { id: string; label: string }[]
  lang?: StaticLanguage
}

export interface FilterBarOptions {
  chips?: readonly FilterChipOptions[]
  /** "+ Filtre", after the chips; left out, the row has none. */
  add?: FilterAddOptions
  /** The words' language, for the row and for each chip and the add that names none. */
  lang?: StaticLanguage
}

const option = (value: string, label: string, selected: boolean, lang?: string) => `<option value="${esc(value)}"${attr("lang", lang)}${attr("selected", selected)}>${esc(label)}</option>`

/** One set filter: the field, the operator, the value and the remove. */
export function chipMarkup({ field, label, op = "is", single = false, options, value = null, lang = "fr" }: FilterChipOptions): string {
  const words = FILTER_BAR_WORDS[lang]
  const opLang = words.operatorLang
  const operator = single
    ? `<span class="ud-filter-chip-op" data-fixed${attr("lang", opLang)}>${esc(words.is)}</span>`
    : `<select class="ud-filter-chip-op" aria-label="${esc(words.operator(label))}">${option("is", words.is, op !== "is-not", opLang)}${option("is-not", words.isNot, op === "is-not", opLang)}</select>`
  const values = options.map((item) => option(item.value, item.label, item.value === value)).join("")
  return `<span class="ud-filter-chip" role="group" aria-label="${esc(words.chip(label))}" data-field="${esc(field)}"><span class="ud-filter-chip-field">${esc(label)}</span>${operator}<select class="ud-filter-chip-value" aria-label="${esc(label)}">${values}</select><button class="ud-filter-chip-remove" type="button" aria-label="${esc(words.remove(label))}"></button></span>`
}

/** "+ Filtre": a native select in the ghost button's look, its first option the words. */
export function addMarkup({ fields, lang = "fr" }: FilterAddOptions): string {
  const words = FILTER_BAR_WORDS[lang]
  return `<span class="ud-filter-add"><select aria-label="${esc(words.addRow)}">${option("", `+ ${words.add}`, true)}${fields.map((item) => option(item.id, item.label, false)).join("")}</select></span>`
}

/** The row: the chips, then "+ Filtre". It wraps. */
export function barMarkup({ chips = [], add, lang = "fr" }: FilterBarOptions = {}): string {
  const words = FILTER_BAR_WORDS[lang]
  const parts = chips.map((chip) => chipMarkup({ ...chip, lang: chip.lang ?? lang })).join("")
  return `<div class="ud-filter-bar" role="group" aria-label="${esc(words.bar)}">${parts}${add ? addMarkup({ ...add, lang: add.lang ?? lang }) : ""}</div>`
}

// The keys that move a closed select's choice without opening it, and those that open its list. On a
// Mac the arrows open the list, as Space does, so there a choice in it is a choice.
const MOVES = ["ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"]
const ARROWS = ["ArrowDown", "ArrowUp"]
const opens = (event: KeyboardEvent, mac: boolean) => event.key === " " || event.key === "F4" || (ARROWS.includes(event.key) && (event.altKey || mac))

function mountAdd(select: HTMLSelectElement, mac: boolean): void {
  // True while the choice on show came from the keys on the closed select: it waits for Enter.
  let fromKeys = false
  const reset = () => {
    fromKeys = false
    select.selectedIndex = 0
  }
  const commit = () => {
    const field = select.value
    reset()
    if (!field) return
    const from = select.closest(".ud-filter-bar") ?? select.closest(".ud-filter-add") ?? select
    from.dispatchEvent(new CustomEvent("ud-filter-add", { bubbles: true, detail: { field } }))
  }
  // The list is about to open. A field the keys put on show goes back to "+ Filtre" first: the list
  // fires change only for a choice that differs, so picking that same field in it would add nothing.
  const opening = () => {
    if (fromKeys && select.selectedIndex !== 0) select.selectedIndex = 0
    fromKeys = false
  }
  select.addEventListener("mousedown", opening)
  select.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      if (select.value) {
        event.preventDefault()
        commit()
      }
    } else if (opens(event, mac)) opening()
    else if (MOVES.includes(event.key) || (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey)) fromKeys = true
  })
  select.addEventListener("change", () => {
    if (!fromKeys) commit()
  })
  // Left with a field on show that was never added: "+ Filtre" again, so it never says what is not set.
  select.addEventListener("blur", () => {
    if (select.selectedIndex !== 0) reset()
  })
}

function mountRemove(button: HTMLButtonElement): void {
  button.addEventListener("click", () => {
    const chip = button.closest<HTMLElement>(".ud-filter-chip")
    const field = chip?.getAttribute("data-field") ?? ""
    const go = button.dispatchEvent(new CustomEvent("ud-filter-remove", { bubbles: true, cancelable: true, detail: { field } }))
    if (!go || !chip) return
    const add = chip.closest(".ud-filter-bar")?.querySelector<HTMLSelectElement>(".ud-filter-add select")
    chip.remove()
    add?.focus()
  })
}

/** Mounts every "+ Filtre" select and every chip's remove button in root. */
export function mount(root: ParentNode, platform = kbdPlatform()): void {
  for (const select of within<HTMLSelectElement>(root, ".ud-filter-add select")) if (claim(select, "FilterAdd")) mountAdd(select, platform === "mac")
  for (const button of within<HTMLButtonElement>(root, ".ud-filter-chip button.ud-filter-chip-remove")) if (claim(button, "FilterRemove")) mountRemove(button)
}
