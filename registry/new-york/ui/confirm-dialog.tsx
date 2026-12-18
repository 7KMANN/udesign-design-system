"use client"

import * as React from "react"
import { AlertDialog } from "@base-ui/react/alert-dialog"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { escapeHandledInside, type OverlayContainer } from "@/components/ui/use-overlay"

// ConfirmDialog (wave 2, W2-20; roadmap spec 11; D-81, amended by D-115 proposed). The last of the
// tiers, after undo. Kaleb, 2026-12-16: "Neutral confirm, only when it can't be undone (Recommended)":
// - a step that can be undone applies at once with the undo toast (Toaster), no confirm;
// - a step that cannot be taken back, or that sends something outside the app, and deletes nothing
//   (place an order, merge two records) gets the neutral confirm (tone "neutral", the accent confirm);
// - a thing that goes to a trash gets a plain confirm (tone "trash", a secondary confirm);
// - a delete with no trash and every NocoDB delete get the destructive confirm (the default).
// D-117 (proposed, amends D-115; Kaleb, 2026-12-17: "Confirm for steps that close or finish
// (Recommended)"): a step that closes, finishes or hands something off, that others see at once, or
// with a warning to read first also confirms, neutral, in place of the undo.
// A confirmed action is not on the undo stack.
//
// - On Base UI's AlertDialog since v5.0.0 (W5-09; D-109, Δ-226 proposed), with the registry's
//   DialogContent: role="alertdialog", modal, and a press outside does nothing (Base UI's own rule
//   for an alert dialog): the choice is made with a button or Escape. Its API is unchanged.
// - The title is a statement ("Supprimer 3 commandes") and the confirm label repeats it, never "OK".
// - The confirm is destructive, secondary for the trash tier, or the accent for the neutral tier
//   (the dialog's one accent), with pending. Cancel is outline and takes the focus in every tone,
//   so Enter on open does nothing it cannot take back.
// - onConfirm may return a promise: while it runs the confirm is pending and the dialog holds
//   (Escape and Cancel wait, D-40); it closes when the promise resolves; when it rejects the dialog
//   stays open with the error in an inline Alert, and the confirm can be pressed again.
// - v5.1.0 (Δ-278 proposed): a refusal can say more than its message. refusal({ error, retry, close })
//   draws what the danger Alert holds under its title (the causes, a link, an AlertActions way
//   forward such as "Recharger"); the thrown value reaches it as thrown. retry runs onConfirm again,
//   close closes the dialog. A refusal that draws nothing (false, true, null, undefined, a blank
//   string), or no refusal, keeps the message line.
// - Words follow <html lang> (French first); every word is also a prop.

type ConfirmLanguage = "fr" | "en"

const CONFIRM_WORDS: Record<ConfirmLanguage, { cancel: string; failed: string }> = {
  fr: { cancel: "Annuler", failed: "L'action a échoué" },
  en: { cancel: "Cancel", failed: "The action failed" },
}

const confirmLanguage = (): ConfirmLanguage => (typeof document !== "undefined" && /^en/i.test(document.documentElement.lang) ? "en" : "fr")

type ConfirmTone = "destructive" | "trash" | "neutral"

/** What a refusal is drawn from: the value onConfirm threw or rejected with, and the two ways on. */
export interface ConfirmRefusal {
  /** The value onConfirm threw or rejected with, as it was thrown. */
  error: unknown
  /** Runs onConfirm again: the confirm holds while it runs, as on its first press. */
  retry: () => void
  /** Closes the dialog; the focus goes back as on Cancel. */
  close: () => void
}

// The confirm's Button for each tone (D-81, D-115): red for a delete, secondary for the trash, the
// accent for a step that is not a delete.
const CONFIRM_VARIANT = { destructive: "destructive", trash: "secondary", neutral: "default" } as const satisfies Record<ConfirmTone, string>

