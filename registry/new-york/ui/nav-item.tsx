"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { ChevronDown, PanelLeftClose, PanelLeftOpen } from "lucide-react"

import { Counter, type CounterProps } from "@/components/ui/counter"
import { IconButton } from "@/components/ui/icon-button"
import { Skeleton } from "@/components/ui/skeleton"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useShortcut } from "@/components/ui/use-shortcut"
import { cn } from "@/lib/utils"

// ---------------------------------------------------------------------------
// The sidebar rail (wave 4, W4-28, roadmap spec 8, D-103 proposed; W1-12 moved from wave 1).
//
// AppShell's sidebar prop says how the sidebar shows from 768px: "full" (the default, --sidebar-width),
// "rail" (--sidebar-rail-width, the icons alone) or "auto" (full, folding to the rail at 880px or
// less, as Linear does). AppShell writes it as data-sidebar; dist/tokens.css draws the rail for the
// React parts and for ud-app-shell[data-sidebar] alike (one rule set, css/components.css): the
// column, the labels and counters hidden from sight but kept in each item's name, the group headings
// hidden and the groups open. Under 768px nothing changes: the nav opens in its Sheet (D-36).
//
//   const sidebar = useSidebarMode()                    // the person's choice, kept as ud-sidebar
//   <AppShell sidebar={sidebar.mode}>
//     <AppShellSidebar id="nav">...</AppShellSidebar>
//     <AppShellToolbar>
//       <SidebarToggle folded={sidebar.folded} onToggle={sidebar.toggle} controls="nav" />
//
// In the rail each NavItem shows its label and count in a Tooltip on its right, on hover and on a
// keyboard focus; the product shows the logo's mark (<Lockup variant="mark">) while folded. No
// motion on the fold.

export type SidebarMode = "full" | "rail" | "auto"

export const SIDEBAR_STORAGE_KEY = "ud-sidebar"
/** From here the sidebar shows; under it the nav opens in a Sheet. */
const DESK_QUERY = "(min-width: 768px)"
/** sidebar="auto" folds to the rail at this width or less. */
const AUTO_QUERY = "(max-width: 880px)"

const isMode = (value: unknown): value is SidebarMode => value === "full" || value === "rail" || value === "auto"

/** Whether a media query matches; with no matchMedia (a test, a server), a desk wider than 880px. */
const mediaMatches = (query: string) =>
  typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia(query).matches : query === DESK_QUERY

/** Whether the sidebar shows as the rail now: "rail" from 768px, "auto" from 768 to 880px. */
export function sidebarFolded(mode: SidebarMode, matches: (query: string) => boolean = mediaMatches): boolean {
  if (mode === "full") return false
  if (!matches(DESK_QUERY)) return false
  return mode === "rail" || matches(AUTO_QUERY)
}

/** Whether an element sits in an AppShell sidebar (React or static) that shows as the rail now. */
export function inFoldedRail(element: Element | null): boolean {
  const sidebar = element?.closest("[data-slot=app-shell-sidebar], .ud-app-shell-sidebar")
  const mode = sidebar?.closest("[data-sidebar]")?.getAttribute("data-sidebar")
  return isMode(mode) ? sidebarFolded(mode) : false
}

const subscribeMedia = (onChange: () => void) => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {}
  const lists = [window.matchMedia(DESK_QUERY), window.matchMedia(AUTO_QUERY)]
  lists.forEach((list) => list.addEventListener?.("change", onChange))
  return () => lists.forEach((list) => list.removeEventListener?.("change", onChange))
}

/** Follows whether the element's sidebar shows as the rail: the shell's data-sidebar and the width. */
function useInFoldedRail(ref: React.RefObject<Element | null>): boolean {
  const [folded, setFolded] = React.useState(false)
  React.useEffect(() => {
    const element = ref.current
    const shell = element?.closest("[data-slot=app-shell-sidebar], .ud-app-shell-sidebar")?.closest("[data-sidebar]")
    if (!element || !shell) return
    const update = () => setFolded(inFoldedRail(element))
    update()
    const observer = typeof MutationObserver === "undefined" ? null : new MutationObserver(update)
    observer?.observe(shell, { attributes: true, attributeFilter: ["data-sidebar"] })
    const unsubscribe = subscribeMedia(update)
    return () => {
      observer?.disconnect()
      unsubscribe()
    }
  }, [ref])
  return folded
}

