"use client"

import * as React from "react"
import { ArrowUpRight, ChevronDown, ChevronUp, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { CopyButton } from "@/components/ui/copy-button"
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import {
  PEEK_WIDTH_KEY,
  PEEK_WIDTH_MAX,
  PEEK_WIDTH_MIN,
  type PeekMode,
  clampPeekWidth,
  peekAddress,
  peekModeFor,
  peekPosition,
  peekStep,
  peekWidthFromKey,
  readPeekWidth,
  writePeekWidth,
} from "@/components/ui/peek-core"
import { type AddressAdapter, browserAddress, memoryAddress } from "@/components/ui/view-state"
import { cn } from "@/lib/utils"

// Peek (wave 4, W4-11; roadmap spec 9; D-96 proposed, amends D-20 and D-40): a record looked at
// beside its list, without leaving it. Kaleb, labels: "E. Show less (Recommended)": what left the row
// (the code, the client, the methods, the quantity) lives here.
//
//   const peek = usePeek({ ids, onOpenPage: (id) => router.push(`/jobs/${id}`) })
//   <AppShellPanes>
//     <AppShellPane aria-label="Travaux">
//       <ListRows onEscape={peek.escape} onHighlightChange={peek.follow} …>
//         <ListRow value={job.code} onOpen={(event) => peek.openFromRow(job.code, event)} … />
//     </AppShellPane>
//     <Peek {...peek.props} label="Commandes ouvertes" href={`/jobs/${peek.item}`}>
//       <PeekBody>
//         <PeekTitle code="J-2418">48 hoodies</PeekTitle>
//         …<PeekSection title="Détails"><DescriptionList variant="dense">…</PeekSection>
//       </PeekBody>
//     </Peek>
//   </AppShellPanes>
//
// - Modes by the screen's width (Δ-196): from 1024 docked, its own column after the list behind a 1px
//   seam, no shadow, resizable; from 768 floating over the list's end, raised, not modal, no backdrop;
//   under 768 the full-height Drawer (W4-09), modal, a swipe down closes it.
// - Docked and floating it is an <aside> named by its title, never a dialog, so J and K keep moving
//   the list from inside it and the peek follows (use-shortcut's key-owner guard skips dialogs).
// - Open (Δ-198): a click on a row moves the focus to the title; Enter or O leaves it on the row and
//   says "Aperçu : <titre>"; Enter on the row it already shows opens the page. Escape: an open popup
//   first, then the peek, the focus back on the row's title, then the ticks (ListRows onEscape).
// - The address (Δ-197, peek-core): ?item=<id>. Opening pushes, so Back closes it at every width; a
//   step replaces. A deep link opens it.
// - Width: --peek-width, or the width a person dragged (360 to 720, the list kept at 22rem or more),
//   kept in localStorage (ud-peek-width), or width and onWidthChange for a product that stores it.
// - Motion: in on standard (16px and opacity), out on fast; a step swaps with none. Under reduced
//   motion the durations are 0 (the tokens).
// - D-40: a panel that is not modal always shows its Close. Its own accent budget: at most one.
// - The header's edge (v5.2.0): docked, the --header-divider under it, so the line under the list's
//   tabs runs on across the seam; in the drawer, the same line once the body scrolls under it.
// Static twin: ud-list-detail (css/components.css).

export interface PeekWords {
  /** "3 sur 41". */
  position: (index: number, count: number) => string
  previous: string
  next: string
  openPage: string
  copyLink: string
  close: string
  resize: string
  /** Said politely when Enter or O opens it: "Aperçu : 48 hoodies". */
  announce: (title: string) => string
}

export const PEEK_WORDS: Record<"fr" | "en", PeekWords> = {
  fr: {
    position: (index, count) => `${index} sur ${count}`,
    previous: "Élément précédent",
    next: "Élément suivant",
    openPage: "Ouvrir la page",
    copyLink: "Copier le lien",
    close: "Fermer l'aperçu",
    resize: "Largeur de l'aperçu",
    announce: (title) => `Aperçu : ${title}`,
  },
  en: {
    position: (index, count) => `${index} of ${count}`,
    previous: "Previous item",
    next: "Next item",
    openPage: "Open the page",
    copyLink: "Copy link",
    close: "Close the preview",
    resize: "Preview width",
    announce: (title) => `Preview: ${title}`,
  },
}

function peekLanguage(element?: Element | null): "fr" | "en" {
  const lang = element?.closest?.("[lang]")?.getAttribute("lang") ?? (typeof document === "undefined" ? "" : document.documentElement.lang)
  return /^en/i.test(lang ?? "") ? "en" : "fr"
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

/** The mode for the screen's width, followed as it changes. On a server: docked. */
function usePeekMode(forced?: PeekMode): PeekMode {
  const [mode, setMode] = React.useState<PeekMode>(forced ?? "docked")
  useIsomorphicLayoutEffect(() => {
    if (forced) {
      setMode(forced)
      return
    }
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return
    const wide = window.matchMedia("(min-width: 1024px)")
    const middle = window.matchMedia("(min-width: 768px)")
    // peek-core's breakpoints, read through the media queries so a zoom or a frame answers the same.
    const read = () => setMode(peekModeFor(wide.matches ? 1024 : middle.matches ? 768 : 0))
    read()
    wide.addEventListener("change", read)
    middle.addEventListener("change", read)
    return () => {
      wide.removeEventListener("change", read)
      middle.removeEventListener("change", read)
    }
  }, [forced])
  return mode
}

interface PeekContextValue {
  mode: PeekMode
  titleId: string
  titleRef: React.RefObject<HTMLHeadingElement | null>
}

const PeekContext = React.createContext<PeekContextValue | null>(null)

type ReturnFocus = React.RefObject<HTMLElement | null> | (() => HTMLElement | null | undefined)
const resolve = (target: ReturnFocus | undefined) => (typeof target === "function" ? (target() ?? null) : (target?.current ?? null))

export interface PeekProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  open: boolean
  /** The Close button, Escape from inside, a swipe down on the drawer. */
  onClose: () => void
  /** Where the item sits: "3 sur 41 · Commandes ouvertes". index 0 hides it. */
  position?: { index: number; count: number }
  /** The list's name, after the position. */
  label?: string
  onPrevious?: () => void
  onNext?: () => void
  /** Open the page: a link to the full record, */
  href?: string
  /** or a press that opens it. */
  onOpenPage?: () => void
  /** The address Copy link copies; by default the page's own (it holds ?item=). null hides it. */
  link?: string | (() => string) | null
  /** More actions, such as a "•••" Menu, before Close. */
  more?: React.ReactNode
  /** The width a product keeps itself, in px (null: the default); without it the peek keeps it in localStorage. */
  width?: number | null
  onWidthChange?: (width: number | null) => void
  /** The localStorage key, or null to keep nothing. */
  storageKey?: string | null
  /** The resize handle, on a docked peek with a fine pointer. On by default. */
  resizable?: boolean
  /** Forces a mode, as the workbench does; by default the screen's width sets it. */
  mode?: PeekMode
  /** Changes when a press opens an item: the focus moves to the title. */
  focusTitleKey?: number
  /** Changes when Enter or O opens an item: the title is said politely. */
  announceKey?: number
  /** Where the focus goes when it closes while inside: the row's title. */
  returnFocus?: ReturnFocus
  /** The words, over the language's. */
  words?: Partial<PeekWords>
  /** The words' language; by default the nearest lang, else <html lang>. */
  lang?: "fr" | "en"
}

// A header button: ghost, the control's size (32 on a mouse, 44 on touch), with its tooltip and keys.
function HeaderButton({ label, shortcut, children, ...props }: React.ComponentProps<typeof Button> & { label: string; shortcut?: string }) {
  return (
    <Tooltip shortcut={shortcut}>
      <TooltipTrigger
        render={
          <Button variant="ghost" size="icon" aria-label={label} {...props}>
            {children}
          </Button>
        }
      />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

const asideClasses = cn(
  "flex min-h-0 min-w-0 flex-col overflow-hidden",
  // In on standard (16px and opacity, @starting-style), out on fast.
  "transition-[opacity,translate] duration-[var(--motion-duration-standard)] ease-[var(--motion-easing-enter)] starting:translate-x-4 starting:opacity-0",
  "data-[ending-style]:translate-x-4 data-[ending-style]:opacity-0 data-[ending-style]:duration-[var(--motion-duration-fast)] data-[ending-style]:ease-[var(--motion-easing-exit)] motion-reduce:starting:translate-x-0 motion-reduce:data-[ending-style]:translate-x-0",
  // Docked: its own column, a 1px seam, no shadow. Floating: over the list's end, raised, not modal.
  "data-[mode=docked]:relative data-[mode=docked]:border-l data-[mode=docked]:border-[var(--border)]",
  "data-[mode=floating]:absolute data-[mode=floating]:inset-y-0 data-[mode=floating]:right-0 data-[mode=floating]:z-[calc(var(--z-sticky,10)+1)] data-[mode=floating]:max-w-[calc(100%-2rem)] data-[mode=floating]:border-l data-[mode=floating]:border-[var(--overlay-border,var(--border))] data-[mode=floating]:bg-[var(--surface-raised)] data-[mode=floating]:text-[var(--surface-raised-foreground)] data-[mode=floating]:[box-shadow:var(--shadow-3)]",
)

const Peek = React.forwardRef<HTMLElement, PeekProps>(
  (
    {
      announceKey = 0,
      children,
      className,
      focusTitleKey = 0,
      href,
      label,
      lang,
      link,
      mode: forcedMode,
      more,
      onClose,
      onNext,
      onOpenPage,
      onPrevious,
      onBlur,
      onFocus,
      onKeyDown,
      onWidthChange,
      open,
      position,
      resizable = true,
      returnFocus,
      storageKey = PEEK_WIDTH_KEY,
      style,
      width: widthProp,
      words: wordProps,
      ...props
    },
    ref,
  ) => {
    const mode = usePeekMode(forcedMode)
    const titleId = React.useId()
    const titleRef = React.useRef<HTMLHeadingElement | null>(null)
    const asideRef = React.useRef<HTMLElement | null>(null)
    const statusRef = React.useRef<HTMLSpanElement | null>(null)
    const probeRef = React.useRef<HTMLSpanElement | null>(null)
    const [language, setLanguage] = React.useState<"fr" | "en">(lang ?? "fr")
    useIsomorphicLayoutEffect(() => setLanguage(lang ?? peekLanguage(statusRef.current)), [lang])
    const words = { ...PEEK_WORDS[language], ...wordProps }

    // v5.2.0 (Q-10): in the drawer the header sticks over the body. A 1px sentinel above it, in the
    // drawer's scroll box, leaves that box once the body scrolls under the header: the header then
    // draws its edge (data-scrolled), and none at the top. No IntersectionObserver: no edge.
    const [sentinel, setSentinel] = React.useState<HTMLSpanElement | null>(null)
    const [scrolled, setScrolled] = React.useState(false)
    React.useEffect(() => {
      if (!sentinel || typeof IntersectionObserver !== "function") return
      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1]
          if (entry) setScrolled(!entry.isIntersecting)
        },
        { root: sentinel.closest("[data-slot=drawer-body]") },
      )
      observer.observe(sentinel)
      return () => {
        observer.disconnect()
        setScrolled(false)
      }
    }, [sentinel])

    // Present while open, and for the way out on fast once closed (docked and floating).
    const [present, setPresent] = React.useState(open)
    const [ending, setEnding] = React.useState(false)
    React.useEffect(() => {
      if (open) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- the aside comes a commit after open turns true, which the title's focus waits for; set in render it would come in the same commit
        setPresent(true)
        setEnding(false)
        return
      }
      if (!present) return
      setEnding(true)
      const node = asideRef.current
      let done = false
      const finish = () => {
        if (done) return
        done = true
        setPresent(false)
        setEnding(false)
      }
      const onEnd = (event: TransitionEvent) => {
        if (event.target === node && event.propertyName === "opacity") finish()
      }
      node?.addEventListener("transitionend", onEnd)
      // The fast duration is at most 150ms; 0 under reduced motion, where no transition ends.
      const timer = window.setTimeout(finish, 250)
      return () => {
        node?.removeEventListener("transitionend", onEnd)
        window.clearTimeout(timer)
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open])

    // Closed with the focus inside: it goes back to the row (or where the page says), never to <body>.
    // The body usually leaves in the same commit, taking the focused title with it, so the aside also
    // remembers that the focus was inside until it moved somewhere real.
    const returnRef = React.useRef(returnFocus)
    // The newest returnFocus, set as the render commits (before the layout effect below reads it).
    React.useInsertionEffect(() => {
      returnRef.current = returnFocus
    })
    const focusWithin = React.useRef(false)
    const lastOpen = React.useRef(open)
    useIsomorphicLayoutEffect(() => {
      const was = lastOpen.current
      lastOpen.current = open
      if (!was || open || mode === "drawer") return
      const node = asideRef.current
      const active = node?.ownerDocument.activeElement ?? null
      const lost = !active || active === node?.ownerDocument.body
      const inside = Boolean(node && active && node.contains(active))
      if (inside || (focusWithin.current && lost)) resolve(returnRef.current)?.focus({ preventScroll: true })
      focusWithin.current = false
    }, [open, mode])

    // A press opened it: the focus goes to the title (the drawer does it itself, initialFocus). Once
    // per press, and only once the aside is there: a closed peek renders it a commit after it opens.
    const focusedKey = React.useRef(0)
    React.useEffect(() => {
      if (!focusTitleKey || focusTitleKey === focusedKey.current || !open || !present || mode === "drawer") return
      const frame = window.requestAnimationFrame(() => {
        const title = titleRef.current
        if (!title) return
        focusedKey.current = focusTitleKey
        title.focus({ preventScroll: true })
      })
      return () => window.cancelAnimationFrame(frame)
    }, [focusTitleKey, open, present, mode])

    // Enter or O opened it: the focus stays on the row, and the title is said once.
    const [said, setSaid] = React.useState("")
    React.useEffect(() => {
      if (!announceKey || !open) return
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the live region empties a commit before the title is said, so the same title is said again
      setSaid("")
      const timer = window.setTimeout(() => {
        const title = titleRef.current?.textContent?.trim()
        if (title) setSaid(words.announce(title))
      }, 50)
      return () => window.clearTimeout(timer)
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [announceKey, open])

    // Width: the stored or given one, held to 360 to 720 and the list's 22rem; else --peek-width, held
    // to 360 too (presentation's 20rem would leave the header no room for its count and its six
    // buttons), as a hidden probe in the panes measures it (its percentages are of the panes, which an
    // auto column cannot resolve).
    const [stored, setStored] = React.useState<number | null>(null)
    React.useEffect(() => {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the stored width is read once in the browser, so the server's render and the first one in the browser agree
      if (widthProp === undefined && storageKey) setStored(readPeekWidth(undefined, storageKey))
    }, [widthProp, storageKey])
    const chosen = widthProp !== undefined ? widthProp : stored
    const [defaultPx, setDefaultPx] = React.useState<number | null>(null)
    const [panesPx, setPanesPx] = React.useState<number | null>(null)
    const [dragPx, setDragPx] = React.useState<number | null>(null)
    const measured = present && mode !== "drawer"
    useIsomorphicLayoutEffect(() => {
      if (!measured) return
      const probe = probeRef.current
      const panes = probe?.offsetParent as HTMLElement | null
      if (!probe) return
      const read = () => {
        setDefaultPx(Math.round(probe.getBoundingClientRect().width) || null)
        setPanesPx(panes ? panes.clientWidth : null)
      }
      read()
      if (typeof ResizeObserver === "undefined") return
      const observer = new ResizeObserver(read)
      observer.observe(probe)
      if (panes) observer.observe(panes)
      return () => observer.disconnect()
    }, [measured])
    const rootSize = typeof window === "undefined" ? 16 : parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
    const width = dragPx ?? (chosen !== null && chosen !== undefined ? clampPeekWidth(chosen, panesPx, rootSize) : defaultPx)
    const setWidth = (next: number | null) => {
      if (widthProp === undefined) {
        setStored(next)
        if (storageKey) writePeekWidth(next, undefined, storageKey)
      }
      onWidthChange?.(next)
    }

    const drag = React.useRef<{ id: number; x: number; from: number } | null>(null)
    const handle = resizable && mode === "docked" ? (
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={words.resize}
        aria-valuemin={PEEK_WIDTH_MIN}
        aria-valuemax={PEEK_WIDTH_MAX}
        aria-valuenow={Math.round(width ?? PEEK_WIDTH_MIN)}
        tabIndex={0}
        data-slot="peek-resize"
        data-dragging={dragPx !== null ? "" : undefined}
        className="group/resize absolute inset-y-0 left-0 z-[1] w-2 -translate-x-1/2 cursor-col-resize touch-none [outline:2px_solid_transparent] pointer-coarse:hidden"
        onKeyDown={(event) => {
          const next = peekWidthFromKey(event.key, event.shiftKey, width ?? PEEK_WIDTH_MIN, panesPx, rootSize)
          if (next === null) return
          event.preventDefault()
          setWidth(next === "default" ? null : next)
        }}
        onDoubleClick={() => setWidth(null)}
        onPointerDown={(event) => {
          if (event.button !== 0) return
          event.preventDefault()
          event.currentTarget.setPointerCapture?.(event.pointerId)
          const from = width ?? PEEK_WIDTH_MIN
          drag.current = { id: event.pointerId, x: event.clientX, from }
          setDragPx(clampPeekWidth(from, panesPx, rootSize))
        }}
        onPointerMove={(event) => {
          const held = drag.current
          if (!held || held.id !== event.pointerId) return
          // The peek sits at the end: dragging its edge left widens it.
          setDragPx(clampPeekWidth(held.from + (held.x - event.clientX), panesPx, rootSize))
        }}
        onPointerUp={(event) => {
          const held = drag.current
          if (!held || held.id !== event.pointerId) return
          drag.current = null
          const next = dragPx
          setDragPx(null)
          if (next !== null && next !== held.from) setWidth(next)
        }}
        onPointerCancel={() => {
          drag.current = null
          setDragPx(null)
        }}
      >
        {/* The seam's line: the strong border under the pointer, the focus colour while held or focused. */}
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-transparent transition-colors duration-[var(--motion-duration-instant)] group-hover/resize:bg-[var(--border-strong)] group-focus-visible/resize:bg-[var(--interactive-focus)] group-data-[dragging]/resize:bg-[var(--interactive-focus)]"
        />
      </div>
    ) : null

    const shown = position && position.index > 0
    // v5.2.0 (P-13): docked, the header band takes the header divider, so the line under the list's
    // tabs, in the band beside it, runs on across the seam. Floating, it has no seam to meet.
    const header = (
      <div
        data-slot="peek-header"
        data-scrolled={mode === "drawer" && scrolled ? "" : undefined}
        className={cn(
          "@container flex h-11 shrink-0 items-center gap-1 pl-[var(--surface-padding,1rem)] pr-2",
          mode === "docked" && "border-b border-[var(--header-divider)]",
          mode === "drawer" && "sticky top-0 z-[1] bg-[var(--surface-raised)] data-[scrolled]:border-b data-[scrolled]:border-[var(--header-divider)]",
        )}
      >
        {/* The count never gives way (the line's least width is the count's); the list's name takes what is
            left, ends in an ellipsis, and leaves a header under 26rem, where the six buttons need the room. */}
        <p aria-live="polite" aria-atomic="true" data-slot="peek-position" className="m-0 flex min-w-min flex-1 whitespace-pre text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)] [font-variant-numeric:tabular-nums]">
          {shown ? <span className="shrink-0">{words.position(position.index, position.count)}</span> : null}
          {shown && label ? <span className="w-0 min-w-0 flex-1 truncate @max-[26rem]:hidden">{`\u00a0· ${label}`}</span> : null}
        </p>
        {onPrevious || onNext ? (
          <>
            <HeaderButton label={words.previous} shortcut="k" data-slot="peek-previous" disabled={!onPrevious} onClick={onPrevious}>
              <ChevronUp aria-hidden="true" />
            </HeaderButton>
            <HeaderButton label={words.next} shortcut="j" data-slot="peek-next" disabled={!onNext} onClick={onNext}>
              <ChevronDown aria-hidden="true" />
            </HeaderButton>
          </>
        ) : null}
        {href ? (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button render={<a href={href} aria-label={words.openPage} data-slot="peek-open-page" />} variant="ghost" size="icon">
                  <ArrowUpRight aria-hidden="true" />
                </Button>
              }
            />
            <TooltipContent>{words.openPage}</TooltipContent>
          </Tooltip>
        ) : onOpenPage ? (
          <HeaderButton label={words.openPage} data-slot="peek-open-page" onClick={onOpenPage}>
            <ArrowUpRight aria-hidden="true" />
          </HeaderButton>
        ) : null}
        {link === null ? null : (
          <CopyButton
            variant="ghost"
            size="icon"
            label={words.copyLink}
            lang={language}
            data-slot="peek-copy-link"
            value={() => (typeof link === "function" ? link() : (link ?? window.location.href))}
          />
        )}
        {more}
        {/* D-40: a panel that is not modal always shows its Close. */}
        <HeaderButton label={words.close} shortcut="escape" data-slot="peek-close" onClick={onClose}>
          <X aria-hidden="true" />
        </HeaderButton>
      </div>
    )

    const context = React.useMemo(() => ({ mode, titleId, titleRef }), [mode, titleId])
    const status = (
      <span ref={statusRef} role="status" data-slot="peek-status" className="sr-only">
        {said}
      </span>
    )

    if (mode === "drawer") {
      return (
        <PeekContext.Provider value={context}>
          {status}
          <Drawer open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
            <DrawerContent size="full" initialFocus={titleRef} finalFocus={() => resolve(returnRef.current) ?? true} bodyClassName="gap-0 px-0 pt-0">
              <div ref={ref as React.Ref<HTMLDivElement>} data-slot="peek" data-mode="drawer" className={cn("flex min-w-0 flex-col", className)} {...props}>
                <span ref={setSentinel} aria-hidden="true" data-slot="peek-sentinel" className="-mb-px block h-px shrink-0" />
                {header}
                {children}
              </div>
            </DrawerContent>
          </Drawer>
        </PeekContext.Provider>
      )
    }

    const setAside = (node: HTMLElement | null) => {
      asideRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    }
    return (
      <PeekContext.Provider value={context}>
        {status}
        {present ? (
          <>
            {/* Measures --peek-width against the panes; takes no room and no grid cell. */}
            <span ref={probeRef} aria-hidden="true" data-slot="peek-probe" className="pointer-events-none invisible absolute left-0 top-0 h-0 w-[max(360px,var(--peek-width,20rem))]" />
            <aside
              ref={setAside}
              aria-labelledby={titleId}
              data-slot="peek"
              data-mode={mode}
              data-ending-style={ending ? "" : undefined}
              className={cn(asideClasses, className)}
              style={{ width: width ? `${width}px` : "max(360px, var(--peek-width, 20rem))", ...style }}
              onFocus={(event) => {
                onFocus?.(event)
                focusWithin.current = true
              }}
              onBlur={(event) => {
                onBlur?.(event)
                // Only a move to something real outside counts: a removed element blurs to nothing.
                const next = event.relatedTarget
                if (next instanceof Node && !event.currentTarget.contains(next)) focusWithin.current = false
              }}
              onKeyDown={(event) => {
                onKeyDown?.(event)
                // Escape inside closes it, after any popup opened from it (which took the key first).
                if (event.key !== "Escape" || event.defaultPrevented) return
                if (!(event.target instanceof Node) || !event.currentTarget.contains(event.target)) return
                event.preventDefault()
                onClose()
              }}
              {...props}
            >
              {handle}
              {header}
              <div data-slot="peek-scroll" className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                {children}
              </div>
            </aside>
          </>
        ) : null}
      </PeekContext.Provider>
    )
  },
)
Peek.displayName = "Peek"

