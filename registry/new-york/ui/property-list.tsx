"use client"

import * as React from "react"
import { Lock } from "lucide-react"

import { Disclosure } from "@/components/ui/disclosure"
import { RelativeTime, type RelativeTimeProps } from "@/components/ui/relative-time"
import { Search } from "@/components/ui/search"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

// PropertyList (wave 4, roadmap spec 13, D-97 proposed): a record's properties, in its sidebar or a
// peek, each a label over the value a person changes in place.
// - A <dl>: each label 12/16 muted over its value; the value is the child control, a full-width
//   ghost trigger 32 high on a mouse (44 on touch and under 768px), its text 14/20. A Picker with
//   trigger="ghost", an EditableText, or the plain text of a read-only value.
// - An empty value names its action ("Ajouter une échéance"), never a dash: the control's own
//   placeholder, or `empty` on a read-only one.
// - readOnly="<reason>": plain text, no hover, and a lock, a 24px ghost button (44 on touch and under
//   768px) named "Pourquoi verrouillé", whose Tooltip says the reason on hover and keyboard focus. A
//   press shows the reason under the value too, since a Tooltip never opens on touch (slice's reading).
// - Past 12 properties a Search field filters them by label ("Aucune propriété ne correspond").
// - PropertyGroup: a heading that folds its properties away, through Disclosure; open while a search
//   runs.
// - PropertyFoot: "Créée il y a 3 jours par Jules · Modifiée hier", each time a focusable
//   RelativeTime, since it is the only date shown: a Tab stop and a Tooltip with the whole date on a
//   mouse from 768px. On touch and under 768px a Tooltip never opens and a 16px line is no target
//   (ban 20), so the time is text there, its whole date still in its accessible text (slice's reading).
// - Names: each value's control is named by its label and its value. Property hands its label's id
//   down (usePropertyField): EditableText points aria-labelledby at it, a Picker takes the label.
// - Not a card (D-71): no box, no row lines (D-70), space between the properties.
//
//   <PropertyList>
//     <Property label="Statut"><Picker trigger="ghost" label="Statut" … /></Property>
//     <Property label="Facture" readOnly="Émise : elle change dans Invoice Ninja.">F-1042</Property>
//     <PropertyFoot created={job.createdAt} createdBy="Jules" updated={job.updatedAt} />
//   </PropertyList>

export type PropertyLanguage = "fr" | "en"

export interface PropertyListWords {
  /** The search's name and placeholder. */
  search: string
  /** Said and shown when the search finds no property. */
  noMatch: string
  /** The lock's name. */
  locked: string
  /** The foot's words: "Créée", "Modifiée", "par Jules", and what joins them. */
  created: string
  updated: string
  by: (name: string) => string
}

export const PROPERTY_LIST_WORDS: Record<PropertyLanguage, PropertyListWords> = {
  fr: {
    search: "Filtrer les propriétés",
    noMatch: "Aucune propriété ne correspond",
    locked: "Pourquoi verrouillé",
    created: "Créée",
    updated: "Modifiée",
    by: (name) => `par ${name}`,
  },
  en: {
    search: "Filter properties",
    noMatch: "No property matches",
    locked: "Why it is locked",
    created: "Created",
    updated: "Updated",
    by: (name) => `by ${name}`,
  },
}

/** A list shows its search past this many properties. */
export const PROPERTY_SEARCH_FROM = 13

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

/** The language of the nearest lang, else <html lang>: English only when it starts with "en". */
function useLanguage(node: React.RefObject<Element | null>, lang?: PropertyLanguage): PropertyLanguage {
  const [language, setLanguage] = React.useState<PropertyLanguage>(lang ?? "fr")
  useIsomorphicLayoutEffect(() => {
    if (lang) return setLanguage(lang)
    const found = node.current?.closest("[lang]")?.getAttribute("lang") ?? document.documentElement.lang
    setLanguage(/^en\b/i.test(found ?? "") ? "en" : "fr")
  }, [lang])
  return language
}

