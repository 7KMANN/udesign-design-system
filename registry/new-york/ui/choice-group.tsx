"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { choiceColumnVars, choiceIntrinsic, choiceKeyTarget } from "@/components/ui/choice-group-core"

export interface Choice {
  /** What onValueChange receives. */
  value: string
  /** The button's words, its whole content and its accessible name. A swatch shows its colour and keeps the words for a screen reader. */
  label: string
  /** Cannot be chosen: disabled, dashed and struck through, and its name says so in words (unavailableLabel). Say why in the note. */
  disabled?: boolean
  /** A swatch's colour, as any CSS background: the product's own colour, or a pattern for a plaid. Product data, which ban 3 allows. */
  swatch?: string
  /**
   * Rows only: a short figure the row shows at its end, such as the option's price, semibold in the
   * numeric pair. Phrasing content: it is also read in the choice's name, after its label. false, true,
   * null, a blank string and an empty list are no detail; 0 is one. An element that renders nothing still
   * counts: pass undefined for none.
   */
  detail?: React.ReactNode
  /**
   * Rows only: a second line under the label, quiet, what the label leaves out (where the logo goes,
   * what the price includes). It describes the radio (aria-describedby) and is not part of its name.
   * The button and swatch variants ignore it. Δ-271 (proposed).
   */
  description?: React.ReactNode
}

export interface ChoiceGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  choices: Choice[]
  /** The chosen value, controlled. null: nothing chosen yet. */
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string) => void
  /**
   * button (default): labelled buttons in explicit columns, for sizes and options. swatch: round colour
   * swatches in a row that wraps. rows: one full-width row per choice, a radio mark, the label at the
   * start and its detail at the end, for options chosen by their detail, such as each one's price.
   * segmented (W3-25, D-93 proposed): two to five short views or modes side by side in a track, at
   * their content's width, as a list's scope or a layout; the chosen one is a knob with the selected
   * edge and a 600 label. It renders the static twin's classes (ud-choice-group in dist/tokens.css).
   */
  variant?: "button" | "swatch" | "rows" | "segmented"
  /** The line under the group, tied to it by aria-describedby: what the buttons do not carry, such as a surcharge or what cannot be had. */
  note?: React.ReactNode
  /** Words a choice that cannot be had adds to its name. English by default: pass the interface's language (fr-CA first). */
  unavailableLabel?: string
  /** Disables every choice, for example while the choice saves. The chosen choice stays chosen. */
  disabled?: boolean
  /** Submits the chosen value with a form, as a native radio group does: nothing is posted while nothing is chosen or the group is disabled, never an empty value. */
  name?: string
}

// The columns, the width the group asks for and the keys it handles live in choice-group-core.ts,
// shared with the static script (dist/ud-static.js, W2-28), so the React group and ud-choice-group
// cannot drift. Re-exported here: the API is the one it always had.
export { CHOICE_RANGES, choiceColumns } from "@/components/ui/choice-group-core"
export type { ChoiceRange } from "@/components/ui/choice-group-core"

// A labelled choice: one label, centred, a control's height. Chosen changes the boundary and the
// surface, never the colour alone, and keeps them while the group is disabled. A choice that
// cannot be had is dashed, on the disabled surface, its label still readable.
const buttonClass =
  "flex h-[var(--control-height)] min-h-[var(--touch-target-min)] min-w-0 items-center justify-center rounded-[var(--radius)] border border-[var(--border-strong)] bg-[var(--card)] px-1 text-center text-[length:var(--text-sm,0.875rem)] font-semibold leading-tight text-[var(--card-foreground)] hover:bg-[var(--interactive-hover)] enabled:active:bg-[var(--interactive-pressed)] aria-checked:border-[var(--interactive-selected-border)] aria-checked:bg-[var(--interactive-selected)] aria-checked:text-[var(--interactive-selected-foreground)] aria-checked:ring-1 aria-checked:ring-inset aria-checked:ring-[var(--interactive-selected-border)] [&[aria-checked=true]:enabled:active]:bg-[var(--interactive-pressed)] disabled:aria-[checked=false]:bg-[var(--interactive-disabled)] disabled:aria-[checked=false]:text-[var(--interactive-disabled-foreground)] data-[unavailable=true]:border-dashed"

