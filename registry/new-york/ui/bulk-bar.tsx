"use client"

import * as React from "react"
import { Ellipsis, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuSub, MenuSubContent, MenuSubTrigger, MenuTrigger } from "@/components/ui/menu"
import { Picker, type PickerOption } from "@/components/ui/picker"
import type { UseSelectionResult } from "@/components/ui/use-selection"

// BulkBar (wave 3, roadmap spec 7, D-87 proposed): the actions for the ticked rows of a list or a
// table, shown only while rows are ticked. Kaleb, Q3: "Apply now, 8s Annuler toast (Recommended)":
// an action applies at once with toast.undo and clears the ticks; a delete, an invoice or money goes
// through ConfirmDialog first and never on the undo stack (D-77). Rules:
// - placement="float" (lists): bottom centre of the list's pane, 16 above its foot and the safe area,
//   as wide as its content up to the pane less 32; 44 high (48 on touch); --popover, --shadow-3,
//   --radius-lg, --z-sticky; it slides in on fast, not under reduced motion. Below 768px it is fixed
//   to the screen's foot and sets its own --bulk-bar-inset on <html>, so the toasts sit above it
//   (Δ-249): --toaster-inset-bottom is the page's, for its own bottom bar, and the bar never writes
//   it; the Toaster sits above the higher of the two. While it shows it sets --bulk-bar-room on the
//   list (listId): the rows' scroll margin, and under 768px the list's padding, so no row the keys
//   reach stays under it. Render it last in the scrolling pane, after the list. From 768px it keeps its
//   own 16 below itself (v5.2.0 P-14): at the end of the pane it rests where it sticks, so the last
//   row scrolls clear of it with a 16 gap.
// - placement="bar" (tables): inline, inside the table's view bar, which keeps one height (Δ-101).
// - The count, "Select all 312" when every loaded row is ticked and the query finds more, up to 3
//   ghost actions from 768px (1 below), "•••" with the rest, destructive ones last after a separator,
//   and a ghost close ("Clear selection", as Escape). Never the accent.
// - An action with options is a Picker in the bar and a submenu in "•••": one definition, two places.
// - role="group" named "Actions for 3 selected"; it never takes the focus when it shows. When an
//   action ends the selection with the focus in the bar, the focus goes back to the list's Tab stop.
//
//   <BulkBar selection={selection} listId="queue" actions={[
//     { id: "move", label: "Déplacer vers", icon: <ArrowRightLeft />, options: STATUSES, onPick: move },
//     { id: "archive", label: "Archiver", icon: <Archive />, onSelect: archive },
//     { id: "delete", label: "Supprimer", icon: <Trash2 />, onSelect: askDelete, destructive: true },
//   ]} />

export interface BulkAction {
  id: string
  /** Its words, which name the action in the bar, the menu and a Picker: "Déplacer vers". */
  label: string
  icon?: React.ReactNode
  /** A plain action. */
  onSelect?: () => void
  /** A choice: a Picker in the bar, a submenu in "•••". */
  options?: readonly PickerOption[]
  onPick?: (value: string) => void
  /** The value every ticked row shares, if one; and the values only some have (the indeterminate mark). */
  value?: string | null
  mixed?: readonly string[]
  /** Deletes, or cannot come back: in "•••", last, after a separator, in the danger ink. */
  destructive?: boolean
  disabled?: boolean
}

export interface BulkBarWords {
  /** The count: "3 sélectionnées". */
  count: (count: number) => string
  /** The group's name: "Actions pour 3 sélectionnées". */
  group: (count: number) => string
  /** "Sélectionner les 312". */
  selectAll: (total: number) => string
  /** The close: "Effacer la sélection". */
  clear: string
  /** "•••": "Plus d'actions". */
  more: string
}

export const BULK_BAR_WORDS: Record<"fr" | "en", BulkBarWords> = {
  fr: {
    count: (count) => (count === 1 ? "1 sélectionnée" : `${count} sélectionnées`),
    group: (count) => `Actions pour ${count === 1 ? "1 sélectionnée" : `${count} sélectionnées`}`,
    selectAll: (total) => `Sélectionner les ${total}`,
    clear: "Effacer la sélection",
    more: "Plus d’actions",
  },
  en: {
    count: (count) => `${count} selected`,
    group: (count) => `Actions for ${count} selected`,
    selectAll: (total) => `Select all ${total}`,
    clear: "Clear selection",
    more: "More actions",
  },
}

