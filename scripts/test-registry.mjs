import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"

const root = process.cwd()
const registryPath = path.join(root, "registry.json")

assert.ok(fs.existsSync(registryPath), "registry.json must exist")

const registry = JSON.parse(fs.readFileSync(registryPath, "utf8"))
const requiredItems = [
  "button",
  "badge",
  "alert",
  "card",
  "input",
  "textarea",
  "select",
  "native-select",
  "choice-group",
  "checkbox",
  "switch",
  "slider",
  "field",
  "description-list",
  "dialog",
  "sheet",
  "tooltip",
  "tabs",
  "table",
  "icon-button",
  "status-badge",
  "avatar",
  "task-check",
  "metric-card",
  "empty-state",
  "responsive-collection",
  "gallery",
  "progress-ring",
  "rolling-consistency-chip",
  "moment",
  "spinner",
  "skeleton",
  "pressable",
  "page-canvas",
  "lockup",
  "app-shell",
  "nav-item",
  "counter",
  "use-appearance",
  // v5.1.0 slice D (Δ-274): AppearanceProvider, in core.
  "appearance-provider",
  "use-overlay",
  "popover",
  "kbd",
  "menu",
  "context-menu",
  "combobox",
  "picker",
  // v5.1.0 slice C (Δ-270): Autocomplete, in core, with autocomplete-core.ts.
  "autocomplete",
  "toaster",
  "confirm-dialog",
  "drawer",
  "copy-button",
  // v5.1.0 slice F (Δ-283): the code block, in core, with copy-button.
  "code-block",
  // v5.2.0 slice s2 (Q-01): MetricGroup, in core, with card and metric-card.
  "metric-group",
  "use-selection",
  "use-shortcut",
  "list-row",
  "bulk-bar",
  // Wave 3 slice 2 (W3-09, W3-12): DataTable (not in core) and Pagination (in core).
  "pagination",
  "data-table",
  // Wave 3 slice 3 (W3-17 to W3-22): Search and LinkTabs (in core), FilterBar (not in core).
  "search",
  "link-tabs",
  "filter-bar",
  // Wave 3 slice 4 (W3-24 to W3-28, D-91 and D-93 proposed).
  "toggle-group",
  "use-view-state",
  "saved-views",
  "display-options",
  // Wave 3 slice 5 (W3-30 to W3-34, D-94 and D-95 proposed): Progress (in core), CommandMenu (not in core).
  "progress",
  "command-menu",
  // Wave 4 slice 1 (W4-06, D-99 proposed): DueDate and RelativeTime, in core, with date-core.ts.
  "due-date",
  "relative-time",
  // Wave 4 slice 2 (W4-09 to W4-16): its items here.
  "peek",
  // Wave 4 slice 3 (W4-17 to W4-21): its items here.
  // W4-17, W4-18 (D-100 proposed): DatePicker and TimeField, not in core; W4-19 (D-102): Breadcrumbs, in core.
  "date-picker",
  "time-field",
  "breadcrumbs",
  // Wave 4 slice 4 (W4-22 to W4-27; D-97, D-101 proposed): the record. PropertyList, RecordLayout,
  // Steps and Disclosure in core; EditableText and Timeline not.
  "steps",
  "disclosure",
  "property-list",
  "record-layout",
  "editable-text",
  // v5.1.0 slice B (Δ-267): CommittedInput, in core, with grid-core.ts and edit-core.ts.
  "committed-input",
  "timeline",
  // v5.1.0 slice D (Δ-276): Fold, in core. (Δ-277): Presence, by name.
  "fold",
  "presence",
  // v5.2.0 s1 (Q-06): CheckboxField, the React twin of ud-checkbox-field, in core beside Checkbox.
  "checkbox-field",
  // v5.2.0 slice 3 (Q-07): the Appearance section, in core, with appearance-core.ts.
  "appearance-settings",
  // Wave 4 slice 5 (W4-28 to W4-33): its items here.
  // Wave 5 slice 3 (W5-15, W5-16; D-111 proposed): the Board, not in core, with board-core.ts.
  "board",
  // Wave 5 slice 4 (W5-21; D-112 proposed): EditGrid, not in core, with grid-core.ts.
  "edit-grid",
  "core",
]

assert.equal(registry.$schema, "https://ui.shadcn.com/schema/registry.json")
assert.equal(registry.name, "udesign")
assert.deepEqual(
  registry.items.map((item) => item.name).sort(),
  [...requiredItems].sort(),
  "registry must expose exactly the approved public items",
)

