// Checkbox for static pages (wave 2, W2-30, D-84): a native <input type="checkbox"> wearing
// ud-checkbox, drawn as the registry's Checkbox is: a 20px box in a 44px target, the strong border
// (#8a8172 light, #7c705e dark, --border-strong), checked in ink (--foreground) with the check, never the accent (v5.2.0 P-01), "some"
// (indeterminate) with a dash. On a static page a native control that wears its ud-* twin is allowed;
// a bare one is not (ban 9, D-84). py/udstatic/checkbox.py writes the same bytes.
//
//   <label class="ud-checkbox-field"><input class="ud-checkbox" type="checkbox" name="polices" value="inter" checked><span>Inter</span></label>
//
// The browser gives it the keyboard, the form and the change event. The only script: an input with
// data-indeterminate starts in the "some" state, which HTML cannot write.

import { attr, claim, esc, within } from "./html"

export interface CheckboxOptions {
  /** The words beside the box, which name it; the whole line is the press target. */
  label?: string
  name?: string
  value?: string
  id?: string
  checked?: boolean
  /** "Some": a parent box over a list of which only part is ticked. */
  indeterminate?: boolean
  disabled?: boolean
  /** Names the box when it has no label beside it, such as a row's box in a table. */
  ariaLabel?: string
}

/** The box, in its label when it has one, as a string. */
export function markup(options: CheckboxOptions): string {
  const input = `<input class="ud-checkbox" type="checkbox"${attr("id", options.id)}${attr("name", options.name)}${attr("value", options.value)}${attr("checked", Boolean(options.checked))}${attr("disabled", Boolean(options.disabled))}${attr("data-indeterminate", options.indeterminate ? "true" : null)}${attr("aria-label", options.ariaLabel)}>`
  if (options.label === undefined) return input
  return `<label class="ud-checkbox-field">${input}<span>${esc(options.label)}</span></label>`
}

/** Starts each box marked data-indeterminate in the "some" state. */
export function mount(root: ParentNode): void {
  for (const input of within<HTMLInputElement>(root, 'input.ud-checkbox[data-indeterminate="true"]')) {
    if (!claim(input, "Checkbox")) continue
    input.indeterminate = true
  }
}
