import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import test from "node:test"

import {
  assertPackageLockVersion,
  assertReleaseTags,
  assertTaggedPackageVersion,
  nextVersion,
  pinReadme,
  prependChangelog,
  readmePins,
  explicitVersion,
} from "../scripts/release-utils.mjs"

test("calculates an additive minor release", () => {
  assert.equal(nextVersion("1.2.0", "minor"), "1.3.0")
})

test("rejects release when the current version has no Git tag", () => {
  assert.throws(
    () => assertReleaseTags({ currentVersion: "1.2.0", nextVersion: "1.3.0", tags: ["v1.1.0"] }),
    /current version v1\.2\.0 is not tagged/i,
  )
})

test("rejects release when the next version tag already exists", () => {
  assert.throws(
    () =>
      assertReleaseTags({
        currentVersion: "1.2.0",
        nextVersion: "1.3.0",
        tags: ["v1.2.0", "v1.3.0"],
      }),
    /next version v1\.3\.0 is already tagged/i,
  )
})

test("accepts a tagged current version and unused next version", () => {
  assert.doesNotThrow(() =>
    assertReleaseTags({ currentVersion: "1.2.0", nextVersion: "1.3.0", tags: ["v1.2.0"] }),
  )
})

test("prepends a release entry to a valid changelog", () => {
  assert.equal(
    prependChangelog("# Changelog\n\n## 1.2.0 (2026-07-14)\n", {
      version: "1.3.0",
      date: "2026-07-15",
      description: "Expanded semantic coverage.",
    }),
    "# Changelog\n\n## 1.3.0 (2026-07-15)\n\nExpanded semantic coverage.\n\n## 1.2.0 (2026-07-14)\n",
  )
})

test("preserves CRLF changelog line endings", () => {
  assert.equal(
    prependChangelog("# Changelog\r\n\r\n## 1.2.0 (2026-07-14)\r\n", {
      version: "1.3.0",
      date: "2026-07-15",
      description: "Expanded semantic coverage.",
    }),
    "# Changelog\r\n\r\n## 1.3.0 (2026-07-15)\r\n\r\nExpanded semantic coverage.\r\n\r\n## 1.2.0 (2026-07-14)\r\n",
  )
})

test("rejects a changelog with an invalid header or duplicate release", () => {
  assert.throws(
    () => prependChangelog("Changelog\n", { version: "1.3.0", date: "2026-07-15", description: "Release" }),
    /canonical header/i,
  )
  assert.throws(
    () =>
      prependChangelog("# Changelog\n\n## 1.3.0 (2026-07-15)\n", {
        version: "1.3.0",
        date: "2026-07-15",
        description: "Release",
      }),
    /already contains 1\.3\.0/i,
  )
})

test("verifies package-lock root version matches the release", () => {
  assert.doesNotThrow(() => assertPackageLockVersion({ version: "1.3.0", packages: { "": { version: "1.3.0" } } }, "1.3.0"))
  assert.throws(
    () => assertPackageLockVersion({ version: "1.2.0", packages: { "": { version: "1.2.0" } } }, "1.3.0"),
    /package-lock version/i,
  )
})

test("verifies the current tag contains the current package version", () => {
  assert.doesNotThrow(() => assertTaggedPackageVersion({ version: "1.2.0" }, "1.2.0"))
  assert.throws(() => assertTaggedPackageVersion({ version: "1.1.0" }, "1.2.0"), /tagged package version/i)
})

test("README install pins match the package version", () => {
  const pkg = JSON.parse(readFileSync("package.json", "utf8"))
  const pins = readmePins(readFileSync("README.md", "utf8"))
  assert.ok(pins.length >= 4, `expected the four install pins, found ${pins.length}`)
  assert.deepEqual([...new Set(pins)], [pkg.version], "README.md installs a version other than the one in package.json")
})

