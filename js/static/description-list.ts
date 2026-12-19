// Description list for static pages (v5.2.0, Q-16): labels and their values, as UDesign Pages'
// generator wrote a product's specifications by hand. dense is a record's facts in operations
// (ud-description-list-dense, D-98). py/udstatic/description_list.py writes the same bytes.
//
//   markup({ items: [{ term: "Tissu", details: "Coton épais" }] }) writes
//   <dl class="ud-description-list"><dt>Tissu</dt><dd>Coton épais</dd></dl>

import { esc } from "./html"

export interface DescriptionListOptions {
  items: readonly { term: string; details: string }[]
  /** A record's facts in operations: labels 12/16 quiet, values 14/20 in ink (D-98). */
  dense?: boolean
}

/** The list as a string. */
export function markup({ items, dense = false }: DescriptionListOptions): string {
  const pairs = items.map((item) => `<dt>${esc(item.term)}</dt><dd>${esc(item.details)}</dd>`).join("")
  return `<dl class="ud-description-list${dense ? " ud-description-list-dense" : ""}">${pairs}</dl>`
}