// A swatch: the colour in a touch target, its name for a screen reader. Chosen draws a ring.
const swatchClass =
  "inline-flex size-[var(--touch-target-min)] shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--card)] hover:bg-[var(--interactive-hover)] enabled:active:bg-[var(--interactive-pressed)] aria-checked:border-[var(--interactive-selected-border)] aria-checked:ring-2 aria-checked:ring-[var(--interactive-selected-border)] disabled:aria-[checked=false]:bg-[var(--interactive-disabled)] data-[unavailable=true]:border-dashed"

// A row (D-59), as Boutique's option rows looked: the text of where it sits (the body's, on a page),
// a ring mark, the label at the start, wrapping inside the row, and the detail at the end. Chosen and unavailable read as a
// button's do. A row presses with the subtle scale, as a wide surface does (--motion-press-scale-subtle).
// The row wraps: a detail that does not fit beside the label's least room (8ch) moves under it.
const rowPress =
  "cursor-pointer transition-[transform,scale,background-color,border-color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] active:scale-[var(--motion-press-scale-subtle)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)] focus-visible:outline-[color:var(--interactive-focus)] disabled:cursor-not-allowed disabled:active:scale-100"
const rowClass =
  "group relative flex min-h-[var(--touch-target-min)] w-full min-w-0 flex-wrap items-center gap-x-3 gap-y-1 rounded-[var(--radius)] border border-[var(--border-strong)] bg-[var(--card)] px-3 py-2 text-start [font-size:inherit] [line-height:inherit] text-[var(--card-foreground)] hover:bg-[var(--interactive-hover)] enabled:active:bg-[var(--interactive-pressed)] aria-checked:border-[var(--interactive-selected-border)] aria-checked:bg-[var(--interactive-selected)] aria-checked:text-[var(--interactive-selected-foreground)] aria-checked:ring-1 aria-checked:ring-inset aria-checked:ring-[var(--interactive-selected-border)] [&[aria-checked=true]:enabled:active]:bg-[var(--interactive-pressed)] disabled:aria-[checked=false]:bg-[var(--interactive-disabled)] disabled:aria-[checked=false]:text-[var(--interactive-disabled-foreground)] data-[unavailable=true]:border-dashed"

// No detail: nothing at all, what a condition gives where there is none (false, true, null, ""), a blank
// string and an empty list. An element that renders nothing cannot be told apart from one that does.
const hasDetail = (detail: React.ReactNode) =>
  detail !== undefined &&
  detail !== null &&
  typeof detail !== "boolean" &&
  !(typeof detail === "string" && detail.trim() === "") &&
  !(Array.isArray(detail) && detail.length === 0)

