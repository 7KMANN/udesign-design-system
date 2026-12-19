"use client"

import * as React from "react"
import { Check, MoreHorizontal, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { IconButton } from "@/components/ui/icon-button"
import { Input } from "@/components/ui/input"
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { watchOverflowEdges } from "@/components/ui/overflow-edges"
import type { ViewStateApi } from "@/components/ui/use-view-state"
import { cn } from "@/lib/utils"

// ViewTabs (wave 3, W3-27, D-91 proposed): a list's saved views as link tabs in a nav named "Views".
// Each tab is an <a href="?view=id">, aria-current="page" on the active one, so a middle click opens
// a view in a new tab; a plain click switches in place (useViewState's select, which pushes an entry).
// The look is plan 3.8's underline tabs: 32 items (44 on touch and under 768px) on a 44 bar with a
// hairline at its foot, the current tab a 2px selected bar and a 600 label whose width is reserved,
// never the accent. A view with unsaved changes shows a 6px dot after its name, with hidden words
// for a screen reader, and one ghost "Save view" shows. "•••" acts on the active view; "+" makes a
// new one from the working state. Views past the width scroll sideways, the active one kept in view
// (the "More (n)" menu is the plan's cut line); the end that hides views fades over --space-8
// (v5.2.0, P-09: overflow-edges.ts marks it), so a cut name reads as more to come. Storage is the
// product's (ViewStore).

export interface ViewTabsWords {
  nav: string
  unsaved: string
  save: string
  more: string
  saveShared: string
  saveAsNew: string
  discard: string
  rename: string
  duplicate: string
  setDefault: string
  isDefault: string
  remove: string
  newView: string
  name: string
  create: string
  renameView: string
  deleteTitle: (name: string) => string
  deleteDescription: string
}

export const VIEW_TABS_WORDS: Record<"fr" | "en", ViewTabsWords> = {
  fr: {
    nav: "Vues",
    unsaved: "modifications non enregistrées",
    save: "Enregistrer la vue",
    more: "Options de la vue",
    saveShared: "Enregistrer pour tout le monde",
    saveAsNew: "Enregistrer comme nouvelle vue",
    discard: "Abandonner les modifications",
    rename: "Renommer",
    duplicate: "Dupliquer",
    setDefault: "Définir par défaut",
    isDefault: "Vue par défaut",
    remove: "Supprimer",
    newView: "Nouvelle vue",
    name: "Nom de la vue",
    create: "Créer la vue",
    renameView: "Renommer la vue",
    deleteTitle: (name) => `Supprimer la vue ${name}`,
    deleteDescription: "La vue disparaît pour qui l’utilise. Rien ne change dans la liste.",
  },
  en: {
    nav: "Views",
    unsaved: "unsaved changes",
    save: "Save view",
    more: "View options",
    saveShared: "Save for everyone",
    saveAsNew: "Save as new view",
    discard: "Discard changes",
    rename: "Rename",
    duplicate: "Duplicate",
    setDefault: "Set as default",
    isDefault: "Default view",
    remove: "Delete",
    newView: "New view",
    name: "View name",
    create: "Create view",
    renameView: "Rename view",
    deleteTitle: (name) => `Delete the view ${name}`,
    deleteDescription: "The view goes for everyone who uses it. Nothing in the list changes.",
  },
}

export interface ViewTabsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** What useViewState returns. */
  views: ViewStateApi
  lang?: "fr" | "en"
  words?: Partial<ViewTabsWords>
}

/** The words' language: the nearest lang, else <html lang>; English when it starts with "en". */
function languageOf(element: Element | null): "fr" | "en" {
  const lang = element?.closest("[lang]")?.getAttribute("lang") ?? (typeof document === "undefined" ? "" : document.documentElement.lang)
  return /^en/i.test(lang ?? "") ? "en" : "fr"
}

