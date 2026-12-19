// The static list row (Δ-261's ud-list-row), for a page without React. Its look is ud-list-row in
// dist/tokens.css; its keys are ListRow's where a static page can have them.
//
// - A static row (data-static: nothing to open, such as a machine with its switch) has no peek, so its
//   controls stay in the Tab order, and Space on its title presses its first control that works
//   (v5.2.0, Q-13), as ListRow's does. A disabled row (data-disabled) presses nothing.

import { claim, within } from "./html"

const CONTROL = '.ud-list-row-controls :is(button, a[href], input, select, [role="button"], [role="switch"], [role="checkbox"], [role="combobox"]):not(:disabled):not([aria-disabled="true"])'

function mountTitle(title: HTMLElement): void {
  title.addEventListener("keydown", (event) => {
    if (event.key !== " " || event.defaultPrevented) return
    const row = title.closest<HTMLElement>(".ud-list-row")
    if (!row || !row.hasAttribute("data-static") || row.hasAttribute("data-disabled")) return
    const control = row.querySelector<HTMLElement>(CONTROL)
    if (!control) return
    event.preventDefault()
    control.click()
  })
}

/** Mounts the title of every static ud-list-row in root. */
export function mount(root: ParentNode): void {
  for (const title of within<HTMLElement>(root, ".ud-list-row[data-static] > .ud-list-row-title")) if (claim(title, "ListRow")) mountTitle(title)
}
