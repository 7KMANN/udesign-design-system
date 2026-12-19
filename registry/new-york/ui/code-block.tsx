"use client"

import * as React from "react"

import { CopyButton } from "@/components/ui/copy-button"
import { cn } from "@/lib/utils"

// CodeBlock and Code (v5.1.0, Δ-283 proposed): a block of code someone reads or copies, such as an
// install script, a webhook body or a link with its token, and the inline code of a sentence.
//
//   <CodeBlock code={script} label="Script d'installation" />
//   <p>Lancez <Code>npm run build</Code> avant de publier.</p>
//
// - The code shows exactly as written, every space and tab, in the data face (--font-data) on --muted.
// - A long line scrolls inside the block's own box, which is in the Tab order so a keyboard can scroll
//   it; wrap wraps it instead. The page never scrolls sideways.
// - label names the block as a region. A CopyButton (ghost) sits in the top end corner, beside the
//   code, never over it; copy={false} leaves it out. The copy is the code exactly.
// - maxHeight caps the block (v5.2.0, Q-15): --code-block-max-block-size, none by default; past it the
//   box scrolls both ways, as it already scrolls sideways. A number is pixels: maxHeight={256}.
// - Both wear the static twin's classes, ud-code-block and ud-code, so the two draw alike: one look in
//   css/components.css, which both compiled token files carry. udStatic.markup.codeBlock and the
//   Python code_block write the same block.

export interface CodeBlockProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** The code, shown and copied exactly as written. */
  code: string
  /** Names the block as a region ("Script d'installation"). */
  label?: string
  /** A CopyButton in the block's top end corner; true. */
  copy?: boolean
  /** Long lines wrap instead of scrolling; false. */
  wrap?: boolean
  /** The copy's words, over the nearest lang. */
  lang?: "fr" | "en"
  /** The block's largest height, a CSS length ("16rem") or pixels (256); past it the box scrolls. None. */
  maxHeight?: string | number
}

const CodeBlock = React.forwardRef<HTMLDivElement, CodeBlockProps>(({ code, label, copy = true, wrap = false, lang, maxHeight, className, style, ...props }, ref) => {
  const shown = React.useRef<HTMLElement>(null)
  const cap = maxHeight === undefined ? undefined : typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight
  return (
    <div
      ref={ref}
      data-slot="code-block"
      role={label ? "region" : undefined}
      aria-label={label}
      data-wrap={wrap ? "" : undefined}
      className={cn("ud-code-block", className)}
      style={cap === undefined ? style : ({ ...style, "--code-block-max-block-size": cap } as React.CSSProperties)}
      {...props}
    >
      {/* A keyboard scrolls the box from the Tab order (axe: scrollable-region-focusable). */}
      <pre data-slot="code-block-scroll" tabIndex={0}>
        <code ref={shown} data-slot="code-block-code">
          {code}
        </code>
      </pre>
      {copy ? <CopyButton value={code} selectTarget={() => shown.current} variant="ghost" lang={lang} /> : null}
    </div>
  )
})
CodeBlock.displayName = "CodeBlock"

/** Inline code in a sentence: the data face on --muted, wrapping with the text. */
const Code = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(({ className, ...props }, ref) => (
  <code ref={ref} data-slot="code" className={cn("ud-code", className)} {...props} />
))
Code.displayName = "Code"

export { Code, CodeBlock }