/** Lower case with the accents taken off, so "echeance" finds "Échéance". */
const fold = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
const matches = (label: string, query: string) => fold(label).includes(fold(query.trim()))

// The search runs through a context, so a Property inside a group hides itself too.
const QueryContext = React.createContext("")

interface PropertyField {
  /** The id of the property's label (its <dt>): a control points aria-labelledby at it. */
  labelId: string
  /** The label's text, for a control that takes a label prop (Picker). */
  label: string
}
const FieldContext = React.createContext<PropertyField | null>(null)

/** The property around a control: its label's id and text, or null outside a Property. */
export function usePropertyField(): PropertyField | null {
  return React.useContext(FieldContext)
}

/** Every Property label inside these children, through groups and fragments. */
function labelsIn(children: React.ReactNode): string[] {
  return React.Children.toArray(children).flatMap((child) => {
    if (!React.isValidElement<{ label?: unknown; children?: React.ReactNode }>(child)) return []
    if (child.type === Property && typeof child.props.label === "string") return [child.props.label]
    if (child.type === PropertyGroup || child.type === React.Fragment) return labelsIn(child.props.children)
    return []
  })
}

export interface PropertyListProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The search over the labels: by default past 12 properties. */
  search?: boolean
  lang?: PropertyLanguage
  words?: Partial<PropertyListWords>
}

const PropertyList = React.forwardRef<HTMLDivElement, PropertyListProps>(
  ({ children, className, lang, search, words: wordProps, ...props }, ref) => {
    const node = React.useRef<HTMLDivElement | null>(null)
    const setRefs = React.useCallback(
      (element: HTMLDivElement | null) => {
        node.current = element
        if (typeof ref === "function") ref(element)
        else if (ref) ref.current = element
      },
      [ref],
    )
    const language = useLanguage(node, lang)
    const words = { ...PROPERTY_LIST_WORDS[language], ...wordProps }
    const [query, setQuery] = React.useState("")
    const labels = labelsIn(children)
    const searchable = search ?? labels.length >= PROPERTY_SEARCH_FROM
    const active = searchable ? query : ""
    const none = active.trim() !== "" && !labels.some((label) => matches(label, active))

    // Properties side by side in the children share one <dl>; a group or a foot stands on its own.
    const blocks: React.ReactNode[] = []
    let run: React.ReactNode[] = []
    const close = () => {
      if (run.length === 0) return
      blocks.push(
        <dl key={`dl-${blocks.length}`} data-slot="property-items" className="m-0 grid grid-cols-[minmax(0,1fr)] gap-3">
          {run}
        </dl>,
      )
      run = []
    }
    React.Children.toArray(children).forEach((child) => {
      if (React.isValidElement(child) && child.type === Property) run.push(child)
      else {
        close()
        blocks.push(child)
      }
    })
    close()

    return (
      <div ref={setRefs} data-slot="property-list" className={cn("grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4", className)} {...props}>
        {searchable ? <Search label={words.search} value={query} onValueChange={setQuery} /> : null}
        <QueryContext.Provider value={active}>{blocks}</QueryContext.Provider>
        {searchable ? (
          <p
            role="status"
            data-slot="property-no-match"
            className="m-0 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)] empty:hidden"
          >
            {none ? words.noMatch : ""}
          </p>
        ) : null}
      </div>
    )
  },
)
PropertyList.displayName = "PropertyList"

export interface PropertyGroupProps extends Omit<React.HTMLAttributes<HTMLElement>, "onToggle"> {
  /** The group's heading, which folds it. */
  heading: React.ReactNode
  /** Open at first; true by default. */
  defaultOpen?: boolean
}

