import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

// Fail closed (ECH-527, docs/research/2026-12-components/workbench.md step 3): every component the
// registry ships has a workbench page, showcase/src/workbench/specs/<name>.tsx, whose spec carries
// the same name. A new registry item with no page fails here, before anyone has to notice it is
// missing from the rail. The test reads files only, so it needs no browser and imports no spec.

const ROOT = path.resolve(__dirname, "../..")
const SPECS = path.join(ROOT, "showcase/src/workbench/specs")

interface RegistryItem {
  name: string
  type: string
}

const registry = JSON.parse(readFileSync(path.join(ROOT, "registry.json"), "utf8")) as { items: RegistryItem[] }

/** Bundles install other items; they have no page of their own. A new bundle is added here on purpose. */
const BUNDLES = ["core"]
/**
 * Hooks draw nothing, so they have no matrix: each one names where it is shown instead. A new hook
 * is added here on purpose.
 */
const HOOKS: Record<string, string> = {
  "use-appearance": "examples/appearance-settings.tsx, and the showcase toolbar's Density control (W1-14, W1-15)",
  "use-overlay":
    "the Dialog, Sheet and Popover pages (?component=popover shows it inside both hosts) and showcase/fixtures.html?fixture=overlay-nesting (W2-04, W2-09)",
  "use-selection": "the ListRow and BulkBar pages (?component=list-row, ?component=bulk-bar) and the job queue (?page=ops-queue) (W3-03)",
  "use-shortcut": "the ListRow page's keys (J, K, X, Escape) and the job queue (?page=ops-queue), with the Appearance switch in examples/appearance-settings.tsx (W3-04)",
  "use-view-state":
    "the ViewTabs and DisplayOptions pages (?component=saved-views, ?component=display-options), the job queue (?page=ops-queue) and the production table (?page=ops-table) (W3-26)",
}

/**
 * Static batch 1's new patterns (W1-25, D-74, roadmap spec 22): a ud-* class in css/components.css
 * with a workbench page under the name its React twin will take in wave 3, and no registry item yet.
 * When the React twin lands, its name leaves this list and joins PAGES_BY_BUILDER.
 */
const STATIC_ONLY: Record<string, string> = {
  // Wave 4 slice 4 (W4-25, Δ-208): steps and disclosure have their React twins now (PAGES_BY_BUILDER).
  // Static batch 2 (W2-28, D-83): its React form is Pressable plus Card, so no twin is planned.
  "product-tile": "ud-product-tile",
}

/**
 * Pages that show one part of a registry item on its own (W3-17): the item's page shows the whole,
 * this one the part's states. Keyed by page name, the value the item it belongs to.
 */
const PARTS: Record<string, string> = {
  "filter-chip": "filter-bar",
  // Wave 4 slice 3 (W4-20, D-102): AppShellHeader, a part of app-shell.tsx with its own states.
  "app-shell-header": "app-shell",
}

/**
 * Who builds which page, so a failure names the owner. The pages were built in parallel; the test
 * passes once all of them are in the specs folder.
 */
const PAGES_BY_BUILDER: Record<string, readonly string[]> = {
  "engine (steps 0 to 2)": ["button"],
  "card agent": ["card", "metric-card"],
  "controls agent": [
    "icon-button",
    "input",
    "textarea",
    "native-select",
    "select",
    "checkbox",
    "switch",
    "slider",
    "tabs",
    "choice-group",
    "pressable",
    "task-check",
    "badge",
    "status-badge",
    "alert",
  ],
  "coverage (step 3)": [
    "avatar",
    "description-list",
    "dialog",
    "sheet",
    "tooltip",
    "table",
    "field",
    "empty-state",
    "responsive-collection",
    "gallery",
    "progress-ring",
    "rolling-consistency-chip",
    "moment",
    "spinner",
    "skeleton",
    "lockup",
    "page-canvas",
    "app-shell",
  ],
  "wave 1 slice 2 (W1-11)": ["nav-item", "counter"],
  "wave 2 slice 1 (W2-08)": ["popover"],
  "wave 2 slice 2 (W2-10 to W2-14)": ["kbd", "menu", "context-menu", "combobox", "picker"],
  "wave 2 slice 3 (W2-19, W2-20, W2-22)": ["toaster", "confirm-dialog", "drawer"],
  "wave 2 slice 4 (W2-29)": ["copy-button"],
  "wave 3 slice 1 (W3-05, W3-06)": ["list-row", "bulk-bar"],
  "wave 3 slice 2 (W3-09, W3-12)": ["data-table", "pagination"],
  "wave 3 slice 3 (W3-17 to W3-22)": ["filter-bar", "search", "link-tabs"],
  "wave 3 slice 4 (W3-24, W3-27, W3-28)": ["toggle-group", "saved-views", "display-options"],
  "wave 3 slice 5 (W3-31, W3-34)": ["command-menu", "progress"],
  "wave 4 slice 1 (W4-06)": ["due-date", "relative-time"],
  // Wave 4 slice 2 (W4-09 to W4-16): its pages here.
  "wave 4 slice 2 (W4-11)": ["peek"],
  // Wave 4 slice 3 (W4-17 to W4-21): its pages here.
  "wave 4 slice 3 (W4-17 to W4-20)": ["date-picker", "time-field", "breadcrumbs"],
  "wave 4 slice 4 (W4-22 to W4-26)": ["editable-text", "property-list", "record-layout", "timeline", "steps", "disclosure"],
  // Wave 4 slice 5 (W4-28 to W4-33): its pages here.
  // Wave 5 slice 1 (W5-01 to W5-07) adds no page: its parts keep theirs.
  // Wave 5 slice 2 (W5-08 to W5-12) adds no page: dialog, sheet, select and tooltip gain a compare block.
  // Wave 5 slice 3 (the board, D-111): its pages here.
  "wave 5 slice 3 (W5-16)": ["board"],
  // Wave 5 slice 4 (the edit grid, D-112): its pages here.
  "wave 5 slice 4 (W5-21)": ["edit-grid"],
  // Wave 5 slice 5 (integration): its pages here.
  // v5.1.0: figures, table, board.
  "v5.1.0 slice B (Δ-267)": ["committed-input"],

  // v5.1.0: pickers and menus.
  "v5.1.0 slice C (Δ-270)": ["autocomplete"],

  // v5.1.0: shell and record.
  "v5.1.0 slice D (Δ-274, Δ-276, Δ-277)": ["appearance-provider", "fold", "presence"],

  // v5.1.0: filters and static twins.
  "v5.1.0 slice F (Δ-283)": ["code-block"],

  // v5.2.0: figures and records.
  "v5.2.0 slice s2 (Q-01)": ["metric-group"],
  // v5.2.0: selection and tables.
  "v5.2.0 slice s1 (Q-06)": ["checkbox-field"],
  // v5.2.0: navigation and choices.
  "v5.2.0 slice 3 (Q-07)": ["appearance-settings"],

}

