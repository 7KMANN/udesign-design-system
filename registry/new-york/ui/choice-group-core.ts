// ChoiceGroup's behaviour, shared by the React ChoiceGroup (choice-group.tsx) and the static script
// (dist/ud-static.js, js/static/choice-group.ts), as gallery-core.ts is for the gallery (wave 2,
// W2-28, D-83 proposed). No React and no DOM writes here: the columns, the width it asks for, the
// keys it handles and the words, so the two twins cannot drift.

/**
 * The variants: labelled buttons in explicit columns, round swatches, one row per choice, or a
 * segmented track of two to five short views (W3-25, D-93 proposed), which keeps the same keys.
 */
export type ChoiceVariant = "button" | "swatch" | "rows" | "segmented"

// Explicit columns (DESIGN.md "Choosing one of a few"). A cell gets 4rem in one row, the cells
// sit 0.5rem apart, and a cell never falls under the 2.75rem touch target. Each range below
// starts where one more cell fits; css/registry.css holds the same widths as container
// queries, and reads --choice-columns-N, which the group writes for its number of choices.
export interface ChoiceRange {
  /** Container width, in rem, from which the range applies. */
  from: number
  /** How many 4rem cells fit. */
  fit: number
  /** The most columns whose cells keep the touch target: one more than fit from 3 cells up. */
  most: number
}

const MAX_COLUMNS = 12
export const CHOICE_RANGES: ChoiceRange[] = [
  { from: 0, fit: 1, most: 1 },
  { from: 8.5, fit: 2, most: 2 },
  { from: 9.25, fit: 2, most: 3 },
  ...Array.from({ length: MAX_COLUMNS - 2 }, (_, i) => ({ from: 4.5 * (i + 3) - 0.5, fit: i + 3, most: Math.min(i + 4, MAX_COLUMNS) })),
]

/**
 * The columns for `count` choices in a range. One row when every choice gets 4rem. Otherwise
 * rows of one count, the last at most one shorter, never one choice alone on a row, in the
 * fewest rows, with cells down to the touch target. Rows of one count give way when they would
 * take two rows or more over filling the rows, as a long list would: the rows then fill, the
 * last never alone. One row of touch-sized cells serves when no rows of one count exist, and a
 * lone last choice is left only where nothing else fits.
 */
export function choiceColumns(count: number, { fit, most }: ChoiceRange): number {
  if (count <= fit) return Math.max(count, 1)
  const rows = (columns: number) => Math.ceil(count / columns)
  const last = (columns: number) => count - (rows(columns) - 1) * columns
  // The most columns, so the fewest rows, that keep a condition, from the widest touch-safe count.
  const widest = (keep: (columns: number) => boolean) => {
    for (let columns = Math.min(most, count - 1); columns >= 2; columns -= 1) if (keep(columns)) return columns
    return 0
  }
  const even = widest((c) => last(c) >= c - 1 && last(c) >= 2)
  const filled = widest((c) => last(c) >= 2)
  if (even && (!filled || rows(even) <= rows(filled) + 1)) return even
  if (count <= most) return count
  return filled || Math.max(Math.min(most, count), 1)
}

/** The column count of each range, as the custom properties the stylesheet reads: --choice-columns-1 to -13. */
export function choiceColumnVars(count: number): Array<[string, number]> {
  return CHOICE_RANGES.map((range, i) => [`--choice-columns-${i + 1}`, choiceColumns(count, range)])
}

/**
 * Where the parent's width comes from its content (a table cell, an inline-block), the group, a
 * size container, would be 0px wide: it asks for three touch targets instead (9.25rem), or one row
 * of its choices where that is narrower, in rem. Never a full row: the width it asks for is also
 * its least, so a grid's plain div, a fieldset or a dialog on a phone could not hold it.
 */
export function choiceIntrinsic(count: number, variant: ChoiceVariant): number {
  const row = variant === "swatch" ? count * 3.25 - 0.5 : count * 4.5 - 0.5
  return Math.min(Math.max(row, 2.75), 9.25)
}

const STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }

/**
 * The key a radio group handles, as the next index among `length` choices that can be chosen now,
 * from the one at `at`: the arrows move and wrap, Home and End jump. null for a key it leaves alone
 * (any other key, or one held with a modifier), which the group must not stop.
 */
export function choiceKeyTarget(event: Pick<KeyboardEvent, "key" | "altKey" | "ctrlKey" | "metaKey" | "shiftKey">, at: number, length: number): number | null {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return null
  if (at < 0 || length < 1) return null
  if (event.key === "Home") return 0
  if (event.key === "End") return length - 1
  const step = STEP[event.key]
  if (!step) return null
  return (at + step + length) % length
}

export type ChoiceLanguage = "fr" | "en"

/** The words a choice that cannot be had adds to its name, by language. */
export const CHOICE_WORDS: Record<ChoiceLanguage, { unavailable: string }> = {
  fr: { unavailable: "indisponible" },
  en: { unavailable: "unavailable" },
}

/** The language of the words: English when <html lang> starts with "en", French otherwise, as the gallery's. */
export function choiceLanguage(doc: Document | undefined = typeof document === "undefined" ? undefined : document): ChoiceLanguage {
  return doc && /^en/i.test(doc.documentElement.lang) ? "en" : "fr"
}
