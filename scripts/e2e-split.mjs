// Splits validate's main browser run (`npm run test:e2e`: the chromium and engines projects) between
// this machine and a second one, by measured time, and joins the two results into one. The timing
// project is never split: it runs alone on this machine, as validate runs it.
//
//   node scripts/e2e-split.mjs summarize <report.json> [--out=<summary.txt>]
//       One run's result as text, small enough to pass along: its commit, counts, and per spec file
//       of each project the number of tests, how many passed, their time and a hash of the passed
//       tests; then each test that passed only on retry, failed or was skipped, by name. --out
//       writes it as UTF-8, which a Windows console capture may not keep.
//   node scripts/e2e-split.mjs plan <reference>... --out=<plan.json> [--share=0.67]
//       [--remote-projects=chromium]
//       Which spec files of which project run on each side. <reference> is a full main run, as
//       Playwright JSON reports or summaries, in one or more parts (the parts may come from
//       different machines). --share is the second machine's part of the measured time; only the
//       projects in --remote-projects go there (the engines legs need Firefox and WebKit). Prints
//       each side's part and the second machine's projects and files.
//   node scripts/e2e-split.mjs join <plan.json> <local> <remote>
//       Both sides as one result. Exit 1 when a test failed, when a side ran other files than the
//       plan gives it, or when the sides ran different commits.
//   node scripts/e2e-split.mjs compare --reference=<a>[,<b>] --split=<c>[,<d>]
//       The proof: on the same commit, the split passed exactly the tests the reference passed,
//       spec file by spec file, and ran each once. A test that passed only on retry counts as
//       passed; every one is listed by name, for both runs. Exit 1 on any difference.
//   npm run validate:split -- --plan=<plan.json> --remote=<summary.txt> [--wait-min=150]
//       validate, with its main run split: validate's own steps before the main run, this
//       machine's side, the timing run, then waits for the second machine's summary at --remote
//       (written there by whoever relays it) and joins. E2E_SPLIT_PLAN and E2E_SPLIT_REMOTE stand
//       in for the flags; `npm run release` runs validate:split instead of validate when
//       E2E_SPLIT_PLAN is set.
//
// A report is Playwright's JSON reporter output: `--reporter=list,json` with
// PLAYWRIGHT_JSON_OUTPUT_FILE=<file>. A test is "<project> › <spec file> › <title path>".
import { execFileSync, spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

export const MAIN_PROJECTS = ["chromium", "engines"]
const E2E_DIR = "tests/e2e"
const PASSED = new Set(["expected", "flaky"])
const HEADER = "e2e-split summary 2"

const posix = (p) => p.replaceAll("\\", "/")
const stripAnsi = (s) => s.replace(/\u001b\[[0-9;]*m/g, "")
const byKey = (a, b) => a.key.localeCompare(b.key)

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
    // The file's own suite carries the file name as its title: it is not part of the title path.
    walk({ ...top, title: "" }, posix(top.file ?? top.title), [])
  }
  return out
}

export function hashOf(ids) {
  return createHash("sha256").update([...ids].sort().join("\n")).digest("hex")
}

/** A run's result: { commit, counts, units: [{ key, project, file, tests, passed, ms, hash }], flaky, unexpected, skipped }. */
export function toSummary(tests, commit = "") {
  const count = (s) => tests.filter((t) => t.status === s).length
  const groups = new Map()
  for (const t of tests) {
    const key = `${t.project}|${t.file}`
    const g = groups.get(key) ?? { key, project: t.project, file: t.file, tests: 0, passed: 0, ms: 0, ids: [] }
    g.tests += 1
    g.ms += t.ms
    if (PASSED.has(t.status)) {
      g.passed += 1
      g.ids.push(t.id)
    }
    groups.set(key, g)
  }
  const units = [...groups.values()].map(({ ids, ...u }) => ({ ...u, hash: hashOf(ids) })).sort(byKey)
  const sorted = [...tests].sort((a, b) => a.id.localeCompare(b.id))
  return {
    commit,
    counts: { total: tests.length, expected: count("expected"), flaky: count("flaky"), unexpected: count("unexpected"), skipped: count("skipped") },
    units,
    flaky: sorted.filter((t) => t.status === "flaky").map((t) => t.id),
    unexpected: sorted.filter((t) => t.status === "unexpected").map((t) => ({ id: t.id, error: t.error })),
    skipped: sorted.filter((t) => t.status === "skipped").map((t) => t.id),
  }
}