export interface ConfirmDialogProps {
  open?: boolean
  defaultOpen?: boolean
  /** Called as it opens or closes; Base UI's details come second (why it closes: details.reason). */
  onOpenChange?: (open: boolean, details?: AlertDialog.Root.ChangeEventDetails) => void
  /** The control that opens it, rendered as DialogTrigger's render (a Button). Leave it out for a controlled dialog. */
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
   * destructive (the default): a delete that cannot come back. trash: it goes to a trash and can be
   * restored there, so the confirm is secondary. neutral (D-115): a step that cannot be taken back or
   * sends something outside the app and deletes nothing, such as placing an order; the confirm is
   * the accent. A step that can be undone takes the undo toast instead of any confirm.
   */
  tone?: ConfirmTone
  /** Runs on confirm. A promise holds the dialog open until it settles. */
  onConfirm: () => void | Promise<void>
  /**
   * What the danger Alert holds under its title when onConfirm throws or rejects, in place of the
   * error's message: the causes, a link, an AlertActions way forward ("Recharger"). Draw nothing
   * (false, true, null, undefined or a blank string) to keep the message line for an error it does
   * not know, so `({ error }) => error instanceof ChangedSince && <...>` works as it reads.
   */
  refusal?: (refusal: ConfirmRefusal) => React.ReactNode
  /** Anything more the person must see before choosing, under the description. */
  children?: React.ReactNode
  /** The width: sm (the default here, 320) or md (480). */
  size?: "sm" | "md"
  /** Where it renders, in place of <body>, as DialogContent's. */
  container?: OverlayContainer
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
  refusal,
  size = "sm",
  title,
  tone = "destructive",
  trigger,
}: ConfirmDialogProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen ?? false)
  const open = openProp ?? uncontrolled
  const [pending, setPending] = React.useState(false)
  // The thrown value, kept as it was thrown; null while there is no refusal to show.
  const [error, setError] = React.useState<{ thrown: unknown } | null>(null)
  const cancelRef = React.useRef<HTMLButtonElement>(null)
  const confirmRef = React.useRef<HTMLButtonElement>(null)
  const words = CONFIRM_WORDS[confirmLanguage()]
  // The children are part of what the dialog says (Δ-255): they sit in a body that describes the
  // dialog after the description. Children React renders as nothing (false, null) give no body, so
  // aria-describedby never names a missing id; a child component that returns null gives an empty
  // body, hidden, which adds nothing to the description.
  const descriptionId = React.useId()
  const bodyId = React.useId()
  const hasBody = React.Children.toArray(children).length > 0
  const describedBy = [description ? descriptionId : null, hasBody ? bodyId : null].filter(Boolean).join(" ") || undefined

  const setOpen = (next: boolean, details?: AlertDialog.Root.ChangeEventDetails) => {
    if (openProp === undefined) setUncontrolled(next)
    onOpenChange?.(next, details)
  }
  // Every way out (Escape, Cancel, the close) waits while the action runs (D-40).
  const requestOpen = (next: boolean, details?: AlertDialog.Root.ChangeEventDetails) => {
    if (!next && pending) {
      details?.cancel()
      return
    }
    if (!next) setError(null)
    setOpen(next, details)
  }

  const confirm = async () => {
    if (pending) return
    setError(null)
    let result: void | Promise<void>
    try {
      result = onConfirm()
    } catch (thrown) {
      setError({ thrown })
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
      setError({ thrown })
    }
  }

  // The refusal's two ways on. Retry: the pressed control leaves with the Alert, so the confirm,
  // which shows the wait, takes the focus. Close: as Cancel.
  const retry = () => {
    confirmRef.current?.focus()
    void confirm()
  }
  const close = () => requestOpen(false)
  const message = error ? (error.thrown instanceof Error ? error.thrown.message : String(error.thrown)) : ""

  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(next, details) => {
        // An Escape a layer inside already handled (a toast's own keys) does not close it.
        if (escapeHandledInside(next, details)) return
        requestOpen(next, details)
      }}
    >
      {trigger ? <DialogTrigger render={trigger} /> : null}
      <DialogContent
        size={size}
        container={container}
        hideClose
        data-slot="confirm-dialog"
        data-tone={tone}
        aria-busy={pending || undefined}
        aria-describedby={describedBy}
        // Cancel takes the focus: Enter on open does nothing it cannot take back.
        initialFocus={cancelRef}
        // A finalFocus that finds nothing falls back to the trigger, or to what had the focus.
        finalFocus={finalFocus ? () => finalFocus() ?? true : undefined}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription id={descriptionId}>{description}</DialogDescription> : null}
        </DialogHeader>
        {hasBody ? (
          // The content's own 16px gap and its one column, minmax(0, 1fr), kept inside the body, so
          // nothing moves: a long address wraps and a truncated name truncates within the dialog's
          // width. A child component that renders nothing leaves the body empty, and an empty body
          // takes no row and no gap, as no children did.
          <div data-slot="confirm-dialog-body" id={bodyId} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 empty:hidden">
            {children}
          </div>
        ) : null}
        {error !== null ? (
          <Alert tone="danger" icon live="assertive" data-slot="confirm-dialog-error">
            <AlertTitle>{failedLabel ?? words.failed}</AlertTitle>
            <ConfirmRefusalBody refusal={refusal} error={error.thrown} retry={retry} close={close} message={message} />
          </Alert>
        ) : null}
        <DialogFooter>
          <Button ref={cancelRef} type="button" variant="outline" data-slot="confirm-dialog-cancel" aria-disabled={pending || undefined} onClick={() => requestOpen(false)}>
            {cancelLabel ?? words.cancel}
          </Button>
          <Button ref={confirmRef} type="button" variant={CONFIRM_VARIANT[tone] ?? "destructive"} data-slot="confirm-dialog-confirm" pending={pending} onClick={() => void confirm()}>
            {confirmLabel ?? title}
          </Button>
        </DialogFooter>
      </DialogContent>
    </AlertDialog.Root>
  )
}

// Nothing drawn: what a condition gives where there is nothing (false, true, null, undefined), a blank
// string and an empty list, picker.tsx's hasText rule. So `error instanceof X && <...>` keeps the
// message line for an error the page does not know (final review, Δ-278).
const drawsSomething = (node: React.ReactNode) =>
  node !== undefined && node !== null && typeof node !== "boolean" && !(typeof node === "string" && node.trim() === "") && !(Array.isArray(node) && node.length === 0)

/**
 * What the refusal's Alert says under its title: the page's refusal, drawn in its own render so the
 * retry it hands over is only called from a press, or the message line when it draws nothing.
 */
function ConfirmRefusalBody({ refusal, message, ...given }: ConfirmRefusal & { refusal: ConfirmDialogProps["refusal"]; message: string }) {
  const drawn = refusal ? refusal(given) : null
  if (drawsSomething(drawn)) return drawn
  return message ? <AlertDescription>{message}</AlertDescription> : null
}

export { ConfirmDialog }