const PropertyGroup = React.forwardRef<HTMLDetailsElement, PropertyGroupProps>(
  ({ children, className, defaultOpen = true, heading, ...props }, ref) => {
    const query = React.useContext(QueryContext)
    const [open, setOpen] = React.useState(defaultOpen)
    const searching = query.trim() !== ""
    if (searching && !labelsIn(children).some((label) => matches(label, query))) return null
    return (
      <Disclosure
        ref={ref}
        data-slot="property-group"
        summary={heading}
        summaryClassName="text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)]"
        open={searching || open}
        onOpenChange={(next) => {
          if (!searching) setOpen(next)
        }}
        // Pulled out by the fold's own inset, so its heading and its labels line up with the others:
        // css/components.css (.ud-disclosure[data-slot="property-group"]), as .ud-disclosure's own
        // margin is unlayered and beats a utility here.
        className={className}
        {...props}
      >
        <dl data-slot="property-items" className="m-0 grid grid-cols-[minmax(0,1fr)] gap-3">
          {children}
        </dl>
      </Disclosure>
    )
  },
)
PropertyGroup.displayName = "PropertyGroup"

export interface PropertyProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The property's name, over its value. */
  label: string
  /** Read-only, with the reason the lock gives: plain text, no hover. */
  readOnly?: string
  /** What an empty read-only value says, naming what would fill it. Never a dash. */
  empty?: string
  lang?: PropertyLanguage
  words?: Partial<PropertyListWords>
}

/** Words, not a control: a string, a number, or several of them with inline marks. */
const isText = (value: React.ReactNode): boolean =>
  typeof value === "string" ||
  typeof value === "number" ||
  (Array.isArray(value) && value.some((part) => typeof part === "string" || typeof part === "number"))

const isEmpty = (value: React.ReactNode) =>
  value === null || value === undefined || value === false || (typeof value === "string" && value.trim() === "")

const Property = React.forwardRef<HTMLDivElement, PropertyProps>(
  ({ children, className, empty, label, lang, readOnly, words: wordProps, ...props }, ref) => {
    const query = React.useContext(QueryContext)
    const node = React.useRef<HTMLDivElement | null>(null)
    const setRefs = React.useCallback(
      (element: HTMLDivElement | null) => {
        node.current = element
        if (typeof ref === "function") ref(element)
        else if (ref) ref.current = element
      },
      [ref],
    )
    const language = useLanguage(node, lang)
    const words = { ...PROPERTY_LIST_WORDS[language], ...wordProps }
    const id = React.useId()
    const labelId = `${id}-label`
    const valueId = `${id}-value`
    const reasonId = `${id}-reason`
    const field = React.useMemo(() => ({ labelId, label }), [labelId, label])
    const [told, setTold] = React.useState(false)
    if (query.trim() !== "" && !matches(label, query)) return null

    const blank = isEmpty(children)
    return (
      <div ref={setRefs} data-slot="property" data-readonly={readOnly ? "" : undefined} className={cn("grid min-w-0 gap-1", className)} {...props}>
        <dt
          id={labelId}
          data-slot="property-label"
          className="m-0 text-[length:var(--text-xs,0.75rem)] leading-[var(--text-xs-leading,1rem)] text-[var(--muted-foreground)]"
        >
          {label}
        </dt>
        <dd data-slot="property-value" className="m-0 min-w-0 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--foreground)]">
          <FieldContext.Provider value={field}>
            {readOnly ? (
              <>
                <span className="flex min-h-[var(--control-height)] items-center gap-1">
                  <span id={valueId} className={cn("min-w-0 flex-1 [overflow-wrap:anywhere]", blank && "text-[var(--muted-foreground)]")}>
                    {blank ? empty : children}
                  </span>
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <button
                          type="button"
                          data-slot="property-lock"
                          aria-label={words.locked}
                          aria-expanded={told}
                          aria-controls={reasonId}
                          onClick={() => setTold((shown) => !shown)}
                          className="relative inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius)] text-[var(--muted-foreground)] transition-[background-color,color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] hover:bg-[var(--interactive-hover)] hover:text-[var(--foreground)] active:bg-[var(--interactive-pressed)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[calc(var(--focus-ring-width,2px)*-1)] focus-visible:outline-[color:var(--interactive-focus)] md:pointer-fine:size-6 [&_svg]:size-3.5"
                        >
                          <Lock aria-hidden="true" />
                        </button>
                      }
                    />
                    <TooltipContent>{readOnly}</TooltipContent>
                  </Tooltip>
                </span>
                <span
                  id={reasonId}
                  data-slot="property-reason"
                  hidden={!told}
                  className="block text-[length:var(--text-xs,0.75rem)] leading-[var(--text-xs-leading,1rem)] text-[var(--muted-foreground)]"
                >
                  {readOnly}
                </span>
              </>
            ) : blank && empty ? (
              <span data-slot="property-empty" className="flex min-h-[var(--control-height)] items-center text-[var(--muted-foreground)]">
                {empty}
              </span>
            ) : isText(children) ? (
              // A fact in plain words takes the controls' height, so the values line up down the list.
              <span data-slot="property-text" className="flex min-h-[var(--control-height)] items-center">
                <span className="min-w-0 [overflow-wrap:anywhere]">{children}</span>
              </span>
            ) : (
              children
            )}
          </FieldContext.Provider>
        </dd>
      </div>
    )
  },
)
Property.displayName = "Property"

