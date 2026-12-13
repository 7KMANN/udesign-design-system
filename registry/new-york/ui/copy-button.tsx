"use client"

import * as React from "react"
import { Check, Copy } from "lucide-react"

import { Button, type ButtonProps } from "@/components/ui/button"
import { COPY_WORDS, copyLanguage, copyText, selectText, type CopyLanguage, type CopyState, type CopyWords } from "@/components/ui/copy-core"

// CopyButton (wave 2, W2-29, D-83 proposed): a Button that copies a text, a link or a code, with the
// static twin ud-copy (dist/ud-static.js) on the same copy-core.ts.
//
//   <CopyButton value="https://udesign.ca/b/ab12" />
//   <CopyButton value={code} selectTarget={() => codeRef.current} variant="ghost" size="icon" />
//
// - Copied: "Copié" and a check until the button loses the focus (or, in Safari, which does not focus
//   a pressed button, until the pointer leaves it), never behind the person's back, and a polite
//   region says it once.
// - Failed (no clipboard, or the browser refused): "Copie impossible", and the text is selected where
//   the page shows it (selectTarget), so Ctrl or Cmd+C copies it by hand.
// - outline by default, secondary or ghost: never the accent, a copy is not the screen's one action.
// - Words follow <html lang> (French first); every word is also a prop. It wears Button's slot.

export interface CopyButtonProps extends Omit<ButtonProps, "value" | "children" | "asChild" | "pending"> {
  /** The text to copy, or a function that reads it at the press. */
  value: string | (() => string)
  /** The element that shows the text: selected when the copy fails. */
  selectTarget?: () => HTMLElement | null | undefined
  /** The label at rest, over the language's ("Copier"). */
  label?: string
  /** Any word, over the language's: copy, copied, failed. */
  words?: Partial<CopyWords>
  /** The language of the words, over <html lang>. */
  lang?: CopyLanguage
  /** Runs after each press: true when the text reached the clipboard. */
  onCopied?: (copied: boolean) => void
}

const CopyButton = React.forwardRef<HTMLButtonElement, CopyButtonProps>(
  ({ "aria-label": ariaLabel, label, lang, onBlur, onClick, onCopied, onPointerLeave, selectTarget, size, value, variant = "outline", words: wordsProp, ...props }, ref) => {
    const own = React.useRef<HTMLButtonElement | null>(null)
    const [state, setState] = React.useState<CopyState>("idle")
    const [said, setSaid] = React.useState("")
    const [language, setLanguage] = React.useState<CopyLanguage>(lang ?? "fr")
    React.useEffect(() => {
      setLanguage(lang ?? copyLanguage(own.current))
    }, [lang])
    const words = { ...COPY_WORDS[language], ...wordsProp }
    const shown = state === "copied" ? words.copied : state === "failed" ? words.failed : (label ?? words.copy)
    const icon = size === "icon"

    const setRef = (node: HTMLButtonElement | null) => {
      own.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    }

    const copy = async (event: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(event)
      if (event.defaultPrevented) return
      const text = typeof value === "function" ? value() : value
      const ok = text !== "" && (await copyText(text))
      setState(ok ? "copied" : "failed")
      // Emptied first, so the same words twice are heard twice.
      setSaid("")
      window.setTimeout(() => setSaid(ok ? words.copied : words.failed), 50)
      if (!ok) selectText(selectTarget?.())
      onCopied?.(ok)
    }

    return (
      <>
        <Button
          ref={setRef}
          type="button"
          variant={variant}
          size={size}
          data-copy-state={state}
          // An icon-only button keeps its name in words; the label is its name otherwise.
          aria-label={icon ? (ariaLabel ?? shown) : ariaLabel}
          onClick={(event) => void copy(event)}
          onBlur={(event) => {
            onBlur?.(event)
            setState("idle")
          }}
          // Safari does not focus a button on a click, so there the pointer leaving it stands in for the blur.
          onPointerLeave={(event) => {
            onPointerLeave?.(event)
            if (event.currentTarget.ownerDocument.activeElement !== event.currentTarget) setState("idle")
          }}
          {...props}
        >
          {state === "copied" ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}
          {icon ? null : <span>{shown}</span>}
        </Button>
        <span data-slot="copy-button-status" role="status" className="sr-only">
          {said}
        </span>
      </>
    )
  },
)
CopyButton.displayName = "CopyButton"

export { CopyButton }
