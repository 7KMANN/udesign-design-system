// @vitest-environment node
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import zlib from "node:zlib"
import { afterAll, describe, expect, it } from "vitest"

import { checkProject, coverOf, cropRows, defaultPair, rowsOf, safeRelative, shotUrl, sideOf, summarize, themesOf, widthsOf } from "../../showcase/src/projects/manifest"
import type { Project } from "../../showcase/src/projects/types"
// @ts-ignore: a plain ES module script, no types
import { buildScreens, formatManifest, parseShotName, refresh, titleOf } from "../../scripts/project-shots.mjs"

// The projects gallery (ECH-580): reading a manifest (checkProject and the page's helpers), every
// manifest in projects/, and the script that writes them (scripts/project-shots.mjs).

const repo = path.resolve(__dirname, "../..")

function project(overrides: Partial<Project> = {}): Project {
  return {
    id: "demo",
    name: "Demo",
    what: "A demo product.",
    version: "v5.0.0",
    updated: "2026-12-17",
    compare: "before-after",
    looks: [
      { id: "before", label: "Before" },
      { id: "after", label: "v5.0.0", version: "v5.0.0" },
    ],
    screens: [
      {
        id: "home",
        title: "Home",
        shots: [
          { look: "before", width: 1280, theme: "light", src: "demo/before/home-1280.png", w: 1280, h: 800 },
          { look: "before", width: 375, theme: "light", src: "demo/before/home-375.png", w: 375, h: 3000 },
          { look: "after", width: 1280, theme: "light", src: "demo/after/home-light-1280.png", w: 1280, h: 2400 },
          { look: "after", width: 1280, theme: "dark", src: "demo/after/home-dark-1280.png", w: 1280, h: 2400 },
          { look: "after", width: 375, theme: "light", src: "demo/after/home-light-375.png", w: 750, h: 1700 },
        ],
      },
      {
        id: "settings",
        title: "Settings",
        shots: [{ look: "after", width: 1280, theme: "dark", src: "demo/after/settings-dark-1280.png", w: 1280, h: 800 }],
      },
    ],
    ...overrides,
  }
}

const problemsOf = (raw: unknown) => checkProject(raw).problems

describe("checkProject", () => {
  it("takes a well formed manifest", () => {
    const { project: checked, problems } = checkProject(project())
    expect(problems).toEqual([])
    expect(checked?.id).toBe("demo")
  })

  it("refuses what is not an object", () => {
    expect(checkProject(null).project).toBeNull()
    expect(checkProject([]).problems).toEqual(["The manifest must be a JSON object."])
  })

  it("names each missing or wrong field", () => {
    const problems = problemsOf({ ...project(), id: "Demo One", name: "", updated: "17 Dec", compare: "side-by-side" })
    expect(problems).toContain("id must be lowercase letters, digits and hyphens.")
    expect(problems).toContain("name is required.")
    expect(problems).toContain("updated must be a date, YYYY-MM-DD.")
    expect(problems).toContain('compare must be "before-after" or "looks".')
  })

  it("needs two looks with unique ids, and shots of known looks only", () => {
    expect(problemsOf(project({ looks: [{ id: "after", label: "v5.0.0" }] }))).toContain("looks must list at least two looks: before and after.")
    expect(problemsOf(project({ looks: [{ id: "a", label: "A" }, { id: "a", label: "B" }] }))).toContain('The look "a" is listed twice.')
    const stray = project()
    stray.screens[0].shots[0].look = "v4"
    expect(problemsOf(stray)).toContain('The screen "home", shot 1: "v4" is not a look of the project.')
  })

  it("refuses a picture path that could leave the screenshots folder", () => {
    for (const src of ["../secret.png", "demo/../../secret.png", "/etc/shot.png", "C:/Windows/shot.png", "demo\\shot.png", "demo//shot.png", "demo/./shot.png", "demo/shot.json"]) {
      const bad = project()
      bad.screens[0].shots[0].src = src
      expect(problemsOf(bad), src).toContain('The screen "home", shot 1: src must be a png, jpg or webp under the screenshots folder, with forward slashes.')
    }
    expect(safeRelative("ech527/migrate-2/gatts/after-grid-light-1280.png")).toBe(true)
    expect(safeRelative("a\u0000b.png")).toBe(false)
  })

  it("refuses two shots of one screen for the same look, width and theme", () => {
    const twice = project()
    twice.screens[0].shots.push({ ...twice.screens[0].shots[0], src: "demo/before/home-again-1280.png" })
    expect(problemsOf(twice)).toContain('The screen "home" has two shots for before 1280 light.')
  })

  it("checks the pair, the cover, the look sources and the em dash rule", () => {
    expect(problemsOf(project({ pair: ["before", "before"] }))).toContain("pair must name two different looks of the project.")
    expect(problemsOf(project({ cover: "nowhere" }))).toContain("cover must name a screen of the project.")
    expect(problemsOf(project({ looks: [{ id: "before", label: "Before", source: { dir: "../out" } }, { id: "after", label: "After" }] }))).toContain(
      "looks[0].source.dir must be a folder under the screenshots folder, with forward slashes.",
    )
    expect(problemsOf(project({ what: "A demo \u2014 product." }))).toContain("No em dashes: use a colon or a hyphen.")
  })
})

