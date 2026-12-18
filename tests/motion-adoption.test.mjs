import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

// The adoption floor.
//
// v1.4.0 published a motion token layer that was correct, tested, tagged - and
// consumed by two of twenty-four components. Everything else hardcoded its own
// values. A token layer nobody consumes is indistinguishable from no token
// layer, and no test in this repository could tell the difference.
//
// This file is that test. It fails when a published motion token loses its
// consumers, and when a component reintroduces a raw duration or curve.

const root = process.cwd()
const css = fs.readFileSync(path.join(root, "dist/tokens.css"), "utf8")
const uiDir = path.join(root, "registry/new-york/ui")
const sources = Object.fromEntries(
  fs.readdirSync(uiDir).filter((f) => f.endsWith(".tsx")).map((f) => [f, fs.readFileSync(path.join(uiDir, f), "utf8")]),
)
const allSource = Object.values(sources).join("\n")

// Fail-closed: a token with no registry consumer needs a reason recorded here,
// not silence. Adding a name to this map is a deliberate act a reviewer can see.
const EXEMPT = {
  "--motion-duration-slow": "route transitions and shared-element morphs are an application concern; no registry component owns one",
  // Wave 2 slice 1: popover.tsx's open and close transitions read --motion-easing-enter and -exit.
  // Wave 2 slice 3: the dialog, sheet, drawer and toast motion reads --motion-duration-standard
  // (W2-19, W2-21, W2-22), and tooltip.tsx reads --motion-delay-tooltip (W2-23).
}

test("every published motion token has a registry consumer or a recorded reason", () => {
  const published = [...new Set([...css.matchAll(/(--motion-[a-z0-9-]+):/g)].map((m) => m[1]))]
  assert.ok(published.length >= 12, `expected the full motion family, found ${published.length}`)
  const orphans = published.filter((name) => !allSource.includes(name) && !(name in EXEMPT))
  assert.deepEqual(orphans, [], `published with no consumer and no recorded reason: ${orphans.join(", ")}`)
})

test("no exemption outlives its usefulness", () => {
  const consumed = Object.keys(EXEMPT).filter((name) => allSource.includes(name))
  assert.deepEqual(consumed, [], `now consumed - delete the exemption: ${consumed.join(", ")}`)
})