export interface PropertyFootProps extends React.HTMLAttributes<HTMLParagraphElement> {
  /** When the record was made, and by whom. */
  created?: RelativeTimeProps["value"]
  createdBy?: string
  /** When it last changed, and by whom. */
  updated?: RelativeTimeProps["value"]
  updatedBy?: string
  /** Now, for a page that renders the same on any day; the clock by default. */
  now?: RelativeTimeProps["now"]
  zone?: string
  lang?: PropertyLanguage
  words?: Partial<PropertyListWords>
}

// Where a pointer can hover and the controls are 32px: the foot's times are Tab stops there.
const FINE = "(min-width: 768px) and (pointer: fine)"
function useFinePointer(): boolean {
  return React.useSyncExternalStore(
    (listener) => {
      if (typeof window === "undefined" || !window.matchMedia) return () => {}
      const list = window.matchMedia(FINE)
      list.addEventListener("change", listener)
      return () => list.removeEventListener("change", listener)
    },
    () => (typeof window === "undefined" || !window.matchMedia ? false : window.matchMedia(FINE).matches),
    () => false,
  )
}

const PropertyFoot = React.forwardRef<HTMLParagraphElement, PropertyFootProps>(
  ({ children, className, created, createdBy, lang, now, updated, updatedBy, words: wordProps, zone, ...props }, ref) => {
    const node = React.useRef<HTMLParagraphElement | null>(null)
    const setRefs = React.useCallback(
      (element: HTMLParagraphElement | null) => {
        node.current = element
        if (typeof ref === "function") ref(element)
        else if (ref) ref.current = element
      },
      [ref],
    )
    const language = useLanguage(node, lang)
    const words = { ...PROPERTY_LIST_WORDS[language], ...wordProps }
    const fine = useFinePointer()
    const part = (word: string, at: RelativeTimeProps["value"], who?: string) => (
      <span className="whitespace-nowrap">
        {word} <RelativeTime value={at} now={now} zone={zone} lang={language} focusable={fine} />
        {who ? ` ${words.by(who)}` : null}
      </span>
    )
    return (
      <p
        ref={setRefs}
        data-slot="property-foot"
        className={cn(
          "m-0 flex flex-wrap gap-x-1 text-[length:var(--text-xs,0.75rem)] leading-[var(--text-xs-leading,1rem)] text-[var(--muted-foreground)]",
          className,
        )}
        {...props}
      >
        {created !== undefined ? part(words.created, created, createdBy) : null}
        {created !== undefined && updated !== undefined ? (
          <span aria-hidden="true" className="whitespace-nowrap">
            ·
          </span>
        ) : null}
        {updated !== undefined ? part(words.updated, updated, updatedBy) : null}
        {children}
      </p>
    )
  },
)
PropertyFoot.displayName = "PropertyFoot"

export { Property, PropertyFoot, PropertyGroup, PropertyList }