/** Sets a ref of either kind: the Peek's own title ref, or the caller's. */
function setPeekRef<T>(ref: React.Ref<T> | undefined, node: T | null) {
  if (typeof ref === "function") ref(node)
  else if (ref) (ref as React.RefObject<T | null>).current = node
}

export interface PeekTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  /** The item's code, in mono above the title: "J-2418". */
  code?: React.ReactNode
}

// The title: the code in mono, then the title, h2 16/600. It names the peek and takes the focus a
// press gives it (tabindex -1); in the drawer it is the dialog's title. It draws no ring (v5.2.0,
// P-23): a person cannot act on a heading, and WCAG 2.4.7 covers the parts a keyboard operates. Its
// transparent outline wins over the browser's own ring (never outline-none: see test-registry.mjs).
const PeekTitle = React.forwardRef<HTMLHeadingElement, PeekTitleProps>(({ children, className, code, ...props }, ref) => {
  const context = React.useContext(PeekContext)
  const setRef = (node: HTMLHeadingElement | null) => {
    setPeekRef(context?.titleRef, node)
    setPeekRef(ref, node)
  }
  const titleClasses = cn(
    "m-0 text-[length:1rem] font-semibold leading-[1.5rem] [font-family:var(--font-display)] [outline:2px_solid_transparent]",
    className,
  )
  const title =
    context?.mode === "drawer" ? (
      <DrawerTitle ref={setRef} id={context.titleId} tabIndex={-1} data-slot="peek-title" className={titleClasses} {...props}>
        {children}
      </DrawerTitle>
    ) : (
      <h2 ref={setRef} id={context?.titleId} tabIndex={-1} data-slot="peek-title" className={titleClasses} {...props}>
        {children}
      </h2>
    )
  if (code === undefined || code === null) return title
  return (
    <div data-slot="peek-title-block" className="grid gap-0.5">
      <p data-slot="peek-code" className="m-0 font-mono text-[length:var(--text-xs,0.75rem)] leading-[var(--text-xs-leading,1rem)] text-[var(--muted-foreground)]">
        {code}
      </p>
      {title}
    </div>
  )
})
PeekTitle.displayName = "PeekTitle"

