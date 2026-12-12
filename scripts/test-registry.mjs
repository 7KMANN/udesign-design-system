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
assert.match(files["tabs.tsx"], /TabsPrimitive\.Trigger[\s\S]*?min-h-\[var\(--touch-target-min\)\]/)
assert.match(files["select.tsx"], /SelectPrimitive\.ScrollUpButton[\s\S]*?min-h-\[var\(--touch-target-min\)\]/)
assert.match(files["select.tsx"], /SelectPrimitive\.ScrollDownButton[\s\S]*?min-h-\[var\(--touch-target-min\)\]/)

for (const clientFile of ["select.tsx", "choice-group.tsx", "gallery.tsx", "checkbox.tsx", "switch.tsx", "slider.tsx", "dialog.tsx", "sheet.tsx", "tooltip.tsx", "tabs.tsx"]) {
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

const checkboxRoot = files["checkbox.tsx"].match(/<CheckboxPrimitive\.Root[\s\S]*?>/)?.[0] ?? ""
const switchRoot = files["switch.tsx"].match(/<SwitchPrimitive\.Root[\s\S]*?>/)?.[0] ?? ""
assert.match(checkboxRoot, /size-\[var\(--touch-target-min\)\]/)
assert.match(switchRoot, /h-\[var\(--touch-target-min\)\]/)

// Regression guards for the GlobalVision UI-sweep upstream bug patches (v1.3.1).
assert.doesNotMatch(files["button.tsx"], /compact:\s*"[^"]*h-\[var\(--control-height-compact\)\] min-h-\[var\(--touch-target-min\)\]/, "button compact size must not flatten to a fixed 44px; use the max-md/pointer:coarse promotion pattern")
// An arbitrary media variant, not `pointer-coarse:`: Tailwind 3 has no pointer variants and drops it.
assert.match(files["button.tsx"], /max-md:min-h-\[var\(--touch-target-min\)\] \[@media\(pointer:coarse\)\]:min-h-\[var\(--touch-target-min\)\]/)
assert.match(files["app-shell.tsx"], /md:\[@media\(pointer:fine\)\]:\[&>\*\]:\[--touch-target-min:var\(--control-height-compact\)\]/)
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
assert.match(files["choice-group.tsx"], /--choice-columns-/, "the group writes its columns for the stylesheet's container queries")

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
assert.match(files["button.tsx"], /aria-busy=\{pending/, "a pending Button must report aria-busy")
assert.match(files["button.tsx"], /className="inline-flex items-center gap-2 opacity-0"/, "a pending Button must keep its children in the layout, or the width jumps")
assert.doesNotMatch(files["button.tsx"], /className="[^"]*\binvisible\b/, "a pending label hidden with visibility leaves the button with no accessible name")
assert.match(files["spinner.tsx"], /motion-safe:animate-spin/, "the spinner must not animate under prefers-reduced-motion")
assert.match(files["skeleton.tsx"], /\[animation-duration:var\(--motion-duration-ambient\)\]/)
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
assert.match(files["badge.tsx"], /: "whitespace-nowrap leading-\[var\(--text-xs-leading,1rem\)\]"/, "a badge holds one line by default: a status breaking in two in a table column reads as broken")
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
  "nav-item-height": "NavItem, wave 1",
  "content-max": "the record page, wave 4",
  "peek-width": "Peek, wave 4",
}
const staticCss = fs.readFileSync(path.join(root, "css/components.css"), "utf8")
const opsScreens = fs.readdirSync(path.join(root, "showcase/src/pages/ops")).map((file) => fs.readFileSync(path.join(root, "showcase/src/pages/ops", file), "utf8")).join("\n")
for (const hook of HOOKS) {
  const read = new RegExp(`var\\(--${hook}[,)]`)
  if (SCREEN_HOOKS[hook]) {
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
  ["app-shell.tsx", "md:bg-[var(--shell-panel,transparent)]"],
  ["table.tsx", "h-[var(--table-head-height,var(--row-height,var(--touch-target-min)))] px-[var(--cell-padding-x,1rem)] text-left"],
  ["table.tsx", "h-[var(--row-height,var(--touch-target-min))] px-[var(--cell-padding-x,1rem)] py-[var(--cell-padding-y,var(--surface-padding,1rem))]"],
  ["button.tsx", "px-[var(--control-padding-x,1rem)] py-2"],
  ["button.tsx", "px-[var(--control-padding-x-compact,0.75rem)]"],
  ["input.tsx", "px-[var(--field-padding-x,0.75rem)] py-[var(--field-padding-y,0.5rem)]"],
  ["textarea.tsx", "px-[var(--field-padding-x,0.75rem)] py-[var(--field-padding-y,0.5rem)]"],
  ["select.tsx", "px-[var(--field-padding-x,0.75rem)] py-[var(--field-padding-y,0.5rem)]"],
  ["native-select.tsx", "py-[var(--field-padding-y,0.5rem)] pl-[var(--field-padding-x,0.75rem)] pr-9"],
  ["badge.tsx", "text-[length:var(--text-xs,0.75rem)]"],
  ["badge.tsx", "leading-[var(--text-xs-leading,1rem)]"],
]) assert.ok(files[file].includes(literal), `${file} must read its token hook: ${literal}`)
// W0-02: every focus ring reads its width, and a ring drawn outside its control its offset.
// The fields' rings are drawn inside (DESIGN.md "Interaction states"), so they read the width only.
assert.doesNotMatch(allSource, /(?:^|[\s"'`])(?:[\w-]+:)*-?(?:outline-2|outline-offset-2)(?=[\s"'`]|$)/m, "a focus outline with a literal width or offset ignores --focus-ring-width and --focus-ring-offset")
assert.doesNotMatch(allSource, /(?:^|[\s"'`])(?:[\w-]+:)*focus-visible:ring-\d(?=[\s"'`]|$)/m, "a focus ring with a literal width ignores --focus-ring-width")
for (const [name, source] of Object.entries(files)) {
  const outline = source.includes("focus-visible:outline-[color:")
  if (!outline) continue
  assert.ok(source.includes("focus-visible:outline-[length:var(--focus-ring-width,2px)]"), `${name}: its focus outline must read --focus-ring-width`)
}
for (const name of ["input.tsx", "textarea.tsx", "select.tsx", "native-select.tsx"]) {
  assert.ok(files[name].includes("focus-visible:ring-[length:var(--focus-ring-width,2px)] focus-visible:ring-inset"), `${name}: the field's inset ring must read --focus-ring-width`)
}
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
// The inset, radius and panel move nothing below md, where the shell is a scrolling page.
const shellReads = [...files["app-shell.tsx"].matchAll(/"[^"\n]*"/g)].flatMap(([classes]) => classes.slice(1, -1).split(/\s+/)).filter((cls) => cls.includes("--shell-"))
assert.equal(shellReads.length, 7, "the toolbar reads the inset and the radius, the panes the inset, the radius and the panel")
for (const cls of shellReads) assert.match(cls, /^md:/, `app-shell.tsx reads a --shell-* hook below md: ${cls}`)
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
// The table's hairlines are the border role, not whatever colour the consumer's preflight sets
// (Tailwind 3 draws a bare border-b in a cool grey, ban 10).
for (const literal of [
  "[&_tr]:border-b-[length:var(--border-width,1px)] [&_tr]:border-[var(--border)]",
  "border-t-[length:var(--border-width,1px)] border-[var(--border)]",
  "border-b-[length:var(--border-width,1px)] border-[var(--border)]",
]) {
  assert.ok(files["table.tsx"].includes(literal), `table.tsx draws a hairline without the border role: ${literal}`)
}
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
  "badge.tsx": () => [...files["badge.tsx"].matchAll(/^\s+(?:subtle|solid|outline): "([^"]*)",?$/gm)].map(([, classes]) => classes),
  "sheet.tsx": () => [files["sheet.tsx"].match(/data-slot="sheet-content"\s+className=\{cn\("([^"]*)"/)?.[1] ?? ""],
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
}
assert.match(files["slider.tsx"], /\[outline:2px_solid_transparent\] focus-visible:outline /, "the slider thumb's outline must survive Tailwind 4")

// W0-10: a row lights on hover in the body only, as ud-table's does, and a selected row keeps
// its fill under the pointer.
assert.ok(files["table.tsx"].includes("[tbody>&:not([data-state=selected])]:hover:bg-[var(--interactive-hover)]"), "TableRow takes hover in the body only")
assert.doesNotMatch(files["table.tsx"], /(?:^|\s|")hover:bg-/, "a header or footer TableRow must not take the hover fill")

// data-slot names a component's parts, so an overlay stylesheet can reach them (W0-01, after
// shadcn's convention). Every part that renders an element carries one, written before
// {...props} so a caller can still set its own. Fail-closed both ways: a file with no entry, a
// slot the file does not write, a slot the map does not list, and an exported part with no slot
// all fail.
const SLOTS = {
  "alert.tsx": ["alert", "alert-title", "alert-description"],
  "app-shell.tsx": ["app-shell", "app-shell-sidebar", "app-shell-toolbar", "app-shell-panes", "app-shell-pane"],
  "avatar.tsx": ["avatar"],
  "badge.tsx": ["badge"],
  "button.tsx": ["button"],
  "card.tsx": ["card", "card-header", "card-title", "card-description", "card-content", "card-footer"],
  "checkbox.tsx": ["checkbox", "checkbox-box", "checkbox-indicator"],
  "choice-group.tsx": ["choice-group", "choice-group-items", "choice-group-item", "choice-group-mark", "choice-label", "choice-detail", "choice-group-note"],
  "description-list.tsx": ["description-list", "description-term", "description-details"],
  "dialog.tsx": ["dialog-trigger", "dialog-close", "dialog-overlay", "dialog-content", "dialog-header", "dialog-footer", "dialog-title", "dialog-description"],
  "empty-state.tsx": ["empty-state", "empty-state-icon", "empty-state-title", "empty-state-description", "empty-state-action"],
  "field.tsx": ["field", "field-label", "field-description", "field-error"],
  "gallery.tsx": ["gallery"],
  "icon-button.tsx": [],
  "input.tsx": ["input"],
  "lockup.tsx": ["lockup"],
  "metric-card.tsx": ["metric-card-label", "metric-card-value", "metric-card-detail"],
  "moment.tsx": ["moment"],
  "native-select.tsx": ["native-select", "native-select-control", "native-select-icon"],
  "page-canvas.tsx": ["page-canvas", "page-section", "page-header", "contact-footer"],
  "pressable.tsx": ["pressable"],
  "progress-ring.tsx": ["progress-ring"],
  "responsive-collection.tsx": ["responsive-collection"],
  "rolling-consistency-chip.tsx": [],
  "select.tsx": ["select-group", "select-value", "select-trigger", "select-scroll-up-button", "select-scroll-down-button", "select-content", "select-viewport", "select-label", "select-item", "select-item-indicator", "select-separator"],
  "sheet.tsx": ["sheet-trigger", "sheet-close", "sheet-overlay", "sheet-content", "sheet-header", "sheet-footer", "sheet-title", "sheet-description"],
  "skeleton.tsx": ["skeleton"],
  "slider.tsx": ["slider", "slider-track", "slider-range", "slider-thumb"],
  "spinner.tsx": ["spinner"],
  "status-badge.tsx": [],
  "switch.tsx": ["switch", "switch-thumb"],
  "table.tsx": ["table-container", "table", "table-header", "table-body", "table-footer", "table-row", "table-head", "table-cell", "table-caption"],
  "tabs.tsx": ["tabs", "tabs-list", "tabs-trigger", "tabs-content"],
  "task-check.tsx": ["task-check", "task-check-box"],
  "textarea.tsx": ["textarea"],
  "tooltip.tsx": ["tooltip-trigger", "tooltip-content"],
}
// An item that renders another item is that part and keeps its slot (wave-0-plan.md section 4).
// MetricCard keeps "card", so a rule for cards still reaches it, and names its tone.
const WEARS = { IconButton: ["button", "<Button"], StatusBadge: ["badge", "<Badge"], RollingConsistencyChip: ["badge", "<Badge"], MetricCard: ["card", "<Card"] }
// Exports that render no element of their own (a provider, a root that only holds state, a
// portal), and exports that are not components.
const NO_ELEMENT = ["Dialog", "DialogPortal", "Sheet", "SheetPortal", "Select", "Tooltip", "TooltipProvider"]
const NOT_COMPONENTS = ["toneClasses", "buttonSizes", "buttonVariants"]
const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()
const uiDir = path.join(root, "registry/new-york/ui")
const tsxFiles = fs.readdirSync(uiDir).filter((file) => file.endsWith(".tsx")).sort()
assert.deepEqual(tsxFiles, Object.keys(SLOTS).sort(), "every registry component file has a data-slot entry, and only those")
for (const file of tsxFiles) {
  const source = fs.readFileSync(path.join(uiDir, file), "utf8")
  const written = [...source.matchAll(/data-slot="([a-z-]+)"/g)].map((m) => m[1])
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
    if (WEARS[name]) {
      assert.ok(source.includes(WEARS[name][1]), `${name} must render ${WEARS[name][1].slice(1)}, whose slot "${WEARS[name][0]}" it wears`)
      continue
    }
    assert.ok(SLOTS[file].includes(kebab(name)), `${file} exports ${name}, which renders no data-slot="${kebab(name)}"; add the slot, or list it as rendering no element`)
  }
}
assert.match(files["metric-card.tsx"], /<Card ref=\{ref\} data-tone=\{tone\}/, "MetricCard names its tone on the card, so an overlay that restyles cards can keep it")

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

const core = registry.items.find((item) => item.name === "core")
assert.equal(core.type, "registry:item")
assert.equal(core.files.length, 30, "core must install the complete supported source set")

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

console.log(`registry contract passed for ${registry.items.length} items`)
