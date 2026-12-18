// scripts/e2e-split.mjs: the split of validate's main browser run between two machines, and the
// proof that a split run passed what an unsplit run passed. Fixed reports, no browser.
import assert from "node:assert/strict"
import fs from "node:fs"
import { test } from "node:test"
import { commandFor, compare, formatSummary, join, parseSummary, plan, readTests, toSummary, validateSteps } from "../scripts/e2e-split.mjs"

// A JSON report shaped as Playwright 1.61 writes it: one top suite per spec file, nested describes,
// and a describe written in a shared helper, whose `file` is the helper and not the spec.
const t = (projectName, status, durations, error) => ({
  projectName,
  status,
  results: durations.map((duration, i) =>
    i === durations.length - 1 && error
      ? { status: "failed", duration, error: { message: `\u001b[31m${error}\u001b[39m\nmore` } }
      : { status: "passed", duration, errors: [] },
  ),
})
const report = (files) => ({
  suites: Object.entries(files).map(([file, specs]) => ({
    title: file,
    file,
    specs: [],
    suites: [{ title: "a group", file: "helper.ts", specs, suites: [] }],
  })),
})
const FULL = report({
  "big.spec.ts": [
    { title: "one", tests: [t("chromium", "expected", [60_000])] },
    { title: "two", tests: [t("chromium", "flaky", [30_000, 20_000])] },
  ],
  "mid.spec.ts": [{ title: "three", tests: [t("chromium", "expected", [40_000])] }],
  "small.spec.ts": [{ title: "four", tests: [t("chromium", "expected", [10_000])] }],
  "tiny.spec.ts": [{ title: "five", tests: [t("chromium", "expected", [5_000])] }],
  "leg-firefox.spec.ts": [{ title: "six", tests: [t("engines", "expected", [25_000])] }],
  "speed.spec.ts": [{ title: "seven", tests: [t("timing", "expected", [9_000])] }],
})
const COMMIT = "1".repeat(40)
const tests = readTests(FULL)
const main = tests.filter((x) => x.project !== "timing")
const thePlan = plan(toSummary(main).units, { share: 0.67 })
const remoteFiles = new Set(thePlan.remote.map((u) => u.file))
// Each side as it arrives: here a JSON report read in place, from the second machine a summary as text.
const side = (list, commit = COMMIT) => parseSummary(formatSummary(toSummary(list, commit)))
const local = (list = main) => toSummary(list.filter((x) => !remoteFiles.has(x.file)), COMMIT)
const remote = (list = main) => side(list.filter((x) => remoteFiles.has(x.file)))
const withStatus = (list, file, status, error = "Error: 900 pixels are different.") =>
  list.map((x) => (x.file === file ? { ...x, status, error } : x))

test("a test is its project, its spec file and its title path, never the helper that wrote it", () => {
  assert.equal(tests.length, 7)
  assert.equal(tests[0].id, "chromium › big.spec.ts › a group › one")
  assert.equal(tests[0].file, "big.spec.ts")
  assert.equal(tests[1].ms, 30_000, "the first attempt's time, not the retry's")
  const failing = readTests(report({ "x.spec.ts": [{ title: "x", tests: [t("chromium", "unexpected", [1, 1], "Error: 120 pixels are different.")] }] }))
  assert.equal(failing[0].error, "Error: 120 pixels are different.")
})

test("a summary goes through text and back: commit, counts, each spec file, and the tests that did not pass first", () => {
  const s = toSummary(withStatus(main, "tiny.spec.ts", "unexpected"), COMMIT)
  const back = parseSummary(formatSummary(s))
  assert.equal(back.commit, COMMIT)
  assert.deepEqual(back.counts, { total: 6, expected: 4, flaky: 1, unexpected: 1, skipped: 0 })
  assert.deepEqual(back.units.map((u) => [u.key, u.tests, u.passed]), [
    ["chromium|big.spec.ts", 2, 2],
    ["chromium|mid.spec.ts", 1, 1],
    ["chromium|small.spec.ts", 1, 1],
    ["chromium|tiny.spec.ts", 1, 0],
    ["engines|leg-firefox.spec.ts", 1, 1],
  ])
  assert.deepEqual(back.units, s.units.map((u) => ({ ...u, ms: Math.round(u.ms) })))
  assert.deepEqual(back.flaky, ["chromium › big.spec.ts › a group › two"])
  assert.deepEqual(back.unexpected, [{ id: "chromium › tiny.spec.ts › a group › five", error: "Error: 900 pixels are different." }])
  assert.throws(() => parseSummary("something else\n"))
  assert.throws(() => parseSummary("e2e-split summary 2\nnonsense\n"))
})

