// scripts/e2e-split.mjs: the split of the main browser run between two machines, and the proof that
// a split run passed what a full run passed. Fixed reports, no browser.
import assert from "node:assert/strict"
import { test } from "node:test"
import { commandFor, compare, hashOf, join, parseSummary, plan, readTests, summarize, unitsOf } from "../scripts/e2e-split.mjs"

// A JSON report shaped as Playwright 1.61 writes it: one top suite per spec file, nested describes,
// and a describe written in a shared helper, whose `file` is the helper and not the spec.
const result = (status, duration) => ({ status, duration, errors: [] })
const t = (projectName, status, durations, error) => ({
  projectName,
  status,
  results: durations.map((d, i) =>
    i === durations.length - 1 && error ? { status: "failed", duration: d, error: { message: `\u001b[31m${error}\u001b[39m\nmore` } } : result("passed", d),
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
  "small.spec.ts": [{ title: "four", tests: [t("chromium", "unexpected", [10_000, 10_000], "Error: 120 pixels (ratio 0.01 of all image pixels) are different.")] }],
  "tiny.spec.ts": [{ title: "five", tests: [t("chromium", "expected", [5_000])] }],
  "leg-firefox.spec.ts": [{ title: "six", tests: [t("engines", "expected", [25_000])] }],
  "speed.spec.ts": [{ title: "seven", tests: [t("timing", "expected", [9_000])] }],
})

test("a test is its project, its spec file and its title path, never the helper that wrote it", () => {
  const tests = readTests(FULL)
  assert.equal(tests.length, 7)
  assert.equal(tests[0].id, "chromium › big.spec.ts › a group › one")
  assert.equal(tests[0].file, "big.spec.ts")
  assert.equal(tests[1].ms, 30_000, "the first attempt's time, not the retry's")
  const failed = tests.find((x) => x.status === "unexpected")
  assert.equal(failed.error, "Error: 120 pixels (ratio 0.01 of all image pixels) are different.")
})

test("the plan leaves the timing project out, keeps the engines legs here, and nears the share", () => {
  const units = unitsOf(readTests(FULL))
  assert.ok(!units.some((u) => u.project === "timing"), "timing is never split")
  const p = plan(units, { share: 0.67 })
  assert.deepEqual(p.local.filter((u) => u.project === "engines").map((u) => u.file), ["leg-firefox.spec.ts"])
  assert.ok(!p.remote.some((u) => u.project === "engines"))
  assert.equal(p.local.length + p.remote.length, units.length, "every file on exactly one side")
  assert.equal(p.localMs + p.remoteMs, 170_000)
  // big (90 s) goes remote, mid (40 s) here, small (10 s) and tiny (5 s) after: remote 105 of 170.
  assert.deepEqual(p.remote.map((u) => u.file), ["big.spec.ts", "small.spec.ts", "tiny.spec.ts"])
  assert.equal(p.remoteMs, 105_000)
  assert.deepEqual(plan(units, { share: 0.67 }), p, "the same report gives the same plan")
  assert.throws(() => plan(units, { share: 1 }))
})

test("each side's command names its projects and its spec files under tests/e2e", () => {
  const p = plan(unitsOf(readTests(FULL)), { share: 0.67 })
  assert.deepEqual(commandFor(p.remote), ["--project=chromium", "tests/e2e/big.spec.ts", "tests/e2e/small.spec.ts", "tests/e2e/tiny.spec.ts"])
  assert.deepEqual(commandFor(p.local), ["--project=chromium", "--project=engines", "tests/e2e/leg-firefox.spec.ts", "tests/e2e/mid.spec.ts"])
})

test("a summary goes through text and back with its counts, hash and the tests that did not pass", () => {
  const tests = readTests(FULL).filter((x) => x.project !== "timing")
  const text = summarize(tests)
  const back = parseSummary(text)
  assert.deepEqual(back.counts, { total: 6, expected: 4, flaky: 1, unexpected: 1, skipped: 0 })
  assert.deepEqual(back.flaky, ["chromium › big.spec.ts › a group › two"])
  assert.equal(back.unexpected[0].id, "chromium › small.spec.ts › a group › four")
  assert.match(back.unexpected[0].error, /120 pixels/)
  const passed = tests.filter((x) => x.status !== "unexpected").map((x) => x.id).sort()
  assert.equal(back.hash, hashOf(passed))
  assert.throws(() => parseSummary("something else\n"))
})

test("join adds both sides and lists every test that did not pass", () => {
  const tests = readTests(FULL).filter((x) => x.project !== "timing")
  const p = plan(unitsOf(tests), { share: 0.67 })
  const remoteFiles = new Set(p.remote.map((u) => u.file))
  const local = tests.filter((x) => !remoteFiles.has(x.file))
  const remote = parseSummary(summarize(tests.filter((x) => remoteFiles.has(x.file))))
  const r = join(local, remote)
  assert.equal(r.total, 6)
  assert.equal(r.unexpected, 1)
  assert.equal(r.flaky, 1)
  assert.equal(r.notPassed.length, 2)
  assert.match(r.notPassed[0], /^unexpected \(second machine\): chromium › small\.spec\.ts/)
})

test("compare accepts a split that passed what the full run passed, and names any difference", () => {
  const full = readTests(FULL)
  const main = full.filter((x) => x.project !== "timing")
  const p = plan(unitsOf(main), { share: 0.67 })
  const remoteFiles = new Set(p.remote.map((u) => u.file))
  const local = main.filter((x) => !remoteFiles.has(x.file))
  const remoteTests = main.filter((x) => remoteFiles.has(x.file))
  assert.deepEqual(compare(full, p, local, parseSummary(summarize(remoteTests))), [])

  // A test that passed in the full run fails on the second machine.
  const worse = remoteTests.map((x) => (x.file === "tiny.spec.ts" ? { ...x, status: "unexpected", error: "Error: 900 pixels" } : x))
  const problems = compare(full, p, local, parseSummary(summarize(worse)))
  assert.equal(problems.length, 1)
  assert.match(problems[0], /differ.*tiny\.spec\.ts/)

  // A test the full run had, run on neither side.
  const lost = compare(full, p, local.slice(1), parseSummary(summarize(remoteTests)))
  assert.ok(lost.some((x) => /the sides ran 5 tests, the full run 6/.test(x)))
  assert.ok(lost.some((x) => /^not run here: /.test(x)))
})
