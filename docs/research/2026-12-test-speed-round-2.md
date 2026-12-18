# Test speed, round 2: what round 1 saved, and where the night still goes (ECH-589)

Round 1 is `2026-12-test-speed.md`. This round measures the night of 2026-12-17 to 18 (the lead's
workflow `wf_903d9e28-4d8`: the v5.0.1 gate, then v5.1.0's six slices, reviews and fixes) and
the GlobalVision v5.1 adapt session that ran beside it. Every number comes from those sessions'
transcripts and logs, or from samples of this PC's load on 2026-12-18; none comes from a new
full run.

## Kaleb's decisions (2026-12-18)

- Reviews and fix rounds: "Affected tests only (Recommended)". They run
  `npm run test:e2e:affected -- <base> --run`; the full set still runs once per release.
- The release run: "Retry once (Recommended)". `npm run validate` passes `--retries=1` to its main
  run; the timing project keeps 0 retries, and a test that passes on its retry is reported as
  flaky.
- The heaviest checks: "Keep them all". Option 5 below is not taken.
- A second machine: "Trial within strict limits (Recommended)". Nothing is set up on it without
  Kaleb's go for each step.

## What round 1 saved last night

| Change | Measured last night | Saved |
|---|---|---|
| Reviews run the quick set (`test:e2e:quick`), not the full suite | six review runs: 43.9, 44.5, 45.1, 52.2, 58.9 and 66.0 min; the full suite took 96 min in the gate's `validate` the same night | about 44 min per review, about 4.4 h of slot time over six reviews |
| Builders run only their own specs | 59 runs, 1.3 h in all | (the plan's rule; no full runs during the build) |
| The speed-limit tests run alone (`timing` project) | W3-14 failed 5 times on 2026-12-17 before the split; it did not fail in the gate | one rerun each time it would have failed |
| After a failed full run, rerun only the failures | the gate's 3 failures were rerun in about 5 min | about 1.5 h against a full rerun |
| GlobalVision pre-push | 487 s, then 390 s (round 1), then 309 s (the adapt session's pytest-xdist) | about 3 min per push |

## Where the night went

The six-slice phase ran from 01:26 to 06:43 EST (5.3 h).

**Waiting.** Agents spent about 10.5 h waiting for a slot or for a run that waited for one. These
figures are minutes spent polling, less the agent's own run time:

| Agent | Wall | Waiting |
|---|---|---|
| build:C | 213 min | about 155 min |
| build:A | 227 min | about 118 min |
| build:E | 135 min | about 57 min |
| build:D | 127 min | about 33 min |
| build:F | 84 min | about 19 min |
| build:B | 85 min | about 9 min |
| review:D | 129 min | about 80 min before its quick run started |
| review:B | 125 min | about 60 min |
| review:C | 90 min | about 44 min |
| review:A | 76 min | about 30 min |
| review:E, review:F | 93 and 91 min | about 12 min each |

**Demand against capacity.** Two slots give 10.6 slot-hours in 5.3 h. The browser runs that
ended in that window took 12.2 h: 6.7 h from the design system (5.2 h of it the six quick runs)
and 5.5 h from GlobalVision (54 runs and 7.9 h over its whole night). That is 2.3 suites at once
on average. At least one GlobalVision run took a `slot-3` folder, which the rule does not have.

**Contention.** A third suite slows every suite:

| Runs | Per run |
|---|---|
| review:A and review:C side by side, nothing else (05:42 to 06:28) | 45.1 and 44.5 min |
| review:B and review:E side by side, a GlobalVision run beside them (03:50 to 04:55) | 66.0 and 58.9 min: 35 to 50% slower |
| GlobalVision runs after the design system finished (203, 145 and 146 tests) | 2.7 to 5.1 s per test |
| GlobalVision runs during the quick runs (381 and 279 tests) | 9.3 and 12.0 s per test: 2 to 4 times slower |

**What the quick runs found.** 4 of the 6 quick runs had failures. One was real and in the
review's own slice: slice C changed the ChoiceGroup example and never ran
`workbench-controls.spec.ts`, whose matrix baseline then failed (fixed in `65cf4a7`). One was the
expected cross-slice baseline change (A against B's edit-grid matrix). The rest were load flakes
in specs the slice did not touch: `workbench-table.spec.ts:276` twice, `workbench-card.spec.ts:66`
(a page load past 30 s "while both slots were busy"), `approvals.spec.ts:136`. Each flake cost
the reviewer a rerun or a slot it could not get ("could not get a slot in 2 tries over about 25
minutes").

**`ERR_NO_BUFFER_SPACE`.** Windows ran out of socket buffer space in a `validate` on 2026-12-12, in
two runs on 2026-12-13, and in the gate's run last night (`static-fixes.spec.ts:28`, a
`page.goto` to the preview server). Each one fails a 1.6 h run.

## This PC's headroom: no third slot

Sampled every 30 s from 09:22 to 09:38 on 2026-12-18 (`Get-Counter`, `Get-NetTCPConnection`) while
other sessions held one or both slots; this round's own `npm ci` and a build ran during part of it.

| Slots in use | Samples | CPU (all 16 threads) | Free memory | TCP connections, TIME_WAIT (max) |
|---|---|---|---|---|
| none | 2 | 32% | 2.6 to 2.7 GB | 220, 64 |
| one | 21 | 47% on average, 58% at most | 1.7 GB on average, 0.2 GB at the lowest | 481, 303 |
| two | 8 | 51% on average, 57% at most | 1.1 GB on average, 0.4 GB at the lowest | 465, 268 |

At 09:44, with 0.8 GB available, Windows was paging 567 pages a second.

This PC is an ASUS Zenbook UX3402VA with 16 GB of LPDDR5 soldered to the board (eight 2 GB
channels; the board reports 16 GB as its ceiling), so its memory cannot be upgraded. Memory runs
out before the processor does: the CPU counter stays near half while free memory falls under
0.5 GB. That is the likely cause of the contention above: a third suite pushes the machine into
paging.

Sockets: TIME_WAIT peaked at 303 against 16,384 dynamic ports, so `ERR_NO_BUFFER_SPACE` is not
port exhaustion. Windows also returns that error when it cannot find buffer space for a socket,
which fits a machine this short of memory; that stays a hypothesis until a sample is taken while
it happens.

Round 1 found the same from the other side: four workers make each test 1.74 times slower for
12% less wall time, and eight make it slower overall. Two suites at once is what this PC holds.
A third slot adds a third suite, and the night above shows what that does.

## Options, ranked by hours saved per release

A release here is last night's shape: six slices, six reviews, three fix rounds, and two full
`validate` runs (the gate and release prep). "Slot time" is time a run holds a slot; less of it
also means less waiting for everyone queued behind.

| # | Option | Saves per release | Risk | Needs |
|---|---|---|---|---|
| 1 | **A second Windows PC as a test runner.** Agents send runs to it over SSH; each machine keeps two slots. | Removes the contention (about 1.9 h of run time last night: the two long GlobalVision runs at the quiet rate, and B and E at 45 min), doubles slot capacity (most of the 10.5 h of waiting), and lets `validate` run as two shards (`--shard=1/2`, `--shard=2/2`, then `merge-reports`): 1.6 h to about 0.8 h, twice per release. About 3 to 4 h of elapsed time per release, estimated. | Medium: a second toolchain to keep equal. The baselines are `win32` pictures, so it must be Windows, and its fonts and scaling must draw them the same (prove it once with the baseline specs). | Kaleb: a machine (8 cores or more and 32 GB or more: memory, not the processor, is what runs out here), and his go. |
| 2 | **Reviews and fix rounds run the specs their change can reach** (`npm run test:e2e:affected`, built). | Measured on the six slices: 161 min of slot time against 286 with the quick set, 2.1 h less. It picks `workbench-controls.spec.ts` for slice C, the one real failure the quick runs found. It would not have run the specs that flaked. | Medium: a break in a spec no change names waits for `validate`. The fallback to the whole quick set covers tokens, configs and `package.json`. | **Chosen** (Kaleb, 2026-12-18: "Affected tests only"); built |
| 3 | **At most two browser suites on this PC, across both repositories.** GlobalVision takes the same two slots and never makes a third; `_coord/e2e-slots` gets that line. | The contention above: about 1.9 h of run time last night, and the flakes it causes. Some of it comes back as GlobalVision waiting. Net about 1 h, estimated. | Low | The lead and the GlobalVision session agree the line. |
| 4 | **`retries: 1` for `validate`.** Playwright still reports a test that passes on retry as flaky; it does not hide it. Not for the `timing` project, whose limits must hold the first time. | The gate's run last night and the `validate` runs of 2026-12-12 and 13 in the logs each failed on load flakes that passed alone. Last night's gate spent about 22 min on its three (from the end of its run at 00:45 to its end at 01:07). About 20 to 40 min per release. | Low to medium: it changes what a green release run means. | **Chosen** (Kaleb, 2026-12-18: "Retry once"); built |
| 5 | **Cut the costliest checks** (Kaleb's "cut much more"). Five files are 58% of a full run's 186 test-minutes: `overlay-nesting.ts` 36.7 (its Firefox and WebKit legs 26.1 of that), `press.spec.ts` 23.8, `workbench-coverage.spec.ts` 21.0 (axe in all four quadrants: 16.7), `workbench-controls.spec.ts` 13.4, `workbench.spec.ts` 13.0. For example: the engine legs of the overlay matrix on the pairs that differ by engine; `press.spec.ts` waits for the transition to end instead of fixed pauses (round 1, option 5); axe in two quadrants per page, four in one place. | If those five halve: about 27 min of wall per `validate`, about 0.9 h per release. | High: each is coverage Kaleb asked for. Each cut is his call, file by file. | **Not taken** (Kaleb, 2026-12-18: "Keep them all") |
| 6 | **GlobalVision: a production server for its browser tests**, with a separate switch that allows fixtures in a test build. | Round 1: the dev server's own request time is 37 to 78 min of a run (about a quarter), and the one-worker rule exists because of first-request compiling. Last night GlobalVision ran 7.9 h of browser tests. Perhaps 1.5 to 2.5 h per adapt night; not measured. | High as it stands: `lib/shop/fixture-mode.ts` refuses fixtures in production on purpose. | Kaleb: a security decision |
| 7 | A third slot on this PC | Negative: memory runs out at two (see the headroom section), and it cannot be added to | | Not recommended |
| 8 | Hosted CI (GitHub Actions) | Shards in parallel, but Linux needs its own set of every baseline picture, each run needs a push (Kaleb approves pushes), and the answer comes back slower than a local run | | Not now |
| 9 | A machine already in the office, as a runner | It runs other services, which browser suites would compete with | | A trial within strict limits (Kaleb, 2026-12-18) |
| 10 | Serve a built showcase instead of the Vite dev server | Already in place (`scripts/e2e-server.mjs`); its build takes 6.5 s a run | | Nothing left |

Options 1 and 2 add up: option 2 lowers the demand, option 1 raises the capacity. With both,
last night's 12.2 h of browser runs would have needed about 9 h, over four slots instead of two.

## What was built (branch `chore/test-speed-2`)

- `scripts/e2e-affected.mjs`, `npm run test:e2e:affected -- <base>`: lists the Chromium specs a
  change since `<base>` can reach, and why each one: a spec that changed; one that imports a
  changed helper; one whose baseline picture changed; one whose text names a changed registry
  component, showcase spec or page (`list-row` or `ListRow`); one whose text names a component
  whose `.ud-*` rule changed in `css/` (a property line counts for the selector above it). A change
  it cannot place (tokens, a css line outside any `.ud-*` rule, the configs, `package.json`) gives
  the whole quick set, and names the file. `--run` runs the picks as the quick set would
  (Chromium, axe titles left out). `--head=<branch>` lists a branch without checking it out.
- Checked: on the six v5.1.0 slices from their branch point `bd6ee5a`, it picks 22, 26, 13, 6 and
  10 specs, and the whole quick set for slice E (it changed `package.json` and a keyframe in
  `css/registry.css`). A probe with a changed spec and a changed `.ud-list-row-meta` rule picked
  12 specs, and `--run -- --list` listed 235 tests in those 12 files. No browser run was made for
  this round.
- README: one line next to `test:e2e:quick`, and the tiers: own specs while building, affected
  specs in review, `validate` once at release.
- `validate` retries once (`npm run test:e2e -- --retries=1`); the `timing` project is pinned at
  `retries: 0` and runs in its own command with no flag. `tests/e2e-tiers.test.mjs` (in
  `test:contracts`) holds both, and checks what `e2e-affected` picks for two v5.1.0 slices.
- `scripts/e2e-runner-guard.ps1`: runs Playwright on a machine that does other work, inside limits
  given as parameters: a time window, a memory floor to start and one to keep running, BelowNormal
  priority, a number of workers, one run at a time; it samples the machine's load every 15 s.
  BelowNormal is not simply inherited: Playwright starts Chromium with
  `--disable-renderer-backgrounding`, so Chromium sets each renderer to Normal itself, 2 or 3 at a
  time with 2 workers. The guard lowers them again every second and counts them in its samples.

## A second runner

The second-runner trial is documented in a private handoff. Its proof run, the 87 tests that
compare a baseline picture, on the same commit (2026-12-18):

| Machine | Passed | Wall time | Note |
|---|---|---|---|
| The second runner, 2 workers at BelowNormal | 87 of 87 | 3.4 min | Every picture matched the win32 baselines |
| This PC, 2 workers, same guard | 86 of 87 | 7.3 min | One timeout while free memory was under 2 GB; no picture differed |

Round 2's first four commits were merged into `feat/v4-waves` on 2026-12-18.

## Splitting validate's main run (branch `chore/test-split`)

Kaleb (2026-12-18): build a split of the release check's main browser run, about two thirds of it on
the second runner, and prove it before a release uses it. `npm run validate` and `npm run release`
stay as they were; the split is `npm run validate:split`, and a release uses it only when
`E2E_SPLIT_PLAN` is set.

- Only the Chromium project can go to the second runner: the engines legs need Firefox and
  WebKit. The timing run is never split; it runs alone on this machine after its side, as in
  validate.
- The unit is a spec file of a project, placed longest first by its measured time.
- Each side writes Playwright's JSON report. The second runner sends back a summary, not the
  report: its commit, counts, and per spec file the number of tests, how many passed, their time
  and a hash of the passed tests' names, then each test that passed only on retry, failed or was
  skipped, by name. Pictures and logs stay where they ran.
- `join` holds each side to the plan and to one commit.

The procedure, for the proof and again whenever the spec files change a lot:

1. Reference: an unsplit main run of one commit, with `--retries=1` and a JSON report. It may come
   in parts on different machines, as long as each spec file runs once: here, Chromium whole on
   the second runner and the engines legs on this PC. Each part gives a summary
   (`npm run test:e2e:split -- summarize <report.json> --out=<file>`).
2. Plan: `npm run test:e2e:split -- plan <reference parts> --out=.e2e-split/plan.json`. It prints
   the second runner's projects and spec files.
3. Split, same commit: the second runner runs its projects and files with `--retries=1` and a JSON
   report, and sends back its summary; this PC runs `npm run validate:split`.
4. Proof: `npm run test:e2e:split -- compare --reference=<parts> --split=<this PC's report>,<summary>`.
   Spec file by spec file, the split ran the same number of tests as the reference and passed the
   same ones. A test that passed only on retry counts as passed, and every one is listed by name
   for both runs.

### The proof (2026-12-18, commit `5798bf1`)

| Run | Where | Tests | Passed | Passed on retry | Skipped | Wall |
|---|---|---|---|---|---|---|
| Reference: Chromium, unsplit | second runner, 2 workers | 1,156 | 1,148 | 0 | 8 | 64.1 min |
| Split: the second runner's share, 31 spec files (67% of the measured time) | second runner | 588 | 580 | 0 | 8 | 37.1 min |
| Split: this PC's share, 16 spec files | second runner (see below) | 568 | 567 | 1 | 0 | 20.4 min |

`compare`: the split passed exactly the tests the reference passed, spec file by spec file, and ran
each once. The 8 skipped tests are the same known gaps in both runs. Passed only on retry: none in
the reference; in the split, saved-views.spec.ts "a toggle: one Tab stop, the arrows move, Space
presses; on shows the check and the selected fill".

What it proves, and what it does not:

- It proves the split's mechanics on one commit: the plan, each side running exactly its spec
  files, the summaries, and the join and compare.
- It does not prove that this PC draws its share as the second runner does: this PC could not stay
  above its 1 GB memory floor that evening (three dev servers and two test runs of other work), so
  Kaleb moved its 16 files to the second runner. The evidence across the two machines is the 87
  baseline tests above, where every picture matched.
- The engines legs are not in it: they never move, so one engines run on this PC serves as both
  reference and share.
- Balance: with the engines legs here, a 67% share of Chromium leaves this PC the longer side.
  When this PC is short of memory, a plan made from both parts with `--share=0.99` should give the
  second runner all or nearly all of Chromium (check the split `plan` prints), and this PC runs the
  engines legs and the timing run. Not tried: there is no measured engines run yet.
