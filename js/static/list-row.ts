// The static list row (Δ-261's ud-list-row), for a page without React. Its look is ud-list-row in
// dist/tokens.css; its keys are ListRow's where a static page can have them.
//
// - A static row (data-static: nothing to open, such as a machine with its switch) has no peek, so its
//   controls stay in the Tab order, and Space on its title presses its first control that works
//   (v5.2.0, Q-13), as ListRow's does. A disabled row (data-disabled) presses nothing.
// - markup (v5.2.0, Q-16) writes one row, the <li>, as Parquet wrote its attention rows by hand; the
//   page puts the rows in <div class="ud-list-rows"><ul aria-label="...">. The title is a link (href),
//   a button the page's script wires (button), or else the static row's text. id names the meta and
//   the controls, which describe the title, as ListRow's do. py/udstatic/list_row.py writes the same
//   bytes.
//
//   markup({ title: "Commande 1042", href: "/commandes/1042", id: "c1042", meta: ["Livrée le 3 déc."] }) writes
//   <li class="ud-list-row"><a class="ud-list-row-title" href="/commandes/1042" aria-describedby="c1042-meta">Commande 1042</a><span class="ud-list-row-meta" id="c1042-meta"><span>Livrée le 3 déc.</span></span></li>

import { attr, claim, esc, within } from "./html"

type AttrValue = string | number | boolean | null | undefined

export interface ListRowOptions {
  title: string
  /** The row opens a page: its title is a link. */
  href?: string
  /** The row opens in the page, by the page's script: its title is a button. */
  button?: boolean
  /** The title's own attributes, for the page's script (data-*, aria-haspopup). A name that is not one is left out. */
  attrs?: Record<string, AttrValue>
  /** Names the meta (id-meta) and the controls (id-controls), which then describe the title. */
  id?: string
  /** The second line's items: text, or { text, drop } to leave first as the list narrows (1, 2, 3). */
  meta?: readonly (string | { text: string; drop?: 1 | 2 | 3 })[]
  /** The controls, as markup (already escaped): they work in place. */
  controls?: string
}

const NAME = /^[a-z][a-z0-9-]*$/i

/** One row, the <li>, as a string. */
export function markup({ title, href, button = false, attrs = {}, id, meta = [], controls }: ListRowOptions): string {
  const metaId = id && meta.length ? `${id}-meta` : null
  const controlsId = id && controls ? `${id}-controls` : null
  const own =
    Object.entries(attrs)
      .filter(([name]) => NAME.test(name))
      .map(([name, value]) => attr(name, value))
      .join("") + attr("aria-describedby", [metaId, controlsId].filter(Boolean).join(" ") || null)
  const isStatic = href === undefined && !button
  const head =
    href !== undefined
      ? `<a class="ud-list-row-title"${attr("href", href)}${own}>${esc(title)}</a>`
      : button
        ? `<button type="button" class="ud-list-row-title"${own}>${esc(title)}</button>`
        : `<span class="ud-list-row-title" tabindex="0"${own}>${esc(title)}</span>`
  const items = meta.map((item) => (typeof item === "string" ? `<span>${esc(item)}</span>` : `<span${attr("data-drop", item.drop ?? null)}>${esc(item.text)}</span>`)).join("")
  const second = meta.length ? `<span class="ud-list-row-meta"${attr("id", metaId)}>${items}</span>` : ""
  const tools = controls ? `<span class="ud-list-row-controls"${attr("id", controlsId)}>${controls}</span>` : ""
  return `<li class="ud-list-row"${attr("data-static", isStatic)}>${head}${second}${tools}</li>`
}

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
