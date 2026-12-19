// ChoiceGroup for static pages (wave 2, W2-28, D-49, D-59): sizes and options as buttons in explicit
// columns, colour swatches, or rows with a detail; a segmented track of a few views (W3-25, D-93). The columns, the width the group asks for and the
// keys are registry/new-york/ui/choice-group-core.ts, the React ChoiceGroup's own; the look is
// ud-choice-group in dist/tokens.css, and the column rules in the same file read the data-slot and
// --choice-columns-N the markup writes. py/udstatic/choice_group.py writes the same bytes.
//
//   <div class="ud-choice-group" data-slot="choice-group" data-variant="button" style="--choice-intrinsic: 9.25rem">
//     <div class="ud-choice-group-items" role="radiogroup" data-slot="choice-group-items" data-variant="button"
//          aria-label="Taille" style="--choice-columns-1: 1; ...">
//       <button class="ud-choice" type="button" role="radio" data-slot="choice-group-item" value="S" aria-checked="false" tabindex="-1"><span class="ud-choice-label">S</span></button>
//       ...
//     </div>
//     <p class="ud-choice-group-note" id="taille-note">...</p>
//     <input type="hidden" name="taille" value="M">
//   </div>
//
// One Tab stop (the chosen choice, or the first that can be chosen); the arrow keys, Home and End move
// and choose, and the group stops them, so a gallery on the page never sees them. Each choice sends a
// bubbling "change" event from the group, with { value } as its detail; the hidden input posts the
// value with a form.

import { CHOICE_WORDS, choiceColumnVars, choiceIntrinsic, choiceKeyTarget, type ChoiceVariant } from "../../registry/new-york/ui/choice-group-core"
import { attr, claim, esc, pageLanguage, within, type StaticLanguage } from "./html"

export interface StaticChoice {
  value: string
  label: string
  /** Cannot be had: disabled, dashed and struck through, and its name says so. Say why in the note. */
  disabled?: boolean
  /** A swatch's colour, as any CSS background: product data. */
  swatch?: string
  /** Rows only: a short figure at the row's end, such as a price. */
  detail?: string
  /** Rows only: a second line under the label, quiet, that describes the radio (Δ-271). */
  description?: string
}

export interface ChoiceGroupOptions {
  choices: StaticChoice[]
  /** The chosen value; null or left out: nothing chosen yet. */
  value?: string | null
  variant?: ChoiceVariant
  /** The group's name for a screen reader, when no visible label names it. */
  label?: string
  /** The id of the visible label that names it. */
  labelledBy?: string
  /** The line under the group: what the buttons do not carry. */
  note?: string
  /** The group's id; the note takes the id plus "-note". */
  id?: string
  /** Posts the chosen value with a form, as a native radio group. */
  name?: string
  /** Disables every choice; the chosen one stays chosen. */
  disabled?: boolean
  /** The words' language; French by default. */
  lang?: StaticLanguage
  /** Words a choice that cannot be had adds to its name, over the language's. */
  unavailableLabel?: string
}

export interface SwatchPickerOptions extends Omit<ChoiceGroupOptions, "variant"> {}

/** The id of a group's note: the group's id, else its name, plus "-note". */
const noteIdOf = (options: ChoiceGroupOptions) => `${options.id ?? options.name ?? "ud-choice"}-note`
/** The id of a row's description: the group's id, else its name, plus "-description-" and the row's index. */
const descriptionIdOf = (options: ChoiceGroupOptions, index: number) => `${options.id ?? options.name ?? "ud-choice"}-description-${index}`

const filled = (text: string | undefined | null) => text !== undefined && text !== null && String(text).trim() !== ""

