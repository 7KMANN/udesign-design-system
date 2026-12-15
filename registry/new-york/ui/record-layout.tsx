"use client"

import * as React from "react"

import { Disclosure } from "@/components/ui/disclosure"
import { cn } from "@/lib/utils"

// RecordLayout (wave 4, roadmap spec 13, D-97 and Δ-207 proposed): a record's page, its main column
// beside its properties. The React twin of ud-record, with the same classes, so both read one
// stylesheet (css/components.css):
//
//   <div class="ud-record">
//     <header class="ud-record-header">…the title, its status, the next step…</header>
//     <aside class="ud-record-side" aria-label="Propriétés">…the property list…</aside>
//     <div class="ud-record-main">…the tabs, the lines, the activity…</div>
//   </div>
//
// - From 1024px: the header and the main column, at most --content-max, beside a sidebar of
//   --record-side-width (18.5rem), sticky in the pane, met on a 1px --border rule. No card (D-71),
//   no shadow.
// - Under 1024px the sidebar comes after the header as a Disclosure, "Détails": open from 768 to
//   1023px, closed under 768px, so a phone reaches the record's body first (planner's reading). A
//   person's own fold holds until the width crosses 768 or 1024. The static twin stacks it open,
//   with no fold.
// - The sidebar comes before the main column in the document, after the header: the properties
//   (status, owner, due) are the first thing a keyboard reaches after the title, at every width.
//
//   <RecordLayout>
//     <RecordHeader>…</RecordHeader>
//     <RecordSidebar><PropertyList>…</PropertyList></RecordSidebar>
//     <RecordMain>…</RecordMain>
//   </RecordLayout>

export type RecordLanguage = "fr" | "en"

export interface RecordLayoutWords {
  /** The sidebar's landmark name. */
  properties: string
  /** The fold's heading under 1024px. */
  details: string
}

export const RECORD_LAYOUT_WORDS: Record<RecordLanguage, RecordLayoutWords> = {
  fr: { properties: "Propriétés", details: "Détails" },
  en: { properties: "Properties", details: "Details" },
}

const WIDE = "(min-width: 1024px)"
const MID = "(min-width: 768px)"

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

function useMedia(query: string): boolean {
  return React.useSyncExternalStore(
    (listener) => {
      if (typeof window === "undefined" || !window.matchMedia) return () => {}
      const list = window.matchMedia(query)
      list.addEventListener("change", listener)
      return () => list.removeEventListener("change", listener)
    },
    () => (typeof window === "undefined" || !window.matchMedia ? false : window.matchMedia(query).matches),
    () => false,
  )
}

const RecordLayout = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
  <div ref={ref} data-slot="record-layout" className={cn("ud-record", className)} {...props} />
))
RecordLayout.displayName = "RecordLayout"

const RecordHeader = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(({ className, ...props }, ref) => (
  <header ref={ref} data-slot="record-header" className={cn("ud-record-header", className)} {...props} />
))
RecordHeader.displayName = "RecordHeader"

const RecordMain = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
  <div ref={ref} data-slot="record-main" className={cn("ud-record-main", className)} {...props} />
))
RecordMain.displayName = "RecordMain"

export interface RecordSidebarProps extends React.HTMLAttributes<HTMLElement> {
  /** Open under 1024px, controlled; by default open from 768px and closed under it. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  lang?: RecordLanguage
  words?: Partial<RecordLayoutWords>
}

const RecordSidebar = React.forwardRef<HTMLElement, RecordSidebarProps>(
  ({ children, className, lang, onOpenChange, open: openProp, words: wordProps, ...props }, ref) => {
    const node = React.useRef<HTMLElement | null>(null)
    const setRefs = React.useCallback(
      (element: HTMLElement | null) => {
        node.current = element
        if (typeof ref === "function") ref(element)
        else if (ref) ref.current = element
      },
      [ref],
    )
    const [language, setLanguage] = React.useState<RecordLanguage>(lang ?? "fr")
    useIsomorphicLayoutEffect(() => {
      if (lang) return setLanguage(lang)
      const found = node.current?.closest("[lang]")?.getAttribute("lang") ?? document.documentElement.lang
      setLanguage(/^en\b/i.test(found ?? "") ? "en" : "fr")
    }, [lang])
    const words = { ...RECORD_LAYOUT_WORDS[language], ...wordProps }

    const wide = useMedia(WIDE)
    const mid = useMedia(MID)
    const tier = wide ? "wide" : mid ? "mid" : "phone"
    const [own, setOwn] = React.useState(() => tier !== "phone")
    // The default for each width: a person's fold holds until the width crosses 768 or 1024.
    const lastTier = React.useRef(tier)
    useIsomorphicLayoutEffect(() => {
      if (lastTier.current === tier) return
      lastTier.current = tier
      setOwn(tier !== "phone")
    }, [tier])
    const open = wide || (openProp ?? own)

    return (
      <aside
        ref={setRefs}
        data-slot="record-sidebar"
        aria-label={words.properties}
        className={cn("ud-record-side", className)}
        {...props}
      >
        <Disclosure
          summary={words.details}
          open={open}
          onOpenChange={(next) => {
            if (wide) return
            if (openProp === undefined) setOwn(next)
            onOpenChange?.(next)
          }}
        >
          <div data-slot="record-sidebar-body">{children}</div>
        </Disclosure>
      </aside>
    )
  },
)
RecordSidebar.displayName = "RecordSidebar"

export { RecordHeader, RecordLayout, RecordMain, RecordSidebar }