export interface BulkBarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "role"> {
  selection: UseSelectionResult
  actions: readonly BulkAction[]
  placement?: "float" | "bar"
  /** The id of the list (ListRows) whose Tab stop takes the focus back when an action ends the selection. */
  listId?: string
  /** Opens one action's Picker, or the "•••" menu for one inside it (the S and A keys). */
  openAction?: string | null
  onOpenActionChange?: (id: string | null) => void
  /** How many actions show in the bar: 3 from 768px, 1 below by default. */
  visible?: { desk: number; phone: number }
  words?: Partial<BulkBarWords>
  lang?: "fr" | "en"
}

const PHONE = "(max-width: 767.98px)"

/** The words' language: the list's nearest lang, else <html lang>; English when it starts with "en". */
function languageOf(element: Element | null): "fr" | "en" {
  const lang = element?.closest("[lang]")?.getAttribute("lang") ?? document.documentElement.lang
  return /^en/i.test(lang ?? "") ? "en" : "fr"
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

function usePhone(): boolean {
  const [phone, setPhone] = React.useState(() => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(PHONE).matches)
  React.useEffect(() => {
    if (typeof window.matchMedia !== "function") return
    const media = window.matchMedia(PHONE)
    const update = () => setPhone(media.matches)
    update()
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [])
  return phone
}

const BulkBar = React.forwardRef<HTMLDivElement, BulkBarProps>(
  ({ selection, actions, placement = "float", listId, openAction, onOpenActionChange, visible = { desk: 3, phone: 1 }, words: wordProps, lang, className, ...props }, ref) => {
    const node = React.useRef<HTMLDivElement | null>(null)
    const setNode = React.useCallback(
      (element: HTMLDivElement | null) => {
        node.current = element
        if (typeof ref === "function") ref(element)
        else if (ref) ref.current = element
      },
      [ref],
    )
    const [language, setLanguage] = React.useState<"fr" | "en">(lang ?? "fr")
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the list's language is read from the page once it is drawn: the list is another element, found by its id
    React.useEffect(() => setLanguage(lang ?? languageOf(listId ? document.getElementById(listId) : null)), [lang, listId])
    const words = { ...BULK_BAR_WORDS[language], ...wordProps }
    const phone = usePhone()
    const count = selection.count
    const shown = count > 0

    // The focus was in the bar (or one of its popups, which React events reach through the portal).
    const focusInside = React.useRef(false)
    const wasShown = React.useRef(shown)
    React.useEffect(() => {
      const before = wasShown.current
      wasShown.current = shown
      if (!before || shown) return
      const active = document.activeElement
      if (!focusInside.current && active && active !== document.body && active.isConnected) return
      focusInside.current = false
      const list = listId ? document.getElementById(listId) : null
      const stop = (list ?? document).querySelector<HTMLElement>('[data-slot=list-rows] [tabindex="0"]')
      window.requestAnimationFrame(() => stop?.focus())
    }, [shown, listId])

    // Below 768px the floating bar holds the screen's foot: the toasts sit above it, by the bar's own
    // --bulk-bar-inset (Δ-249). --toaster-inset-bottom belongs to the page (a standing bottom bar), so
    // the bar neither writes nor removes it; the Toaster takes the higher of the two.
    React.useEffect(() => {
      if (!shown || placement !== "float" || !phone || !node.current) return
      const element = node.current
      const style = document.documentElement.style
      const update = () => style.setProperty("--bulk-bar-inset", `${element.offsetHeight + 16}px`)
      update()
      const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update)
      observer?.observe(element)
      return () => {
        observer?.disconnect()
        style.removeProperty("--bulk-bar-inset")
      }
    }, [shown, placement, phone])

    // The room the floating bar takes over the list's foot: its height, the 16 above and below it and
    // the safe area, as --bulk-bar-room on the list (listId), as --bulk-bar-inset is set above.
    // The list's rows keep it as their scroll margin, so J and K never bring a row under the bar; under
    // 768px, where the bar is fixed and out of the flow, the list keeps it as its padding too.
    React.useEffect(() => {
      const list = listId ? document.getElementById(listId) : null
      if (!shown || placement !== "float" || !list || !node.current) return
      const element = node.current
      const update = () =>
        list.style.setProperty("--bulk-bar-room", `calc(${element.offsetHeight}px + 2 * var(--space-4, 1rem) + var(--safe-area-bottom, 0px))`)
      update()
      const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update)
      observer?.observe(element)
      return () => {
        observer?.disconnect()
        list.style.removeProperty("--bulk-bar-room")
      }
    }, [shown, placement, listId])

    // Fewer actions in the bar when they do not fit its pane: the rest go to "•••", one at a time, and
    // "Select all" last of all (Δ-159). Measured after each render. The cut belongs to a key, so a new
    // pane width, a new number of digits in the count, the "Select all" button or new actions measure
    // again from the full number (a reset in an effect would cancel the cut in the same batch).
    const base = phone ? visible.phone : visible.desk
    const offerAll = selection.canSelectAll && selection.total !== undefined
    const [paneWidth, setPaneWidth] = React.useState(0)
    // A web font that arrives after the first measure changes every width: measure again then.
    const [fonts, setFonts] = React.useState(0)
    const key = [base, offerAll, String(count).length, actions.length, paneWidth, fonts].join("|")
    const [fit, setFit] = React.useState({ key, cut: 0 })
    const cut = fit.key === key ? fit.cut : 0
    const room = Math.max(0, base - cut)
    const allInMenu = offerAll && cut > base
    useIsomorphicLayoutEffect(() => {
      const element = node.current
      if (!shown || !element || cut > base || (cut === base && !offerAll)) return
      if (element.scrollWidth > element.clientWidth + 1) setFit({ key, cut: cut + 1 })
    })
    React.useEffect(() => {
      const parent = node.current?.parentElement
      if (!shown || !parent || typeof ResizeObserver === "undefined") return
      const observer = new ResizeObserver(() => setPaneWidth(parent.clientWidth))
      observer.observe(parent)
      return () => observer.disconnect()
    }, [shown])
    React.useEffect(() => {
      const set = typeof document === "undefined" ? undefined : document.fonts
      if (!shown || !set) return
      let live = true
      const again = () => {
        if (live) setFonts((n) => n + 1)
      }
      void set.ready.then(again)
      set.addEventListener?.("loadingdone", again)
      return () => {
        live = false
        set.removeEventListener?.("loadingdone", again)
      }
    }, [shown])

    if (!shown) return null

    const plain = actions.filter((action) => !action.destructive)
    const destructive = actions.filter((action) => action.destructive)
    const inBar = plain.slice(0, room)
    const inMenu = plain.slice(room)
    // The menu's id for openAction: its first action's, or "select-all" when that is all it holds.
    const menuId = (inMenu[0] ?? destructive[0])?.id ?? "select-all"
    const menuOpen = openAction != null && (openAction === menuId || [...inMenu, ...destructive].some((action) => action.id === openAction))
    const selectAll = () => selection.selectAll()

    const menuItem = (action: BulkAction) =>
      action.options ? (
        <MenuSub key={action.id}>
          <MenuSubTrigger icon={action.icon} disabled={action.disabled}>
            {action.label}
          </MenuSubTrigger>
          <MenuSubContent aria-label={action.label}>
            {action.options.map((option) => (
              <MenuItem key={option.value} icon={option.icon} disabled={option.disabled || option.value === action.value} onClick={() => action.onPick?.(option.value)}>
                {option.label}
              </MenuItem>
            ))}
          </MenuSubContent>
        </MenuSub>
      ) : (
        <MenuItem key={action.id} icon={action.icon} variant={action.destructive ? "destructive" : undefined} disabled={action.disabled} onClick={() => action.onSelect?.()}>
          {action.label}
        </MenuItem>
      )

    return (
      <div
        ref={setNode}
        role="group"
        aria-label={words.group(count)}
        data-slot="bulk-bar"
        data-placement={placement}
        onFocusCapture={() => {
          focusInside.current = true
        }}
        onBlurCapture={(event) => {
          const next = event.relatedTarget as Node | null
          if (next && !event.currentTarget.contains(next)) focusInside.current = false
        }}
        className={cn(
          "flex min-w-0 items-center gap-1 text-[var(--popover-foreground,var(--foreground))]",
          placement === "float"
            ? "sticky bottom-[calc(var(--space-4)+var(--safe-area-bottom,0px))] z-[var(--z-sticky,10)] mx-auto mt-[var(--space-4)] md:mb-[calc(var(--space-4)+var(--safe-area-bottom,0px))] h-11 w-fit max-w-[calc(100%-2rem)] rounded-[var(--radius-lg)] border border-[var(--overlay-border,transparent)] bg-[var(--popover)] px-2 [box-shadow:var(--shadow-3)] [--interactive-hover:var(--panel-hover)] [--interactive-pressed:var(--panel-pressed)] transition-[opacity,translate] duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-standard)] starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none max-md:fixed max-md:inset-x-[var(--space-4)] max-md:mx-0 max-md:w-auto max-md:max-w-none pointer-coarse:h-12"
            : "h-full",
          className,
        )}
        {...props}
      >
        <span className="whitespace-nowrap px-2 font-medium [font-variant-numeric:tabular-nums]" data-slot="bulk-bar-count">
          {words.count(count)}
        </span>
        {offerAll && !allInMenu && selection.total !== undefined ? (
          <Button variant="ghost" size="compact" className="shrink-0" onClick={selectAll} data-slot="bulk-bar-select-all">
            {words.selectAll(selection.total)}
          </Button>
        ) : null}
        {inBar.map((action) =>
          action.options ? (
            <Picker
              key={action.id}
              label={action.label}
              trigger="ghost"
              items={action.options}
              value={action.value ?? null}
              mixed={action.mixed}
              disabled={action.disabled}
              open={openAction === action.id ? true : openAction !== undefined ? false : undefined}
              onOpenChange={(open) => onOpenActionChange?.(open ? action.id : null)}
              onValueChange={(next) => (next ? action.onPick?.(next) : undefined)}
              renderValue={() => (
                <span className="inline-flex items-center gap-1.5 font-medium">
                  {action.icon ? <span aria-hidden="true" className="flex size-4 items-center justify-center [&_svg]:size-4">{action.icon}</span> : null}
                  {action.label}
                </span>
              )}
              className="mx-0 h-[var(--control-height)] w-auto shrink-0 px-2"
              data-testid={`bulk-${action.id}`}
            />
          ) : (
            <Button key={action.id} variant="ghost" size="compact" className="shrink-0" disabled={action.disabled} onClick={() => action.onSelect?.()} data-testid={`bulk-${action.id}`}>
              {/* 16px, as in the Pickers beside it: Button leaves an icon at its own size (lucide's 24). */}
              {action.icon ? <span aria-hidden="true" className="flex size-4 items-center justify-center [&_svg]:size-4">{action.icon}</span> : null}
              {action.label}
            </Button>
          ),
        )}
        {inMenu.length || destructive.length || allInMenu ? (
          <Menu open={openAction !== undefined ? menuOpen : undefined} onOpenChange={(open) => onOpenActionChange?.(open ? menuId : null)}>
            <MenuTrigger render={<Button variant="ghost" size="icon" aria-label={words.more} data-testid="bulk-more" />}>
              <Ellipsis className="size-4" aria-hidden="true" />
            </MenuTrigger>
            <MenuContent aria-label={words.more}>
              {allInMenu && selection.total !== undefined ? <MenuItem onClick={selectAll}>{words.selectAll(selection.total)}</MenuItem> : null}
              {allInMenu && (inMenu.length || destructive.length) ? <MenuSeparator /> : null}
              {inMenu.map(menuItem)}
              {inMenu.length && destructive.length ? <MenuSeparator /> : null}
              {destructive.map(menuItem)}
            </MenuContent>
          </Menu>
        ) : null}
        <Button variant="ghost" size="icon" aria-label={words.clear} onClick={() => selection.clear()} data-slot="bulk-bar-clear" className="shrink-0">
          <X className="size-4" aria-hidden="true" />
        </Button>
      </div>
    )
  },
)
BulkBar.displayName = "BulkBar"

export { BulkBar }