export function formatSummary(s) {
  const lines = [HEADER, `commit ${s.commit || "-"}`]
  for (const k of ["total", "expected", "flaky", "unexpected", "skipped"]) lines.push(`${k} ${s.counts[k]}`)
  for (const u of s.units) lines.push(`unit ${u.tests} ${u.passed} ${Math.round(u.ms)} ${u.hash} ${u.key}`)
  for (const id of s.flaky) lines.push(`flaky: ${id}`)
  for (const u of s.unexpected) lines.push(`unexpected: ${u.id} :: ${u.error}`)
  for (const id of s.skipped) lines.push(`skipped: ${id}`)
  return lines.join("\n") + "\n"
}

export function parseSummary(text) {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  if (lines[0] !== HEADER) throw new Error(`not an e2e-split summary (${HEADER}): ${lines[0] ?? "(empty)"}`)
  const s = { commit: "", counts: {}, units: [], flaky: [], unexpected: [], skipped: [] }
  for (const line of lines.slice(1)) {
    let m
    if ((m = line.match(/^commit (\S+)$/))) s.commit = m[1] === "-" ? "" : m[1]
    else if ((m = line.match(/^(total|expected|flaky|unexpected|skipped) (\d+)$/))) s.counts[m[1]] = Number(m[2])
    else if ((m = line.match(/^unit (\d+) (\d+) (\d+) ([0-9a-f]{64}) ([^|]+)\|(.+)$/)))
      s.units.push({ key: `${m[5]}|${m[6]}`, project: m[5], file: m[6], tests: Number(m[1]), passed: Number(m[2]), ms: Number(m[3]), hash: m[4] })
    else if ((m = line.match(/^flaky: (.+)$/))) s.flaky.push(m[1])
    else if ((m = line.match(/^unexpected: (.+?) :: (.*)$/))) s.unexpected.push({ id: m[1], error: m[2] })
    else if ((m = line.match(/^skipped: (.+)$/))) s.skipped.push(m[1])
    else throw new Error(`unknown summary line: ${line}`)
  }
  s.units.sort(byKey)
  return s
}

/** A run's summary from a file: a Playwright JSON report, or a summary as `summarize` prints it. */
export function loadSummary(file, commit = "") {
  const text = fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "")
  return text.trimStart().startsWith("{") ? toSummary(readTests(JSON.parse(text)), commit) : parseSummary(text)
}

/**
 * Longest first, each spec file goes to the side further from its target. Only files of the
 * remote projects may go remote. Ties go by name, so the same reference gives the same plan.
 */
export function plan(units, { share = 0.67, remoteProjects = ["chromium"] } = {}) {
  if (!(share > 0 && share < 1)) throw new Error(`share must be between 0 and 1, not ${share}`)
  const main = units.filter((u) => MAIN_PROJECTS.includes(u.project))
  const sorted = [...main].sort((a, b) => b.ms - a.ms || a.key.localeCompare(b.key))
  const local = []
  const remote = []
  let localMs = 0
  let remoteMs = 0
  for (const u of sorted) {
    const unit = { key: u.key, project: u.project, file: u.file, ms: u.ms, tests: u.tests }
    const goRemote = remoteProjects.includes(u.project) && (remoteMs + u.ms) / share <= (localMs + u.ms) / (1 - share)
    if (goRemote) {
      remote.push(unit)
      remoteMs += u.ms
    } else {
      local.push(unit)
      localMs += u.ms
    }
  }
  return { share, remoteProjects, local: local.sort(byKey), remote: remote.sort(byKey), localMs, remoteMs }
}