// The body: the surface's padding, 16 between its parts.
const PeekBody = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
  <div ref={ref} data-slot="peek-body" className={cn("grid gap-4 px-[var(--surface-padding,1rem)] pb-[var(--surface-padding,1rem)] pt-1", className)} {...props} />
))
PeekBody.displayName = "PeekBody"

export interface PeekSectionProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Its heading, 12/16 in the quiet colour; it names the section. */
  title?: React.ReactNode
}

// A part of the body after the title: a 1px rule above it, its heading quiet.
// A section with no name of its own: its h3 is how a screen reader finds it, so the peek adds no
// landmark per section to the page's list.
const PeekSection = React.forwardRef<HTMLElement, PeekSectionProps>(({ children, className, title, ...props }, ref) => {
  return (
    <section ref={ref} data-slot="peek-section" className={cn("grid gap-3 border-t border-[var(--border)] pt-4", className)} {...props}>
      {title ? (
        <h3 className="m-0 text-[length:var(--text-xs,0.75rem)] font-medium leading-[var(--text-xs-leading,1rem)] text-[var(--muted-foreground)]">
          {title}
        </h3>
      ) : null}
      {children}
    </section>
  )
})
PeekSection.displayName = "PeekSection"

export interface UsePeekOptions {
  /**
   * The rows, in the order shown: for the position, Previous and Next. Every row of the list, not only
   * those drawn: a virtual list or a phone's page passes them all, since an item they do not hold
   * closes the peek once the rows change.
   */
  ids: readonly string[]
  /** Where ?item= lives: the page's address by default; null keeps it in memory (a workbench, a test). */
  address?: AddressAdapter | null
  /** The param: item by default. */
  param?: string
  /** Enter on the row the peek shows, and Open the page. */
  onOpenPage?: (id: string) => void
  /** The row's title, to give the focus back to; by default found by data-value under listId or the page. */
  rowTitle?: (id: string) => HTMLElement | null
  /**
   * The id of the ListRows to look the row up in, or the ids of several (Δ-265): two lists on one page
   * share one peek, one usePeek above both, ids holding both lists' rows in page order. The lists are
   * searched in turn.
   */
  listId?: string | readonly string[]
}

