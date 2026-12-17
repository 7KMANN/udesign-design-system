# Test speed: where the time goes, and what cuts it (ECH-586)

2026-12-17. Scope: the design system's `npm run validate`, GlobalVision's pre-push hook and, because
it turned out to be the largest sink, GlobalVision's browser tier (`npm run test:browser`).

Every number below comes from a run on this workstation: Intel i7-1360P (12 cores, 16 threads),
15.6 GB of RAM, of which 1.5 to 2.4 GB is free with the usual sessions open. Most come from the logs
other sessions kept over the last days, so the suites were not run again to learn them; the
before and after pairs were run back to back on the same commit.

## Design system

### Where a full run goes

`npm run validate` runs nine steps. The browser tests are about 94% of it.

| Step | Time | Source |
|---|---|---|
| `npm run build` | 27 s | this session |
| `lint-design` | 1 s | this session |
| `build:registry` | 29 s | this session |
| `test:contracts` (node --test, registry contract) | 27 s | this session |
| `typecheck:registry` | 64 s | this session |
| `test:components` (vitest, jsdom, 1,185 tests) | 103 to 240 s; 608 s on a loaded machine | 10 runs, 2026-12-16 and 17 |
| `test:registry-install` | not timed | |
| `build-showcase` | vite build 3.7 s; its `tsc` not timed | t14 |
| `test:e2e` (Playwright, 1,786 tests) | 1.5 to 1.7 h | two full runs below |

The two full browser runs:

| Run | Workers | Wall | Tests | Summed test time |
|---|---|---|---|---|
| v5.0.0 release, 2026-12-16 | 4 | 1.5 h | 1,723 passed, 43 skipped | 348 min |
| v5.0.1, 2026-12-17 (t14) | 2 | 1.7 h | 1,739 passed, 4 failed, 43 skipped | 200 min |

The config: one project, Chromium by default; the Firefox and WebKit legs are separate spec files
with a top-level `test.use({ browserName })`. `fullyParallel`, no retries, a 300 s test timeout. The
server is already a build served by `vite preview` (`scripts/e2e-server.mjs`), not the dev server;
it builds in seconds.

Where the 200 test-minutes of t14 go:

| Part | Tests | Minutes | Share |
|---|---|---|---|
| Firefox and WebKit legs | 613 | 54.5 | 27% |
| Tests whose title says axe (all engines) | 320 | 60.6 | 31% |
| `overlay-nesting.ts` (3 engines, 2 sizes) | 706 | 49.5 | 25% |
| `press.spec.ts` (a real press on every control, 4 quadrants) | 78 | 21.7 | 11% |
| `workbench-coverage.spec.ts` | 41 | 19.2 | 10% |
| `workbench.spec.ts` | 44 | 16.9 | 8% |
| `workbench-controls.spec.ts` | 55 | 10.8 | 5% |

(The parts overlap: an axe test of the overlay matrix counts in three rows.)

By duration: 68 tests under 1 s, 1,025 from 1 to 5 s (51 min), 550 from 5 to 15 s (70 min), 84
from 15 to 60 s (39 min), 16 over a minute (39 min).

The slowest 30 (t14, 2 workers):