const ChoiceGroup = React.forwardRef<HTMLDivElement, ChoiceGroupProps>(
  (
    {
      "aria-describedby": describedBy,
      "aria-errormessage": errorMessage,
      "aria-invalid": invalid,
      "aria-label": label,
      "aria-labelledby": labelledBy,
      "aria-required": required,
      choices,
      className,
      defaultValue = null,
      disabled = false,
      name,
      note,
      onValueChange,
      style,
      unavailableLabel = "unavailable",
      value: valueProp,
      variant = "button",
      ...props
    },
    ref,
  ) => {
    const [own, setOwn] = React.useState<string | null>(defaultValue)
    const value = valueProp === undefined ? own : valueProp
    const noteId = React.useId()
    const buttons = React.useRef(new Map<string, HTMLButtonElement>())

    // The group's disabled holds the choice where it is, as while it saves; only a choice that
    // cannot be had is never chosen. The keys move among what can be chosen now.
    const available = choices.filter((c) => !c.disabled)
    const chosen = value !== null && available.some((c) => c.value === value) ? value : null
    const open = disabled ? [] : available
    // One Tab stop: the chosen choice, or the first that can be chosen.
    const stop = chosen ?? open[0]?.value

    const choose = (next: string) => {
      if (valueProp === undefined) setOwn(next)
      onValueChange?.(next)
    }

    const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      const at = open.findIndex((c) => buttons.current.get(c.value) === event.target)
      const target = choiceKeyTarget(event, at, open.length)
      if (target === null) return
      // Handled and stopped here: a listener on the page, such as a gallery's, never sees the key.
      event.preventDefault()
      event.stopPropagation()
      const next = open[target]
      buttons.current.get(next.value)?.focus()
      if (next.value !== chosen) choose(next.value)
    }

    // Where the parent's width comes from its content, the group asks for three touch targets, or
    // one row of its choices where that is narrower (choiceIntrinsic). Columns: the button variant only.
    const intrinsic = choiceIntrinsic(choices.length, variant)
    // Segmented draws with the static twin's classes, so the React track and ud-choice-group cannot drift.
    const segmented = variant === "segmented"
    const columns = variant === "button" ? (Object.fromEntries(choiceColumnVars(choices.length)) as React.CSSProperties) : undefined

    return (
      <div
        ref={ref}
        data-slot="choice-group"
        data-variant={variant}
        className={cn(segmented ? "ud-choice-group" : "grid w-full min-w-0 gap-2", className)}
        style={{ "--choice-intrinsic": `${intrinsic}rem`, ...style } as React.CSSProperties}
        {...props}
      >
        <div
          role="radiogroup"
          data-slot="choice-group-items"
          data-variant={variant}
          aria-label={label}
          aria-labelledby={labelledBy}
          aria-describedby={[describedBy, note ? noteId : null].filter(Boolean).join(" ") || undefined}
          // Required, invalid and its error belong to the radiogroup a screen reader enters, never its wrapper (Δ-254).
          aria-required={required}
          aria-invalid={invalid}
          aria-errormessage={errorMessage}
          aria-disabled={disabled || undefined}
          onKeyDown={onKeyDown}
          className={segmented ? "ud-choice-group-items" : variant === "swatch" ? "flex flex-wrap gap-2" : "grid gap-2"}
          style={columns}
        >
          {choices.map((choice, index) => {
            const unavailable = Boolean(choice.disabled)
            const detailed = variant === "rows" && hasDetail(choice.detail)
            const descriptionId = variant === "rows" && hasDetail(choice.description) ? `${noteId}-description-${index}` : undefined
            return (
              <button
                key={choice.value}
                ref={(el) => {
                  if (el) buttons.current.set(choice.value, el)
                  else buttons.current.delete(choice.value)
                }}
                type="button"
                role="radio"
                data-slot="choice-group-item"
                aria-checked={choice.value === chosen}
                aria-describedby={descriptionId}
                data-unavailable={unavailable || undefined}
                disabled={unavailable || disabled}
                tabIndex={choice.value === stop ? 0 : -1}
                onClick={() => choose(choice.value)}
                // Every choice: the hand, a press that eases under Tailwind 3 and 4, and a ring for the keyboard;
                // a disabled choice shows not-allowed and does not press.
                className={
                  segmented
                    ? "ud-choice"
                    : variant === "rows"
                    ? cn(rowPress, rowClass)
                    : cn(
                        "relative cursor-pointer transition-[transform,scale,background-color,border-color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] active:scale-[var(--motion-press-scale)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)] focus-visible:outline-[color:var(--interactive-focus)] disabled:cursor-not-allowed disabled:active:scale-100",
                        variant === "swatch" ? swatchClass : buttonClass,
                      )
                }
              >
                {variant === "rows" ? (
                  <>
                    <span aria-hidden="true" data-slot="choice-group-mark" className="size-4 shrink-0 rounded-full border-2 border-[var(--border-strong)] group-aria-checked:border-[5px] group-aria-checked:border-[var(--interactive-selected-border)]" />
                    <span aria-hidden="true" data-slot="choice-label" className={cn("min-w-[min(8ch,100%)] flex-1 [overflow-wrap:anywhere]", unavailable && "line-through")}>
                      {choice.label}
                    </span>
                    {detailed ? (
                      <span aria-hidden="true" data-slot="choice-detail" className="ms-auto min-w-0 text-end font-semibold [font-family:var(--font-numeric)] [font-variant-numeric:var(--font-numeric-variant)] [overflow-wrap:anywhere]">
                        {choice.detail}
                      </span>
                    ) : null}
                    {/* A line of its own under the label, lined up with it past the mark (1rem and the 0.75rem gap). A row that cannot be had keeps its disabled colour. */}
                    {descriptionId ? (
                      <span aria-hidden="true" id={descriptionId} data-slot="choice-description" className="min-w-0 basis-full ps-7 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)] [overflow-wrap:anywhere] group-disabled:text-inherit">
                        {choice.description}
                      </span>
                    ) : null}
                    {/* Its whole name in one box, label, detail and the words: as several boxes, Chromium puts a space before each comma. */}
                    <span className="sr-only">
                      {choice.label}
                      {detailed ? <>, {choice.detail}</> : null}
                      {unavailable ? `, ${unavailableLabel}` : null}
                    </span>
                  </>
                ) : variant === "swatch" ? (
                  <>
                    {/* design-ok: the product colour's own swatch, from the consumer's data. */}
                    <span aria-hidden="true" className="size-7 rounded-full border border-[var(--border-strong)] [background:var(--choice-swatch)]" style={{ "--choice-swatch": choice.swatch } as React.CSSProperties} />
                    {unavailable ? <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-0.5 w-9 -translate-x-1/2 -translate-y-1/2 -rotate-45 rounded-full bg-[var(--interactive-disabled-foreground)]" /> : null}
                    <span className="sr-only">{unavailable ? `${choice.label}, ${unavailableLabel}` : choice.label}</span>
                  </>
                ) : segmented ? (
                  <>
                    {/* data-text: a hidden 600 copy reserves the chosen label's width, so the knob never shifts its neighbours. */}
                    <span aria-hidden={unavailable || undefined} data-text={choice.label} className={cn("ud-choice-label", unavailable && "line-through")}>
                      {choice.label}
                    </span>
                    {unavailable ? <span className="sr-only">{`${choice.label}, ${unavailableLabel}`}</span> : null}
                  </>
                ) : (
                  <>
                    <span aria-hidden={unavailable || undefined} className={cn("min-w-0 [overflow-wrap:anywhere]", unavailable && "line-through")}>
                      {choice.label}
                    </span>
                    {/* Its whole name in one box: as two boxes of the button, Chromium read "S , unavailable". */}
                    {unavailable ? <span className="sr-only">{`${choice.label}, ${unavailableLabel}`}</span> : null}
                  </>
                )}
              </button>
            )
          })}
        </div>
        {note ? (
          <p id={noteId} data-slot="choice-group-note" className={segmented ? "ud-choice-group-note" : "text-[length:var(--text-sm,0.875rem)] leading-relaxed text-[var(--muted-foreground)]"}>
            {note}
          </p>
        ) : null}
        {/* As a native radio group: nothing is posted while nothing is chosen or the group is disabled. */}
        {name && chosen !== null ? <input type="hidden" name={name} value={chosen} disabled={disabled} /> : null}
      </div>
    )
  },
)
ChoiceGroup.displayName = "ChoiceGroup"

export { ChoiceGroup }