export interface UsePeekResult {
  /** The item shown, or null. */
  item: string | null
  open: boolean
  /** Opens an item: "pointer" moves the focus to the title, "keyboard" leaves it and says the title. */
  show: (id: string, how?: "pointer" | "keyboard") => void
  /** Shows another item in place (J and K, Previous, Next): no motion, no history entry. */
  step: (id: string) => void
  close: () => void
  /** For ListRow onOpen: a press opens and focuses the title; Enter or O opens and says it; Enter on the row shown opens the page. */
  openFromRow: (id: string, event?: { detail?: number }) => void
  /** For ListRows onHighlightChange: while it is open, the peek follows the highlight. */
  follow: (id: string | null) => void
  /** For ListRows onEscape: closes it and gives the focus to the row's title. True when it closed. */
  escape: () => boolean
  /** Spread on Peek. */
  props: Pick<PeekProps, "open" | "onClose" | "position" | "onPrevious" | "onNext" | "focusTitleKey" | "announceKey" | "returnFocus" | "onOpenPage">
}

/** The same rows in the same order: a caller that writes its ids inline passes a new array each render. */
const sameRows = (one: readonly string[], two: readonly string[]) => one.length === two.length && one.every((id, index) => id === two[index])

export function usePeek({ ids, address, param = "item", onOpenPage, rowTitle, listId }: UsePeekOptions): UsePeekResult {
  const store = React.useMemo(() => {
    const inBrowser = typeof window !== "undefined"
    const source = address === undefined ? (inBrowser ? browserAddress(window) : memoryAddress()) : (address ?? memoryAddress())
    const back = address === undefined && inBrowser ? () => window.history.back() : undefined
    const peek = peekAddress(source, { param, back })
    // A push or a replace fires no popstate: the hook tells itself.
    const listeners = new Set<() => void>()
    return {
      peek,
      notify: () => listeners.forEach((listener) => listener()),
      subscribe: (onChange: () => void) => {
        listeners.add(onChange)
        const off = peek.subscribe(onChange)
        return () => {
          listeners.delete(onChange)
          off()
        }
      },
    }
  }, [address, param])
  const item = React.useSyncExternalStore(store.subscribe, store.peek.read, () => null)

  const [focusTitleKey, setFocusTitleKey] = React.useState(0)
  const [announceKey, setAnnounceKey] = React.useState(0)
  const idsRef = React.useRef(ids)
  const itemRef = React.useRef(item)
  const lastItem = React.useRef<string | null>(item)
  // The open item, and the last one that was open, set as the render commits (before any layout
  // effect, the Peek's focus return among them, reads them).
  React.useInsertionEffect(() => {
    itemRef.current = item
    if (item !== null) lastItem.current = item
  })

  // One key for the lists, so an array written inline does not make a new callback each render.
  const listKey = listId === undefined ? "" : typeof listId === "string" ? listId : listId.join("\n")
  const findTitle = React.useCallback(
    (id: string | null) => {
      if (id === null || typeof document === "undefined") return null
      if (rowTitle) return rowTitle(id)
      const lists = listKey ? listKey.split("\n").map((one) => document.getElementById(one)).filter((list): list is HTMLElement => list !== null) : []
      const scopes: ParentNode[] = lists.length ? lists : [document]
      for (const scope of scopes) {
        const rows = scope.querySelectorAll<HTMLElement>('[data-slot=list-row]')
        for (const row of rows) if (row.dataset.value === id) return row.querySelector<HTMLElement>('[data-slot=list-row-title]')
      }
      return null
    },
    [rowTitle, listKey],
  )

  const show = React.useCallback(
    (id: string, how: "pointer" | "keyboard" = "pointer") => {
      store.peek.open(id)
      store.notify()
      if (how === "pointer") setFocusTitleKey((key) => key + 1)
      else setAnnounceKey((key) => key + 1)
    },
    [store],
  )
  const step = React.useCallback(
    (id: string) => {
      store.peek.step(id)
      store.notify()
    },
    [store],
  )
  const close = React.useCallback(() => {
    store.peek.close()
    store.notify()
  }, [store])

  // A row that leaves the list (filtered out, archived) moves the peek to the next row, else the
  // previous one; with no neighbour left, or an empty list, it closes. An item that was never in the
  // list (an address the rows do not hold) closes too, once the list has rows: a list still empty,
  // as while it loads, keeps it. Checked on the first render and when the rows change, not when the
  // item changes alone (Back, Forward, show): a list the server reads for the address lands after
  // the address, so the item waits for it rather than close against the list still in hand.
  // On a page the server rendered, the first render is hydration's: it reads the server's snapshot,
  // which holds no item, and the address's item comes on the render after. The first check waits for
  // that item (v5.2.0), so an address naming a row the list never held still closes after a full
  // page load. An address with no item spends it at once, as before.
  const checkedFor = React.useRef<typeof store | null>(null)
  const awaited = React.useRef<string | null>(null)
  React.useEffect(() => {
    const previous = idsRef.current
    idsRef.current = ids
    const current = item
    let first = false
    if (checkedFor.current !== store) {
      checkedFor.current = store
      const inAddress = store.peek.read()
      awaited.current = current === null && inAddress !== null ? inAddress : null
      first = awaited.current === null
    } else if (awaited.current !== null && current !== null) {
      first = current === awaited.current
      awaited.current = null
    }
    if (current === null || ids.includes(current)) return
    if (!previous.includes(current)) {
      if (ids.length && (first || !sameRows(previous, ids))) close()
      return
    }
    const at = previous.indexOf(current)
    const after = previous.slice(at + 1).find((id) => ids.includes(id))
    const before = previous.slice(0, at).reverse().find((id) => ids.includes(id))
    const moved = after ?? before
    if (moved) step(moved)
    else close()
  }, [ids, item, store, close, step])

  const { index, count } = peekPosition(ids, item)
  const before = peekStep(ids, item, -1)
  const after = peekStep(ids, item, 1)
  return {
    item,
    open: item !== null,
    show,
    step,
    close,
    openFromRow: (id, event) => {
      const keyboard = event?.detail === 0
      if (keyboard && itemRef.current === id && onOpenPage) {
        onOpenPage(id)
        return
      }
      show(id, keyboard ? "keyboard" : "pointer")
    },
    follow: (id) => {
      if (id === null || itemRef.current === null || id === itemRef.current) return
      if (idsRef.current.includes(id)) step(id)
    },
    escape: () => {
      const was = itemRef.current
      if (was === null) return false
      close()
      const title = findTitle(was)
      if (title) window.requestAnimationFrame(() => title.focus({ preventScroll: true }))
      return true
    },
    props: {
      open: item !== null,
      onClose: close,
      position: { index, count },
      onPrevious: index > 1 && before ? () => step(before) : undefined,
      onNext: index > 0 && after ? () => step(after) : undefined,
      focusTitleKey,
      announceKey,
      returnFocus: () => findTitle(lastItem.current),
      onOpenPage: onOpenPage && item !== null ? () => onOpenPage(item) : undefined,
    },
  }
}

export { Peek, PeekBody, PeekSection, PeekTitle }
