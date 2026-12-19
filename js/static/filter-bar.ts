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
//
// The phone's form (v5.2.0, Q-08), the twin of FilterDrawer: barMarkup({ drawer: true }) adds a ghost
// "Filtres (n)" button and a bottom ud-sheet inside the row, after "+ Filtre":
//
//     <button class="ud-btn ud-btn-ghost ud-filter-bar-trigger" type="button" data-ud-open="ud-filter-sheet" aria-haspopup="dialog">Filtres (2)</button>
//     <dialog class="ud-sheet" id="ud-filter-sheet" data-side="bottom" ...> the title, the live line,
//       <div class="ud-filter-sheet-body"></div>, "Effacer" (data-ud-filter-clear) and "Terminé" (data-ud-close)</dialog>
//
// Under 768px the row shows the button alone (css/components.css). The button opens the sheet, and the
// chips and "+ Filtre" move into it while it is open and back when it closes, keeping their state; the
// sheet is in the row, so their events still bubble from it. The button's count follows the chips.
// "Effacer" sends a cancelable "ud-filter-clear" { fields } from the row and, unless the page cancels
// it, takes every chip away. sheetId names the sheet when a page has two rows. Like every ud-sheet, it
// needs dist/ud-static.js.

import { FILTER_BAR_WORDS } from "../../registry/new-york/ui/view-state"
import { sheetMarkup } from "./dialog"
import { attr, claim, esc, pageLanguage, within, type StaticLanguage } from "./html"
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
  /** Under 768px the row folds into "Filtres (n)" and a bottom sheet (v5.2.0, Q-08). */
  drawer?: boolean
  /** The sheet's id with drawer, one a page: "ud-filter-sheet" by default. */
  sheetId?: string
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

/** The phone's button and its bottom sheet, with no close button: "Terminé" closes it, as Escape does. */
function drawerMarkup(id: string, count: number, lang: StaticLanguage): string {
  const words = FILTER_BAR_WORDS[lang]
  const footer = `<button class="ud-btn ud-btn-ghost" type="button" data-ud-filter-clear${attr("disabled", count === 0)}>${esc(words.clear)}</button><button class="ud-btn ud-btn-secondary" type="button" data-ud-close>${esc(words.done)}</button>`
  return (
    `<button class="ud-btn ud-btn-ghost ud-filter-bar-trigger" type="button"${attr("data-ud-open", id)} aria-haspopup="dialog">${esc(words.filters(count))}</button>` +
    sheetMarkup({ id, title: words.title, description: words.live, body: `<div class="ud-filter-sheet-body"></div>`, footer, side: "bottom", hideClose: true, lang })
  )
}

/** The row: the chips, then "+ Filtre". It wraps; with drawer it folds on a phone. */
export function barMarkup({ chips = [], add, lang = "fr", drawer = false, sheetId = "ud-filter-sheet" }: FilterBarOptions = {}): string {
  const words = FILTER_BAR_WORDS[lang]
  const parts = chips.map((chip) => chipMarkup({ ...chip, lang: chip.lang ?? lang })).join("")
  const fold = drawer ? drawerMarkup(sheetId, chips.length, lang) : ""
  return `<div class="ud-filter-bar" role="group" aria-label="${esc(words.bar)}"${attr("data-drawer", drawer)}>${parts}${add ? addMarkup({ ...add, lang: add.lang ?? lang }) : ""}${fold}</div>`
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

// What moves into the sheet and back: the row's chips and "+ Filtre", in their order.
const PARTS = ".ud-filter-chip, .ud-filter-add"
const parts = (from: Element) => Array.from(from.children).filter((child) => child.matches(PARTS))

function mountDrawer(bar: HTMLElement): void {
  const trigger = bar.querySelector<HTMLButtonElement>(":scope > .ud-filter-bar-trigger")
  const sheet = bar.querySelector<HTMLDialogElement>(":scope > dialog.ud-sheet")
  const body = sheet?.querySelector<HTMLElement>(".ud-filter-sheet-body")
  if (!trigger || !sheet || !body) return
  const clear = sheet.querySelector<HTMLButtonElement>("[data-ud-filter-clear]")
  // The words stay in the language the markup wrote the button in; the page's otherwise.
  const count = () => bar.querySelectorAll(".ud-filter-chip").length
  const lang = (["fr", "en"] as const).find((language) => FILTER_BAR_WORDS[language].filters(count()) === trigger.textContent) ?? pageLanguage(bar)
  const sync = () => {
    const n = count()
    const text = FILTER_BAR_WORDS[lang].filters(n)
    if (trigger.textContent !== text) trigger.textContent = text
    if (clear && clear.disabled !== (n === 0)) clear.disabled = n === 0
  }
  // Before the document's opener opens the sheet (this listener is on the button, that one on the document).
  trigger.addEventListener("click", () => {
    for (const part of parts(bar)) body.append(part)
  })
  sheet.addEventListener("close", () => {
    for (const part of parts(body)) bar.insertBefore(part, trigger)
  })
  clear?.addEventListener("click", () => {
    const chips = Array.from(bar.querySelectorAll<HTMLElement>(".ud-filter-chip"))
    const fields = chips.map((chip) => chip.getAttribute("data-field") ?? "")
    if (!bar.dispatchEvent(new CustomEvent("ud-filter-clear", { bubbles: true, cancelable: true, detail: { fields } }))) return
    for (const chip of chips) chip.remove()
    sync()
    // The button goes off under the focus: "+ Filtre" takes it, else "Terminé".
    const next = body.querySelector<HTMLElement>(".ud-filter-add:not([hidden]) select") ?? sheet.querySelector<HTMLElement>("[data-ud-close]")
    next?.focus()
  })
  if (typeof MutationObserver === "function") new MutationObserver(sync).observe(bar, { childList: true, subtree: true })
  // Grown past a phone while it is open: it closes, and the chips are back in the row.
  const wide = bar.ownerDocument.defaultView?.matchMedia?.("(min-width: 768px)")
  wide?.addEventListener?.("change", (event) => {
    if (event.matches && sheet.open) sheet.close()
  })
}

/** Mounts every "+ Filtre" select, every chip's remove button and every phone form in root. */
export function mount(root: ParentNode, platform = kbdPlatform()): void {
  for (const select of within<HTMLSelectElement>(root, ".ud-filter-add select")) if (claim(select, "FilterAdd")) mountAdd(select, platform === "mac")
  for (const button of within<HTMLButtonElement>(root, ".ud-filter-chip button.ud-filter-chip-remove")) if (claim(button, "FilterRemove")) mountRemove(button)
  for (const bar of within<HTMLElement>(root, ".ud-filter-bar[data-drawer]")) if (claim(bar, "FilterDrawer")) mountDrawer(bar)
}