// The tab: the control's height, 12 inline, 14/20 at 500 in the muted text; the current one in the
// body text at 600, its width reserved by a hidden bold copy (data-text), so nothing shifts. The ring
// is drawn inside, as the bar scrolls and would clip one outside.
const tabClasses = cn(
  "relative inline-flex h-[var(--control-height)] min-h-[var(--touch-target-min)] shrink-0 items-center gap-1.5 rounded-[var(--radius)] px-3 whitespace-nowrap no-underline",
  "text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] font-medium text-[var(--muted-foreground)]",
  "cursor-pointer transition-[transform,scale,background-color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] hover:bg-[var(--interactive-hover)] active:bg-[var(--interactive-pressed)] active:scale-[var(--motion-press-scale)]",
  "focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[calc(var(--focus-ring-width,2px)*-1)] focus-visible:outline-[color:var(--interactive-focus)]",
  "aria-[current=page]:font-semibold aria-[current=page]:text-[var(--foreground)]",
)

const ViewTabs = React.forwardRef<HTMLDivElement, ViewTabsProps>(({ className, lang, views, words: wordProps, ...props }, ref) => {
  const own = React.useRef<HTMLDivElement | null>(null)
  const setRefs = (node: HTMLDivElement | null) => {
    own.current = node
    if (typeof ref === "function") ref(node)
    else if (ref) ref.current = node
  }
  const [language, setLanguage] = React.useState<"fr" | "en">(lang ?? "fr")
  React.useEffect(() => setLanguage(lang ?? languageOf(own.current)), [lang])
  const words = { ...VIEW_TABS_WORDS[language], ...wordProps }

  const { view, dirty } = views
  const builtIn = view.scope === "built-in"
  const [naming, setNaming] = React.useState<null | "new" | "save-as" | "rename">(null)
  const [name, setName] = React.useState("")
  const [deleting, setDeleting] = React.useState(false)
  const nameRef = React.useRef<HTMLInputElement | null>(null)
  const moreRef = React.useRef<HTMLButtonElement | null>(null)
  const current = React.useRef<HTMLAnchorElement | null>(null)
  const nav = React.useRef<HTMLElement | null>(null)

  // The ends that hide views fade (P-09).
  React.useEffect(() => {
    if (!nav.current) return
    const watch = watchOverflowEdges(nav.current)
    return watch.stop
  }, [])

  // The active tab stays in view when the views scroll sideways.
  React.useEffect(() => {
    current.current?.scrollIntoView?.({ block: "nearest", inline: "nearest" })
  }, [view.id])

  const openNaming = (mode: "new" | "save-as" | "rename") => {
    setName(mode === "rename" ? view.name : "")
    setNaming(mode)
  }
  const submitName = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!name.trim()) return
    const ok = naming === "rename" ? await views.rename(view.id, name) : Boolean(await views.saveAsNew(name))
    if (ok) setNaming(null)
  }

  return (
    <div ref={setRefs} data-slot="view-tabs" className={cn("flex min-h-11 min-w-0 items-center gap-1", className)} {...props}>
      <nav
        ref={nav}
        aria-label={words.nav}
        data-slot="view-tabs-nav"
        className={cn(
          "flex min-w-0 self-stretch overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          "data-[overflow-end]:[mask-image:linear-gradient(to_right,black_calc(100%-var(--space-8)),transparent)]",
          "data-[overflow-start]:[mask-image:linear-gradient(to_right,transparent,black_var(--space-8))]",
          "data-[overflow-start]:data-[overflow-end]:[mask-image:linear-gradient(to_right,transparent,black_var(--space-8),black_calc(100%-var(--space-8)),transparent)]",
        )}
      >
        <ul className="m-0 flex list-none items-stretch gap-1 p-0">
          {views.views.map((item) => {
            const active = item.id === view.id
            const unsaved = views.dirtyIds.has(item.id)
            return (
              // The 2px bar of the current tab, at the foot of the item; never the accent.
              <li
                key={item.id}
                className="relative flex items-center after:pointer-events-none after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:content-[''] has-[[aria-current=page]]:after:bg-[var(--interactive-selected-border)] forced-colors:after:[forced-color-adjust:none] forced-colors:has-[[aria-current=page]]:after:bg-[Highlight]"
              >
                <a
                  ref={active ? current : undefined}
                  href={views.href(item.id)}
                  aria-current={active ? "page" : undefined}
                  // The name and the hidden words as one name: the label's box would put a space before the comma.
                  aria-label={unsaved ? `${item.name}, ${words.unsaved}` : undefined}
                  data-slot="view-tab"
                  data-view={item.id}
                  className={tabClasses}
                  onClick={(event) => {
                    // A middle click, or one with a modifier, opens the view in a new tab as a link does.
                    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                    event.preventDefault()
                    if (!active) views.select(item.id)
                  }}
                >
                  <span data-text={item.name} className="inline-flex flex-col items-center after:invisible after:h-0 after:overflow-hidden after:font-semibold after:content-[attr(data-text)]">
                    {item.name}
                  </span>
                  {unsaved ? (
                    <>
                      <span aria-hidden="true" data-slot="view-tab-dirty" className="size-1.5 shrink-0 rounded-full bg-[var(--muted-foreground)] forced-colors:bg-[CanvasText] forced-colors:[forced-color-adjust:none]" />
                      {/* Also in the link's name above; kept as text for a reader that skips aria-label on links. */}
                      <span className="sr-only">, {words.unsaved}</span>
                    </>
                  ) : null}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>

      <Menu>
        <MenuTrigger render={<Button ref={moreRef} variant="ghost" size="icon" aria-label={words.more} data-slot="view-tabs-more" className="shrink-0" />}>
          <MoreHorizontal className="size-4" aria-hidden="true" />
        </MenuTrigger>
        <MenuContent aria-label={words.more} align="start">
          {views.canSaveShared && !builtIn ? (
            <MenuItem disabled={!dirty && view.scope === "shared"} onClick={() => void views.save("shared")}>
              {words.saveShared}
            </MenuItem>
          ) : null}
          <MenuItem onClick={() => openNaming("save-as")}>{words.saveAsNew}</MenuItem>
          <MenuItem disabled={!dirty} onClick={() => views.discard()}>
            {words.discard}
          </MenuItem>
          <MenuSeparator />
          {builtIn ? null : <MenuItem onClick={() => openNaming("rename")}>{words.rename}</MenuItem>}
          <MenuItem onClick={() => void views.duplicate(view.id)}>{words.duplicate}</MenuItem>
          <MenuItem
            disabled={views.defaultId === view.id}
            icon={views.defaultId === view.id ? <Check className="size-4" /> : undefined}
            onClick={() => void views.setDefault(view.id)}
          >
            {views.defaultId === view.id ? words.isDefault : words.setDefault}
          </MenuItem>
          {builtIn ? null : (
            <>
              <MenuSeparator />
              <MenuItem variant="destructive" onClick={() => setDeleting(true)}>
                {words.remove}
              </MenuItem>
            </>
          )}
        </MenuContent>
      </Menu>

      <Popover open={naming !== null} onOpenChange={(open) => (open ? openNaming("new") : setNaming(null))}>
        <PopoverTrigger render={<IconButton variant="ghost" icon={<Plus className="size-4" aria-hidden="true" />} label={words.newView} data-slot="view-tabs-new" />} />
        <PopoverContent align="start" className="w-72" initialFocus={nameRef}>
          <form className="grid gap-3 p-1.5" onSubmit={submitName}>
            <PopoverTitle className="p-0">{naming === "rename" ? words.renameView : words.newView}</PopoverTitle>
            <Input ref={nameRef} aria-label={words.name} placeholder={words.name} value={name} onChange={(event) => setName(event.target.value)} />
            <div className="flex justify-end">
              <Button type="submit" variant="secondary" pending={views.pending} disabled={!name.trim()}>
                {naming === "rename" ? words.renameView : words.create}
              </Button>
            </div>
          </form>
        </PopoverContent>
      </Popover>

      {dirty ? (
        <Button
          variant="ghost"
          data-slot="view-tabs-save"
          className="shrink-0"
          pending={views.pending && naming === null}
          // A built-in view is only saved as new: its Save asks for a name.
          onClick={() => (builtIn ? openNaming("save-as") : void views.save())}
        >
          {words.save}
        </Button>
      ) : null}

      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={words.deleteTitle(view.name)}
        description={words.deleteDescription}
        onConfirm={async () => {
          await views.remove(view.id)
        }}
        finalFocus={() => moreRef.current}
      />
    </div>
  )
})
ViewTabs.displayName = "ViewTabs"

export { ViewTabs }