/** The Playwright arguments for one side: its projects, then its spec files. */
export function commandFor(side) {
  const projects = [...new Set(side.map((u) => u.project))].sort()
  const files = [...new Set(side.map((u) => `${E2E_DIR}/${u.file}`))].sort()
  return [...projects.map((p) => `--project=${p}`), ...files]
}

function unitsMatch(summary, side, name) {
  const want = new Set(side.map((u) => u.key))
  const got = new Set(summary.units.map((u) => u.key))
  const problems = []
  const missing = [...want].filter((k) => !got.has(k))
  const extra = [...got].filter((k) => !want.has(k))
  if (missing.length) problems.push(`${name} did not run ${missing.length} of its files: ${missing.slice(0, 5).join(", ")}`)
  if (extra.length) problems.push(`${name} ran ${extra.length} files the plan does not give it: ${extra.slice(0, 5).join(", ")}`)
  return problems
}

/** Both sides as one result. */
export function join(thePlan, local, remote) {
  const problems = [...unitsMatch(local, thePlan.local, "this machine"), ...unitsMatch(remote, thePlan.remote, "the second machine")]
  if (!local.commit || !remote.commit) problems.push("a side's summary has no commit")
  else if (local.commit !== remote.commit) problems.push(`the sides ran different commits: ${local.commit.slice(0, 12)} here, ${remote.commit.slice(0, 12)} there`)
  const sum = (k) => (local.counts[k] ?? 0) + (remote.counts[k] ?? 0)
  const counts = Object.fromEntries(["total", "expected", "flaky", "unexpected", "skipped"].map((k) => [k, sum(k)]))
  const notPassed = [
    ...local.unexpected.map((u) => `failed (here): ${u.id} :: ${u.error}`),
    ...remote.unexpected.map((u) => `failed (second machine): ${u.id} :: ${u.error}`),
    ...local.flaky.map((id) => `passed on retry (here): ${id}`),
    ...remote.flaky.map((id) => `passed on retry (second machine): ${id}`),
  ]
  return { counts, notPassed, problems, ok: problems.length === 0 && counts.unexpected === 0 }
}

function merged(summaries, name) {
  const units = new Map()
  const problems = []
  for (const s of summaries) {
    for (const u of s.units) {
      if (!MAIN_PROJECTS.includes(u.project)) continue
      if (units.has(u.key)) problems.push(`${name}: ${u.key} ran twice`)
      units.set(u.key, u)
    }
  }
  const notPassed = new Set(summaries.flatMap((s) => [...s.unexpected.map((u) => u.id), ...s.skipped]))
  const flaky = summaries.flatMap((s) => s.flaky).filter((id) => MAIN_PROJECTS.some((p) => id.startsWith(`${p} › `))).sort()
  return { units, problems, notPassed, flaky, commits: [...new Set(summaries.map((s) => s.commit))] }
}

/**
 * The proof. Spec file by spec file, the split ran the same number of tests as the reference and
 * passed the same ones (passed on the first try or on the retry). Returns the problems (none: the
 * proof holds) and the tests that passed only on retry in each run.
 */
export function compare(reference, split) {
  const ref = merged(reference, "reference")
  const spl = merged(split, "split")
  const problems = [...ref.problems, ...spl.problems]
  const commits = new Set([...ref.commits, ...spl.commits])
  if (commits.has("")) problems.push("a summary has no commit")
  else if (commits.size !== 1) problems.push(`the runs are of different commits: ${[...commits].map((c) => c.slice(0, 12)).join(", ")}`)
  for (const [key, r] of ref.units) {
    const s = spl.units.get(key)
    if (!s) {
      problems.push(`${key}: not run in the split`)
      continue
    }
    if (s.tests !== r.tests) problems.push(`${key}: ${s.tests} tests in the split, ${r.tests} in the reference`)
    else if (s.hash !== r.hash) {
      const prefix = `${r.project} › ${r.file} › `
      const ids = [...new Set([...ref.notPassed, ...spl.notPassed])].filter((id) => id.startsWith(prefix))
      const differ = ids.filter((id) => ref.notPassed.has(id) !== spl.notPassed.has(id))
      problems.push(
        differ.length
          ? `${key}: passed differently: ${differ.map((id) => `${id} (${spl.notPassed.has(id) ? "did not pass in the split" : "did not pass in the reference"})`).join("; ")}`
          : `${key}: the same tests did not pass, but the passed tests have other names`,
      )
    }
  }
  for (const key of spl.units.keys()) if (!ref.units.has(key)) problems.push(`${key}: in the split, not in the reference`)
  return { problems, flakyReference: ref.flaky, flakySplit: spl.flaky }
}