// A version with no tag yet is a release being prepared: the tag waits for the merge, and a fix that
// lands before it must leave the snapshot equal to the build the tag will carry.
test("an untagged version's history snapshot is this build's tokens", (t) => {
  const { version } = JSON.parse(readFileSync("package.json", "utf8"))
  if (execFileSync("git", ["tag", "--list", `v${version}`], { encoding: "utf8" }).trim()) {
    t.skip(`v${version} is tagged: its snapshot is history`)
    return
  }
  for (const file of ["tokens.css", "tokens-functional.css"]) {
    assert.equal(
      readFileSync(`history/v${version}/${file}`, "utf8"),
      readFileSync(`dist/${file}`, "utf8"),
      `history/v${version}/${file} is not dist/${file}; copy the build over it`,
    )
  }
})

test("pinReadme rewrites every pin and nothing else", () => {
  const before = "## What ships in 1.3.0\n#v1.3.0\n/v1.3.0/public\nshadcn@3.5.0"
  assert.equal(pinReadme(before, "2.0.0"), "## What ships in 2.0.0\n#v2.0.0\n/v2.0.0/public\nshadcn@3.5.0")
})

test("the package ships AGENTS.md", () => {
  assert.ok(JSON.parse(readFileSync("package.json", "utf8")).files.includes("AGENTS.md"))
})