function choiceMarkup(choice: StaticChoice, index: number, options: Required<Pick<ChoiceGroupOptions, "variant">> & ChoiceGroupOptions, chosen: string | null, stop: string | undefined, unavailableWord: string): string {
  const unavailable = Boolean(choice.disabled)
  const { variant } = options
  const detailed = variant === "rows" && filled(choice.detail)
  // A row's second line describes its radio and is not part of its name (Δ-271).
  const descriptionId = variant === "rows" && filled(choice.description) ? descriptionIdOf(options, index) : null
  // The whole name in one string: the label, the detail, the words for a choice that cannot be had.
  const name = [choice.label, detailed ? choice.detail : null, unavailable ? unavailableWord : null].filter((part) => part !== null).join(", ")
  // A button or a segment shows its words; a swatch or a row carries more than its label shows.
  const needsName = (variant !== "button" && variant !== "segmented") || unavailable
  const open = `<button class="ud-choice" type="button" role="radio" data-slot="choice-group-item"${attr("value", choice.value)}${attr("aria-checked", choice.value === chosen ? "true" : "false")}${attr("tabindex", choice.value === stop ? "0" : "-1")}${attr("data-unavailable", unavailable ? "true" : null)}${attr("disabled", unavailable || Boolean(options.disabled))}${attr("aria-label", needsName ? name : null)}${attr("aria-describedby", descriptionId)}>`
  let inner: string
  if (variant === "swatch") {
    // One declaration: a ";" or a brace in the data cannot add another.
    inner = `<span class="ud-choice-swatch"${attr("style", `--swatch: ${(choice.swatch ?? "transparent").replace(/[;{}]/g, "")}`)}></span>`
  } else if (variant === "rows") {
    inner = `<span class="ud-choice-mark"></span><span class="ud-choice-label">${esc(choice.label)}</span>${detailed ? `<span class="ud-choice-detail">${esc(choice.detail)}</span>` : ""}${descriptionId ? `<span class="ud-choice-description"${attr("id", descriptionId)}>${esc(choice.description)}</span>` : ""}`
  } else if (variant === "segmented") {
    // data-text: a hidden 600 copy reserves the chosen label's width (W3-25), as the React segment does.
    inner = `<span class="ud-choice-label"${attr("data-text", choice.label)}>${esc(choice.label)}</span>`
  } else {
    inner = `<span class="ud-choice-label">${esc(choice.label)}</span>`
  }
  return `${open}${inner}</button>`
}

/** The group as a string. */
export function markup(options: ChoiceGroupOptions): string {
  const variant = options.variant ?? "button"
  const lang = options.lang ?? "fr"
  const unavailableWord = options.unavailableLabel ?? CHOICE_WORDS[lang].unavailable
  const available = options.choices.filter((choice) => !choice.disabled)
  const value = options.value ?? null
  const chosen = value !== null && available.some((choice) => choice.value === value) ? value : null
  const stop = chosen ?? (options.disabled ? undefined : available[0]?.value)
  const noteId = options.note ? noteIdOf(options) : null
  const columns = variant === "button" ? choiceColumnVars(options.choices.length).map(([name, count]) => `${name}: ${count}`).join("; ") : null
  const intrinsic = choiceIntrinsic(options.choices.length, variant)
  const items = options.choices.map((choice, index) => choiceMarkup(choice, index, { ...options, variant }, chosen, stop, unavailableWord)).join("")
  return (
    `<div class="ud-choice-group"${attr("id", options.id)} data-slot="choice-group"${attr("data-variant", variant)}${attr("data-name", options.name)}${attr("style", `--choice-intrinsic: ${intrinsic}rem`)}>` +
    `<div class="ud-choice-group-items" role="radiogroup" data-slot="choice-group-items"${attr("data-variant", variant)}${attr("aria-label", options.label)}${attr("aria-labelledby", options.labelledBy)}${attr("aria-describedby", noteId)}${attr("aria-disabled", options.disabled ? "true" : null)}${attr("style", columns)}>` +
    items +
    `</div>` +
    (options.note ? `<p class="ud-choice-group-note"${attr("id", noteId)}>${esc(options.note)}</p>` : "") +
    (options.name && chosen !== null ? `<input type="hidden"${attr("name", options.name)}${attr("value", chosen)}${attr("disabled", Boolean(options.disabled))}>` : "") +
    `</div>`
  )
}

/** A product's colours as round swatches: the swatch variant, its name in words for a screen reader. */
export function swatchMarkup(options: SwatchPickerOptions): string {
  return markup({ ...options, variant: "swatch" })
}