describe("what the page shows", () => {
  it("lists the widths phone first and the themes light first", () => {
    expect(widthsOf(project())).toEqual([375, 1280])
    expect(themesOf(project())).toEqual(["light", "dark"])
  })

  it("compares the first and last looks unless the manifest names a pair", () => {
    expect(defaultPair(project())).toEqual(["before", "after"])
    expect(defaultPair(project({ looks: [...project().looks, { id: "c", label: "C" }], pair: ["before", "c"] }))).toEqual(["before", "c"])
  })

  it("falls back to light for a look with no dark shot, and says so", () => {
    const home = project().screens[0]
    expect(sideOf(home, "before", 1280, "dark")).toEqual({ shot: home.shots[0], fallback: true })
    expect(sideOf(home, "after", 1280, "dark")?.fallback).toBe(false)
    expect(sideOf(home, "before", 1280, "light")?.fallback).toBe(false)
    expect(sideOf(home, "after", 1440, "light")).toBeNull()
  })

  it("shows a screen when one of the two looks has it in that theme", () => {
    const light = rowsOf(project(), "before", "after", 1280, "light")
    expect(light.map((row) => row.screen.id)).toEqual(["home"])
    const dark = rowsOf(project(), "before", "after", 1280, "dark")
    expect(dark.map((row) => row.screen.id)).toEqual(["home", "settings"])
    expect(dark[1].before).toBeNull()
    expect(rowsOf(project(), "before", "after", 375, "dark")).toEqual([])
  })

  it("cuts a shot to its device's first window, unless it is barely taller", () => {
    const [desk, phone] = project().screens[0].shots
    expect(cropRows(desk)).toBeNull()
    expect(cropRows(phone)).toBe(812)
    expect(cropRows({ ...phone, w: 750, h: 1700 })).toBeNull()
    expect(cropRows({ ...desk, h: 2400 })).toBe(800)
    expect(cropRows({ ...desk, width: 1440, w: 1440, h: 5000 })).toBe(900)
  })

  it("writes a shot's address with each part encoded, and its rows when cut", () => {
    const shot = { ...project().screens[0].shots[0], src: "a b/c#d.png" }
    expect(shotUrl(shot)).toBe("/projects/shots/a%20b/c%23d.png")
    expect(shotUrl(shot, 800)).toBe("/projects/shots/a%20b/c%23d.png?top=800")
  })

  it("sums a project up for the list, its cover from the after look", () => {
    const summary = summarize("demo", project())
    expect(summary).toMatchObject({ id: "demo", name: "Demo", screens: 2, looks: ["Before", "v5.0.0"] })
    expect(summary.cover?.src).toBe("demo/after/home-light-1280.png")
    expect(coverOf(project({ cover: "settings" }))?.src).toBe("demo/after/settings-dark-1280.png")
    expect(summarize("other", project()).problems).toEqual(['The id "demo" must match the file name, other.json.'])
    expect(summarize("broken", { name: "Broken" })).toMatchObject({ id: "broken", name: "Broken", screens: 0 })
  })
})

