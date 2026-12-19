// Code block for static pages (v5.1.0, Δ-283 proposed): the twin of the registry's CodeBlock, in the
// same ud-code-block classes. The code shows exactly as written in a <pre> that is in the Tab order, so
// a keyboard scrolls a long line; data-wrap wraps it instead. Its copy is a ghost ud-copy beside the
// code: data-ud-copy holds the code exactly (ud-copy's data-ud-copy-from alone would read the text
// trimmed), and data-ud-copy-from names the <code>, which is selected when the clipboard refuses.
// It needs no mount of its own: the copy is ud-copy's. py/udstatic/code_block.py writes the same bytes.
// maxHeight caps the box (v5.2.0, Q-15): style="--code-block-max-block-size: 16rem"; past it, it scrolls.
//
//   <div class="ud-code-block" role="region" aria-label="Script d'installation"><pre tabindex="0"><code id="installation">npm i</code></pre><button class="ud-btn ud-btn-ghost ud-copy" type="button" data-ud-copy="npm i" data-ud-copy-from="installation"><span class="ud-copy-label">Copier</span></button></div>
//
// Inline code in a sentence is <code class="ud-code">npm run build</code>.

import { markup as copyMarkup } from "./copy"
import { attr, esc, type StaticLanguage } from "./html"

export interface CodeBlockOptions {
  /** The code, shown and copied exactly as written. */
  code: string
  /** The <code>'s id: the copy selects it when the clipboard refuses. */
  id: string
  /** Names the block as a region ("Script d'installation"). */
  label?: string
  /** A ghost ud-copy in the block's top end corner; true. */
  copy?: boolean
  /** Long lines wrap instead of scrolling; false. */
  wrap?: boolean
  lang?: StaticLanguage
  /** The block's largest height, a CSS length ("16rem"); past it the box scrolls. None. */
  maxHeight?: string
}

/** The block as a string. */
export function markup(options: CodeBlockOptions): string {
  const region = options.label ? `${attr("role", "region")}${attr("aria-label", options.label)}` : ""
  const copy = options.copy === false ? "" : copyMarkup({ value: options.code, fromId: options.id, variant: "ghost", lang: options.lang })
  // One declaration: a ";" or a brace in the data cannot add another (as the product tile's ratio).
  const cap = options.maxHeight ? attr("style", `--code-block-max-block-size: ${options.maxHeight.replace(/[;{}]/g, "")}`) : ""
  return `<div class="ud-code-block"${region}${attr("data-wrap", options.wrap === true)}${cap}><pre tabindex="0"><code${attr("id", options.id)}>${esc(options.code)}</code></pre>${copy}</div>`
}
