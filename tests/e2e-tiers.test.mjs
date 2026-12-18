// The browser test tiers (README, "npm run test:e2e"): what a release run retries, and what
// scripts/e2e-affected.mjs picks for a review. Kaleb, 2026-12-18: "Affected tests only" for reviews
// and fix rounds, "Retry once" for the release run; the speed-limit tests never retry.
import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import { readFileSync } from "node:fs"
import test from "node:test"

const scripts = JSON.parse(readFileSync("package.json", "utf8")).scripts
const config = readFileSync("playwright.config.ts", "utf8")

test("validate retries a failed test once in the main run, and never in the timing run", () => {
  const steps = scripts.validate.split("&&").map((step) => step.trim())
  const main = steps.findIndex((step) => step.startsWith("npm run test:e2e "))
  const timing = steps.indexOf("npm run test:e2e:timing")
  assert.equal(steps[main], "npm run test:e2e -- --retries=1")
  assert.ok(timing > main, "the timing run comes after the main run")
  assert.doesNotMatch(scripts["test:e2e:timing"], /--retries/)
})

test("no tier but validate retries", () => {
  for (const name of ["test:e2e", "test:e2e:quick", "test:e2e:engines", "test:e2e:timing"]) {
    assert.doesNotMatch(scripts[name], /--retries/, `${name} does not retry`)
  }
  // No top-level retries in the config: the only retries line is the timing project's 0.
  const retries = config.split("\n").filter((line) => /^\s*[^/\s].*\bretries:/.test(line))
  assert.equal(retries.length, 1)
  assert.match(retries[0], /name: "timing".*retries: 0/)
})

const known = (sha) => spawnSync("git", ["cat-file", "-e", `${sha}^{commit}`]).status === 0
const affected = (...args) => spawnSync("node", ["scripts/e2e-affected.mjs", ...args], { encoding: "utf8" })

test("e2e-affected needs a base", () => {
  const run = affected()
  assert.equal(run.status, 2)
  assert.match(run.stderr, /usage: node scripts\/e2e-affected\.mjs <base>/)
})

// v5.1.0's slices, from their branch point bd6ee5a: figures (0dc0fad) and confirm (5a18f38).
const history = known("bd6ee5a") && known("0dc0fad") && known("5a18f38")

test("e2e-affected picks the specs a slice can reach, and leaves the rest", { skip: !history && "the v5.1.0 slice commits are not in this clone" }, () => {
  const run = affected("bd6ee5a", "--head=0dc0fad")
  assert.equal(run.status, 0)
  assert.match(run.stdout, /^e2e-affected: \d+ of \d+ Chromium specs/m)
  for (const spec of ["committed-input.spec.ts", "edit-grid.spec.ts", "data-table.spec.ts"]) {
    assert.match(run.stdout, new RegExp(`^  ${spec.replace(".", "\\.")}  \\(`, "m"), `${spec} is picked`)
  }
  for (const spec of ["press.spec.ts", "overlays-slice3.spec.ts", "workbench-coverage.spec.ts"]) {
    assert.doesNotMatch(run.stdout, new RegExp(`^  ${spec.replace(".", "\\.")}`, "m"), `${spec} is left out`)
  }
})

test("e2e-affected gives the whole quick set for a change it cannot place", { skip: !history && "the v5.1.0 slice commits are not in this clone" }, () => {
  const run = affected("bd6ee5a", "--head=5a18f38")
  assert.equal(run.status, 0)
  assert.match(run.stdout, /^e2e-affected: the whole quick set, because .*package\.json/m)
})

test("e2e-affected reads the working tree against its base", () => {
  const head = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim()
  const run = affected(head)
  assert.equal(run.status, 0)
  assert.match(run.stdout, /^e2e-affected: /m)
})