| s | Test |
|---|---|
| 498 | workbench.spec.ts:329 every component page draws on the work panel at 1280px |
| 354 | workbench-coverage.spec.ts:337 every page passes axe in all four quadrants |
| 240 | workbench-controls.spec.ts:563 axe finds nothing in any quadrant of these pages |
| 162 | press.spec.ts:86 button, operations-light: not-allowed and no press when disabled |
| 138 | workbench.spec.ts:329 every component page draws on the work panel at 375px |
| 108 | workbench-coverage.spec.ts:313 no page scrolls sideways at 375 |
| 102 | list-row.spec.ts:499 axe finds nothing in any quadrant of list-row |
| 96 | press.spec.ts:86 button, operations-dark: the hand and a visible press |
| 90 | press.spec.ts:86 button, operations-light: the hand and a visible press |
| 84 | press.spec.ts:86 button, presentation-light: the hand and a visible press |
| 84 | press.spec.ts:86 button, presentation-dark: the hand and a visible press |
| 78 | workbench.spec.ts:562 axe finds nothing in any quadrant |
| 72 | wave4-finish.spec.ts:224 axe on wave 4's pages: date-picker, operations light |
| 72 | wave4-finish.spec.ts:224 axe on wave 4's pages: date-picker, presentation |
| 66 | edit-grid.spec.ts:237 the edit-grid page: React rows, axe in every quadrant, 375 |
| 66 | workbench-boundaries.spec.ts:131 select: boundaries read 3:1 in every quadrant |
| 56 | workbench-coverage.spec.ts:108 every page opens with its header and examples |
| 53 | restyle-trace.spec.ts:171 dialog on a long presentation page, under its ceiling |
| 52 | workbench-controls.spec.ts:442 icon button and fields share one height, 1280 |
| 52 | workbench-coverage.spec.ts:406 every example frame of picker passes axe |
| 52 | workbench-controls.spec.ts:442 icon button and fields share one height, 375 |
| 52 | workbench-coverage.spec.ts:406 every example frame of picker passes axe, ops light |
| 51 | showcase.spec.ts:35 tablet showcase covers every theme and profile |
| 50 | restyle-trace.spec.ts:171 select on a long presentation page, under its ceiling |
| 49 | showcase.spec.ts:35 mobile showcase covers every theme and profile |
| 47 | workbench-card.spec.ts:343 axe on the Card page, panel surface |
| 47 | showcase.spec.ts:35 desktop showcase covers every theme and profile |
| 46 | workbench-coverage.spec.ts:406 every example frame of menu passes axe |
| 46 | workbench-card.spec.ts:343 axe on the Card page |
| 45 | restyle-trace.spec.ts:171 sheet on a long presentation page, under its ceiling |

### More workers do not help on this machine

The same tests, timed in runs at different worker counts:

| Comparison | Per-test time against 2 workers | Wall against 2 workers |
|---|---|---|
| Full suite, 4 workers (release run) | 1.74 times longer | 1.5 h against 1.7 h: 12% faster |
| `workbench-coverage.spec.ts`, 4 workers | 1.60 times longer | 25% faster |
| 13 tests, 8 workers (2026-12-11) | 7.4 times longer | slower |

The CPU and memory are full at two to three workers, more so with a second slot in use. The four
t14 failures are the load-sensitive ones (10,000 virtual rows' long tasks, a restyle-trace ceiling,
two `expect.poll` waits); three failed again on the rerun, so more workers would add failures, not
speed. Keep `--workers=2` per slot.

### Options, ranked by minutes saved against risk

| # | Option | Saves | Risk | State |
|---|---|---|---|---|
| 1 | A quick tier for checks during the work and in review: the Chromium project without the axe tests | about 53 min each time it replaces a full run (96 of 200 test-minutes: about 49 min instead of 102) | low: the full run stays the release check | **built** |
| 2 | Do not run the full suite twice on the same tree: when review ran it and passed, release prep reuses that pass if `git rev-parse HEAD^{tree}` and the lockfile are unchanged | one full run per wave, 1.5 to 1.7 h | low to medium: it changes what the release gate means | needs Kaleb's go |
| 3 | After a failed full run, rerun only the failures: `npx playwright test --last-failed` | about 95 min per failed run | none | documented (README); already used for t14 |
| 4 | The load-sensitive timing tests (restyle trace, W3-14) in their own project that runs alone after the rest | fewer reruns; each failed full run costs a rerun | medium | not built |
| 5 | `press.spec.ts`: wait for the press transition to finish instead of 200 + 200 + 100 ms per control | about 4 min of wall per full run | medium: it guards Kaleb's own report (Δ-93, Δ-94) | not built |
| 6 | 4 workers when one run holds both slots | 12% | medium: more timing failures | not recommended |
| 7 | Run only the specs a change affects (`--only-changed` or a part-to-spec map) | large per slice | medium: specs load pages by address, not by import, so `--only-changed` sees only spec edits; a map would have to be kept | not built; the plans already name each slice's specs |
| 8 | `test:components` on vitest threads or happy-dom instead of jsdom forks | 1 to 2 min | medium: a different DOM | not built |
| 9 | A built server instead of the dev server | | | already in place |
| 10 | Duplicate browser projects | | | none: the legs are deliberate engine checks |
| 11 | Caching | build steps take seconds; see option 2 for results | | |