test("the plan leaves the timing project out, keeps the engines legs here, and nears the share", () => {
  const p = plan(toSummary(tests).units, { share: 0.67 })
  assert.ok(![...p.local, ...p.remote].some((u) => u.project === "timing"), "timing is never split")
  assert.deepEqual(p.local.filter((u) => u.project === "engines").map((u) => u.file), ["leg-firefox.spec.ts"])
  assert.equal(p.local.length + p.remote.length, 5, "every spec file on exactly one side")
  // big (90 s) goes remote, mid (40 s) here, then small (10 s) and tiny (5 s) remote: 105 of 170.
  assert.deepEqual(p.remote.map((u) => u.file), ["big.spec.ts", "small.spec.ts", "tiny.spec.ts"])
  assert.equal(p.remoteMs, 105_000)
  assert.deepEqual(plan(toSummary(tests).units, { share: 0.67 }), p, "the same reference gives the same plan")
  assert.throws(() => plan(toSummary(tests).units, { share: 1 }))
})

test("each side's command names its projects and its spec files under tests/e2e", () => {
  assert.deepEqual(commandFor(thePlan.remote), ["--project=chromium", "tests/e2e/big.spec.ts", "tests/e2e/small.spec.ts", "tests/e2e/tiny.spec.ts"])
  assert.deepEqual(commandFor(thePlan.local), ["--project=chromium", "--project=engines", "tests/e2e/leg-firefox.spec.ts", "tests/e2e/mid.spec.ts"])
})

test("join adds both sides, lists each test that failed or passed on retry, and holds each side to the plan", () => {
  const ok = join(thePlan, local(), remote())
  assert.equal(ok.ok, true)
  assert.deepEqual(ok.counts, { total: 6, expected: 5, flaky: 1, unexpected: 0, skipped: 0 })
  assert.deepEqual(ok.notPassed, ["passed on retry (second machine): chromium › big.spec.ts › a group › two"])

  const failed = join(thePlan, local(), remote(withStatus(main, "tiny.spec.ts", "unexpected")))
  assert.equal(failed.ok, false)
  assert.match(failed.notPassed[0], /^failed \(second machine\): chromium › tiny\.spec\.ts .* :: Error: 900 pixels/)

  const short = join(thePlan, local(), side(main.filter((x) => x.file === "big.spec.ts")))
  assert.equal(short.ok, false)
  assert.match(short.problems.join("\n"), /the second machine did not run 2 of its files/)

  const other = join(thePlan, local(), side(main.filter((x) => remoteFiles.has(x.file)), "2".repeat(40)))
  assert.match(other.problems.join("\n"), /different commits/)
})

test("compare holds when the split passed what the reference passed, a file moved between machines included", () => {
  // The reference: Chromium whole on the second machine, the engines legs here.
  const reference = [side(main.filter((x) => x.project === "chromium")), toSummary(main.filter((x) => x.project === "engines"), COMMIT)]
  const r = compare(reference, [local(), remote()])
  assert.deepEqual(r.problems, [])
  assert.deepEqual(r.flakyReference, ["chromium › big.spec.ts › a group › two"])
  assert.deepEqual(r.flakySplit, ["chromium › big.spec.ts › a group › two"])
})

test("a test that passed only on retry counts as passed, and is listed for its run", () => {
  const firstTry = main.map((x) => ({ ...x, status: "expected" }))
  const r = compare([toSummary(main, COMMIT)], [local(firstTry), remote(firstTry)])
  assert.deepEqual(r.problems, [])
  assert.deepEqual(r.flakyReference, ["chromium › big.spec.ts › a group › two"])
  assert.deepEqual(r.flakySplit, [])
})

test("compare names a test that passed in one run only, a lost file, a file run twice and another commit", () => {
  const reference = [toSummary(main, COMMIT)]
  const worse = withStatus(main, "tiny.spec.ts", "unexpected")
  const r = compare(reference, [local(worse), remote(worse)])
  assert.deepEqual(r.problems, ["chromium|tiny.spec.ts: passed differently: chromium › tiny.spec.ts › a group › five (did not pass in the split)"])

  const better = compare([toSummary(worse, COMMIT)], [local(), remote()])
  assert.match(better.problems[0], /did not pass in the reference/)

  const lost = compare(reference, [local(), side(main.filter((x) => x.file === "big.spec.ts"))])
  assert.ok(lost.problems.includes("chromium|small.spec.ts: not run in the split"))

  const twice = compare(reference, [local(), remote(), side(main.filter((x) => x.file === "tiny.spec.ts"))])
  assert.ok(twice.problems.includes("split: chromium|tiny.spec.ts ran twice"))

  const elsewhere = compare(reference, [local(), side(main.filter((x) => remoteFiles.has(x.file)), "2".repeat(40))])
  assert.match(elsewhere.problems.join("\n"), /different commits/)
})

test("validate:split runs validate's own steps: validate still ends with the main run, then the timing run", () => {
  const pkg = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"))
  const steps = validateSteps(pkg.scripts.validate)
  assert.deepEqual(steps.mainArgs, ["--retries=1"])
  assert.equal(steps.timing, "npm run test:e2e:timing")
  assert.equal(steps.before[0], "npm run build")
  assert.equal(pkg.scripts["validate:split"], "node scripts/e2e-split.mjs validate")
  assert.throws(() => validateSteps("npm run build && npm run test:e2e:timing && npm run test:e2e"))
})