const components = registry.items
  .filter((item) => !BUNDLES.includes(item.name) && item.type !== "registry:hook")
  .map((item) => item.name)
const specFiles = readdirSync(SPECS)
  .filter((file) => file.endsWith(".tsx"))
  .map((file) => file.slice(0, -".tsx".length))
const builderOf = (name: string) => Object.entries(PAGES_BY_BUILDER).find(([, names]) => names.includes(name))?.[0] ?? "nobody yet: add it to PAGES_BY_BUILDER"

describe("workbench coverage", () => {
  it("knows every bundle in the registry by name", () => {
    const unknownBundles = registry.items.filter((item) => item.type === "registry:item" && !BUNDLES.includes(item.name))
    expect(
      unknownBundles.map((item) => item.name),
      "a registry:item that is not a known bundle needs a page or a place in BUNDLES",
    ).toEqual([])
  })

  it("knows every hook in the registry by name", () => {
    const hooks = registry.items.filter((item) => item.type === "registry:hook").map((item) => item.name)
    expect(hooks.sort(), "a registry:hook needs a line in HOOKS saying where it is shown").toEqual(Object.keys(HOOKS).sort())
  })

  it("names every registry component in the builders' lists, once", () => {
    const listed = Object.values(PAGES_BY_BUILDER).flat()
    expect([...listed].sort(), "PAGES_BY_BUILDER lists each registry component once, and nothing else").toEqual([...components].sort())
  })

  it.each(components)("gives %s a workbench page", (name) => {
    expect(specFiles, `${name} has no showcase/src/workbench/specs/${name}.tsx (built by ${builderOf(name)})`).toContain(name)
    const source = readFileSync(path.join(SPECS, `${name}.tsx`), "utf8")
    // The spec's name is the registry name: the index rejects a mismatch at runtime, this says so in CI.
    expect(source, `specs/${name}.tsx declares name: '${name}'`).toMatch(new RegExp(`\\bname:\\s*["'\`]${name}["'\`]`))
    expect(source, `specs/${name}.tsx has a default export`).toMatch(/export default\b/)
  })

  it("has no page for a component the registry does not ship, but the static-only patterns", () => {
    const orphans = specFiles.filter((name) => !components.includes(name) && !(name in STATIC_ONLY) && !(name in PARTS))
    expect(orphans, "a spec whose registry item was removed or renamed").toEqual([])
  })

  it.each(Object.entries(PARTS))("gives the part %s a page of its own, beside its item %s", (name, item) => {
    expect(components).toContain(item)
    expect(specFiles).toContain(name)
    const source = readFileSync(path.join(SPECS, `${name}.tsx`), "utf8")
    expect(source).toMatch(new RegExp(`\\bname:\\s*["'\`]${name}["'\`]`))
    expect(source).toContain(`registry/new-york/ui/${item}.tsx`)
  })

  it.each(Object.entries(STATIC_ONLY))("gives the static pattern %s a page that shows %s and no React twin yet", (name, cls) => {
    expect(components, `${name} is a registry item now: move it from STATIC_ONLY to PAGES_BY_BUILDER`).not.toContain(name)
    expect(specFiles).toContain(name)
    const source = readFileSync(path.join(SPECS, `${name}.tsx`), "utf8")
    expect(source).toMatch(new RegExp(`\\bname:\\s*["'\`]${name}["'\`]`))
    // The class on its element, alone or after the classes it composes with (ud-pressable ud-card ud-product-tile).
    expect(source).toMatch(new RegExp(`className="(?:[\\w-]+ )*${cls}"`))
    expect(source).toContain("source: 'css/components.css'")
    const css = readFileSync(path.join(ROOT, "css/components.css"), "utf8")
    expect(css, `css/components.css ships .${cls}`).toContain(`.${cls}`)
  })
})