function readStoredMode(storageKey: string | null): SidebarMode | null {
  if (!storageKey || typeof window === "undefined") return null
  try {
    const value = window.localStorage.getItem(storageKey)
    return isMode(value) ? value : null
  } catch {
    return null
  }
}

export interface UseSidebarModeOptions {
  /** The localStorage key. null stores nothing. Defaults to "ud-sidebar". */
  storageKey?: string | null
  /** The product's own mode while the person has not chosen. Defaults to "full". */
  defaultMode?: SidebarMode
  /** The mode saved for this person on the server, if any. It wins over the local copy. */
  initial?: SidebarMode
  /** Called with the new mode each time the person changes it. */
  onChange?: (mode: SidebarMode) => void
}

export interface UseSidebarModeResult {
  mode: SidebarMode
  /** The sidebar shows as the rail now: "rail" from 768px, "auto" from 768 to 880px. */
  folded: boolean
  setMode: (mode: SidebarMode) => void
  /** The rail when the sidebar shows full, full when it shows the rail: the toggle and Ctrl or Cmd+\. */
  toggle: () => void
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

/**
 * The person's sidebar mode (D-103), kept per person in localStorage (ud-sidebar), or on the
 * server through initial and onChange. The stored value is read before the first paint, after the
 * server's render, so a server page and the browser agree on the first render. A toggle sets "full"
 * or "rail", so a person's choice leaves "auto".
 */
export function useSidebarMode({ storageKey = SIDEBAR_STORAGE_KEY, defaultMode = "full", initial, onChange }: UseSidebarModeOptions = {}): UseSidebarModeResult {
  const [mode, setModeState] = React.useState<SidebarMode>(isMode(initial) ? initial : isMode(defaultMode) ? defaultMode : "full")
  const onChangeRef = React.useRef(onChange)
  // The newest callback, set as the render commits (before any layout effect or event can run).
  React.useInsertionEffect(() => {
    onChangeRef.current = onChange
  })

  useIsomorphicLayoutEffect(() => {
    if (isMode(initial)) return
    const stored = readStoredMode(storageKey)
    if (stored) setModeState(stored)
  }, [storageKey])

  // Another tab changed it: follow.
  React.useEffect(() => {
    if (!storageKey || typeof window === "undefined") return
    const onStorage = (event: StorageEvent) => {
      if (event.key !== storageKey) return
      const stored = readStoredMode(storageKey)
      if (stored) setModeState(stored)
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [storageKey])

  const folded = React.useSyncExternalStore(
    subscribeMedia,
    () => sidebarFolded(mode),
    () => mode === "rail",
  )

  const current = React.useRef(mode)
  // The committed mode, set as the render commits; setMode also sets it at once.
  React.useInsertionEffect(() => {
    current.current = mode
  })
  const setMode = React.useCallback(
    (next: SidebarMode) => {
      if (!isMode(next) || next === current.current) return
      current.current = next
      setModeState(next)
      if (storageKey && typeof window !== "undefined") {
        try {
          window.localStorage.setItem(storageKey, next)
        } catch {
          // Storage full or blocked: the choice still applies to this page.
        }
      }
      onChangeRef.current?.(next)
    },
    [storageKey],
  )
  const toggle = React.useCallback(() => setMode(sidebarFolded(current.current) ? "full" : "rail"), [setMode])

  return { mode, folded, setMode, toggle }
}

export interface SidebarWords {
  /** The toggle's name while the sidebar shows full. */
  collapse: string
  /** The toggle's name while it shows the rail. */
  expand: string
}

export const SIDEBAR_WORDS: Record<"fr" | "en", SidebarWords> = {
  fr: { collapse: "Réduire le menu", expand: "Agrandir le menu" },
  en: { collapse: "Collapse the menu", expand: "Expand the menu" },
}

/** The words' language: the nearest lang, else <html lang>; English when it starts with "en". */
function languageOf(element: Element | null): "fr" | "en" {
  const lang = element?.closest("[lang]")?.getAttribute("lang") ?? (typeof document === "undefined" ? "" : document.documentElement.lang)
  return /^en/i.test(lang ?? "") ? "en" : "fr"
}

export interface SidebarToggleProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "onClick" | "aria-expanded" | "aria-controls"> {
  /** The sidebar shows as the rail now: useSidebarMode's folded. */
  folded: boolean
  /** useSidebarMode's toggle. */
  onToggle: () => void
  /** The sidebar's id: the toggle controls it (aria-controls). */
  controls: string
  /** The keys that toggle it, as useShortcut writes them; false binds none. Ctrl or Cmd+\ by default. */
  shortcut?: string | false
  lang?: "fr" | "en"
  words?: Partial<SidebarWords>
}

/**
 * The sidebar's toggle (D-103): a ghost IconButton, "Réduire le menu" while it shows full, "Agrandir
 * le menu" while it shows the rail, aria-expanded and aria-controls on the sidebar, its Tooltip
 * naming the keys. It binds Ctrl or Cmd+\ through useShortcut, so the keys stand down in a field, a
 * dialog or a menu. From 768px only: put max-md:hidden on it, where the phone's menu button sits.
 */
const SidebarToggle = React.forwardRef<HTMLButtonElement, SidebarToggleProps>(
  ({ className, controls, folded, lang, onToggle, shortcut = "mod+\\", words: wordProps, ...props }, ref) => {
    const [own, setRefs] = useComposedRef<HTMLButtonElement>(ref)
    const [language, setLanguage] = React.useState<"fr" | "en">(lang ?? "fr")
    useIsomorphicLayoutEffect(() => setLanguage(lang ?? languageOf(own.current)), [lang])
    const words = { ...SIDEBAR_WORDS[language], ...wordProps }
    useShortcut(shortcut || "mod+\\", () => onToggle(), { enabled: shortcut !== false })
    return (
      <IconButton
        ref={setRefs}
        data-slot="sidebar-toggle"
        variant="ghost"
        icon={folded ? <PanelLeftOpen aria-hidden="true" /> : <PanelLeftClose aria-hidden="true" />}
        label={folded ? words.expand : words.collapse}
        aria-expanded={!folded}
        aria-controls={controls}
        shortcut={shortcut || undefined}
        onClick={onToggle}
        className={className}
        {...props}
      />
    )
  },
)
SidebarToggle.displayName = "SidebarToggle"

export interface NavItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * Render your router's link instead of a button (D-109): <NavItem render={<Link href="/jobs" />}>Jobs</NavItem>,
   * or a function, render={(props) => <Link href="/jobs" {...props} />}.
   */
  render?: useRender.RenderProp
  /** The page the user is on: aria-current="page", drawn as a tab of the work panel. */
  current?: boolean
  /** A 16px lucide icon before the label, aria-hidden. */
  icon?: React.ReactNode
  /** A count at the end, as a Counter: nothing shows at 0 or when it is empty. */
  count?: number | null
  /**
   * The count is on its way (v5.1.0, Δ-275): a placeholder the counter's size (--counter-height square,
   * aria-hidden) holds its room until it comes, so nothing jumps (D-58). It wins over count while true.
   */
  countLoading?: boolean
  /** Props for the Counter and for its placeholder alike: a data-testid, a class (Δ-275). */
  countProps?: Omit<CounterProps, "count" | "max"> & { [attribute: `data-${string}`]: string | undefined }
}

/** Whether the element shows a keyboard focus: a focus that follows a pointer press does not. */
function keyboardFocus(element: Element): boolean {
  try {
    return element.matches(":focus-visible")
  } catch {
    return true
  }
}

/** Sets the caller's ref, of either kind. */
function setForwardedRef<T>(ref: React.ForwardedRef<T>, node: T | null) {
  if (typeof ref === "function") ref(node)
  else if (ref) ref.current = node
}

/** One ref for the component's own use and the caller's. */
function useComposedRef<T>(ref: React.ForwardedRef<T>) {
  const own = React.useRef<T | null>(null)
  const set = React.useCallback(
    (node: T | null) => {
      own.current = node
      setForwardedRef(ref, node)
    },
    [ref],
  )
  return [own, set] as const
}

/**
 * One navigation item of AppShell's sidebar or its phone sheet (D-69, spec 8). --nav-item-height
 * high (32 on a mouse from md, 44 on touch and below md), --radius corners, 8px
 * inline padding, a 16px icon and an 8px gap, the label in --text-body. Navigation is chrome: never
 * the accent (rule 5). The current item is a tab of the work panel (--sidebar-accent) with a 600
 * label, so it never reads as a hover. Hover and press use the ladder of the surface it sits on.
 * In the rail (D-103) its label and count leave the sight but stay its name, and a Tooltip on its
 * right shows them on hover and on a keyboard focus; outside the rail the Tooltip never opens. An
 * item in a sidebar that may fold needs its icon.
 */
const NavItem = React.forwardRef<HTMLButtonElement, NavItemProps>(
  (input, ref) => {
    const { current = false, icon, count, countLoading = false, countProps, className, children, render, type, ...props } = input
    const [node, setRefs] = useComposedRef<HTMLButtonElement>(ref)
    const [tip, setTip] = React.useState(false)
    // The rail unfolding (the toggle, Ctrl+\, a wider window) closes a tooltip that was open.
    const folded = useInFoldedRail(node)
    const shown = tip && folded
    const content = (label: React.ReactNode) => (
      <>
        {icon}
        <span data-slot="nav-item-label" className="min-w-0 flex-1 truncate">
          {label}
        </span>
        {countLoading ? (
          // A span, since a button holds phrasing content only; the slot goes before countProps, as the
          // Counter's does, so a caller can set its own. The Counter's own fill, not the Skeleton's muted
          // one: on the sidebar's surface the room reads as the counter's, its figure still to come.
          <Skeleton
            data-slot="nav-item-count-loading"
            {...countProps}
            render={<span />}
            className={cn("block h-[var(--counter-height,1.25rem)] w-[var(--counter-height,1.25rem)] shrink-0 rounded-[var(--badge-radius,4px)] bg-[var(--tone-neutral-surface)]", countProps?.className)}
          />
        ) : (
          <Counter count={count} {...countProps} />
        )}
      </>
    )
    // The slot goes before the caller's props, so a caller can set its own (README "Install registry components").
    const shared = {
      "aria-current": current ? ("page" as const) : props["aria-current"],
      className: cn(
        "flex h-[var(--nav-item-height,var(--control-height))] min-h-[var(--touch-target-min)] w-full cursor-pointer items-center gap-2 rounded-[var(--radius)] bg-transparent px-2 text-left text-[length:var(--text-body)] leading-[var(--text-body-leading,1.25rem)] text-inherit no-underline [&_svg]:size-4 [&_svg]:shrink-0",
        // The press and its easing in one string: Tailwind 4 scales through `scale`, 3 through `transform`.
        // Hover leaves a pressed, disabled or current item alone, so the press steps the fill: a hover
        // that outranked it left only the 0.995 scale, which reads as nothing.
        "transition-[transform,scale,background-color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] hover:[&:not(:disabled):not(:active):not([aria-current=page])]:bg-[var(--interactive-hover)] active:scale-[var(--motion-press-scale-subtle)] active:bg-[var(--interactive-pressed)]",
        "aria-[current=page]:bg-[var(--sidebar-accent)] aria-[current=page]:font-semibold aria-[current=page]:text-[var(--sidebar-accent-foreground)] aria-[current=page]:not-disabled:active:bg-[var(--interactive-pressed)]",
        // Forced colours drop the fill, which would leave the current page on weight alone: it is filled
        // with Highlight there, as ud-nav-item's is (W2-36, Δ-118).
        "forced-colors:aria-[current=page]:[forced-color-adjust:none] forced-colors:aria-[current=page]:bg-[color:Highlight]! forced-colors:aria-[current=page]:text-[color:HighlightText]!",
        // Disabled: not-allowed, no press, and the label dims, the current item's too, as ud-nav-item's does.
        "focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)] focus-visible:outline-[color:var(--interactive-focus)] disabled:cursor-not-allowed disabled:active:scale-100 disabled:bg-transparent disabled:text-[var(--interactive-disabled-foreground)] disabled:aria-[current=page]:text-[var(--interactive-disabled-foreground)]",
        className,
      ),
    }
    const label = children
    // The slot and the default type go before the caller's props, so a caller can set its own; the
    // shared classes and aria-current after them, as v4's spread order had it.
    const own = { "data-slot": "nav-item", type: render ? type : (type ?? "button") }
    const item = useRender({
      render,
      ref: setRefs,
      defaultTagName: "button",
      props: mergeProps<"button">(own, props, shared, { children: content(label) }),
    })
    // The rail's Tooltip (D-103): it opens only while the item's sidebar shows as the rail, on hover
    // after the tooltip delay and at once on a keyboard focus, never on touch (Radix). It repeats the
    // name, so the item does not point at it.
    return (
      <Tooltip open={shown} onOpenChange={(next) => setTip(next && !props.disabled && inFoldedRail(node.current))}>
        <TooltipTrigger
          render={item}
          aria-describedby={undefined}
          onFocus={(event) => {
            if (!keyboardFocus(event.currentTarget)) event.preventBaseUIHandler()
          }}
        />
        {shown ? (
          <TooltipContent side="right" className="inline-flex items-center gap-2">
            <span>{label}</span>
            {countLoading ? null : <Counter count={count} />}
          </TooltipContent>
        ) : null}
      </Tooltip>
    )
  },
)
NavItem.displayName = "NavItem"

export interface NavGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** The group's heading, which is also the button that shows and hides its items. */
  label: React.ReactNode
  /** Open when it first renders, uncontrolled. Defaults to open. */
  defaultOpen?: boolean
  /** Controlled open state, with onOpenChange. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

/**
 * A titled group of NavItems. Its heading (12/16, 600, muted) is a disclosure button with
 * aria-expanded, so a long sidebar can fold a group away; the items sit below it. Its chevron shows on
 * the heading's hover or focus while the group is open, and always while it is folded (v5.2.0). In the rail
 * (D-103) the heading leaves the sight and the group shows its items, folded or not, since no
 * heading is there to open it; it keeps its name for a screen reader.
 */
const NavGroup = React.forwardRef<HTMLDivElement, NavGroupProps>(
  ({ label, defaultOpen = true, open: openProp, onOpenChange, className, children, ...props }, ref) => {
    const [node, setRefs] = useComposedRef<HTMLDivElement>(ref)
    const folded = useInFoldedRail(node)
    const [own, setOwn] = React.useState(defaultOpen)
    const open = openProp ?? own
    const shown = open || folded
    const id = React.useId()
    const toggle = () => {
      if (openProp === undefined) setOwn(!open)
      onOpenChange?.(!open)
    }
    return (
      <div ref={setRefs} data-slot="nav-group" data-state={open ? "open" : "closed"} className={cn("grid gap-px", className)} {...props}>
        <button
          type="button"
          id={`${id}-heading`}
          aria-expanded={open}
          aria-controls={`${id}-items`}
          onClick={toggle}
          data-slot="nav-group-heading"
          className="group/nav-heading flex min-h-[var(--touch-target-min)] w-full cursor-pointer items-center gap-1 rounded-[var(--radius)] bg-transparent px-2 text-left text-[length:var(--text-xs,0.75rem)] leading-[var(--text-xs-leading,1rem)] font-semibold text-[var(--muted-foreground)] transition-[background-color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] hover:bg-[var(--interactive-hover)] active:bg-[var(--interactive-pressed)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)] focus-visible:outline-[color:var(--interactive-focus)]"
        >
          <span className="min-w-0 flex-1 truncate">{label}</span>
          {/* v5.2.0 (P-08): an open group's chevron waits for the heading's hover or focus, where a pointer
              hovers; a folded group's always shows, so it says that it is folded; touch keeps both. */}
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "size-3 shrink-0 transition-[transform,opacity] duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-standard)]",
              open
                ? "[@media(hover:hover)]:opacity-0 group-hover/nav-heading:opacity-100 group-focus-visible/nav-heading:opacity-100"
                : "-rotate-90",
            )}
          />
        </button>
        <div id={`${id}-items`} role="group" aria-labelledby={`${id}-heading`} hidden={!shown} className={cn("grid gap-px", !shown && "hidden")}>
          {children}
        </div>
      </div>
    )
  },
)
NavGroup.displayName = "NavGroup"

export { NavGroup, NavItem, SidebarToggle }