describe("the manifests in projects/", () => {
  const dir = path.join(repo, "projects")
  const files = fs.readdirSync(dir).filter((name) => name.endsWith(".json"))

  it("has one per project the design system applies to", () => {
    expect(files.length).toBeGreaterThanOrEqual(8)
  })

  it.each(files)("%s has no problem, matches its file name and reads from its looks' folders", (file) => {
    const raw = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"))
    const { project: checked, problems } = checkProject(raw)
    expect(problems).toEqual([])
    expect(checked?.id).toBe(file.slice(0, -".json".length))
    for (const screen of checked!.screens) {
      for (const shot of screen.shots) {
        const look = checked!.looks.find((entry) => entry.id === shot.look)!
        if (look.source) expect(shot.src.startsWith(`${look.source.dir}/`), `${screen.id} ${shot.src}`).toBe(true)
      }
    }
  })
})

// ---------------------------------------------------------------------------------------------
// scripts/project-shots.mjs

describe("parseShotName", () => {
  it("reads the screen, the width and the theme from a name", () => {
    expect(parseShotName("after-detail-dark-1280.png", { prefix: "after-" })).toEqual({ screen: "detail", width: 1280, theme: "dark" })
    expect(parseShotName("console-archived-375-light.png")).toEqual({ screen: "console-archived", width: 375, theme: "light" })
    expect(parseShotName("ops-staff-list-1280.png")).toEqual({ screen: "ops-staff-list", width: 1280, theme: "light" })
  })

  it("keeps digits that are not the width, takes the last width-like part", () => {
    expect(parseShotName("shop-work-orders-0000W00009-light-1440-en.png", { drop: ["en"] })).toEqual({ screen: "shop-work-orders-0000w00009", width: 1440, theme: "light" })
    expect(parseShotName("shop-projects-5-light-375-en.png", { drop: ["en"] })).toEqual({ screen: "shop-projects-5", width: 375, theme: "light" })
  })

  it("applies the look's drop and rename", () => {
    expect(parseShotName("before-grid-native-light-1280.png", { prefix: "before-", drop: ["native"] })).toEqual({ screen: "grid", width: 1280, theme: "light" })
    expect(parseShotName("ops-fonts-default-375-dark.png", { rename: { "ops-fonts-default": "fontadmin-default" } })).toEqual({ screen: "fontadmin-default", width: 375, theme: "dark" })
  })

  it("says why it skips a file", () => {
    expect(parseShotName("NOTES.md")).toEqual({ skip: "not a png" })
    expect(parseShotName("before-home-1280.png", { prefix: "after-" })).toEqual({ skip: "another prefix" })
    expect(parseShotName("comparaison.png")).toEqual({ skip: "no width in the name" })
  })

  it("titles a new screen from its name", () => {
    expect(titleOf("writer-test-bulk")).toBe("Writer test bulk")
  })
})

