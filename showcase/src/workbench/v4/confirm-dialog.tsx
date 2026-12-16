// Frozen v4.3.0 copy of registry/new-york/ui/confirm-dialog.tsx on Radix, taken with git show at wave 5 slice 5 (W5-28,
// Δ-245), from bcb1576 (v4.3.0 before wave 5). One line differs: the dialog import points at the frozen
// v4 Dialog beside it (./dialog), so this is the v4 ConfirmDialog as it shipped. The workbench compare
// block draws it beside the v5 part on Base UI. Never edit it; it goes after Kaleb's approval, in v5.1.0,
// with the Radix devDependencies.
"use client"

import * as React from "react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "./dialog"

// ConfirmDialog (wave 2, W2-20; roadmap spec 11; D-81 proposed). The last of the tiers, after undo:
// a change that applies at once gets the undo toast (Toaster); a thing that goes to a trash gets a
// plain confirm (tone "trash", a secondary confirm); a thing that cannot come back, an invoice, a
// payment or a refund, anything sent outside the app, and every NocoDB delete get the destructive
// confirm. A confirmed action is not on the undo stack.
//
// - role="alertdialog". A press outside does nothing: the choice is made with a button or Escape.
// - The title is a statement ("Supprimer 3 commandes") and the confirm label repeats it, never "OK".
// - The confirm is destructive (or secondary for the trash tier) with pending; never the accent.
//   Cancel is outline and takes the focus, so Enter on open does nothing it cannot take back.
// - onConfirm may return a promise: while it runs the confirm is pending and the dialog holds
//   (Escape and Cancel wait, D-40); it closes when the promise resolves; when it rejects the dialog
//   stays open with the error in an inline Alert, and the confirm can be pressed again.
// - Words follow <html lang> (French first); every word is also a prop.

type ConfirmLanguage = "fr" | "en"

const CONFIRM_WORDS: Record<ConfirmLanguage, { cancel: string; failed: string }> = {
  fr: { cancel: "Annuler", failed: "L'action a échoué" },
  en: { cancel: "Cancel", failed: "The action failed" },
}

const confirmLanguage = (): ConfirmLanguage => (typeof document !== "undefined" && /^en/i.test(document.documentElement.lang) ? "en" : "fr")

export interface ConfirmDialogProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** The control that opens it, rendered through DialogTrigger asChild. Leave it out for a controlled dialog. */
  trigger?: React.ReactElement
  /** A statement of what happens: "Supprimer 3 commandes". */
  title: string
  /** What it means, in a line: "Les commandes et leurs fichiers ne reviennent pas." */
  description?: React.ReactNode
  /** The confirm button. Defaults to the title: the label repeats the statement. */
  confirmLabel?: string
  /** "Annuler" / "Cancel" by default. */
  cancelLabel?: string
  /** The Alert's title when onConfirm fails. */
  failedLabel?: string
  /**
   * destructive (the default): it cannot come back. trash: it goes to a trash and can be restored
   * there, so the confirm is secondary.
   */
  tone?: "destructive" | "trash"
  /** Runs on confirm. A promise holds the dialog open until it settles. */
  onConfirm: () => void | Promise<void>
  /** Anything more the person must see before choosing, under the description. */
  children?: React.ReactNode
  /** The width: sm (the default here, 320) or md (480). */
  size?: "sm" | "md"
  /** Where it renders, in place of <body>, as DialogContent's. */
  container?: HTMLElement | null
  /**
   * Where the focus goes once it closes, read at that moment. A confirm opened from a menu item needs
   * it: the item is gone by then. Leave it out to return to the trigger, or to what had the focus.
   */
  finalFocus?: () => HTMLElement | null | undefined
}

function ConfirmDialog({
  cancelLabel,
  children,
  confirmLabel,
  container,
  defaultOpen,
  description,
  failedLabel,
  finalFocus,
  onConfirm,
  onOpenChange,
  open: openProp,
  size = "sm",
  title,
  tone = "destructive",
  trigger,
}: ConfirmDialogProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen ?? false)
  const open = openProp ?? uncontrolled
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const cancelRef = React.useRef<HTMLButtonElement>(null)
  const words = CONFIRM_WORDS[confirmLanguage()]

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setUncontrolled(next)
    onOpenChange?.(next)
  }
  // Every way out (Escape, Cancel, the close) waits while the action runs (D-40).
  const requestOpen = (next: boolean) => {
    if (!next && pending) return
    if (!next) setError(null)
    setOpen(next)
  }

  const confirm = async () => {
    if (pending) return
    setError(null)
    let result: void | Promise<void>
    try {
      result = onConfirm()
    } catch (thrown) {
      setError(thrown instanceof Error ? thrown.message : String(thrown))
      return
    }
    if (!result || typeof (result as Promise<void>).then !== "function") {
      setOpen(false)
      return
    }
    setPending(true)
    try {
      await result
      setPending(false)
      setOpen(false)
    } catch (thrown) {
      setPending(false)
      setError(thrown instanceof Error ? thrown.message : String(thrown))
    }
  }

  return (
    <Dialog open={open} onOpenChange={requestOpen}>
      {trigger ? <DialogTrigger asChild>{trigger}</DialogTrigger> : null}
      <DialogContent
        role="alertdialog"
        size={size}
        container={container}
        hideClose
        data-slot="confirm-dialog"
        data-tone={tone}
        aria-busy={pending || undefined}
        // With no description, nothing points at a missing id and Radix does not warn (Δ-113).
        {...(description ? {} : { "aria-describedby": undefined })}
        // Cancel takes the focus: Enter on open does nothing it cannot take back.
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          cancelRef.current?.focus()
        }}
        onCloseAutoFocus={(event) => {
          const target = finalFocus?.()
          if (!target) return
          event.preventDefault()
          target.focus()
        }}
        // No outside dismiss: the choice is made with a button or Escape.
        onPointerDownOutside={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
        onEscapeKeyDown={(event) => {
          if (pending) event.preventDefault()
        }}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>
        {children}
        {error !== null ? (
          <Alert tone="danger" icon live="assertive" data-slot="confirm-dialog-error">
            <AlertTitle>{failedLabel ?? words.failed}</AlertTitle>
            {error ? <AlertDescription>{error}</AlertDescription> : null}
          </Alert>
        ) : null}
        <DialogFooter>
          <Button ref={cancelRef} type="button" variant="outline" data-slot="confirm-dialog-cancel" aria-disabled={pending || undefined} onClick={() => requestOpen(false)}>
            {cancelLabel ?? words.cancel}
          </Button>
          <Button type="button" variant={tone === "trash" ? "secondary" : "destructive"} data-slot="confirm-dialog-confirm" pending={pending} onClick={() => void confirm()}>
            {confirmLabel ?? title}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export { ConfirmDialog }