/** validate's own steps around its main browser run, which the timing run must follow, last. */
export function validateSteps(script) {
  const steps = script.split(" && ").map((s) => s.trim())
  const main = steps.findIndex((s) => s === "npm run test:e2e" || s.startsWith("npm run test:e2e -- "))
  const timing = steps.indexOf("npm run test:e2e:timing")
  if (main < 0 || timing !== main + 1 || timing !== steps.length - 1) {
    throw new Error("validate no longer ends with `npm run test:e2e [-- args] && npm run test:e2e:timing`: update scripts/e2e-split.mjs")
  }
  const mainArgs = steps[main].replace(/^npm run test:e2e( -- )?/, "").split(" ").filter(Boolean)
  return { before: steps.slice(0, main), mainArgs, timing: steps[timing] }
}

const minutes = (ms) => `${(ms / 60000).toFixed(1)} test-min`
const gitHead = () => execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim()
const sh = (command, env = process.env) => spawnSync(command, { shell: true, stdio: "inherit", env }).status ?? 1
const listOf = (v) => (v ? v.split(",").map((x) => x.trim()).filter(Boolean) : [])

function printJoin(r) {
  const c = r.counts
  console.log(`e2e-split: ${c.total} tests, ${c.expected} passed, ${c.flaky} passed on retry, ${c.unexpected} failed, ${c.skipped} skipped`)
  for (const line of r.notPassed) console.log(`  ${line}`)
  for (const p of r.problems) console.log(`e2e-split: ${p}`)
}