/** A real PNG of the given size, as the script and the server read it. */
function png(width: number, height: number): Buffer {
  const crc = (buffer: Buffer) => {
    const out = Buffer.alloc(4)
    out.writeUInt32BE(zlib.crc32(buffer) >>> 0, 0)
    return out
  }
  const chunk = (type: string, data: Buffer) => {
    const length = Buffer.alloc(4)
    length.writeUInt32BE(data.length, 0)
    const body = Buffer.concat([Buffer.from(type, "ascii"), data])
    return Buffer.concat([length, body, crc(body)])
  }
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width, 0)
  header.writeUInt32BE(height, 4)
  header[8] = 8
  header[9] = 2
  const rows = Buffer.alloc((width * 3 + 1) * height)
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", header), chunk("IDAT", zlib.deflateSync(rows)), chunk("IEND", Buffer.alloc(0))])
}

describe("buildScreens and refresh", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "ud-project-shots-"))
  afterAll(() => fs.rmSync(root, { recursive: true, force: true }))
  const write = (file: string, width: number, height: number) => {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true })
    fs.writeFileSync(path.join(root, file), png(width, height))
  }
  write("p/one/before-home-1280.png", 1280, 800)
  write("p/one/before-home-375.png", 375, 900)
  write("p/one/after-home-light-1280.png", 1280, 1600)
  write("p/one/after-home-dark-1280.png", 1280, 1600)
  write("p/one/after-zeta-light-1280.png", 1280, 800)
  write("p/one/after-alpha-light-1280.png", 1280, 800)
  fs.writeFileSync(path.join(root, "p/one/NOTES.md"), "notes")

  const seed = {
    id: "p",
    name: "P",
    what: "A product.",
    version: "v5.0.0",
    updated: "2026-01-01",
    compare: "before-after",
    looks: [
      { id: "before", label: "Before", source: { dir: "p/one", prefix: "before-" } },
      { id: "after", label: "v5.0.0", source: { dir: "p/one", prefix: "after-" } },
    ],
    screens: [
      { id: "zeta", title: "Zeta, by hand", shots: [] },
      { id: "gone", title: "Gone", shots: [] },
    ],
  }

  it("keeps the manifest's titles and order, adds new screens in name order, drops screens with no shot", () => {
    const { screens, report } = buildScreens(seed, root)
    expect(screens.map((screen: { id: string }) => screen.id)).toEqual(["zeta", "alpha", "home"])
    expect(screens[0].title).toBe("Zeta, by hand")
    expect(screens[1].title).toBe("Alpha")
    expect(report.removed).toEqual(["gone"])
    expect(report.looks).toEqual({ before: 2, after: 4 })
    const home = screens.find((screen: { id: string }) => screen.id === "home")
    expect(home.shots).toEqual([
      { look: "before", width: 1280, theme: "light", src: "p/one/before-home-1280.png", w: 1280, h: 800 },
      { look: "before", width: 375, theme: "light", src: "p/one/before-home-375.png", w: 375, h: 900 },
      { look: "after", width: 1280, theme: "light", src: "p/one/after-home-light-1280.png", w: 1280, h: 1600 },
      { look: "after", width: 1280, theme: "dark", src: "p/one/after-home-dark-1280.png", w: 1280, h: 1600 },
    ])
  })

  it("writes a manifest checkProject takes, and moves updated only when the screens change", () => {
    const first = refresh(seed, root)
    expect(first.changed).toBe(true)
    expect(checkProject(first.project).problems).toEqual([])
    const again = refresh({ ...first.project, updated: "2026-02-02" }, root)
    expect(again.changed).toBe(false)
    expect(again.project.updated).toBe("2026-02-02")
  })

  it("formats one shot per line, and reads back the same", () => {
    const { project: written } = refresh(seed, root)
    const text = formatManifest(written)
    expect(text).toContain('{ "look": "before", "width": 1280, "theme": "light", "src": "p/one/before-home-1280.png", "w": 1280, "h": 800 }')
    expect(JSON.parse(text)).toEqual(written)
  })

  it("stops on a look whose folder is not there", () => {
    expect(() => buildScreens({ ...seed, looks: [{ id: "before", label: "Before", source: { dir: "p/missing" } }, seed.looks[1]] }, root)).toThrow(/is not there/)
  })
})