// Wave 5 slice 1 (W5-01): the unreleased v5.0.0 section sits above every earlier unreleased one, and
// the release script can still take the file. Each heading of the section carries one marker per
// slice, so the parallel slices write different lines.
// v5.0.0 is released (2026-12-16): its entry sits above the per-wave sections, which all stay, and
// the next release still goes on top. v5.0.1's unreleased section (ECH-527) sits above it, and
// v5.1.0's above that. v5.0.1 and v5.1.0 are released (2026-12-19): each release line sits right
// above its own unreleased section, and the next release still goes on top. v5.2.0's unreleased
// section sits above 5.1.0's release line.
test("CHANGELOG.md holds v5.0.0 above the per-wave sections, which all stay", () => {
  const changelog = readFileSync("CHANGELOG.md", "utf8")
  const unreleased = [...changelog.matchAll(/^## Unreleased: (v[\d.]+)$/gm)].map((match) => match[1])
  assert.deepEqual(unreleased.slice(0, 9), ["v5.2.0", "v5.1.0", "v5.0.1", "v5.0.0", "v4.3.0", "v4.2.0", "v4.1.0", "v4.0.0", "v3.10.0"])
  assert.ok(changelog.indexOf("## Unreleased: v5.0.1") < changelog.indexOf("## 5.0.0 (2026-12-16)"))
  assert.ok(changelog.indexOf("## 5.0.0 (2026-12-16)") < changelog.indexOf("## Unreleased: v5.0.0"))
  assert.ok(changelog.indexOf("## Unreleased: v5.2.0") < changelog.indexOf("## 5.1.0 ("))
  assert.ok(changelog.indexOf("## 5.1.0 (") < changelog.indexOf("## Unreleased: v5.1.0"))
  assert.ok(changelog.indexOf("## Unreleased: v5.1.0") < changelog.indexOf("## 5.0.1 ("))
  assert.ok(changelog.indexOf("## 5.0.1 (") < changelog.indexOf("## Unreleased: v5.0.1"))
  const next = prependChangelog(changelog, { version: "5.2.0", date: "2026-12-31", description: "Test." })
  assert.ok(next.startsWith("# Changelog\n\n## 5.2.0 (2026-12-31)\n\nTest.\n\n## Unreleased: v5.2.0\n"))
  const section = changelog.slice(changelog.indexOf("## Unreleased: v5.0.0"), changelog.indexOf("## Unreleased: v4.3.0"))
  const headings = [...section.matchAll(/^### (.+)$/gm)].map((match) => match[1])
  assert.deepEqual(headings, ["Breaking", "Additive", "Fixed", "For GlobalVision", "For Boutique", "For UDesign Pages", "For Shop Floor"])
  for (const slice of [1, 2, 3, 4, 5]) {
    assert.equal(section.split(`<!-- w5 slice ${slice} -->`).length - 1, headings.length, `one "w5 slice ${slice}" marker under each heading`)
  }
  assert.doesNotMatch(section, /\u2014/, "no em dash")
  assert.match(section, /Build it in v5\.1\.0/, "the intro says presence follows in v5.1.0")
})

// v5.0.1 (ECH-527, docs/superpowers/plans/2026-12-17-v5.0.1-fixes.md, Task 14): its unreleased section
// goes under the "## 5.0.1 (date)" line the release script adds, one bold line per fix with its
// record, and a part for each product that can drop a workaround. v5.1.0's section sits above it.
test("CHANGELOG.md holds v5.0.1 under v5.1.0: one line per fix, then what each product drops", () => {
  const changelog = readFileSync("CHANGELOG.md", "utf8")
  assert.ok(changelog.indexOf("## Unreleased: v5.1.0") < changelog.indexOf("## Unreleased: v5.0.1"))
  const section = changelog.slice(changelog.indexOf("## Unreleased: v5.0.1"), changelog.indexOf("## 5.0.0 (2026-12-16)"))
  const headings = [...section.matchAll(/^### (.+)$/gm)].map((match) => match[1])
  assert.deepEqual(headings, ["Fixed", "For GlobalVision", "For Boutique", "For UDesign Pages", "For the status page", "For XKEYSCORE", "For Gatts", "For Parquet"])
  const fixed = section.slice(section.indexOf("### Fixed"), section.indexOf("### For GlobalVision"))
  for (const id of [249, 250, 251, 253, 254, 255, 256, 257, 258, 259, 260]) {
    assert.match(fixed, new RegExp(`^- \\*\\*[^\\n]+\\*\\* \\(Δ-${id}\\)`, "m"), `a bold line for Δ-${id}`)
  }
  assert.match(section, /segmented width \(Δ-252\) did not reproduce/)
  for (const moved of ["list-row-router-link", "data-table-current-row", "peek-two-lists", "undo-result-words", "board-read-only", "command-item-lang", "appearance-script-client"]) {
    assert.ok(section.includes(`\`${moved}\``), `${moved} moves to v5.1.0`)
  }
  assert.doesNotMatch(section, /\u2014/, "no em dash")
})

// v5.1.0 (ECH-527, docs/superpowers/plans/2026-12-17-v5.1.0-parts-and-rules.md, Task 30): its unreleased
// section goes under the "## 5.1.0 (date)" line the release script added, with the plan's headings,
// and names every record of round 33. v5.2.0's section sits above it.
test("CHANGELOG.md holds v5.1.0 under v5.2.0: the parts, the rules, then what each product drops", () => {
  const changelog = readFileSync("CHANGELOG.md", "utf8")
  assert.ok(changelog.indexOf("## Unreleased: v5.2.0") < changelog.indexOf("## 5.1.0 ("))
  assert.match(changelog, /\n## 5\.1\.0 \(\d{4}-\d{2}-\d{2}\)\n\n[^\n]+\n\n## Unreleased: v5\.1\.0\n/)
  const section = changelog.slice(changelog.indexOf("## Unreleased: v5.1.0"), changelog.indexOf("## Unreleased: v5.0.1"))
  const headings = [...section.matchAll(/^### (.+)$/gm)].map((match) => match[1])
  assert.deepEqual(headings, [
    "Added", "Changed", "Rules", "Showcase", "For GlobalVision", "For Boutique", "For the status page",
    "For XKEYSCORE", "For Gatts", "For Parquet", "For UDesign Pages", "Not in this release",
  ])
  for (const id of ["D-116", "D-117", "D-118", "D-119", ...Array.from({ length: 286 - 261 + 1 }, (_, i) => `Δ-${261 + i}`)]) {
    assert.ok(section.includes(id), `${id} is named`)
  }
  assert.match(section, /`\?approve=v5-1-0`/)
  assert.doesNotMatch(section, /<!--/, "no slice marker is left")
  assert.doesNotMatch(section, /\u2014/, "no em dash")
})

// v5.2.0 (ECH-527, docs/superpowers/plans/2026-12-19-v5.2.0-polish-build.md): its unreleased section
// goes on top, under the release line the release script adds, with the slices' headings, and names
// every record of round 34, the ink checkbox as Kaleb approved it.
test("CHANGELOG.md holds v5.2.0 on top: the parts, the fixes, then what each product drops", () => {
  const changelog = readFileSync("CHANGELOG.md", "utf8")
  assert.match(changelog, /^# Changelog\n\n(?:## 5\.2\.0 \(\d{4}-\d{2}-\d{2}\)\n\n[^\n]+\n\n)?## Unreleased: v5\.2\.0\n/)
  const section = changelog.slice(changelog.indexOf("## Unreleased: v5.2.0"), changelog.indexOf("## 5.1.0 ("))
  const headings = [...section.matchAll(/^### (.+)$/gm)].map((match) => match[1])
  assert.deepEqual(headings, [
    "Added", "Changed", "Fixed", "Rules", "Showcase", "For GlobalVision", "For Boutique", "For the status page",
    "For XKEYSCORE", "For Gatts", "For Parquet", "For UDesign Pages", "Not in this release",
  ])
  for (const id of Array.from({ length: 321 - 287 + 1 }, (_, i) => `Δ-${287 + i}`)) {
    assert.ok(section.includes(id), `${id} is named`)
  }
  assert.match(section, /Δ-299[^\n]*`APPROVED`[^\n]*"Ok for ticked checkboxes"/)
  assert.match(section, /`\?approve=v5-2-0`/)
  assert.doesNotMatch(section, /<!--/, "no slice marker is left")
  assert.doesNotMatch(section, /Δ-\?/, "every record has its number")
  assert.doesNotMatch(section, /\u2014/, "no em dash")
})

// Wave 5 slice 1 (W5-01): round 31 of the decision record, each slice's entries there for it to fill.
// Kaleb approved it on 2026-12-16 in the approval tool ("Ok done."): every entry is APPROVED, the
// board's (D-111, Δ-231) with his change on the drag, which Δ-247 builds. Δ-248, the performance
// check after it (no visible change), came after his approval and is proposed.
const W5_DRAG_NOTE =
  "Ok feels good but when selecting the around ring only appears when you move the card this shows a little delay the selection ring should appear when you long press so as soon as the click is long enough to be a move then it appears not when yo ustart moing otherwise the functions work"
test("DECISIONS.md round 31 holds wave 5's entries, approved by Kaleb with his change on the drag", () => {
  const decisions = readFileSync("docs/v2/DECISIONS.md", "utf8")
  const end = decisions.indexOf("## Round 32 - ")
  const round = decisions.slice(decisions.indexOf("## Round 31 - "), end < 0 ? undefined : end)
  assert.ok(round.startsWith("## Round 31 - 2026-12-15 (wave 5, consolidate)"))
  assert.doesNotMatch(round, /\u2014/, "no em dash")
  assert.match(round, /^\*\*Approved, 2026-12-16:\*\* .*"Ok done\."/m)
  for (const id of ["D-109", "D-110", "D-111", "D-112", "D-113", "D-114", "D-115"]) {
    assert.match(round, new RegExp(`^### ${id} · .+ · \`APPROVED\` Kaleb, 2026-12-16`, "m"), id)
  }
  assert.match(round, /^### D-111 · The Board · `APPROVED` Kaleb, 2026-12-16, with his change \(Δ-247\)$/m)
  const proposed = [...round.matchAll(/^(?:### D-1\d\d|\*\*Δ-2\d\d) · [^\n]*`PROPOSED`/gm)].map((match) => match[0].match(/[DΔ]-\d+/)[0])
  assert.deepEqual(proposed, ["Δ-248"], "no entry is left proposed but Δ-248, which came after his approval")
  assert.match(round, /^\*\*Δ-248 · A focus change on the board draws two cards, not the board\.\*\* `PROPOSED` \(no visible change; within D-111/m)
  assert.match(round, /Every entry in this round is now `APPROVED`, except Δ-248, which came after his approval/)
  // Slice 1's Δ-219 to Δ-224; slices 2 to 4 numbered on the merge, Δ-225 to Δ-238 (Δ-S2a to Δ-S4d
  // before it); slice 5's Δ-239 to Δ-245 (Δ-S5a to Δ-S5g before it ran). No placeholder is left.
  // After the wave, from GlobalVision's migration (2026-12-16): Δ-246 (the checker's fix and Field's
  // grouping parts) and D-115 (the neutral confirm). From Kaleb's approval: Δ-247 (the ring at the hold).
  // After it: Δ-248 (a focus change draws two cards), proposed, checked above.
  const derived = Array.from({ length: 247 - 219 + 1 }, (_, i) => `Δ-${219 + i}`)
  assert.doesNotMatch(round, /^\*\*Δ-S\d[a-z] /m, "every placeholder is numbered (the round's first line keeps the mapping)")
  for (const id of derived) assert.match(round, new RegExp(`^\\*\\*${id} · [^\\n]+\`APPROVED\` Kaleb, 2026-12-16`, "m"), id)
  assert.match(round, /^\*\*Δ-231 · [^\n]+`APPROVED` Kaleb, 2026-12-16, with his change \(Δ-247\)/m)
  assert.ok(round.split(`"${W5_DRAG_NOTE}"`).length - 1 >= 4, "his note, word for word, in the round, D-111, Δ-231 and Δ-247")
  assert.match(round, /Kaleb's change on the board's drag, from his approval on 2026-12-16, takes Δ-247\./)
  assert.match(round, /The performance check after it, the same day, takes Δ-248\./)
  assert.match(round, /The next derived ID is Δ-249\./)
  assert.doesNotMatch(round, /The next derived ID is Δ-248\./)
  assert.match(round, /"Neutral confirm, only when it can't be undone \(Recommended\)"/)
  assert.match(round, /"Look first, then Base UI \(Recommended\)"/)
  assert.match(round, /"Remove it; the codemod converts \(Recommended\)"/)
  assert.match(round, /"Build it in v5\.1\.0"/)
  // Two of his answers differed from what was built; the records say they are built since.
  assert.match(round, /Question 69 \(`w5-q-totals`\), option a, "Count it at once"[^\n]*is built since, on 2026-12-16/)
  assert.match(round, /Question 73 \(`w5-q-owner-name`\), option a, "Show the first name beside it"[^\n]*is built since, on 2026-12-16/)
  assert.doesNotMatch(round, /not built yet/, "no answer waits for its build")
})

// v5.0.1 (ECH-527, Task 14 of docs/superpowers/plans/2026-12-17-v5.0.1-fixes.md): round 32, one derived
// record per fix, Δ-249 to Δ-260, proposed until Kaleb answers at ?approve=v5-0-1 (the lead then marks
// each one approved). The seven bugs moved to v5.1.0 are named with their reasons.
test("DECISIONS.md round 32 holds v5.0.1's records, Δ-249 to Δ-260", () => {
  const decisions = readFileSync("docs/v2/DECISIONS.md", "utf8")
  // Round 33 (v5.1.0) follows it, so the round ends where the next one starts.
  const end = decisions.indexOf("## Round 33 - ")
  const round = decisions.slice(decisions.indexOf("## Round 32 - "), end < 0 ? undefined : end)
  assert.ok(round.startsWith("## Round 32 - 2026-12-17 (v5.0.1, fixes)"))
  assert.doesNotMatch(round, /\u2014/, "no em dash")
  for (let id = 249; id <= 260; id++) {
    assert.match(round, new RegExp(`^\\*\\*Δ-${id} · [^\\n]+\\*\\* \`(?:PROPOSED|APPROVED)\``, "m"), `Δ-${id}`)
  }
  for (const moved of ["list-row-router-link", "data-table-current-row", "peek-two-lists", "undo-result-words", "board-read-only", "command-item-lang", "appearance-script-client"]) {
    assert.ok(round.includes(`\`${moved}\``), `${moved} moves to v5.1.0`)
  }
  assert.match(round, /The next derived ID is Δ-261\.\n*$/)
})

test("a named version must come after the current one", () => {
  assert.equal(explicitVersion("5.0.0", "3.9.0"), "5.0.0")
  assert.equal(explicitVersion("3.10.0", "3.9.0"), "3.10.0")
  assert.throws(() => explicitVersion("3.9.0", "3.9.0"), /does not come after/)
  assert.throws(() => explicitVersion("3.8.9", "3.9.0"), /does not come after/)
  assert.throws(() => explicitVersion("5.0", "3.9.0"), /Invalid version/)
})
