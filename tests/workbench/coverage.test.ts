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
}

const components = registry.items.filter((item) => !BUNDLES.includes(item.name)).map((item) => item.name)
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

  it("has no page for a component the registry does not ship", () => {
    const orphans = specFiles.filter((name) => !components.includes(name))
    expect(orphans, "a spec whose registry item was removed or renamed").toEqual([])
  })
})