/** Marks a choice chosen, and its hidden input, with no change event: for a script that shows a kept value. */
export function select(group: HTMLElement, value: string): void {
  const button = Array.from(group.querySelectorAll<HTMLButtonElement>('[role="radio"]')).find((choice) => choice.value === value)
  if (button) mark(group, button)
}

function mark(group: HTMLElement, button: HTMLButtonElement): void {
  const items = group.querySelector<HTMLElement>('[role="radiogroup"]')
  if (!items || button.disabled) return
  const value = button.value
  for (const choice of Array.from(items.querySelectorAll<HTMLButtonElement>('[role="radio"]'))) {
    const on = choice === button
    choice.setAttribute("aria-checked", on ? "true" : "false")
    choice.tabIndex = on ? 0 : -1
  }
  const name = group.getAttribute("data-name") ?? group.querySelector<HTMLInputElement>('input[type="hidden"]')?.name
  if (name) {
    let input = group.querySelector<HTMLInputElement>('input[type="hidden"]')
    if (!input) {
      input = group.ownerDocument.createElement("input")
      input.type = "hidden"
      input.name = name
      group.appendChild(input)
    }
    input.value = value
  }
}

function choose(group: HTMLElement, button: HTMLButtonElement, focus: boolean): void {
  if (!group.querySelector('[role="radiogroup"]') || button.disabled) return
  const changed = button.getAttribute("aria-checked") !== "true"
  mark(group, button)
  if (focus) button.focus()
  if (changed) group.dispatchEvent(new CustomEvent("change", { bubbles: true, detail: { value: button.value } }))
}

/** Mounts every ud-choice-group in root: the keys, the clicks, the columns where the markup has none. */
export function mount(root: ParentNode): void {
  for (const group of within(root, ".ud-choice-group")) {
    if (!claim(group, "ChoiceGroup")) continue
    const items = group.querySelector<HTMLElement>('[role="radiogroup"]')
    if (!items) continue
    const variant = (group.getAttribute("data-variant") as ChoiceVariant | null) ?? "button"
    const buttons = () => Array.from(items.querySelectorAll<HTMLButtonElement>('[role="radio"]'))
    const all = buttons()
    // Markup written by hand may leave out what the script can work out: the columns, the width it asks for, the words.
    if (!group.style.getPropertyValue("--choice-intrinsic")) group.style.setProperty("--choice-intrinsic", `${choiceIntrinsic(all.length, variant)}rem`)
    if (variant === "button" && !items.style.getPropertyValue("--choice-columns-1")) {
      for (const [name, count] of choiceColumnVars(all.length)) items.style.setProperty(name, String(count))
    }
    const word = CHOICE_WORDS[pageLanguage(group)].unavailable
    for (const button of all) {
      if (button.getAttribute("data-unavailable") === "true" && !button.hasAttribute("aria-label")) {
        button.setAttribute("aria-label", `${button.textContent?.trim() ?? ""}, ${word}`)
      }
    }
    // A button without tabindex is a Tab stop of its own: exactly one written "0", or the script picks it.
    if (all.filter((button) => button.getAttribute("tabindex") === "0").length !== 1) {
      const first = all.find((button) => button.getAttribute("aria-checked") === "true" && !button.disabled) ?? all.find((button) => !button.disabled)
      for (const button of all) button.tabIndex = button === first ? 0 : -1
    }
    items.addEventListener("click", (event) => {
      const button = (event.target as Element).closest<HTMLButtonElement>('[role="radio"]')
      if (button && items.contains(button)) choose(group, button, false)
    })
    items.addEventListener("keydown", (event) => {
      const open = buttons().filter((button) => !button.disabled)
      const at = open.indexOf(event.target as HTMLButtonElement)
      const target = choiceKeyTarget(event, at, open.length)
      if (target === null) return
      // Handled and stopped here: a listener on the page, such as a gallery's, never sees the key.
      event.preventDefault()
      event.stopPropagation()
      choose(group, open[target], true)
    })
  }
}