### Reruns and slot waits (from the lead session's logs and the v5.0.1 workflow's transcripts)

- `data-table.spec.ts:197` (W3-14, 10,000 virtual rows reach their first row within a second of 30
  rows) failed five times on 2026-12-17: in the full run, in its rerun, in a 115-test run and in two
  2-test runs in the main checkout (`t14-e2e-w314.log`, `t14-w314-main2.log`). It is not the full suite's
  load alone; each failure in a full run costs a rerun. Option 4 above, or a fix, removes it.
- `forced-colours.ts:207` (the Picker's highlighted option) failed once in the full run; the
  rerun did not include it. The axe test of `workbench-controls.spec.ts` that timed out in wave 0
  passed alone (2 passed in 1.9 min).
- Slot waits: the v5.0.1 workflow's transcripts show 6 commands that only waited for a slot, 15 min
  in all, the longest 4.7 min. Another 12 commands waited and ran in one call, so their wait cannot
  be told apart. None of the recorded waits passed 10 minutes. A quick tier for reviews holds a slot
  half as long, which shortens everyone's wait.

### What was built (branch `chore/test-speed`, commit a92edd0)

- `playwright.config.ts`: two projects, `chromium` and `engines` (the `-firefox.spec.ts` and
  `-webkit.spec.ts` legs). `snapshotPathTemplate` keeps the baselines' names, which carry no project.
- `package.json`: `test:e2e:quick` (`--project=chromium --grep-invert axe`) and `test:e2e:engines`.
  `test:e2e` and `validate` are unchanged.
- `README.md`: the tiers and `--last-failed`.

Checked:

- `npx playwright test --list` before and after: the same 1,786 tests, line for line. `chromium`
  1,138, `engines` 648, quick 906.
- A run under a slot: `board.spec.ts`'s screenshot test still finds `board-matrix-win32.png` and
  passes, and a Firefox leg runs in `engines`: 3 passed in 25 s.
- The quick tier's time is the sum of its 906 tests' own durations in the two full runs: 96 of 200
  test-minutes (t14), 155 of 348 (release run). It was not run as a whole.

Proposed rule for the plans, needs Kaleb's go: a slice runs its own specs; a review runs
`npm run test:e2e:quick`; release prep runs `npm run validate` once.

## GlobalVision

### Pre-push

The hook ran the lint, seven checkers, vitest's unit project, then the two Maven pytest suites, one
after the other. From the push logs of the last days: vitest 76 to 202 s (304 to 313 files), Maven
145 to 467 s (8,751 to 8,784 tests), up to 18 min on a loaded machine; the statistics engine's 29
tests take under a second.

| Hook, same commit, back to back | Wall | vitest | Maven | Lowest free RAM |
|---|---|---|---|---|
| main, one after the other | 487 s (8.1 min) | 202 s | 261 s | 2.4 GB |
| `chore/test-speed`, side by side | 390 s (6.5 min) | 190 s | 365 s | 1.8 GB |

Both green: 4,899 unit tests, 8,784 Maven tests.

| # | Option | Saves | Risk | State |
|---|---|---|---|---|
| 1 | vitest in the background beside the Maven suites; every suite runs to the end, the push fails if any fails | 1.6 min per push (20%) | low; memory falls to 1.8 GB free, close to the 1.7 GB that once made vitest time out | **built** |
| 2 | `pytest-xdist` for the Maven suites: it is now the long pole | not measured; Maven is 261 to 365 s of the hook | medium: a new dev dependency, and the suites' parallel safety is unknown | needs Kaleb's go |
| 3 | Only the changed areas (`vitest --changed`, pytest by path) | most of the hook | high: there is no CI, and the Maven tests read TypeScript files outside `maven-api/` | not recommended |

Built on GlobalVision `chore/test-speed`, commit 09072a25: `.husky/pre-push`,
`tests/husky-hooks.test.ts` (its parser skips the new bookkeeping lines; a new test pins the wait
and the final check), `docs/testing.md`.

### Browser tier

Not in any hook; UI sessions run it by hand. 1,744 tests: 872, each run twice (projects
`mobile-375` and `desktop-chrome`), one worker, `next dev`, one retry, a 60 s test timeout.

| Run (GlobalVision v5 move) | Wall |
|---|---|
| 2026-12-16 | 3.0 h: 218 passed, 693 failed, 776 did not run |
| 2026-12-17 02:28 | 5.3 h: 1,553 passed, 139 failed, 7 flaky |
| 2026-12-17 05:52 | 2.3 h: 1,694 passed, 1 failed, 4 flaky |

The server's own request time was 37 to 78 min of each run, 15 to 28 min of it inside Next.js,
the first request of a route compiling it (19 s for `/en`). The config keeps one worker and a
retry because of that compiling.

A failing test can wait out its 60 s timeout twice (the retry): up to two minutes each. The 5.3 h
run had 139 failures: at up to two minutes each, enough to explain its extra three hours over the
2.3 h run, which had one.

| # | Option | Saves | Risk | State |
|---|---|---|---|---|
| 1 | While many tests are known to fail (a migration): `--retries=0 --max-failures=20`, fix, then `--last-failed`; one full run with the retry at the end | hours on a failing run (up to 2 min per failure) | none: the final full run is unchanged | **documented** in GlobalVision `docs/testing.md` |
| 2 | A production server (`next build`, `next start`) and 2 or more workers | unknown | high as it stands: tried on `echelon-today.spec.ts` and the ECHELON specs failed, because `lib/shop/fixture-mode.ts` refuses fixtures under `NODE_ENV=production` on purpose. Loosening that fence is a security decision | not built; reverted |
| 3 | Warm `next dev` before the tests (a global setup that requests every route once), then 2 workers | not measured | medium: the one-worker rule came from first-request compiling; needs a full run to prove | not built |
| 4 | Run the specs that set their own viewport (11 files) in one project, not both | part of their share (not measured per file) | medium: each spec needs reading | not built |

Built on GlobalVision `chore/test-speed`, commit ef3db7cd: the measured run times, the fail-fast
commands and why a production server is out, in `docs/testing.md`.

## Minutes saved

| Where | Before | After | Saved |
|---|---|---|---|
| Design system: a review or in-progress check that used the full browser run | 1.7 h at 2 workers | about 49 min with `test:e2e:quick` | about 53 min each time (estimated from the measured durations of its 906 tests) |
| Design system: a failed full run | a full rerun, 1.5 to 1.7 h | `--last-failed`, minutes | about 95 min per failed run (already in use, not new) |
| Design system: `npm run validate` before a release | 1.5 to 1.7 h | unchanged | 0: the release check stays whole |
| GlobalVision: each push | 487 s | 390 s | 1.6 min (measured, same commit) |
| GlobalVision: a browser run with many failures | up to 5.3 h | fail fast, then the full run | hours, when used |

## What needs Kaleb's go

- Design system: the plan rule (slice: own specs; review: quick tier; release: `validate` once),
  and reusing a passed full run at release when the tree is unchanged.
- GlobalVision: merging `chore/test-speed`; adding `pytest-xdist` (Maven is now the hook's long pole);
  whether to try the warmed dev server with 2 workers (a full browser run to measure it).
- Nothing is pushed or merged.
