// Splits the main browser run (`npm run test:e2e`: the chromium and engines projects) between this
// machine and a second one, by measured time, and joins the two results into one. The timing
// project is never split: it runs alone on one machine, as validate runs it (test:e2e:timing).
//
//   node scripts/e2e-split.mjs plan <full-report.json> --out=<plan.json> [--share=0.67]
//       [--remote-projects=chromium]
//       Which spec files of which project run on each side, from the durations in a Playwright JSON
//       report of a full main run on this machine. --share is the second machine's part of the
//       measured time; only the projects in --remote-projects go there (the engines legs need
//       Firefox and WebKit). Prints each side's files and the command line for each side.
//   node scripts/e2e-split.mjs summarize <report.json>
//       One side's result, small enough to pass as text: counts, a hash of the sorted list of tests
//       that passed, and each test that did not pass with its first error line.
//   node scripts/e2e-split.mjs join <local-report.json> <remote-summary.txt>
//       Both sides as one result: totals and every test that did not pass. Exit 1 when one failed.
//   node scripts/e2e-split.mjs compare <full-report.json> <plan.json> <local-report.json>
//       <remote-summary.txt>
//       The proof: on the same commit, each side passed exactly the tests the full run passed among
//       its files, and the two sides together ran every test of the full run once. Exit 1 if not.
//
// A report is Playwright's JSON reporter output: `--reporter=list,json` with
// PLAYWRIGHT_JSON_OUTPUT_NAME=<file>. A test is identified as "<project> › <file> › <title path>".
import { createHash } from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"

export const MAIN_PROJECTS = ["chromium", "engines"]
const E2E_DIR = "tests/e2e"
const PASSED = new Set(["expected", "flaky"])