async function validateSplit(flags) {
  process.chdir(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."))
  const planFile = flags.plan ?? process.env.E2E_SPLIT_PLAN
  const remoteFile = flags.remote ?? process.env.E2E_SPLIT_REMOTE
  const waitMin = Number(flags["wait-min"] ?? process.env.E2E_SPLIT_WAIT_MIN ?? 150)
  if (!planFile || !remoteFile) {
    console.error("validate:split needs --plan=<plan.json> and --remote=<summary.txt> (or E2E_SPLIT_PLAN and E2E_SPLIT_REMOTE)")
    return 2
  }
  const thePlan = JSON.parse(fs.readFileSync(planFile, "utf8"))
  const steps = validateSteps(JSON.parse(fs.readFileSync("package.json", "utf8")).scripts.validate)
  for (const step of steps.before) {
    if (sh(step) !== 0) {
      console.error(`validate:split: \`${step}\` failed`)
      return 1
    }
  }
  fs.mkdirSync(".e2e-split", { recursive: true })
  const localJson = path.resolve(".e2e-split/local.json")
  fs.rmSync(localJson, { force: true })
  const localCommand = ["npx playwright test", ...steps.mainArgs, ...commandFor(thePlan.local), "--reporter=list,json"].join(" ")
  console.log(`validate:split: this machine's side, ${thePlan.local.length} spec files`)
  const localExit = sh(localCommand, { ...process.env, PLAYWRIGHT_JSON_OUTPUT_FILE: localJson })
  const timingExit = sh(steps.timing)
  if (!fs.existsSync(remoteFile)) console.log(`validate:split: waiting up to ${waitMin} min for the second machine's summary at ${remoteFile}`)
  const deadline = Date.now() + waitMin * 60000
  while (!fs.existsSync(remoteFile) && Date.now() < deadline) await new Promise((r) => setTimeout(r, 15000))
  if (!fs.existsSync(remoteFile)) {
    console.error(`validate:split: no summary from the second machine after ${waitMin} min`)
    return 1
  }
  if (!fs.existsSync(localJson)) {
    console.error("validate:split: this machine's side wrote no report")
    return 1
  }
  const r = join(thePlan, loadSummary(localJson, gitHead()), loadSummary(remoteFile))
  printJoin(r)
  if (timingExit !== 0) console.error("validate:split: the timing run failed")
  if (localExit !== 0 && r.counts.unexpected === 0) console.error("validate:split: this machine's run failed outside its tests")
  return r.ok && localExit === 0 && timingExit === 0 ? 0 : 1
}

async function main(argv) {
  const [command, ...rest] = argv
  const flags = Object.fromEntries(
    rest.filter((a) => a.startsWith("--")).map((a) => {
      const i = a.indexOf("=")
      return i < 0 ? [a.slice(2), "true"] : [a.slice(2, i), a.slice(i + 1)]
    }),
  )
  const files = rest.filter((a) => !a.startsWith("--"))
  if (command === "summarize" && files.length === 1) {
    const text = formatSummary(loadSummary(files[0], gitHead()))
    if (flags.out) fs.writeFileSync(flags.out, text, "utf8")
    else process.stdout.write(text)
    return 0
  }
  if (command === "plan" && files.length >= 1 && flags.out) {
    const units = files.flatMap((f) => loadSummary(f).units)
    const thePlan = plan(units, { share: flags.share ? Number(flags.share) : 0.67, remoteProjects: listOf(flags["remote-projects"] ?? "chromium") })
    fs.writeFileSync(flags.out, JSON.stringify(thePlan, null, 2) + "\n")
    const all = thePlan.localMs + thePlan.remoteMs || 1
    const pct = (ms) => Math.round((100 * ms) / all)
    const remoteArgs = commandFor(thePlan.remote)
    console.log(`plan: ${flags.out}`)
    console.log(`here: ${thePlan.local.length} spec files, ${minutes(thePlan.localMs)} measured (${pct(thePlan.localMs)}%)`)
    console.log(`second machine: ${thePlan.remote.length} spec files, ${minutes(thePlan.remoteMs)} measured (${pct(thePlan.remoteMs)}%)`)
    console.log(`second machine, projects: ${remoteArgs.filter((a) => a.startsWith("--project=")).map((a) => a.slice(10)).join(",")}`)
    console.log(`second machine, files: ${remoteArgs.filter((a) => !a.startsWith("--")).join(",")}`)
    return 0
  }
  if (command === "join" && files.length === 3) {
    const [planFile, local, remote] = files
    const r = join(JSON.parse(fs.readFileSync(planFile, "utf8")), loadSummary(local, gitHead()), loadSummary(remote))
    printJoin(r)
    return r.ok ? 0 : 1
  }
  if (command === "compare" && flags.reference && flags.split) {
    const head = gitHead()
    const r = compare(listOf(flags.reference).map((f) => loadSummary(f, head)), listOf(flags.split).map((f) => loadSummary(f, head)))
    console.log(`passed only on retry, reference (${r.flakyReference.length}):`)
    for (const id of r.flakyReference) console.log(`  ${id}`)
    console.log(`passed only on retry, split (${r.flakySplit.length}):`)
    for (const id of r.flakySplit) console.log(`  ${id}`)
    if (!r.problems.length) {
      console.log("compare: the split passed exactly the tests the reference passed, file by file, and ran each once")
      return 0
    }
    for (const p of r.problems) console.log(`compare: ${p}`)
    return 1
  }
  if (command === "validate") return validateSplit(flags)
  console.error("usage: node scripts/e2e-split.mjs summarize <report.json> [--out=<summary.txt>]")
  console.error("       node scripts/e2e-split.mjs plan <reference>... --out=<plan.json> [--share=0.67] [--remote-projects=chromium]")
  console.error("       node scripts/e2e-split.mjs join <plan.json> <local> <remote>")
  console.error("       node scripts/e2e-split.mjs compare --reference=<a>[,<b>] --split=<c>[,<d>]")
  console.error("       npm run validate:split -- --plan=<plan.json> --remote=<summary.txt> [--wait-min=150]")
  return 2
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exit(await main(process.argv.slice(2)))
}