const RAW_MOTION = [
  [/\bduration-\[?\d/, "a raw duration utility"],
  [/\bdelay-\[?\d/, "a raw delay utility"],
  [/\bease-(?:linear|in|out|in-out)\b/, "a raw easing utility"],
  [/cubic-bezier\(/, "a raw cubic-bezier curve"],
  [/transitionDuration:\s*["'`]\d/, "a raw transitionDuration value"],
  [/animation-duration:\s*\d/, "a raw animation-duration value"],
]

test("no registry component declares a raw duration or easing", () => {
  for (const [file, source] of Object.entries(sources)) {
    for (const [pattern, what] of RAW_MOTION) {
      assert.doesNotMatch(source, pattern, `${file} contains ${what}; use a --motion-* role`)
    }
  }
})

test("every transition in the registry names its duration token", () => {
  for (const [file, source] of Object.entries(sources)) {
    if (!/\btransition-/.test(source)) continue
    assert.match(
      source,
      /--motion-duration-/,
      `${file} animates without selecting a duration intent, so it inherits a framework default`,
    )
  }
})

const PRESS = /active:(?:scale-\[var\(--motion-press-scale|bg-\[var\(--interactive-pressed)/
// Anything that renders a native button or select, or a Radix part a user can press.
// A link with an href is focusable too (ContactFooter's phone and email).
const RENDERS_PRESSABLE = /<button\b|<select\b|<a\b[^>]*\bhref=|role="button"|["']button["']|Primitive\.(?:Root|Trigger|Item|Thumb|Close)\b/

// Per component, not per file: a file-level check let SelectItem ship unpressed
// because SelectTrigger in the same file had a press state.
// ponytail: components are split at React.forwardRef; a part assigned directly
// (const DialogTrigger = DialogPrimitive.Trigger) renders the consumer's own
// element, so its press state belongs to that element.
const RENDERS_PRESSABLE_JSX = /<button\b|<select\b|role="button"|["']button["']|<\w+Primitive\.(?:Root|Trigger|Item|Thumb|Close)\b/
// A wrapper that only names its slot (props, ref) => <XPrimitive.Trigger ref={ref}
// data-slot="..." {...props} /> is that same pass-through: no class of its own, so the
// press is the consumer's element's.
const PASS_THROUGH = /^React\.forwardRef<[^\n]*>\(\s*\(props, ref\) => <\w+Primitive\.\w+ ref=\{ref\} data-slot="[a-z-]+" \{\.\.\.props\} \/>,?\s*\)/
const components = Object.entries(sources).flatMap(([file, source]) =>
  source
    .split(/(?=React\.forwardRef)/)
    .slice(1)
    .map((chunk, i) => [`${file}#${i + 1}`, chunk])
    .filter(([, chunk]) => !PASS_THROUGH.test(chunk)),
)

// Fail-closed, same shape as EXEMPT: a pressable component with no press state
// needs a reason a reviewer can read, keyed file#n.
const PRESS_EXEMPT = {
  "gallery.tsx#2": "its thumbnails and arrows wear the static skin, whose press is .ud-gallery-thumbs > .ud-gallery-thumb:active and .ud-gallery .swiper-button-*:active in css/components.css, held by tests/component-css.test.mjs: one press for the React and the plain-JS gallery",
  "table.tsx#6": "TableHead's sort control is the registry Button (variant ghost), which carries its own press; type=\"button\" only keeps it from submitting a form (W1-18)",
  "popover.tsx#1": "PopoverTrigger renders the consumer's element through Base UI's render prop (the registry Button), which carries its own press; its one class is the open state's pressed fill (W2-08, D-78 proposed)",
  "menu.tsx#1": "MenuTrigger renders the consumer's element through Base UI's render prop (the registry Button), which carries its own press; its one class is the open state's pressed fill (W2-11, D-78 proposed)",
  "menu.tsx#5": "MenuItem's classes are the shared menuItemClasses, which hold the press as [&:active:not([data-disabled])]:bg-[var(--interactive-pressed)], so a disabled item does not press (W2-11)",
  "context-menu.tsx#1": "ContextMenuTrigger is the area a right click or a long press opens the menu on; the row inside it (a Pressable, a table row's checkbox and pickers) carries its own press (W2-12)",
  "combobox.tsx#4": "ComboboxItem's classes are the shared comboboxItemClasses, which hold the press on the pressed step, as menuItemClasses do (W2-13)",
  "drawer.tsx#2": "DrawerClose renders the registry Button (variant outline) through Base UI's render prop, which carries its own press (W2-22, D-80 proposed)",
  "copy-button.tsx#1": "CopyButton renders the registry Button, which carries its own press; type=\"button\" only keeps it from submitting a form (W2-29, D-83 proposed)",
  "toaster.tsx#1": "Toast's action and close are the registry Button (ghost), which carries its own press; type=\"button\" only keeps them from submitting a form (W2-19, D-77 proposed)",
  "alert.tsx#1": "Alert's dismiss is the registry Button (ghost, size icon), which carries its own press; type=\"button\" only keeps it from submitting a form (W2-33, Δ-115 proposed)",
  "list-row.tsx#2": "ListRowGroup's fold button wears the static skin, ud-list-group-toggle, whose press is .ud-list-group-toggle:active in css/components.css, held by tests/component-css.test.mjs: one press for the React and the static group (W3-05, D-86 proposed)",
  "list-row.tsx#5": "ListRow's title wears the static skin, ud-list-row-title, stretched over the row: its press is the row's, .ud-list-row:has(> .ud-list-row-title:active) on --interactive-pressed in css/components.css, held by tests/component-css.test.mjs (W3-05, D-86 proposed)",
  "pagination.tsx#1": "Pagination writes the static skin's markup inside ud-pagination: its press is .ud-pagination > a[href]:active and > button:not([aria-disabled]):active in css/components.css, held by tests/component-css.test.mjs: one press for the React and the static pagination (W3-12, D-95 proposed)",
  "search.tsx#1": "Search's clear button wears the static skin, ud-search-clear, whose press is .ud-search-clear:active on the canvas pressed step in css/components.css, held by tests/component-css.test.mjs; the field is the registry Input (W3-19, D-95 proposed)",
  "tabs.tsx#3": "TabsTrigger's track look is trackTrigger, declared just above it (so in the chunk before), which holds active:bg-[var(--interactive-pressed)] and the press scale; its underline look wears ud-link-tabs-item, whose press is .ud-link-tabs-item:active::before in css/components.css, held by tests/component-css.test.mjs (W3-21, D-92 proposed)",
  "tooltip.tsx#1": "TooltipTrigger passes through to the consumer's element (through render: the registry Button or IconButton), whose press is its own; it adds only its delay, aria-describedby and aria-keyshortcuts (W2-23, D-82 proposed; W5-12)",
  // Wave 5 slice 1.
  "tabs.tsx#1": "Tabs is the root, a <div> holding the list and the panels (Base UI's Tabs.Root inside the activation context), never pressed itself; each tab is TabsTrigger, which carries the press (W5-07, D-109 proposed)",
  // Wave 5 slice 2.
  "dialog.tsx#1": "DialogTrigger renders the consumer's element through Base UI's render prop (the registry Button), which carries its own press; it adds only its slot and nativeButton, as v4's Radix pass-through did (W5-08, Δ-225 proposed)",
  "dialog.tsx#2": "DialogClose renders the consumer's element through Base UI's render prop (the registry Button), which carries its own press; it adds only its slot and nativeButton (W5-08, Δ-225 proposed)",
  "sheet.tsx#1": "SheetTrigger renders the consumer's element through Base UI's render prop (the registry Button), which carries its own press; it adds only its slot and nativeButton (W5-08, Δ-225 proposed)",
  "sheet.tsx#2": "SheetClose renders the consumer's element through Base UI's render prop (the registry Button), which carries its own press; it adds only its slot and nativeButton (W5-08, Δ-225 proposed)",
  // Wave 5 slice 3.
  "board.tsx#2": "BoardColumn's folded strip is a button that wears the static skin, .ud-board-column[data-collapsed] [data-slot=\"board-column-toggle\"], whose press is its :active rule on --interactive-pressed in css/components.css, held by tests/component-css.test.mjs; its \"•••\" is the registry Button (W5-16, D-111 proposed)",
  "board.tsx#3": "BoardCard's title wears the static skin, ud-board-card-title, stretched over the card: its press is .ud-board-card-title:active::before on --interactive-pressed in css/components.css, held by tests/component-css.test.mjs and bin/rules.mjs PRESSED_CLASSES (W5-16, D-111 proposed)",
  // Wave 4 slice 3.
  "breadcrumbs.tsx#1": "Breadcrumbs writes the static skin's markup inside ud-breadcrumbs: its chevron's press is .ud-breadcrumbs-menu:active and its links' .ud-breadcrumbs a[href]:active in css/components.css, held by tests/component-css.test.mjs and bin/rules.mjs PRESSED_CLASSES: one press for the React and the static breadcrumbs (W4-19, D-102 proposed)",
  // v5.1.0 slice C.
  "autocomplete.tsx#1": "Autocomplete's rows (a suggestion, the retry) take the shared comboboxItemClasses, which hold the press on the pressed step, as ComboboxItem does (Δ-270 proposed)",
}

test("every interactive primitive acknowledges a press", () => {
  // Derived, not listed. The hand-kept list this replaced never named slider or
  // table, which is how both shipped without anyone noticing.
  const pressable = components.filter(([, chunk]) => RENDERS_PRESSABLE_JSX.test(chunk))
  assert.ok(pressable.length >= 9, `expected the interactive primitives, found ${pressable.length}`)
  const unpressed = pressable.filter(([id, chunk]) => !(id in PRESS_EXEMPT) && !PRESS.test(chunk)).map(([id]) => id)
  assert.deepEqual(unpressed, [], `no pressed state - the single most commonly missing thing in machine-written UI: ${unpressed.join(", ")}`)
})

test("no press exemption outlives its usefulness", () => {
  const stale = Object.keys(PRESS_EXEMPT).filter((id) => !components.some(([key, chunk]) => key === id && !PRESS.test(chunk)))
  assert.deepEqual(stale, [], `now pressed or gone - delete the exemption: ${stale.join(", ")}`)
})

// A press scale has to ease, not snap. Tailwind 3 compiles `scale-*` to `transform`;
// Tailwind 4 compiles it to the individual `scale` property, which a `transform`
// transition does not cover, so every arbitrary `transition-[transform,...]` list
// pressed with a jump in a Tailwind 4 consumer. The class string that holds the press
// scale names a transition covering both properties, or a utility that covers both in
// both versions (`transition`, `transition-all`, `transition-transform`).
// Any variant chain that reads :active: `active:`, `group-active:`, `has-[select:active]:`.
const PRESS_SCALE = /(?:^|\s)\S*active\S*:scale-\[var\(--motion-press-scale/
const COVERS_SCALE = (classes) => {
  if (/(?:^|\s)transition(?:-all|-transform)?(?=\s|$)/.test(classes)) return true
  return [...classes.matchAll(/(?:^|\s)transition-\[([^\]\s]+)\]/g)].some(([, list]) => {
    const properties = list.split(",")
    return properties.includes("all") || (properties.includes("transform") && properties.includes("scale"))
  })
}
const exampleDir = path.join(root, "examples")
const pressSources = {
  ...sources,
  ...Object.fromEntries(
    fs.readdirSync(exampleDir).filter((f) => f.endsWith(".tsx")).map((f) => [`examples/${f}`, fs.readFileSync(path.join(exampleDir, f), "utf8")]),
  ),
}
const classStrings = (source) => [...source.matchAll(/"([^"\n]*)"|`([^`]*)`/g)].map((m) => m[1] ?? m[2])

function snappingPresses(files) {
  return Object.entries(files).flatMap(([file, source]) =>
    classStrings(source).filter((s) => PRESS_SCALE.test(s) && !COVERS_SCALE(s)).map((s) => `${file}: ${s.match(/\S*transition\S*/)?.[0] ?? "no transition"}`),
  )
}

test("a press scale eases in Tailwind 3 and 4: its transition covers transform and scale", () => {
  const pressing = Object.values(pressSources).flatMap(classStrings).filter((s) => PRESS_SCALE.test(s))
  assert.ok(pressing.length >= 10, `expected the press-scaled controls, found ${pressing.length}`)
  assert.deepEqual(snappingPresses(pressSources), [], "a press scale whose transition misses `scale` (Tailwind 4) or `transform` (Tailwind 3) snaps")
})

test("the press-scale check catches the Tailwind 4 mismatch it exists for", () => {
  const snapping = 'className="transition-[transform,background-color] duration-[var(--motion-duration-instant)] active:scale-[var(--motion-press-scale)]"'
  const easing = 'className="transition-[transform,scale,background-color] duration-[var(--motion-duration-instant)] active:scale-[var(--motion-press-scale)]"'
  const groupSnapping = 'className="transition-[scale] group-active:scale-[var(--motion-press-scale)]"'
  assert.equal(snappingPresses({ "snapping.tsx": snapping }).length, 1)
  assert.equal(snappingPresses({ "group.tsx": groupSnapping }).length, 1, "scale alone leaves Tailwind 3, which scales through transform, snapping")
  const hasSnapping = 'className="transition-[transform] has-[select:active]:scale-[var(--motion-press-scale)]"'
  assert.equal(snappingPresses({ "has.tsx": hasSnapping }).length, 1, "a press read through :has() is a press")
  assert.deepEqual(snappingPresses({ "easing.tsx": easing, "utility.tsx": 'className="transition-transform active:scale-[var(--motion-press-scale-subtle)]"' }), [])
})

test("press styling implies a focusable element", () => {
  // A pressed state on something no keyboard can reach says "click me" and
  // offers no way to do it. Clickable rows and cards are Pressable. A ring drawn on a
  // part whose focused element sits inside it, has-[:focus-visible]: (Base UI's slider
  // thumb holds its range input, W5-07), is focus-visible treatment too.
  const unreachable = Object.keys(sources).filter(
    (file) => PRESS.test(sources[file]) && !(/focus-visible\]?:/.test(sources[file]) && RENDERS_PRESSABLE.test(sources[file])),
  )
  assert.deepEqual(unreachable, [], `press styling with no focusable control and focus-visible treatment: ${unreachable.join(", ")}`)
})

test("focus rings use focus-visible, never focus", () => {
  // :focus fires on mouse click too, so the ring flashes on every press.
  const offenders = Object.keys(sources).filter((file) => /(?<![\w-])focus:(?:ring|outline)/.test(sources[file]))
  assert.deepEqual(offenders, [], `focus: where the system requires focus-visible: ${offenders.join(", ")}`)
})