const posix = (p) => p.replaceAll("\\", "/")
const stripAnsi = (s) => s.replace(/\u001b\[[0-9;]*m/g, "")

/** Every test of a JSON report: { id, project, file, status, ms, error }. */
export function readTests(report) {
  const out = []
  // The file is the spec file the run loaded: its own suite, at the top. A nested suite's `file` is
  // where its describe() was written, which can be a shared helper, so it is not used.
  const walk = (suite, here, titles) => {
    const path_ = suite.title ? [...titles, suite.title] : titles
    for (const spec of suite.specs ?? []) {
      for (const t of spec.tests ?? []) {
        const results = t.results ?? []
        const last = results[results.length - 1]
        const message = last?.error?.message ?? last?.errors?.[0]?.message ?? ""
        out.push({
          id: `${t.projectName} › ${here} › ${[...path_, spec.title].join(" › ")}`,
          project: t.projectName,
          file: here,
          status: t.status,
          ms: results[0]?.duration ?? 0,
          error: stripAnsi(message).split("\n").map((l) => l.trim()).find(Boolean) ?? "",
        })
      }
    }
    for (const child of suite.suites ?? []) walk(child, here, path_)
  }
  for (const top of report.suites ?? []) {
    const file = posix(top.file ?? top.title)
    // The file's own suite carries the file name as its title: it is not part of the title path.
    walk({ ...top, title: "" }, file, [])
  }
  return out
}

/** Per project and file, the measured time of a full run's first attempts. */
export function unitsOf(tests, projects = MAIN_PROJECTS) {
  const units = new Map()
  for (const t of tests) {
    if (!projects.includes(t.project)) continue
    const key = `${t.project}|${t.file}`
    const u = units.get(key) ?? { project: t.project, file: t.file, ms: 0, tests: 0 }
    u.ms += t.ms
    u.tests += 1
    units.set(key, u)
  }
  return [...units.values()]
}

/**
 * Longest first, each unit goes to the side that is further from its target. Only units of the
 * remote projects may go remote. Ties keep the order of the names, so a plan is reproducible.
 */
export function plan(units, { share = 0.67, remoteProjects = ["chromium"] } = {}) {
  if (!(share > 0 && share < 1)) throw new Error(`share must be between 0 and 1, not ${share}`)
  const sorted = [...units].sort((a, b) => b.ms - a.ms || `${a.project}|${a.file}`.localeCompare(`${b.project}|${b.file}`))
  const local = []
  const remote = []
  let localMs = 0
  let remoteMs = 0
  for (const u of sorted) {
    const canGoRemote = remoteProjects.includes(u.project)
    const goRemote = canGoRemote && (remoteMs + u.ms) / share <= (localMs + u.ms) / (1 - share)
    if (goRemote) {
      remote.push(u)
      remoteMs += u.ms
    } else {
      local.push(u)
      localMs += u.ms
    }
  }
  const byName = (a, b) => `${a.project}|${a.file}`.localeCompare(`${b.project}|${b.file}`)
  return { share, remoteProjects, local: local.sort(byName), remote: remote.sort(byName), localMs, remoteMs }
}

/** The Playwright arguments for one side: its projects, then its files under tests/e2e. */
export function commandFor(side) {
  const projects = [...new Set(side.map((u) => u.project))].sort()
  const files = [...new Set(side.map((u) => `${E2E_DIR}/${u.file}`))].sort()
  return [...projects.map((p) => `--project=${p}`), ...files]
}

export function summarize(tests) {
  const count = (s) => tests.filter((t) => t.status === s).length
  const passed = tests.filter((t) => PASSED.has(t.status)).map((t) => t.id).sort()
  const lines = [
    "e2e-split summary 1",
    `total ${tests.length}`,
    `expected ${count("expected")}`,
    `flaky ${count("flaky")}`,
    `unexpected ${count("unexpected")}`,
    `skipped ${count("skipped")}`,
    `passed-hash ${hashOf(passed)}`,
  ]
  for (const t of [...tests].sort((a, b) => a.id.localeCompare(b.id))) {
    if (t.status === "flaky") lines.push(`flaky: ${t.id}`)
    else if (t.status === "unexpected") lines.push(`unexpected: ${t.id} :: ${t.error}`)
    else if (t.status === "skipped") lines.push(`skipped: ${t.id}`)
  }
  return lines.join("\n") + "\n"
}

export function hashOf(ids) {
  return createHash("sha256").update(ids.join("\n")).digest("hex")
}

/** Reads a summary back: { counts, hash, flaky, unexpected: [{ id, error }], skipped }. */
export function parseSummary(text) {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  if (lines[0] !== "e2e-split summary 1") throw new Error(`not an e2e-split summary: ${lines[0] ?? "(empty)"}`)
  const out = { counts: {}, hash: "", flaky: [], unexpected: [], skipped: [] }
  for (const line of lines.slice(1)) {
    let m
    if ((m = line.match(/^(total|expected|flaky|unexpected|skipped) (\d+)$/))) out.counts[m[1]] = Number(m[2])
    else if ((m = line.match(/^passed-hash ([0-9a-f]{64})$/))) out.hash = m[1]
    else if ((m = line.match(/^flaky: (.+)$/))) out.flaky.push(m[1])
    else if ((m = line.match(/^unexpected: (.+?) :: (.*)$/))) out.unexpected.push({ id: m[1], error: m[2] })
    else if ((m = line.match(/^skipped: (.+)$/))) out.skipped.push(m[1])
    else throw new Error(`unknown summary line: ${line}`)
  }
  return out
}

export function join(localTests, remote) {
  const local = parseSummary(summarize(localTests))
  const sum = (k) => (local.counts[k] ?? 0) + (remote.counts[k] ?? 0)
  const result = {
    total: sum("total"),
    expected: sum("expected"),
    flaky: sum("flaky"),
    unexpected: sum("unexpected"),
    skipped: sum("skipped"),
    notPassed: [
      ...local.unexpected.map((u) => `unexpected (here): ${u.id} :: ${u.error}`),
      ...remote.unexpected.map((u) => `unexpected (second machine): ${u.id} :: ${u.error}`),
      ...local.flaky.map((id) => `flaky (here): ${id}`),
      ...remote.flaky.map((id) => `flaky (second machine): ${id}`),
    ],
  }
  return result
}

/** The proof. Returns a list of problems; empty means the split matched the full run. */
export function compare(fullTests, thePlan, localTests, remote) {
  const problems = []
  const main = fullTests.filter((t) => MAIN_PROJECTS.includes(t.project))
  const key = (t) => `${t.project}|${t.file}`
  const remoteUnits = new Set(thePlan.remote.map((u) => `${u.project}|${u.file}`))
  const localUnits = new Set(thePlan.local.map((u) => `${u.project}|${u.file}`))
  const fullRemote = main.filter((t) => remoteUnits.has(key(t)))
  const fullLocal = main.filter((t) => localUnits.has(key(t)))
  const unplanned = main.filter((t) => !remoteUnits.has(key(t)) && !localUnits.has(key(t)))
  if (unplanned.length) problems.push(`${unplanned.length} tests of the full run are in no side of the plan, e.g. ${unplanned[0].id}`)

  const total = localTests.length + (remote.counts.total ?? 0)
  if (total !== main.length) problems.push(`the sides ran ${total} tests, the full run ${main.length}`)
  if ((remote.counts.total ?? 0) !== fullRemote.length) problems.push(`the second machine ran ${remote.counts.total} tests, the full run has ${fullRemote.length} in its files`)

  const passedIds = (tests) => tests.filter((t) => PASSED.has(t.status)).map((t) => t.id).sort()
  if (hashOf(passedIds(fullRemote)) !== remote.hash) {
    const remoteNotPassed = new Set([...remote.unexpected.map((u) => u.id), ...remote.skipped])
    const differ = fullRemote.filter((t) => PASSED.has(t.status) === remoteNotPassed.has(t.id)).map((t) => t.id)
    problems.push(`the second machine's passed tests differ from the full run's${differ.length ? `: ${differ.slice(0, 10).join("; ")}` : " (same failures, so a test ran under another name)"}`)
  }

  const localById = new Map(localTests.map((t) => [t.id, t]))
  for (const t of fullLocal) {
    const mine = localById.get(t.id)
    if (!mine) problems.push(`not run here: ${t.id}`)
    else if (PASSED.has(mine.status) !== PASSED.has(t.status)) problems.push(`here ${mine.status}, full run ${t.status}: ${t.id}`)
  }
  return problems
}

function readReport(file) {
  return readTests(JSON.parse(fs.readFileSync(file, "utf8")))
}

const minutes = (ms) => `${(ms / 60000).toFixed(1)} test-min`

function main(argv) {
  const [command, ...rest] = argv
  const flags = Object.fromEntries(rest.filter((a) => a.startsWith("--")).map((a) => a.slice(2).split("=")))
  const files = rest.filter((a) => !a.startsWith("--"))
  if (command === "plan" && files.length === 1 && flags.out) {
    const share = flags.share ? Number(flags.share) : 0.67
    const remoteProjects = (flags["remote-projects"] ?? "chromium").split(",")
    const thePlan = plan(unitsOf(readReport(files[0])), { share, remoteProjects })
    fs.writeFileSync(flags.out, JSON.stringify(thePlan, null, 2) + "\n")
    const all = thePlan.localMs + thePlan.remoteMs
    console.log(`plan: ${flags.out}`)
    console.log(`here: ${thePlan.local.length} files, ${minutes(thePlan.localMs)} (${Math.round((100 * thePlan.localMs) / all)}%)`)
    console.log(`second machine: ${thePlan.remote.length} files, ${minutes(thePlan.remoteMs)} (${Math.round((100 * thePlan.remoteMs) / all)}%)`)
    console.log(`here:           npx playwright test --retries=1 ${commandFor(thePlan.local).join(" ")}`)
    console.log(`second machine: npx playwright test --retries=1 ${commandFor(thePlan.remote).join(" ")}`)
    return 0
  }
  if (command === "summarize" && files.length === 1) {
    process.stdout.write(summarize(readReport(files[0])))
    return 0
  }
  if (command === "join" && files.length === 2) {
    const r = join(readReport(files[0]), parseSummary(fs.readFileSync(files[1], "utf8")))
    console.log(`${r.total} tests: ${r.expected} passed, ${r.flaky} flaky, ${r.unexpected} failed, ${r.skipped} skipped`)
    for (const line of r.notPassed) console.log(`  ${line}`)
    return r.unexpected ? 1 : 0
  }
  if (command === "compare" && files.length === 4) {
    const [full, planFile, local, remote] = files
    const problems = compare(readReport(full), JSON.parse(fs.readFileSync(planFile, "utf8")), readReport(local), parseSummary(fs.readFileSync(remote, "utf8")))
    if (!problems.length) {
      console.log("compare: the split passed exactly the tests the full run passed, and ran each once")
      return 0
    }
    for (const p of problems) console.log(`compare: ${p}`)
    return 1
  }
  console.error("usage: node scripts/e2e-split.mjs plan <full-report.json> --out=<plan.json> [--share=0.67] [--remote-projects=chromium]")
  console.error("       node scripts/e2e-split.mjs summarize <report.json>")
  console.error("       node scripts/e2e-split.mjs join <local-report.json> <remote-summary.txt>")
  console.error("       node scripts/e2e-split.mjs compare <full-report.json> <plan.json> <local-report.json> <remote-summary.txt>")
  return 2
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exit(main(process.argv.slice(2)))
}
