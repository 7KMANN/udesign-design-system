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
  "--motion-duration-standard": "the disclosure transition (dialog, sheet, panel) is the intent this belongs to, and it is not wired in the registry yet - see --motion-easing-enter",
  "--motion-easing-enter": "used by application-level enter transitions; the Radix-presence components here need keyframes, not a transition, to hold an exit - that is a separate change",
  "--motion-easing-exit": "same as --motion-easing-enter",
  "--motion-delay-indicator": "application code owns when its own pending indicator appears; the registry primitives render theirs immediately under a caller-controlled flag",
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
  // offers no way to do it. Clickable rows and cards are Pressable.
  const unreachable = Object.keys(sources).filter(
    (file) => PRESS.test(sources[file]) && !(sources[file].includes("focus-visible:") && RENDERS_PRESSABLE.test(sources[file])),
  )
  assert.deepEqual(unreachable, [], `press styling with no focusable control and focus-visible treatment: ${unreachable.join(", ")}`)
})

test("focus rings use focus-visible, never focus", () => {
  // :focus fires on mouse click too, so the ring flashes on every press.
  const offenders = Object.keys(sources).filter((file) => /(?<![\w-])focus:(?:ring|outline)/.test(sources[file]))
  assert.deepEqual(offenders, [], `focus: where the system requires focus-visible: ${offenders.join(", ")}`)
})
