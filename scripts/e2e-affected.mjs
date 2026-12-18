// Picks the browser specs a change can affect, for checks during the work and in review.
// `npm run validate` still runs everything before a release; this only replaces the quick set
// (test:e2e:quick) where a slice or a fix round would otherwise run all of it.
//
//   node scripts/e2e-affected.mjs <base>            list the specs and why each was picked
//   node scripts/e2e-affected.mjs <base> --run [-- playwright args]
//                                                   run them: Chromium, axe tests left out, as the quick set
//   node scripts/e2e-affected.mjs <base> --head=<ref>
//                                                   list for a branch without checking it out (review)
//
// <base> is the commit the work started from (a slice's branch point). Uncommitted and untracked
// files count. A spec is picked when:
// - it changed, or a helper it imports changed, or one of its baseline pictures changed;
// - its text names a registry component, showcase spec or showcase page that changed (kebab or
//   Pascal case: `list-row` or `ListRow`);
// - its text names a component whose `.ud-*` classes changed in css/ (the longest component name
//   the class starts with: `.ud-list-row-controls` is `list-row`).
// A change it cannot place (tokens, a css line outside any `.ud-*` rule, the configs, package.json,
// the e2e server) runs the whole quick set instead, and says which file did it.
import { execFileSync, spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

const args = process.argv.slice(2)
const dash = args.indexOf("--")
const own = dash === -1 ? args : args.slice(0, dash)
const extra = dash === -1 ? [] : args.slice(dash + 1)
const base = own.find((a) => !a.startsWith("--"))
const run = own.includes("--run")
const head = own.find((a) => a.startsWith("--head="))?.slice(7)
if (!base) {
  console.error("usage: node scripts/e2e-affected.mjs <base> [--run | --head=<ref>] [-- playwright args]")
  process.exit(2)
}

const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 64 << 20 }).trim()
const lines = (s) => s.split("\n").map((l) => l.trim()).filter(Boolean)
const E2E = "tests/e2e"

const range = head ? [base, head] : [base]
const changed = [
  ...new Set([...lines(git("diff", "--name-only", ...range)), ...(head ? [] : lines(git("ls-files", "--others", "--exclude-standard")))]),
].map((p) => p.replace(/\\/g, "/"))

const testFiles = fs.readdirSync(E2E).filter((f) => f.endsWith(".ts"))
const text = Object.fromEntries(testFiles.map((f) => [f, fs.readFileSync(path.join(E2E, f), "utf8")]))
const ENGINE_LEG = /-(firefox|webkit)\.spec\.ts$/
const specs = testFiles.filter((f) => f.endsWith(".spec.ts") && !ENGINE_LEG.test(f))