const logoTile = "#c79f6b"
const rawColorPattern = /(?:\b(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(?:[1-9]00|50)\b)|(?:#[0-9a-f]{3,8}\b)/i
const primitivePattern = /--ud-/
const rawShadowPattern = /\bshadow-(?:sm|md|lg|xl|2xl)\b/
// Δ-10: rounded-sm/md/lg resolve through the consumer's Tailwind theme, so --radius never reaches them.
const radiusAliasPattern = /\brounded-(?:sm|md|lg|xl|2xl|3xl)\b/
const unmappedSemanticUtilityPattern = /\b(?:bg|text|border|ring)-(?:background|foreground|card|card-foreground|popover|popover-foreground|primary|primary-foreground|primary-hover|secondary|secondary-foreground|muted|muted-foreground|accent|accent-foreground|input|destructive|destructive-foreground|border)\b/

for (const item of registry.items) {
  assert.ok(item.title, `${item.name} must have a title`)
  assert.ok(item.description, `${item.name} must have a description`)
  assert.ok(item.files?.length, `${item.name} must include at least one source file`)

  for (const file of item.files) {
    const sourcePath = path.join(root, file.path)
    assert.ok(fs.existsSync(sourcePath), `${item.name} source file is missing: ${file.path}`)
    const source = fs.readFileSync(sourcePath, "utf8")
    // D-62: the logo is one image, so its tile colour is the image's own, written once in lockup.tsx. Nothing else may write a hex.
    const colourSource = file.path.endsWith("/lockup.tsx") ? source.replaceAll(logoTile, "") : source
    assert.doesNotMatch(colourSource, rawColorPattern, `${file.path} contains a raw color utility or literal`)
    assert.doesNotMatch(source, primitivePattern, `${file.path} consumes a forbidden UDesign primitive`)
    assert.doesNotMatch(source, rawShadowPattern, `${file.path} contains a raw elevation utility`)
    assert.doesNotMatch(source, radiusAliasPattern, `${file.path} uses a Tailwind radius alias; use rounded-[var(--radius*)]`)
    // Tailwind 3 reads shadow-[var(...)] as a shadow colour, so no elevation renders.
    assert.doesNotMatch(source, /\bshadow-\[var\(/, `${file.path} uses shadow-[var(...)]; use [box-shadow:var(--shadow-N)]`)
    assert.doesNotMatch(source, unmappedSemanticUtilityPattern, `${file.path} relies on an uninstalled Tailwind theme alias`)
    assert.match(file.target, /^components\/ui\//, `${file.path} must install under components/ui`)
  }
}

// Review I3: an item that uses another names it as @udesign/<name>, so shadcn takes it from the
// release the consumer's namespace points at. A URL here pins one release for good: six did, to
// v1.3.0 through v1.5.0, and adding alert over a current badge put the v1.3.0 badge back.
const itemNames = new Set(registry.items.map((item) => item.name))
for (const item of registry.items) {
  const own = new Set(item.files.map((file) => path.basename(file.path).replace(/\.tsx?$/, "")))
  const named = new Set()
  for (const dependency of item.registryDependencies ?? []) {
    if (dependency === "utils") continue
    const name = /^@udesign\/([a-z-]+)$/.exec(dependency)?.[1]
    assert.ok(name && itemNames.has(name), `${item.name} depends on ${dependency}; name another item as @udesign/<name>`)
    named.add(name)
  }
  for (const file of item.files) {
    const source = fs.readFileSync(path.join(root, file.path), "utf8")
    for (const [, used] of source.matchAll(/from "@\/components\/ui\/([a-z-]+)"/g)) {
      assert.ok(own.has(used) || named.has(used), `${item.name} imports ${used} without naming @udesign/${used}`)
    }
  }
}

const files = Object.fromEntries(
  registry.items.flatMap((item) =>
    item.files.map((file) => [path.basename(file.path), fs.readFileSync(path.join(root, file.path), "utf8")]),
  ),
)

assert.match(files["badge.tsx"], /export type UDesignTone/)
assert.match(files["badge.tsx"], /export interface BadgeProps/)
assert.match(files["badge.tsx"], /tone\?: UDesignTone/)
assert.match(files["status-badge.tsx"], /export interface StatusBadgeProps/)
assert.match(files["avatar.tsx"], /export interface AvatarProps/)
assert.match(files["task-check.tsx"], /export interface TaskCheckProps/)
assert.match(files["icon-button.tsx"], /export interface IconButtonProps/)
assert.match(files["icon-button.tsx"], /label: string/)
assert.match(files["metric-card.tsx"], /export interface MetricCardProps/)
assert.match(files["responsive-collection.tsx"], /export interface ResponsiveCollectionProps/)
assert.match(files["dialog.tsx"], /w-\[var\(--dialog-inline-size-mobile\)\]/)
assert.match(files["dialog.tsx"], /max-h-\[var\(--dialog-block-size-max\)\]/)
assert.match(files["table.tsx"], /overflow-x-auto/)
assert.match(files["table.tsx"], /min-h-\[var\(--touch-target-min\)\]/)
assert.match(files["table.tsx"], /aria-label=\{scrollLabel\}/)
assert.doesNotMatch(files["button.tsx"], /min-h-0/)
assert.match(files["tabs.tsx"], /TabsPrimitive\.Tab\b[\s\S]*?min-h-\[var\(--touch-target-min\)\]/)
assert.match(files["select.tsx"], /const scrollArrowClasses = "[^"]*min-h-\[var\(--touch-target-min\)\]/)
assert.match(files["select.tsx"], /SelectPrimitive\.ScrollUpArrow[\s\S]*?scrollArrowClasses/)
assert.match(files["select.tsx"], /SelectPrimitive\.ScrollDownArrow[\s\S]*?scrollArrowClasses/)

for (const clientFile of ["appearance-settings.tsx", "select.tsx", "choice-group.tsx", "gallery.tsx", "checkbox.tsx", "checkbox-field.tsx", "switch.tsx", "slider.tsx", "dialog.tsx", "sheet.tsx", "tooltip.tsx", "tabs.tsx", "nav-item.tsx", "use-appearance.ts", "use-overlay.tsx", "popover.tsx", "kbd.tsx", "menu.tsx", "context-menu.tsx", "combobox.tsx", "picker.tsx", "toaster.tsx", "confirm-dialog.tsx", "drawer.tsx", "copy-button.tsx", "due-date.tsx", "relative-time.tsx"]) {
  assert.match(files[clientFile], /^"use client"\r?\n/, `${clientFile} must preserve its App Router client boundary`)
}

// Review M7: a reference screen is copied into App Router apps as is, so one that holds state or a
// handler declares the client boundary as its first statement, after its header comments.
for (const example of fs.readdirSync(path.join(root, "examples")).filter((f) => f.endsWith(".tsx"))) {
  const source = fs.readFileSync(path.join(root, "examples", example), "utf8")
  if (!/\buse(?:State|Effect|LayoutEffect|Reducer|Ref)\(|\son[A-Z]\w*=\{/.test(source)) continue
  const first = source.replace(/^(?:\s*\/\/[^\n]*\n|\s*\/\*[\s\S]*?\*\/)*/, "").trimStart()
  assert.ok(first.startsWith('"use client"'), `examples/${example} holds state or a handler, so its first statement must be "use client"`)
}

// The root's own class list (its ref cast holds a ">", so read up to the class string's end).
const checkboxRoot = files["checkbox.tsx"].match(/<CheckboxPrimitive\.Root[\s\S]*?className=\{cn\("[^"]*"/)?.[0] ?? ""
const switchRoot = files["switch.tsx"].match(/<SwitchPrimitive\.Root[\s\S]*?className=\{cn\("[^"]*"/)?.[0] ?? ""
assert.match(checkboxRoot, /size-\[var\(--touch-target-min\)\]/)
assert.match(switchRoot, /h-\[var\(--touch-target-min\)\]/)

// Regression guards for the GlobalVision UI-sweep upstream bug patches (v1.3.1).
// D-69 (W1-21): one height. Every size reads --control-height (32 on a mouse from md in operations,
// 44 on touch and below md), so compact only narrows the padding and the icon
// size is a square; min-h holds the touch floor. The tokens move the height, never a size prop.
for (const size of ["compact", "default", "icon"]) {
  const sizes = files["button.tsx"].slice(files["button.tsx"].indexOf("const buttonSizes"))
  const classes = sizes.match(new RegExp(`\\n  ${size}: "([^"]*)"`))?.[1] ?? ""
  assert.match(classes, /(?:^| )(?:h|size)-\[var\(--control-height\)\]/, `Button size ${size} must read --control-height`)
  assert.match(classes, /min-h-\[var\(--touch-target-min\)\]/, `Button size ${size} must hold the touch floor`)
  assert.doesNotMatch(classes, /--control-height-compact|text-\[length/, `Button size ${size}: one height and one label size`)
}
// D-73: a pending Button keeps focus. It is aria-disabled, never disabled by pending, and ignores
// the click itself; its spinner waits --motion-delay-indicator.
assert.doesNotMatch(files["button.tsx"], /disabled=\{[^}]*pending/, "pending must not set disabled: the button would lose focus")
assert.match(files["button.tsx"], /aria-disabled(?:=\{|": )busy/)
assert.match(files["button.tsx"], /delay-\[var\(--motion-delay-indicator\)\]/)
assert.doesNotMatch(files["button.tsx"], /hover:opacity/, "destructive hover reads --destructive-hover, never a fade")
assert.match(files["button.tsx"], /hover:bg-\[var\(--secondary-hover\)\] active:bg-\[var\(--secondary-pressed\)\]/)
// D-69 (W1-10): the toolbar no longer forces its children compact. On a mouse from md every
// operations control is already 32px; touch and phones keep 44 (ban 20).
assert.doesNotMatch(files["app-shell.tsx"], /\[&>\*\]:\[--(?:control-height|touch-target-min):/, "the toolbar must not resize its children's controls")
assert.doesNotMatch(files["checkbox.tsx"], /disabled:opacity-50/, "checkbox disabled state must use --interactive-disabled roles, not opacity")
assert.doesNotMatch(files["switch.tsx"], /disabled:opacity-50/, "switch disabled state must use --interactive-disabled roles, not opacity")
assert.doesNotMatch(files["dialog.tsx"], /bg-\[var\(--backdrop\)\] opacity-60/, "dialog overlay scrim alpha must ride on the color, not an opacity utility")
assert.match(files["dialog.tsx"], /bg-\[var\(--backdrop\)\]\/60/)

// native-select (ban 9 allows a native control inside components/ui): the platform's
// select, so nothing on <body> changes when it opens. It needs no client boundary.
assert.match(files["native-select.tsx"], /<select\b/, "native-select must render the platform's select")
assert.doesNotMatch(files["native-select.tsx"], /@radix-ui|"use client"/, "native-select must stay a plain native control")
assert.match(files["native-select.tsx"], /appearance-none/, "native-select draws its own chevron in place of the platform's")
assert.match(files["native-select.tsx"], /text-base[^"]*md:text-\[length:var\(--text-sm,0\.875rem\)\]/, "native-select stays 16px below md, or iOS zooms the page on focus")
// Every field answers aria-invalid with the same boundary (contrast.test.mjs measures it).
for (const name of ["input.tsx", "textarea.tsx", "select.tsx", "native-select.tsx"]) {
  assert.match(files[name], /aria-\[invalid=true\]:border-\[var\(--tone-danger-foreground\)\]/, `${name} must mark an invalid field`)
}
// Δ-246: Field's grouping parts keep shadcn's names and props (FieldLegend's variant "legend" or
// "label"), so a shadcn form keeps working, and space on the roles: shadcn's own 12px legend margin
// and 24 and 28px gaps are not here.
assert.match(files["field.tsx"], /<fieldset\b/, "FieldSet is a fieldset, which its legend names")
assert.match(files["field.tsx"], /<legend\b/, "FieldLegend is a legend")
assert.match(files["field.tsx"], /variant\?: "legend" \| "label"/, "FieldLegend takes shadcn's two variants")
assert.match(files["field.tsx"], /variant = "legend"/, "FieldLegend is a heading by default, as shadcn's")
assert.doesNotMatch(files["field.tsx"], /(?<![\w-])(?:gap-[5679]|mb-3|gap-2\.5|gap-1\.5)(?![\w.-])/, "Field's parts space on the roles (DESIGN.md \"Layout\")")

// D-45: dist/tokens.css registers --removed-body-scroll-bar-size as non-inherited, which is
// safe only while no component reads it below <body>, where it is now 0px.
assert.doesNotMatch(Object.values(files).join("\n"), /removed-body-scroll-bar-size/, "a registry component reads --removed-body-scroll-bar-size, which does not inherit below <body>")

// D-49: one choice shown as buttons. A radio group with one Tab stop whose arrow keys stop at
// the group, and explicit columns that the stylesheet's container queries lay out.
assert.match(files["choice-group.tsx"], /role="radiogroup"/)
assert.match(files["choice-group.tsx"], /role="radio"/)
assert.match(files["choice-group.tsx"], /event\.stopPropagation\(\)/, "the group must stop the arrow keys it handles")
assert.match(files["choice-group.tsx"], /tabIndex=\{choice\.value === stop \? 0 : -1\}/, "one Tab stop per group")
assert.match(files["choice-group.tsx"], /aria-describedby=/, "the note is tied to the group")
// W2-28: the columns, the width and the keys live in choice-group-core.ts, shared with the static
// twin (dist/ud-static.js), which installs beside the group and has no React.
assert.match(files["choice-group-core.ts"], /--choice-columns-/, "the group writes its columns for the stylesheet's container queries")
assert.match(files["choice-group.tsx"], /choiceColumnVars\(choices\.length\)/, "the React group writes the core's columns")
assert.match(files["choice-group.tsx"], /choiceKeyTarget\(event, at, open\.length\)/, "the React group takes the core's keys")
assert.ok(registry.items.find((item) => item.name === "choice-group").files.some((file) => file.path.endsWith("/choice-group-core.ts")), "choice-group installs its core")
for (const core of ["choice-group-core.ts", "copy-core.ts", "view-state.ts", "date-core.ts"]) {
  assert.doesNotMatch(files[core], /from "react"|from "@\/components\/ui\//, `${core} is shared with the plain-JS build: no React, no other item`)
}

// D-50: a header's title and description sit --space-2 apart, a spacing role (they were 6px).
for (const [file, part] of [["dialog.tsx", "DialogHeader"], ["sheet.tsx", "SheetHeader"], ["card.tsx", "CardHeader"]]) {
  const header = files[file].match(new RegExp(`const ${part} = [\\s\\S]*?cn\\("([^"]*)"`))?.[1] ?? ""
  assert.match(header, /(?<![\w.-])gap-2(?![\w.-])/, `${part} must space its title and description on --space-2`)
  assert.doesNotMatch(header, /gap-1\.5/, `${part} spaces off the roles`)
}

// D-54, D-55: one gallery for React and static pages. The React Gallery wears the static skin and
// shares its behaviour with dist/ud-gallery.js through gallery-core.ts; Swiper's keyboard stays off.
const gallery = registry.items.find((item) => item.name === "gallery")
assert.deepEqual(gallery.dependencies, ["swiper@14.3.0"], "the gallery pins the Swiper release UDesign Pages vendors")
assert.ok(!registry.items.find((item) => item.name === "core").files.some((f) => f.path.includes("gallery")), "core stays free of swiper")
assert.ok(files["gallery.tsx"].includes('from "@/components/ui/gallery-core"'), "the React Gallery runs the shared core")
assert.ok(files["gallery.tsx"].includes('className={cn("ud-gallery", className)}'), "the React Gallery wears the static skin")
assert.ok(files["gallery-core.ts"].includes("keyboard: { enabled: false }"), "Swiper's own keyboard moves every gallery on screen")
assert.doesNotMatch(files["gallery-core.ts"], /from "react"|import (?!type )[^\n]*from "swiper/, "the core is shared with the plain-JS build: no React, no Swiper code")

const sliderThumb = files["slider.tsx"].match(/<SliderPrimitive\.Thumb[\s\S]*?>/)?.[0] ?? ""
assert.match(sliderThumb, /size-\[var\(--touch-target-min\)\]/)

// Feedback floor (v1.5.0). Each of these is a shape that read fine in a diff
// and was still a dead control, so each gets a guard.
assert.match(files["button.tsx"], /pending\?: boolean/, "Button must expose a pending state; every consumer otherwise reinvents it")
assert.match(files["button.tsx"], /aria-busy(?:=\{|": )pending/, "a pending Button must report aria-busy")
assert.match(files["button.tsx"], /className="inline-flex items-center gap-2 opacity-0"/, "a pending Button must keep its children in the layout, or the width jumps")
assert.doesNotMatch(files["button.tsx"], /className="[^"]*\binvisible\b/, "a pending label hidden with visibility leaves the button with no accessible name")
assert.match(files["spinner.tsx"], /motion-safe:animate-spin/, "the spinner must not animate under prefers-reduced-motion")
// One arbitrary animation inside motion-safe (Δ-86): a separate [animation-duration:...] beside
// motion-safe:animate-pulse loses to the shorthand under Tailwind 4, and the pulse ran at 2s.
assert.match(files["skeleton.tsx"], /motion-safe:animate-\[pulse_var\(--motion-duration-ambient\)_var\(--motion-easing-standard\)_infinite\]/, "Skeleton pulses on the motion roles, as ud-skeleton")
assert.doesNotMatch(files["skeleton.tsx"], /"[^"\n]*\banimate-pulse\b[^"\n]*"/, "animate-pulse's shorthand overrides a separate duration under Tailwind 4")
assert.match(files["pressable.tsx"], /active:scale-\[var\(--motion-press-scale-subtle\)\]/)

// The profile archetype (D-19, D-22, D-27): one padding variable, the scale as
// variables, figures through the numeric pair. Each resolves to a profile value.
for (const name of ["card.tsx", "dialog.tsx", "sheet.tsx"]) {
  assert.match(files[name], /p-\[var\(--surface-padding,/, `${name} must read its padding from --surface-padding`)
  assert.match(files[name], /text-\[length:var\(--text-h3\)\]/, `${name} title must use the type scale, not a fixed size`)
}
assert.doesNotMatch(Object.values(files).join("\n"), /--dialog-padding/, "--dialog-padding was renamed --surface-padding (Δ-11)")
assert.doesNotMatch(files["card.tsx"], /\bp-6\b/, "a fixed p-6 ignores the operations padding")
// D-28: table cells tighten vertically with the same variable; the 44px row floor stays.
const tableCell = files["table.tsx"].match(/const TableCell[\s\S]*?\n\)/)?.[0] ?? ""
assert.match(tableCell, /py-\[var\(--cell-padding-y,var\(--surface-padding,1rem\)\)\]/, "TableCell must read its vertical padding from --surface-padding, through --cell-padding-y")
assert.match(files["card.tsx"], /\[box-shadow:var\(--shadow-2\)\]/, "presentation cards float on --shadow-2 (D-27)")
assert.match(files["badge.tsx"], /: "whitespace-nowrap"/, "a badge holds one line by default: a status breaking in two in a table column reads as broken")
// W0-04: the tag's lines, wrapped or not, are --text-xs-leading apart.
assert.match(files["badge.tsx"], /const tagClasses =\s*"[^"]*leading-\[var\(--text-xs-leading,1rem\)\]/, "the tag reads --text-xs-leading")
// D-72: the tag has no border and no dot; outline is gone; the icon variant draws a fixed icon per tone.
assert.doesNotMatch(files["badge.tsx"], /(?:^|[\s"])border(?:-|\s|")|rounded-full|outline:/, "the tag has no border, no pill and no outline variant")
assert.match(files["badge.tsx"], /export type BadgeVariant = "subtle" \| "solid" \| "icon"/)
assert.doesNotMatch(files["status-badge.tsx"], /\bicon\?:/, "StatusBadge has no icon prop: the tone picks the icon (D-72)")
// D-47: asked, a long label wraps inside its container instead of running past its edge (ban 29).
assert.match(files["badge.tsx"], /wrap\?: boolean/)
assert.match(files["badge.tsx"], /wrap \? "max-w-full whitespace-normal[^"]*\[overflow-wrap:anywhere\]"/, "a wrapping badge must stay inside its container")
const NUMERIC = /\[font-family:var\(--font-numeric\)\] \[font-variant-numeric:var\(--font-numeric-variant\)\]/
for (const name of ["metric-card.tsx", "progress-ring.tsx", "table.tsx"]) {
  assert.match(files[name], NUMERIC, `${name} must render figures through --font-numeric`)
  assert.doesNotMatch(files[name], /--font-data|\btabular-nums\b/, `${name} hard-codes one profile's figures`)
}
for (const name of ["badge.tsx", "app-shell.tsx"]) {
  assert.match(files[name], /\[font-variant-numeric:var\(--font-numeric-variant\)\]/, `${name} must align figures in operations`)
}

// Token hooks (ECH-527): geometry and small text read through a variable, so a profile or an
// overlay can change them. Each read carries today's value as its fallback, so a consumer on
// older tokens renders unchanged, and the shell's inset, radius and panel apply from md only.
const HOOKS = [
  "sidebar-width", "sidebar-border-width", "toolbar-height", "toolbar-padding-x", "shell-inset", "shell-radius",
  "shell-panel", "row-height", "table-head-height", "cell-padding-x", "cell-padding-y", "control-padding-x",
  "control-padding-x-compact", "field-padding-x", "field-padding-y", "text-sm", "text-sm-leading", "text-xs",
  "text-xs-leading", "border-width", "focus-ring-width", "focus-ring-offset", "nav-item-height", "content-max", "peek-width",
  // Wave 1 (D-69 to D-72, W1-05): published with their values; the components read them in later slices.
  "row-divider-width", "badge-radius", "badge-height", "badge-weight", "fw-heading", "tracking-display",
  "text-body-leading", "sidebar-rail-width",
  // W1-11 (D-72): Counter.
  "counter-height",
  // Wave 2 (W2-03): the overlays' one edge, a keycap's edge and the stacking order.
  "overlay-border", "kbd-border", "z-sticky", "z-toast", "z-modal", "z-popover", "z-tooltip",
  // Wave 4 slice 1 (W4-04, Δ-214): the record page's property column.
  "record-side-width",
  // Wave 5 slice 1 (W5-03, D-111, Δ-224): a board column's width.
  "board-column-width",
]
const tokenHooks = Object.keys(JSON.parse(fs.readFileSync(path.join(root, "tokens/udesign.tokens.json"), "utf8")).hook).filter((key) => !key.startsWith("$"))
assert.deepEqual([...HOOKS].sort(), [...tokenHooks].sort(), "this list and the token source's hook group name the same hooks")
const allSource = Object.values(files).join("\n")
for (const hook of HOOKS) {
  assert.doesNotMatch(allSource, new RegExp(`var\\(--${hook}\\)`), `a component reads --${hook} with no fallback; write today's value after the comma`)
}
// W0-05: a hook nobody reads is a promise nothing keeps. Every hook has a reader in the registry
// or in css/components.css, but the screen hooks: screens read them today
// (showcase/src/pages/ops), and each one's registry part arrives in the wave named here. When the
// part lands, its hook leaves this list.
const SCREEN_HOOKS = {
  // --peek-width found its reader in Peek (wave 4 slice 2), --content-max and --record-side-width
  // theirs in RecordLayout and ud-record (wave 4 slice 4), --board-column-width in ud-board (wave 5
  // slice 3, W5-17).
}
// Wave 1 (W1-05): hooks published before their readers, each named with the item that adds one.
// While a hook is listed it must have no reader; the item that adds the reader takes it out.
const WAVE1_PENDING_HOOKS = {
  // Empty since wave 4 slice 5: --sidebar-rail-width found its reader in the rail (W4-28, D-103), the
  // one rule set in css/components.css for AppShell sidebar="rail" and ud-app-shell[data-sidebar].
}
// Wave 2 slice 1 (W2-03) published the overlay tokens; the Toaster reads --z-toast (W2-19), the
// floating bulk bar --z-sticky (W3-06), and so does the sticky table header (wave 2 open issue 12),
// inside a region that isolates its stacking.
// The typography helpers (.ud-display and its kin) are generated by scripts/build.mjs into
// dist/tokens.css, not written in css/components.css: --tracking-display is read there (W1-27).
const typographyHelpers = (fs.readFileSync(path.join(root, "dist/tokens.css"), "utf8").match(/\/\* Typography helpers \*\/[^]*?(?=\n\n)/g) ?? []).join("\n")
assert.match(typographyHelpers, /\.ud-display\{[^}]*letter-spacing:var\(--tracking-display,-0\.025em\)/, "presentation's .ud-display reads --tracking-display")
assert.match(typographyHelpers, /\.design-operations \.ud-display\{[^}]*letter-spacing:var\(--tracking-display,-0\.02em\)/, "operations' .ud-display reads --tracking-display")
const staticCss = fs.readFileSync(path.join(root, "css/components.css"), "utf8") + "\n" + typographyHelpers
const opsScreens = fs.readdirSync(path.join(root, "showcase/src/pages/ops")).map((file) => fs.readFileSync(path.join(root, "showcase/src/pages/ops", file), "utf8")).join("\n")
for (const hook of HOOKS) {
  const read = new RegExp(`var\\(--${hook}[,)]`)
  if (WAVE1_PENDING_HOOKS[hook]) {
    assert.doesNotMatch(allSource + staticCss, read, `--${hook} has a reader now; take it out of WAVE1_PENDING_HOOKS (${WAVE1_PENDING_HOOKS[hook]})`)
  } else if (SCREEN_HOOKS[hook]) {
    assert.doesNotMatch(allSource + staticCss, read, `--${hook} has a reader now; take it out of SCREEN_HOOKS (${SCREEN_HOOKS[hook]})`)
    assert.match(opsScreens, read, `--${hook} is a screen hook, but no ops screen reads it`)
  } else {
    assert.match(allSource + staticCss, read, `--${hook} is published, but neither the registry nor css/components.css reads it`)
  }
}
for (const [file, literal] of [
  ["app-shell.tsx", "md:grid-cols-[var(--sidebar-width,14rem)_minmax(0,1fr)]"],
  ["app-shell.tsx", "border-r-[length:var(--sidebar-border-width,1px)]"],
  ["app-shell.tsx", "min-h-[var(--toolbar-height,var(--control-height))]"],
  ["app-shell.tsx", "px-[var(--toolbar-padding-x,1rem)]"],
  ["app-shell.tsx", "md:mt-[var(--shell-inset,0px)]"],
  ["app-shell.tsx", "md:mb-[var(--shell-inset,0px)]"],
  ["app-shell.tsx", "md:rounded-t-[var(--shell-radius,0px)]"],
  ["app-shell.tsx", "md:rounded-b-[var(--shell-radius,0px)]"],
  ["app-shell.tsx", "bg-[var(--shell-panel,transparent)]"],
  ["app-shell.tsx", "leading-[var(--text-body-leading,1.25rem)]"],
  ["counter.tsx", "h-[var(--counter-height,1.25rem)]"],
  ["nav-item.tsx", "h-[var(--nav-item-height,var(--control-height))]"],
  ["table.tsx", "h-[var(--table-head-height,var(--row-height,var(--touch-target-min)))] px-[var(--cell-padding-x,1rem)] text-left"],
  ["table.tsx", "h-[var(--row-height,var(--touch-target-min))] px-[var(--cell-padding-x,1rem)] py-[var(--cell-padding-y,var(--surface-padding,1rem))]"],
  ["button.tsx", "px-[var(--control-padding-x,1rem)] py-0"],
  ["button.tsx", "px-[var(--control-padding-x-compact,0.75rem)]"],
  ["input.tsx", "px-[var(--field-padding-x,0.75rem)] py-[var(--field-padding-y,0.5rem)]"],
  ["textarea.tsx", "px-[var(--field-padding-x,0.75rem)] py-[calc((var(--control-height)_-_1lh_-_2px)_/_2)]"],
  ["textarea.tsx", "min-h-[var(--control-height)]"],
  ["select.tsx", "px-[var(--field-padding-x,0.75rem)] py-[var(--field-padding-y,0.5rem)]"],
  ["native-select.tsx", "py-0 pl-[var(--field-padding-x,0.75rem)] pr-9"],
  ["badge.tsx", "text-[length:var(--text-xs,0.75rem)]"],
  ["badge.tsx", "leading-[var(--text-xs-leading,1rem)]"],
  // D-72 (W1-24): the tag reads its height, corners and weight; the icon variant tracks --text-sm.
  ["badge.tsx", "min-h-[var(--badge-height,24px)]"],
  ["badge.tsx", "rounded-[var(--badge-radius,4px)]"],
  ["badge.tsx", "font-[number:var(--badge-weight,600)]"],
  ["badge.tsx", "size-[calc(var(--text-sm-leading,1.25rem)_-_4px)]"],
]) assert.ok(files[file].includes(literal), `${file} must read its token hook: ${literal}`)
// W0-02: every focus ring reads its width, and a ring drawn outside its control its offset.
// A field's ring is drawn over its border (DESIGN.md "Interaction states", Δ-92), at minus its width.
assert.doesNotMatch(allSource, /(?:^|[\s"'`])(?:[\w-]+:)*-?(?:outline-2|outline-offset-2)(?=[\s"'`]|$)/m, "a focus outline with a literal width or offset ignores --focus-ring-width and --focus-ring-offset")
assert.doesNotMatch(allSource, /(?:^|[\s"'`])(?:[\w-]+:)*focus-visible:ring-\d(?=[\s"'`]|$)/m, "a focus ring with a literal width ignores --focus-ring-width")
for (const [name, source] of Object.entries(files)) {
  const outline = source.includes("focus-visible:outline-[color:")
  if (!outline) continue
  assert.ok(source.includes("focus-visible:outline-[length:var(--focus-ring-width,2px)]"), `${name}: its focus outline must read --focus-ring-width`)
}
// Δ-92: a field's focus is one line, its border in the focus colour: an outline of --focus-ring-width
// at minus its width, as ud-input's. Never a ring inside the border, which read as a second line, and
// never an outside offset, which a clipping cell cuts.
const FIELD_RING = "focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[calc(var(--focus-ring-width,2px)*-1)] focus-visible:outline-[color:var(--interactive-focus)]"
for (const name of ["input.tsx", "textarea.tsx", "select.tsx", "native-select.tsx"]) {
  assert.ok(files[name].includes(FIELD_RING), `${name}: the field's focus must be its border in the focus colour (Δ-92)`)
  assert.doesNotMatch(files[name], /focus-visible:ring-/, `${name}: a ring beside the field's border reads as a second line (Δ-92)`)
}
// Δ-93: the pointer says what a press does. Every interactive part names the hand and its disabled
// cursor (tests/components/cursor-and-press.test.tsx computes them), and none sets pointer-events:
// none when disabled, which hides any cursor; a disabled part withholds its press instead.
for (const [name, parts] of Object.entries({
  "button.tsx": 1, "tabs.tsx": 1, "choice-group.tsx": 2, "checkbox.tsx": 1, "switch.tsx": 1, "task-check.tsx": 1,
  "select.tsx": 2, "native-select.tsx": 1, "slider.tsx": 2, "dialog.tsx": 1, "sheet.tsx": 1, "nav-item.tsx": 2, "pressable.tsx": 1,
})) {
  assert.ok((files[name].match(/(?:^|[\s"'`])cursor-pointer(?=[\s"'`])/g) ?? []).length >= parts, `${name}: each interactive part shows the pointer (Δ-93)`)
}
assert.doesNotMatch(allSource, /(?:disabled|data-\[disabled\]):pointer-events-none/, "a disabled part keeps the pointer's events, so its not-allowed shows (Δ-93)")
assert.match(files["button.tsx"], /busy \? "cursor-progress/, "a pending Button shows progress (Δ-93)")
// W0-03: --border-width is a surface hairline. These parts draw their edges and lines with it;
// a control's boundary never does, so no token can take a field's or a checkbox's edge away
// (DESIGN.md "Contrast and accessibility": a meaningful boundary holds 3:1).
const bareBorder = (source) =>
  [...source.matchAll(/"[^"\n]*"/g)]
    .flatMap(([classes]) => classes.slice(1, -1).split(/\s+/))
    .filter((cls) => /^(?:.*:)?border(?:-[xytrbl])?(?:-[1-9]\d*)?$/.test(cls))
for (const name of ["card.tsx", "table.tsx", "alert.tsx", "dialog.tsx", "sheet.tsx"]) {
  assert.deepEqual(bareBorder(files[name]), [], `${name} draws a hairline with a literal width; read --border-width`)
  assert.ok(files[name].includes("-[length:var(--border-width,1px)]"), `${name} must draw its hairlines with --border-width`)
}
for (const name of ["checkbox.tsx", "input.tsx", "textarea.tsx", "native-select.tsx", "select.tsx", "choice-group.tsx", "switch.tsx"]) {
  assert.doesNotMatch(files[name], /--border-width/, `${name} draws a control's boundary, which no token may remove`)
}
// The inset, radius and rim move nothing below md, where the shell is a scrolling page. The
// panel's fill holds at every width: below md the panes run full bleed in it (D-69, W1-10).
const shellReads = [...files["app-shell.tsx"].matchAll(/"[^"\n]*"/g)].flatMap(([classes]) => classes.slice(1, -1).split(/\s+/)).filter((cls) => cls.includes("--shell-"))
assert.equal(shellReads.length, 10, "the toolbar reads the inset, the radius and the rim; the panes the inset, the radius, the rim and the panel")
for (const cls of shellReads.filter((cls) => !cls.includes("--shell-panel"))) assert.match(cls, /^md:/, `app-shell.tsx reads a --shell-* hook below md: ${cls}`)
assert.deepEqual(shellReads.filter((cls) => cls.includes("--shell-panel")), ["bg-[var(--shell-panel,transparent)]"], "the panes fill with the panel at every width")
// The work panel's own ladder, on the toolbar and the panes (D-69).
assert.equal(files["app-shell.tsx"].split("[--interactive-hover:var(--panel-hover)] [--interactive-pressed:var(--panel-pressed)]").length - 1, 2, "the toolbar and the panes scope the panel ladder")
// W1-11: NavItem marks the page with aria-current, NavGroup's heading is a disclosure, Counter
// renders nothing at 0 (D-69, D-72).
assert.match(files["nav-item.tsx"], /"aria-current": current \? \("page" as const\)/)
assert.match(files["nav-item.tsx"], /aria-expanded=\{open\}/)
assert.match(files["nav-item.tsx"], /<Counter count=\{count\} \/>/)
assert.match(files["counter.tsx"], /count <= 0\) return null/)
// W1-14: the Appearance hook writes both attributes on the root and ships the pre-paint script.
// Δ-106: data-density only once the person chooses ("auto" removes it), and the product's own
// compact density as data-density-default. Δ-142: no floor density, so nothing is left in place.
assert.match(files["use-appearance.ts"], /setAttribute\("data-theme", theme\)/)
assert.doesNotMatch(files["use-appearance.ts"], /[!=]==?\s*"floor"/, "the floor density is gone (Δ-142): the hook keeps no pinned value")
assert.match(files["use-appearance.ts"], /if \(density === "auto"\) element\.removeAttribute\("data-density"\)/)
assert.match(files["use-appearance.ts"], /setAttribute\("data-density-default", "compact"\)/)
// v5.1.0 (Δ-274): the script lives in appearance-script.tsx, with no "use client", and the hook re-exports it.
assert.match(files["appearance-script.tsx"], /export function appearanceScript\(/)
assert.match(files["use-appearance.ts"], /export \{[^}]*\bappearanceScript\b[^}]*\} from "@\/components\/ui\/appearance-script"/)
// Every small text reads --text-sm or --text-xs. Its line height comes with it, unless the
// element sets its own leading-*, which already overrode Tailwind's text-sm line height.
assert.doesNotMatch(allSource, /(?:^|[\s"'`])(?:[\w-]+:)*text-(?:sm|xs)(?=[\s"'`]|$)/m, "a Tailwind text-sm or text-xs literal ignores the --text-sm and --text-xs hooks")
// The avatar's size map holds the size alone; the root it lands on sets leading-none.
assert.match(files["avatar.tsx"], /"[^"\n]*leading-none[^"\n]*"/, "the avatar root sets its own leading")
for (const [name, source] of Object.entries(files)) {
  if (name === "avatar.tsx") continue
  for (const [classes] of source.matchAll(/"[^"\n]*text-\[length:var\(--text-sm,0\.875rem\)\][^"\n]*"/g)) {
    for (const [, variant] of classes.matchAll(/((?:[\w-]+:)*)text-\[length:var\(--text-sm,0\.875rem\)\]/g)) {
      assert.ok(
        classes.includes(`${variant}leading-[var(--text-sm-leading,1.25rem)]`) || /(?:^|\s|")leading-(?!\[var\(--text-sm-leading)/.test(classes),
        `${name}: ${variant}text-[length:var(--text-sm,...)] needs its line height, --text-sm-leading or the element's own leading-*`,
      )
    }
  }
}
// The table's lines are roles, not whatever colour the consumer's preflight sets (ban 10). Row lines
// (D-70, W1-18): --row-divider at --row-divider-width on the cells of every body row but the
// table's last; the header's line is --header-divider drawn inside its cells, so a sticky header
// keeps it; the footer's top line is the border role.
for (const literal of [
  "[tbody>&>*]:border-b-[length:var(--row-divider-width,1px)] [tbody>&>*]:border-b-[var(--row-divider)] [tbody:last-of-type>&:last-child>*]:border-b-0",
  "[&>tr>th]:shadow-[inset_0_calc(var(--border-width,1px)*-1)_0_var(--header-divider)]",
  "border-t-[length:var(--border-width,1px)] border-[var(--border)]",
]) {
  assert.ok(files["table.tsx"].includes(literal), `table.tsx draws a line without its role: ${literal}`)
}
assert.doesNotMatch(files["table.tsx"], /\[&_tr\]:border-b|"[^"]*\bborder-b-\[length:var\(--border-width/, "a table row draws no --border-width line of its own: the cells draw --row-divider (D-70)")
// W1-18: the group heading row, the sticky header, the sortable header and the scroll region's ring.
assert.ok(files["table.tsx"].includes("[&[data-row=group]>th]:h-[var(--row-height,var(--touch-target-min))]"), "a group heading is a body row at the row's height")
assert.ok(files["table.tsx"].includes("[&>thead>tr>th]:sticky [&>thead>tr>th]:top-0"), "stickyHeader sticks the header cells")
assert.match(files["table.tsx"], /aria-sort=\{sorted \? sort : undefined\}/, "a sorted column says its order on the header cell")
assert.match(files["table.tsx"], /<Button type="button" variant="ghost" size="compact"/, "a sortable header is a ghost button, never the accent (rule 5)")
assert.ok(files["table.tsx"].includes("focus-visible:outline-offset-[calc(var(--focus-ring-width,2px)*-1)]"), "the scroll region draws its ring inside, as ud-table-scroll does")
// W1-16 (D-71): a card's edge is --card-border, and in the work panel, a Dialog or a Sheet it takes
// --panel-card with white fields and the canvas ladder. CardTitle reads --fw-heading.
assert.ok(files["card.tsx"].includes("border-[var(--card-border,var(--border))] bg-[var(--card-fill,var(--card))]"), "Card reads --card-border and its fill through --card-fill")
for (const declaration of ["[--card-fill:var(--panel-card)]", "[--background:var(--panel-card-field)]", "[--interactive-hover:var(--canvas-hover)]", "[--interactive-pressed:var(--canvas-pressed)]"]) {
  assert.ok(files["card.tsx"].includes(`[:where([data-slot=app-shell-panes],[data-slot=dialog-content],[data-slot=sheet-content])_&]:${declaration}`), `a card in the panel, a Dialog or a Sheet sets ${declaration}`)
}
for (const name of ["dialog.tsx", "sheet.tsx"]) {
  assert.ok(files[name].includes("[--interactive-hover:var(--panel-hover)] [--interactive-pressed:var(--panel-pressed)]"), `${name}: its content scopes the panel's ladder (D-71, wave 1 plan 2.11)`)
}
assert.ok(files["card.tsx"].includes("font-[number:var(--fw-heading,600)]"), "CardTitle reads --fw-heading")
// W1-17 (D-71): MetricCard carries no tone fill or border; its change has the tone, a sign and an arrow.
assert.doesNotMatch(files["metric-card.tsx"], /--metric-[a-z]+-(?:surface|border)/, "MetricCard draws no tone fill or border (D-71)")
assert.match(files["metric-card.tsx"], /const arrows = \{ up: ArrowUp, down: ArrowDown, flat: Minus \}/, "the change carries an arrow, never colour alone (ban 11)")
assert.match(files["metric-card.tsx"], /<span data-slot="metric-card-trend" className="sr-only">/, "a word only a screen reader hears says the direction (Δ-146)")
assert.match(files["metric-core.ts"], /fr: \{ up: "hausse", down: "baisse", flat: "stable" \}/, "the French direction words (Δ-146), in the core both twins read (Δ-284)")
assert.match(files["metric-card.tsx"], /^"use client"/, "MetricCard reads the nearest lang after it mounts, so it is a client component (Δ-146)")
// W0-30's audit: the source compiles the same in Tailwind 3 (this repository) and Tailwind 4 (the
// products). Checked against Tailwind 4.1 output, in every registry file and every example:
// - A border width names its colour on the same element. Tailwind 3 draws a bare `border` in its
//   grey, Tailwind 4 in currentColor. Three files take the colour from a map applied to the same
//   element, and every entry of that map names one.
// - A removed outline is a transparent one, `[outline:2px_solid_transparent]`, never
//   `outline-none`: Tailwind 4 makes that `outline-style: none` and sets --tw-outline-style to
//   none, which hides the ring in forced colours and hides a focus outline drawn on the same
//   element (the slider thumb's).
// - No bare `ring` or `rounded`: their width (3px against 1px) and radius differ between the two.
const auditSources = {
  ...files,
  ...Object.fromEntries(fs.readdirSync(path.join(root, "examples")).filter((f) => f.endsWith(".tsx")).map((f) => [`examples/${f}`, fs.readFileSync(path.join(root, "examples", f), "utf8")])),
}
const classLists = (source) => [...source.matchAll(/"[^"\n]*"|`[^`]*`/g)].map(([s]) => s.slice(1, -1).split(/\s+/).filter(Boolean))
const BORDER_WIDTH = /^(?:.*:)?border(?:-[xytrbl])?(?:-[1-9]\d*|-\[(?:length:[^\]]+|\d[^\]]*)\])?$/
const BORDER_COLOUR = /^(?:.*:)?border(?:-[xytrbl])?-(?:\[(?!length:|\d)[^\]]+\]|transparent|current)$/
const COLOUR_FROM = {
  "alert.tsx": () => [...files["alert.tsx"].matchAll(/^\s+\w+: "([^"]*)",?$/gm)].map(([, classes]) => classes),
  "sheet.tsx": () => [files["sheet.tsx"].match(/data-slot="sheet-content"[\s\S]*?className=\{withBaseClassName\(\s*cn\(\s*"([^"]*)"/)?.[1] ?? ""],
}
for (const [name, source] of Object.entries(auditSources)) {
  const uncoloured = classLists(source).filter((list) => list.some((cls) => BORDER_WIDTH.test(cls)) && !list.some((cls) => BORDER_COLOUR.test(cls)))
  if (COLOUR_FROM[name]) {
    const maps = COLOUR_FROM[name]()
    assert.ok(maps.length > 0, `${name}: the map that colours its border is missing`)
    for (const classes of maps) assert.ok(classes.split(/\s+/).some((cls) => BORDER_COLOUR.test(cls)), `${name}: a map entry names no border colour: ${classes}`)
  } else {
    assert.deepEqual(uncoloured.map((list) => list.join(" ")), [], `${name}: a border width with no colour on the same element`)
  }
  const all = classLists(source).flat()
  assert.deepEqual(all.filter((cls) => /^(?:.*:)?outline-none$/.test(cls)), [], `${name}: outline-none; use [outline:2px_solid_transparent]`)
  assert.deepEqual(all.filter((cls) => /^(?:.*:)?(?:ring|rounded)$/.test(cls)), [], `${name}: a bare ring or rounded; name its width or radius`)
  // Δ-59: Tailwind 4 writes a group or peer variant inside :where(), one class lighter than Tailwind
  // 3's, so it ties with a single data-, aria- or state variant on the same element and loses by
  // order (the disabled, checked Switch thumb kept its checked fill). Where the two set the same
  // utility, write the ancestor test as an arbitrary variant, `[.group:disabled_&]:`.
  const utility = (cls) => /^-?(bg|text|border(?:-[xytrbl])?|ring|outline|opacity|scale|translate-[xy]|shadow|fill|stroke)-/.exec(cls.split(":").pop())?.[1]
  for (const list of classLists(source)) {
    const single = (pattern) => list.filter((cls) => cls.split(":").length === 2 && pattern.test(cls))
    for (const ancestor of single(/^(?:group|peer)[^:]*:/)) {
      const ties = single(/^(?:data-|aria-|disabled:|enabled:|checked:|hover:|active:|focus)/).filter((cls) => utility(cls) && utility(cls) === utility(ancestor))
      assert.deepEqual(ties, [], `${name}: ${ancestor} ties with ${ties.join(", ")} under Tailwind 4; use an arbitrary ancestor variant`)
    }
  }
}
// On Base UI the thumb's native range input takes the focus (W5-07), so the ring is drawn on the thumb
// while it holds a keyboard focus.
assert.match(files["slider.tsx"], /\[outline:2px_solid_transparent\] has-\[:focus-visible\]:outline /, "the slider thumb's outline must survive Tailwind 4")

// Δ-59: Tailwind 3 wrote an arbitrary property (`[font-size:…]`) after every other utility, so it
// won over a utility for the same property on the same element. Tailwind 4 sorts it with the
// utilities by property and, on a tie, by name, where "[" comes first: it loses. Inside one class
// string the two must not meet under the same variants; write the utility (`text-[length:…]`,
// `h-[…]`, `px-[…]`) so the product's cn merges it. Tailwind itself says which properties a
// utility sets.
{
  const { compile, optimize } = await import("@tailwindcss/node")
  const splitVariants = (cls) => {
    const parts = []
    let depth = 0
    let start = 0
    for (let i = 0; i < cls.length; i++) {
      if (cls[i] === "[" || cls[i] === "(") depth++
      else if (cls[i] === "]" || cls[i] === ")") depth--
      else if (cls[i] === ":" && depth === 0) {
        parts.push(cls.slice(start, i))
        start = i + 1
      }
    }
    return [parts.join(":"), cls.slice(start)]
  }
  const lists = Object.values(auditSources).flatMap((source) => classLists(source))
  const bases = [...new Set(lists.flat().map((cls) => splitVariants(cls)[1].replace(/^!|!$/g, "")))]
  const compiler = await compile('@import "tailwindcss/theme.css" theme(reference);\n@tailwind utilities;', { base: root, onDependency: () => {} })
  const { code } = optimize(compiler.build(bases))
  const unescape = (selector) => selector.replace(/\\([0-9a-f]{1,6}) ?|\\(.)/gi, (_, hex, ch) => (hex ? String.fromCodePoint(parseInt(hex, 16)) : ch))
  const sets = new Map()
  for (const [, selector, body] of code.matchAll(/^\.((?:\\.|[^\s{,])+)\s*\{([^{}]*)\}/gm)) {
    const properties = [...body.matchAll(/(?:^|;)\s*([a-z-]+)\s*:/g)].map(([, property]) => property)
    sets.set(unescape(selector), new Set([...(sets.get(unescape(selector)) ?? []), ...properties]))
  }
  const ties = []
  for (const list of lists) {
    for (const cls of list) {
      const [variants, base] = splitVariants(cls)
      const property = /^\[([a-z-]+):/.exec(base)?.[1]
      if (!property) continue
      for (const other of list) {
        const [otherVariants, otherBase] = splitVariants(other)
        if (other === cls || otherVariants !== variants || otherBase.startsWith("[")) continue
        if (sets.get(otherBase)?.has(property)) ties.push(`${cls} with ${other}`)
      }
    }
  }
  assert.ok(sets.size > 100, "Tailwind compiled too few of the registry's utilities to check the arbitrary properties")
  assert.deepEqual(ties, [], "an arbitrary property loses to a utility for the same property under Tailwind 4")
}

// W0-10: a row lights on hover in the body only, as ud-table's does, and a selected row keeps
// its fill under the pointer.
assert.ok(files["table.tsx"].includes("[tbody>&:not([data-state=selected]):not([data-row=group])]:hover:bg-[var(--interactive-hover)]"), "TableRow takes hover in the body only, and not on a group heading")
assert.doesNotMatch(files["table.tsx"], /(?:^|\s|")hover:bg-/, "a header or footer TableRow must not take the hover fill")

// data-slot names a component's parts, so an overlay stylesheet can reach them (W0-01, after
// shadcn's convention). Every part that renders an element carries one, written before
// {...props} so a caller can still set its own. Fail-closed both ways: a file with no entry, a
// slot the file does not write, a slot the map does not list, and an exported part with no slot
// all fail.
const SLOTS = {
  "alert.tsx": ["alert", "alert-icon", "alert-title", "alert-description", "alert-actions", "alert-dismiss"],
  // W4-20 (D-102): AppShellHeader and its parts.
  "app-shell.tsx": ["app-shell", "app-shell-sidebar", "app-shell-toolbar", "app-shell-panes", "app-shell-pane", "app-shell-header", "app-shell-header-breadcrumbs", "app-shell-header-actions", "app-shell-header-accent", "app-shell-header-heading", "app-shell-header-status", "app-shell-header-title", "app-shell-header-badge", "app-shell-header-description", "app-shell-header-tabs"],
  "avatar.tsx": ["avatar"],
  "badge.tsx": ["badge", "badge-icon"],
  "bulk-bar.tsx": ["bulk-bar", "bulk-bar-count", "bulk-bar-select-all", "bulk-bar-clear"],
  "button.tsx": ["button", "button-spinner"],
  "card.tsx": ["card", "card-header", "card-title", "card-description", "card-action", "card-content", "card-footer"],
  "checkbox.tsx": ["checkbox", "checkbox-box", "checkbox-indicator"],
  "checkbox-field.tsx": ["checkbox-field", "checkbox-field-label"],
  "counter.tsx": ["counter"],
  "data-table.tsx": ["data-table", "data-table-title", "data-table-check", "data-table-check-box", "data-table-actions", "data-table-group-toggle", "data-table-footer", "data-table-phone"],
  "combobox.tsx": ["combobox-input-group", "combobox-input", "combobox-trigger", "combobox-positioner", "combobox-content", "combobox-list", "combobox-item", "combobox-item-indicator", "combobox-empty", "combobox-group", "combobox-group-label"],
  "confirm-dialog.tsx": ["confirm-dialog", "confirm-dialog-body", "confirm-dialog-error", "confirm-dialog-cancel", "confirm-dialog-confirm"],
  // v5.1.0 slice F (Δ-283): the code block and inline code.
  "code-block.tsx": ["code-block", "code-block-scroll", "code-block-code", "code"],
  "copy-button.tsx": ["copy-button-status"],
  "context-menu.tsx": ["context-menu-trigger", "context-menu-backdrop", "context-menu-positioner", "context-menu-content", "context-menu-handle"],
  "choice-group.tsx": ["choice-group", "choice-group-items", "choice-group-item", "choice-group-mark", "choice-label", "choice-detail", "choice-description", "choice-group-note"],
  "description-list.tsx": ["description-list", "description-term", "description-details"],
  "drawer.tsx": ["drawer-trigger", "drawer-close", "drawer-backdrop", "drawer-viewport", "drawer-content", "drawer-handle", "drawer-body", "drawer-header", "drawer-footer", "drawer-title", "drawer-description"],
  "dialog.tsx": ["dialog-trigger", "dialog-close", "dialog-overlay", "dialog-content", "dialog-header", "dialog-footer", "dialog-title", "dialog-description"],
  "empty-state.tsx": ["empty-state", "empty-state-icon", "empty-state-title", "empty-state-description", "empty-state-action"],
  // Δ-246: the grouping parts, with shadcn's names (FieldTitle has a slot of its own).
  "field.tsx": ["field", "field-label", "field-description", "field-error", "field-set", "field-legend", "field-group", "field-title"],
  "gallery.tsx": ["gallery"],
  "icon-button.tsx": [],
  "input.tsx": ["input"],
  "kbd.tsx": ["kbd", "kbd-group"],
  "list-row.tsx": ["list-rows", "list-row-group", "list-row-group-toggle", "list-row", "list-row-check", "list-row-title", "list-row-meta-list", "list-row-meta", "list-row-controls", "list-row-actions", "list-row-unselectable", "list-rows-select-all"],
  "lockup.tsx": ["lockup"],
  "menu.tsx": ["menu-trigger", "menu-backdrop", "menu-positioner", "menu-content", "menu-handle", "menu-sub-positioner", "menu-sub-content", "menu-item", "menu-link-item", "menu-item-icon", "menu-item-indicator", "menu-checkbox-item", "menu-radio-group", "menu-radio-item", "menu-sub-trigger", "menu-group", "menu-label", "menu-separator", "menu-shortcut"],
  "metric-card.tsx": ["metric-card-label", "metric-card-value", "metric-card-change", "metric-card-trend", "metric-card-detail"],
  // v5.2.0 (Q-01): MetricGroup is a Card and keeps its slot, "card", with data-metric-group.
  "metric-group.tsx": [],
  "moment.tsx": ["moment"],
  "native-select.tsx": ["native-select", "native-select-control", "native-select-icon"],
  "nav-item.tsx": ["nav-item", "nav-item-label", "nav-group", "nav-group-heading", "sidebar-toggle", "nav-item-count-loading"],
  "page-canvas.tsx": ["page-canvas", "page-section", "page-header", "contact-footer"],
  "pagination.tsx": ["pagination"],
  "picker.tsx": ["picker", "picker-backdrop", "picker-positioner", "picker-content", "picker-handle", "picker-search", "picker-input", "picker-loading", "picker-empty", "picker-list", "picker-create", "picker-group", "picker-group-label", "picker-option", "picker-option-description", "picker-option-detail", "picker-mark", "picker-reverted", "picker-chevron"],
  // v5.1.0 slice C (Δ-270): Autocomplete.
  "autocomplete.tsx": ["autocomplete", "autocomplete-status", "autocomplete-positioner", "autocomplete-content", "autocomplete-searching", "autocomplete-empty", "autocomplete-list", "autocomplete-retry", "autocomplete-item", "autocomplete-item-description"],
  "popover.tsx": ["popover-trigger", "popover-positioner", "popover-content", "popover-title", "popover-description"],
  "pressable.tsx": ["pressable"],
  "progress-ring.tsx": ["progress-ring"],
  "responsive-collection.tsx": ["responsive-collection"],
  "rolling-consistency-chip.tsx": [],
  "select.tsx": ["select-group", "select-value", "select-trigger", "select-scroll-up-button", "select-scroll-down-button", "select-positioner", "select-content", "select-viewport", "select-label", "select-item", "select-item-indicator", "select-separator"],
  "sheet.tsx": ["sheet-trigger", "sheet-close", "sheet-overlay", "sheet-content", "sheet-header", "sheet-footer", "sheet-title", "sheet-description"],
  "skeleton.tsx": ["skeleton"],
  "slider.tsx": ["slider", "slider-control", "slider-track", "slider-range", "slider-thumb"],
  "spinner.tsx": ["spinner"],
  "status-badge.tsx": [],
  "switch.tsx": ["switch", "switch-thumb"],
  "table.tsx": ["table-container", "table", "table-header", "table-body", "table-footer", "table-row", "table-head", "table-cell", "table-caption"],
  "tabs.tsx": ["tabs", "tabs-list", "tabs-trigger", "tabs-content"],
  "task-check.tsx": ["task-check", "task-check-box"],
  "textarea.tsx": ["textarea"],
  "toaster.tsx": ["toast", "toast-icon", "toast-title", "toast-description", "toast-actions", "toast-action", "toast-close", "toast-countdown"],
  "tooltip.tsx": ["tooltip-trigger", "tooltip-positioner", "tooltip-content", "tooltip-shortcut"],
  "use-overlay.tsx": ["portal-anchor", "overlay-toast-slot"],
  // Wave 3 slice 3 (W3-17 to W3-22).
  "filter-bar.tsx": ["filter-chip", "filter-chip-field", "filter-chip-op", "filter-chip-remove", "add-filter", "filter-bar", "filter-clear", "filter-count", "filter-drawer-trigger", "filter-drawer", "filter-row"],
  "search.tsx": ["search", "search-input", "search-clear"],
  "link-tabs.tsx": ["link-tabs", "link-tab"],
  // Wave 3 slice 4 (W3-24, W3-27, W3-28).
  "toggle-group.tsx": ["toggle-group", "toggle-group-item"],
  "saved-views.tsx": ["view-tabs", "view-tabs-nav", "view-tab", "view-tab-dirty", "view-tabs-save", "view-tabs-more", "view-tabs-new"],
  // Wave 3 slice 5 (W3-31, W3-34).
  "progress.tsx": ["progress", "progress-indicator"],
  "command-menu.tsx": ["command-menu", "command-menu-field", "command-menu-chip", "command-menu-input", "command-menu-close", "command-menu-body", "command-menu-list", "command-menu-group", "command-menu-group-label", "command-menu-item", "command-menu-searching"],
  "display-options.tsx": ["display-options", "display-options-trigger", "display-options-section", "display-options-group", "display-options-sort", "display-options-desc", "display-options-switch", "display-options-columns", "display-options-reset", "display-options-default"],
  // Wave 4 slice 1 (W4-06).
  "due-date.tsx": ["due-date"],
  "relative-time.tsx": ["relative-time"],
  // Wave 4 slice 2 (W4-09 to W4-16): its files here.
  "peek.tsx": ["peek-status", "peek-probe", "peek", "peek-resize", "peek-header", "peek-position", "peek-previous", "peek-next", "peek-open-page", "peek-copy-link", "peek-close", "peek-scroll", "peek-title", "peek-title-block", "peek-code", "peek-body", "peek-section", "peek-sentinel"],
  // Wave 4 slice 3 (W4-17 to W4-21): its files here.
  "date-picker.tsx": ["date-picker", "date-picker-backdrop", "date-picker-positioner", "date-picker-content", "date-picker-handle", "date-picker-field", "date-picker-input", "date-picker-parsed", "date-picker-presets", "date-picker-calendar", "date-picker-reverted", "date-picker-icon"],
  "time-field.tsx": ["time-field", "time-field-group", "time-field-input", "time-field-icon", "time-field-error", "time-field-positioner", "time-field-content", "time-field-list", "time-field-option", "time-field-mark"],
  "breadcrumbs.tsx": ["breadcrumbs", "breadcrumbs-menu"],
  // Wave 4 slice 4 (W4-22 to W4-27).
  "steps.tsx": ["steps"],
  "disclosure.tsx": ["disclosure"],
  "property-list.tsx": ["property-list", "property-items", "property-no-match", "property-group", "property", "property-label", "property-value", "property-lock", "property-reason", "property-empty", "property-text", "property-foot"],
  "record-layout.tsx": ["record-layout", "record-header", "record-main", "record-sidebar", "record-sidebar-body"],
  "editable-text.tsx": ["editable-text", "editable-text-field", "editable-text-control", "editable-text-error"],
  // v5.1.0 slice B (Δ-267): CommittedInput.
  "committed-input.tsx": ["committed-input", "committed-input-control", "committed-input-error"],
  "timeline.tsx": ["timeline", "timeline-day", "timeline-item", "timeline-hidden", "timeline-comment"],
  // v5.1.0 slice D (shell and record): the server-safe script and the provider (Δ-274).
  "appearance-script.tsx": ["appearance-script"],
  "appearance-provider.tsx": [],
  // v5.2.0 (Q-07): the Appearance section.
  "appearance-settings.tsx": ["appearance-settings"],
  "fold.tsx": ["fold", "fold-header", "fold-toggle", "fold-title", "fold-meta", "fold-actions", "fold-body"],
  "presence.tsx": ["presence", "presence-dot", "presence-more"],
  // Wave 4 slice 5 (W4-28 to W4-33): its files here.
  // Wave 5 slice 3 (W5-16): the Board.
  "board.tsx": ["board", "board-announcer", "board-column", "board-column-icon", "board-column-name", "board-column-count", "board-column-toggle", "board-limit-icon", "board-column-sum", "board-column-actions", "board-column-more", "board-cards", "board-card-loading", "board-drop-slot", "board-empty", "board-card", "board-card-title", "board-card-lock", "board-card-owner", "board-card-actions", "board-card-status"],
  // Wave 5 slice 4 (W5-21, W5-22; D-112 proposed).
  "edit-grid.tsx": ["edit-grid", "edit-grid-resize", "edit-grid-message", "edit-grid-notice", "edit-grid-list", "edit-grid-totals"],
}
// An item that renders another item is that part and keeps its slot (wave-0-plan.md section 4).
// MetricCard keeps "card", so a rule for cards still reaches it, and names its tone.
const WEARS = { CopyButton: ["button", "<Button"], IconButton: ["button", "<Button"], StatusBadge: ["badge", "<Badge"], RollingConsistencyChip: ["badge", "<Badge"], MetricCard: ["card", "<Card"], MetricGroup: ["card", "<Card"] }
// Exports that render no element of their own (a provider, a root that only holds state, a
// portal), and exports that are not components.
const NO_ELEMENT = ["DialogPortal", "SheetPortal", "Popover", "Menu", "MenuSub", "Combobox"]
// Roots that render no element but set a default on the part they wrap (W2-22, W2-23): the
// Drawer's swipe direction, the Tooltip's delay read from --motion-delay-tooltip and its shortcut.
// The command menu's provider (W3-31) holds the store and renders the dialog beside its children.
// Wave 5 slice 2 (W5-08, W5-11): Dialog and Sheet set aria-modal's context and ignore an Escape a
// layer inside handled; Select builds its items from its children; ContextMenu keeps its close for Tab.
const NO_ELEMENT_WRAPPERS = { Drawer: "DrawerPrimitive.Root", Tooltip: "TooltipPrimitive.Root", TooltipProvider: "TooltipPrimitive.Provider", CommandMenuProvider: "CommandStoreContext.Provider", Dialog: "DialogPrimitive.Root", Sheet: "SheetPrimitive.Root", Select: "SelectPrimitive.Root", ContextMenu: "ContextMenuPrimitive.Root" }
// v5.1.0 slice D (Δ-274): AppearanceProvider holds the Appearance setting and renders only its context.
NO_ELEMENT_WRAPPERS.AppearanceProvider = "AppearanceContext.Provider"
// The Toaster (W2-19) renders sonner's region through a portal into a container of its own, which
// moves into an open host's toast slot.
const PORTALLED = ["Toaster"]
// use-overlay's hooks, helpers and context (W2-04) render nothing of their own.
const OVERLAY_HELPERS = ["OverlayHostContext", "escapeHandledInside", "rendersNativeButton", "findHostElement", "isolateEvent", "mergeRefs", "overlayPhoneSheet", "readRegionAttributes", "registerOverlayHost", "useEscapeGuard", "useHostContainer", "useMergedRefs", "useOverlayHost", "usePortalAnchor", "useRegionAttributes", "useTopOverlayHost", "withBaseClassName"]
// The shared class strings of the wave 2 overlays (W2-11, W2-13): the ContextMenu wears the Menu's
// surface, the Picker the Combobox's surface and options.
const SHARED_CLASSES = ["menuSurfaceClasses", "menuItemClasses", "comboboxItemClasses", "comboboxSurfaceClasses"]
// The menus' shared right-click handler on an open popup (Δ-141): Menu's and ContextMenu's. The
// options' tap handler (wave 2 open issue 1): the Combobox's, worn by the Picker's options.
const SHARED_HANDLERS = ["contextMenuOnPopup", "tapSelects"]
// The toast calls and the undo stack (W2-19), and the tooltip's helpers (W2-23).
const NOT_COMPONENTS = ["CHOICE_RANGES", "choiceColumns", "toneClasses", "toneIcons", "buttonSizes", "buttonVariants", "toast", "undoStack", "ariaKeyshortcuts", "tooltipDelay", "LIST_ROW_WORDS", "BULK_BAR_WORDS", "EMPTY_STATE_WORDS", ...OVERLAY_HELPERS, ...SHARED_CLASSES, ...SHARED_HANDLERS]
const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()
const uiDir = path.join(root, "registry/new-york/ui")
const tsxFiles = fs.readdirSync(uiDir).filter((file) => file.endsWith(".tsx")).sort()
assert.deepEqual(tsxFiles, Object.keys(SLOTS).sort(), "every registry component file has a data-slot entry, and only those")
for (const file of tsxFiles) {
  const source = fs.readFileSync(path.join(uiDir, file), "utf8")
  // A part on useRender writes its slot in an object ("data-slot": "button"), as JSX does (W5-04).
  const written = [...source.matchAll(/data-slot(?:="|": ")([a-z-]+)"/g)].map((m) => m[1])
  for (const slot of SLOTS[file]) assert.ok(written.includes(slot), `${file} must mark data-slot="${slot}"`)
  assert.deepEqual(written.filter((slot) => !SLOTS[file].includes(slot)), [], `${file} writes a slot the map does not list`)
  const exported = [...source.matchAll(/^export \{([^}]*)\}/gm)].flatMap((m) => m[1].split(",").map((name) => name.trim()).filter(Boolean))
  assert.ok(exported.length > 0, `${file} exports nothing the guard can read`)
  for (const name of exported) {
    if (NOT_COMPONENTS.includes(name)) continue
    if (NO_ELEMENT.includes(name)) {
      assert.match(source, new RegExp(`const ${name} = \\w+Primitive\\.\\w+\\n`), `${name} is listed as rendering no element, but it is not a bare Radix part`)
      continue
    }
    if (NO_ELEMENT_WRAPPERS[name]) {
      // A generic root (Select<Value>) is a wrapper too.
      const start = source.search(new RegExp(`function ${name}(?:<[^>(]*>)?\\(`))
      const body = source.slice(start)
      assert.ok(start >= 0 && body.slice(0, body.indexOf("\n}\n")).includes(`<${NO_ELEMENT_WRAPPERS[name]}`), `${name} is listed as a root wrapper, but it does not render <${NO_ELEMENT_WRAPPERS[name]}>`)
      continue
    }
    if (PORTALLED.includes(name)) {
      assert.match(source, /createPortal\(/, `${name} is listed as portalled, but it renders no portal`)
      continue
    }
    if (WEARS[name]) {
      assert.ok(source.includes(WEARS[name][1]), `${name} must render ${WEARS[name][1].slice(1)}, whose slot "${WEARS[name][0]}" it wears`)
      continue
    }
    assert.ok(SLOTS[file].includes(kebab(name)), `${file} exports ${name}, which renders no data-slot="${kebab(name)}"; add the slot, or list it as rendering no element`)
  }
}
assert.match(files["metric-card.tsx"], /<Card ref=\{(?:ref|setRef)\} data-tone=\{tone\}/, "MetricCard names its tone on the card, so an overlay that restyles cards can keep it")

// W0-34: every item is listed where people look for it. README names every registry item, and
// DESIGN.md "Components" every component, each in backticks under its registry name.
const readme = fs.readFileSync(path.join(root, "README.md"), "utf8")
const designDoc = fs.readFileSync(path.join(root, "DESIGN.md"), "utf8")
const componentsSection = designDoc.slice(designDoc.indexOf("\n## Components\n"), designDoc.indexOf("\n## Registry components\n"))
assert.ok(componentsSection.length > 0, 'DESIGN.md has no "Components" section before "Registry components"')
for (const item of registry.items) {
  assert.ok(readme.includes(`\`${item.name}\``), `README.md does not name the registry item \`${item.name}\``)
  if (/^registry:(?:ui|component)$/.test(item.type)) {
    assert.ok(componentsSection.includes(`\`${item.name}\``), `DESIGN.md "Components" does not name \`${item.name}\`; add a line under "Every other item"`)
  }
}
// v5.1.0 (D-116): the adoption rule has its section, after Authority and before the profiles.
const adoption = designDoc.match(/## Authority[\s\S]*?(## Adoption[\s\S]*?)## Profiles/)
assert.ok(adoption, 'DESIGN.md has no "## Adoption" section between "## Authority" and "## Profiles"')
for (const phrase of ["adapts by default", "two or more tools", "stays local", "is changed", "outrank"]) assert.match(adoption[1], new RegExp(phrase), `the adoption section says "${phrase}"`)
assert.match(adoption[1], /D-116/, "the adoption section cites D-116")

const core = registry.items.find((item) => item.name === "core")
assert.equal(core.type, "registry:item")
// The supported source set, named file by file, one block per change, so slices that add to core at
// the same time each add their own block instead of moving one count (W4-02).
const CORE_FILES = [
  // Through v3.9.0 and waves 0 to 2.
  "button.tsx", "badge.tsx", "alert.tsx", "card.tsx", "input.tsx", "textarea.tsx", "select.tsx", "native-select.tsx",
  "choice-group.tsx", "choice-group-core.ts", "checkbox.tsx", "switch.tsx", "slider.tsx", "field.tsx", "description-list.tsx",
  "dialog.tsx", "sheet.tsx", "tooltip.tsx", "tabs.tsx", "table.tsx", "icon-button.tsx", "status-badge.tsx", "metric-card.tsx",
  "empty-state.tsx", "responsive-collection.tsx", "lockup.tsx", "page-canvas.tsx", "app-shell.tsx", "nav-item.tsx", "counter.tsx",
  "kbd.tsx", "confirm-dialog.tsx", "copy-button.tsx", "copy-core.ts", "use-appearance.ts", "use-overlay.tsx", "spinner.tsx",
  "skeleton.tsx", "pressable.tsx",
  // Wave 3 (D-86 to D-95): ListRow and its models, Pagination, Search, LinkTabs, Progress.
  "list-row.tsx", "use-selection.ts", "selection-core.ts", "use-shortcut.ts", "undo-core.ts", "pagination.tsx", "search.tsx",
  "link-tabs.tsx", "progress.tsx",
  // Wave 4 slice 1 (W4-05, W4-06; D-99): the due mark, the relative time and their plain core.
  "due-date.tsx", "relative-time.tsx", "date-core.ts",
  // Wave 4 slice 2 (W4-09 to W4-16): its core files here.
  // Wave 4 slice 3 (W4-17 to W4-21): its core files here (breadcrumbs).
  "breadcrumbs.tsx",
  // Wave 4 slice 4 (W4-23 to W4-25; D-97, Δ-207, Δ-208): the record's layout and properties, Steps and Disclosure.
  "steps.tsx", "disclosure.tsx", "property-list.tsx", "record-layout.tsx",
  // Wave 4 slice 5 (W4-28 to W4-33): its core files here.
  // Wave 5 slice 1 (W5-04; D-109, Δ-220): the temporary asChild shim, deleted by slice 5 (Δ-239).
  // Wave 5 slice 2 (W5-08 to W5-14): its core files here.
  // Wave 5 slice 3 (W5-15 to W5-19): its core files here (none planned: the Board is not in core).
  // Wave 5 slice 4 (W5-20 to W5-24): its core files here (none planned: the edit grid is not in core).
  // Wave 5 slice 5 (W5-26; D-109, Δ-240): the items that stayed out of core only because they added
  // @base-ui/react or sonner join it (wave 2 approval 61). Out for their own weight or use: data-table,
  // edit-grid (TanStack), date-picker (react-day-picker), gallery (Swiper), board (one screen's part),
  // task-check (the task scenario), timeline (a product's feed), avatar, the motion primitives.
  "popover.tsx", "menu.tsx", "context-menu.tsx", "combobox.tsx", "picker.tsx", "drawer.tsx", "toaster.tsx", "bulk-bar.tsx",
  "filter-bar.tsx", "view-state.ts", "toggle-group.tsx", "use-view-state.ts", "saved-views-core.ts", "saved-views.tsx",
  "display-options.tsx", "command-menu.tsx", "command-core.ts", "peek.tsx", "peek-core.ts", "time-field.tsx",
  "editable-text.tsx", "edit-core.ts",
  // v5.1.0: figures, table, board.
  // Δ-267: CommittedInput, with the figures it reads as EditGrid does (grid-core.ts has no imports).
  "committed-input.tsx", "grid-core.ts",

  // v5.1.0: pickers and menus.
  // Δ-270: Autocomplete and its runner (no React), on the Base UI core already holds.
  "autocomplete.tsx", "autocomplete-core.ts",

  // v5.1.0: shell and record.
  // Δ-274: the server-safe appearance script (use-appearance installs it) and AppearanceProvider.
  "appearance-script.tsx", "appearance-provider.tsx",
  // Δ-276: Fold, the section that folds with its own buttons.
  "fold.tsx",

  // v5.1.0: filters and static twins.
  "code-block.tsx",
  "metric-core.ts",

  // v5.2.0 slice s2 (Q-01): MetricGroup, several figures in one surface.
  "metric-group.tsx",
  // v5.2.0 s1 (Q-06): CheckboxField, the React twin of ud-checkbox-field, beside Checkbox.
  "checkbox-field.tsx",
  // v5.2.0 slice 3 (s3): the sideways fade's core (P-09), with ViewTabs; the Appearance settings (Q-07).
  "overflow-edges.ts",
  "appearance-settings.tsx", "appearance-core.ts",

]
assert.deepEqual(core.files.map((file) => path.basename(file.path)).sort(), [...CORE_FILES].sort(), "core must install the complete supported source set, and only it")
// W2-28, W2-29: ChoiceGroup's core and CopyButton with its core are in core (D-83).
for (const name of ["choice-group-core.ts", "copy-button.tsx", "copy-core.ts"]) {
  assert.ok(core.files.some((file) => file.path.endsWith(`/${name}`)), `core installs ${name}`)
}
assert.match(files["copy-button.tsx"], /from "@\/components\/ui\/copy-core"/, "CopyButton runs the shared copy core")
assert.match(files["copy-button.tsx"], /variant = "outline"/, "a copy is outline by default, never the accent")
assert.match(files["copy-button.tsx"], /role="status"/, "a copy is said in a polite region")
// D-76 (W2-01) kept Base UI out of core through v4.3.0. v5.0.0 moves every part to Base UI (D-109,
// wave 5): from wave 5 slice 1 core installs @base-ui/react and no longer the Radix packages of
// Checkbox, Switch, Slider, Tabs and Slot; slice 5 (W5-26, Δ-240) adds sonner with the Toaster and
// the Base UI items. use-overlay, which every overlay reads, is in core and imports no Base UI.
const coreSources = core.files.map((file) => fs.readFileSync(path.join(root, file.path), "utf8")).join("\n")
assert.match(coreSources, /from "sonner"/, "core installs the Toaster, which wraps sonner (Δ-240)")
assert.ok((core.dependencies ?? []).includes("sonner@^2.0.8"), "core installs sonner at the Toaster's range (Δ-240)")
// After the move (plan 3.10): core names no Radix package, no TanStack, no date library and no Swiper,
// and imports none of them.
for (const pattern of [/^@radix-ui\//, /^@tanstack\//, /^react-day-picker(?:@|$)/, /^swiper(?:@|$)/]) {
  assert.ok(!(core.dependencies ?? []).some((dependency) => pattern.test(dependency)), `core installs no package matching ${pattern} (Δ-240)`)
}
assert.doesNotMatch(coreSources, /from "(?:@radix-ui\/|@tanstack\/|react-day-picker|swiper)/, "core imports no Radix, TanStack, react-day-picker or Swiper (Δ-240)")
// Every item a core item installs is in core too, so a clean add of core is whole.
const coreFileSet = new Set(core.files.map((file) => file.path))
for (const item of registry.items) {
  if (item.name === "core" || !item.files.every((file) => coreFileSet.has(file.path))) continue
  for (const dependency of item.registryDependencies ?? []) {
    if (dependency === "utils") continue
    const needed = registry.items.find((entry) => `@udesign/${entry.name}` === dependency)
    assert.ok(needed && needed.files.every((file) => coreFileSet.has(file.path)), `${item.name} is in core but ${dependency} is not`)
  }
  for (const dependency of item.dependencies ?? []) {
    assert.ok((core.dependencies ?? []).includes(dependency), `${item.name} is in core and needs ${dependency}, which core does not install`)
  }
}
for (const name of ["data-table", "date-picker", "gallery", "board", "edit-grid", "task-check", "timeline", "avatar"]) {
  const item = registry.items.find((entry) => entry.name === name)
  assert.ok(item && !item.files.some((file) => file.path.endsWith(`/${name}.tsx`) && coreFileSet.has(file.path)), `${name} stays out of core (Δ-240)`)
}
assert.ok((core.dependencies ?? []).includes("@base-ui/react@~1.9.0"), "core installs @base-ui/react at the minor the spike measured (D-109)")
for (const name of ["@radix-ui/react-slot", "@radix-ui/react-checkbox", "@radix-ui/react-switch", "@radix-ui/react-slider", "@radix-ui/react-tabs"]) {
  assert.ok(!(core.dependencies ?? []).includes(name), `core no longer installs ${name} (W5-04, D-109)`)
}
// The Radix parts left in v5.0.0's build until their slice moves them (wave 5, W5-04, W5-05). Slice 2
// emptied this list as it moved each overlay to Base UI; slice 5 asserts it empty (Δ-240). No registry
// file imports @radix-ui/*, and no item names a Radix package.
const RADIX_LEFT = [
  // w5 slice 2 (W5-08 to W5-12): Dialog, Sheet, Select and Tooltip moved to Base UI; none is left.
]
assert.deepEqual(RADIX_LEFT, [], "no registry part is left on Radix in v5.0.0 (W5-26, Δ-240)")
for (const item of registry.items) {
  assert.ok(!(item.dependencies ?? []).some((dependency) => dependency.startsWith("@radix-ui/")), `${item.name} names no @radix-ui/* package (Δ-240)`)
}
// v5.1.0 (Δ-280): the showcase's Radix copies are gone; no file imports @radix-ui/*, and package.json names none.
// The frozen v4.3.0 copies of the compare harness (W5-05, Δ-221) went after Kaleb's approval, and the
// overlay-nesting fixture's foreign host is its own <div role="dialog" aria-modal="true"> (host=foreign),
// which keeps the foreign-dialog fallback tested with no Radix.
const packageNames = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"))
assert.deepEqual(Object.keys({ ...packageNames.dependencies, ...packageNames.devDependencies }).filter((name) => name.startsWith("@radix-ui/")), [], "package.json names no @radix-ui/* package (Δ-280)")
const radixImport = /from "@radix-ui\/|import\("@radix-ui\//
for (const item of registry.items) {
  if (item.name === "core") continue
  const named = (item.dependencies ?? []).filter((dependency) => dependency.startsWith("@radix-ui/"))
  if (named.length) assert.ok(RADIX_LEFT.includes(item.name), `${item.name} names ${named.join(", ")}; only ${RADIX_LEFT.join(", ")} may until they move (D-109)`)
}
const radixLeftPackages = new Set(registry.items.filter((item) => RADIX_LEFT.includes(item.name)).flatMap((item) => (item.dependencies ?? []).filter((dependency) => dependency.startsWith("@radix-ui/"))))
for (const dependency of (core.dependencies ?? []).filter((name) => name.startsWith("@radix-ui/"))) {
  assert.ok(radixLeftPackages.has(dependency), `core installs ${dependency}, which no item left on Radix needs`)
}
const walk = (dir) =>
  fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    const rel = `${dir}/${entry.name}`
    if (entry.isDirectory()) return entry.name === "node_modules" ? [] : walk(rel)
    return /\.(?:tsx?|mjs|jsx?)$/.test(entry.name) ? [rel] : []
  })
for (const file of ["registry", "showcase/src", "examples", "tests", "scripts", "js"].flatMap(walk)) {
  assert.doesNotMatch(fs.readFileSync(path.join(root, file), "utf8"), radixImport, `${file} imports @radix-ui/* (Δ-280)`)
}
assert.ok(!fs.existsSync(path.join(root, "showcase/src/workbench/v4")), "the frozen v4 copies are gone (Δ-280)")
assert.ok(!fs.existsSync(path.join(root, "showcase/src/workbench/overlay-compare.tsx")), "the overlays' compare blocks are gone (Δ-280)")
// The overlay keyframes kept for those copies "until v5.1.0" go with them: no product's copied
// components/ui uses them (read on 2026-12-18: GlobalVision, Boutique, UDesign Pages, the status page,
// XKEYSCORE).
assert.doesNotMatch(fs.readFileSync(path.join(root, "css/registry.css"), "utf8"), /@keyframes ud-(?:overlay|dialog|sheet)-(?:in|out)\b/, "the v4 overlay keyframes are gone from css/registry.css (Δ-280)")
// The asChild shim is gone (W5-25, Δ-239; Kaleb: "Remove it; the codemod converts (Recommended)"):
// no file, no item installs it, and asChild is named in no code of the registry, the showcase, the
// examples or the tests, except the codemod with its fixtures and test. (Until v5.1.0 also the frozen v4
// copies and a Radix part's own asChild in the host=radix fixture and the overlay compare blocks, which
// went with Radix, Δ-280.)
assert.ok(!fs.existsSync(path.join(root, "registry/new-york/ui/as-child-shim.ts")), "the asChild shim is deleted (Δ-239)")
for (const item of registry.items) {
  assert.ok(!item.files.some((file) => file.path.endsWith("/as-child-shim.ts")), `${item.name} installs no asChild shim (Δ-239)`)
}
for (const name of ["button", "badge", "pressable", "skeleton", "link-tabs", "nav-item", "tabs"]) {
  const item = registry.items.find((entry) => entry.name === name)
  assert.ok(item.dependencies.includes("@base-ui/react@~1.9.0"), `${name} renders through Base UI's useRender (D-109)`)
}
const ASCHILD_ALLOWED = [
  /^tests\/fixtures\/codemod-v5\//,
  /^tests\/components\/codemod-v5\.test\.ts$/,
  // The test that holds asChild gone from the parts' types and the registry, and the type check it holds
  // in place (each line there fails `tsc` if asChild comes back).
  /^tests\/components\/render\.test\.tsx$/,
  /^registry\/test-support\/no-as-child\.ts$/,
]
for (const file of ["registry", "showcase/src", "examples", "tests"].flatMap(walk)) {
  if (ASCHILD_ALLOWED.some((pattern) => pattern.test(file))) continue
  const lines = fs.readFileSync(path.join(root, file), "utf8").split("\n")
  lines.forEach((line, index) => {
    assert.doesNotMatch(line, /\basChild\b/, `${file}:${index + 1} names asChild; v5.0.0 composes with render (W5-25, Δ-239)`)
  })
}
for (const name of ["button", "badge", "pressable", "skeleton", "link-tabs", "nav-item"]) {
  assert.match(files[`${name}.tsx`], /useRender\(\{\s*render,/, `${name} renders through useRender (D-109)`)
  assert.doesNotMatch(files[`${name}.tsx`], /react-slot/, `${name} no longer uses Radix's Slot`)
}
for (const name of ["checkbox", "task-check", "switch", "slider", "tabs"]) {
  assert.match(files[`${name}.tsx`], /from "@base-ui\/react\//, `${name} is on Base UI (D-109)`)
  assert.doesNotMatch(files[`${name}.tsx`], /data-state|data-\[state=/, `${name} reads Base UI's state attributes, not data-state`)
}
for (const name of ["checkbox", "task-check", "switch"]) {
  assert.match(files[`${name}.tsx`], /render=\{<button type="button" \/>\}\n\s+nativeButton/, `${name} renders a native button, so :disabled and a <label htmlFor> keep working`)
}
// Wave 5 slice 2 (W5-08 to W5-12; D-109, Δ-225 to Δ-229): the overlays are on Base UI. Each reads
// Base UI's state attributes, the trigger and close parts compose with render, and the
// hosts give their children a context with no element, so a popup inside portals to <body>.
for (const name of ["dialog", "sheet", "select", "tooltip", "confirm-dialog"]) {
  assert.match(files[`${name}.tsx`], /from "@base-ui\/react\//, `${name} is on Base UI (D-109)`)
  assert.doesNotMatch(files[`${name}.tsx`], /@radix-ui|data-\[state=|data-state/, `${name} reads Base UI's state attributes, not Radix's`)
  assert.ok(registry.items.find((entry) => entry.name === name).dependencies.includes("@base-ui/react@~1.9.0"), `${name} pins the Base UI minor the spike measured`)
}
for (const name of ["dialog", "sheet"]) {
  assert.match(files[`${name}.tsx`], /useOverlayHost\(\)/, `${name} is an overlay host`)
  assert.match(files[`${name}.tsx`], /OverlayHostContext\.Provider value=\{childHost\}/, `${name}'s popups portal to <body> as its children (Δ-227)`)
  assert.match(files[`${name}.tsx`], /escapeHandledInside\(/, `${name} ignores an Escape a layer inside it already handled`)
  assert.match(files[`${name}.tsx`], /rendersNativeButton\(render\)/, `${name}'s trigger and close say whether they render a native button`)
}
assert.match(files["select.tsx"], /alignItemWithTrigger=\{!popper\}/, "Select maps position to alignItemWithTrigger")
assert.match(files["select.tsx"], /function collectItems\(/, "Select builds its items from the SelectItem children")
for (const name of ["select", "tooltip"]) {
  assert.match(files[`${name}.tsx`], /useHostContainer\(anchorNode, container\)/, `${name} portals by the overlay rule`)
  assert.match(files[`${name}.tsx`], /positionMethod = "fixed"/, `${name} positions fixed by default`)
}
assert.match(files["select.tsx"], /useEscapeGuard/, "Select guards the first Escape")
// The five tooltip call sites compose with render (W5-12).
for (const name of ["icon-button", "nav-item", "peek", "property-list", "relative-time"]) {
  assert.doesNotMatch(files[`${name}.tsx`], /<TooltipTrigger[^>]*\basChild\b/, `${name}'s TooltipTrigger composes with render, not asChild`)
}
assert.ok(core.files.some((file) => file.path.endsWith("/use-overlay.tsx")), "core installs use-overlay, which its Dialog, Sheet, Select and Tooltip read")
const popoverItem = registry.items.find((item) => item.name === "popover")
assert.deepEqual(popoverItem.dependencies, ["@base-ui/react@~1.9.0"], "a Base UI item pins the Base UI minor the spike measured")
assert.ok(core.files.some((file) => file.path.endsWith("/popover.tsx")), "popover is in core from v5.0.0 (Δ-240); it was not in v4.1.0")
// Wave 2 slice 2 (W2-10 to W2-15, D-78, D-79, D-80): Kbd is in core; Menu, ContextMenu, Combobox
// and Picker add Base UI and stay out. Each follows the wrapper rule, composes with render, and
// keeps a popup's events in the popup (Q2).
assert.ok(core.files.some((file) => file.path.endsWith("/kbd.tsx")), "Kbd is in core")
assert.match(files["kbd.tsx"], /aria-hidden="true"/, "a keycap is decoration")
assert.match(files["kbd.tsx"], /var\(--kbd-border,var\(--border\)\)/, "Kbd reads --kbd-border")
assert.match(files["kbd.tsx"], /shift: "Maj"/, "Windows French says Maj")
assert.match(files["kbd.tsx"], /mod: "⌘"/, "a Mac shows its command symbol")
for (const name of ["menu", "context-menu", "combobox", "picker"]) {
  const item = registry.items.find((entry) => entry.name === name)
  assert.ok(item.dependencies.includes("@base-ui/react@~1.9.0"), `${name} pins the Base UI minor the spike measured`)
  assert.ok(core.files.some((file) => file.path.endsWith(`/${name}.tsx`)), `${name} is in core from v5.0.0 (Δ-240); it was not in v4.1.0`)
  const source = files[`${name}.tsx`]
  assert.match(source, /Portal container=\{host\}>/, `${name} portals into its host`)
  assert.match(source, /positionMethod(?: = |=)"fixed"/, `${name} positions fixed by default`)
  assert.match(source, /useEscapeGuard/, `${name} guards the first Escape`)
  assert.doesNotMatch(source, /\basChild\s*[=?:,}]/, `${name} composes with render, not asChild`)
}
for (const name of ["menu", "context-menu", "picker"]) {
  assert.match(files[`${name}.tsx`], /overlayPhoneSheet\.positioner/, `${name} opens on the bottom edge below 768px (D-80)`)
  // The props may sit one to a line (the Picker's backdrop, wave 2 open issue 2).
  assert.match(files[`${name}.tsx`], /Backdrop\s+data-slot=/, `${name} is modal: a backdrop takes the closing press`)
  assert.match(files[`${name}.tsx`], /isolateEvent\(/, `${name} keeps its popup's events from the row around it`)
}
assert.match(files["menu.tsx"], /^const Menu = MenuPrimitive\.Root\n/m, "Menu keeps Base UI's modal default (D-85)")
assert.match(files["picker.tsx"], /\n\s+modal\n/, "the Picker is modal (D-85)")
assert.match(files["combobox.tsx"], /render=\{render \?\? <Input \/>\}/, "ComboboxInput renders the registry Input")
assert.match(files["use-overlay.tsx"], /max-md:!\[position:fixed\]/, "the phone form pins the positioner with important declarations")
assert.match(files["use-overlay.tsx"], /max-h-\[70svh\]/, "the phone form is at most 70svh high")
// The wrapper rule (base-ui-spike.md section 4), built once in use-overlay: the host lookup skips
// dialogs Base UI owns, the guard runs in the capture phase and leaves IME composition alone, and
// the Base UI content positions fixed by default and portals into the host.
assert.match(files["use-overlay.tsx"], /\[data-base-ui-portal\]/)
assert.match(files["use-overlay.tsx"], /addEventListener\("keydown", onKeyDown, \{ capture: true \}\)/)
assert.match(files["use-overlay.tsx"], /event\.isComposing/)
assert.doesNotMatch(files["use-overlay.tsx"], /@base-ui/, "use-overlay imports no Base UI: core ships it")
assert.match(files["popover.tsx"], /positionMethod = "fixed"/)
assert.match(files["popover.tsx"], /<PopoverPrimitive\.Portal container=\{host\}>/)
assert.doesNotMatch(files["popover.tsx"], /\basChild\s*[=?:,}]/, "a Base UI wrapper composes with render, not asChild")
// Spike 3.5: DialogContent is centred without a transform, so a fixed popup inside it is not clipped.
assert.match(files["dialog.tsx"], /fixed inset-0 z-\[var\(--z-modal,50\)\] m-auto grid h-fit/)
const dialogContentClasses = files["dialog.tsx"].match(/"fixed inset-0 z-\[var\(--z-modal,50\)\] m-auto[^"]*"/)?.[0] ?? ""
assert.ok(dialogContentClasses, "DialogContent's class list is found")
assert.doesNotMatch(dialogContentClasses, /(?:^|[\s":])-?(?:translate|scale|rotate)-/, "an open DialogContent carries no translate, scale or rotate class")

// Wave 2 slice 3 (W2-19 to W2-23, D-77, D-80 to D-82). The Toaster adds sonner and stays out of core;
// ConfirmDialog is in core; the Drawer adds Base UI and stays out. Nothing transformed stays on an
// open Dialog or Sheet (spike 3.5). The overlay keyframes kept in css/registry.css for the frozen v4
// copies of the compare harness went with them in v5.1.0 (Δ-280; asserted with the Radix checks).
const toasterItem = registry.items.find((item) => item.name === "toaster")
assert.ok(toasterItem.dependencies.includes("sonner@^2.0.8"), "the Toaster wraps sonner")
assert.ok(toasterItem.files.some((file) => file.path.endsWith("/undo-core.ts")), "undo-core.ts ships with the Toaster")
assert.ok(["toaster.tsx", "drawer.tsx"].every((name) => core.files.some((file) => file.path.endsWith(`/${name}`))), "the Toaster and the Drawer are in core from v5.0.0 (Δ-240); they were not in v4.1.0")
assert.ok(core.files.some((file) => file.path.endsWith("/confirm-dialog.tsx")), "ConfirmDialog is in core")
assert.ok(registry.items.find((item) => item.name === "drawer").dependencies.includes("@base-ui/react@~1.9.0"), "the Drawer pins the Base UI minor the spike measured")
const undoCore = fs.readFileSync(path.join(root, "registry/new-york/ui/undo-core.ts"), "utf8")
assert.doesNotMatch(undoCore, /from "react"|from "sonner"/, "undo-core is shared with the static script: no React, no sonner")
assert.match(undoCore, /export const UNDO_LIMIT = 20/, "the undo stack keeps the last 20 entries")
assert.match(files["toaster.tsx"], /"--undo-window"/, "the undo window comes from --undo-window")
assert.match(files["toaster.tsx"], /"--toast-duration"/, "a toast's time comes from --toast-duration")
assert.match(files["toaster.tsx"], /"--task-undo-window"/, "a hold comes from --task-undo-window")
assert.match(files["toaster.tsx"], /visibleToasts=\{3\}/, "3 toasts show at once")
assert.match(files["toaster.tsx"], /useTopOverlayHost\(\)/, "the Toaster moves into the topmost open host")
assert.doesNotMatch(files["toaster.tsx"], /variant="default"|bg-\[var\(--primary\)\]/, "a toast never uses the accent")
// Wave 5 slice 2 (W5-09, Δ-226): ConfirmDialog is Base UI's AlertDialog, role alertdialog, and a
// press outside never dismisses it (AlertDialog's own rule).
assert.match(files["confirm-dialog.tsx"], /<AlertDialog\.Root\b/, "ConfirmDialog is Base UI's AlertDialog (role alertdialog, no outside dismiss)")
assert.doesNotMatch(files["confirm-dialog.tsx"], /disablePointerDismissal=\{false\}/, "a press outside never dismisses a confirm")
assert.match(files["confirm-dialog.tsx"], /initialFocus=\{cancelRef\}/, "Cancel takes the focus")
// D-115 (Kaleb, 2026-12-16: "Neutral confirm, only when it can't be undone (Recommended)"): red for
// a delete (the default), secondary for the trash, the accent for a step that is not a delete.
assert.match(files["confirm-dialog.tsx"], /const CONFIRM_VARIANT = \{ destructive: "destructive", trash: "secondary", neutral: "default" \}/, "the confirm is destructive, secondary for the trash, the accent for the neutral tone")
assert.match(files["confirm-dialog.tsx"], /variant=\{CONFIRM_VARIANT\[tone\] \?\? "destructive"\}/, "the confirm's variant follows its tone; a tone it does not know stays red")
assert.match(files["confirm-dialog.tsx"], /tone = "destructive",/, "a confirm is destructive unless it says otherwise")
assert.match(files["confirm-dialog.tsx"], /variant="outline" data-slot="confirm-dialog-cancel"/, "Cancel is outline")
assert.match(files["drawer.tsx"], /useOverlayHost\(\)/, "the Drawer is an overlay host")
assert.doesNotMatch(files["drawer.tsx"], /\[transform:|(?:^|[\s":])-?translate-/, "the Drawer moves by top, never a transform, so a popup inside it is not clipped")
assert.doesNotMatch(files["drawer.tsx"], /\basChild\s*[=?:,}]/, "a Base UI wrapper composes with render, not asChild")
// Wave 5 slice 2 (W5-08, Δ-225): Dialog and Sheet move through Base UI's data-starting-style and
// data-ending-style, as the wave 2 overlays do: in on standard, out on fast, the scale and the
// slide under motion-safe only, so reduced motion fades. At rest neither applies.
for (const name of ["dialog.tsx", "sheet.tsx"]) {
  assert.match(files[name], /duration-\[var\(--motion-duration-standard\)\] ease-\[var\(--motion-easing-enter\)\]/, `${name} enters on standard`)
  assert.match(files[name], /data-\[ending-style\]:duration-\[var\(--motion-duration-fast\)\] data-\[ending-style\]:ease-\[var\(--motion-easing-exit\)\]/, `${name} leaves on fast`)
  assert.doesNotMatch(files[name], /animate-\[ud-|data-\[state=/, `${name} reads Base UI's state attributes, not Radix's`)
}
assert.match(files["dialog.tsx"], /motion-safe:data-\[starting-style\]:\[scale:0\.98\]/, "a Dialog grows from 0.98 only when motion is allowed")
assert.match(files["sheet.tsx"], /motion-safe:data-\[starting-style\]:\[translate:var\(--sheet-enter-from\)\]/, "a Sheet slides in only when motion is allowed")
assert.match(files["sheet.tsx"], /motion-reduce:data-\[starting-style\]:opacity-0/, "under reduced motion a Sheet fades")
assert.match(files["sheet.tsx"], /bottom: "[^"]*rounded-t-\[var\(--radius-lg\)\]/, "a bottom sheet rounds its top corners")
assert.match(files["sheet.tsx"], /top: "[^"]*rounded-b-\[var\(--radius-lg\)\]/, "a top sheet rounds its bottom corners")
assert.doesNotMatch(files["dialog.tsx"] + files["sheet.tsx"], /forwards/, "the overlay keyframes keep no forwards fill")
// The dialog and sheet keyframes went in v5.1.0 with the v4 copies that used them (Δ-280); the
// toast's countdown stays.
const registryCss = fs.readFileSync(path.join(root, "css/registry.css"), "utf8")
assert.match(registryCss, /@keyframes ud-toast-countdown \{/, "css/registry.css defines ud-toast-countdown")
assert.match(files["tooltip.tsx"], /--motion-delay-tooltip/, "the tooltip delay comes from --motion-delay-tooltip")
assert.match(files["tooltip.tsx"], /aria-keyshortcuts=/, "a tooltip's shortcut is named on its trigger")

const outputDir = path.join(root, "public", "r")
assert.ok(fs.existsSync(outputDir), "public/r must contain committed registry output")
assert.equal(fs.readdirSync(outputDir).filter((file) => file.endsWith(".json")).length, requiredItems.length + 1)

for (const item of registry.items) {
  const outputPath = path.join(outputDir, `${item.name}.json`)
  assert.ok(fs.existsSync(outputPath), `built item is missing: ${item.name}.json`)
  const output = JSON.parse(fs.readFileSync(outputPath, "utf8"))
  assert.equal(output.$schema, "https://ui.shadcn.com/schema/registry-item.json")
  for (const file of output.files ?? []) {
    // autocrlf checks sources out as CRLF on Windows; which ending the build
    // embedded depends on the machine that ran it, so compare content, not bytes.
    const lf = (text) => text.replace(/\r\n/g, "\n")
    assert.equal(lf(file.content), lf(fs.readFileSync(path.join(root, file.path), "utf8")), `${item.name} output is stale: ${file.path}`)
  }
}

// Wave 3 slice 1 (W3-01, W3-03 to W3-06; D-86, D-87, D-88). TanStack Table 9 and Virtual 3 are pinned
// with ~ as Base UI is, and belong to the items that use them, never to core: core stays free of
// @tanstack/* beside @base-ui/react and sonner. ListRow, the selection model and useShortcut are in
// core and import no Base UI; undo-core.ts joins core because useShortcut reads its
// isEditableTarget (no React, no sonner). The bulk bar adds Base UI (its Menu and Picker) and stays out.
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"))
const devDependencies = pkg.devDependencies ?? {}
assert.equal(devDependencies["@tanstack/react-table"], "~9.3.1", "TanStack Table is pinned to the minor wave 3 measured")
assert.equal(devDependencies["@tanstack/react-virtual"], "~3.14.34", "TanStack Virtual is pinned to the minor wave 3 measured")
assert.doesNotMatch(coreSources, /from "@tanstack\//, "core stays free of @tanstack/*")
assert.ok(!(core.dependencies ?? []).some((dependency) => /^@tanstack\//.test(dependency)), "core installs no @tanstack/* package")
for (const name of ["list-row.tsx", "use-selection.ts", "selection-core.ts", "use-shortcut.ts", "undo-core.ts"]) {
  assert.ok(core.files.some((file) => file.path.endsWith(`/${name}`)), `core installs ${name}`)
}
assert.doesNotMatch(files["selection-core.ts"], /from "react"|from "@\/components\/ui\//, "selection-core.ts is plain: no React, no other item")
assert.match(files["use-selection.ts"], /from "@\/components\/ui\/selection-core"/, "useSelection runs the shared selection core")
assert.match(files["use-shortcut.ts"], /import \{ isEditableTarget \} from "@\/components\/ui\/undo-core"/, "useShortcut reuses undo-core's field guard")
assert.match(files["use-shortcut.ts"], /data-single-keys/, "single keys stand down when the person turned them off")
assert.match(files["use-appearance.ts"], /data-single-keys/, "the Appearance setting writes the single-key switch")
assert.ok(registry.items.find((item) => item.name === "list-row").files.some((file) => file.path.endsWith("/selection-core.ts")), "list-row installs the selection core it reads")
assert.match(files["list-row.tsx"], /className: "ud-list-row-title"/, "ListRow's title wears the static twin's class, one stylesheet for both")
assert.match(files["list-row.tsx"], /useShortcut\(/, "ListRow binds its keys through useShortcut")
assert.doesNotMatch(files["list-row.tsx"], /Pressable/, "a row's title is its own button or link, not a Pressable (plan 3.1)")
const bulkBarItem = registry.items.find((item) => item.name === "bulk-bar")
assert.ok(bulkBarItem.dependencies.includes("@base-ui/react@~1.9.0"), "the bulk bar pins the Base UI minor the spike measured")
assert.ok(core.files.some((file) => file.path.endsWith("/bulk-bar.tsx")), "the bulk bar is in core from v5.0.0 (Δ-240)")
assert.match(files["bulk-bar.tsx"], /role="group"/, "the bulk bar is a named group")
assert.doesNotMatch(files["bulk-bar.tsx"], /variant="default"|bg-\[var\(--primary\)\]/, "the bulk bar never uses the accent")
assert.match(files["bulk-bar.tsx"], /--bulk-bar-inset/, "the floating bar keeps the toasts above it on a phone, by its own inset (Δ-249)")
assert.doesNotMatch(files["bulk-bar.tsx"], /setProperty\("--toaster-inset-bottom"/, "the bar leaves --toaster-inset-bottom to the page (Δ-249)")
assert.match(files["toaster.tsx"], /max\(var\(--toaster-inset-bottom, 0px\), var\(--bulk-bar-inset, 0px\)\)/, "the toasts sit above the higher of the page's bar and the bulk bar (Δ-249)")

// Wave 3 slice 3 (W3-16 to W3-22; D-90, D-92, D-95). Search and LinkTabs are in core and import no
// Base UI; they render the static twins' classes. The filter bar adds Base UI (Menu, Picker, Drawer)
// and stays out of core; view-state.ts, which installs beside it, is plain.
for (const name of ["search.tsx", "link-tabs.tsx"]) {
  assert.ok(core.files.some((file) => file.path.endsWith(`/${name}`)), `core installs ${name}`)
}
const filterBarItem = registry.items.find((item) => item.name === "filter-bar")
assert.ok(filterBarItem.dependencies.includes("@base-ui/react@~1.9.0"), "the filter bar pins the Base UI minor the spike measured")
assert.ok(filterBarItem.files.some((file) => file.path.endsWith("/view-state.ts") && file.type === "registry:lib"), "the filter bar installs view-state.ts as a lib")
assert.ok(["filter-bar.tsx", "view-state.ts"].every((name) => core.files.some((file) => file.path.endsWith(`/${name}`))), "the filter bar and its address model are in core from v5.0.0 (Δ-240)")
assert.match(files["search.tsx"], /className="ud-search-clear"/, "Search wears the static twin's clear button")
assert.match(files["search.tsx"], /cn\("ud-search"/, "Search wears the static twin's wrapper")
assert.match(files["link-tabs.tsx"], /cn\("ud-link-tabs-item"/, "LinkTabs wears the static twin's item")
assert.match(files["tabs.tsx"], /"ud-link-tabs-item"/, "underline Tabs wear the link tabs' item")
assert.match(files["filter-bar.tsx"], /cn\("ud-filter-chip"/, "FilterChip wears the static twin's class")
assert.doesNotMatch(files["filter-bar.tsx"], /variant="default"|bg-\[var\(--primary\)\]/, "the filter bar never uses the accent")
assert.match(files["view-state.ts"], /export function browserAddress/, "view-state gives the browser's address adapter")

// Wave 3 slice 5 (W3-30 to W3-34; D-94, D-95). Progress is in core and imports no Base UI; it and
// EmptyState render their static twins' classes. The command menu adds Base UI (Autocomplete) and
// stays out of core; command-core.ts, which installs beside it, has no React.
assert.ok(core.files.some((file) => file.path.endsWith("/progress.tsx")), "core installs progress.tsx")
assert.doesNotMatch(files["progress.tsx"], /@base-ui|@radix-ui/, "Progress imports no Base UI and no Radix")
assert.match(files["progress.tsx"], /cn\("ud-progress"/, "Progress wears the static twin's track")
assert.match(files["progress.tsx"], /role="progressbar"/, "Progress is a progressbar")
assert.match(files["empty-state.tsx"], /cn\("ud-empty-state"/, "EmptyState wears the static twin's class")
const commandItem = registry.items.find((item) => item.name === "command-menu")
assert.ok(commandItem.dependencies.includes("@base-ui/react@~1.9.0"), "the command menu pins the Base UI minor the spike measured")
assert.ok(commandItem.files.some((file) => file.path.endsWith("/command-core.ts") && file.type === "registry:lib"), "the command menu installs command-core.ts as a lib")
assert.ok(["command-menu.tsx", "command-core.ts"].every((name) => core.files.some((file) => file.path.endsWith(`/${name}`))), "the command menu and its model are in core from v5.0.0 (Δ-240)")
assert.doesNotMatch(files["command-core.ts"], /from "react"|@base-ui/, "command-core.ts imports no React and no Base UI")
assert.doesNotMatch(files["command-menu.tsx"], /variant="default"|bg-\[var\(--primary\)\]/, "the command menu never uses the accent")

// Wave 4 slice 1 (W4-01, W4-05 to W4-07; D-99, D-100, D-105; Δ-192, Δ-193). react-day-picker 10
// and the date-fns it brings belong to the DatePicker (slice 3), never to core: core stays free of
// them beside @base-ui/react, sonner and @tanstack/*. date-core.ts is plain and installs as a lib.
assert.equal(devDependencies["react-day-picker"], "^10.0.3", "react-day-picker is the release wave 4 measured (D-100)")
assert.doesNotMatch(coreSources, /from "(?:react-day-picker|date-fns|@date-fns\/tz)/, "core stays free of react-day-picker, date-fns and @date-fns/tz")
assert.ok(!(core.dependencies ?? []).some((dependency) => /^(?:react-day-picker|date-fns|@date-fns\/tz)(?:@|$)/.test(dependency)), "core installs no date library")
for (const name of ["due-date", "relative-time"]) {
  const item = registry.items.find((entry) => entry.name === name)
  assert.ok(item.files.some((file) => file.path.endsWith("/date-core.ts") && file.type === "registry:lib"), `${name} installs date-core.ts as a lib`)
  assert.ok(!(item.dependencies ?? []).length, `${name} adds no package`)
}
assert.doesNotMatch(files["date-core.ts"], /from "|import\(/, "date-core.ts imports nothing: Intl only")
assert.match(files["due-date.tsx"], /<time\b/, "DueDate is a <time>")
assert.match(files["due-date.tsx"], /<Badge render=\{time\} variant="icon" tone="warning">/, "overdue is Badge B in the warning tone, rendering the time element (D-65, D-72)")
assert.match(files["relative-time.tsx"], /\[font-variant-numeric:tabular-nums\]/, "RelativeTime sets its figures tabular")
// D-105 (W4-07): Button wrap and GlobalVision's icon sizing; CardDescription a block.
assert.match(files["button.tsx"], /data-wrap(?:=|": )/, "Button names its wrap for the stylesheet and a test")
assert.ok(files["button.tsx"].includes("[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"), "a Button sizes its icons as GlobalVision's does")
assert.match(files["card.tsx"], /const CardDescription = React\.forwardRef<HTMLDivElement/, "CardDescription is a block, as GlobalVision's")

// Wave 4 slice 2 (W4-09 to W4-16, W4-34; D-96, D-98, D-104; Δ-196 to Δ-202, Δ-215). The
// Peek is not in core (its phone form is the Base UI Drawer); peek-core.ts is plain and installs as a
// lib. Docked and floating it is an aside, never a dialog, so J and K reach the list from inside it.
const peekItem = registry.items.find((item) => item.name === "peek")
assert.ok(peekItem.dependencies.includes("@base-ui/react@~1.9.0"), "the Peek pins the Base UI minor the spike measured")
assert.ok(peekItem.files.some((file) => file.path.endsWith("/peek-core.ts") && file.type === "registry:lib"), "the Peek installs peek-core.ts as a lib")
assert.ok(["peek.tsx", "peek-core.ts"].every((name) => core.files.some((file) => file.path.endsWith(`/${name}`))), "the Peek and its core are in core from v5.0.0 (Δ-240)")
assert.match(files["peek.tsx"], /^"use client"\r?\n/, "peek.tsx must preserve its App Router client boundary")
assert.doesNotMatch(files["peek-core.ts"], /from "react"|@base-ui/, "peek-core.ts imports no React and no Base UI")
assert.match(files["peek.tsx"], /<aside\b[\s\S]*?aria-labelledby=\{titleId\}[\s\S]*?data-slot="peek"/, "a docked or floating peek is an aside named by its title")
assert.doesNotMatch(files["peek.tsx"], /role="dialog"/, "a docked or floating peek is never a dialog")
assert.match(files["peek.tsx"], /role="separator"[\s\S]*?aria-orientation="vertical"[\s\S]*?aria-valuemin=\{PEEK_WIDTH_MIN\}[\s\S]*?aria-valuemax=\{PEEK_WIDTH_MAX\}/, "the resize handle is a vertical separator with its range")
assert.match(files["peek.tsx"], /<DrawerContent size="full"/, "on a phone the peek is the full-height Drawer (W4-09)")
assert.match(files["drawer.tsx"], /data-size=\{size\}/, "the Drawer names its size")
assert.match(files["description-list.tsx"], /data-variant=\{variant === "dense" \? "dense" : undefined\}/, "the dense list names its variant (D-98)")
assert.match(files["avatar.tsx"], /sm: "size-6 /, "the row avatar is 24px (D-104)")
// W4-34: the check takes no room at rest; a long press ticks and enters selection mode;
// a ContextMenu around the list leaves a touch's long press to it (W4-16 marks the row its menu acts on).
assert.match(files["list-row.tsx"], /data-selecting=/, "ListRows names its selection mode")
assert.match(files["list-row.tsx"], /data-long-press=\{longPress \? "select" : undefined\}/, "ListRows marks a list whose long press ticks")
assert.match(files["list-row.tsx"], /LONG_PRESS_MS = 500/, "a long press is 500ms, as the ContextMenu's")
assert.match(files["context-menu.tsx"], /\[data-long-press="select"\]/, "the ContextMenu leaves a list's long press to its selection")
assert.match(files["context-menu.tsx"], /data-menu-open/, "the ContextMenu marks the row it acts on")
// Wave 4 slice 3 (W4-17 to W4-20; D-100, D-102; Δ-203 to Δ-205). The DatePicker installs
// react-day-picker and the date-fns it brings by name, never in core; it wears the Picker's trigger
// looks and follows the Picker's overlay rule. The TimeField is on Base UI's Combobox. Breadcrumbs is
// in core and writes the static twin's markup; AppShellHeader shares the toolbar's panel top.
const datePickerItem = registry.items.find((item) => item.name === "date-picker")
for (const dependency of ["@base-ui/react@~1.9.0", "react-day-picker@^10.0.3", "date-fns@^4.1.0", "@date-fns/tz@^1.5.0"]) {
  assert.ok(datePickerItem.dependencies.includes(dependency), `the DatePicker installs ${dependency}`)
}
assert.ok(datePickerItem.files.some((file) => file.path.endsWith("/date-core.ts") && file.type === "registry:lib"), "the DatePicker installs date-core.ts as a lib")
for (const name of ["date-picker", "time-field"]) {
  const item = registry.items.find((entry) => entry.name === name)
  assert.ok(item.dependencies.includes("@base-ui/react@~1.9.0"), `${name} pins the Base UI minor the spike measured`)
  // v5.0.0 (Δ-240): the TimeField joins core; the DatePicker stays out for react-day-picker.
  assert.equal(core.files.some((file) => file.path.endsWith(`/${name}.tsx`)), name === "time-field", `${name} is ${name === "time-field" ? "" : "not "}in core`)
  const source = files[`${name}.tsx`]
  assert.match(source, /^"use client"\r?\n/, `${name}.tsx keeps its client boundary`)
  assert.match(source, /Portal container=\{host\}>/, `${name} portals into its host`)
  assert.match(source, /positionMethod(?: = |=)"fixed"/, `${name} positions fixed`)
  assert.match(source, /useEscapeGuard/, `${name} guards the first Escape`)
  assert.doesNotMatch(source, /\basChild\s*[=?:,}]/, `${name} composes with render, not asChild`)
  assert.match(source, /isolateEvent\(/, `${name} keeps its popup's events from the row around it`)
}
assert.match(files["date-picker.tsx"], /pickerTriggerBase, pickerTriggerLooks\[trigger\]/, "the DatePicker wears the Picker's trigger looks")
assert.match(files["picker.tsx"], /export const pickerTriggerBase =/, "the Picker exports its trigger base")
assert.match(files["picker.tsx"], /export const pickerTriggerLooks = \{/, "the Picker exports its trigger looks")
assert.match(files["date-picker.tsx"], /overlayPhoneSheet\.positioner/, "the DatePicker opens on the bottom edge below 768px, as the Picker")
assert.match(files["date-picker.tsx"], /Backdrop\s+data-slot=/, "the DatePicker is modal: a backdrop takes the closing press (D-85)")
assert.match(files["date-picker.tsx"], /weekStartsOn=\{1\}/, "weeks start on Monday")
assert.doesNotMatch(files["date-picker.tsx"], /--primary\b|variant="default"/, "the chosen day is the selected role, never the accent")
assert.match(files["date-picker.tsx"], /group-data-\[selected\]:bg-\[var\(--interactive-selected\)\]/, "the chosen day takes the selected role")
assert.doesNotMatch(files["date-picker.tsx"], /from "react-day-picker\/locale"/, "the DatePicker imports one locale at a time, never the barrel of every locale")
assert.match(files["time-field.tsx"], /from "@base-ui\/react\/combobox"/, "the TimeField is on Base UI's Combobox (Δ-204)")
assert.match(files["time-field.tsx"], /aria-\[invalid=true\]:border-\[var\(--tone-danger-foreground\)\]/, "the TimeField marks an invalid time as every field does")
assert.ok(core.files.some((file) => file.path.endsWith("/breadcrumbs.tsx")), "Breadcrumbs is in core")
assert.doesNotMatch(files["breadcrumbs.tsx"], /@base-ui|@radix-ui/, "Breadcrumbs imports no Base UI and no Radix")
assert.match(files["breadcrumbs.tsx"], /^"use client"\r?\n/, "breadcrumbs.tsx keeps its client boundary")
assert.match(files["breadcrumbs.tsx"], /cn\("ud-breadcrumbs"/, "Breadcrumbs wears the static twin's class")
assert.match(files["breadcrumbs.tsx"], /aria-current="page"/, "the page itself is aria-current")
assert.match(files["breadcrumbs.tsx"], /aria-haspopup="menu"/, "a crumb's chevron says it opens a menu")
assert.doesNotMatch(files["breadcrumbs.tsx"], /\s\/\s|"\/"|›/, "the separators are drawn by the stylesheet, never in the markup")
assert.match(files["app-shell.tsx"], /data-slot="app-shell-header"/, "AppShellHeader is in app-shell.tsx")
assert.match(files["app-shell.tsx"], /className=\{cn\("flex min-h-\[var\(--toolbar-height,var\(--control-height\)\)\] items-center gap-2", panelTop, className\)\}/, "the toolbar keeps its row on the shared panel top")
assert.match(files["app-shell.tsx"], /\n\s+panelTop,\n\s+"data-\[tabs\]:border-b-0",/, "AppShellHeader sits on the toolbar's panel top; its tabs replace the bottom rule")
assert.match(files["app-shell.tsx"], /<h1\b[\s\S]*?data-slot="app-shell-header-title"/, "a record's title is the page's h1")

// Wave 4 slice 4 (W4-22 to W4-27; D-97, D-101, Δ-207 to Δ-209 proposed). The record: PropertyList,
// RecordLayout, Steps and Disclosure are in core and import no Base UI and no sonner; EditableText
// fires toasts and Timeline is a product's feed, so both are installed by name. edit-core.ts is plain.
for (const name of ["property-list.tsx", "record-layout.tsx", "disclosure.tsx", "editable-text.tsx", "timeline.tsx"]) {
  assert.match(files[name], /^"use client"\r?\n/, `${name} must preserve its App Router client boundary`)
}
assert.doesNotMatch(files["steps.tsx"], /"use client"|useState|useEffect/, "Steps holds no state: it renders on a server, as ud-steps does")
// v5.0.0 (Δ-240): EditableText joins core with sonner; Timeline stays out, a product's feed.
assert.ok(core.files.some((file) => file.path.endsWith("/editable-text.tsx")), "editable-text is in core from v5.0.0")
assert.ok(!core.files.some((file) => file.path.endsWith("/timeline.tsx")), "timeline is not in core")
assert.ok(core.files.some((file) => file.path.endsWith("/edit-core.ts")), "edit-core.ts installs with editable-text, in core from v5.0.0")
const editableItem = registry.items.find((item) => item.name === "editable-text")
assert.ok(editableItem.files.some((file) => file.path.endsWith("/edit-core.ts") && file.type === "registry:lib"), "editable-text installs edit-core.ts as a lib")
assert.doesNotMatch(files["edit-core.ts"], /from "|import\(/, "edit-core.ts imports nothing: no React, no other item")
assert.match(files["steps.tsx"], /cn\("ud-steps"/, "Steps wears the static twin's class")
assert.match(files["disclosure.tsx"], /<details\b[\s\S]*cn\("ud-disclosure"/, "Disclosure is a native details wearing ud-disclosure")
assert.match(files["record-layout.tsx"], /cn\("ud-record"/, "RecordLayout wears ud-record")
assert.match(files["timeline.tsx"], /cn\("ud-timeline"/, "Timeline wears ud-timeline")
assert.match(files["editable-text.tsx"], /toast\.undo\(/, "EditableText offers Annuler (Kaleb, Q3)")
assert.match(files["editable-text.tsx"], /toast\.error\(/, "EditableText says a refusal in an error toast")
assert.match(files["property-list.tsx"], /aria-label=\{words\.locked\}/, "a read-only value's lock is named")
assert.match(staticCss, /\.ud-record \{[\s\S]*?var\(--content-max, none\)[\s\S]*?var\(--record-side-width, 18\.5rem\)/, "ud-record reads --content-max and --record-side-width")

// Wave 5 slice 4 (W5-20 to W5-24; D-112, Δ-235 to Δ-238 proposed). The edit grid fires toasts and
// adds TanStack Table, so it is installed by name; grid-core.ts installs beside it, plain. Undo has a
// redo stack, and the Toaster takes Ctrl or Cmd+Shift+Z and Ctrl+Y.
assert.match(files["edit-grid.tsx"], /^"use client"\r?\n/, "edit-grid.tsx must preserve its App Router client boundary")
assert.ok(!core.files.some((file) => file.path.endsWith("/edit-grid.tsx")), "edit-grid is not in core")
// v5.1.0 (Δ-267): grid-core.ts joined core with CommittedInput (slice B's checks, at the end); it
// still installs beside edit-grid.
const gridItem = registry.items.find((item) => item.name === "edit-grid")
assert.ok(gridItem.files.some((file) => file.path.endsWith("/grid-core.ts") && file.type === "registry:lib"), "edit-grid installs grid-core.ts as a lib")
assert.ok(gridItem.dependencies.some((dependency) => dependency.startsWith("@tanstack/react-table@")), "edit-grid declares TanStack Table")
assert.ok(gridItem.files.some((file) => file.path.endsWith("/edit-core.ts") && file.type === "registry:lib"), "edit-grid installs edit-core.ts beside it, as editable-text does")
assert.doesNotMatch(files["grid-core.ts"], /from "|import\(/, "grid-core.ts imports nothing: no React, no other item")
assert.match(files["edit-grid.tsx"], /from "@\/components\/ui\/edit-core"/, "EditGrid reuses edit-core, never a fork")
assert.match(files["edit-grid.tsx"], /role="grid"/, "EditGrid is a grid")
assert.match(files["edit-grid.tsx"], /toast\.undo\(/, "EditGrid offers Annuler (Kaleb, Q3)")
assert.match(files["edit-grid.tsx"], /redo: async/, "each grid change is redoable")
assert.match(files["edit-grid.tsx"], /<ConfirmDialog/, "a deleted line confirms first")
assert.match(files["edit-grid.tsx"], /<ResponsiveCollection mount="one"/, "under 768px only the list mounts")
assert.match(files["undo-core.ts"], /export function shouldHandleRedoKey/, "undo-core has the redo key's guard")
assert.match(files["toaster.tsx"], /shouldHandleRedoKey\(event\)/, "the Toaster takes the redo keys")

// v5.1.0: figures, table, board.
// Δ-267: CommittedInput is in core, and so is the figure model it shares with EditGrid (which imports
// nothing, as the wave 5 slice 4 checks hold); its figures wear the profile's numeric pair, as a table's do.
assert.ok(["committed-input.tsx", "grid-core.ts"].every((name) => core.files.some((file) => file.path.endsWith(`/${name}`))), "CommittedInput and grid-core.ts are in core from v5.1.0 (Δ-267)")
assert.match(files["committed-input.tsx"], /\[font-family:var\(--font-numeric\)\] \[font-variant-numeric:var\(--font-numeric-variant\)\]/, "CommittedInput's figures wear --font-numeric")
assert.match(files["committed-input.tsx"], /export const COMMITTED_INPUT_WORDS/, "CommittedInput's words are a record a page can read")

// v5.1.0: pickers and menus.
// Δ-270: Autocomplete, a free text with suggestions fetched as one types. Its runner is plain, the
// server's order stands (Base UI's own filtering off), and it waits the command menu's 150ms.
assert.match(files["autocomplete.tsx"], /^"use client"\r?\n/, "autocomplete.tsx must preserve its App Router client boundary")
assert.ok(core.files.some((file) => file.path.endsWith("/autocomplete.tsx")), "autocomplete is in core from v5.1.0")
const autocompleteItem = registry.items.find((item) => item.name === "autocomplete")
assert.ok(autocompleteItem.files.some((file) => file.path.endsWith("/autocomplete-core.ts") && file.type === "registry:lib"), "autocomplete installs autocomplete-core.ts as a lib")
assert.deepEqual(autocompleteItem.dependencies, ["@base-ui/react@~1.9.0", "lucide-react@~1.91.0"], "autocomplete adds no runtime dependency")
assert.doesNotMatch(files["autocomplete-core.ts"], /from "|import\(/, "autocomplete-core.ts imports nothing: no React, no other item")
assert.match(files["autocomplete-core.ts"], /export const SUGGEST_DELAY = 150\b/, "a server search runs 150ms after the last key (DESIGN.md \"Command menu\")")
assert.match(files["autocomplete.tsx"], /from "@base-ui\/react\/autocomplete"/, "Autocomplete is Base UI's")
assert.match(files["autocomplete.tsx"], /filteredItems=\{items\}/, "the server's suggestions are never filtered again")
assert.match(files["autocomplete.tsx"], /comboboxSurfaceClasses/, "Autocomplete wears the Combobox's surface")
assert.match(files["autocomplete.tsx"], /useEscapeGuard/, "inside a Dialog the first Escape closes the list only")
assert.match(designDoc, /### Choosing a select[\s\S]*?`Autocomplete`[\s\S]*?PROPOSED Δ-270[\s\S]*?### Choosing one of a few/, "DESIGN.md \"Choosing a select\" says when an Autocomplete")

// v5.1.0: shell and record.
// Δ-275: NavItem holds its count's room while it loads, and countProps reach the Counter and the placeholder.
assert.match(files["nav-item.tsx"], /countLoading \? \(\s*(?:\/\/[^\n]*\n\s*)*<Skeleton\s+data-slot="nav-item-count-loading"/, "a loading count is a Skeleton the counter's size")
assert.match(files["nav-item.tsx"], /<Counter count=\{count\} \{\.\.\.countProps\} \/>/)
assert.ok(registry.items.find((item) => item.name === "nav-item").registryDependencies.includes("@udesign/skeleton"), "nav-item names @udesign/skeleton")
// Δ-276: Fold's toggle is a button in its heading; its actions sit beside it; the body hides while folded.
assert.match(files["fold.tsx"], /^"use client"\r?\n/, "fold.tsx must preserve its App Router client boundary")
assert.match(files["fold.tsx"], /<Heading[^>]*>\s*<button\s+type="button"\s+data-slot="fold-toggle"\s+aria-expanded=\{open\}\s+aria-controls=/, "the toggle is a button inside the heading")
assert.match(files["fold.tsx"], /<\/Heading>[\s\S]*data-slot="fold-meta"[\s\S]*data-slot="fold-actions"/, "the meta and the actions sit after the heading, outside the toggle")
assert.match(files["fold.tsx"], /data-slot="fold-body" id=\{`\$\{id\}-body`\} hidden=\{!open\}/)
// Δ-277: Presence is one named image whose Tooltip repeats its name; not in core.
assert.match(files["presence.tsx"], /^"use client"\r?\n/, "presence.tsx must preserve its App Router client boundary")
assert.match(files["presence.tsx"], /role="img"\s+aria-label=\{label\}\s+tabIndex=\{0\}/, "Presence is one role=img element named by its sentence, a Tab stop")
assert.match(files["presence.tsx"], /<TooltipTrigger render=\{trigger\} aria-describedby=\{undefined\} \/>/, "its Tooltip repeats the name and describes nothing")
assert.ok(!registry.items.find((item) => item.name === "core").files.some((file) => file.path.endsWith("/presence.tsx")), "Presence is installed by name, not in core")
assert.deepEqual(registry.items.find((item) => item.name === "presence").registryDependencies, ["utils", "@udesign/avatar", "@udesign/tooltip"])
// Δ-274: a server root layout can import appearance-script (no "use client", no client import); the
// provider is a client component that calls the hook once and renders its context.
assert.doesNotMatch(files["appearance-script.tsx"], /^["']use client["']/m, "appearance-script.tsx stays a server-safe module")
assert.doesNotMatch(files["appearance-script.tsx"], /from "@\/components\/ui\/(?!appearance-script")/, "appearance-script.tsx imports no registry module")
assert.match(files["appearance-script.tsx"], /dangerouslySetInnerHTML=\{\{ __html: appearanceScript\(/)
assert.match(files["appearance-provider.tsx"], /^"use client"\r?\n/, "appearance-provider.tsx must preserve its App Router client boundary")
assert.match(files["appearance-provider.tsx"], /useAppearanceContext needs an AppearanceProvider above it/)
assert.ok(registry.items.find((item) => item.name === "use-appearance").files.some((file) => file.path.endsWith("/appearance-script.tsx")), "use-appearance installs appearance-script.tsx")
assert.deepEqual(registry.items.find((item) => item.name === "appearance-provider").registryDependencies, ["@udesign/use-appearance"])

// v5.1.0: confirm, undo, Radix.
// D-117 (proposed, amends D-115; Kaleb, 2026-12-17: "Confirm for steps that close or finish
// (Recommended)"): a confirm replaces the instant undo where it is safer, and "Toasts and undo" says
// the same three cases.
const confirmLast = designDoc.match(/\*\*Confirm, last\.\*\*[^\n]*/)?.[0] ?? ""
assert.match(confirmLast, /closes, finishes or hands something off/, '"Confirm, last" names the steps that confirm (D-117)')
assert.match(confirmLast, /others see the effect at once/)
assert.match(confirmLast, /a warning must be read first/)
assert.match(confirmLast, /D-117/)
const toastsAndUndo = designDoc.match(/### Toasts and undo\n[\s\S]*?(?=\n### )/)?.[0] ?? ""
assert.match(toastsAndUndo, /closes, finishes or hands something off[\s\S]*others see the effect at once[\s\S]*a warning must be read first/, '"Toasts and undo" names the same three cases (D-117)')
assert.match(toastsAndUndo, /D-117/)

// v5.1.0: filters and static twins.
// Δ-284: MetricCard and its static twin read one core with no React; MetricCard re-exports its names.
assert.doesNotMatch(files["metric-core.ts"], /from "react"|lucide-react/, "metric-core.ts imports no React, so dist/ud-static.js can run it")
assert.match(files["metric-card.tsx"], /from "@\/components\/ui\/metric-core"/, "MetricCard reads the shared metric core")
assert.match(files["metric-card.tsx"], /export type \{ MetricLanguage, MetricTone, MetricTrend \}/, "MetricCard re-exports the core's types")
// Δ-283: the code block wears its static twin's class, scrolls in a box in the Tab order, and copies
// the code exactly with a ghost CopyButton, never the accent.
assert.match(files["code-block.tsx"], /cn\("ud-code-block"/, "CodeBlock wears the static twin's class")
assert.match(files["code-block.tsx"], /cn\("ud-code"/, "Code wears the static twin's class")
assert.match(files["code-block.tsx"], /<pre data-slot="code-block-scroll" tabIndex=\{0\}>/, "a keyboard reaches the block's scroll box")
assert.match(files["code-block.tsx"], /<CopyButton value=\{code\} selectTarget=\{\(\) => shown\.current\} variant="ghost"/, "the copy is the code exactly, ghost, and selects the code when it fails")
assert.ok(registry.items.find((item) => item.name === "code-block").registryDependencies.includes("@udesign/copy-button"), "code-block installs copy-button")

// v5.2.0 slice s2 (Q-01, P-02): MetricGroup is a Card that keeps its slot and wears its static twin's
// class, a named group by default; MetricCard marks its root, so a card around it makes it flat, and
// draws its figure at the page title's size, at most 24px.
assert.match(files["metric-group.tsx"], /<Card ref=\{ref\} role=\{role\} data-metric-group="" className=\{cn\("ud-metric-group", className\)\}/, "MetricGroup is a Card wearing ud-metric-group")
assert.match(files["metric-group.tsx"], /role = "group"/, "MetricGroup is a group by default, named by its aria-label")
assert.deepEqual(registry.items.find((item) => item.name === "metric-group").registryDependencies, ["utils", "@udesign/card", "@udesign/metric-card"], "metric-group installs card and metric-card")
assert.match(files["metric-card.tsx"], /<Card ref=\{setRef\} data-tone=\{tone\} data-metric=""/, "MetricCard marks its root with data-metric")
assert.match(files["metric-card.tsx"], /text-\[length:min\(var\(--text-h1,1\.5rem\),1\.5rem\)\]/, "the figure is the page title's size, at most 24px (P-02)")
assert.doesNotMatch(files["metric-card.tsx"], /\btext-2xl\b/, "no off-scale text-2xl figure (P-02)")

// v5.1.0 slice G (Δ-285): the registry lint is kept in the repository, the rules eslint-config-next
// runs on a product's copies (the React Compiler rules and typescript-eslint's recommended set), and
// validate runs it.
assert.match(pkg.scripts["lint:registry"] ?? "", /eslint registry/, "package.json has the registry lint (Δ-285)")
assert.match(pkg.scripts.validate, /lint:registry/, "validate runs the registry lint (Δ-285)")
assert.ok(fs.existsSync(path.join(root, "eslint.config.mjs")), "eslint.config.mjs holds the registry lint's rules (Δ-285)")

console.log(`registry contract passed for ${registry.items.length} items`)