const stem = (p) => path.basename(p).replace(/\.(tsx?|html|css)$/, "")
const pascal = (s) => s.split(/[-_.]/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join("")
const importsOf = (helper) => {
  const re = new RegExp(`from\\s+["']\\./${helper.replace(/\.ts$/, "")}(\\.ts)?["']`)
  return specs.filter((s) => re.test(text[s]))
}
const naming = (name) => {
  const kebab = new RegExp(`(^|[^a-z0-9-])${name}([^a-z0-9-]|$)`)
  const big = name.length > 3 ? new RegExp(`\\b${pascal(name)}\\b`) : null
  return specs.filter((s) => kebab.test(text[s]) || (big && big.test(text[s])))
}

const components = new Set(
  lines(git("ls-files", "registry", "showcase/src/workbench/specs"))
    .filter((p) => /\.tsx$/.test(p))
    .map(stem),
)
const GENERIC = new Set(["index", "main", "app", "types", "utils", "example-kit", "workbench"])
const WHOLE = /^(tokens\/|package(-lock)?\.json$|playwright\.config\.ts$|vite\.config\.ts$|tsconfig\.json$|scripts\/e2e-server\.mjs$)/

const picked = new Map()
const pick = (list, why) => list.forEach((s) => picked.has(s) || picked.set(s, why))
const whole = []

for (const p of changed) {
  const name = path.basename(p)
  if (p.startsWith(`${E2E}/`)) {
    const snap = p.match(/tests\/e2e\/([^/]+\.spec\.ts)-snapshots\//)
    if (snap) pick(specs.includes(snap[1]) ? [snap[1]] : [], `its baseline ${name} changed`)
    else if (specs.includes(name)) pick([name], "changed")
    else if (name.endsWith(".ts")) pick(importsOf(name), `imports ${name}, which changed`)
    continue
  }
  if (WHOLE.test(p)) {
    whole.push(p)
    continue
  }
  if (p.startsWith("css/") && p.endsWith(".css")) {
    // Each changed line counts for the rule it sits in: its own .ud-* classes, or else the selector
    // line above it. A changed line in no .ud-* rule (:root, a bare element) runs everything.
    if (!head && !git("ls-files", p)) {
      whole.push(`${p} (a new stylesheet)`)
      continue
    }
    const read = (ref) => {
      try {
        return (ref ? git("show", `${ref}:${p}`) : fs.readFileSync(p, "utf8")).split("\n")
      } catch {
        return []
      }
    }
    const after = read(head)
    const before = read(base)
    const selectorAbove = (file, n) => {
      for (let i = n - 1; i >= 0; i--) if (file[i]?.includes("{")) return file[i]
      return ""
    }
    let unplaced = false
    let oldLine = 0
    let newLine = 0
    for (const line of git("diff", "-U0", ...range, "--", p).split("\n")) {
      const hunk = line.match(/^@@ -(\d+)(?:,\d+)? \+(\d+)/)
      if (hunk) {
        oldLine = Number(hunk[1])
        newLine = Number(hunk[2])
        continue
      }
      if (!/^[+-]/.test(line) || /^(\+\+\+|---)/.test(line)) continue
      const body = line.slice(1).trim()
      const n = line[0] === "+" ? newLine++ : oldLine++
      // Comments, braces and at-rule wrappers (@media, @container) carry no rule of their own.
      if (!body || /^(\/\*|\*|\}|@(media|container|supports|layer)\b)/.test(body)) continue
      const own = [...body.matchAll(/\.ud-([a-z0-9-]+)/g)].map((m) => m[1])
      const classes = own.length ? own : [...selectorAbove(line[0] === "+" ? after : before, n).matchAll(/\.ud-([a-z0-9-]+)/g)].map((m) => m[1])
      if (classes.length === 0) {
        unplaced = true
        if (process.env.E2E_AFFECTED_DEBUG) console.error(`unplaced ${p}:${n}: ${body}  [above: ${selectorAbove(line[0] === "+" ? after : before, n).trim()}]`)
      }
      for (const c of classes) {
        const parts = c.split("-")
        for (let n = parts.length; n > 0; n--) {
          const candidate = parts.slice(0, n).join("-")
          if (components.has(candidate)) {
            pick(naming(candidate), `.ud-${c} changed in ${name}`)
            break
          }
        }
      }
    }
    if (unplaced) whole.push(`${p} (a line outside any .ud-* rule)`)
    continue
  }
  if (/^(registry|showcase)\//.test(p) && /\.(tsx?|html|css)$/.test(name)) {
    const s = stem(p)
    if (!GENERIC.has(s)) pick(naming(s), `names ${s}, which changed`)
  }
}

if (whole.length) {
  console.log(`e2e-affected: the whole quick set, because ${whole.slice(0, 3).join(", ")}${whole.length > 3 ? ", ..." : ""} changed`)
} else {
  console.log(`e2e-affected: ${picked.size} of ${specs.length} Chromium specs for ${changed.length} changed files since ${base}${head ? ` (to ${head})` : ""}`)
  for (const [s, why] of [...picked].sort()) console.log(`  ${s}  (${why})`)
}

if (run) {
  if (!whole.length && picked.size === 0) {
    console.log("e2e-affected: no browser spec is affected; nothing to run")
    process.exit(0)
  }
  const files = whole.length ? [] : [...picked.keys()].map((s) => `${E2E}/${s}`)
  const res = spawnSync("npx", ["playwright", "test", "--project=chromium", "--grep-invert", "axe", ...files, ...extra], {
    stdio: "inherit",
    shell: process.platform === "win32",
  })
  process.exit(res.status ?? 1)
}
